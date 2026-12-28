const enumNames={UNSPECIFIED:'Nicht angegeben',NOMINAL:'Normal',OFF:'Aus',OPENED:'Geöffnet',CLOSED:'Geschlossen',LOCKED:'Verriegelt',UNLOCKED:'Entriegelt',ON:'An',ON_FOOT:'Zu Fuß',SEATED:'Sitzend',PILOT:'Pilot',GUNNER:'Bordschütze',CREW:'Besatzung',FRONT_END:'Hauptmenü',LOADING:'Lädt',IN_GAME:'Im Spiel',TRAVELING:'Unterwegs',IDLE:'Bereit',ALIGNING:'Ausrichten',COOLDOWN:'Abkühlen',MINING:'Mining',SALVAGE:'Salvage',SPACESHIP:'Raumschiff',RETRACTED:'Eingefahren',DEPLOYING:'Fährt aus',DEPLOYED:'Ausgefahren',RETRACTING:'Fährt ein',FLIGHT:'Flug',COMBAT:'Kampf',INACTIVE:'Inaktiv',EVA:'Außenbordeinsatz',MISSILE:'Raketenbedienung',REFUEL:'Betankung',SCANNING:'Scannen',QUANTUM_NAVIGATION:'Quantennavigation',TURRET:'Turmbedienung',SCM:'SCM'};
function booleanNames(field){
 const id=field.id;
 if(id==='game.menuOpen')return ['Geschlossen','Geöffnet'];
 if(id.endsWith('isLanded'))return ['Nicht gelandet','Gelandet'];
 if(id.endsWith('.spooled'))return ['Nicht bereit','Bereit'];
 if(id.endsWith('gimbalsLocked'))return ['Entriegelt','Verriegelt'];
 if(id.endsWith('readyToFire'))return ['Nicht feuerbereit','Feuerbereit'];
 if(id.endsWith('containedInPreset'))return ['Nicht zugeordnet','Zugeordnet'];
 if(id.endsWith('armisticeZone'))return ['Außerhalb Waffenruhezone','In Waffenruhezone'];
 if(id.endsWith('breathableAtmosphere'))return ['Nicht atembar','Atembar'];
 if(id.endsWith('.critical'))return ['Normal','Kritisch'];
 if(id.endsWith('.enabled'))return ['Nicht verfügbar','Verfügbar'];
 if(/lightsEnabled|lightAmplification|LightAmplification|\.power\.|isPowered|derived\.power\.all/.test(id))return ['Ausgeschaltet','Eingeschaltet'];
 return ['Inaktiv','Aktiv'];
}
const optionCache=new Map();let activeCatalog=null;
export function setStatusCatalog(catalog){if(catalog!==activeCatalog){activeCatalog=catalog;optionCache.clear();}}
function buildStatusOptions(field){
 if(!field)return [];
 if(field.kind==='bool')return booleanNames(field).map((label,i)=>({key:'bool:'+i,label,original:i?'Ja':'Nein'}));
 if(field.kind==='availability')return [{key:'availability:missing',label:'Nicht vorhanden'},{key:'availability:0',label:'Inaktiv'},{key:'availability:1',label:'Aktiv'}];
 if(field.kind!=='enum')return [];
 const entries=Object.entries(field.enumValues||{}),tokens=entries.map(([key])=>key.split('_'));let common=0;
 while(tokens[0]?.[common]&&tokens.every(parts=>parts[common]===tokens[0][common]))common++;
 return entries.map(([name,value])=>{const key=name.split('_').slice(common).join('_'),fallback=key.toLowerCase().replaceAll('_',' ').replace(/^./,c=>c.toUpperCase()),original=['RETRACTED','DEPLOYING','DEPLOYED','RETRACTING'].includes(key)?fallback:(enumNames[key]||fallback);return {key:'enum:'+value,label:field.id.endsWith('doors.openState')&&value===1?'Offen':(enumNames[key]||fallback),original};});
}
export function statusOptions(field){if(!field||typeof field.id!=='string')return [];if(!optionCache.has(field.id))optionCache.set(field.id,Object.freeze(buildStatusOptions(field).map(option=>Object.freeze(option))));return optionCache.get(field.id);}
export function statusKey(field,reading){
 if(!field||!reading)return null;
 const options=statusOptions(field);
 if(field.kind==='bool'&&[0,1].includes(reading.number))return 'bool:'+reading.number;
 if(field.kind==='enum'&&Number.isFinite(reading.number))return options.find(o=>o.key==='enum:'+reading.number)?.key||null;
 if(field.kind==='availability')return options.find(o=>o.label===reading.text)?.key||null;
 return options.find(o=>o.original===reading.text||o.label===reading.text)?.key||null;
}
export function statusText(field,reading,profile,t=x=>x){
 if(!field||!reading)return null;
 if(!statusOptions(field).length)return null;
 if(field.repeated){if(typeof reading.text!=='string')return null;return reading.text.split(' · ').map(part=>{const match=part.match(/^(\d+: )(.*)$/);return match?match[1]+(statusText({...field,repeated:false},{text:match[2]},profile,t)??t(match[2])):t(part);}).join(' · ');}
 const key=statusKey(field,reading),option=statusOptions(field).find(o=>o.key===key);if(!option)return null;
 return profile?.statusAliases?.[key]||t(option.label);
}
export function actionText(field,reading,t=x=>x){
 const key=statusKey(field,reading);if(!key)return t('Umschalten');
 if(field.id.endsWith('doors.openState'))return t(key==='enum:1'?'Schließen':key==='enum:2'?'Öffnen':'Umschalten');
 if(field.id.endsWith('doors.lockState'))return t(key==='enum:1'?'Verriegeln':key==='enum:2'?'Entriegeln':'Umschalten');
 if(field.id.endsWith('.gear'))return t(key==='enum:1'?'Ausfahren':key==='enum:3'?'Einfahren':'Umschalten');
 if(field.id.endsWith('.vtol'))return t(key==='enum:1'?'Aktivieren':key==='enum:3'?'Deaktivieren':'Umschalten');
 if(!['bool:0','bool:1','availability:0','availability:1'].includes(key))return t('Umschalten');
 const active=key.endsWith(':1');
 if(field.id.endsWith('ifcsCoupled'))return t(active?'Entkoppeln':'Koppeln');
 return t(active?'Ausschalten':'Einschalten');
}
