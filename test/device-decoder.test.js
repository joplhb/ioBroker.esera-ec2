'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const decoder = require('../lib/device-decoder');

test('MSP203 is selected by model', () => {
    assert.equal(decoder.selectDecoder('4F00001D47284826', { model: 'MSP203' }), 'MSP203');
});

test('MSP203 is selected by article number even with AUTO or DS2438', () => {
    assert.equal(decoder.selectDecoder('4F00001D47284826', { model: 'AUTO', articleNumber: '11171', profile: '11132' }), 'MSP203');
    assert.equal(decoder.selectDecoder('4F00001D47284826', { model: 'DS2438', articleNumber: 11171 }), 'MSP203');
});

test('MSP203 record mapping and scaling', () => {
    const config = { model: 'AUTO', articleNumber: '11171', profile: '11132', smokeWarning: 5, smokeAlarm: 10 };
    assert.deepEqual(decoder.decodeRecord('4F00001D47284826', 1, 2345, config), { decoder: 'MSP203', values: { temperature: 23.45 } });
    assert.deepEqual(decoder.decodeRecord('4F00001D47284826', 2, 501, config), { decoder: 'MSP203', values: { voltage: 5.01 } });
    assert.deepEqual(decoder.decodeRecord('4F00001D47284826', 3, 4567, config), { decoder: 'MSP203', values: { humidity: 45.67 } });
    assert.deepEqual(decoder.decodeRecord('4F00001D47284826', 4, 1100, config), { decoder: 'MSP203', values: { dewPoint: 11 } });
    assert.deepEqual(decoder.decodeRecord('4F00001D47284826', 5, 255, config), { decoder: 'MSP203', values: { smoke: 2.55, smokeWarning: false, smokeAlarm: false } });
});

test('known invalid humidity value is ignored', () => {
    assert.deepEqual(decoder.decodeMsp203(3, 10000, {}), {});
});

test('ESERA reversed family byte is recognized', () => {
    assert.equal(decoder.detectFamilyModel('310416852FDAFF28'), 'DS18B20');
    assert.equal(decoder.detectFamilyModel('4F00001D47284826'), 'DS2438');
});
