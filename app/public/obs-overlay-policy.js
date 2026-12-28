import {automaticTab,overlaySuppressed} from './overlay-policy.js';

export function obsOverlayOptions(settings){
 return {visible:true,followHotkey:false,dashboard:null,...settings?.obsOverlay};
}
export function obsOverlayHidden(settings,frame){
 const options=obsOverlayOptions(settings);
 return !options.visible||(options.followHotkey&&frame?.obsOverlayHotkeyHidden===true)||overlaySuppressed(frame?.overlayContext)||frame?.overlayControl?.hidden===true;
}
export function obsOverlayDashboard(settings,frame,memory){
 const tabs=settings?.dashboards||[],options=obsOverlayOptions(settings),exists=id=>tabs.some(tab=>tab.id===id);
 if(exists(options.dashboard))return tabs.find(tab=>tab.id===options.dashboard);
 const context=JSON.stringify([frame?.overlayContext?.situation,frame?.overlayContext?.role,frame?.overlayContext?.modes]),selection=frame?.overlaySelection;
 if(selection&&memory.revision!==selection.revision){memory.revision=selection.revision;if(exists(selection.tab)){memory.tab=selection.tab;memory.context=context;}}
 if(memory.context!==context)memory.tab=null;
 const id=exists(memory.tab)?memory.tab:settings?.overlayPresentation?.autoTabs?automaticTab(tabs,frame?.overlayContext):null;
 return tabs.find(tab=>tab.id===id)||tabs.find(tab=>tab.id===selection?.tab)||tabs[0];
}
