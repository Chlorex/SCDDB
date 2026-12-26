import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {SettingsStore} from '../settings.mjs';
test('status aliases persist, normalize, survive unrelated profile edits and reject new invalid keys',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-alias-test-'));
 try{
  let store=new SettingsStore(dir);store.apply({op:'tile-add',freeLayout:true,field:'vehicle.state.lightsEnabled'});const id=store.value.dashboards[0].tiles[0].source;
  const update=extra=>{const current={...store.value.profiles[id]};delete current.statusAliases;return store.apply({op:'profile',...current,...extra});};
  update({statusAliases:{'bool:1':' Hell ','bool:0':''}});assert.deepEqual(store.value.profiles[id].statusAliases,{'bool:1':'Hell'});
  store=new SettingsStore(dir);assert.deepEqual(store.value.profiles[id].statusAliases,{'bool:1':'Hell'});update({title:'Licht'});assert.deepEqual(store.value.profiles[id].statusAliases,{'bool:1':'Hell'});
  for(const statusAliases of [null,[],{'bad':'Alias'},{'bool:0':12},{'bool:1':'x'.repeat(101)},Object.fromEntries(Array.from({length:129},(_,i)=>['bad:'+i,'x']))])assert.throws(()=>update({statusAliases}),/status-alias/);
  store.value.profiles[id].statusAliases.obsolete='Alt';update({title:'Neu'});assert.deepEqual(store.value.profiles[id].statusAliases,{'bool:1':'Hell'});
  const saved=JSON.parse(fs.readFileSync(store.file));saved.profiles[id].statusAliases.obsolete='Alt';fs.writeFileSync(store.file,JSON.stringify(saved));store=new SettingsStore(dir);update({title:'Geladen'});assert.deepEqual(store.value.profiles[id].statusAliases,{'bool:1':'Hell'});
  update({field:'vehicle.state.flight.instruments.speed',action:''});assert.equal(store.value.profiles[id].statusAliases,undefined);
 }finally{assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true,force:true});}
});
