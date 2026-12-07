'use strict';
const utils = require('@iobroker/adapter-core');
const net = require('node:net');
const { parse, bits, relayCommand, analogCommand } = require('./lib/protocol');
const { normalizeId, selectDecoder, decodeRecord } = require('./lib/device-decoder');
const { migrateDevice, mergeDiscovered } = require('./lib/device-config');

class EseraEc2 extends utils.Adapter {
    constructor(options = {}) {
        super({ ...options, name: 'esera-ec2' });
        this.socket = null;
        this.buffer = '';
        this.reconnectTimer = null;
        this.saveTimer = null;
        this.stopping = false;
        this.deviceList = [];
        this.deviceMap = new Map();
        this.on('ready', this.onReady.bind(this));
        this.on('stateChange', this.onStateChange.bind(this));
        this.on('unload', this.onUnload.bind(this));
    }

    async onReady() {
        const configuredDevices = Array.isArray(this.config.devices) ? this.config.devices : [];
        this.deviceList = configuredDevices.map(migrateDevice).filter(device => device.identifier);
        this.rebuildDeviceMap();
        if (this.config.autoAddDevices !== false && JSON.stringify(configuredDevices) !== JSON.stringify(this.deviceList)) this.scheduleConfigSave();
        await this.setStateAsync('info.discoveredDevices', this.deviceList.length, true);
        await this.createSystemIoObjects();
        this.subscribeStates('controller.outputs.*');
        if (!this.config.host) {
            this.log.error('Keine EC2-Adresse konfiguriert');
            return;
        }
        this.connect();
    }

    rebuildDeviceMap() {
        this.deviceMap = new Map(this.deviceList.map(device => [device.identifier, device]));
    }

    connect() {
        if (this.stopping || this.socket) return;
        const socket = net.createConnection({ host: this.config.host, port: Number(this.config.port) || 5000 });
        this.socket = socket;
        socket.setKeepAlive(true, 30000);
        socket.on('connect', async () => {
            await this.setStateAsync('info.connection', true, true);
            await this.setStateAsync('info.ready', false, true);
        });
        socket.on('data', data => this.onData(data));
        socket.on('error', error => this.log.warn(`TCP: ${error.message}`));
        socket.on('close', async () => {
            this.socket = null;
            await this.setStateAsync('info.connection', false, true);
            await this.setStateAsync('info.ready', false, true);
            if (!this.stopping) this.reconnectTimer = setTimeout(() => this.connect(), Number(this.config.reconnectInterval) || 5000);
        });
    }

    onData(data) {
        this.buffer += data.toString();
        const lines = this.buffer.split(/\r\n|\n|\r/);
        this.buffer = lines.pop() || '';
        for (const line of lines) if (line.trim()) void this.processLine(line.trim());
    }

    async processLine(line) {
        if (this.config.debugRaw) {
            await this.setStateAsync('debug.rawTelegram', line, true);
            this.log.debug(`EC2 RX: ${line}`);
        }
        const message = parse(line);
        if (message.kind === 'ready') {
            await this.setStateAsync('info.ready', true, true);
        } else if (message.kind === 'system') {
            await this.processSystem(message);
        } else if (message.kind === 'onewire') {
            await this.processOneWire(message);
        }
    }

    async rememberDevice(identifier, channel) {
        const id = normalizeId(identifier);
        const result = mergeDiscovered(this.deviceList, id, channel);
        const old = this.deviceMap.get(id);
        const changedChannels = old && result.updated.channels !== old.channels;
        this.deviceList = result.devices;
        this.rebuildDeviceMap();
        if (result.added) {
            this.log.info(`1-Wire-Gerät erkannt: ${id} (${result.updated.model}). Konfiguration neu öffnen, um einen Klartextnamen zu vergeben.`);
            await this.setStateAsync('info.lastDiscoveredDevice', id, true);
            await this.setStateAsync('info.discoveredDevices', this.deviceList.length, true);
        }
        if (this.config.autoAddDevices !== false && (result.added || changedChannels)) this.scheduleConfigSave();
        return this.deviceMap.get(id);
    }

