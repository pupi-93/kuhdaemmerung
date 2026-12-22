/* Ewig Kölle – Thema der Epoche 2 (CCAA): Betriebe und Stadtgebäude im römischen Stil. Ausgewählt in draw/themen.js.
   Betriebe: verputzt mit rotem Sockel und Ziegeldach, davor die Ware. Stadtgebäude: Tuff, Marmor, Säulen.
   Gleiche Grundfläche und ähnliche Höhe wie bei den Ubiern (Antippen, BH). h = Zeichenhilfen aus render.js. */
import {DRAW_BRAU} from './brauhaus.js';
import {DRAW_WASSER} from './wasser.js';
import {BAU} from './strassen.js';
import {drawStall} from './reiter.js';
const PUTZ='#f1e8d4',ROT='#a5402f',TILE='#c05a3c',TUFF='#c8bca2',MARMOR='#f6f1e6',ZIEGEL='#b5653f',HOLZ='#6a4a30',DUNKEL='#3b2414',GOLD='#e8b83a';

/* Ziegeldach mit Rippen (Leistenziegel). al = First entlang x */
function dach(h,x0,y0,x1,y1,z,rh,al,wand=PUTZ){
 h.gable(x0,y0,x1,y1,z,rh,TILE,wand,al);
 const {P,line}=h,o=.07,d=h.shade(TILE,-.24);
 if(al){const m=(y0+y1)/2,n=Math.round((x1-x0)/.12);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;line(P(x,m,z+rh),P(x,y1+o,z),d,.8)}}
 else{const m=(x0+x1)/2,n=Math.round((y1-y0)/.12),d2=h.shade(TILE,-.4);for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;line(P(m,y,z+rh),P(x0-o,y,z),d,.7);line(P(m,y,z+rh),P(x1+o,y,z),d2,.8)}}
}
/* verputztes Haus: Wand, roter Sockelstreifen, Ziegeldach */
function wand(h,x0,y0,x1,y1,z,H,c=PUTZ,band=ROT){
 h.prism(x0,y0,x1,y1,z,H,c);
 if(band){h.faceY(x0,x1,y1,z,z+4,band);h.faceX(x1,y0,y1,z,z+4,h.shade(band,-.3))}
}
function haus(h,x0,y0,x1,y1,H,rh,al,c=PUTZ,band=ROT){wand(h,x0,y0,x1,y1,0,H,c,band);dach(h,x0,y0,x1,y1,H,rh,al,c)}
/* Säulengang vor einer Wand (y): Pultdach auf n Säulen, Tiefe d, oben z1, vorn z0 */
function gang(h,x0,x1,y,d,z,z0,z1,n,col=MARMOR){
 const {P,line}=h;h.poly([P(x0,y,z),P(x1,y,z),P(x1,y+d,z),P(x0,y+d,z)],'#d8ccb0');
 for(let i=0;i<n;i++)h.column(x0+.07+(x1-x0-.14)*i/(n-1),y+d-.07,z,z0-z-2,col);
 h.poly([P(x1,y,z1),P(x1,y+d,z0),P(x1,y,z0)],h.shade(PUTZ,-.3));
 h.poly([P(x0-.03,y,z1),P(x1+.03,y,z1),P(x1+.03,y+d+.03,z0),P(x0-.03,y+d+.03,z0)],TILE);
 const k=Math.round((x1-x0)/.12);for(let i=0;i<=k;i++){const x=x0+(x1-x0)*i/k;line(P(x,y,z1),P(x,y+d+.03,z0),h.shade(TILE,-.24),.8)}
}
/* gemauerter Kuppelofen mit Glut */
function ofen(h,x,y,r,H,t,on){
 const g=h.g,c=h.P(x,y);g.fillStyle=ZIEGEL;g.beginPath();g.ellipse(c[0],c[1],r,H,0,Math.PI,0);g.fill();h.ell(c[0],c[1],r,r*.42,h.shade(ZIEGEL,-.18));
 g.strokeStyle=h.shade(ZIEGEL,-.3);g.lineWidth=.9;for(const f of [.45,.75]){g.beginPath();g.ellipse(c[0],c[1],r*Math.sqrt(1-f*f),2,0,Math.PI,0);g.save();g.translate(0,-H*f);g.stroke();g.restore()}
 h.ell(c[0]-1,c[1]-1,r*.36,H*.3,'#3a1a10');h.ell(c[0]-1,c[1],r*.26,H*.2,on?`rgba(255,${140+Math.sin(t*8)*40|0},40,.95)`:'#5a2a1a');
 if(on)h.smoke(x,y,H,t,3);
}
const tuer=(h,xa,xb,y,H,z=0)=>h.faceY(xa,xb,y,z,z+H,DUNKEL);
const kiste=(h,x,y,s,H,c='#b07d47',z=0)=>h.prism(x,y,x+s,y+s,z,H,c);
const platz=(h,x0,y0,x1,y1,c,z=0)=>h.poly([h.P(x0,y0,z),h.P(x1,y0,z),h.P(x1,y1,z),h.P(x0,y1,z)],c);
/* gestreiftes Sonnensegel auf vier Stangen */
function segel(h,x,y,w,d,z,c){
 const {P,line}=h;for(const [a,b] of [[0,0],[w,0],[0,d],[w,d]])line(P(x+a,y+b,0),P(x+a,y+b,b?z-3:z),HOLZ,1.5);
 for(let i=0;i<6;i++)h.poly([P(x+w*i/6,y-.03,z),P(x+w*(i+1)/6,y-.03,z),P(x+w*(i+1)/6,y+d+.05,z-3),P(x+w*i/6,y+d+.05,z-3)],i%2?MARMOR:c);
}

