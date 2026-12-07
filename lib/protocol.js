'use strict';
function numberOrText(value) {
    const normalized = String(value).trim().replace(',', '.');
    return /^[-+]?\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : String(value).trim();
}
function parse(line) {
    const raw = String(line).trim();
    if (/^READY\b/i.test(raw) || /(?:^|[|_])READY(?:$|[|_])/i.test(raw)) return { kind: 'ready', raw };
    if (/^(?:ERR|ERROR|NACK)\b/i.test(raw)) return { kind: 'error', raw };
    if (/^(?:OK|ACK)\b/i.test(raw)) return { kind: 'ack', raw };
    let match = raw.match(/^(?:EVT\|)?(\d+)_SYS([123])(?:_([12]))?\|(-?\d+(?:[.,]\d+)?)$/i);
    if (match) return { kind: 'system', controller: +match[1], system: +match[2], record: match[3] ? +match[3] : null, value: numberOrText(match[4]), raw };
    match = raw.match(/^(?:EVT\|)?(\d+)_([0-9A-F]{16}|OWD\d+)(?:_(\d+))?\|(.+)$/i);
    if (match) return { kind: 'onewire', controller: +match[1], identifier: match[2].toUpperCase(), channel: match[3] ? +match[3] : 1, value: numberOrText(match[4]), raw };
    return { kind: 'other', raw };
}
const bits = (value, count) => Array.from({ length: count }, (_, index) => (Number(value) & (1 << index)) !== 0);
const relayCommand = (channel, value) => `set,sys,out,${channel},${value ? 1 : 0}`;
const analogCommand = raw => `set,sys,ana,${Math.max(0, Math.min(1000, Math.round(Number(raw))))}`;
module.exports = { parse, bits, relayCommand, analogCommand };
