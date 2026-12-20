/* Ewig Kölle – Jagd: endloser Wald von oben. Start an der Hütte (0,0), nach oben (y < 0) wird es tiefer, dunkler und wilder.
   Boden in vorgezeichneten Kacheln (CH px), Bäume je Zelle (Z px) per Zufallszahl aus den Koordinaten: überall gleich, ohne Speicher. */
export const CH=128,Z=16,TIEFE=240;
export const tiefe=y=>Math.max(0,Math.floor(-y/TIEFE));
export const NAMEN=['Waldrand','Lichter Hain','Eichenwald','Dunkler Tann','Wildnis','Urwald','Herz des Waldes'];
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
export {hash};
/* Farbe je Tiefe: hellgrün → dunkles Blaugrün */
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const rgb=a=>`rgb(${a[0]},${a[1]},${a[2]})`;
export const boden=(d,k=0)=>mix([[92,148,62],[70,120,52],[118,170,74]][k],[[34,66,46],[24,50,36],[48,86,58]][k],Math.min(1,d/6));
/* Bäume: Zelle hat Baum? Lichtung um die Hütte */
export function baum(cx,cy){
 const x=cx*Z+Z/2,y=cy*Z+Z/2;if(x*x+(y-10)*(y-10)<70*70)return null;if(Math.abs(x)<14&&y>0)return null; /* Pfad zur Hütte */
 const d=tiefe(y),p=.11+Math.min(.13,d*.026),r=hash(cx,cy,1);if(r>p)return null;
 return{x:x+(hash(cx,cy,2)-.5)*9|0,y:y+(hash(cx,cy,3)-.5)*9|0,v:(hash(cx,cy,4)*6)|0,tanne:hash(cx,cy,5)<.25+d*.08,d};
}
/* Truhe in dieser Großzelle (je 12×12 Zellen eine Chance, erst ab Tiefe 1) */
export function truheBei(gx,gy){const y=gy*Z*12+Z*6;if(tiefe(y)<1||hash(gx,gy,9)>.55)return null;
 const x=gx*Z*12+Z*(2+hash(gx,gy,10)*8|0),yy=gy*Z*12+Z*(2+hash(gx,gy,11)*8|0);return{x,y:yy,id:gx+','+gy}}