    scheduleConfigSave() {
        if (this.saveTimer) clearTimeout(this.saveTimer);
        this.saveTimer = setTimeout(() => void this.saveDeviceConfiguration(), 1500);
    }

    async saveDeviceConfiguration() {
        this.saveTimer = null;
        try {
            const objectId = `system.adapter.${this.namespace}`;
            const instanceObject = await this.getForeignObjectAsync(objectId);
            if (!instanceObject) return;
            const current = Array.isArray(instanceObject.native.devices) ? instanceObject.native.devices : [];
            const currentJson = JSON.stringify(current.map(migrateDevice).filter(device => device.identifier));
            const newJson = JSON.stringify(this.deviceList);
            if (currentJson === newJson) return;
            instanceObject.native.devices = this.deviceList;
            await this.setForeignObjectAsync(objectId, instanceObject);
            this.log.info(`Geräteliste gespeichert: ${this.deviceList.length} Gerät(e).`);
        } catch (error) {
            this.log.warn(`Geräteliste konnte nicht gespeichert werden: ${error.message}`);
        }
    }

    async processOneWire(message) {
        const id = normalizeId(message.identifier);
        let config = this.deviceMap.get(id);
        if (!config) config = await this.rememberDevice(id, message.channel);
        else if (Number(message.channel) > Number(config.channels || 1)) config = await this.rememberDevice(id, message.channel);
        if (config.enabled === false) return;

        const decoderResult = decodeRecord(id, message.channel, message.value, {
            ...config,
            smokeWarning: config.smokeWarning ?? this.config.smokeWarning,
            smokeAlarm: config.smokeAlarm ?? this.config.smokeAlarm,
        });
        if (decoderResult.decoder === 'GENERIC' && !this.config.unknownDevices) return;

        const base = `devices.${id}`;
        const deviceName = config.name || `${decoderResult.decoder} ${id}`;
        await this.setObjectNotExistsAsync(base, {
            type: 'device',
            common: { name: deviceName },
            native: {},
        });
        await this.extendObjectAsync(base, {
            common: { name: deviceName },
            native: {
                identifier: id,
                configuredModel: config.model || 'AUTO',
                decodedAs: decoderResult.decoder,
                articleNumber: config.articleNumber || '',
                profile: config.profile || '',
            },
        });

        await this.writeValue(base, 'configuredModel', String(config.model || 'AUTO'));
        await this.writeValue(base, 'decodedAs', decoderResult.decoder);
        await this.writeValue(base, `rawChannel${message.channel}`, message.value);
        for (const [name, value] of Object.entries(decoderResult.values)) await this.writeValue(base, name, value);
        await this.writeValue(base, 'lastUpdate', Date.now());

        if (decoderResult.decoder === 'MSP203') {
            this.log.debug(`MSP203 ${id}: record=${message.channel} raw=${message.value} decoded=${JSON.stringify(decoderResult.values)}`);
            if (this.config.removeLegacyChannels) await this.removeLegacyChannels(base);
        }
    }

    async removeLegacyChannels(base) {
        for (let channel = 1; channel <= 5; channel++) {
            const id = `${base}.channel${channel}`;
            const object = await this.getObjectAsync(id);
            if (object) await this.delObjectAsync(id);
        }
    }

    metadata(name, value) {
        if (name === 'temperature' || name === 'dewPoint') return { type: 'number', role: 'value.temperature', unit: '°C' };
        if (name === 'humidity') return { type: 'number', role: 'value.humidity', unit: '%' };
        if (name === 'voltage') return { type: 'number', role: 'value.voltage', unit: 'V' };
        if (name === 'smoke') return { type: 'number', role: 'value', unit: 'µg/m³' };
        if (name === 'smokeWarning') return { type: 'boolean', role: 'indicator.warning' };
        if (name === 'smokeAlarm') return { type: 'boolean', role: 'indicator.alarm' };
        if (name === 'lastUpdate') return { type: 'number', role: 'value.time' };
        if (name === 'configuredModel' || name === 'decodedAs') return { type: 'string', role: 'text' };
        return { type: typeof value, role: typeof value === 'number' ? 'value' : 'text' };
    }

