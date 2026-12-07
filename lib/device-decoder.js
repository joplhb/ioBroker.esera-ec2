'use strict';
const FAMILY={'10':'DS18S20','22':'DS1822','28':'DS18B20','26':'DS2438'};
const TEMPERATURE=new Set(['DS18B20','DS18S20','DS1822']);
function normalizeId(v){return String(v??'').trim().toUpperCase().replace(/[^0-9A-Z]/g,'')}
function detectFamilyModel(id){id=normalizeId(id);return id.length===16?(FAMILY[id.slice(0,2)]||FAMILY[id.slice(-2)]||'GENERIC'):'GENERIC'}
function isTemperatureModel(model){return TEMPERATURE.has(String(model).toUpperCase())}
function selectDecoder(id,cfg={}){if(String(cfg.model??'').toUpperCase()==='MSP203'||String(cfg.articleNumber??'')==='11171')return'MSP203';const m=String(cfg.model??'AUTO').toUpperCase();return m&&m!=='AUTO'?m:detectFamilyModel(id)}
function decodeMspChannel(channel,value,cfg={}){const raw=Number(value),v=raw/100;switch(+channel){case 1:return{temperature:v};case 2:return{voltage:v};case 3:return raw===10000?{}:{humidity:v};case 4:return{dewPoint:v};case 5:return{smoke:v,smokeWarning:v>=Number(cfg.smokeWarning??500),smokeAlarm:v>=Number(cfg.smokeAlarm??1000)};default:return{[`channel${channel}`]:value}}}
function decodeRecord(id,channel,value,cfg={}){const decoder=selectDecoder(id,cfg);if(decoder==='MSP203')return{decoder,values:decodeMspChannel(channel,value,cfg)};if(isTemperatureModel(decoder))return{decoder,values:{temperature:Number(value)/(Number(cfg.temperatureDivisor)||100)}};return{decoder,values:{[`channel${channel}`]:value}}}
function isInvalidMspCycle(channels){return[1,2,3,4,5].every(n=>Number(channels[n])===255)}
module.exports={normalizeId,detectFamilyModel,isTemperatureModel,selectDecoder,decodeMspChannel,decodeRecord,isInvalidMspCycle};
