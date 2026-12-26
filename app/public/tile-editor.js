import {loadVisual,readVisual} from './tile-visual.js';
import {catalogueEntries,filterEntries,actionLabel} from './tile-catalog.js';
import {themes,colorRoles} from './themes.js';
import {canChart,defaultHistory} from './history.js';
import {t,fieldLabel,translateDOM} from './i18n.js';
const $=s=>document.querySelector(s);
export class TileEditor {
 constructor({getCatalog,getActions,onSave,onError,onPreview,onRollback}){
  Object.assign(this,{getCatalog,getActions,onSave,onError,onPreview,onRollback});this.entries=[];this.mode='all';this.tile=null;this.previewing=false;this.liveTimer=null;
  this.favouriteOnly=false;this.recentOnly=false;this.favourites=[];this.recents=[];
  $('#tile-search').oninput=()=>this.populate();
  $('#tile-category').onchange=()=>this.populate();
  for(const b of document.querySelectorAll('[data-tile-kind]'))b.onclick=()=>{this.mode=b.dataset.tileKind;$('#tile-category').value='all';this.categories();this.populate();};
  $('#tile-field').onchange=()=>{this.actions();this.history(true);};
  for(const b of document.querySelectorAll('[data-tile-design]'))b.onclick=()=>{this.automaticDesign=b.dataset.tileDesign==='0';this.design();this.schedulePreview();};
  $('#tile-theme').onchange=()=>{const p=themes.find(v=>v.id===$('#tile-theme').value);if(p)this.colors=[...p.colors];this.colorInputs();this.schedulePreview();};
  $('#tile-transparency').oninput=()=>{$('#tile-transparency-value').textContent=$('#tile-transparency').value+' %';this.schedulePreview();};
  for(const id of ['#tile-field','#tile-action-select','#tile-dashboard-frame','#tile-obs-frame','#tile-history','#tile-hide-empty','#tile-hide-overlay','#tile-locked'])for(const type of ['change','input'])$(id).addEventListener(type,()=>this.schedulePreview());
  $('#tile-cancel').onclick=()=>this.cancel();$('#tile-dialog').addEventListener('cancel',event=>{event.preventDefault();this.cancel();});
  $('#tile-form').onsubmit=e=>this.submit(e);
  document.addEventListener('languagechange',()=>{if($('#tile-dialog').open){this.categories();this.populate();this.design();}});
 }
 refreshActions(){if(!$('#tile-dialog').open)return;const signature=JSON.stringify(this.getActions());if(signature===this.actionsSignature)return;this.actionsSignature=signature;if(this.selected?.kind==='actors')this.retainedAction=this.selected.action;const field=$('#tile-field').value,action=$('#tile-action-select').value;this.categories();this.populate(field,action);}
 get selected(){return this.visible?.find(e=>e.key===$('#tile-field').value);}
 open(tile,profile){
  loadVisual(this,profile);this.retainedAction=null;this.actionsSignature=JSON.stringify(this.getActions());this.tile=tile;this.profile=profile;this.original=structuredClone(profile);this.originalLocked=!!tile?.locked;this.previewing=false;this.colors=[...profile.colors];this.mode=profile.actionOnly?'actors':'all';
  $('#tile-search').value='';$('#tile-category').value='all';
  this.categories();this.populate(profile.actionOnly?'actor:'+profile.action:'sensor:'+profile.field,profile.action);
  $('#tile-error').textContent='';
  $('#tile-dialog-title').textContent=t(tile?'Kachel einstellen':'Kachel hinzufügen');$('#tile-save').textContent=t(tile?'Speichern':'Hinzufügen');
  $('#tile-theme').replaceChildren();for(const theme of themes)$('#tile-theme').add(new Option(theme.name.split(' · ').map(v=>t(v)).join(' · '),theme.id));$('#tile-theme').add(new Option(t('Manuelle Farbanpassung'),'manual'));$('#tile-theme').value=profile.theme;
  this.automaticDesign=!!profile.manufacturerDesign;this.design();
  $('#tile-dashboard-frame').checked=profile.dashboardFrame!==false;$('#tile-obs-frame').checked=profile.obsFrame!==false;
  $('#tile-transparency').value=profile.transparency;$('#tile-transparency').oninput();$('#tile-history').checked=profile.history;
  $('#tile-hide-overlay').checked=!!profile.hideInOverlay;$('#tile-hide-empty').checked=!!profile.hideWithoutData;$('#tile-locked').checked=tile?.locked||false;
  const dialog=$('#tile-dialog');translateDOM(dialog);dialog.style.width='';dialog.style.left='';dialog.style.top='';dialog.style.margin='';dialog.showModal();if(this.tile&&this.anchor){const rect=dialog.getBoundingClientRect(),leftSpace=this.anchor.left,rightSpace=innerWidth-this.anchor.right,placeRight=rightSpace>=rect.width+12||rightSpace>=leftSpace,space=placeRight?rightSpace:leftSpace,width=Math.max(180,Math.min(520,space-12,innerWidth-24));dialog.style.position='fixed';dialog.style.margin='0';dialog.style.width=width+'px';dialog.style.left=(placeRight?Math.min(innerWidth-width-8,this.anchor.right+12):Math.max(8,this.anchor.left-width-12))+'px';const placed=dialog.getBoundingClientRect();dialog.style.top=Math.max(8,Math.min(innerHeight-placed.height-8,this.anchor.top))+'px';}$('#tile-search').focus();
 }
 allEntries(){
  const actions=[...this.getActions()];if(this.profile?.actionOnly&&this.profile.action&&!actions.some(a=>a.actionName===this.profile.action))actions.push({actionName:this.profile.action,category:t('Nicht verbunden'),unavailable:true});
  for(const field of this.getCatalog().fields)if(field.action&&!actions.some(a=>a.actionName===field.action))actions.push({actionName:field.action,category:t('Schiff & Systeme'),unavailable:true});
  if(this.retainedAction&&!actions.some(a=>a.actionName===this.retainedAction.actionName))actions.push({...this.retainedAction,unavailable:true});
  return catalogueEntries(this.getCatalog(),actions,fieldLabel,t);
 }
 categories(){
  this.entries=this.allEntries();const category=$('#tile-category'),old=category.value,oldLabel=category.selectedOptions[0]?.textContent,entries=filterEntries(this.entries,{mode:this.mode});category.replaceChildren(new Option(t('Alle'),'all'));
  for(const c of this.getCatalog().categories)if(entries.some(e=>e.categories.includes(c.id)))category.add(new Option(t(c.label),c.id));
  for(const c of [...new Set(entries.filter(e=>e.kind==='actors').flatMap(e=>e.categories.filter(v=>v.startsWith('action:'))))].sort())category.add(new Option(t('Aktoren')+' · '+c.slice(7),c));
  if(old&&old!=='all'&&![...category.options].some(o=>o.value===old))category.add(new Option(oldLabel||old,old));
  if([...category.options].some(o=>o.value===old))category.value=old;
  for(const b of document.querySelectorAll('[data-tile-kind]'))b.setAttribute('aria-pressed',String(b.dataset.tileKind===this.mode));

 }
 populate(preferred,action){
  this.entries=this.allEntries();const select=$('#tile-field'),old=preferred||select.value;
  for(const b of document.querySelectorAll('[data-tile-kind]')){const count=filterEntries(this.entries,{mode:b.dataset.tileKind,category:$('#tile-category').value,query:$('#tile-search').value}).length;b.textContent=t(({all:'Alles',sensors:'Sensoren',actors:'Aktoren'})[b.dataset.tileKind])+' ('+count+')';}
  $('#tile-actions-note').textContent=this.getActions().length?'':t('Aktoren können vorbereitet werden. Zum Auslösen mit Star Citizen verbinden und Game Telemetry Actions aktivieren.');
  this.visible=filterEntries(this.entries,{mode:this.mode,category:$('#tile-category').value,query:$('#tile-search').value}).filter(e=>(!this.favouriteOnly||this.favourites.includes(e.key))&&(!this.recentOnly||this.recents.includes(e.key)));if(this.recentOnly)this.visible.sort((a,b)=>this.recents.indexOf(a.key)-this.recents.indexOf(b.key));select.replaceChildren();
  for(const [kind,name]of [['sensors','Sensoren'],['actors','Aktoren']]){const entries=this.visible.filter(e=>e.kind===kind);if(!entries.length)continue;const group=document.createElement('optgroup');group.label=t(name);for(const e of entries)group.append(new Option((this.favourites.includes(e.key)?'★ ':'')+e.label+(e.action?.unavailable?' · '+t('Nicht verfügbar'):'')+(e.field?.repeated?' · '+t('Liste'):''),e.key));select.append(group);}
  if(this.visible.some(e=>e.key===old))select.value=old;
  if(!this.visible.length)select.add(new Option(t('Keine passenden Elemente'),''));
  select.disabled=!this.visible.length;$('#tile-save').disabled=!this.visible.length;this.actions(action);this.history();
 }
 actions(preferred){
  const entry=this.selected,select=$('#tile-action-select'),old=preferred??select.value;
  const show=entry?.kind==='sensors';$('#tile-action-row').hidden=!show;
  if(!show)return;
  select.replaceChildren(new Option(t('Keine Aktion'),''));
  const matching=entry.field.action;for(const a of this.entries.filter(e=>e.kind==='actors'&&e.action.actionName===matching).map(e=>e.action))select.add(new Option(actionLabel(a,t),a.actionName));
  if(this.profile?.action===matching&&matching&&![...select.options].some(o=>o.value===matching))select.add(new Option(matching+' · '+t('Nicht verbunden'),matching));
  if([...select.options].some(o=>o.value===old))select.value=old;
 }
 history(useDefault=false){const field=this.selected?.field;$('#tile-history-option').hidden=!field||!canChart(field);if(useDefault)$('#tile-history').checked=defaultHistory(field);}
 design(){
  const automatic=this.automaticDesign;$('#tile-manual-design').hidden=automatic;
  for(const b of document.querySelectorAll('[data-tile-design]'))b.setAttribute('aria-pressed',String((b.dataset.tileDesign==='0')===automatic));this.colorInputs();
 }
 colorInputs(){
  const container=$('#tile-colors');container.hidden=$('#tile-theme').value!=='manual';container.replaceChildren();if(container.hidden)return;
  colorRoles.forEach(([,label],i)=>{const div=document.createElement('div'),lab=document.createElement('label'),row=document.createElement('div'),color=document.createElement('input'),hex=document.createElement('input');lab.textContent=t(label);color.type='color';color.value=this.colors[i];color.setAttribute('aria-label',t(label));hex.type='text';hex.maxLength=7;hex.value=this.colors[i];hex.setAttribute('aria-label',t(label)+' · '+t('Hex-Wert'));color.oninput=()=>{this.colors[i]=color.value.toUpperCase();hex.value=this.colors[i];this.schedulePreview();};hex.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(hex.value)){this.colors[i]=hex.value.toUpperCase();color.value=hex.value;this.schedulePreview();}};row.append(color,hex);div.append(lab,row);container.append(div);});
 }
 profileDraft(){const e=this.selected;if(!e)return null;const actionOnly=e.kind==='actors',field=actionOnly?(this.profile.field||this.getCatalog().fields[0].id):e.field.id;return {visual:readVisual(this),field,actionOnly,action:actionOnly?e.action.actionName:$('#tile-action-select').value,title:this.profile.title||'',theme:$('#tile-theme').value,colors:[...this.colors],manufacturerDesign:this.automaticDesign,dashboardFrame:$('#tile-dashboard-frame').checked,obsFrame:$('#tile-obs-frame').checked,transparency:Number($('#tile-transparency').value),history:!actionOnly&&$('#tile-history').checked,hideInOverlay:$('#tile-hide-overlay').checked,hideWithoutData:$('#tile-hide-empty').checked};}
 schedulePreview(){if(!this.tile||!this.onPreview||!$('#tile-dialog').open)return;clearTimeout(this.liveTimer);this.liveTimer=setTimeout(async()=>{try{const profile=this.profileDraft();if(!profile)return;await this.onPreview(profile,$('#tile-locked').checked,this.tile);this.previewing=true;}catch(e){this.onError(e);}},160);}
 async cancel(){clearTimeout(this.liveTimer);if(this.previewing&&this.tile&&this.onRollback){try{await this.onRollback(this.original,this.originalLocked,this.tile);}catch(e){this.onError(e);}}this.previewing=false;$('#tile-dialog').close('cancel');}
 async submit(event){
  event.preventDefault();if(!this.selected)return;clearTimeout(this.liveTimer);$('#tile-save').disabled=true;const profile=this.profileDraft();
  try{await this.onSave(profile,$('#tile-locked').checked,this.tile);clearTimeout(this.liveTimer);this.previewing=false;$('#tile-dialog').close('save');}catch(e){$('#tile-error').textContent=t('error.'+e.message);}finally{$('#tile-save').disabled=!this.selected;}
 }
}