    async writeValue(base, name, value) {
        const metadata = this.metadata(name, value);
        await this.setObjectNotExistsAsync(`${base}.${name}`, {
            type: 'state',
            common: { name, type: metadata.type, role: metadata.role, unit: metadata.unit, read: true, write: false },
            native: {},
        });
        await this.setStateAsync(`${base}.${name}`, value, true);
    }

    async createSystemIoObjects() {
        if (!this.config.ioEnabled) return;
        await this.setObjectNotExistsAsync('controller', { type: 'device', common: { name: 'EC2 System-I/O' }, native: {} });
        for (let index = 0; index < 4; index++) {
            const config = this.config.inputConfig?.[index] || {};
            await this.setObjectNotExistsAsync(`controller.inputs.input${index + 1}`, {
                type: 'state', common: { name: config.name || `Eingang ${index + 1}`, type: 'boolean', role: 'sensor.switch', read: true, write: false }, native: {},
            });
        }
        for (let index = 0; index < 5; index++) {
            const config = this.config.relayConfig?.[index] || {};
            await this.setObjectNotExistsAsync(`controller.outputs.relay${index + 1}`, {
                type: 'state', common: { name: config.name || `Relais ${index + 1}`, type: 'boolean', role: 'switch', read: true, write: true }, native: {},
            });
        }
        await this.setObjectNotExistsAsync('controller.outputs.analogVoltage', {
            type: 'state', common: { name: this.config.analogName || 'Analogausgang', type: 'number', role: 'level.voltage', unit: 'V', min: Number(this.config.analogMin) || 0, max: Number(this.config.analogMax) || 10, read: true, write: true }, native: {},
        });
    }

    async processSystem(message) {
        if (!this.config.ioEnabled || message.controller !== Number(this.config.controllerNumber || 1)) return;
        if (message.system === 1 && message.record === 1) {
            const values = bits(message.value, 4);
            for (let index = 0; index < 4; index++) await this.setStateAsync(`controller.inputs.input${index + 1}`, values[index] !== !!this.config.inputConfig?.[index]?.invert, true);
        } else if (message.system === 2 && message.record === 1) {
            const values = bits(message.value, 5);
            for (let index = 0; index < 5; index++) await this.setStateAsync(`controller.outputs.relay${index + 1}`, values[index] !== !!this.config.relayConfig?.[index]?.invert, true);
        } else if (message.system === 3) {
            await this.setStateAsync('controller.outputs.analogVoltage', Number(message.value) / 100, true);
        }
    }

    onStateChange(id, state) {
        if (!state || state.ack || !this.socket?.writable || !this.config.ioEnabled) return;
        const prefix = `${this.namespace}.controller.outputs.`;
        if (!id.startsWith(prefix)) return;
        const target = id.slice(prefix.length);
        let command;
        if (/^relay[1-5]$/.test(target)) {
            const index = Number(target.slice(5)) - 1;
            const physicalValue = !!state.val !== !!this.config.relayConfig?.[index]?.invert;
            command = relayCommand(index + 1, physicalValue);
        } else if (target === 'analogVoltage') {
            command = analogCommand(Number(state.val) * 100);
        }
        if (command) this.socket.write(`${command}\r\n`);
    }

    onUnload(callback) {
        this.stopping = true;
        if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
        if (this.saveTimer) clearTimeout(this.saveTimer);
        this.socket?.destroy();
        callback();
    }
}

if (require.main !== module) module.exports = options => new EseraEc2(options);
else new EseraEc2();
