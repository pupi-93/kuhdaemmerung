/* Ewig Kölle – Schänke: Kneipe von oben malen (Pixelart, Kacheln 16 px, Kamera folgt dem Köbes). */
import {TS,MW,MH,MAP,TISCHE,at,key,ziel} from './kneipe.js';
const K={pl:'#8a5a30',plD:'#74482a',plL:'#9a6a3a',kA:'#d8d0c0',kB:'#b4aa96',wall:'#3b2412',wallT:'#5a3820',wallD:'#24150a',
 top:'#a8703a',topL:'#c48a4a',front:'#6e4020',frontD:'#4e2e14',tisch:'#5a3418',tischL:'#7a4a22',hocker:'#7a4a22',hockerL:'#9a6232',
 met:'#8e9096',metL:'#d6d8dc',metD:'#55575c',wasser:'#5a8ab0',wasserL:'#8ab4d4',brass:'#d8a838',brassL:'#fbe48a',brassD:'#8a6418',
 fass:'#8a5428',fassL:'#b0743a',hoop:'#33333a',beer:'#f0c445',foam:'#fffaf0',gl:'#d2ecf2',glD:'#86aab4',
 skin:'#eab88e',wams:'#2a4a9a',wamsD:'#1c3470',hemd:'#f4f0e6',schuerze:'#1c2c58',leder:'#6a3a18',
 brot:'#b8742e',brotL:'#d8984a',kaese:'#f2d050',kaeseD:'#c8a030',wurst:'#7a3a20',roh:'#c06070',kohle:'#1a1a1a',pue:'#f0dc90',teller:'#f4f4f0',tellerD:'#c8c8c0',
 dreck:'#a8b8bc',bubble:'#fffaf0',ink:'#2a1a0a'};
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
/* ---------- Hintergrund einmal ---------- */
export function karte(){
 const cv=document.createElement('canvas');cv.width=MW*TS;cv.height=MH*TS;const g=cv.getContext('2d');
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const c=at(tx,ty),x=tx*TS,y=ty*TS,kue=tx>=11&&ty<=5;
  if(kue){for(let j=0;j<4;j++)for(let i=0;i<4;i++)R(x+i*4,y+j*4,4,4,(i+j+tx+ty)%2?K.kA:K.kB)}
  else{R(x,y,TS,TS,K.pl);for(let j=0;j<4;j++){R(x,y+j*4+3,TS,1,K.plD);const s=(hash(tx,ty*4+j)*TS)|0;R(x+s,y+j*4,1,3,K.plD);if(hash(tx+9,ty*4+j)<.3)R(x+2,y+j*4+1,5,1,K.plL)}}
  if(c==='#'){R(x,y,TS,TS,K.wall);R(x,y,TS,3,K.wallT);for(let i=0;i<TS;i+=4)R(x+i,y+4,1,TS-4,K.wallD);if(ty===0){R(x,y+10,TS,6,K.front);R(x,y+10,TS,1,K.topL)}}
  else if('ZSTRBCHPFLWX'.includes(c)){R(x,y,TS,12,K.top);R(x,y,TS,1,K.topL);R(x,y+12,TS,4,K.front);R(x,y+15,TS,1,K.frontD)}
  if(c==='K'){R(x+1,y+1,14,14,K.frontD);R(x+2,y+2,12,12,'#1a0f07');for(let i=0;i<4;i++)R(x+4,y+3+i*3,8,1,K.tischL);R(x+3,y+2,1,12,K.tischL);R(x+12,y+2,1,12,K.tischL)}
  if(c==='S'){R(x+2,y+2,12,8,K.metD);R(x+3,y+3,10,6,K.wasser);R(x+3,y+3,10,1,K.wasserL);R(x+7,y,2,3,K.met)}
  if(c==='Z'){R(x+5,y,6,9,K.brassD);R(x+6,y,4,8,K.brass);R(x+6,y,1,8,K.brassL);R(x+3,y+2,3,2,K.brass);R(x+10,y+2,3,2,K.brass);R(x+2,y+9,12,2,K.metD)}
  if(c==='B'){R(x+2,y+3,12,8,K.front);for(let i=0;i<3;i++){R(x+3+i*4,y+3,3,3,K.brot);R(x+3+i*4,y+3,2,1,K.brotL)}}
  if(c==='C'){R(x+3,y+2,10,8,K.kaeseD);R(x+3,y+2,10,6,K.kaese);R(x+5,y+4,1,1,K.kaeseD);R(x+9,y+3,1,1,K.kaeseD)}
  if(c==='H'){R(x+2,y+2,12,8,'#d8b070');R(x+2,y+2,12,1,'#ecd0a0')}
  if(c==='P'||c==='F'){R(x+1,y+1,14,10,'#2a2a2e');R(x+3,y+3,4,4,'#4a1a10');R(x+9,y+3,4,4,'#4a1a10')}
  if(c==='L'){for(let i=0;i<4;i++){R(x+3,y+7-i*2,10,2,K.tellerD);R(x+3,y+7-i*2,10,1,K.teller)}}
  if(c==='W'){R(x+2,y+2,12,8,K.front);for(let i=0;i<3;i++)R(x+3+i*4,y+4,3,5,K.roh)}
  if(c==='X'){R(x+4,y+1,8,10,K.metD);R(x+5,y+1,6,2,'#1a1a1a')}
  if(c==='t'){R(x,y+1,TS,12,K.tisch);R(x,y+1,TS,1,K.tischL);R(x,y+13,TS,2,'#3a200c')}
  if(c==='h'){R(x+4,y+4,8,8,K.hocker);R(x+5,y+4,6,2,K.hockerL)}
  if(c==='D'){R(x+2,y,12,TS,'#5a2010');R(x+3,y+2,10,1,'#7a3a20')}
 }
 /* Schild über dem Gang zur Küche */
 R(10*TS,TS+2,2*TS,8,K.wamsD);for(let i=0;i<3;i++)R(10*TS+5+i*8,TS+4,4,4,K.brass);
 return cv;
}
/* ---------- Kleine Dinge ---------- */
function glas(R,x,y,c=K.beer){R(x,y,3,6,K.glD);R(x,y+2,3,4,c);R(x,y+1,3,1,c===K.dreck?K.dreck:K.foam)}
function kranzM(R,x,y,g){R(x-6,y-2,12,7,K.metD);R(x-5,y-1,10,5,K.met);R(x-1,y-6,2,6,K.metL);
 for(let i=0;i<g.length;i++){const a=i/11*Math.PI*2;glas(R,x-1+Math.cos(a)*4|0,y-3+Math.sin(a)*2|0)}}
