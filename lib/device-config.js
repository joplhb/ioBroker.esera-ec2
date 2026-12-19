'use strict';
const{normalizeId,family}=require('./protocol');
const temps=new Set(['DS18B20','DS18S20','DS1822']);
function migrate(d){const identifier=normalizeId(d.identifier||d.owd),model=d.model&&d.model!=='AUTO'?d.model:family(identifier);return{...d,identifier,model,name:d.name||`${model} ${identifier}`,enabled:d.enabled!==false,channels:Number(d.channels)||1,temperatureDivisor:Number(d.temperatureDivisor)||100}}
function groups(native){const m=new Map();for(const x of [...(native.devices||[]),...(native.temperatureSensors||[]),...(native.multiSensors||[])]){const d=migrate(x);if(d.identifier)m.set(d.identifier,{...(m.get(d.identifier)||{}),...d})}const temperatureSensors=[],multiSensors=[];for(const d of m.values())(temps.has(d.model)?temperatureSensors:multiSensors).push(d);return{temperatureSensors,multiSensors}}
function add(g,id,channel){id=normalizeId(id);let d=[...g.temperatureSensors,...g.multiSensors].find(x=>x.identifier===id);let changed=false;if(!d){d=migrate({identifier:id});(temps.has(d.model)?g.temperatureSensors:g.multiSensors).push(d);changed=true}if(channel>d.channels){d.channels=channel;changed=true}return{device:d,changed}}
module.exports={groups,add};
