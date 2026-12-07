'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { migrateDevice, mergeDiscovered } = require('../lib/device-config');

test('old owd configuration is migrated to identifier', () => {
    const migrated = migrateDevice({ owd: '310416852FDAFF28', name: 'Vorlauf', model: 'DS18B20' });
    assert.equal(migrated.identifier, '310416852FDAFF28');
    assert.equal(migrated.name, 'Vorlauf');
});

test('new DS18B20 is automatically added', () => {
    const result = mergeDiscovered([], '310416852FDAFF28', 1);
    assert.equal(result.added, true);
    assert.equal(result.updated.model, 'DS18B20');
    assert.equal(result.updated.temperatureDivisor, 100);
});

test('existing clear text name and MSP settings are preserved', () => {
    const existing = [{ enabled: true, identifier: '4F00001D47284826', name: 'Schaltschrank', model: 'MSP203', articleNumber: '11171', profile: '11132', channels: 1 }];
    const result = mergeDiscovered(existing, '4F00001D47284826', 5);
    assert.equal(result.added, false);
    assert.equal(result.updated.name, 'Schaltschrank');
    assert.equal(result.updated.model, 'MSP203');
    assert.equal(result.updated.articleNumber, '11171');
    assert.equal(result.updated.profile, '11132');
    assert.equal(result.updated.channels, 5);
});
