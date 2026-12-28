// Only documented telemetry is used. The current SDK has no mobiGlas-open flag.

const movement=["motionUnknown","foot","eva","seated"],roles=["roleUnknown","pilot","gunner","crew"],operators=["modeUnknown","inactive","flight","combat","turretMode","missile","scanning","mining","quantum","refuel",null,"salvage"];
export function actorModes(frame){
 const a=frame.actor?.state;if(frame.game?.state!==3||!a)return [];
 return [operators[a.operatorMode],roles[a.crewRole],movement[a.locomotion]].filter(Boolean);
}
export const activationModes=[...movement,...roles,...operators.filter(Boolean),'fps','turret','passenger'];
export function situation(frame){
 if(frame.game?.state!==3||!frame.actor?.state)return null;
 const a=frame.actor.state;
 if([1,2].includes(a.locomotion))return 'fps';
 if(a.locomotion!==3)return null;
 const operator={4:'turret',6:'scanning',7:'mining',8:'quantum',11:'salvage'}[a.operatorMode];
 return operator||({1:'pilot',2:'turret',3:'crew'}[a.crewRole])||'passenger';
}
export function automaticTab(dashboards,context){
 // A specialised operator mode wins over the generic crew role.
 const modes=context?.modes||[];
 const candidates=[...modes.filter(id=>operators.includes(id)&&id!=='modeUnknown'&&id!=='inactive'),
  ...modes.filter(id=>roles.includes(id)&&id!=='roleUnknown'),
  ...modes.filter(id=>movement.includes(id)&&id!=='motionUnknown'),
  context?.situation,context?.role,...modes].filter(Boolean);
 for(const candidate of candidates){const d=dashboards.find(d=>(Array.isArray(d.activation)?d.activation.includes(candidate):d.activation===candidate));if(d)return d.id;}
 return null;
}
export function overlaySuppressed(context){return context?.menuOpen===true;}
export function validShortcut(value){return typeof value==='string'&&value.length<=60&&/^(?:(?:Ctrl|Alt|Shift)\+){1,3}(?:[A-Za-z0-9#.,;\/\\\[\]'`=\-]|F(?:[1-9]|1[0-9]|2[0-4])|Space)$/.test(value)&&(/Ctrl\+|Alt\+/.test(value));}
export function shortcutFromEvent(e){
 if(e.getModifierState?.('AltGraph')||(e.ctrlKey&&e.altKey))return null;
 const key=e.code.startsWith('Key')?e.code.slice(3):e.code.startsWith('Digit')?e.code.slice(5):e.code==='Space'?'Space':e.key.length===1?e.key:e.code;
 const value=(e.ctrlKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey?'Shift+':'')+key;
 return validShortcut(value)?value:null;
}
