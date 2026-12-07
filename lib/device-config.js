'use strict';
const { normalizeId, defaultDevice } = require('./device-decoder');
function migrateDevice(entry = {}) {
    const identifier = normalizeId(entry.identifier ?? entry.owd);
    return {
        enabled: entry.enabled !== false,
        identifier,
        name: entry.name || '',
        model: entry.model || 'AUTO',
        articleNumber: String(entry.articleNumber ?? ''),
        profile: String(entry.profile ?? ''),
        temperatureDivisor: Number(entry.temperatureDivisor) || 100,
        channels: Math.max(1, Number(entry.channels) || 1),
        ...(entry.smokeWarning !== undefined ? { smokeWarning: Number(entry.smokeWarning) } : {}),
        ...(entry.smokeAlarm !== undefined ? { smokeAlarm: Number(entry.smokeAlarm) } : {}),
    };
}
function mergeDiscovered(existing = [], identifier, channel) {
    const id = normalizeId(identifier);
    const migrated = existing.map(migrateDevice).filter(device => device.identifier);
    const index = migrated.findIndex(device => device.identifier === id);
    if (index >= 0) {
        migrated[index].channels = Math.max(migrated[index].channels, Number(channel) || 1);
        return { devices: migrated, added: false, updated: migrated[index] };
    }
    const added = defaultDevice(id, channel);
    migrated.push(added);
    return { devices: migrated, added: true, updated: added };
}
module.exports = { migrateDevice, mergeDiscovered };
