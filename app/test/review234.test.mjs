import test from 'node:test';
import assert from 'node:assert/strict';
import {displayNumber} from '../public/value-transform.js';
import {HistorySeries,chartNumber,transparency} from '../public/history.js';
import {readingText,setLanguage,installLocales} from '../public/i18n.js';
import {readPath,formatValue,instrumentValues,catalog} from '../catalog.mjs';
import {OverlayPresence} from '../overlay-presence.mjs';
import {shortcutFromEvent} from '../public/overlay-policy.js';

test('display conversion agrees between reading, chart and raw conversion including zero multiplier',()=>{
 setLanguage('en');
 const field={id:'f',kind:'float',transform:{multiply:0,add:5},precision:1};
 assert.equal(displayNumber(field,99),5);assert.equal(chartNumber(field,{number:99}),5);
 assert.equal(readingText(field,{number:99}),'5.0');
 const ratio={id:'r',kind:'float',ratio:true,transform:{multiply:100,add:1},precision:0};
 assert.equal(displayNumber(ratio,.12),13);assert.equal(chartNumber(ratio,{number:.12}),13);
 assert.equal(readingText(ratio,{number:.12}),'13');
 assert.equal(displayNumber({deadband:.1},.01),0);assert.equal(displayNumber({},NaN),null);
});
test('precision override zero and 1–3 decimals apply to scalar and repeated ratios in every language',()=>{
 for(const lang of ['de','en','fr']){setLanguage(lang);
  const f={id:'p',kind:'float',ratio:true,precision:2},profile={visual:{decimals:0}};
  assert.equal(readingText(f,{number:.1},profile),'10');
  assert.equal(readingText({...f,repeated:true},{text:'1: 10,00% · 2: 12,50%'},profile),'1: 10% · 2: 13%');
  for(const decimals of [1,2,3])assert.equal(readingText(f,{number:.1},{visual:{decimals}}),new Intl.NumberFormat({de:'de-DE',en:'en-GB',fr:'fr-FR'}[lang],{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(10));
 }setLanguage('de');
});
test('long histories retain their duration, trim immediately when shortened and leave path gaps',()=>{
 const s=new HistorySeries();s.setDuration(600000);
 for(let at=0;at<=600000;at+=500)s.push(at,at,'player');
 assert.equal(s.points.length,1201);s.push(3,602500,'player');
 assert.ok(s.points.length>1100);assert.ok((s.geometry().path.match(/M/g)||[]).length>1);
 s.setDuration(10000);assert.ok(s.points.every(p=>p.at>=592500));assert.ok(s.points.length<=22);
 for(const value of [0,'0',50,'100'])assert.equal(transparency(value),Number(value));
 for(const value of ['',null,-1,101,NaN])assert.equal(transparency(value),50);
});
test('iterative paths preserve wildcard nesting, missing data and deep paths',()=>{
 assert.deepEqual(readPath({a:[{b:[{x:1},{x:2}]},{b:[{x:3}]}]},['a','*','b','*','x']),[[1,2],[3]]);
 assert.equal(readPath({},['a','*']),undefined);
 let value=42;const parts=[];for(let i=0;i<12000;i++){value={x:value};parts.push('x');}
 assert.equal(readPath(value,parts),42);
});
test('catalogue skips empty power and malformed countermeasure counts do not concatenate',()=>{
 const adaptive={health:null,pulses:{shields:0,health:0}};
 const empty=instrumentValues({vehicle:{state:{power:{}}}},adaptive);
 const power=catalog.fields.find(f=>f.extract==='allPower');assert.equal(empty[power.id],undefined);
 const cm=catalog.fields.find(f=>f.extract==='countermeasure');
 const values=instrumentValues({weapons:{countermeasures:[{type:cm.index,amount:'4'},{type:cm.index,amount:null},{type:cm.index,amount:'bad'},{type:cm.index,amount:2}]}},adaptive);
 assert.equal(values[cm.id].number,6);
 assert.equal(formatValue({id:'g',kind:'gauge',precision:1},{current:1234.5,max:2000}).text,'1.234,5');
});
test('overlay heartbeats notify only on availability transitions',()=>{
 let now=0,callback,changes=0;const p=new OverlayPresence({now:()=>now,onChange:()=>changes++,schedule:fn=>(callback=fn,1),cancel(){}});
 const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
 p.update(a,true);p.update(a,true);p.update(b,true);p.update(a,false);assert.equal(changes,1);
 now=9000;callback();assert.equal(changes,2);p.clear();assert.equal(changes,2);
});
test('AltGr capture does not create a global shortcut',()=>{
 assert.equal(shortcutFromEvent({code:'KeyQ',key:'@',ctrlKey:true,altKey:true,shiftKey:false,getModifierState:()=>true}),null);
 assert.equal(shortcutFromEvent({code:'KeyA',key:'a',ctrlKey:true,altKey:false,shiftKey:false}), 'Ctrl+A');
});
