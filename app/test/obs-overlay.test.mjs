import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {SettingsStore} from '../settings.mjs';
import {obsOverlayOptions,obsOverlayHidden,obsOverlayDashboard} from '../public/obs-overlay-policy.js';

const settings=()=>({dashboards:[{id:'one',name:'Flight',activation:['pilot']},{id:'two',name:'Mining',activation:['mining']}],overlayPresentation:{autoTabs:true}});
test('old settings enable the OBS source with independent visibility by default',()=>{
 assert.deepEqual(obsOverlayOptions({}),{visible:true,followHotkey:false,dashboard:null});
 assert.equal(obsOverlayHidden({}, {obsOverlayHotkeyHidden:true}),false);
 assert.equal(obsOverlayHidden({obsOverlay:{visible:false}},{}),true);
 assert.equal(obsOverlayHidden({obsOverlay:{followHotkey:true}},{obsOverlayHotkeyHidden:true}),true);
 assert.equal(obsOverlayHidden({obsOverlay:{followHotkey:true}},{obsOverlayHotkeyHidden:false}),false);
 assert.equal(obsOverlayHidden({}, {overlayContext:{menuOpen:true}}),true);
 assert.equal(obsOverlayHidden({}, {overlayControl:{hidden:true}}),true);
});
test('OBS follows explicit, native-selected and automatic tabs without depending on window presence',()=>{
 const s=settings(),memory={};
 assert.equal(obsOverlayDashboard(s,{overlayContext:{situation:'mining'}},memory).id,'two');
 const native={overlaySelection:{revision:1,tab:'one'},overlayContext:{situation:'mining',menuOpen:false}};
 assert.equal(obsOverlayDashboard(s,native,memory).id,'one');
 assert.equal(obsOverlayDashboard(s,{...native,overlayContext:{situation:'mining',menuOpen:true}},memory).id,'one');
 assert.equal(obsOverlayDashboard(s,{...native,overlayContext:{situation:'pilot'}},memory).id,'one');
 s.obsOverlay={dashboard:'two'};
 assert.equal(obsOverlayDashboard(s,native,memory).id,'two');
 s.dashboards=s.dashboards.filter(tab=>tab.id==='one');
 assert.equal(obsOverlayDashboard(s,native,memory).id,'one');
});
test('OBS visibility and fixed dashboard survive reload; invalid settings fail atomically',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-obs-overlay-'));
 try{
  const store=new SettingsStore(dir),id=store.value.dashboards[0].id;
  store.apply({op:'obs-overlay',obsOverlay:{visible:false,followHotkey:true,dashboard:id}});
  const revision=store.value.revision;
  assert.throws(()=>store.apply({op:'obs-overlay',obsOverlay:{visible:'yes',followHotkey:true,dashboard:id}}),/appearance/);
  assert.throws(()=>store.apply({op:'obs-overlay',obsOverlay:{visible:true,followHotkey:false,dashboard:'missing'}}),/appearance/);
  assert.equal(store.value.revision,revision);
  assert.deepEqual(new SettingsStore(dir).value.obsOverlay,{visible:false,followHotkey:true,dashboard:id});
 }finally{assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true});}
});
