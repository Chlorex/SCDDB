import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanVisual,decorate,clearWarningFrame} from '../public/tile-visual.js';

class Element {
 constructor(){this.classes=new Set();this.classList={contains:name=>this.classes.has(name),add:name=>this.classes.add(name),remove:name=>this.classes.delete(name),toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};this.dataset={};this.style={setProperty(){}};this.children=[];this.animations=[];}
 append(node){this.children.push(node);node.parent=this;}
 replaceChildren(){this.children=[];}
 setAttribute(){}
 getBoundingClientRect(){return {left:120,top:80,width:240,height:160};}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(node=>node!==this);}
 animate(frames,options){const animation={frames,options,cancel(){this.cancelled=true;this.oncancel?.();}};this.animations.push(animation);return animation;}
}
function environment(fn){
 const oldDocument=globalThis.document,oldWindow=globalThis.window;
 const body=new Element();globalThis.document={body,createElement:()=>new Element()};globalThis.window={innerWidth:1920,innerHeight:1080};
 try{fn(body);}finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;}
}
function widget(visual={}){return {profile:{visual},box:new Element(),container:new Element(),field:{id:'heart',kind:'float'},nodes:{'instrument-value':{},'instrument-unit':{}},series:{points:[]}};}
const frame=number=>({sampleAt:Date.now(),values:{heart:{number}}});

test('value range applies only to overlay and resets when returning to dashboard',()=>environment(body=>{
 const w=widget({showMin:10,showMax:20});
 decorate(w,frame(5));assert.equal(w.container.classList.contains('outside-value-range'),false);
 body.classList.add('overlay-window');decorate(w,frame(5));assert.equal(w.container.classList.contains('outside-value-range'),true);
 for(const value of [10,15,20]){decorate(w,frame(value));assert.equal(w.container.classList.contains('outside-value-range'),false);}
 decorate(w,frame(21));assert.equal(w.container.classList.contains('outside-value-range'),true);
 w.preview=true;decorate(w,frame(21));assert.equal(w.container.classList.contains('outside-value-range'),false);
 w.preview=false;body.classList.remove('overlay-window');decorate(w,frame(21));assert.equal(w.container.classList.contains('outside-value-range'),false);
}));
test('fullscreen warning moves the frame to the tile in exactly one second and cleans up',()=>environment(body=>{
 body.classList.add('overlay-window');const w=widget({warnHigh:100,fullscreenWarning:true});
 decorate(w,frame(101));const animation=w.warningAnimation;
 assert.equal(w.box.animations.length,0);assert.equal(animation.options.duration,1000);
 assert.equal(animation.frames[0].width,'1920px');assert.equal(animation.frames[0].height,'1080px');
 assert.equal(animation.frames[1].left,'120px');assert.equal(animation.frames[1].top,'80px');assert.equal(animation.frames[1].width,'240px');
 animation.onfinish();assert.equal(w.warningFrame,null);assert.equal(body.children.filter(node=>node.className==='fullscreen-warning-frame').length,0);
}));
test('normal mode and non-overlay views retain three local pulses',()=>environment(body=>{
 assert.equal(cleanVisual({}).fullscreenWarning,false);assert.equal(cleanVisual({fullscreenWarning:'yes'}).fullscreenWarning,false);
 for(const overlay of [false,true]){if(overlay)body.classList.add('overlay-window');const w=widget({warnHigh:100});decorate(w,frame(101));assert.equal(w.box.animations[0].options.iterations,3);assert.equal(w.warningFrame,null);}
 body.classList.remove('overlay-window');const w=widget({warnHigh:100,fullscreenWarning:true});decorate(w,frame(101));assert.equal(w.box.animations[0].options.iterations,3);
}));
test('overlay suppression and explicit disposal cancel active warning frames',()=>environment(body=>{
 body.classList.add('overlay-window');const w=widget({warnHigh:100,fullscreenWarning:true});decorate(w,frame(101));const animation=w.warningAnimation;
 body.classList.add('overlay-suppressed');decorate(w,frame(101));assert.equal(animation.cancelled,true);assert.equal(w.warningFrame,null);
 body.classList.remove('overlay-suppressed');const other=widget({warnHigh:100,fullscreenWarning:true});decorate(other,frame(101));clearWarningFrame(other);assert.equal(other.warningFrame,null);
}));
