/* Ewig Kölle – Schänke: Kneipe von oben malen (Pixelart, Kacheln 16 px, Kamera folgt dem Köbes). */
import {TS,MW,MH,TISCHE,BODEN,ORT,FASS,at,roh,ziel} from './kneipe.js';
import {spr,teller,kranz} from './sprites.js';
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
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const c=at(tx,ty),x=tx*TS,y=ty*TS,o=roh(tx,ty),kue=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>roh(tx+i,ty+j)===',')&&!'.htqD'.includes(o),[pl,plD,plL]=BODEN;
  if(kue){for(let j=0;j<4;j++)for(let i=0;i<4;i++)R(x+i*4,y+j*4,4,4,(i+j+tx+ty)%2?K.kA:K.kB)}
  else{R(x,y,TS,TS,pl);for(let j=0;j<4;j++){R(x,y+j*4+3,TS,1,plD);const s=(hash(tx,ty*4+j)*TS)|0;R(x+s,y+j*4,1,3,plD);if(hash(tx+9,ty*4+j)<.3)R(x+2,y+j*4+1,5,1,plL)}}
  if(c==='#'){R(x,y,TS,TS,K.wall);R(x,y,TS,3,K.wallT);for(let i=0;i<TS;i+=4)R(x+i,y+4,1,TS-4,K.wallD);if(ty===0){R(x,y+10,TS,6,K.front);R(x,y+10,TS,1,K.topL)}}
  else if('ZSTRBCHPFLWX'.includes(c)){R(x,y,TS,12,K.top);R(x,y,TS,1,K.topL);R(x,y+12,TS,4,K.front);R(x,y+15,TS,1,K.frontD)}
  if(c==='K'){R(x+1,y+1,14,14,K.frontD);R(x+2,y+2,12,12,'#1a0f07');for(let i=0;i<4;i++)R(x+4,y+3+i*3,8,1,K.tischL);R(x+3,y+2,1,12,K.tischL);R(x+12,y+2,1,12,K.tischL)}
  if(c==='S'){R(x+2,y+2,12,8,K.metD);R(x+3,y+3,10,6,K.wasser);R(x+3,y+3,10,1,K.wasserL);R(x+7,y,2,3,K.met)}
  if(c==='Z'){R(x+5,y,6,9,K.brassD);R(x+6,y,4,8,K.brass);R(x+6,y,1,8,K.brassL);R(x+3,y+2,3,2,K.brass);R(x+10,y+2,3,2,K.brass);R(x+2,y+9,12,2,K.metD)}
  if(c==='B'){spr(R,'korb',x+8,y+12);spr(R,'roegg',x+8,y+8)}
  if(c==='C'){spr(R,'kaese',x+8,y+11)}
  if(c==='H'){spr(R,'brett',x+8,y+11);spr(R,'messer',x+9,y+5)}
  if(c==='F'){R(x+1,y,14,12,'#2a2a2e');R(x+1,y,14,1,'#4a4a4e')}
  if(c==='L')spr(R,'stapel',x+8,y+11);
  if(c==='W'){spr(R,'kiste',x+8,y+12);spr(R,'fisch',x+8,y+8)}
  if(c==='X')spr(R,'eimer',x+8,y+11);
  if(c==='t'){R(x,y+1,TS,12,K.tisch);R(x,y+1,TS,1,K.tischL);R(x,y+13,TS,2,'#3a200c')}
  if(c==='h'){R(x+4,y+4,8,8,K.hocker);R(x+5,y+4,6,2,K.hockerL)}
  if(c==='D'){R(x+2,y,12,TS,'#5a2010');R(x+3,y+2,10,1,'#7a3a20')}
 }
 /* Schild an der Wand */
 for(const[sx,sy]of ORT.s||[])if(roh(sx-1,sy)!=='s'){const x=sx*TS,y=sy*TS+2;R(x,y,2*TS,8,K.wamsD);for(let i=0;i<3;i++)R(x+5+i*8,y+2,4,4,K.brass)}
 return cv;
}
/* ---------- Kleine Dinge ---------- */
function ding(R,it,x,y){ /* x,y = Mitte unten */
 if(!it)return;const k=it.k;
 if(k==='kranz')kranz(R,x,y,it.g,it.d);
 else if(k==='fass'){spr(R,'fass',x,y);if(it.leer)R(x-5,y-11,11,11,'rgba(0,0,0,.4)')}
 else if(k==='teller')teller(R,x,y,it.c);
 else if(k==='kaese')spr(R,it.cut?'kaeseS':'kaese',x,y);
 else if(k==='fisch'||k==='kohle')spr(R,k,x,y);
 else if(k==='dreck')for(let i=0;i<Math.min(it.n,4);i++)spr(R,'dreck',x-6+i*4,y-(i%2)*2);
}
export{ding};
function icon(R,w,x,y){
 if(w==='koelsch')spr(R,'stange',x,y+5);else if(w==='hahn')spr(R,'hahn',x,y+4);else teller(R,x,y+4,['fisch']);
}
/* ---------- Ein Bild ---------- */
/* Farben der Wämser: Spieler 1–4 */
export const FARBE=['#2a4a9a','#2a7a4a','#a83a2a','#7a4a9a'];
export function malen(g,bg,S,vw,vh,me,t){
 const p0=S.pl[me]||S.pl[0],cx=Math.max(0,Math.min(MW*TS-vw,Math.round(p0.x-vw/2))),cy=Math.max(0,Math.min(MH*TS-vh,Math.round(p0.y-vh/2)));
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect((x|0)-cx,(y|0)-cy,w,h)};
 g.drawImage(bg,-cx,-cy);
 /* Stationen */
 for(const k in S.st){const s=S.st[k],[tx,ty]=k.split(',').map(Number),x=tx*TS,y=ty*TS;
  if(s.c==='Z'){if(s.fass){spr(R,'fass',x+8,y+5);const f=s.fass.rest/FASS;R(x+14,y-6,2,10,K.ink);R(x+14,y+4-Math.ceil(10*f),2,Math.ceil(10*f),f<.25?'#e05030':K.beer);
    if(!s.fass.an&&t%1<.6){R(x+7,y-13,2,5,'#ff4030');R(x+7,y-7,2,1,'#ff4030')}if(f<.05)R(x+3,y-7,11,12,'rgba(0,0,0,.35)')}else if(t%1<.6){R(x+7,y-8,2,5,'#ff4030');R(x+7,y-2,2,1,'#ff4030')}
   if(s.kranz)kranz(R,x+8,y+16,s.kranz)}
  else if(s.c==='S'){for(let i=0;i<Math.min(S.spuele,3);i++)spr(R,'dreck',x+4+i*4,y+10);if(S.spuele>3)R(x+14,y+2,1,1,'#fff');if(S.spuele&&S.wasch>0)for(let i=0;i<3;i++)R(x+3+((t*17+i*5)%10|0),y+2+((t*9+i*3)%6|0),2,2,K.foam)}
  else if(s.c==='F'){for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){const e=(i/6.5)**2+(j/5.5)**2;if(e<=1)R(x+7+i,y+6+j,1,1,e>.7?K.ink:'#2e2e32')}R(x+13,y+5,4,2,K.ink);
   if(s.brat){const w=s.brat.t;spr(R,w>=12?'kohle':w>=5?'fischG':'fisch',x+7,y+9);if(w<12){R(x+2,y+14,Math.min(12,12*w/5),1,w>=5?(w>9&&t%.4<.2?'#e05030':'#7ccf5a'):'#e0a030');if(t%.2<.1)R(x+2+((t*40)%10|0),y+2,1,1,'#fff')}
    else for(let i=0;i<3;i++)R(x+4+i*3,y-3-((t*6+i*2)%7),2,2,'#555')}}
  if(s.item)ding(R,s.item,x+8,y+11);
  if(s.p>0)R(x+2,y+11,12*s.p,1,'#7ccf5a');
 }
 /* Gläserregal */
 {const x=ORT.R[0][0]*TS,y=ORT.R[0][1]*TS;for(let i=0;i<Math.min(S.R,6);i++)spr(R,'sauber',x+3+(i%3)*5,y+7+(i>=3?6:0));if(S.R>6)R(x+14,y+1,1,1,'#fff')}
 /* Tische: dreckige Gläser */
 TISCHE.forEach((tb,i)=>{const d=S.tische[i].dreck;for(let k=0;k<Math.min(d,7);k++)spr(R,'dreck',tb.x*TS+4+k*4,tb.y*TS+10+(k%2)*2)});
 /* Gäste und Spieler nach y sortiert */
 const fig=[...S.gaeste.map(gs=>({y:gs.y,f:()=>gast(R,gs,t)})),...S.pl.map((p,i)=>({y:p.y,f:()=>{if(!p.off)koebes(R,p,i,t,S.pl.length>1&&i===me)}})) ].sort((a,b)=>a.y-b.y);
 for(const f of fig)f.f();
 /* Einführung: hüpfender Pfeil über dem nächsten Ziel */
 if(S.zeig){const[zx,zy]=S.zeig,x=zx*TS+8,y=zy*TS-3-Math.round(Math.abs(Math.sin(t*5))*4);
  const W=[3,3,3,3,9,7,5,3,1];W.forEach((w,j)=>R(x-(w>>1)-1,y-10+j,w+2,2,K.ink));W.forEach((w,j)=>R(x-(w>>1),y-9+j,w,1,'#ffe060'))}
 /* Ziel markieren */
 const[tx,ty]=ziel(p0);if(at(tx,ty)!=='#'){const c=t%.6<.3?'#ffe060':'#fff6c8',x=tx*TS,y=ty*TS;R(x,y,TS,1,c);R(x,y+TS-1,TS,1,c);R(x,y,1,TS,c);R(x+TS-1,y,1,TS,c)}
 /* Bestellungen oben drauf */
 for(const gs of S.gaeste)if(gs.ph==='wartet'){const x=gs.x,y=gs.y-27,f=gs.pat/gs.max;
  R(x-10,y-9,20,18,K.ink);R(x-9,y-8,18,16,K.bubble);R(x-1,y+9,3,2,K.bubble);icon(R,gs.want,x,y);
  R(x-9,y+11,18,2,K.ink);R(x-9,y+11,Math.ceil(18*f),2,f>.5?'#7ccf5a':f>.25?'#e0a030':(t%.3<.15?'#ff3020':'#a02010'))}
 return[cx,cy];
}
function gast(R,g,t){
 const x=g.x|0,y=g.y|0,sitz=g.ph!=='gehen'&&g.ph!=='raus',b=sitz?0:((t*8+g.id)%2<1?1:0);
 R(x-4,y-7+b,8,8,g.look);R(x-4,y-7+b,8,1,'#ffffff30');R(x-3,y-13+b,6,6,K.skin);R(x-3,y-13+b,6,2,g.haar);
 if(!sitz){R(x-3,y+1,2,2,K.ink);R(x+1,y+1,2,2,K.ink)}
 const dy=g.seat&&g.seat[1]<TISCHE[g.ti].y?12:-3;if(g.ph==='trinkt')spr(R,'stange',x+5,y+dy);if(g.ph==='isst')teller(R,x,y+dy,g.want==='hahn'?['roegg','kaese']:['fisch']);
}
function koebes(R,p,i,t,ich){
 const x=p.x|0,y=p.y|0,b=(p.bob|0)%2;
 R(x-3,y+2,2,3,K.ink);R(x+1,y+2,2,3,K.ink); /* Beine */
 R(x-5,y-7+b,10,10,i?FARBE[i]:K.wams);R(x-2,y-7+b,4,3,K.hemd);R(x-4,y-1+b,8,5,K.schuerze);R(x+2,y-2+b,3,3,K.leder); /* Wams, Schürze, Portemonnaie */
 R(x-4,y-14+b,8,7,K.skin);R(x-4,y-14+b,8,2,'#3a2614');if(p.dy>=0){R(x-2,y-11+b,1,1,K.ink);R(x+1,y-11+b,1,1,K.ink)}
 if(p.item)ding(R,p.item,x,y-12+b+(p.dy<0?-2:4));
 if(ich&&!p.item&&!(p.work>0)){R(x-3,y-20,6,1,'#ffe060');R(x-2,y-19,4,1,'#ffe060');R(x-1,y-18,2,1,'#ffe060')} /* das bin ich */
 if(p.work>0){R(x-6,y-20,12,2,K.ink);R(x-6,y-20,12*Math.min(1,p.work),2,'#7ccf5a')}
}
