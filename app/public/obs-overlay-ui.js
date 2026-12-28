import {settingsClient as client} from './obs-dashboard.js';
import {obsOverlayOptions} from './obs-overlay-policy.js';
import {t} from './i18n.js';

const url=document.querySelector('#obs-overlay-url'),copy=document.querySelector('#obs-overlay-copy'),visible=document.querySelector('#obs-overlay-visible'),hotkey=document.querySelector('#obs-overlay-hotkey'),select=document.querySelector('#obs-overlay-dashboard'),status=document.querySelector('#obs-overlay-status');
url.value=location.origin+'/obs-overlay';
let saving=false,selectionSignature='';
function sync(settings){
 if(saving)return;
 const options=obsOverlayOptions(settings),signature=JSON.stringify([settings.language,settings.dashboards.map(tab=>[tab.id,tab.name])]);
 if(signature!==selectionSignature){selectionSignature=signature;select.replaceChildren(new Option(t('Aktuelles Overlay'),''));for(const tab of settings.dashboards){const option=new Option(tab.name,tab.id);option.translate=false;select.add(option);}}
 visible.checked=options.visible;hotkey.checked=options.followHotkey;select.value=settings.dashboards.some(tab=>tab.id===options.dashboard)?options.dashboard:'';
}
async function save(){
 if(saving)return;saving=true;for(const input of [visible,hotkey,select])input.disabled=true;
 try{await client.mutate({op:'obs-overlay',obsOverlay:{visible:visible.checked,followHotkey:hotkey.checked,dashboard:select.value||null}});status.textContent=t('Einstellungen gespeichert');}
 catch(error){status.textContent=t('error.'+error.message);}
 finally{saving=false;for(const input of [visible,hotkey,select])input.disabled=false;if(client.value)sync(client.value);}
}
for(const input of [visible,hotkey,select])input.addEventListener('change',save);
copy.onclick=async()=>{try{await navigator.clipboard.writeText(url.value);status.textContent=t('Kopiert ✓');}catch{url.focus();url.select();status.textContent=t('Den markierten Link mit Strg+C kopieren.');}};
url.onclick=()=>url.select();
client.onChange(sync);document.addEventListener('languagechange',()=>{if(client.value)sync(client.value);});
try{if(client.value)sync(client.value);else await client.refresh();}catch{status.textContent=t('error.offline');}
