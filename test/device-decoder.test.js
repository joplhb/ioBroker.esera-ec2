'use strict';const test=require('node:test'),a=require('node:assert/strict'),d=require('../lib/device-decoder');
test('MSP203 profile 11132 mapping',()=>{const c={smokeWarning:5,smokeAlarm:10};a.deepEqual(d.decodeMsp203(1,2345,c),{temperature:23.45});a.deepEqual(d.decodeMsp203(2,501,c),{voltage:5.01});a.deepEqual(d.decodeMsp203(3,4567,c),{humidity:45.67});a.deepEqual(d.decodeMsp203(4,1100,c),{dewPoint:11});a.deepEqual(d.decodeMsp203(5,255,c),{smoke:2.55,smokeWarning:false,smokeAlarm:false})});
test('humidity 10000 is ignored',()=>a.deepEqual(d.decodeMsp203(3,10000,{}),{}));
test('reversed DS18B20 family',()=>a.equal(d.detectModel('310416852FDAFF28'),'DS18B20'));
