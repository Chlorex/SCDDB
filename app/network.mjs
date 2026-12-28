import http from 'node:http';
import os from 'node:os';
import crypto from 'node:crypto';
import QRCode from 'qrcode';

export function privateAddress(address='') {
 address=address.replace(/^::ffff:/,'');
 if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(address))return false;
 const p=address.split('.').map(Number);
 return p.length===4&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&(p[0]===10||p[0]===127||(p[0]===192&&p[1]===168)||(p[0]===172&&p[1]>=16&&p[1]<=31));
}
export class NetworkAccess {
 constructor(handler,port,{interfaces=()=>os.networkInterfaces(),qr=url=>QRCode.toString(url,{type:'svg',margin:4,errorCorrectionLevel:'M'})}={}){this.interfaces=interfaces;this.qr=qr;this.generation=0;this.pending=null;this.servers=[];this.handler=handler;this.port=port;this.server=null;this.token='';this.addresses=[];this.qrAddresses=[];}
 async status(){return {enabled:!!this.server,port:this.port,addresses:this.qrAddresses.map(a=>({...a}))};}
 enable(){if(this.pending)return this.pending;const generation=this.generation;const pending=this.open(generation);this.pending=pending;pending.finally(()=>{if(this.pending===pending)this.pending=null;}).catch(()=>{});return pending;}
 async open(generation){
  if(this.server)return this.status();
  this.addresses=[...new Set(Object.entries(this.interfaces()).filter(([name])=>!/loopback|vethernet|virtualbox|vmware|docker|wsl/i.test(name)).flatMap(([,items])=>items||[]).filter(a=>a.family==='IPv4'&&!a.internal&&privateAddress(a.address)).map(a=>a.address))];
  if(!this.addresses.length)throw Error('network-address');
  this.token=crypto.randomBytes(32).toString('hex');
  const qrAddresses=await Promise.all(this.addresses.map(async ip=>{const url=`http://${ip}:${this.port}/dashboard?access=${this.token}`;return {ip,url,qr:await this.qr(url)};}));
  if(generation!==this.generation)throw Error('network-cancelled');this.qrAddresses=qrAddresses;
  const createServer=()=>http.createServer((req,res)=>{
   res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
   const host=req.headers.host,allowed=this.addresses.some(ip=>host===`${ip}:${this.port}`);
   if(!allowed||!privateAddress(req.socket.remoteAddress)){res.writeHead(403);return res.end('Forbidden');}
   const origin=`http://${host}`;let url;
   try{url=new URL(req.url,origin);}catch{res.writeHead(400);return res.end('Invalid URL');}
   // QR readers open a cross-site navigation. Serve the dashboard in that response
   // instead of depending on a Strict cookie surviving a cross-site redirect chain.
   const paired=req.method==='GET'&&url.pathname==='/dashboard'&&this.matchesToken(url.searchParams.get('access'));
   if(paired)res.setHeader('Set-Cookie',`scddb-lan=${this.token}; HttpOnly; SameSite=Lax; Path=/`);
   const authorized=paired||(req.headers.cookie||'').split(';').some(c=>{const value=c.trim();return value.startsWith('scddb-lan=')&&this.matchesToken(value.slice(10));});
   if(!authorized){res.writeHead(403,{'Content-Type':'text/plain; charset=utf-8'});return res.end('SCDDB: Open the dashboard using the current QR code / access link.');}
   if(url.pathname.startsWith('/api/')&&!['/api/ui-session','/api/settings','/api/action','/api/connection','/api/desktop/overlay-close'].includes(url.pathname)){res.writeHead(403);return res.end('Local only');}
   if(url.pathname==='/'){res.writeHead(303,{Location:'/dashboard'});return res.end();}
   req.scddbLanOrigin=origin;this.handler(req,res);
  });

  const opened=[];
  try{
   for(const address of this.addresses){
    const server=createServer();opened.push(server);
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(this.port,address,()=>{server.removeListener('error',reject);resolve();});});
    server.on('error',error=>{console.error('SCDDB LAN listener:',error.message);if(generation===this.generation)this.disable();});
    if(generation!==this.generation)throw Error('network-cancelled');
   }
   this.servers=opened;this.server=opened[0];return this.status();
  }catch(error){for(const server of opened){server.closeAllConnections();server.close();}if(generation===this.generation){this.token='';this.addresses=[];this.qrAddresses=[];}throw error;}
 }
 matchesToken(value){if(typeof value!=='string'||!this.token)return false;const a=Buffer.from(value),b=Buffer.from(this.token);return a.length===b.length&&crypto.timingSafeEqual(a,b);}
 disable(){this.generation++;this.pending=null;const servers=this.servers;this.servers=[];this.server=null;this.token='';this.addresses=[];this.qrAddresses=[];for(const server of servers){server.closeAllConnections();server.close();}}

}
