'use strict';
function numberOrText(v){const s=String(v).trim().replace(',','.');return /^[-+]?\d+(?:\.\d+)?$/.test(s)?Number(s):String(v).trim()}
function parse(line){const raw=String(line).trim();if(/^READY\b/i.test(raw)||/(?:^|[|_])READY(?:$|[|_])/i.test(raw))return{kind:'ready',raw};let m=raw.match(/^(?:EVT\|)?(\d+)_SYS([123])(?:_([12]))?\|(-?\d+(?:[.,]\d+)?)$/i);if(m)return{kind:'system',controller:+m[1],system:+m[2],record:m[3]?+m[3]:null,value:numberOrText(m[4]),raw};m=raw.match(/^(?:EVT\|)?(\d+)_([0-9A-F]{16}|OWD\d+)(?:_(\d+))?\|(.+)$/i);if(m)return{kind:'onewire',controller:+m[1],identifier:m[2].toUpperCase(),channel:m[3]?+m[3]:1,value:numberOrText(m[4]),raw};return{kind:'other',raw}}
const bits=(v,n)=>Array.from({length:n},(_,i)=>(Number(v)&(1<<i))!==0);
const relayCommand=(channel,value)=>`set,sys,out,${channel},${value?1:0}`;
const analogCommand=raw=>`set,sys,ana,${Math.max(0,Math.min(1000,Math.round(Number(raw))))}`;
module.exports={parse,bits,relayCommand,analogCommand};
