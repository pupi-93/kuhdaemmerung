/* Ewig Kölle – Client: Weltkarte des Rheinlands. Knopf 🧭 in der Stadt, 🏛️ zurück. Gezeichnet wird nur, wenn sich etwas ändert.
   Orte und Laufzeiten: sim/welt-data.js, Landschaft: draw/rheinland.js, Entscheidungen: docs/WELTKARTE.md */
import {$,C,ssn} from './common.js';
import {HEIM,LK,ORTE,STAMM,WELT,weit,yearOf,yearStr} from '../sim.js';
import {GRASSC,TREE,ortsbild} from '../render.js';
import {RAND_S,malGitter,malLand,malNamen,nachBild,nachFeld} from '../draw/rheinland.js';
import {snd} from '../sfx.js';
import {cmd} from './net.js';
import {pickRole} from './roles.js';
import {aktionen,gelesen,heerIds,heerPlus,leer,liste,listeKey,malZuege,marke,reiseKey,uhren,zugAt} from './reise.js';
const LISTE='liste'; /* C.wSel: Ort oder die Liste mit Zügen und Berichten */
C.wOpen=false;C.wSel=null;C.wNeu=true;C.wKey='';
/* Ausschnitt: x|y = Feld in der Bildmitte, k = Pixel je Feld */
const V={x:ORTE[HEIM].x,y:ORTE[HEIM].y,k:0,w:0,h:0,oben:0};
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),KMAX=48;
const el=$('welt');
el.innerHTML=`<canvas id="wc"></canvas><div class="w-titel">🧭 Rheinland</div><button id="wListe" title="Züge und Berichte">📜</button><button id="wStadt" title="Zurück in die Stadt">🏛️</button><button id="wMitte" title="Auf Köln schauen">🎯</button><div class="w-info"></div>`;
const wc=$('wc'),g=wc.getContext('2d'),blatt=el.querySelector('.w-info');

/* ---------- Auf und zu ---------- */
export function openWelt(sel=null){
 if(!C.S||C.wOpen)return;
 C.wOpen=true;C.sel=null;C.spot=null;C.mode=null;C.paint=null;C.gh=null;C.menu=null;C.plan=null;C.menuOpen=C.cityOpen=false;C.lastUI='';
 document.body.classList.add('welt');el.style.display='block';masse();waehle(sel);marke();
}
export function closeWelt(){if(!C.wOpen)return;C.wOpen=false;C.wSel=null;document.body.classList.remove('welt');el.style.display='none';C.lastUI=''}
export function waehle(k){
 C.wSel=k===LISTE||Object.hasOwn(ORTE,k||'')?k:null;C.wKey='';info();grenzen();
 /* der Ort soll über dem Info-Blatt sichtbar sein */
 if(ORTE[C.wSel]){const p=ORTE[C.wSel],[x,y]=nachBild(V,p.x,p.y),u=V.h-62-blatt.offsetHeight-55; /* 62: Abstand des Blatts vom unteren Rand */
  if(x<50)V.x-=(50-x)/V.k;if(x>V.w-50)V.x+=(x-V.w+50)/V.k;if(y>u)V.y+=(y-u)/V.k;if(y<V.oben+70)V.y-=(V.oben+70-y)/V.k;grenzen()}
}

/* Feld → Punkt auf dem Bildschirm (Tests) */
export const platz=(x,y)=>{const r=wc.getBoundingClientRect(),[a,b]=nachBild(V,x,y);return[a+r.left,b+r.top]};

