import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn){for(let i=0;i<150;i++){const value=await fn();if(value)return value;await wait(30);}throw Error('Timed out');}
// Control only the asynchronous Windows-protection boundary. Production code
// still handles real HTTP requests, persistence, reset and connection decisions.
const preload=`import cp from 'node:child_process';import fs from 'node:fs';import {EventEmitter} from 'node:events';import {PassThrough} from 'node:stream';import {syncBuiltinESMExports} from 'node:module';
const original=cp.spawn;cp.spawn=function(command,args,options){if(command!=='powershell.exe')return original(command,args,options);const child=new EventEmitter();child.stdin=new PassThrough();child.stdout=new PassThrough();child.stdin.resume();child.stdin.on('finish',()=>{fs.writeFileSync(process.env.SCDDB_RESET_GATE+'.pending','1');const timer=setInterval(()=>{if(!fs.existsSync(process.env.SCDDB_RESET_GATE+'.release'))return;clearInterval(timer);child.stdout.end(args.join(' ').includes('Unprotect')?'old-secret':'sealed-secret');child.emit('close',0);fs.writeFileSync(process.env.SCDDB_RESET_GATE+'.finished','1');},10);});return child;};syncBuiltinESMExports();
const fetcher=globalThis.fetch;globalThis.fetch=(url,options)=>String(url).startsWith('https://api.github.com/')?Promise.resolve(new Response('',{status:503})):fetcher(url,options);`;
for(const mode of ['connect','startup'])test('reset cancels pending '+mode+' passphrase processing without restoring credentials',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-reset-test-')),data=path.join(dir,'data'),gate=path.join(dir,'gate'),hook=path.join(dir,'preload.mjs');fs.mkdirSync(data);fs.writeFileSync(hook,preload);
 if(mode==='startup')fs.writeFileSync(path.join(data,'passphrase.dpapi'),'fixture');
 let connections=0;const sockets=new Set(),game=net.createServer(socket=>{connections++;sockets.add(socket);socket.on('close',()=>sockets.delete(socket));});
 await new Promise(resolve=>game.listen(0,'127.0.0.1',resolve));
 const portProbe=net.createServer();await new Promise(resolve=>portProbe.listen(0,'127.0.0.1',resolve));const port=portProbe.address().port;await new Promise(resolve=>portProbe.close(resolve));
 const child=spawn(process.execPath,['--import',pathToFileURL(hook).href,'server.mjs'],{cwd:root,env:{...process.env,SCDDB_PORT:String(port),SCDDB_DATA:data,SCDDB_GAME_ENDPOINT:'127.0.0.1:'+game.address().port,SCDDB_RESET_GATE:gate},stdio:'ignore',windowsHide:true});
 t.after(async()=>{if(child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve));}for(const socket of sockets)socket.destroy();await new Promise(resolve=>game.close(resolve));assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true,force:true});});
 const base='http://127.0.0.1:'+port;await until(()=>fetch(base+'/health').then(r=>r.ok).catch(()=>false));const admin=new URL(JSON.parse(fs.readFileSync(path.join(data,'session.json'))).url).hash.slice(1);
 const post=(name,input)=>fetch(base+'/api/'+name,{method:'POST',headers:{Origin:base,'X-Admin-Token':admin,'Content-Type':'application/json'},body:JSON.stringify(input)});
 fs.writeFileSync(path.join(data,'display-settings.json.v1-backup'),'old settings');fs.writeFileSync(path.join(data,'layout-backups.json'),'[]');
 const pending=mode==='connect'?post('connect',{passphrase:'pending-secret',remember:true}):null;
 await until(()=>fs.existsSync(gate+'.pending'));
 assert.equal((await post('factory-reset',{confirm:true})).status,200);assert.equal(fs.existsSync(path.join(data,'layout-backups.json')),false);
 fs.writeFileSync(gate+'.release','1');await until(()=>fs.existsSync(gate+'.finished'));
 if(pending)assert.equal((await pending).status,409);
 await wait(150);
 const settings=await fetch(base+'/settings').then(r=>r.json());assert.equal(settings.globalTheme,'projekt1492');assert.ok(settings.resetEpoch);assert.deepEqual(settings.profiles,{});
 assert.equal(fs.existsSync(path.join(data,'passphrase.dpapi')),false);assert.equal(fs.existsSync(path.join(data,'display-settings.json.v1-backup')),false);assert.equal(connections,0);
 assert.deepEqual((await fetch(base+'/actions').then(r=>r.json())).actions,[]);
 assert.equal((await post('stop',{})).status,200);await until(()=>child.exitCode!==null);
});
