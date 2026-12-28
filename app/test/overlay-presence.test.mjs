import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import net from 'node:net';import {spawn} from 'node:child_process';
import {OverlayPresence} from '../overlay-presence.mjs';import {WindowOptions} from '../public/window-options.js';
const id=i=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0');
test('presence validates IDs, caps windows, expires and stops scheduling when empty',()=>{
 let now=0,timer=null,changes=0;const presence=new OverlayPresence({now:()=>now,schedule:(fn,delay)=>(timer={fn:()=>{timer=null;fn();},delay}),cancel:()=>{timer=null;},onChange:()=>changes++});
 for(const [key,active]of [['bad',true],['-'.repeat(36),true],[id(1),'yes']])assert.throws(()=>presence.update(key,active),/appearance/);
 assert.equal(timer,null);for(let i=0;i<128;i++)presence.update(id(i),true);assert.equal(presence.available(),true);assert.equal(timer.delay,9000);assert.throws(()=>presence.update(id(128),true),/capacity/);
 presence.update(id(1),true);presence.update(id(1),false);presence.update(id(128),true);assert.equal(presence.windows.size,128);
 now=9000;timer.fn();assert.equal(presence.available(),false);assert.equal(timer,null);assert.equal(presence.windows.size,0);assert.equal(changes,2);
 presence.update(id(2),true);presence.clear();assert.equal(timer,null);assert.equal(presence.available(),false);
});
test('overlay selection starts at the first stream revision and normal windows send no heartbeat',()=>{
 const window=Object.create(WindowOptions.prototype);window.value={topmost:true};assert.equal(window.overlayTab({revision:7,tab:'old'}),null);assert.equal(window.overlayTab({revision:7,tab:'old'}),null);assert.equal(window.overlayTab({revision:8,tab:'new'}),'new');assert.equal(window.overlayTab({revision:8,tab:'new'}),null);
 window.value={};assert.equal(window.overlayTab({revision:9,tab:'normal'}),null);window.value={topmost:true};assert.equal(window.overlayTab({revision:9,tab:'normal'}),null);
 const saved={setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval};let tick=null;const sent=[];
 globalThis.setInterval=(fn,delay)=>{assert.equal(delay,3000);tick=fn;return 1;};globalThis.clearInterval=()=>{tick=null;};
 try{window.presenceTimer=null;window.presenceActive=false;window.sendPresence=active=>sent.push(active);window.value={};window.presence();window.presence();assert.deepEqual(sent,[]);assert.equal(tick,null);
  window.value={topmost:true};window.presence();tick();assert.deepEqual(sent,[true,true]);window.value={};window.presence();window.presence();assert.deepEqual(sent,[true,true,false]);assert.equal(tick,null);
 }finally{Object.assign(globalThis,saved);}
});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn,timeout=5000){const end=Date.now()+timeout;while(Date.now()<end){const result=await fn();if(result)return result;await wait(30);}throw Error('Timed out');}
test('server presence and activation enforce capacity, expire, broadcast and reset', {timeout:20000},async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-presence-test-')),probe=net.createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const child=spawn(process.execPath,['server.mjs'],{cwd:path.resolve(import.meta.dirname,'..'),env:{...process.env,SCDDB_PORT:String(port),SCDDB_DATA:dir},stdio:'ignore',windowsHide:true}),abort=new AbortController();let reader;
 t.after(async()=>{abort.abort();if(child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve));}if(reader)await reader;assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true,force:true});});
 const base='http://127.0.0.1:'+port;await until(()=>fetch(base+'/health').then(r=>r.ok).catch(()=>false));const admin=new URL(JSON.parse(fs.readFileSync(path.join(dir,'session.json'))).url).hash.slice(1);
 const session=await fetch(base+'/api/ui-session',{method:'POST',headers:{Origin:base,'X-SCDDB-UI':'1'}}).then(r=>r.json());
 const post=input=>fetch(base+'/api/settings',{method:'POST',headers:{Origin:base,'X-Settings-Token':session.token,'Content-Type':'application/json'},body:JSON.stringify(input)});
 const adminPost=(name,input)=>fetch(base+'/api/'+name,{method:'POST',headers:{Origin:base,'X-Admin-Token':admin,'Content-Type':'application/json'},body:JSON.stringify(input)});
 let latest;const events=await fetch(base+'/events',{signal:abort.signal});reader=(async()=>{let buffer='';try{for await(const chunk of events.body){buffer+=new TextDecoder().decode(chunk);let at;while((at=buffer.indexOf('\n\n'))>=0){const entry=buffer.slice(0,at);buffer=buffer.slice(at+2);if(entry.startsWith('data: '))latest=JSON.parse(entry.slice(6));}}}catch{}})();
 await until(()=>latest);const tab=(await fetch(base+'/settings').then(r=>r.json())).dashboards[0].id;
 let response=await post({op:'overlay-activate',dashboard:tab});assert.equal(response.status,409);assert.equal((await response.json()).error,'no-overlay');
 assert.equal((await post({op:'overlay-presence',window:'bad',active:true})).status,400);assert.equal((await post({op:'overlay-presence',window:id(1),active:'yes'})).status,400);
 assert.equal((await post({op:'overlay-presence',window:id(1),active:true})).status,200);await until(()=>latest.overlayAvailable);
 assert.equal((await post({op:'overlay-activate',dashboard:'missing'})).status,400);assert.equal((await post({op:'overlay-activate',dashboard:tab})).status,200);await until(()=>latest.overlaySelection.revision===1);assert.equal(latest.overlaySelection.tab,tab);
 await post({op:'overlay-activate',dashboard:tab});await until(()=>latest.overlaySelection.revision===2);
 await post({op:'overlay-presence',window:id(1),active:false});await until(()=>!latest.overlayAvailable);
 for(let i=0;i<128;i++)assert.equal((await post({op:'overlay-presence',window:id(i),active:true})).status,200);assert.equal((await post({op:'overlay-presence',window:id(128),active:true})).status,409);
 await until(()=>!latest.overlayAvailable,11000);assert.equal((await post({op:'overlay-activate',dashboard:tab})).status,409);
 await post({op:'overlay-presence',window:id(1),active:true});assert.equal((await adminPost('factory-reset',{confirm:true})).status,200);await until(()=>!latest.overlayAvailable&&latest.overlaySelection.tab===null);assert.equal(latest.overlaySelection.revision,3);
 await adminPost('stop',{});await until(()=>child.exitCode!==null);
});
