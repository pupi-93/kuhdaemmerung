/* Ewig Kölle – Jagd: Pixel-Art-Figuren. Alles mit fillRect auf ganzzahlige Pixel der kleinen Leinwand (wird groß hochskaliert).
   Tiere von der Seite (wie in Top-Down-Spielen üblich), f = Blickrichtung ±1, ph = Laufphase, Fußpunkt bei (x,y). */
let X=null;
export const setCtx=c=>{X=c};
const R=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x|0,y|0,w,h)};
/* Rechteck gespiegelt um x0 je nach Blickrichtung */
const M=(x0,f)=>(dx,y,w,h,c)=>R(f>0?x0+dx:x0-dx-w+1,y,w,h,c);
export const PAL={
 hase:['#a7845a','#7a5c3a','#e8dcc8','#3a2a1a'],reh:['#b5733f','#8a5229','#f0e0c0','#2a1a10'],hirsch:['#8e5a30','#64391b','#e8d8b8','#d8c8a0'],
 schwein:['#5a4a42','#3a2e28','#8a7468','#e8e0c8'],wolf:['#8a8a90','#5c5c64','#c8c8cc','#f0d040'],baer:['#5a3a22','#3c2414','#8a6040','#1a1008'],
 ur:['#3a2a20','#24180f','#6a5038','#f0e8d0'],weiss:['#f4f4ff','#c8d0e8','#ffffff','#e8d080'],
 gold:['#f0c030','#c08a10','#fff0a0','#8a5a00'],wilderer:['#2e4a26','#1e3018','#d09868','#f02020'],raeuber:['#6a4424','#4a2c14','#d09868','#222']
};
/* Schatten unter allem */
export function schatten(x,y,w){X.fillStyle='rgba(0,0,0,.28)';X.fillRect((x-w/2)|0,y|0,w|0,2);X.fillRect((x-w/2+1)|0,(y-1)|0,(w-2)|0,1)}
/* Beine: n Paare, laufen im Wechsel */
function beine(m,xs,y,h,c,ph,lauf){xs.forEach((dx,i)=>{const o=lauf?Math.round(Math.sin(ph+(i%2)*Math.PI)*1.2):0;m(dx+o,y-h,1,h,c)})}
export function tier(k,x,y,f,ph,{lauf=0,gold=0,blitz=0,tot=0,kopf=0}={}){
 x=Math.round(x);y=Math.round(y);
 let [a,b,c,d]=PAL[gold?'gold':k];if(blitz)a=b=c='#fff';
 if(tot){X.save();X.translate(x,y);X.rotate(f*Math.PI/2*.9);X.translate(-x,-y+3)}
 const m=M(x,f);
 if(k==='hase'){schatten(x,y,7);const h=Math.round(Math.abs(Math.sin(ph))*(lauf?2:0));m(-3,y-4-h,6,3,a);m(-4,y-3-h,1,1,c);m(2,y-6-h,2,3,a);m(2,y-9-h,1,3,b);m(3,y-9-h,1,3,a);m(3,y-5-h,1,1,d);m(-3,y-1-h,2,1,b);m(1,y-1-h,2,1,b)}
 else if(k==='reh'||k==='hirsch'||k==='weiss'){
  const big=k!=='reh';schatten(x,y,big?13:11);
  beine(m,[-4,-3,3,4],y,big?5:4,b,ph,lauf);const by=y-(big?5:4);
  m(-5,by-4,10,4,a);m(-5,by-1,10,1,b);m(-6,by-4,1,1,c);m(-5,by-3,2,2,c);
  const hx=4,hy=by-(kopf?2:7);m(hx,hy,2,kopf?3:5,a);m(hx+1,hy-1,3,2,a);m(hx+3,hy,1,1,d);m(hx+1,hy-2,1,1,b);
  if(big){const g=k==='weiss'?d:'#d8c8a0';m(hx,hy-5,1,4,g);m(hx-2,hy-6,2,1,g);m(hx+1,hy-7,1,2,g);m(hx+2,hy-5,1,3,g);m(hx+3,hy-7,1,2,g);m(hx-1,hy-8,1,2,g)}
 }
 else if(k==='schwein'){schatten(x,y,12);beine(m,[-4,-2,2,4],y,2,b,ph,lauf);m(-5,y-7,10,5,a);m(-6,y-6,1,3,a);m(-5,y-8,6,1,b);m(5,y-6,2,3,a);m(7,y-5,1,2,c);m(5,y-7,1,1,b);m(5,y-5,1,1,d);m(6,y-3,1,1,d);m(-4,y-3,9,1,b)}
 else if(k==='wolf'){schatten(x,y,12);beine(m,[-4,-3,3,4],y,3,b,ph,lauf);m(-5,y-7,9,4,a);m(-5,y-4,9,1,c);m(-8,y-7,3,1,b);m(-9,y-8,2,1,b);m(4,y-9,3,4,a);m(7,y-7,2,2,a);m(8,y-6,1,1,'#222');m(4,y-11,1,2,b);m(6,y-11,1,2,b);m(5,y-8,1,1,d)}
 else if(k==='baer'){schatten(x,y,16);beine(m,[-6,-4,3,5],y,3,b,ph,lauf);m(-7,y-11,14,8,a);m(-7,y-4,14,1,b);m(-6,y-12,8,1,a);m(6,y-10,4,5,a);m(9,y-8,2,2,c);m(10,y-8,1,1,d);m(8,y-9,1,1,d);m(6,y-11,1,1,b);m(8,y-11,1,1,b)}
 else if(k==='ur'){schatten(x,y,18);beine(m,[-7,-5,4,6],y,4,b,ph,lauf);m(-8,y-12,15,8,a);m(-8,y-5,15,1,b);m(-3,y-13,7,2,a);m(7,y-11,4,6,a);m(10,y-8,2,2,c);m(9,y-9,1,1,'#111');m(6,y-13,1,2,d);m(5,y-14,1,1,d);m(9,y-13,2,1,d);m(11,y-14,1,1,d);m(-9,y-11,1,5,b)}
 else if(k==='wilderer'||k==='raeuber'){schatten(x,y,8);const w=k==='wilderer',um=blitz?'#fff':w?'#2e4a26':'#6a4424',um2=blitz?'#fff':w?'#1e3018':'#4a2c14',o=lauf?Math.round(Math.sin(ph)):0;
  m(-3,y-3,2,3-Math.max(0,o),'#3a2a1a');m(1,y-3,2,3-Math.max(0,-o),'#3a2a1a');m(-4,y-9,8,6,um);m(-4,y-4,8,1,um2);m(-3,y-13,6,4,blitz?'#fff':'#d09868');
  if(w){m(-4,y-15,8,3,um2);m(-3,y-12,6,1,um2);m(1,y-11,1,1,'#f02020');m(5,y-13,1,9,'#6a3a18');m(4,y-14,1,1,'#6a3a18');m(4,y-4,1,1,'#6a3a18')}
  else{m(-3,y-15,6,3,'#3a2414');m(1,y-11,1,1,'#222');m(-5,y-11,1,2,'#222');const sw=kopf?-4:0;m(5,y-16-sw,2,8,'#7a4a20');m(4,y-17-sw,4,3,'#5a3414')}}
 if(tot)X.restore();
}
/* Jäger: d = 'd' runter, 'u' hoch, 'l','r'. ph Laufphase. epoche 0 Ubier (Fell), 1 Römer (Rot) */
export function jaeger(x,y,d,ph,lauf,ep,blink){
 x=Math.round(x);y=Math.round(y);if(blink)return;schatten(x,y,8);
 const haut='#e0a878',um=ep?'#a8282a':'#7a5a32',um2=ep?'#701818':'#5a4022',hose='#4a3a2a',haar=ep?'#3a2a1a':'#c89048';
 const o=lauf?Math.round(Math.sin(ph)*1):0;
 R(x-3,y-3+0,2,3-Math.max(0,o),hose);R(x+1,y-3,2,3-Math.max(0,-o),hose);
 R(x-4,y-9,8,6,um);R(x-4,y-4,8,1,um2);
 if(d==='u'){R(x-3,y-13,6,4,haar);R(x-2,y-14,4,1,haar);R(x-1,y-9,3,5,'#6a4a2a');}
 else{R(x-3,y-13,6,4,haut);R(x-3,y-14,6,2,haar);if(d!=='r')R(x-2,y-11,1,1,'#222');if(d!=='l')R(x+1,y-11,1,1,'#222');if(d==='l')R(x-3,y-12,1,3,haar);if(d==='r')R(x+2,y-12,1,3,haar);}
 R(x-5,y-8,1,3,haut);R(x+4,y-8,1,3,haut);
 if(ep){R(x-4,y-15,8,2,'#b0b0b8');R(x-1,y-16,2,1,'#c82828')}else{R(x-4,y-9,8,1,'#c8b088')}
}
/* Hund */
export function hund(x,y,f,ph,lauf){x=Math.round(x);y=Math.round(y);schatten(x,y,9);const m=M(x,f);beine(m,[-3,-2,2,3],y,2,'#6a4020',ph,lauf);m(-4,y-5,7,3,'#a86a30');m(3,y-7,3,3,'#a86a30');m(5,y-6,2,1,'#a86a30');m(6,y-6,1,1,'#222');m(3,y-8,1,2,'#6a4020');m(-6,y-6+(lauf?Math.round(Math.sin(ph*2)):0),2,1,'#a86a30')}
/* Pixel-Linie (Bogen, Pfeil) */
export function linie(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);X.fillStyle=c;
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(let i=0;i<200;i++){X.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
export function pfeil(x,y,a,feuer,z=0){const c=Math.cos(a),s=Math.sin(a);y-=z;linie(x-c*6,y-s*6,x+c*1,y+s*1,'#c8a070');R(x+c*2,y+s*2,1,1,'#ddd');R(x-c*6,y-s*6,1,1,feuer?'#ff8020':'#e8e8e8');R(x-c*5-s,y-s*5+c,1,1,feuer?'#ffd040':'#c83030');if(feuer)R(x+c*2-1,y+s*2-1,2,2,'#ffa020')}
/* Beute-Stücke */
export function stueck(k,x,y,z,t){x=Math.round(x);y=Math.round(y);const yy=Math.round(y-z);schatten(x,y+1,5);
 if(k==='fleisch'){R(x-2,yy-3,4,3,'#c84838');R(x-1,yy-4,3,1,'#e06050');R(x+2,yy-2,2,1,'#f0e0d0');R(x+3,yy-3,1,1,'#f0e0d0')}
 else if(k==='fell'){const g=(t*8|0)%2;R(x-3,yy-4,6,4,'#c87830');R(x-4,yy-3,1,2,'#c87830');R(x+3,yy-3,1,2,'#c87830');R(x-2,yy-5,4,1,'#e8a050');if(g)R(x-1,yy-6,1,1,'#fff')}
 else if(k==='pfeil'){pfeil(x+2,yy-1,-.6,0)}
 else if(k==='herz'){R(x-3,yy-5,2,2,'#e02040');R(x+1,yy-5,2,2,'#e02040');R(x-3,yy-4,6,2,'#e02040');R(x-2,yy-2,4,1,'#e02040');R(x-1,yy-1,2,1,'#e02040');R(x-2,yy-5,1,1,'#ff8090')}
}
export function truhe(x,y,offen,t){x=Math.round(x);y=Math.round(y);schatten(x,y,12);R(x-6,y-7,12,7,'#8a5020');R(x-6,y-7,12,1,'#b07030');R(x-6,y-4,12,1,'#5a3010');R(x-1,y-5,2,3,'#f0c030');
 if(!offen&&(t*3|0)%3===0){R(x+3,y-10,1,1,'#fff');R(x-4,y-9,1,1,'#ffe080')}if(offen){R(x-6,y-10,12,3,'#6a3a10');R(x-4,y-9,8,1,'#ffe080')}}
/* Glitzern (golden, Legende) */
export function glitzer(x,y,t,c='#fff8c0'){for(let i=0;i<3;i++){const a=t*2+i*2.1,r=6+Math.sin(t*3+i)*2;if(((t*6+i)|0)%2)R(x+Math.cos(a)*r,y-6+Math.sin(a)*r*.6,1,1,c)}}
export {R};
