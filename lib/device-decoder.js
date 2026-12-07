'use strict';
const FAMILY_MODELS = { '10': 'DS18S20', '22': 'DS1822', '28': 'DS18B20', '26': 'DS2438' };
function normalizeId(identifier) {
    return String(identifier ?? '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
}
function detectFamilyModel(identifier) {
    const id = normalizeId(identifier);
    if (id.length !== 16) return 'GENERIC';
    return FAMILY_MODELS[id.slice(0, 2)] || FAMILY_MODELS[id.slice(-2)] || 'GENERIC';
}
function isMsp203(config = {}) {
    return String(config.model ?? '').trim().toUpperCase() === 'MSP203' ||
        String(config.articleNumber ?? '').trim() === '11171';
}
function selectDecoder(identifier, config = {}) {
    if (isMsp203(config)) return 'MSP203';
    const configured = String(config.model ?? 'AUTO').trim().toUpperCase();
    if (configured && configured !== 'AUTO') return configured;
    return detectFamilyModel(identifier);
}
function decodeMsp203(channel, value, config = {}) {
    const raw = Number(value);
    const scaled = raw / 100;
    switch (Number(channel)) {
        case 1: return { temperature: scaled };
        case 2: return { voltage: scaled };
        case 3: return raw === 10000 ? {} : { humidity: scaled };
        case 4: return { dewPoint: scaled };
        case 5: {
            const smoke = scaled;
            return {
                smoke,
                smokeWarning: smoke >= Number(config.smokeWarning ?? 500),
                smokeAlarm: smoke >= Number(config.smokeAlarm ?? 1000),
            };
        }
        default: return { [`channel${channel}`]: value };
    }
}
function decodeRecord(identifier, channel, value, config = {}) {
    const decoder = selectDecoder(identifier, config);
    if (decoder === 'MSP203') return { decoder, values: decodeMsp203(channel, value, config) };
    if (['DS18B20', 'DS18S20', 'DS1822'].includes(decoder)) {
        return { decoder, values: { temperature: Number(value) / (Number(config.temperatureDivisor) || 100) } };
    }
    return { decoder, values: { [`channel${channel}`]: value } };
}
function defaultDevice(identifier, channel = 1) {
    const id = normalizeId(identifier);
    const family = detectFamilyModel(id);
    return {
        enabled: true,
        identifier: id,
        name: `${family} ${id}`,
        model: family === 'GENERIC' ? 'AUTO' : family,
        articleNumber: '',
        profile: '',
        temperatureDivisor: 100,
        channels: Math.max(1, Number(channel) || 1),
    };
}
module.exports = { normalizeId, detectFamilyModel, isMsp203, selectDecoder, decodeMsp203, decodeRecord, defaultDevice };
