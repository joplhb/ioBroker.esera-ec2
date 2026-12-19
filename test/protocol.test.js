'use strict';const test=require('node:test'),a=require('node:assert/strict');const p=require('../lib/protocol'),c=require('../lib/device-config');
test('OWD telegram maps to canonical ROM',()=>{const m=p.parse('1_OWD18|5581');a.equal(m.kind,'onewire');const map=new Map([[18,'4506226147583B28']]);const id=p.resolve(m.identifier,map);a.equal(id,'4506226147583B28');a.deepEqual(p.decode(id,m.channel,m.value,{model:'DS18B20'}),{temperature:55.81})});
test('LST mapping parsed',()=>{const m=p.parse('LST|1_OWD18|4506226147583B28|DS18B20');a.equal(m.kind,'mapping');a.equal(m.owd,18);a.equal(m.rom,'4506226147583B28')});
test('unknown OWD does not create phantom ROM',()=>a.equal(p.resolve('OWD99',new Map()),null));
test('MSP invalid cycle input',()=>{const m=p.parse('1_OWD1_5|255');a.equal(m.channel,5);a.equal(m.value,255)});
test('config preserves clear names',()=>{const g=c.groups({temperatureSensors:[{identifier:'4506226147583B28',model:'DS18B20',name:'Warmwasser'}]});a.equal(c.add(g,'4506226147583B28',1).device.name,'Warmwasser')});
