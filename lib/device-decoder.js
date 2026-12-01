'use strict';
const FAMILY_MODELS={'10':'DS18S20','22':'DS1822','28':'DS18B20','26':'DS2438'};
function normalizeId(id){return String(id??'').trim().toUpperCase().replace(/[^0-9A-Z]/g,'')}
function detectModel(identifier,configured='AUTO'){if(configured&&configured!=='AUTO')return configured;const id=normalizeId(identifier);if(id.length===16)return FAMILY_MODELS[id.slice(0,2)]||FAMILY_MODELS[id.slice(-2)]||'GENERIC';return'GENERIC'}
function decodeMsp203(channel,value,config={}){const raw=Number(value),scaled=raw/100;switch(Number(channel)){case 1:return{temperature:scaled};case 2:return{voltage:scaled};case 3:return raw===10000?{}:{humidity:scaled};case 4:return{dewPoint:scaled};case 5:{const smoke=scaled;return{smoke,smokeWarning:smoke>=Number(config.smokeWarning??500),smokeAlarm:smoke>=Number(config.smokeAlarm??1000)}}default:return{[`channel${channel}`]:value}}}
function decodeRecord(model,channel,value,config={}){if(model==='MSP203'||String(config.profile)==='11132'&&String(config.articleNumber)==='11171')return decodeMsp203(channel,value,config);if(['DS18B20','DS18S20','DS1822'].includes(model))return{temperature:Number(value)/(Number(config.temperatureDivisor)||100)};return{[`channel${channel}`]:value}}
module.exports={normalizeId,detectModel,decodeMsp203,decodeRecord};
