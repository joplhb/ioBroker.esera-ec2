'use strict';
const normalizeId=x=>String(x??'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
const families={'28':'DS18B20','10':'DS18S20','22':'DS1822','26':'DS2438'};
function family(id){id=normalizeId(id);return families[id.slice(-2)]||families[id.slice(0,2)]||'GENERIC'}
function parse(line){const raw=String(line).trim();let m;
 if(/^READY\b/i.test(raw))return{kind:'ready',raw};
 m=raw.match(/^LST\|(\d+)_OWD(\d+)\|([0-9A-F]{16})\|([^|\r\n]*)/i);if(m)return{kind:'mapping',controller:+m[1],owd:+m[2],rom:m[3].toUpperCase(),model:m[4].trim(),raw};
 m=raw.match(/^(?:EVT\|)?(\d+)_SYS([123])(?:_([12]))?\|(-?\d+(?:[.,]\d+)?)$/i);if(m)return{kind:'system',controller:+m[1],system:+m[2],record:m[3]?+m[3]:null,value:Number(m[4].replace(',','.')),raw};
 m=raw.match(/^(?:EVT\|)?(\d+)_(OWD\d+|[0-9A-F]{16})(?:_(\d+))?\|(-?\d+(?:[.,]\d+)?)$/i);if(m)return{kind:'onewire',controller:+m[1],identifier:m[2].toUpperCase(),channel:m[3]?+m[3]:1,value:Number(m[4].replace(',','.')),raw};
 return{kind:'other',raw};}
function resolve(identifier,map){const id=normalizeId(identifier);if(!/^OWD\d+$/.test(id))return id;return map.get(Number(id.slice(3)))||null}
function decode(id,channel,value,cfg){const model=String(cfg.model||family(id)).toUpperCase(),msp=model==='MSP203'||String(cfg.articleNumber)==='11171';if(msp){const names={1:'temperature',2:'voltage',3:'humidity',4:'dewPoint',5:'smoke'};const name=names[channel];if(!name||channel===3&&value===10000)return{};return{[name]:value/100}}if(['DS18B20','DS18S20','DS1822'].includes(model))return{temperature:value/(Number(cfg.temperatureDivisor)||100)};return{[`channel${channel}`]:value}}
module.exports={parse,normalizeId,family,resolve,decode};