export const DRAW_CCAA={
 /* ---------- Stadtgebäude ---------- */
 /* Speicher: Horreum, zwei Hallen mit Strebepfeilern und Laderampe */
 lager(b,o,h){const {x,y}=b;
  h.prism(x+.08,y+.08,x+1.92,y+1.42,0,4,'#b0a58e');
  for(const a of [.14,1]){wand(h,x+a,y+.14,x+a+.86,y+1.3,4,15,TUFF,null);dach(h,x+a,y+.14,x+a+.86,y+1.3,19,12,false,TUFF)}
  for(const f of [.16,.58,.96,1.38,1.78])h.prism(x+f,y+1.3,x+f+.08,y+1.38,4,13,'#b8ac92');
  for(const f of [.34,.8,1.16,1.62])h.faceY(x+f,x+f+.05,y+1.3,11,16,DUNKEL);
  tuer(h,x+.4,x+.56,y+1.3,6,4);tuer(h,x+1.18,x+1.36,y+1.3,11,4);
  h.poly([h.P(x+1.14,y+1.42,4),h.P(x+1.4,y+1.42,4),h.P(x+1.4,y+1.75),h.P(x+1.14,y+1.75)],'#d8ccb0');
  kiste(h,x+.2,y+1.52,.26,7);kiste(h,x+.52,y+1.6,.22,6,'#c08d57');kiste(h,x+.26,y+1.56,.18,5,'#c99a62',7);
  h.amphora(x+.9,y+1.65,0);h.amphora(x+1.03,y+1.72,0,'#d07a46');h.amphora(x+1.62,y+1.6,0,'#b8553a');h.amphora(x+1.78,y+1.68,0)},
 /* Marktplatz: Forum mit Säulengang an zwei Seiten, Standbild, Stände mit Sonnensegeln */
 market(b,o,h){const {x,y}=b,{P}=h;
  h.prism(x+.03,y+.03,x+1.97,y+1.97,0,2,'#d8ccb0');
  for(let i=1;i<6;i++){h.line(P(x+.03+i*.32,y+.03,2),P(x+.03+i*.32,y+1.97,2),'#bfb298',.8);h.line(P(x+.03,y+.03+i*.32,2),P(x+1.97,y+.03+i*.32,2),'#bfb298',.8)}
  wand(h,x+.06,y+.06,x+1.94,y+.2,2,17,PUTZ);gang(h,x+.06,x+1.94,y+.2,.3,2,14,20,8);
  /* Standbild auf Sockel */
  h.prism(x+.9,y+.9,x+1.1,y+1.1,2,8,MARMOR);const s=P(x+1,y+1,10);h.rect(s[0]-2,s[1]-9,4,9,GOLD);h.circ(s[0],s[1]-11,2.2,GOLD);h.line([s[0]+1,s[1]-8],[s[0]+6,s[1]-12],GOLD,1.6);
  [[.14,.95,'#c0392b'],[1.32,.8,'#2f6fb0'],[.3,1.5,'#d8a02a'],[1.25,1.4,'#4a8a3a']].forEach(([a,c,col],i)=>{
   h.prism(x+a,y+c+.06,x+a+.5,y+c+.26,2,6,'#a0703f');const f=P(x+a+.25,y+c+.16,9);for(let k=0;k<3;k++)h.circ(f[0]-6+k*6,f[1]-3+k*3,2.3,['#ffcf3a','#e85a3a','#9ad04a','#8a3a6a'][(k+i)%4]);
   segel(h,x+a-.02,y+c,.54,.34,19,col)})},
 /* Brunnen: Laufbrunnen mit Becken und Löwenkopf. Ohne Anschluss (st 7) trübes Grundwasser, kein Strahl */
 well(b,o,h){const {x,y}=b,{P}=h,nass=b.st!==7,w=nass?'#4aa8e0':'#7a7a52';
  h.prism(x+.08,y+.08,x+.92,y+.92,0,2,'#d8ccb0');
  h.prism(x+.3,y+.14,x+.7,y+.3,2,20,MARMOR);h.prism(x+.26,y+.1,x+.74,y+.34,22,3,TUFF);
  h.prism(x+.18,y+.3,x+.82,y+.82,2,7,TUFF);platz(h,x+.26,y+.37,x+.74,y+.74,w,8);
  const k=P(x+.5,y+.3,16);h.circ(k[0],k[1],3.2,GOLD);h.circ(k[0],k[1]+.6,1.2,DUNKEL);
  if(nass){const q=P(x+.5,y+.5,8);h.line([k[0],k[1]+1],[q[0]+1,q[1]-5],'#bfe6ff',1.8);h.line([q[0]+1,q[1]-5],q,'#bfe6ff',1.8);h.ell(q[0],q[1],3+Math.sin(o.time*5)*.8,1.6,'#d8f0ff')}
  else h.line(P(x+.7,y+.5,8),P(x+.86,y+.4,20),HOLZ,1.6)},
 /* Wachposten: steinerner Wachturm mit Galerie und Zeltdach */
 watch(b,o,h){const {x,y}=b,{P}=h;
  h.prism(x+.16,y+.16,x+.84,y+.84,0,5,'#a89c84');h.prism(x+.2,y+.2,x+.8,y+.8,5,29,TUFF);
  for(const z of [12,20])h.line(P(x+.2,y+.8,z),P(x+.8,y+.8,z),ROT,1.6),h.line(P(x+.8,y+.8,z),P(x+.8,y+.2,z),h.shade(ROT,-.3),1.6);
  tuer(h,x+.42,x+.58,y+.8,10,2);h.faceY(x+.46,x+.54,y+.8,24,30,DUNKEL);h.faceX(x+.8,y+.46,y+.54,24,30,DUNKEL);
  h.prism(x+.08,y+.08,x+.92,y+.92,34,2,'#8a5d36');h.prism(x+.24,y+.24,x+.76,y+.76,36,10,PUTZ);
  h.faceY(x+.42,x+.58,y+.76,37,44,DUNKEL);
  for(const z of [39,42]){h.line(P(x+.08,y+.92,z),P(x+.92,y+.92,z),HOLZ,1.2);h.line(P(x+.92,y+.92,z),P(x+.92,y+.08,z),HOLZ,1.2)}
  for(const f of [.08,.36,.64,.92]){h.line(P(x+f,y+.92,36),P(x+f,y+.92,42),HOLZ,1.4);h.line(P(x+.92,y+f,36),P(x+.92,y+f,42),HOLZ,1.4)}
  h.pyramid(x+.18,y+.18,x+.82,y+.82,46,11,TILE);h.flag(x+.5,y+.5,56,10,o.pcol||'#b02a2a',o.time)},
 /* Rheinhafen: Steinkai mit Pollern, Lagerhalle, Tretkran, Lastschiff */
 harbor(b,o,h){const {x,y}=b,{P,line}=h;
  h.prism(x,y,x+2,y+2,0,4,TUFF);for(let i=1;i<6;i++){line(P(x+i/3,y,4),P(x+i/3,y+2,4),'#b0a58e',.8);line(P(x,y+i/3,4),P(x+2,y+i/3,4),'#b0a58e',.8)}
  wand(h,x+.1,y+.1,x+1.05,y+.7,4,13);dach(h,x+.1,y+.1,x+1.05,y+.7,17,10,true);
  for(const f of [.2,.48,.76])tuer(h,x+f,x+f+.17,y+.7,9,4);
  h.amphora(x+.25,y+.9,4);h.amphora(x+.38,y+.95,4,'#d07a46');h.amphora(x+.54,y+.9,4,'#b8553a');kiste(h,x+.8,y+.84,.2,6,'#b07d47',4);
  /* Kran mit Tretrad */
  line(P(x+1.45,y+.35,4),P(x+1.6,y+.6,42),HOLZ,3);line(P(x+1.7,y+.3,4),P(x+1.6,y+.6,42),HOLZ,2.4);line(P(x+1.6,y+.6,42),P(x+1.8,y+1.15,34),HOLZ,2.4);line(P(x+1.8,y+1.15,34),P(x+1.8,y+1.15,18),'#ddd',1);kiste(h,x+1.7,y+1.05,.2,4,'#c08d57',14);
  const r=P(x+1.52,y+.42,13),a=b.wk?o.time*.8:0;h.circ(r[0],r[1],8.5,HOLZ);h.circ(r[0],r[1],6.6,'#b98a55');for(let i=0;i<4;i++){const w=a+i*Math.PI/4;line([r[0]-Math.cos(w)*7,r[1]-Math.sin(w)*7],[r[0]+Math.cos(w)*7,r[1]+Math.sin(w)*7],HOLZ,1.1)}
  /* Becken mit Lastschiff */
  platz(h,x+.12,y+1.2,x+1.9,y+1.9,'#3f93bd',4);const s=P(x+1,y+1.6,4);
  h.poly([[s[0]-27,s[1]-9],[s[0]+27,s[1]-9],[s[0]+19,s[1]+3],[s[0]-19,s[1]+3]],'#7a4a28');h.poly([[s[0]-27,s[1]-9],[s[0]+27,s[1]-9],[s[0]+22,s[1]-12],[s[0]-22,s[1]-12]],'#a8713f');line([s[0]-24,s[1]-5],[s[0]+24,s[1]-5],ROT,2);
  line([s[0],s[1]-11],[s[0],s[1]-43],HOLZ,2);h.poly([[s[0]-14,s[1]-40],[s[0]+14,s[1]-40],[s[0]+12,s[1]-18],[s[0]-12,s[1]-18]],MARMOR);h.poly([[s[0]-4,s[1]-40],[s[0]+4,s[1]-40],[s[0]+4,s[1]-18],[s[0]-4,s[1]-18]],ROT);line([s[0]-16,s[1]-40],[s[0]+16,s[1]-40],HOLZ,1.8)},
 /* Ara Ubiorum: Marmoraltar auf Stufen, Säulen mit goldenen Viktorien */
 altar(b,o,h){const {x,y}=b,{P}=h,t=o.time;
  h.prism(x+.05,y+.05,x+1.95,y+1.95,0,4,TUFF);h.prism(x+.2,y+.2,x+1.8,y+1.8,4,4,'#e6dfcf');h.prism(x+.35,y+.35,x+1.65,y+1.65,8,4,MARMOR);
  for(let i=0;i<3;i++)h.prism(x+.75,y+1.65+i*.1,x+1.25,y+1.75+i*.1,0,10-i*3,'#e2d6be');
  const viktoria=(px,py)=>{h.column(x+px,y+py,12,26,'#d8a0a0');const p=P(x+px,y+py,40);h.poly([[p[0]-2.5,p[1]],[p[0]+2.5,p[1]],[p[0]+1,p[1]-9],[p[0]-1,p[1]-9]],GOLD);h.circ(p[0],p[1]-10.5,1.8,GOLD);h.poly([[p[0],p[1]-8],[p[0]-7,p[1]-13],[p[0]-4,p[1]-4]],'#f6d470');h.poly([[p[0],p[1]-8],[p[0]+7,p[1]-13],[p[0]+4,p[1]-4]],'#f6d470')};
  viktoria(1.52,.48); /* zwei Säulen, Flamme bleibt frei */
  h.prism(x+.62,y+.68,x+1.38,y+1.32,12,13,MARMOR);h.faceY(x+.62,x+1.38,y+1.32,20,22,GOLD);h.faceX(x+1.38,y+.68,y+1.32,20,22,h.shade(GOLD,-.3));h.prism(x+.57,y+.63,x+1.43,y+1.37,25,3,'#e6dfcf');
  const f=P(x+1,y+1,28);for(let i=0;i<3;i++){const fl=Math.sin(t*10+i*2)*2;h.poly([[f[0]-6+i*5,f[1]],[f[0]-3+i*5,f[1]-12+fl],[f[0]+i*5,f[1]]],i===1?'#ffd23a':'#ff7a1e')}
  h.g.globalAlpha=.3+Math.sin(t*2)*.1;h.circ(f[0],f[1]-6,12,'#fff3b0');h.g.globalAlpha=1;
  viktoria(.48,1.52)},
 /* Schänke: Taberna mit gemauerter Theke, darin die Krüge, und Sonnensegel */
 tavern(b,o,h){const {x,y}=b,{P}=h;
  haus(h,x+.1,y+.1,x+.9,y+.52,14,9,true,'#e8c98a');tuer(h,x+.16,x+.3,y+.52,10);h.faceY(x+.42,x+.82,y+.52,6,12,DUNKEL);
  if(b.wk)h.smoke(x+.3,y+.25,24,o.time+b.id,2);
  h.prism(x+.4,y+.58,x+.88,y+.72,0,7,ROT,MARMOR);for(const f of [.48,.62,.76]){const p=P(x+f,y+.65,7);h.ell(p[0],p[1],3,1.6,'#7a3a20')}
  h.poly([P(x+.36,y+.52,14),P(x+.92,y+.52,14),P(x+.92,y+.82,11),P(x+.36,y+.82,11)],MARMOR);for(const f of [.36,.55,.73])h.poly([P(x+f,y+.52,14),P(x+f+.09,y+.52,14),P(x+f+.09,y+.82,11),P(x+f,y+.82,11)],'#2f6fb0');
  for(const f of [.37,.91])h.line(P(x+f,y+.81,0),P(x+f,y+.81,11),HOLZ,1.3);
  if(b.wk)h.koebes(x+.3,y+.86,o.time,h.hs(b.id,3))},
 /* Brauhaus: zweistöckige Großtaberna mit Säulengang. Biergarten, Fässer und Köbes wie gewohnt */
 brauhaus(b,o,h){DRAW_BRAU.brauhaus(b,o,h,()=>{const {x,y}=b;
  wand(h,x+.12,y+.12,x+1.88,y+.86,0,24,'#f0d9a8');for(let i=0;i<6;i++)h.faceY(x+.24+i*.28,x+.34+i*.28,y+.86,17,22,b.wk?'#ffd060':'#4a4038');
  dach(h,x+.12,y+.12,x+1.88,y+.86,24,14,true,'#f0d9a8');tuer(h,x+.88,x+1.12,y+.86,11);
  h.prism(x+1.4,y+.35,x+1.56,y+.5,32,14,ZIEGEL);if(b.wk)h.smoke(x+1.48,y+.42,48,o.time+b.id*3,4);
  gang(h,x+.12,x+1.88,y+.86,.24,0,12,16,8)})},

 /* ---------- Betriebe ---------- */
 /* Fischer: Räucherhaus, gemauertes Fischbecken, Netz und Kahn */
 fisher(b,o,h){const {x,y}=b,{P,line}=h;
  haus(h,x+.1,y+.12,x+.58,y+.58,12,8,false);tuer(h,x+.28,x+.42,y+.58,9);
  h.prism(x+.66,y+.14,x+.95,y+.6,0,5,TUFF);platz(h,x+.71,y+.19,x+.9,y+.55,'#4aa8e0',5);
  for(const [a,c] of [[.76,.3],[.84,.45]]){const p=P(x+a,y+c,5);h.ell(p[0]+Math.sin(o.time*1.5+a*9)*1.5,p[1],2.6,1.1,'#e8f0f4')}
  const k=P(x+.52,y+.86);h.poly([[k[0]-17,k[1]-6],[k[0]+17,k[1]-6],[k[0]+11,k[1]+3],[k[0]-11,k[1]+3]],'#7a4a28');h.ell(k[0],k[1]-6,15,2.6,'#b98a55');line([k[0]-15,k[1]-3],[k[0]+15,k[1]-3],ROT,1.6);
  for(let i=0;i<4;i++){const p=P(x+.44+i*.05,y+.86,6);h.poly([[p[0],p[1]-3],[p[0]-1.6,p[1]+1],[p[0]+1.6,p[1]+1]],'#b8d0dc')}},
 /* Holzfäller: Sägewerk, offene Halle mit Ziegeldach, Balken und Bretterstapel */
 wood(b,o,h){const {x,y}=b,{P,line}=h;
  wand(h,x+.1,y+.12,x+.62,y+.22,0,14,PUTZ);
  for(const [a,c] of [[.12,.24],[.6,.24]])line(P(x+a,y+c,0),P(x+a,y+c,14),HOLZ,2.4);
  h.prism(x+.2,y+.42,x+.54,y+.56,0,6,HOLZ,'#d8a86a');line(P(x+.37,y+.36,5),P(x+.37,y+.62,14+(b.wk?Math.sin(o.time*6)*1.5:0)),'#c8d0d4',1.8);
  for(const f of [.12,.6])line(P(x+f,y+.74,0),P(x+f,y+.74,14),HOLZ,2.6);
  dach(h,x+.1,y+.12,x+.62,y+.76,14,9,false,'#b98a55');
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)h.prism(x+.72,y+.2+i*.13+j*.065,x+.96,y+.31+i*.13+j*.065,j*4,4,'#c08a50');
  for(let i=0;i<4;i++)h.prism(x+.68,y+.74,x+.96,y+.92,i*2.4,1.6,i%2?'#d8a86a':'#e4bb80')},
 /* Gehöft: Villa rustica mit Säulengang und Eckturm, Felder, gemauerte Weide */
 farm(b,o,h){const {x,y}=b,{P,line}=h,s=o.season,crop=s===3?'#8a7a5a':s===2?'#d9b24a':s===1?'#c9c64a':'#7cc04a';
  platz(h,x+.04,y+.04,x+1.96,y+1.96,'#d2bd92');platz(h,x+.08,y+.08,x+1.02,y+1.92,'#7c5432');
  for(let i=0;i<6;i++)platz(h,x+.12,y+.12+i*.3,x+.98,y+.32+i*.3,s===3?'#6e5232':crop);
  if(s!==3)for(let j=0;j<6;j++)for(let i=0;i<5;i++){const p=P(x+.18+i*.18,y+.22+j*.3),H=4+(b.prog||0)*.6;line(p,[p[0]-1,p[1]-H],h.shade(crop,-.15),1.2)}
  wand(h,x+1.12,y+.12,x+1.92,y+.62,0,13);dach(h,x+1.12,y+.12,x+1.92,y+.62,13,9,true);tuer(h,x+1.55,x+1.68,y+.62,9);
  gang(h,x+1.4,x+1.92,y+.62,.24,0,9,13,4);
  wand(h,x+1.1,y+.56,x+1.4,y+.88,0,21);h.faceY(x+1.2,x+1.3,y+.88,13,17,DUNKEL);h.pyramid(x+1.1,y+.56,x+1.4,y+.88,21,8,TILE);
  /* Weide mit Bruchsteinmauer, vordere Seiten nach der Kuh */
  platz(h,x+1.2,y+1.12,x+1.92,y+1.92,'#7ccb55');h.prism(x+1.16,y+1.08,x+1.94,y+1.14,0,5,TUFF);h.prism(x+1.16,y+1.14,x+1.22,y+1.92,0,5,TUFF);
  const c=P(x+1.56,y+1.55);h.cowSprite(c[0],c[1],Math.sin(o.time*2+b.id)*.6);
  h.prism(x+1.88,y+1.14,x+1.94,y+1.92,0,5,TUFF);h.prism(x+1.16,y+1.88,x+1.94,y+1.94,0,5,TUFF)},
 /* Backhaus: Pistrina mit Kuppelofen, Mühlstein und Brot auf der Theke */
 bakery(b,o,h){const {x,y}=b,{P}=h;
  haus(h,x+.08,y+.1,x+.6,y+.66,13,10,false);tuer(h,x+.14,x+.27,y+.66,9);h.faceY(x+.35,x+.55,y+.66,5,10,DUNKEL);
  ofen(h,x+.8,y+.4,10,14,o.time,b.wk);
  h.prism(x+.32,y+.72,x+.6,y+.84,0,5,ROT,MARMOR);for(const f of [.38,.46,.54]){const p=P(x+f,y+.78,5);h.ell(p[0],p[1]-1,2.8,1.9,'#d9a05a')}
  const m=P(x+.8,y+.8);h.ell(m[0],m[1],7,3.4,'#8a8478');h.poly([[m[0]-5,m[1]-1],[m[0]+5,m[1]-1],[m[0]+2,m[1]-7],[m[0]+5,m[1]-13],[m[0]-5,m[1]-13],[m[0]-2,m[1]-7]],'#9c968a');h.ell(m[0],m[1]-13,5,2,'#b8b2a4')},
 /* Lehmgrube: Ziegelei, abgestufte Grube, Trockendach, Stapel Dachziegel */
 clay(b,o,h){const {x,y}=b,{P,line}=h;
  const c=P(x+.36,y+.58);h.ell(c[0],c[1],21,10,'#8a5a34');h.ell(c[0],c[1]+1,16,7.4,'#6a4020');h.ell(c[0],c[1]+2,10,4.4,'#4a2a14');
  line(P(x+.12,y+.5),P(x+.3,y+.66,-3),'#a07a4a',2.4);
  for(const [a,d] of [[.5,.1],[.94,.1],[.5,.4],[.94,.4]])line(P(x+a,y+d,0),P(x+a,y+d,13),HOLZ,2);
  for(let i=0;i<3;i++)h.prism(x+.56,y+.16+i*.02,x+.88,y+.34,i*3.4,2.2,TILE);
  dach(h,x+.48,y+.08,x+.96,y+.42,13,7,true,'#b98a55');
  for(let i=0;i<4;i++)h.prism(x+.72,y+.6,x+.94,y+.78,i*2.8,2.2,i%2?TILE:'#d07a52');for(let i=0;i<2;i++)h.prism(x+.68,y+.82,x+.86,y+.95,i*2.8,2.2,TILE)},
 /* Töpferei: Werkstatt, zwei Brennöfen, rotes Tafelgeschirr */
 potter(b,o,h){const {x,y}=b,{P}=h;
  haus(h,x+.08,y+.1,x+.6,y+.52,12,8,true);tuer(h,x+.16,x+.3,y+.52,9);h.faceY(x+.38,x+.52,y+.52,6,10,DUNKEL);
  ofen(h,x+.82,y+.3,8,13,o.time+2,b.wk);ofen(h,x+.78,y+.68,10,16,o.time,b.wk);
  h.prism(x+.1,y+.66,x+.44,y+.76,0,5,HOLZ,'#b98a55');for(const f of [.16,.27,.38]){const p=P(x+f,y+.71,5);h.poly([[p[0]-3,p[1]-3],[p[0]+3,p[1]-3],[p[0]+1.4,p[1]],[p[0]-1.4,p[1]]],'#b5321e');h.ell(p[0],p[1]-3,3,1.1,'#d85a3a')}
  h.amphora(x+.3,y+.9,0);h.amphora(x+.45,y+.93,0,'#d88a56')},
 /* Steinbruch: Fels in Stufen abgebaut, Kran mit Zange, behauene Quader */
 quarry(b,o,h){const {x,y}=b,{P,line}=h;
  h.prism(x+.06,y+.06,x+.8,y+.3,0,20,'#b0a58e');h.prism(x+.06,y+.3,x+.56,y+.46,0,12,'#bbb098');h.prism(x+.06,y+.46,x+.36,y+.6,0,5,'#c4b9a0');
  for(const f of [.2,.42,.62])line(P(x+f,y+.3,12),P(x+f,y+.3,20),'#8a8068',1);
  line(P(x+.5,y+.6,0),P(x+.62,y+.62,27),HOLZ,2.4);line(P(x+.76,y+.5,0),P(x+.62,y+.62,27),HOLZ,2);line(P(x+.62,y+.62,27),P(x+.72,y+.84,24),HOLZ,2);
  const z=b.wk?13+Math.sin(o.time)*2:7;line(P(x+.72,y+.84,24),P(x+.72,y+.84,z+5),'#ddd',1);kiste(h,x+.65,y+.77,.14,5,'#e0d6be',z);
  kiste(h,x+.16,y+.72,.2,6,'#d6cab0');kiste(h,x+.38,y+.76,.17,6,'#cfc3a8');kiste(h,x+.22,y+.75,.17,5,'#e0d6be',6)},
 /* Eselstall und Wagnerei */
 stall(b,o,h){BAU.stall(h,b,o,()=>{const {x,y}=b;haus(h,x+.08,y+.06,x+.92,y+.44,11,8,true);for(const f of [.18,.42,.66]){tuer(h,x+f,x+f+.16,y+.44,8)}})},
 wagner(b,o,h){BAU.wagner(h,b,o,()=>{const {x,y}=b;haus(h,x+.1,y+.1,x+.88,y+.68,13,10,false);h.faceY(x+.22,x+.62,y+.68,0,10,DUNKEL);h.faceY(x+.22,x+.62,y+.68,10,11.5,HOLZ)})},
 /* Jägerhütte: Steinhaus mit Ziegeldach; Felle, Trophäen und Wölfe bleiben */
 jaeger(b,o,h){DRAW_WASSER.jaeger(b,o,h,()=>{const {x,y}=b;haus(h,x+.16,y+.24,x+.74,y+.8,10,8,false,TUFF,'#8a7c62');tuer(h,x+.4,x+.55,y+.8,8)})},
 /* Schneiderei: Weberei mit Purpurtuch an der Leine; Webrahmen bleibt */
 schneider(b,o,h){DRAW_WASSER.schneider(b,o,h,()=>{const {x,y}=b;haus(h,x+.12,y+.14,x+.78,y+.64,13,9,true);tuer(h,x+.2,x+.34,y+.64,10);
  h.faceY(x+.44,x+.7,y+.64,6,11,DUNKEL);h.faceY(x+.46,x+.54,y+.66,3,11,'#7a2a6a');h.faceY(x+.58,x+.66,y+.66,4,11,'#2f6fb0')})},
 /* Pferdestall: verputzt mit Ziegeldach, Pferde wie gewohnt */
 pferdestall(b,o,h){drawStall(h.g,b,o.time,{...h,TIMBER:ROT,WALL:PUTZ,THATCH:TILE,gable:(x0,y0,x1,y1,z,rh)=>dach(h,x0,y0,x1,y1,z,rh,true)})}
};
