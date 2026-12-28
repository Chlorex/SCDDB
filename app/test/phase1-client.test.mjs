import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=name=>fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8');

test('tab mutation preserves an explicit target instead of substituting the current tab',async()=>{
 const code=source('dashboard-tabs.js'),method=code.match(/ mutate\(input\)\{([^\n]+)\}/)[1];
 let sent;
 const mutate=vm.runInNewContext('(function(input){'+method+'})',{URLSearchParams,location:{search:''},window:{}});
 await mutate.call({client:{mutate:async input=>{sent=input;}},current:()=>({id:'current'})},{op:'tab-rename',dashboard:'target'});
 assert.equal(sent.dashboard,'target');assert.equal(sent.op,'tab-rename');
});

test('field changes wait for the pending save and only the latest selection applies',async()=>{
 const code=source('app.js'),start=code.indexOf('async function selectField('),end=code.indexOf('\nfunction populate(',start);
 let resolveSave;const events=[],pending={field:'old'};
 const context={pendingDraft:pending,saveTimer:null,dirty:true,fieldSelection:0,clearTimeout(){},persist:async()=>{events.push('save');await new Promise(r=>resolveSave=r);},selected:()=>null,render:()=>events.push('render')};
 vm.createContext(context);vm.runInContext(code.slice(start,end),context);
 const first=context.selectField();assert.deepEqual(events,['save']);
 context.pendingDraft=null;await context.selectField();assert.deepEqual(events,['save','render']);
 resolveSave();await first;assert.deepEqual(events,['save','render']);
});
