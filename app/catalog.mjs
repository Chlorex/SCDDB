import {displayNumber} from './public/value-transform.js';
import {setStatusCatalog} from './public/status.js';
import catalogData from './catalog.json' with { type: 'json' };
export const catalog = catalogData;setStatusCatalog(catalog);
export const fieldById = new Map(catalog.fields.map(f => [f.id, f]));
const clamp = n => Math.max(0, Math.min(1, n));
export function readPath(value, parts) {
  const result={},pending=[{value,index:0,target:result,key:"value"}];
  while(pending.length){const node=pending.pop();if(node.index===parts.length){node.target[node.key]=node.value;continue;}if(node.value==null){node.target[node.key]=undefined;continue;}const part=parts[node.index];if(part==="*"){if(!Array.isArray(node.value)){node.target[node.key]=undefined;continue;}const items=new Array(node.value.length);node.target[node.key]=items;for(let i=node.value.length-1;i>=0;i--)pending.push({value:node.value[i],index:node.index+1,target:items,key:i});}else pending.push({value:node.value[part],index:node.index+1,target:node.target,key:node.key});}
  return result.value;
}
function extracted(f, frame) {
  const ship=frame.vehicle?.state, weapons=frame.weapons, location=frame.actor?.state?.location;
  switch(f.extract){
    case 'shieldFace': return ship?.shields?.faces?.[f.index];
    case 'countermeasure': return weapons ? (weapons.countermeasures||[]).filter(v=>v.type===f.index).reduce((s,v)=>s+(Number(v.amount)||0),0):undefined;
    case 'readyCount': return weapons ? (weapons.weapons||[]).filter(v=>v.readyToFire).length:undefined;
    case 'weaponCount': return weapons ? (weapons.weapons||[]).length:undefined;
    case 'localLocation': return location?.hierarchy?.at(-1)?.displayName;
    case 'systemLocation': return location?.hierarchy?.[0]?.displayName;
    case 'jurisdiction': return location?.jurisdiction?.displayName;
    case 'allPower': return ship?.power&&Object.keys(ship.power).length ? Object.values(ship.power).every(Boolean):undefined;
  }
}
function buildEnumText(field,value){
  const entry=Object.entries(field.enumValues||{}).find(([,v])=>v===value);
  if(!entry)return `Unbekannt (${value})`;
  const keys=Object.keys(field.enumValues), tokens=keys.map(k=>k.split('_'));let common=0;
  while(tokens[0]?.[common]&&tokens.every(t=>t[common]===tokens[0][common]))common++;
  const key=entry[0].split('_').slice(common).join(' ');
  const names={UNSPECIFIED:'Nicht angegeben',NOMINAL:'Normal',OFF:'Aus',OPENED:'Geöffnet',CLOSED:'Geschlossen',LOCKED:'Verriegelt',UNLOCKED:'Entriegelt',ON:'An',ON_FOOT:'Zu Fuß',SEATED:'Sitzend',PILOT:'Pilot',GUNNER:'Bordschütze',CREW:'Besatzung',FRONT_END:'Hauptmenü',LOADING:'Lädt',IN_GAME:'Im Spiel',TRAVELING:'Unterwegs',IDLE:'Bereit',ALIGNING:'Ausrichten',COOLDOWN:'Abkühlen',MINING:'Mining',SALVAGE:'Salvage',SPACESHIP:'Raumschiff',FLIGHT:'Flug',COMBAT:'Kampf',INACTIVE:'Inaktiv',EVA:'Außenbordeinsatz',MISSILE:'Raketenbedienung',REFUEL:'Betankung',SCANNING:'Scannen',QUANTUM_NAVIGATION:'Quantennavigation',TURRET:'Turmbedienung',SCM:'SCM'};
  return names[key.replaceAll(' ','_')]||key.toLowerCase().replace(/^./, c=>c.toUpperCase());
}
const enumLabels=new Map(catalog.fields.filter(f=>f.enumValues).map(f=>[f.id,new Map(Object.values(f.enumValues).map(v=>[v,buildEnumText(f,v)]))]));
function enumText(field,value){return enumLabels.get(field.id)?.get(value)??`Unbekannt (${value})`;}
export function formatValue(field, raw) {
  if(raw==null||(typeof raw==='string'&&!raw.trim()))return null;
  if(Array.isArray(raw)){
    const items=raw.map((v,i)=>{const a=formatValue({...field,repeated:false},v);return a?`${i+1}: ${a.text}${a.unit?' '+a.unit:''}`:null;}).filter(Boolean);
    return items.length?{text:items.join(' · '),unit:'',ratio:null,number:null}:null;
  }
  if(field.kind==='availability')return {text:!raw.enabled?'Nicht vorhanden':raw.active?'Aktiv':'Inaktiv',unit:'',ratio:null,number:null};
  if(field.kind==='gauge'){
    if(!Number.isFinite(raw.current)||(field.ratio&&(!Number.isFinite(raw.max)||raw.max<=0)))return null;
    return field.ratio?{text:displayNumber(field,raw.current/raw.max).toLocaleString('de-DE',{minimumFractionDigits:field.precision??1,maximumFractionDigits:field.precision??1}),unit:'%',ratio:clamp(raw.current/raw.max),number:raw.current/raw.max}
      :{text:displayNumber(field,raw.current).toLocaleString('de-DE',{minimumFractionDigits:field.precision??1,maximumFractionDigits:field.precision??1}),unit:field.unit,ratio:null,number:raw.current};
  }
  if(field.kind==='enum')return field.zeroUnknown&&raw===0?null:{text:enumText(field,raw),unit:'',ratio:null,number:raw};
  if(typeof raw==='boolean')return {text:raw?'Ja':'Nein',unit:'',ratio:null,number:raw?1:0};
  if(field.kind==='string')return {text:String(raw),unit:field.unit,ratio:null,number:null};
  if(field.zeroUnknown&&Number(raw)===0)return null;
  if(field.kind==='uint64'||field.kind==='int64'){
    if(field.id.endsWith('UnixMs')){const ms=Number(raw);return ms>0?{text:new Date(ms).toLocaleString('de-DE',{timeZone:'UTC'})+' UTC',unit:'',ratio:null,number:null,timestamp:ms}:null;}
    return {text:String(raw),unit:field.unit,ratio:null,number:null};
  }
  let number=Number(raw);if(!Number.isFinite(number))return null;
  if(field.sentinel?.abs_ge&&Math.abs(number)>=field.sentinel.abs_ge)return null;
  const original=number;
  number=displayNumber(field,number);
  const integer=['uint32','int32','sint32','fixed32','sfixed32'].includes(field.kind);
  return {text:number.toLocaleString('de-DE',{maximumFractionDigits:integer?0:field.precision}),unit:field.ratio?'%':field.unit,ratio:field.ratio?clamp(original):null,number:original};
}
export function instrumentValues(frame, adaptive) {
  const output={};
  for(const field of catalog.fields){
    const raw=field.kind==='adaptive'?adaptive.health:field.extract?extracted(field,frame):readPath(frame,field.path);
    const value=field.kind==='adaptive'&&raw!=null?{text:String(Math.round(raw*100)),unit:'%',ratio:raw,number:raw}:formatValue(field,raw);
    if(!value)continue;
    value.pulse=field.id.includes('shields')||field.extract==='shieldFace'?adaptive.pulses.shields
      :field.kind==='adaptive'||field.id==='vehicle.state.health'||field.id.startsWith('actor.vitals.health')?adaptive.pulses.health:0;
    if(field.kind==='adaptive')value.label=adaptive.healthLabel;
    output[field.id]=value;
  }
  return output;
}
