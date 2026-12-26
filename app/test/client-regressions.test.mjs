import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SettingsClient} from '../public/settings-client.js';
import {TileEditor} from '../public/tile-editor.js';
globalThis.document={addEventListener(){},body:{matches(){return false;}}};
for(const method of ['mutate','desktop','triggerAction'])test(method+' retries only HTTP 403, once, with a fresh token',async()=>{
 const originalFetch=globalThis.fetch;
 try{for(const statuses of [[403,200],[403,403],[403,500],[400],[409],[500],['network'],[200]]){
  const client=new SettingsClient();client.token='expired';const calls=[];let attempt=0;
  globalThis.fetch=async(url,input)=>{calls.push({url,...input});if(url==='/api/ui-session')return {ok:true,json:async()=>({token:'renewed'})};const status=statuses[attempt++];if(status==='network')throw Error('network');return {status,ok:status===200,json:async()=>status===200?{ok:true,revision:1}:{error:'denied'}};};
  let failure;try{if(method==='triggerAction')await client.triggerAction('v_lights');else if(method==='mutate')await client.mutate({op:'language',language:'en'});else await client.desktop();}catch(e){failure=e;}
  const requests=calls.filter(c=>c.url!=='/api/ui-session'),renewals=calls.filter(c=>c.url==='/api/ui-session');
  assert.equal(requests.length,statuses.length);assert.equal(renewals.length,statuses[0]===403?1:0);assert.equal(requests[0].headers['X-Settings-Token'],'expired');
  if(requests.length===2){assert.equal(requests[1].headers['X-Settings-Token'],'renewed');assert.equal(requests[1].body,requests[0].body);}
  assert.equal(client.token,statuses.at(-1)===403?null:statuses[0]===403?'renewed':'expired');
  assert.equal(!!failure,statuses.at(-1)!==200);
 }}finally{globalThis.fetch=originalFetch;}
});
test('sensor action selection stays visible and survives filter switches and saving',async()=>{
 const originalDocument=globalThis.document,originalOption=globalThis.Option;
 const elements=new Map(),select={value:'v_lights',options:[],replaceChildren(...options){this.options=options;this.value=options[0]?.value||'';},add(option){this.options.push(option);}};
 globalThis.Option=class {constructor(text,value){this.text=text;this.value=value;}};
 const get=id=>{if(!elements.has(id))elements.set(id,{value:'',checked:false});return elements.get(id);};elements.set('#tile-action-select',select);
 globalThis.document={querySelector:get};
 try{const editor=Object.create(TileEditor.prototype),entry={key:'sensor:lights',kind:'sensors',field:{id:'vehicle.state.lightsEnabled',action:'v_lights'}};
  editor.visible=[entry];editor.entries=[entry,{kind:'actors',action:{actionName:'v_lights'}}];editor.visualInputs={};editor.recents=[];editor.automaticDesign=false;get('#tile-field').value=entry.key;editor.profile={action:'v_lights'};editor.colors=['#FFFFFF'];editor.getActions=()=>[{actionName:'v_lights'}];
  for(const mode of ['all','sensors','all','sensors']){editor.mode=mode;editor.actions();assert.equal(get('#tile-action-row').hidden,false);assert.equal(select.value,'v_lights');}
  editor.getActions=()=>[];editor.actions();assert.equal(select.value,'v_lights');assert.equal(select.options.length,2);
  let saved;editor.onSave=async profile=>{saved=profile;};get('#tile-dialog').close=()=>{};const storage=globalThis.localStorage;globalThis.localStorage={setItem(){}};try{await editor.submit({preventDefault(){}});}finally{globalThis.localStorage=storage;}assert.equal(saved.action,'v_lights');
  select.value='';editor.actions();assert.equal(select.value,'','explicit No action remains selected');
 }finally{globalThis.document=originalDocument;globalThis.Option=originalOption;}
});
test('native navigation success invalidates shortcut and appearance caches before refreshing',()=>{
 const source=fs.readFileSync(new URL('../desktop/DashboardWindow.cs',import.meta.url),'utf8');
 assert.match(source,/NavigationCompleted\+=\(sender,e\)=>\{if\(e\.IsSuccess&&!IsDisposed\)\{registeredShortcut=null;signature=null;RefreshAppearance\(\);\}\};/);
 assert.ok(source.indexOf('NavigationCompleted+=')<source.indexOf('web.CoreWebView2.Navigate(address)'));
});
test('reset clears origin storage once and each tab session once, preserving admin tokens and new values',()=>{
 const originals={localStorage:globalThis.localStorage,sessionStorage:globalThis.sessionStorage,location:globalThis.location};let reloads=0;
 const storage=(values={})=>Object.defineProperties({...values},{getItem:{value:function(key){return this[key]??null;}},setItem:{value:function(key,value){this[key]=String(value);}},removeItem:{value:function(key){delete this[key];}}});
 try{
  const local=storage({'scddb-designer':'old',unrelated:'keep'}),a=storage({'scddb-admin':'admin-a','scddb-window-options':'old-a'}),b=storage({'hud-admin':'admin-b','scddb-window-options':'old-b'}),value={revision:8,resetEpoch:'reset-1'};
  globalThis.localStorage=local;globalThis.location={reload(){reloads++;}};globalThis.sessionStorage=a;
  const first=new SettingsClient();first.accept(value);assert.equal(local.getItem('scddb-designer'),null);assert.equal(a.getItem('scddb-admin'),'admin-a');assert.equal(a.getItem('scddb-window-options'),null);
  local.setItem('scddb-designer','new');first.accept(value);assert.equal(reloads,1);
  globalThis.sessionStorage=b;const second=new SettingsClient();second.accept(value);second.accept(value);assert.equal(b.getItem('scddb-admin'),'admin-b');assert.equal(b.getItem('scddb-window-options'),null);assert.equal(local.getItem('scddb-designer'),'new');assert.equal(reloads,2);
  globalThis.sessionStorage=storage();const fresh=new SettingsClient();fresh.accept(value);fresh.accept(value);assert.equal(local.getItem('scddb-designer'),'new');assert.equal(local.getItem('unrelated'),'keep');assert.equal(reloads,3);
 }finally{Object.assign(globalThis,originals);}
});
test('a new server epoch accepts a lower settings revision and stops repeated refreshes',async()=>{
 const originalFetch=globalThis.fetch,originalDocument=globalThis.document;let requests=0;globalThis.document={addEventListener(){},dispatchEvent(){},body:{matches(){return false;}}};
 try{globalThis.fetch=async()=>{requests++;return {ok:true,json:async()=>({revision:2,profiles:{},defaults:{},dashboards:[]})};};const client=new SettingsClient();client.value={revision:12};client.serverEpoch='previous';client.observe({settingsEpoch:'rebuilt',settingsRevision:2});await client.pending;assert.equal(client.value.revision,2);client.observe({settingsEpoch:'rebuilt',settingsRevision:2});assert.equal(requests,1);}
 finally{globalThis.fetch=originalFetch;globalThis.document=originalDocument;}
});
test('unchanged actions do not rebuild an open tile editor',()=>{
 const originalDocument=globalThis.document;globalThis.document={querySelector(){return {open:true};}};
 try{const editor=Object.create(TileEditor.prototype);editor.getActions=()=>[{actionName:'v_lights'}];editor.actionsSignature=JSON.stringify(editor.getActions());editor.categories=()=>assert.fail('categories rebuilt');editor.populate=()=>assert.fail('elements rebuilt');editor.refreshActions();}
 finally{globalThis.document=originalDocument;}
});
