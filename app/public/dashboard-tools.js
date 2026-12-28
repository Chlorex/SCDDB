import {sampleAge,touchDistance} from './sample-age.js';
import {t,translateDOM} from './i18n.js';
export function download(name,value){const blob=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export function dashboardTools({tabs,isEditing,onError}){
 const bar=document.createElement('div');bar.className='advanced-toolbar';const selected=new Set();
 function button(label,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=t(label);b.onclick=async()=>{try{await fn();}catch(e){onError(e);}};bar.append(b);return b;}
 function editable(){if(!isEditing()||tabs.current().locked)throw Error('locked');}
 button('Rückgängig',async()=>{editable();await tabs.mutate({op:'tab-undo'});});button('Wiederholen',async()=>{editable();await tabs.mutate({op:'tab-redo'});});document.querySelector('#dashboard-toolbar').append(bar);
 function renderSelection(){for(const el of document.querySelectorAll('.dash-tile'))el.classList.toggle('selected',selected.has(el.dataset.tile));}
 document.querySelector('#dashboard-grid').addEventListener('click',e=>{if(!(e.shiftKey||bar.classList.contains('selecting')))return;const el=e.target.closest('.dash-tile');if(!el)return;e.preventDefault();e.stopImmediatePropagation();try{editable();if(selected.has(el.dataset.tile))selected.delete(el.dataset.tile);else selected.add(el.dataset.tile);renderSelection();}catch(err){onError(err);}},true);
 let touchTimer=null,touchStart=null,touchPointer=null,suppressClick=false;const grid=document.querySelector('#dashboard-grid');grid.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!document.body.classList.contains('tablet-mode'))return;clearTimeout(touchTimer);touchStart=null;touchPointer=null;const el=e.target.closest('.dash-tile');if(!el)return;clearTimeout(touchTimer);touchPointer=e.pointerId;touchStart={x:e.clientX,y:e.clientY};suppressClick=false;touchTimer=setTimeout(()=>{suppressClick=true;el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}));},650);});document.addEventListener('pointermove',e=>{if(e.pointerId===touchPointer&&touchStart&&touchDistance(touchStart,{x:e.clientX,y:e.clientY})>10)clearTimeout(touchTimer);});for(const name of ['pointerup','pointercancel'])document.addEventListener(name,e=>{if(e.pointerId!==touchPointer)return;clearTimeout(touchTimer);touchStart=null;touchPointer=null;});document.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 function onFrame(frame){sampleAge(frame);return false;}
 const observer=new MutationObserver(renderSelection);observer.observe(grid,{childList:true});
 window.addEventListener('pagehide',()=>{clearTimeout(touchTimer);observer.disconnect();});
 document.addEventListener('languagechange',()=>translateDOM(bar));return {onFrame,isPlayback:()=>false};
}