/* ---------- Info-Blatt ---------- */
const ART={stadt:'eure Stadt',dorf:'neutraler Ort',lager:'Germanenlager'};
function info(){
 const k=C.wSel,p=ORTE[k];blatt.style.display=k?'block':'none';if(!k)return;
 const S=C.S,own=[...S.regs.values()].filter(r=>r.side===0);
 const key=k===LISTE?listeKey():k===HEIM?[S.pop,own.length,S.evs.raid,yearOf(S.ts)].join():reiseKey(k);
 if('|'+k+key===C.wKey){uhren(blatt);return}
 C.wKey='|'+k+key;
 const kopf=(h,klein='')=>`<button class="w-x" title="Schließen">✕</button><h2>${h}</h2>${klein}`;
 if(k===LISTE){blatt.innerHTML=kopf('Züge und Berichte')+liste();gelesen()}
 else{
  const oben=kopf(`${p.n}${p.rom?` <i>${p.rom}</i>`:''}`,`<small class="w-art ${p.art}">${ART[p.art]} · ${p.x}|${p.y}${k===HEIM?'':` · ${Math.round(weit(HEIM,k))} Felder von Köln`}</small>`);
  blatt.innerHTML=k===HEIM?`${oben}<p>${S.pop} Einwohner · ${own.length} ${own.length===1?'Regiment':'Regimenter'} · ${yearStr(yearOf(S.ts))}</p>${S.evs.raid?'<p class="w-rot">⚔️ Germanen sind in der Stadt!</p>':''}<button class="w-go">🏛️ In die Stadt</button>`
  :`${oben}${p.d||!(C.W&&C.W.wissen[k])?`<p>${p.d||STAMM[p.stamm]}</p>`:''}${aktionen(k)}`;
 }
 uhren(blatt);
}
blatt.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;snd.play('tap');
 if(b.className==='w-go'){closeWelt();return}if(b.className==='w-x'){waehle(null);return}
 const [a,v]=b.dataset.a.split(':'),o=C.wSel;
 if(a==='n')C.wN+=+v;if(a==='rolle')pickRole(v);
 if(a==='f'||a==='r')heerPlus(a,+v);if(a==='angriff'||a==='pluendern'){cmd({c:a,o,r:heerIds()});C.wF=null;C.wR=0}
 if(a==='tausch')cmd({c:'handel',o,i:+v,n:C.wN});if(a==='spaeh')cmd({c:'spaeh',o});if(a==='kehr')cmd({c:'umkehr',z:+v})};

/* ---------- Zeichnen ---------- */
const kmin=()=>Math.max(V.w,V.h)/WELT;
function grenzen(){V.k=klemm(V.k,kmin(),KMAX);const a=V.w/2/V.k,b=V.h/2/V.k;V.x=klemm(V.x,a,WELT-a);V.y=klemm(V.y,b,WELT-b+(ORTE[C.wSel]?Math.min(RAND_S,(blatt.offsetHeight+60)/V.k):0)); /* mit Blatt darf der Süden höher rutschen */ C.wNeu=true}
function masse(){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(3,devicePixelRatio||1);if(!w||!h)return;
 if(V.w!==w||V.h!==h||V.d!==d){V.w=w;V.h=h;V.d=d;wc.width=Math.round(w*d);wc.height=Math.round(h*d);V.oben=el.querySelector('.w-titel').offsetTop+34}
 if(!V.k)V.k=Math.min(w/34,h/52);grenzen();
}
new ResizeObserver(()=>C.wOpen&&masse()).observe(el);
/* Ortsbilder aus echten Spielgebäuden: [Gebäude, Hausstufe, dx, dy] auf n×n Feldern */
const BILD={
 stadt:[4,[['lager',0,0,0],['hut',1,2.2,.2],['hut',2,3,1],['market',0,1.9,1.6],['hut',1,.3,2.3],['hut',2,1.1,3],['watch',0,3.1,2.6]],[['praet',0,0,0],['hut',4,3,.2],['hut',3,3,1.3],['kapitol',0,2,2],['hut',4,.2,3],['hut',3,1.1,3.1]]],
 dorf:[2.6,[['hut',1,.2,.2],['hut',0,1.5,.1],['hut',1,1.4,1.3],['well',0,.3,1.4]],[['hut',3,.2,.2],['hut',2,1.5,.1],['hut',3,1.4,1.3],['well',0,.3,1.4]]],
 lager:[2.8,[['hut',0,.9,0],['hut',0,.05,.9],['watch',0,1.8,.4],['hut',0,1.3,1.5]]]};