function teller(R,x,y,c){R(x-5,y,10,5,K.tellerD);R(x-5,y,10,4,K.teller);
 if(c.includes('pueree'))R(x-4,y,5,3,K.pue);if(c.includes('wurst')){R(x,y+1,4,2,K.wurst)}
 if(c.includes('roegg')){R(x-4,y,6,3,K.brot);R(x-4,y,6,1,K.brotL)}if(c.includes('kaese'))R(x-3,y-1,5,2,K.kaese)}
export function ding(R,it,x,y){ /* x,y = Mitte unten */
 if(!it)return;const k=it.k;
 if(k==='kranz')kranzM(R,x,y-3,it.g);
 else if(k==='fass'){R(x-5,y-10,10,10,K.fass);R(x-5,y-8,10,1,K.hoop);R(x-5,y-3,10,1,K.hoop);R(x-3,y-10,2,10,K.fassL);if(it.leer)R(x-1,y-7,2,2,'#1a0f07')}
 else if(k==='teller')teller(R,x,y-5,it.c);
 else if(k==='kaese'){R(x-4,y-6,8,5,K.kaeseD);R(x-4,y-6,8,4,K.kaese);if(it.cut){R(x-2,y-6,1,5,K.kaeseD);R(x+1,y-6,1,5,K.kaeseD)}}
 else if(k==='wurst')R(x-4,y-4,8,3,K.roh);else if(k==='kohle')R(x-4,y-4,8,3,K.kohle);
 else if(k==='dreck'){for(let i=0;i<Math.min(it.n,6);i++)glas(R,x-6+i*2,y-7-(i%2)*2,K.dreck);}
}
function icon(R,w,x,y){
 if(w==='koelsch'){R(x-2,y-4,4,9,K.glD);R(x-1,y-2,2,6,K.beer);R(x-1,y-3,2,1,K.foam)}
 else if(w==='hahn'){R(x-4,y-1,8,4,K.brot);R(x-4,y-1,8,1,K.brotL);R(x-3,y-3,6,2,K.kaese)}
 else{R(x-4,y,8,4,K.teller);R(x-3,y-1,4,3,K.pue);R(x+1,y,3,2,K.wurst)}
}
/* ---------- Ein Bild ---------- */
export function malen(g,bg,S,vw,vh,me,t){
 const p0=S.pl[me]||S.pl[0],cx=Math.max(0,Math.min(MW*TS-vw,Math.round(p0.x-vw/2))),cy=Math.max(0,Math.min(MH*TS-vh,Math.round(p0.y-vh/2)));
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect((x|0)-cx,(y|0)-cy,w,h)};
 g.drawImage(bg,-cx,-cy);
 /* Stationen */
 for(const k in S.st){const s=S.st[k],[tx,ty]=k.split(',').map(Number),x=tx*TS,y=ty*TS;
  if(s.c==='Z'){if(s.fass){R(x+1,y-4,6,8,K.fass);R(x+1,y-2,6,1,K.hoop);R(x+1,y+2,6,1,K.hoop);const f=s.fass.rest/12;R(x,y-4,1,8,K.ink);R(x,y+4-Math.ceil(8*f),1,Math.ceil(8*f),f<.25?'#e05030':K.beer);
    if(!s.fass.an&&t%1<.6)R(x+3,y-9,2,4,'#ff4030')}else if(t%1<.6)R(x+2,y-6,4,4,'#ff4030');
   if(s.kranz)kranzM(R,x+12,y+8,s.kranz)}
  else if(s.c==='S'){for(let i=0;i<Math.min(S.spuele,8);i++)glas(R,x+3+i%4*3,y+2+(i>>2)*2,K.dreck);if(S.spuele&&S.wasch>0&&t%.3<.15)R(x+4+((t*20)%8|0),y+2,2,2,K.foam)}
  else if(s.c==='P'){if(s.n){R(x+3,y+2,10,6,K.metD);R(x+4,y+2,8,4,K.pue)}else{R(x+3,y+2,10,6,K.metD);R(x+4,y+2,8,4,'#3a3a3e')}
   if(s.koch){for(let i=0;i<3;i++)R(x+4+i*3,y-2-((t*8+i*3)%6),1,2,'#e8e8e8');R(x+2,y+11,12*(s.koch/8),1,'#7ccf5a')}}
  else if(s.c==='F'){R(x+2,y+2,12,7,K.metD);R(x+3,y+3,10,5,'#3a3a3e');R(x+13,y+5,3,1,K.metD);
   if(s.wurst){const w=s.wurst.t;R(x+5,y+4,6,3,w>=12?K.kohle:w>=5?K.wurst:K.roh);if(w<12){R(x+2,y+11,Math.min(12,12*w/5),1,w>=5?(w>9&&t%.4<.2?'#e05030':'#7ccf5a'):'#e0a030')}
    else for(let i=0;i<3;i++)R(x+5+i*2,y-3-((t*6+i*2)%6),2,2,'#555')}}
  if(s.item)ding(R,s.item,x+8,y+11);
  if(s.p>0)R(x+2,y+11,12*s.p,1,'#7ccf5a');
 }
 /* Gläserregal */
 {const x=6*TS,y=TS;for(let i=0;i<Math.min(S.R,10);i++)glas(R,x+1+(i%5)*3,y+1+(i>=5?5:0),K.gl)}
 /* Tische: dreckige Gläser */
 TISCHE.forEach((tb,i)=>{const d=S.tische[i].dreck;for(let k=0;k<Math.min(d,8);k++)glas(R,tb.x*TS+3+k*3.5,tb.y*TS+4+(k%2)*2,K.dreck)});
 /* Gäste und Spieler nach y sortiert */
 const fig=[...S.gaeste.map(gs=>({y:gs.y,f:()=>gast(R,gs,t)})),...S.pl.map((p,i)=>({y:p.y,f:()=>koebes(R,p,i,t)}))].sort((a,b)=>a.y-b.y);
 for(const f of fig)f.f();
 /* Ziel markieren */
 const[tx,ty]=ziel(p0);if(at(tx,ty)!=='#'){const c=t%.6<.3?'#ffe060':'#fff6c8',x=tx*TS,y=ty*TS;R(x,y,TS,1,c);R(x,y+TS-1,TS,1,c);R(x,y,1,TS,c);R(x+TS-1,y,1,TS,c)}
 /* Bestellungen oben drauf */
 for(const gs of S.gaeste)if(gs.ph==='wartet'){const x=gs.x,y=gs.y-22,f=gs.pat/gs.max;
  R(x-7,y-6,14,13,K.ink);R(x-6,y-5,12,11,K.bubble);R(x-1,y+7,2,2,K.bubble);icon(R,gs.want,x,y);
  R(x-6,y+9,12,2,K.ink);R(x-6,y+9,Math.ceil(12*f),2,f>.5?'#7ccf5a':f>.25?'#e0a030':(t%.3<.15?'#ff3020':'#a02010'))}
 return[cx,cy];
}
function gast(R,g,t){
 const x=g.x|0,y=g.y|0,sitz=g.ph!=='gehen'&&g.ph!=='raus',b=sitz?0:((t*8+g.id)%2<1?1:0);
 R(x-4,y-7+b,8,8,g.look);R(x-4,y-7+b,8,1,'#ffffff30');R(x-3,y-13+b,6,6,K.skin);R(x-3,y-13+b,6,2,g.haar);
 if(!sitz){R(x-3,y+1,2,2,K.ink);R(x+1,y+1,2,2,K.ink)}
 if(g.ph==='trinkt'){glas(R,x+3,y-6)}if(g.ph==='isst')R(x-4,y-2,8,3,K.teller);
}
function koebes(R,p,i,t){
 const x=p.x|0,y=p.y|0,b=(p.bob|0)%2;
 R(x-3,y+2,2,3,K.ink);R(x+1,y+2,2,3,K.ink); /* Beine */
 R(x-5,y-7+b,10,10,i?'#2a7a4a':K.wams);R(x-2,y-7+b,4,3,K.hemd);R(x-4,y-1+b,8,5,K.schuerze);R(x+2,y-2+b,3,3,K.leder); /* Wams, Schürze, Portemonnaie */
 R(x-4,y-14+b,8,7,K.skin);R(x-4,y-14+b,8,2,'#3a2614');if(p.dy>=0){R(x-2,y-11+b,1,1,K.ink);R(x+1,y-11+b,1,1,K.ink)}
 if(p.item)ding(R,p.item,x,y-12+b+(p.dy<0?-2:4));
 if(p.work>0){R(x-6,y-20,12,2,K.ink);R(x-6,y-20,12*Math.min(1,p.work),2,'#7ccf5a')}
}
