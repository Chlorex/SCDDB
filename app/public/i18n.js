import {displayNumber} from './value-transform.js';
import {statusText} from './status.js';
let dictionaries={de:{},en:{},fr:{}},language='de';
const originals=new WeakMap(),attributes=new WeakMap();
export const languages=['de','en','fr'];
export const getLanguage=()=>language;
export const locale=()=>({de:'de-DE',en:'en-GB',fr:'fr-FR'}[language]);
export function installLocales(value){dictionaries=value;}
export async function initI18n(){const response=await fetch('/locales.json');if(!response.ok)throw Error('language');installLocales(await response.json());if(typeof document!=='undefined')translateDOM();}
export function t(key,values={},lang=language){let text=dictionaries[lang]?.[key]??key;for(const [name,value]of Object.entries(values))text=text.replaceAll('{'+name+'}',String(value));return text;}
export function setLanguage(value){if(!languages.includes(value))return;const changed=language!==value;language=value;if(typeof document!=='undefined'){document.documentElement.lang=value;if(changed)translateDOM();const donate=document.querySelector('#donation .donate-button');if(donate){const source='/branding/paypal-donate'+(value==='de'?'':'-'+value)+'.gif';if(donate.getAttribute('src')!==source)donate.setAttribute('src',source);}for(const b of document.querySelectorAll('[data-language]'))b.setAttribute('aria-pressed',String(b.dataset.language===value));if(changed)document.dispatchEvent(new CustomEvent('languagechange'));}}
export function translateDOM(root=document.body){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;if(['SCRIPT','STYLE','TEXTAREA'].includes(node.parentElement?.tagName)||node.parentElement?.closest('[translate="no"]'))continue;
  let original=originals.get(node);if(!original&&Object.hasOwn(dictionaries.de,node.nodeValue.trim())){original={key:node.nodeValue.trim(),before:node.nodeValue.match(/^\s*/)[0],after:node.nodeValue.match(/\s*$/)[0]};originals.set(node,original);}
  if(original)node.nodeValue=original.before+t(original.key)+original.after;
 }
 for(const el of [root,...root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')]){
  if(el.closest('[translate="no"]'))continue;
  let map=attributes.get(el);if(!map){map={};attributes.set(el,map);}
  for(const name of ['placeholder','title','aria-label','alt']){
   const value=el.getAttribute(name),cached=map[name];
   if(cached&&value!==cached.last)delete map[name];
   if(!map[name]&&value&&Object.hasOwn(dictionaries.de,value))map[name]={key:value,last:value};
   if(map[name]){const next=t(map[name].key);el.setAttribute(name,next);map[name].last=next;}
  }
 }
}
export const fieldLabel=field=>field.label.split(' · ').map(part=>t(part)).join(' · ');
export function fieldDescription(field){
 if(field.kind==='adaptive')return t('Wechselt je nach Besatzungsrolle zwischen Spieler- und Schiffsgesundheit.');
 if(field.extract)return t('Aus dokumentierten Telemetriefeldern zusammengefasst.');
 return t('Telemetriewert: {label}. Verfügbarkeit abhängig vom Spielzustand und den aktivierten Telemetrieoptionen.',{label:fieldLabel(field)});
}
export function readingText(field,reading,profile={}){
 const decimals=Number.isInteger(profile.visual?.decimals)&&profile.visual.decimals>=0&&profile.visual.decimals<=3?profile.visual.decimals:null;
 const status=statusText(field,reading,profile,t);if(status!==null)return status;
 if(field.kind==='string')return reading.text;
 if(['bool','availability','enum'].includes(field.kind))return reading.text.split(' · ').map(part=>{const match=part.match(/^(\d+: )(.*)$/),text=match?match[2]:part,unknown=text.match(/^Unbekannt \((.*)\)$/);return (match?match[1]:'')+(unknown?t('Unbekannt ({value})',{value:unknown[1]}):t(text));}).join(' · ');
 if(reading.timestamp)return new Date(reading.timestamp).toLocaleString(locale(),{timeZone:'UTC'})+' UTC';
 if(field.repeated)return reading.text.split(' · ').map(part=>{const match=part.match(/^(\d+: )(-?[\d.,]+)(.*)$/);if(!match)return part;const number=Number(match[2].replaceAll('.','').replace(',','.'));return Number.isFinite(number)?match[1]+number.toLocaleString(locale(),{minimumFractionDigits:decimals??(field.precision??1),maximumFractionDigits:decimals??(field.precision??1)})+match[3]:part;}).join(' · ');
 if(Number.isFinite(reading.number)){
  const number=displayNumber(field,reading.number);
  const digits=decimals??(field.precision??(field.kind==='adaptive'||/^(u?int32|sint32|s?fixed32)$/.test(field.kind)?0:1));
  return number.toLocaleString(locale(),{minimumFractionDigits:digits,maximumFractionDigits:digits});
 }
 return reading.text;
}
