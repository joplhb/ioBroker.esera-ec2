'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('../lib/protocol');

test('parses temperature telegram without explicit channel', () => {
    const result = parse('1_310416852FDAFF28|3043');
    assert.equal(result.kind, 'onewire');
    assert.equal(result.channel, 1);
    assert.equal(result.value, 3043);
});

test('parses MSP203 channel telegram', () => {
    const result = parse('1_4F00001D47284826_5|255');
    assert.equal(result.kind, 'onewire');
    assert.equal(result.channel, 5);
    assert.equal(result.value, 255);
});
