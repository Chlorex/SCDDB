export class PresenceError extends Error {constructor(code){super(code);this.code=code;}}
export class OverlayPresence {
 constructor({now=Date.now,schedule=setTimeout,cancel=clearTimeout,onChange=()=>{},ttl=9000,capacity=128}={}){Object.assign(this,{now,schedule,cancel,onChange,ttl,capacity});this.lastAvailable=false;this.windows=new Map();this.timer=null;}
 notify(){const available=this.available();if(available!==this.lastAvailable){this.lastAvailable=available;this.onChange();}}
 available(){return [...this.windows.values()].some(expires=>expires>this.now());}
 prune(){for(const [id,expires]of this.windows)if(expires<=this.now())this.windows.delete(id);}
 arm(){if(this.timer!==null)this.cancel(this.timer);this.timer=null;if(!this.windows.size)return;const delay=Math.max(0,Math.min(...this.windows.values())-this.now());this.timer=this.schedule(()=>{this.timer=null;this.prune();this.arm();this.notify();},delay);this.timer?.unref?.();}
 update(id,active){
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id||'')||typeof active!=='boolean')throw new PresenceError('appearance');
  this.prune();if(active){if(this.windows.size>=this.capacity&&!this.windows.has(id))throw new PresenceError('capacity');this.windows.set(id,this.now()+this.ttl);}else this.windows.delete(id);
  this.arm();this.notify();
 }
 clear(){this.windows.clear();this.dispose();this.notify();}
 dispose(){if(this.timer!==null)this.cancel(this.timer);this.timer=null;}
}