/* Kollision: Stamm hat Radius 3 */
export function frei(x,y,r=3){const cx=Math.floor(x/Z),cy=Math.floor(y/Z);
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const b=baum(cx+i,cy+j);if(b){const dx=x-b.x,dy=y-b.y-1;if(dx*dx+dy*dy<(r+3)*(r+3))return b}}return null}
export function schieb(o,r=3){for(let n=0;n<3;n++){const b=frei(o.x,o.y,r);if(!b)return;const dx=o.x-b.x,dy=o.y-b.y-1,l=Math.hypot(dx,dy)||1;o.x=b.x+dx/l*(r+3.2);o.y=b.y+1+dy/l*(r+3.2)}}
/* Bodenkachel vorzeichnen */
const cache=new Map();
function kachel(kx,ky){
 const k=kx+','+ky;let c=cache.get(k);if(c)return c;
 if(cache.size>60)cache.delete(cache.keys().next().value);
 c=document.createElement('canvas');c.width=c.height=CH;const g=c.getContext('2d');
 const d=tiefe(ky*CH+CH/2),dc=y=>Math.max(0,-(ky*CH+y)/TIEFE-.5),B1=boden(d,1),B2=boden(d,2);for(let y=0;y<CH;y+=2){g.fillStyle=rgb(boden(dc(y)));g.fillRect(0,y,CH,2)}
 for(let i=0;i<260;i++){const x=hash(kx,ky,100+i)*CH|0,y=hash(kx,ky,400+i)*CH|0;g.fillStyle=rgb(i%3?B1:B2);g.fillRect(x,y,i%5?1:2,1);if(i%4===0){g.fillRect(x,y-1,1,1)}}
 /* Grasbüschel, Blumen, Pilze, Steine, Laub */
 for(let i=0;i<26;i++){const x=hash(kx,ky,700+i)*CH|0,y=hash(kx,ky,800+i)*CH|0,r=hash(kx,ky,900+i);g.fillStyle=rgb(B2);
  if(r<.45){g.fillRect(x,y,1,2);g.fillRect(x+2,y-1,1,3);g.fillRect(x+4,y,1,2)}
  else if(r<.62&&d<4){g.fillStyle=['#f0e060','#f0f0f0','#e070a0','#80a0f0'][i%4];g.fillRect(x,y,1,1);g.fillStyle=rgb(B2);g.fillRect(x,y+1,1,1)}
  else if(r<.72){g.fillStyle='#d84030';g.fillRect(x,y,3,1);g.fillStyle='#f0e0d0';g.fillRect(x+1,y+1,1,1);g.fillRect(x,y,1,1)}
  else if(r<.82){g.fillStyle='#8a8a80';g.fillRect(x,y,3,2);g.fillStyle='#a8a89c';g.fillRect(x,y,2,1)}
  else{g.fillStyle=d>2?'#6a5030':'#a87830';g.fillRect(x,y,2,1);g.fillRect(x+3,y+2,1,1)}}
 /* Pfad zur Hütte */
 if(kx>=-1&&kx<=0&&ky>=0){for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const wx=kx*CH+x,wy=ky*CH+y;if(Math.abs(wx+Math.sin(wy*.07)*3)<6+hash(wx,wy,5)*2&&wy>20){g.fillStyle=hash(wx,wy,6)<.3?'#8a6a42':'#a0804e';g.fillRect(x,y,1,1)}}}
 cache.set(k,c);return c;
}
export function zeichneBoden(g,cx,cy,W,H){
 const x0=Math.floor(cx/CH),y0=Math.floor(cy/CH),x1=Math.floor((cx+W)/CH),y1=Math.floor((cy+H)/CH);
 for(let ky=y0;ky<=y1;ky++)for(let kx=x0;kx<=x1;kx++)g.drawImage(kachel(kx,ky),kx*CH-Math.round(cx),ky*CH-Math.round(cy));
}
/* Baum-Bildchen: 6 Formen × hell/dunkel × Laub/Tanne */
const bimg=new Map();
export function baumBild(v,tanne,d){
 const dk=Math.min(3,d>>1),k=v+'|'+tanne+'|'+dk;let c=bimg.get(k);if(c)return c;
 c=document.createElement('canvas');c.width=30;c.height=40;const g=c.getContext('2d'),P=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
 const t=dk/3,col=(a,b)=>rgb(mix(a,b,t)),L0=col([46,110,46],[16,52,40]),L1=col([70,140,56],[28,72,52]),L2=col([110,176,72],[46,96,64]),L3=col([28,74,34],[8,32,26]);
 P(13,30,4,10,'#5a3a1e');P(13,30,1,10,'#3a2410');P(16,32,1,6,'#7a5230');P(11,38,8,2,'#4a2e16');
 if(tanne){for(let i=0;i<5;i++){const w=6+i*4,y=4+i*6;P(15-w/2,y,w,6,L0);P(15-w/2,y+5,w,1,L3);P(15-w/2+1,y,w/2-1,2,L1)}P(14,1,2,4,L1)}
 else{const R=(x,y,r,f)=>{for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));P(x-w,y+j,w*2,1,f)}};
  const bl=[[15,16,11],[9,19,7],[21,19,7],[15,9,8],[10,12,6],[20,12,6]].slice(0,4+(v%3));
  bl.forEach(([x,y,r])=>R(x,y+1,r,L3));bl.forEach(([x,y,r])=>R(x,y,r,L0));bl.forEach(([x,y,r])=>R(x-2,y-2,r-3,L1));bl.forEach(([x,y,r])=>R(x-3,y-3,Math.max(1,r-6),L2));
  if(v%2)for(let i=0;i<4;i++)P(8+((v*7+i*5)%14),8+((v*3+i*7)%14),1,1,v>3?'#d03030':'#f0e0a0');}
 bimg.set(k,c);return c;
}
/* Hütte am Start */
export function huette(g,x,y){x=Math.round(x);y=Math.round(y);const P=(a,b,w,h,f)=>{g.fillStyle=f;g.fillRect(x+a,y+b,w,h)};
 P(-14,-2,28,3,'rgba(0,0,0,.3)');P(-12,-14,24,13,'#7a5230');P(-12,-14,24,1,'#9a6a40');for(let i=0;i<4;i++)P(-12,-11+i*3,24,1,'#5a3a1e');
 P(-15,-22,30,9,'#a88a40');P(-13,-25,26,4,'#c8a850');P(-9,-27,18,3,'#d8b860');P(-3,-9,6,8,'#3a2410');P(7,-10,3,3,'#f0d080');P(-10,-10,3,3,'#f0d080');P(-2,-20,4,4,'#e8e0d0');P(-1,-19,2,2,'#8a5a30')}
