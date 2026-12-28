import {SettingsClient} from './settings-client.js';
import {Instrument} from './instrument.js';
import {rectangle} from './layout.js';
import {initI18n,setLanguage} from './i18n.js';
import {setStatusCatalog} from './status.js';
import {setVisualCatalog,clearWarningFrame} from './tile-visual.js';
import {obsOverlayDashboard,obsOverlayHidden} from './obs-overlay-policy.js';

const client=new SettingsClient(),grid=document.querySelector('#obs-overlay-grid'),widgets=new Map(),memory={};
let catalog,fields,latest={},stream,closed=false;
function render(){
 if(closed||!client.value||!catalog)return;
 const hidden=obsOverlayHidden(client.value,latest),dashboard=obsOverlayDashboard(client.value,latest,memory);
 document.body.classList.toggle('overlay-suppressed',hidden);
 if(!dashboard||hidden){for(const item of widgets.values())clearWarningFrame(item.widget);return;}
 const ids=new Set(dashboard.tiles.map(tile=>tile.id));
 for(const [id,item]of widgets)if(!ids.has(id)){item.widget.dispose();item.element.remove();widgets.delete(id);}
 for(const tile of dashboard.tiles){
  const profile=client.value.profiles[tile.source];let item=widgets.get(tile.id);
  if(!profile){if(item){item.widget.dispose();item.element.remove();widgets.delete(tile.id);}continue;}
  if(!item){const element=document.createElement('div');element.className='dash-tile locked';element.dataset.tile=tile.id;grid.append(element);const widget=new Instrument(element,{dashboard:true});item={element,widget,profile:null};widgets.set(tile.id,item);}
  const rect=rectangle(tile,dashboard);Object.assign(item.element.style,{left:rect.x/100+'%',top:rect.y/100+'%',width:rect.w/100+'%',height:rect.h/100+'%'});
  item.element.hidden=!(item.widget.warningVisibleUntil>Date.now())&&(profile.hideInOverlay===true||(profile.hideWithoutData===true&&!profile.actionOnly&&!latest.values?.[profile.field]));

  if(item.profile!==profile){item.widget.configure(fields.get(profile.field),profile);item.profile=profile;}
  item.element.style.setProperty('--panel-opacity',(100-profile.transparency)+'%');item.widget.applyAppearance(latest);
  let title=item.element.querySelector('.tile-action');
  if(profile.actionOnly){
   if(!title){title=document.createElement('div');title.className='tile-action';item.element.append(title);}
   title.textContent=profile.title||profile.action;item.element.classList.add('action-only');item.widget.box.hidden=true;if(item.widget.offline)item.widget.offline.hidden=true;item.widget.fit();
  }else{title?.remove();item.element.classList.remove('action-only');item.widget.render(latest);}
 }
}
async function getJSON(url){const response=await fetch(url);if(!response.ok)throw Error('offline');return response.json();}
window.addEventListener('pagehide',()=>{closed=true;stream?.close();for(const item of widgets.values())item.widget.dispose();widgets.clear();});
try{
 await initI18n();catalog=await getJSON('/catalog');fields=new Map(catalog.fields.map(field=>[field.id,field]));setStatusCatalog(catalog);setVisualCatalog(catalog);
 client.onChange(settings=>{setLanguage(settings.language);render();});await client.refresh();
 if(!closed){stream=new EventSource('/events');stream.onmessage=event=>{latest=JSON.parse(event.data);client.observe(latest);render();};stream.onerror=()=>{latest={};render();};}
}catch{document.body.classList.add('overlay-suppressed');}