function ort(k,p,era,puls){
 let [x,y]=nachBild(V,p.x,p.y);if(x<-80||y<-80||x>V.w+80||y>V.h+80)return;
 const f=klemm(V.k/12,.62,2.3),[n,...L]=BILD[p.art],b=ortsbild(p.art,L[era&&L[1]?1:0],n,p.art==='lager'?0:era),w=f*{stadt:74,dorf:48,lager:50}[p.art],h=w*b.height/b.width,r=w*.5;
 if(p.art==='stadt')x-=r*.35; /* linkes Ufer: nicht in den Rhein bauen */
 if(k===C.wSel){g.strokeStyle='#ffe066';g.lineWidth=3;g.fillStyle='#ffe06640';g.beginPath();g.ellipse(x,y,r*1.12,r*.62,0,0,7);g.fill();g.stroke()}
 g.fillStyle=p.art==='lager'?'#7a5a34':p.art==='stadt'?'#c9ad74':'#b99a62';g.globalAlpha=.85;g.beginPath();g.ellipse(x,y,r*.98,r*.52,0,0,7);g.fill();g.globalAlpha=1;
 if(p.art==='lager'){ /* Palisade und rotes Banner */
  const pf=i=>{const a=i/22*Math.PI*2,px=x+Math.cos(a)*r*.98,py=y+Math.sin(a)*r*.52;g.fillStyle=i%2?'#8a5a2c':'#6e4520';g.fillRect(px-r*.06,py-r*.26,r*.12,r*.28)};
  for(let i=11;i<=22;i++)pf(i);g.drawImage(b,x-w/2,y-h*.62,w,h);for(let i=0;i<=11;i++)if(i<5||i>6)pf(i);
  if(leer(k)){ /* zerstört: Rauch statt Banner */
   for(let i=0;i<4;i++){g.fillStyle=`rgba(60,55,50,${.55-i*.12})`;g.beginPath();g.arc(x+Math.sin(i*1.7)*r*.16,y-r*(.35+i*.32),r*(.2+i*.07),0,7);g.fill()}
   return[x,y,r,f,k,p]}
  g.fillStyle='#4a2a12';g.fillRect(x+r*.62,y-r*1.15,r*.07,r*1.1);g.fillStyle='#c0392b';g.beginPath();g.moveTo(x+r*.68,y-r*1.15);g.lineTo(x+r*1.2,y-r*.98);g.lineTo(x+r*.68,y-r*.78);g.fill();
 }else g.drawImage(b,x-w/2,y-h*.62,w,h);
 if(puls){g.strokeStyle='#ff4a30';g.lineWidth=3;g.globalAlpha=1-puls;g.beginPath();g.ellipse(x,y,r*(1+puls*.7),r*(.6+puls*.4),0,0,7);g.stroke();g.globalAlpha=1;g.font=`${Math.round(18*f)}px system-ui`;g.textAlign='center';g.fillText('⚔️',x,y-h*.5)}
 return[x,y,r,f,k,p];
}
function schild([x,y,r,f,k,p]){
 const t=p.kurz||p.n,px=Math.round(klemm(11*f,10,15))+(p.art==='stadt'?2:0);g.font=`700 ${px}px system-ui`;g.textAlign='center';
 const w=g.measureText(t).width+10,Y=y+r*.62+px*.8;g.fillStyle=p.art==='lager'?'#7a2018e6':p.art==='stadt'?'#b9782aee':'#14201ad0';g.beginPath();g.roundRect(x-w/2,Y-px*.95,w,px*1.4,px*.5);g.fill();g.fillStyle='#fff';g.fillText(t,x,Y+px*.12);
}
/* Landschaft als vorgezeichnetes Bild, etwas größer als der Ausschnitt: Verschieben kopiert nur, neu gezeichnet wird erst am Rand.
   Beim Zoomen wird es kurz gestreckt und nach 150 ms Ruhe scharf nachgezeichnet. */
