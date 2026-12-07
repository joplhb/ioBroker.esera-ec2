'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const d=require('../lib/device-decoder'),c=require('../lib/device-config'),p=require('../lib/protocol');
test('invalid MSP cycle',()=>a.equal(d.isInvalidMspCycle({1:255,2:255,3:255,4:255,5:255}),true));
test('valid MSP cycle',()=>a.equal(d.isInvalidMspCycle({1:2200,2:500,3:4500,4:1000,5:255}),false));
test('MSP selected from article',()=>a.equal(d.selectDecoder('4F00001D47284826',{model:'DS2438',articleNumber:'11171'}),'MSP203'));
test('groups legacy devices',()=>{const g=c.splitDevices({devices:[{identifier:'310416852FDAFF28',model:'DS18B20',name:'Zirkulation'},{identifier:'4F00001D47284826',model:'MSP203',articleNumber:'11171'}]});a.equal(g.temperatureSensors.length,1);a.equal(g.multiSensors.length,1);a.equal(g.temperatureSensors[0].name,'Zirkulation')});
test('parser channels',()=>{a.equal(p.parse('1_4F00001D47284826_5|255').channel,5);a.equal(p.parse('1_310416852FDAFF28|3043').value,3043)});
test('split configuration is stable after migration',()=>{const first=c.splitDevices({devices:[{identifier:'310416852FDAFF28',model:'DS18B20'}]});const second=c.splitDevices({devices:[],temperatureSensors:first.temperatureSensors,multiSensors:first.multiSensors});a.deepEqual(second,first)});
