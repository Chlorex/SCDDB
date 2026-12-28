import {cleanVisual} from './public/tile-visual.js';
import {statusOptions} from './public/status.js';
import {activationModes,validShortcut} from './public/overlay-policy.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { catalog,fieldById } from './catalog.mjs';
import {themes,defaultTheme} from './public/themes.js';
import { canChart,defaultHistory } from './public/history.js';
import { rectangle,fits,firstSpace } from './public/layout.js';

export class SettingsError extends Error { constructor(code){super(code);this.code=code;} }
const fail=code=>{throw new SettingsError(code);};
const dashboard=(name='Dashboard 1')=>({id:crypto.randomUUID(),name,columns:5,rows:5,tiles:[]});
const initial=()=>({layoutVersion:3,version:2,revision:0,language:'en',globalTheme:defaultTheme.id,profiles:{},defaults:{},dashboards:[dashboard()]});
const tabName=value=>{if(typeof value!=='string'||!value.trim()||value.trim().length>60)fail('tab-name');return value.trim();};
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function profile(input,existing){
 if(!input||!fieldById.has(input.field))fail('field');
 const aliasKeys=new Set(statusOptions(fieldById.get(input.field)).map(o=>o.key));
 const explicitAliases=input!==existing&&Object.hasOwn(input,'statusAliases');let aliases=explicitAliases?input.statusAliases:(existing?.field===input.field?existing?.statusAliases:undefined);
 if(!explicitAliases&&aliases&&Object.getPrototypeOf(aliases)===Object.prototype)aliases=Object.fromEntries(Object.entries(aliases).filter(([key])=>aliasKeys.has(key)));
 if(aliases!==undefined){if(!aliases||Object.getPrototypeOf(aliases)!==Object.prototype||Object.keys(aliases).length>128||Object.entries(aliases).some(([key,value])=>!aliasKeys.has(key)||typeof value!=='string'||value.length>100))fail('status-alias');}
 const field=fieldById.get(input.field),theme=themes.find(t=>t.id===input.theme);
 if(!theme&&input.theme!=='manual')fail('theme');
 if(!Array.isArray(input.colors)||input.colors.length!==4||!input.colors.every(v=>/^#[0-9a-f]{6}$/i.test(v)))fail('colors');
 if(!integer(input.transparency,0,100)||typeof input.history!=='boolean')fail('options');
 if(input.title!=null&&(typeof input.title!=='string'||input.title.length>100))fail('title');
 if(input.action!=null&&(typeof input.action!=='string'||input.action.length>160||!/^[a-zA-Z0-9_.-]*$/.test(input.action)))fail('action');
 for(const key of ['dashboardFrame','obsFrame','manufacturerDesign','hideInOverlay'])if(input[key]!==undefined&&typeof input[key]!=='boolean')fail('options');
 if(input.hideWithoutData!==undefined&&typeof input.hideWithoutData!=='boolean')fail('options');
 if(input.actionOnly&&!input.action)fail('action');
 if(input.action&&!input.actionOnly&&field.action!==input.action)fail('action');
 return {...(aliases!==undefined?{statusAliases:Object.fromEntries(Object.entries(aliases).filter(([,v])=>v.trim()).map(([k,v])=>[k,v.trim()]))}:{}),visual:cleanVisual(input.visual??existing?.visual),group:String(input.group??existing?.group??'').slice(0,60),id:existing?.id||crypto.randomUUID(),field:field.id,title:input.title?.trim()||'',theme:input.theme,colors:input.colors.map(s=>s.toUpperCase()),transparency:input.transparency,history:canChart(field)&&input.history,action:input.action||'',actionOnly:input.actionOnly===true,createdAt:existing?.createdAt||Date.now(),lastOpenedAt:existing?.lastOpenedAt||0,obsLinkCreated:existing?.obsLinkCreated===true,...Object.fromEntries(['dashboardFrame','obsFrame','manufacturerDesign','hideInOverlay'].filter(key=>input[key]!==undefined||existing?.[key]!==undefined).map(key=>[key,input[key]??existing[key]])),...((input.hideWithoutData??existing?.hideWithoutData)!==undefined?{hideWithoutData:input.hideWithoutData??existing.hideWithoutData}:{})};
}
const defaultProfile=field=>({field,theme:defaultTheme.id,colors:[...defaultTheme.colors],transparency:50,history:defaultHistory(fieldById.get(field))});
function normalizeGrid(dashboard){
 const occupied=new Set(dashboard.tiles.filter(t=>t.locked).map(t=>t.y*dashboard.columns+t.x));
 for(const tile of dashboard.tiles.filter(t=>!t.locked)){
  let slot=tile.y*dashboard.columns+tile.x;
  if(tile.x>=dashboard.columns||tile.y>=dashboard.rows||occupied.has(slot)){
   slot=0;const maxSlots=dashboard.columns*dashboard.rows;while(slot<maxSlots&&occupied.has(slot))slot++;if(slot>=maxSlots)fail('capacity');
   tile.x=slot%dashboard.columns;tile.y=Math.floor(slot/dashboard.columns);
  }
  occupied.add(slot);
 }
}
export class SettingsStore {
 constructor(dir){
  this.history=new Map();this.future=new Map();this.backupFile=path.join(dir,'layout-backups.json');
  this.file=path.join(dir,'display-settings.json');this.languageFile=path.join(dir,'language.txt');this.value=initial();this.loadWarnings=[];
  if(fs.existsSync(this.file)){
   let migrated=false;
   try { const saved=JSON.parse(fs.readFileSync(this.file,'utf8'));if(Object.hasOwn(saved,'loadWarnings')){delete saved.loadWarnings;migrated=true;}if(saved.version===1&&saved.dashboard){saved.version=2;saved.dashboards=[{...saved.dashboard,id:crypto.randomUUID(),name:'Dashboard 1'}];delete saved.dashboard;migrated=true;}if(saved.layoutVersion!==3){if(!fs.existsSync(this.file+'.pre-0.8-backup'))fs.copyFileSync(this.file,this.file+'.pre-0.8-backup');saved.layoutVersion=3;}if(!saved.globalTheme)saved.globalTheme=defaultTheme.id;const removed=this.removeUnknownProfiles(saved);if(removed){const backup=this.file+'.pre-sdk-fields-backup';if(!fs.existsSync(backup))fs.copyFileSync(this.file,backup);this.loadWarnings.push({key:'settings.removed-profiles',count:removed});migrated=true;}const modified=fs.statSync(this.file).mtimeMs;for(const p of Object.values(saved.profiles||{})){if(p.createdAt===undefined){p.createdAt=modified;migrated=true;}if(p.lastOpenedAt===undefined){p.lastOpenedAt=0;migrated=true;}if(p.obsLinkCreated===undefined){p.obsLinkCreated=p.obsFrame!==false;migrated=true;}}this.validate(saved);this.value=saved; }
   catch {const backup=this.file+'.invalid-'+Date.now();fs.copyFileSync(this.file,backup);this.loadWarnings=[{key:'settings.invalid-backup',backup:path.basename(backup)}];migrated=true;}
   if(migrated){
    // Keep an untouched v1 file before persisting the new layout format.
    if(!fs.existsSync(this.file+'.v1-backup'))fs.copyFileSync(this.file,this.file+'.v1-backup');
    this.persist(this.value);
   }
  }
  if(!fs.existsSync(this.file))this.persist(this.value);
  fs.writeFileSync(this.languageFile,this.value.language,{mode:0o600});
 }
 validate(s){
  if(!s||s.version!==2||!integer(s.revision,0,Number.MAX_SAFE_INTEGER)||!['de','en','fr'].includes(s.language)||!themes.some(t=>t.id===s.globalTheme)||!s.profiles||!s.defaults||!Array.isArray(s.dashboards)||!s.dashboards.length||s.dashboards.length>32)fail('settings');
  if(s.dashboardPresentation&&!['fullscreen','topmost','clickable','locked'].every(k=>typeof s.dashboardPresentation[k]==='boolean'))fail('appearance');
  if(s.overlayPresentation&&!['fullscreen','topmost','clickable','locked'].every(k=>typeof s.overlayPresentation[k]==='boolean'))fail('appearance');
  if(s.obsOverlay){const o=s.obsOverlay;if(!o||typeof o.visible!=='boolean'||typeof o.followHotkey!=='boolean'||(o.dashboard!==null&&o.dashboard!==undefined&&(typeof o.dashboard!=='string'||!/^[a-f0-9-]{36}$/.test(o.dashboard))))fail('appearance');}
  if(s.multiDashboard!==undefined&&typeof s.multiDashboard!=='boolean')fail('settings');
  if(s.dashboardAppearance){const a=s.dashboardAppearance;if(!integer(a.backgroundTransparency,0,100)||typeof a.topmost!=='boolean'||typeof a.clickThrough!=='boolean')fail('appearance');}
  if(s.dashboardAppearance?.transparencyEnabled!==undefined&&typeof s.dashboardAppearance.transparencyEnabled!=='boolean')fail('appearance');
  if(s.dashboardWindowPreferences){if(Object.getPrototypeOf(s.dashboardWindowPreferences)!==Object.prototype||Object.keys(s.dashboardWindowPreferences).length>32)fail('appearance');for(const [key,a]of Object.entries(s.dashboardWindowPreferences))if(!/^window-([1-9]|[12][0-9]|3[0-2])$/.test(key)||!a||!integer(a.backgroundTransparency,0,100)||!['transparencyEnabled','topmost','clickThrough'].every(k=>typeof a[k]==='boolean'))fail('appearance');}
  for(const a of Object.values(s.dashboardWindowPreferences||{})){if(a.autoTabs!==undefined&&typeof a.autoTabs!=='boolean')fail('appearance');if(a.gridDots!==undefined&&typeof a.gridDots!=='boolean')fail('appearance');if(a.hotkey!==undefined&&!validShortcut(a.hotkey))fail('hotkey');}
  if([s.profiles,s.defaults,...s.dashboards].some(value=>!value||Object.getPrototypeOf(value)!==Object.prototype))fail('settings');
  if(Object.keys(s.profiles).length>4096||Object.keys(s.defaults).length>catalog.fields.length)fail('capacity');
  for(const [id,p] of Object.entries(s.profiles)){
   if(!/^[a-f0-9-]{36}$/.test(id)||p.id!==id)fail('settings');const normalized=profile(p,p);if(p.statusAliases!==undefined)p.statusAliases=normalized.statusAliases;
  }
  for(const [field,id] of Object.entries(s.defaults))if(!fieldById.has(field)||s.profiles[id]?.field!==field)fail('settings');
  const tabs=new Set(),ids=new Set();
  for(const d of s.dashboards){
  if(!/^[a-f0-9-]{36}$/.test(d.id)||tabs.has(d.id)||tabName(d.name)!==d.name)fail('tab');tabs.add(d.id);
  if(!integer(d.columns,1,10)||!integer(d.rows,1,10)||!Array.isArray(d.tiles)||d.tiles.length>100)fail('grid');
  if(d.activation!==undefined&&(Array.isArray(d.activation)?d.activation.some(v=>!activationModes.includes(v)):d.activation!==''&&!activationModes.includes(d.activation)))fail('activation');
  if(d.gridSize!==undefined&&(!integer(d.gridSize,10,100)||d.gridSize%10))fail('grid');
  if(d.locked!==undefined&&typeof d.locked!=='boolean')fail('grid');if(d.overlayLocked!==undefined&&typeof d.overlayLocked!=='boolean')fail('grid');
  const slots=new Set();
  for(const tile of d.tiles){
   const slot=tile.x+tile.y*d.columns;
   if(!/^[a-f0-9-]{36}$/.test(tile.id)||ids.has(tile.id)||!s.profiles[tile.source]||typeof tile.locked!=='boolean'||!integer(tile.x,0,d.columns-1)||!integer(tile.y,0,d.rows-1)||slots.has(slot))fail('tile');
   if(tile.rect&&!fits(tile.rect,d.tiles,d,tile.id))fail('overlap');
   ids.add(tile.id);slots.add(slot);
  }
  }
 }
 persist(value){fs.writeFileSync(this.file+'.tmp',JSON.stringify(value,null,2),{mode:0o600});fs.renameSync(this.file+'.tmp',this.file);}
 snapshot(){const value=structuredClone(this.value);if(this.loadWarnings.length)value.loadWarnings=structuredClone(this.loadWarnings);return value;}
 recordObsOpened(id){const p=this.value.profiles[id];if(!p||!p.obsLinkCreated)return false;const now=Date.now();if(now-(p.lastOpenedAt||0)<1000)return true;p.lastOpenedAt=now;this.persist(this.value);return true;}
 removeUnknownProfiles(s){
  if(!s||!s.profiles||Object.getPrototypeOf(s.profiles)!==Object.prototype||!s.defaults||Object.getPrototypeOf(s.defaults)!==Object.prototype||!Array.isArray(s.dashboards))return 0;
  let removed=0;const invalid=new Set();for(const [id,p]of Object.entries(s.profiles))if(!p||!fieldById.has(p.field)){invalid.add(id);delete s.profiles[id];removed++;}
  for(const [field,id]of Object.entries(s.defaults))if(!fieldById.has(field)||invalid.has(id)||!s.profiles[id]){delete s.defaults[field];if(!fieldById.has(field))removed++;}
  for(const d of s.dashboards)if(d&&Array.isArray(d.tiles)){const before=d.tiles.length;d.tiles=d.tiles.filter(tile=>s.profiles[tile?.source]);removed+=before-d.tiles.length;}
  return removed;
 }
 apply(input){
  if(!input||typeof input!=='object')fail('settings');
  const next=structuredClone(this.value),d=input.dashboard===undefined?next.dashboards[0]:next.dashboards.find(v=>v.id===input.dashboard);
  if(!d)fail('tab');
  const tabLocked=input.view==='overlay'?(next.overlayPresentation?next.overlayPresentation.locked:!!d.overlayLocked):!!(d.locked||(input.view==='dashboard-window'&&next.dashboardPresentation?.locked));
  const garbageCollect=()=>{const used=new Set([...Object.values(next.defaults),...next.dashboards.flatMap(v=>v.tiles.map(t=>t.source))]);for(const id of Object.keys(next.profiles))if(!used.has(id)&&!next.profiles[id].obsLinkCreated)delete next.profiles[id];};
  const tile=()=>d.tiles.find(t=>t.id===input.id)||fail('tile');
  const tabSnapshot=()=>({dashboard:structuredClone(d),profiles:Object.fromEntries(d.tiles.map(t=>[t.source,structuredClone(next.profiles[t.source])]))});
  const before=tabSnapshot();
  const geometry=t=>t?{x:t.x,y:t.y,...(t.rect?{rect:t.rect}:{})}:null;
  const delta=(old,now)=>{const ids=new Set([...old.dashboard.tiles,...now.dashboard.tiles].map(t=>t.id));return {changes:[...ids].flatMap(id=>{const a=old.dashboard.tiles.find(t=>t.id===id),b=now.dashboard.tiles.find(t=>t.id===id);return JSON.stringify(geometry(a))===JSON.stringify(geometry(b))?[]:[{id,before:a,after:b}];}),profiles:{...old.profiles,...now.profiles}};};
  switch(input.op){
   case 'tab-undo':case 'tab-redo':{if(tabLocked)fail('locked');const undo=input.op==='tab-undo',from=undo?this.history:this.future,to=undo?this.future:this.history,list=from.get(d.id)||[];if(!list.length)fail('history');const item=list.at(-1);for(const change of item.changes){const current=d.tiles.find(t=>t.id===change.id),target=undo?change.before:change.after;if(current?.locked)fail('locked');if(!target){d.tiles=d.tiles.filter(t=>t.id!==change.id);continue;}if(current){current.x=target.x;current.y=target.y;if(target.rect)current.rect={...target.rect};else delete current.rect;}else{d.tiles.push({...structuredClone(target),locked:false});if(!next.profiles[target.source])next.profiles[target.source]=profile(item.profiles[target.source],item.profiles[target.source]);}}garbageCollect();this.validate(next);list.pop();const dest=to.get(d.id)||[];dest.push(item);to.set(d.id,dest.slice(-20));break;}
   case 'tab-backup':{let backups=[];try{backups=JSON.parse(fs.readFileSync(this.backupFile,'utf8'));}catch{}backups.push({id:crypto.randomUUID(),originalTabId:d.id,at:Date.now(),name:d.name,...before});fs.writeFileSync(this.backupFile,JSON.stringify(backups.slice(-20)),{mode:0o600});return this.snapshot();}
   case 'tab-restore-backup':{let backups=[];try{backups=JSON.parse(fs.readFileSync(this.backupFile,'utf8'));}catch{}const found=backups.find(b=>b.id===input.backup);if(!found)fail('tab');let target=found.originalTabId?next.dashboards.find(t=>t.id===found.originalTabId):null;if(target&&(target.locked||target.overlayLocked||target.tiles.some(t=>t.locked)))fail('locked');if(!target){if(next.dashboards.length>=32)fail('capacity');target=dashboard(found.name||found.dashboard.name);next.dashboards.push(target);}const restored=structuredClone(found.dashboard),ids=new Map();for(const [id,p]of Object.entries(found.profiles)){const occupied=next.dashboards.some(tab=>tab.id!==target.id&&tab.tiles.some(t=>t.source===id));const source=occupied?crypto.randomUUID():id,current=next.profiles[source];ids.set(id,source);const kept={...p,id:source};if(current){kept.obsLinkCreated=current.obsLinkCreated;kept.lastOpenedAt=current.lastOpenedAt;}else if(occupied)kept.obsLinkCreated=false;next.profiles[source]=profile(kept,kept);}const id=target.id,name=target.name;Object.assign(target,restored,{id,name,tiles:restored.tiles.map(t=>({...t,id:next.dashboards.some(tab=>tab.id!==target.id&&tab.tiles.some(o=>o.id===t.id))?crypto.randomUUID():t.id,source:ids.get(t.source)}))});garbageCollect();break;}
   case 'tab-import':{if(next.dashboards.length>=32)fail('capacity');const pack=input.pack;if(pack?.format!=='scddb-tab-1'||!pack.dashboard||!pack.profiles)fail('tab');const imported={...structuredClone(pack.dashboard),id:crypto.randomUUID(),name:tabName(pack.dashboard.name)};const ids=new Map();for(const t of imported.tiles){const raw=pack.profiles[t.source];if(!raw)fail('profile');if(!ids.has(t.source)){const p=profile(raw);next.profiles[p.id]=p;ids.set(t.source,p.id);}t.id=crypto.randomUUID();t.source=ids.get(t.source);}next.dashboards.push(imported);break;}
   case 'tiles-rect':{if(tabLocked||!Array.isArray(input.items)||input.items.length>100)fail('locked');const seen=new Set();for(const item of input.items){const t=d.tiles.find(t=>t.id===item.id);if(!t||t.locked||seen.has(t.id))fail('locked');seen.add(t.id);t.rect={...item.rect};}break;}

   case 'tab-add':if(next.dashboards.length>=32)fail('capacity');next.dashboards.push(dashboard(tabName(input.name)));break;
   case 'tab-activation':if(Array.isArray(input.activation)?input.activation.some(v=>!activationModes.includes(v)):input.activation!==''&&!activationModes.includes(input.activation))fail('activation');d.activation=input.activation;break;
   case 'tab-rename':d.name=tabName(input.name);break;
   case 'tab-delete':if(next.dashboards.length===1)fail('last-tab');next.dashboards=next.dashboards.filter(v=>v.id!==d.id);garbageCollect();break;
   case 'tab-duplicate':{
    if(next.dashboards.length>=32)fail('capacity');const copy={...structuredClone(d),id:crypto.randomUUID(),name:tabName(input.name)};
    const sources=new Map();copy.tiles=copy.tiles.map(tile=>{if(!sources.has(tile.source)){const p={...structuredClone(next.profiles[tile.source]),id:crypto.randomUUID()};next.profiles[p.id]=p;sources.set(tile.source,p.id);}return {...tile,id:crypto.randomUUID(),source:sources.get(tile.source)};});
    next.dashboards.splice(next.dashboards.indexOf(d)+1,0,copy);break;
   }
   case 'tab-move':{if(![-1,1].includes(input.direction))fail('tab');const from=next.dashboards.indexOf(d),to=from+input.direction;if(to>=0&&to<next.dashboards.length){next.dashboards.splice(from,1);next.dashboards.splice(to,0,d);}break;}
   case 'language':if(!['de','en','fr'].includes(input.language))fail('language');next.language=input.language;break;
   case 'presentation-auto-tabs':{if(!['overlay','dashboard'].includes(input.scope)||typeof input.enabled!=='boolean')fail('appearance');const key=input.scope+'Presentation';next[key]={fullscreen:false,topmost:input.scope==='overlay',clickable:true,locked:false,...next[key],autoTabs:input.enabled};break;}
   case 'dashboard-presentation':case 'overlay-presentation':{const a=input.presentation;if(!a||!['fullscreen','topmost','clickable','locked'].every(k=>typeof a[k]==='boolean'))fail('appearance');const key=input.op==='overlay-presentation'?'overlayPresentation':'dashboardPresentation';next[key]={...next[key],fullscreen:a.fullscreen,topmost:a.topmost,clickable:a.clickable,locked:a.locked};break;}
   case 'obs-overlay':{const o=input.obsOverlay;if(!o||typeof o.visible!=='boolean'||typeof o.followHotkey!=='boolean'||(o.dashboard!==null&&!next.dashboards.some(tab=>tab.id===o.dashboard)))fail('appearance');next.obsOverlay={visible:o.visible,followHotkey:o.followHotkey,dashboard:o.dashboard};break;}
   case 'global-theme':if(!themes.some(t=>t.id===input.theme)||input.theme==='manual')fail('theme');next.globalTheme=input.theme;break;
   case 'multi-dashboard':if(typeof input.enabled!=='boolean')fail('settings');next.multiDashboard=input.enabled;break;
   case 'dashboard-appearance':{
    const a=input.appearance;if(!a||!integer(a.backgroundTransparency,0,100)||typeof a.topmost!=='boolean'||typeof a.clickThrough!=='boolean')fail('appearance');
    if(a.transparencyEnabled!==undefined&&typeof a.transparencyEnabled!=='boolean')fail('appearance');
    next.dashboardAppearance={backgroundTransparency:a.backgroundTransparency,topmost:a.topmost,clickThrough:a.clickThrough,...(a.transparencyEnabled!==undefined?{transparencyEnabled:a.transparencyEnabled}:{})};break;
   }
   case 'window-appearance':{const a=input.appearance;if(!/^window-([1-9]|[12][0-9]|3[0-2])$/.test(input.window||'')||!a||!integer(a.backgroundTransparency,0,100)||!['transparencyEnabled','topmost','clickThrough'].every(k=>typeof a[k]==='boolean'))fail('appearance');if(a.autoTabs!==undefined&&typeof a.autoTabs!=='boolean')fail('appearance');if(a.gridDots!==undefined&&typeof a.gridDots!=='boolean')fail('appearance');if(a.hotkey!==undefined&&!validShortcut(a.hotkey))fail('hotkey');next.dashboardWindowPreferences||={};next.dashboardWindowPreferences[input.window]={transparencyEnabled:a.transparencyEnabled,backgroundTransparency:a.backgroundTransparency,topmost:a.topmost,clickThrough:a.clickThrough,...(a.autoTabs!==undefined?{autoTabs:a.autoTabs}:{}),...(a.gridDots!==undefined?{gridDots:a.gridDots}:{}),...(a.hotkey!==undefined?{hotkey:a.hotkey}:{})};break;}
   case 'window-recover':if(next.dashboardPresentation)next.dashboardPresentation.clickable=true;if(next.overlayPresentation)next.overlayPresentation.clickable=true;for(const a of Object.values(next.dashboardWindowPreferences||{}))a.clickThrough=false;break;
   case 'layout-grid':if(!integer(input.size,10,100)||input.size%10)fail('grid');d.gridSize=input.size;break;
   case 'tab-lock':if(typeof input.locked!=='boolean')fail('grid');if(input.view==='overlay')d.overlayLocked=input.locked;else d.locked=input.locked;break;
   case 'tile-rect':{const item=tile();if(tabLocked||item.locked)fail('locked');if(!fits(input.rect,d.tiles,d,item.id))fail('overlap');item.rect={...input.rect};break;}
   case 'profile':{
    if(input.dashboard!==undefined&&tabLocked)fail('locked');
    let existing;
    if(input.scope==='default')existing=next.profiles[next.defaults[input.field]];
    else {
     existing=Object.hasOwn(next.profiles,input.id)?next.profiles[input.id]:null;if(!existing)fail('profile');
     if(next.dashboards.some(v=>v.tiles.some(t=>t.source===existing.id&&t.locked)))fail('locked');
     if(input.dashboard!==undefined&&!d.tiles.some(t=>t.source===existing.id))fail('profile');
     if(Object.values(next.defaults).includes(existing.id)&&input.field!==existing.field)fail('field');
    }
    const p=profile(input,existing);next.profiles[p.id]=p;if(input.scope==='default')next.defaults[p.field]=p.id;break;
   }
   case 'obs-link-create':{const p=next.profiles[input.id];if(!p)fail('profile');p.obsLinkCreated=true;break;}
   case 'obs-group':{const p=next.profiles[input.id];if(!p||typeof input.group!=='string'||input.group.length>60)fail('profile');p.group=input.group.trim();break;}
   case 'obs-link-remove':{const p=next.profiles[input.id];if(!p)fail('profile');p.obsLinkCreated=false;break;}
   case 'grid':
    if(!integer(input.columns,1,10)||!integer(input.rows,1,10))fail('grid');
    if(d.tiles.length>input.columns*input.rows)fail('capacity');
    if(d.tiles.some(t=>t.locked&&(t.x>=input.columns||t.y>=input.rows)))fail('locked');
    d.columns=input.columns;d.rows=input.rows;normalizeGrid(d);break;
   case 'tile-add':{
    if(tabLocked)fail('locked');if(d.tiles.length>=100)fail('capacity');
    const rect=input.freeLayout?(input.rect||firstSpace(d.tiles,d)):null;if(input.freeLayout&&!fits(rect,d.tiles,d))fail('overlap');
    const p=profile(input.profile||defaultProfile(input.field),null);next.profiles[p.id]=p;
    if(input.freeLayout){const used=new Set(d.tiles.map(t=>t.y*10+t.x));let slot=0;while(used.has(slot))slot++;d.columns=10;d.rows=10;for(const old of d.tiles)if(!old.rect)old.rect=rectangle(old,this.value.dashboards.find(v=>v.id===d.id));d.tiles.push({id:crypto.randomUUID(),source:p.id,x:slot%10,y:Math.floor(slot/10),locked:false,rect});}
    else{d.tiles.push({id:crypto.randomUUID(),source:p.id,x:0,y:0,locked:false});normalizeGrid(d);}break;
   }
   case 'tile-move':{
    const t=tile();if(t.locked)fail('locked');
    if(!integer(input.x,0,d.columns-1)||!integer(input.y,0,d.rows-1))fail('tile');
    const other=d.tiles.find(v=>v.x===input.x&&v.y===input.y&&v.id!==t.id);if(other?.locked)fail('locked');
    if(other){other.x=t.x;other.y=t.y;}t.x=input.x;t.y=input.y;break;
   }
   case 'tile-lock':if(typeof input.locked!=='boolean')fail('tile');tile().locked=input.locked;break;
   case 'lock-all':if(typeof input.locked!=='boolean')fail('tile');d.tiles.forEach(t=>t.locked=input.locked);break;
   case 'tile-remove':{
    if(tabLocked)fail('locked');
    const t=tile();if(t.locked)fail('locked');d.tiles=d.tiles.filter(v=>v.id!==t.id);
    garbageCollect();break;
   }
   default:fail('operation');
  }
  this.validate(next);
  if(JSON.stringify(next)===JSON.stringify(this.value))return this.snapshot();
  next.revision=this.value.revision+1;
  if(!['tab-undo','tab-redo'].includes(input.op)&&['tile-rect','tiles-rect','tile-remove','tile-add'].includes(input.op)){const list=this.history.get(d.id)||[];list.push(delta(before,tabSnapshot()));this.history.set(d.id,list.slice(-20));this.future.delete(d.id);}
  this.persist(next);
  fs.writeFileSync(this.languageFile,next.language,{mode:0o600});this.value=next;return this.snapshot();
 }
}