const B={c:document.createElement('canvas'),x:0,y:0,w:0,h:0,k:0,art:'',d:1},RAND=1.5;
function boden(pal,era,art){
 const f=V.k/B.k,passt=B.art===art&&Math.abs(V.x-B.x)*V.k+V.w/2<=B.w*f/2+1&&Math.abs(V.y-B.y)*V.k+V.h/2<=B.h*f/2+1;
 if(!passt||f!==1&&performance.now()-zT>150){
  const d=B.d=Math.min(2,V.d);Object.assign(B,{x:V.x,y:V.y,k:V.k,art,w:Math.ceil(V.w*RAND),h:Math.ceil(V.h*RAND)});
  const w=Math.round(B.w*d),h=Math.round(B.h*d);if(B.c.width!==w||B.c.height!==h){B.c.width=w;B.c.height=h}
  const q=B.c.getContext('2d');q.setTransform(d,0,0,d,0,0);malLand(q,B,{pal,era});malNamen(q,B);
 }else if(f!==1)C.wNeu=true; /* gestreckt: gleich noch einmal in scharf */
 const s=V.k/B.k,[x,y]=nachBild(V,B.x,B.y);g.drawImage(B.c,x-B.w*s/2,y-B.h*s/2,B.w*s,B.h*s);
}
export function weltBild(){
 const S=C.S;if(!S)return;
 const s=ssn(),era=S.era?1:0,raid=!!S.evs.raid,zeit=[s,era,raid,LK.map(leer)].join();
 if(zeit!==C.wZeit){C.wZeit=zeit;C.wNeu=true}
 info();
 if(!C.wNeu&&!((raid||C.W&&C.W.zuege.length)&&performance.now()-C.wT>(raid?60:120))||!V.k)return;C.wNeu=false;C.wT=performance.now();
 g.setTransform(V.d,0,0,V.d,0,0);
 boden({gras:GRASSC[s],laub:TREE[s][0],nadel:TREE[s][1],schnee:s===3},era,s+'|'+era);
 if(ORTE[C.wSel]&&C.wSel!==HEIM){const a=nachBild(V,ORTE[HEIM].x,ORTE[HEIM].y),b=nachBild(V,ORTE[C.wSel].x,ORTE[C.wSel].y);g.setLineDash([7,6]);
  for(const [c,w] of [['#3a1a00a0',5],['#ffe066',2.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}g.setLineDash([])}
 const o=Object.entries(ORTE).sort((a,b)=>a[1].y-b[1].y).map(([k,p])=>ort(k,p,era,raid&&k===HEIM?.01+performance.now()/900%1*.98:0)).filter(Boolean);
 o.forEach(schild);malZuege(g,V);malGitter(g,V);
}

/* ---------- Bedienung: ziehen, zwei Finger, Mausrad, antippen ---------- */
const F=new Map();let weg=0,spanne=0,zT=0;
const zoom=(px,py,f)=>{zT=performance.now();const [x,y]=nachFeld(V,px,py);V.k=klemm(V.k*f,kmin(),KMAX);V.x=x-(px-V.w/2)/V.k;V.y=y-(py-V.h/2)/V.k;grenzen()};
wc.addEventListener('pointerdown',e=>{wc.setPointerCapture(e.pointerId);F.set(e.pointerId,[e.offsetX,e.offsetY]);if(F.size===1)weg=0;else weg=99;spanne=0});
wc.addEventListener('pointermove',e=>{
 const p=F.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];F.set(e.pointerId,[e.offsetX,e.offsetY]);
 weg+=Math.abs(dx)+Math.abs(dy);if(weg<=8)return;
 V.x-=dx/V.k/F.size;V.y-=dy/V.k/F.size;
 if(F.size===2){const [a,b]=[...F.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(spanne&&d)zoom((a[0]+b[0])/2,(a[1]+b[1])/2,d/spanne);spanne=d}
 grenzen();
});
const hoch=e=>{F.delete(e.pointerId);spanne=0};wc.addEventListener('pointerup',hoch);wc.addEventListener('pointercancel',hoch);
wc.addEventListener('wheel',e=>{e.preventDefault();zoom(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.deltaMode===1?33:1)*.0015))},{passive:false});
/* erst beim Klick: sonst träfe Androids nachgereichter Klick das gerade geöffnete Blatt */
wc.addEventListener('click',e=>{
 if(weg>8)return;if(zugAt(V,e.offsetX,e.offsetY)){snd.play('tap');waehle(LISTE);return}
 let b=null,bd=Math.max(30,V.k*2);
 for(const [k,p] of Object.entries(ORTE)){const [x,y]=nachBild(V,p.x,p.y),d=Math.hypot(e.offsetX-x,e.offsetY-y+4);if(d<bd){bd=d;b=k}}
 if(b)snd.play('tap');waehle(b);
});
$('wListe').onclick=()=>{snd.play('tap');waehle(C.wSel===LISTE?null:LISTE)};
$('weltBtn').onclick=()=>{snd.play('tap');openWelt()};
$('wStadt').onclick=()=>{snd.play('back');closeWelt()};
$('wMitte').onclick=()=>{V.x=ORTE[HEIM].x;V.y=ORTE[HEIM].y;V.k=0;masse()};
