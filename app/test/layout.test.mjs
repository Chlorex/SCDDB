import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {SettingsStore} from '../settings.mjs';
import {rectangle,intersects,validRectangle,snapRectangle,dockRectangle,fits} from '../public/layout.js';
test('touching edges tolerate floating point residue but real overlaps still fail',()=>{
 const a={x:0,y:0,w:10000/3,h:10000/3};
 for(const residue of [0,1e-13,1e-12])for(const axis of ['x','y']){
  const b={...a,[axis]:a.w-residue};assert.equal(intersects(a,b),false);assert.equal(intersects(b,a),false);assert.equal(fits(b,[{id:'a',rect:a}],{}),true);
 }
 for(const axis of ['x','y']){const b={...a,[axis]:a.w-1e-4};assert.equal(intersects(a,b),true);assert.equal(fits(b,[{id:'a',rect:a}],{}),false);}
 const tiles=[{id:'a',rect:a}],docked=dockRectangle({x:3300,y:0,w:1000,h:1000},tiles,{},'self',1000,1000,20,false);
 assert.equal(fits(docked,tiles,{}),true);assert.equal(docked.x,a.w);
});
test('free-layout conversion accepts adjacent legacy tiles for every 1–10 column grid',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-layout-convert-'));
 try{for(let columns=1;columns<=10;columns++){
  const folder=path.join(dir,String(columns));fs.mkdirSync(folder);const store=new SettingsStore(folder);store.apply({op:'grid',columns,rows:3});
  for(let i=0;i<columns*2;i++)store.apply({op:'tile-add',field:'actor.vitals.heartRate'});
  const before=store.snapshot().dashboards[0],expected=before.tiles.map(tile=>rectangle(tile,before));
  assert.doesNotThrow(()=>store.apply({op:'tile-add',freeLayout:true,field:'actor.vitals.heartRate'}),'columns '+columns);
  const converted=store.value.dashboards[0];assert.equal(converted.tiles.length,columns*2+1);assert.deepEqual(converted.tiles.slice(0,-1).map(tile=>tile.rect),expected);
  assert.deepEqual(new SettingsStore(folder).value.dashboards[0].tiles,converted.tiles);
 }}finally{assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true});}
});
test('pixel grid snaps absolute positions and docks to neighbouring edges',()=>{
 const r=snapRectangle({x:1234,y:1234,w:1000,h:1000},1000,1000,20,false);assert.equal(r.x,1200);assert.equal(r.y,1200);
 const tile={id:'other',rect:{x:2500,y:0,w:2500,h:2500}};
 const docked=dockRectangle({x:1400,y:0,w:1000,h:1000},[tile],{},'self',1000,1000,20,false);assert.equal(docked.x,1500);assert.equal(intersects(docked,tile.rect),false);
});
test('free layout persists geometry, prevents overlap and respects tab and tile locks',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scddb-layout-'));
 try{const store=new SettingsStore(dir);const add=()=>store.apply({op:'tile-add',freeLayout:true,field:'actor.vitals.heartRate'});
 add();add();let d=store.value.dashboards[0];assert.equal(d.tiles.length,2);assert.equal(intersects(rectangle(d.tiles[0],d),rectangle(d.tiles[1],d)),false);
 const id=d.tiles[0].id,source=d.tiles[0].source;store.apply({op:'tile-rect',id,rect:{x:0,y:0,w:1250,h:1250}});
 assert.throws(()=>store.apply({op:'tile-rect',id,rect:{x:2500,y:0,w:2500,h:2500}}),/overlap/);
 store.apply({op:'layout-grid',size:100});assert.throws(()=>store.apply({op:'layout-grid',size:15}),/grid/);
 store.apply({op:'tab-lock',locked:true});assert.throws(()=>store.apply({op:'tile-rect',id,rect:{x:0,y:0,w:1000,h:1000}}),/locked/);assert.throws(add,/locked/);
 store.apply({op:'tab-lock',locked:false});store.apply({op:'tile-lock',id,locked:true});assert.throws(()=>store.apply({op:'tile-rect',id,rect:{x:0,y:0,w:1000,h:1000}}),/locked/);
 store.apply({op:'global-theme',theme:'drake'});assert.throws(()=>store.apply({op:'global-theme',theme:'manual'}),/theme/);store.apply({op:'multi-dashboard',enabled:true});
 const restored=new SettingsStore(dir);d=restored.value.dashboards[0];assert.equal(restored.value.globalTheme,'drake');assert.equal(restored.value.multiDashboard,true);assert.equal(d.gridSize,100);assert.equal(d.tiles[0].source,source);assert.equal(d.tiles[0].rect.w,1250);assert.equal(validRectangle({x:0,y:0,w:NaN,h:100}),false);
 }finally{assert.equal(path.dirname(dir),os.tmpdir());fs.rmSync(dir,{recursive:true});}
});

test('layout rejects overflow and clamps invalid geometry without division by zero',()=>{
 assert.equal(validRectangle({x:1,y:0,w:10000,h:1000}),false);
 for(const dimensions of [[0,1000],[1000,0],[0,0]]){
  const r=snapRectangle({x:-10,y:11000,w:-1,h:20000},...dimensions,20,false);
  assert.ok(validRectangle(r));assert.ok(Object.values(r).every(Number.isFinite));
 }
 const tiles=[{id:'far',rect:{x:2600,y:0,w:1000,h:1000}},{id:'near',rect:{x:2500,y:0,w:1000,h:1000}}];
 const r={x:1400,y:0,w:1000,h:1000};
 assert.deepEqual(dockRectangle(r,tiles,{},'self',1000,1000,30,false),dockRectangle(r,[...tiles].reverse(),{},'self',1000,1000,30,false));
 assert.equal(dockRectangle(r,tiles,{},'self',1000,1000,30,false).x,1500);
});
