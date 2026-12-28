export const intersects=(a,b)=>a.x<b.x+b.w-1e-6&&a.x+a.w>b.x+1e-6&&a.y<b.y+b.h-1e-6&&a.y+a.h>b.y+1e-6;
export function rectangle(tile,d){return tile.rect||{x:tile.x/d.columns*10000,y:tile.y/d.rows*10000,w:10000/d.columns,h:10000/d.rows};}
export function validRectangle(r){return r&&['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.x>=0&&r.y>=0&&r.w>=100&&r.h>=100&&r.x+r.w<=10000+1e-4&&r.y+r.h<=10000+1e-4;}
export function fits(r,tiles,d,except){return validRectangle(r)&&!tiles.some(t=>t.id!==except&&intersects(r,rectangle(t,d)));}
export function firstSpace(tiles,d){for(let size of [2500,1250,625])for(let y=0;y+size<=10000;y+=size)for(let x=0;x+size<=10000;x+=size){const r={x,y,w:size,h:size};if(fits(r,tiles,d))return r;}return null;}
export function snapRectangle(value,width,height,step,edge){
 if(!(width>0&&height>0&&step>0))return clampRectangle(value);
 const r=clampRectangle(value),sx=step/width*10000,sy=step/height*10000,snap=(v,s)=>Math.round(v/s)*s;
 if(!edge){r.x=snap(r.x,sx);r.y=snap(r.y,sy);r.x=Math.max(0,Math.min(10000-r.w,r.x));r.y=Math.max(0,Math.min(10000-r.h,r.y));}
 else{if(edge.includes('w')){const right=r.x+r.w;r.x=Math.max(0,snap(r.x,sx));r.w=right-r.x;}if(edge.includes('n')){const bottom=r.y+r.h;r.y=Math.max(0,snap(r.y,sy));r.h=bottom-r.y;}if(edge.includes('e'))r.w=Math.min(10000,snap(r.x+r.w,sx))-r.x;if(edge.includes('s'))r.h=Math.min(10000,snap(r.y+r.h,sy))-r.y;}
 return clampRectangle(r);
}
export function dockRectangle(value,tiles,d,id,width,height,step,edge){
 const r=clampRectangle(value);
 if(!(width>0&&height>0&&step>0))return r;
 const nx=step/width*10000,ny=step/height*10000;
 let bestX=nx,bestY=ny,dx=0,dy=0;
 for(const tile of tiles){if(tile.id===id)continue;const o=rectangle(tile,d);
  if(r.y<o.y+o.h&&r.y+r.h>o.y){
   const candidates=!edge?[o.x-r.w-r.x,o.x+o.w-r.x]:edge.includes('e')?[o.x-r.x-r.w]:edge.includes('w')?[o.x+o.w-r.x]:[];
   for(const delta of candidates)if(Math.abs(delta)<bestX){bestX=Math.abs(delta);dx=delta;}
  }
  if(r.x<o.x+o.w&&r.x+r.w>o.x){
   const candidates=!edge?[o.y-r.h-r.y,o.y+o.h-r.y]:edge.includes('s')?[o.y-r.y-r.h]:edge.includes('n')?[o.y+o.h-r.y]:[];
   for(const delta of candidates)if(Math.abs(delta)<bestY){bestY=Math.abs(delta);dy=delta;}
  }
 }
 if(!edge){r.x+=dx;r.y+=dy;}else{
  if(edge.includes('w')){r.x+=dx;r.w-=dx;}else if(edge.includes('e'))r.w+=dx;
  if(edge.includes('n')){r.y+=dy;r.h-=dy;}else if(edge.includes('s'))r.h+=dy;
 }return clampRectangle(r);
}
function clampRectangle(value){
 const r={...value};for(const key of ['x','y','w','h'])if(!Number.isFinite(r[key]))r[key]=0;
 r.w=Math.max(100,Math.min(10000,r.w));r.h=Math.max(100,Math.min(10000,r.h));
 r.x=Math.max(0,Math.min(10000-r.w,r.x));r.y=Math.max(0,Math.min(10000-r.h,r.y));return r;
}
