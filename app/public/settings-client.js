import {t} from './i18n.js';
import {themes,defaultTheme} from './themes.js';
function programTheme(settings){
 if(!document.body.matches('.setup,.dashboard'))return;
 const theme=themes.find(v=>v.id===settings.globalTheme)||defaultTheme;
 for(const [i,key] of ['accent','text','panel','damage'].entries())document.documentElement.style.setProperty('--ui-'+key,theme.colors[i]);
 if(location.pathname==='/dashboard'||document.body.classList.contains('obs-entire-overlay')){document.querySelector('#program-theme')?.remove();return;}
 let select=document.querySelector('#program-theme');
 if(!select){select=document.createElement('select');select.id='program-theme';select.setAttribute('aria-label','Design');document.querySelector('.version-language,.dash-actions')?.append(select);}
 if(!select.options.length)for(const item of themes)select.add(new Option(item.name,item.id));
 select.onchange=()=>document.dispatchEvent(new CustomEvent('programtheme',{detail:select.value}));
 for(const option of select.options){const item=themes.find(v=>v.id===option.value);option.textContent=item.name.split(' · ').map(part=>t(part)).join(' · ');}select.value=theme.id;

}
export class SettingsClient {
 constructor(){this.value=null;this.listeners=new Set();this.pending=null;this.token=null;this.queue=Promise.resolve();this.serverEpoch=null;this.warningSignature='';document.addEventListener('programtheme',e=>this.mutate({op:'global-theme',theme:e.detail}).catch(()=>{}));document.addEventListener('languagechange',()=>{if(this.value)programTheme(this.value);});this.onChange(programTheme);}
 onChange(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 accept(value,force=false){
  if(value.resetEpoch){
   const epoch=value.resetEpoch,marker='scddb-reset-epoch';
   if(localStorage.getItem(marker)!==epoch){for(const key of Object.keys(localStorage))if(/^(scddb-|hud-)/.test(key))localStorage.removeItem(key);localStorage.setItem(marker,epoch);}
   if(sessionStorage.getItem(marker)!==epoch){const admin=sessionStorage.getItem('scddb-admin')||sessionStorage.getItem('hud-admin');for(const key of Object.keys(sessionStorage))if(/^(scddb-|hud-)/.test(key))sessionStorage.removeItem(key);sessionStorage.setItem(marker,epoch);if(admin)sessionStorage.setItem('scddb-admin',admin);this.token=null;this.value=value;location.reload();return value;}
  }
  if(value.loadWarnings?.length){const signature=JSON.stringify(value.loadWarnings);if(signature!==this.warningSignature){this.warningSignature=signature;document.dispatchEvent(new CustomEvent('settingswarning',{detail:value.loadWarnings}));}}
  if(force||!this.value||value.revision>=this.value.revision){this.value=value;for(const fn of this.listeners)fn(value);}return this.value;
 }
 async refresh(force=false){if(this.pending)return this.pending;this.pending=(async()=>{const r=await fetch('/settings');if(!r.ok)throw Error('settings');return this.accept(await r.json(),force);})();try{return await this.pending;}finally{this.pending=null;}}
 async authorize(){if(this.token)return this.token;const r=await fetch('/api/ui-session',{method:'POST',headers:{'X-SCDDB-UI':'1'}});if(!r.ok)throw Error('origin');this.token=(await r.json()).token;return this.token;}
 async request(url,input={}){for(let attempt=0;;attempt++){const token=await this.authorize(),r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Settings-Token':token},body:JSON.stringify(input)});if(r.status===403){this.token=null;if(!attempt)continue;}return r;}}
 mutate(input){const job=async()=>{const r=await this.request('/api/settings',input),result=await r.json();if(!r.ok)throw Error(result.error||'settings');return this.accept(result);};const result=this.queue.then(job,job);this.queue=result.catch(()=>{});return result;}
 async triggerAction(name){const r=await this.request('/api/action',{actionName:name}),result=await r.json();if(!r.ok||!result.ok)throw Error(result.error||'action-failed');return result;}
 observe(frame){if(frame.settingsEpoch&&frame.settingsEpoch!==this.serverEpoch){this.serverEpoch=frame.settingsEpoch;this.refresh(true).catch(()=>{});return;}if(frame.settingsRevision!==this.value?.revision)this.refresh().catch(()=>{});}
 async desktop(){const r=await this.request('/api/desktop/dashboard');if(!r.ok)throw Error((await r.json()).error||'desktop');}
 async overlay(){const r=await this.request('/api/desktop/overlay');if(!r.ok)throw Error((await r.json()).error||'desktop');}
}
