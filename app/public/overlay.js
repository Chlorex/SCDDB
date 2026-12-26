import {setVisualCatalog} from './tile-visual.js';
import {setStatusCatalog} from './status.js';
import { Instrument } from './instrument.js';
import { SettingsClient } from './settings-client.js';
import { initI18n,setLanguage,t } from './i18n.js';
import { palette,defaultTheme } from './themes.js';
import { defaultHistory,transparency } from './history.js';
const params=new URLSearchParams(location.search),legacy={shields:'vehicle.state.shields.level',speed:'vehicle.state.flight.instruments.speed',health:'adaptive.health'};
const fieldId=params.get('field')||legacy[params.get('widget')],client=new SettingsClient();
const widget=new Instrument(document.body,{preview:params.get('preview')==='1'});let latest={},catalog,timeout;
let missingNotice=null;
function configure(settings){
 setLanguage(settings.language);
 const p=params.has('source')?settings.profiles[params.get('source')]:settings.profiles[settings.defaults[fieldId]]||{field:fieldId,theme:params.get('theme')||defaultTheme.id,colors:palette(params),transparency:transparency(params.get('transparency')),history:params.has('history')?params.get('history')==='1':defaultHistory(catalog.fields.find(f=>f.id===fieldId))};
 if(params.has('source')&&!p){widget.unavailable();if(!missingNotice){missingNotice=document.createElement('div');missingNotice.className='source-unavailable';missingNotice.textContent=t('Quelle nicht mehr vorhanden');document.body.append(missingNotice);}return;}missingNotice?.remove();missingNotice=null;
 widget.configure(catalog.fields.find(f=>f.id===p?.field),p);widget.render(latest);
}
try{
 await initI18n();catalog=await fetch('/catalog').then(r=>r.json());setStatusCatalog(catalog);setVisualCatalog(catalog);client.onChange(configure);await client.refresh();
 const stream=new EventSource('/events');stream.onmessage=e=>{latest=JSON.parse(e.data);client.observe(latest);widget.render(latest);clearTimeout(timeout);timeout=setTimeout(()=>{latest={};widget.render(latest);},2100);};stream.onerror=()=>{latest={};widget.render(latest);};
}catch{widget.hide();}
