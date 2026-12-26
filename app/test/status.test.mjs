import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog} from '../catalog.mjs';
import {statusOptions,statusKey,statusText,actionText,setStatusCatalog} from '../public/status.js';
const light=catalog.fields.find(f=>f.id==='vehicle.state.lightsEnabled'),doors=catalog.fields.find(f=>f.id==='vehicle.state.doors.openState'),available=catalog.fields.find(f=>f.kind==='availability');
const t=key=>key;
test('categorical status labels, keys, aliases and inverse commands use actual enum values',()=>{
 setStatusCatalog(catalog);
 assert.equal(statusOptions(light)[1].label,'Eingeschaltet');assert.equal(statusKey(light,{number:0}),'bool:0');
 assert.equal(statusText(light,{number:1},{},t),'Eingeschaltet');assert.equal(statusText(light,{number:0},{statusAliases:{'bool:0':'Dunkel'}},t),'Dunkel');
 assert.equal(actionText(light,{number:1},t),'Ausschalten');assert.equal(actionText(light,{number:0},t),'Einschalten');
 assert.equal(doors.enumValues.DOOR_OPEN_STATE_OPENED,1);assert.equal(doors.enumValues.DOOR_OPEN_STATE_CLOSED,2);
 assert.equal(statusKey(doors,{number:1}),'enum:1');assert.equal(statusText(doors,{number:1},{},t),'Offen');assert.equal(actionText(doors,{number:1},t),'Schließen');assert.equal(actionText(doors,{number:2},t),'Öffnen');
 assert.equal(statusText(doors,{number:2},{statusAliases:{'enum:2':'Versiegelt'}},t),'Versiegelt');
 assert.equal(statusKey(available,{text:'Aktiv'}),'availability:1');assert.equal(statusText(available,{text:'Nicht vorhanden'},{},t),'Nicht vorhanden');assert.equal(actionText(available,{text:'Aktiv'},t),available.id.endsWith('ifcsCoupled')?'Entkoppeln':'Ausschalten');
 assert.equal(statusText(available,{text:'Inaktiv'},{statusAliases:{'availability:0':'Pause'}},t),'Pause');
 for(const field of [light,doors,available])for(const reading of [null,undefined]){assert.equal(statusKey(field,reading),null);assert.equal(statusText(field,reading,{},t),null);assert.equal(actionText(field,reading,t),'Umschalten');}
 assert.equal(actionText(doors,{number:999},t),'Umschalten');
});
test('repeated states and missing readings are safe; catalogue changes invalidate immutable options',()=>{
 setStatusCatalog(catalog);
 const repeated={...light,repeated:true};assert.equal(statusText(repeated,{text:'1: Ja · 2: Nein'},{statusAliases:{'bool:0':'Dunkel'}},t),'1: Eingeschaltet · 2: Dunkel');
 assert.equal(statusText({...doors,repeated:true},{text:'1: Geöffnet · 2: Geschlossen'},{},t),'1: Offen · 2: Geschlossen');
 assert.equal(statusText({...available,repeated:true},{text:'1: Aktiv · 2: Inaktiv'},{},t),'1: Aktiv · 2: Inaktiv');
 for(const field of [repeated,{...doors,repeated:true},{...available,repeated:true}]){assert.equal(statusText(field,null,{},t),null);assert.equal(statusText(field,undefined,{},t),null);assert.equal(statusText(field,{}, {},t),null);}
 const first=statusOptions(doors);assert.equal(statusOptions({...doors}),first);assert.ok(Object.isFrozen(first));assert.ok(Object.isFrozen(first[0]));setStatusCatalog(catalog);assert.equal(statusOptions(doors),first);
 const replacement={fields:[{...doors,enumValues:{DOOR_OPEN_STATE_UNSPECIFIED:0,DOOR_OPEN_STATE_OPENED:7}}]};setStatusCatalog(replacement);assert.notEqual(statusOptions(replacement.fields[0]),first);assert.ok(statusOptions(replacement.fields[0]).some(o=>o.key==='enum:7'));setStatusCatalog(catalog);
});
