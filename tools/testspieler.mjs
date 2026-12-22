/* Testspieler für die Schicht im Brauhaus: spielen über die echte Spiellogik (laufen, ✋, 🔨) mit menschlichen Grenzen.
   node tools/testspieler.mjs [Schichten je Fall, Vorgabe 12]  → Sterne je Spielertyp, Spielerzahl und Brauhaus.
   Zapfzeiten sind an der echten Zapf-Nahansicht gemessen (streuende Haltezeiten), Reaktion und Umwege sind Annahmen. */
import {TS,MW,MH,neueSchicht,schritt,zapfApi,grenzen,sterne,frei,TISCHE,ORT} from '../public/schaenke/kneipe.js';
export const TYP={
 Anfänger:{re:.95,tempo:.72,glas:3,q:.66,weg:.2,irrt:.12},
 Gelegentlich:{re:.5,tempo:.86,glas:2.4,q:.6,weg:.1,irrt:.05},
 Geübt:{re:.25,tempo:.96,glas:1.1,q:.6,weg:.1,irrt:.02}};
const dt=1/20,DOPPELT=.15,ZOEGERN=.12; /* im Team: Anteil doppelt gemachter Arbeit, Sekunden Absprache je Mitspieler */
function weg(p,tx,ty){ /* Breitensuche zum begehbaren Nachbarn der Station */
 const a=[Math.floor(p.x/TS),Math.floor(p.y/TS)],k=(x,y)=>y*MW+x,prev=new Map([[k(...a),null]]),q=[a];
 while(q.length){const c=q.shift();if(Math.abs(c[0]-tx)+Math.abs(c[1]-ty)===1){const o=[];let n=c;while(n){o.unshift(n);n=prev.get(k(...n))}return o}
  for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+x,c[1]+y];if(n[0]<0||n[1]<0||n[0]>=MW||n[1]>=MH||prev.has(k(...n))||!frei(...n))continue;prev.set(k(...n),c);q.push(n)}}
 return[a]}
const Z={find:f=>ORT.Z.map(o=>o.join()).find(f),filter:f=>ORT.Z.map(o=>o.join()).filter(f)},xy=s=>s.split(',').map(Number);
/* nächstes Feld einer Station von p aus (nach Laufweg) */
const nah=(p,c)=>[...ORT[c]].sort((a,b)=>weg(p,...a).length-weg(p,...b).length)[0];
export function schicht(n,nr,typen){
 const S=neueSchicht({beer:20,bread:40,fish:40},n,nr),M={idle:0,stau:0,wart:0,wn:0},plan=S.pl.map(()=>null),amt=S.pl.map(()=>'');
 const belegt=(i,a)=>(a[0]==='z'||Math.random()>DOPPELT)&&amt.some((x,j)=>j!==i&&x===a);
 function*pause(s){for(let t=s;t>0;t-=dt)yield{}}
 function*hin(i,T,x,y){const p=S.pl[i];if(Math.random()<T.irrt)yield*pause(1.2);
  for(const c of weg(p,x,y))for(let g=0;g<60;g++){const dx=(c[0]+.5)*TS-p.x,dy=(c[1]+.5)*TS-p.y;if(Math.hypot(dx,dy)<3)break;const l=Math.max(Math.hypot(dx,dy),1);yield{mx:dx/l*T.tempo,my:dy/l*T.tempo}}
  p.dx=Math.sign(x-Math.floor(p.x/TS));p.dy=p.dx?0:Math.sign(y-Math.floor(p.y/TS));yield{}}
 function*nimm(i,T,x,y){yield*hin(i,T,x,y);yield{grab:true};yield*pause(.12)}
 function*spuelen(i,T){const p=S.pl[i],o=nah(p,'S');yield*hin(i,T,...o);if(p.item?.k==='dreck'||p.item?.d)yield{grab:true};for(let k=0;k<400&&S.spuele>0&&!(S.R>=8&&wartet('koelsch').length>4);k++)yield{use:true}}
 const wartet=w=>S.gaeste.filter(g=>g.ph==='wartet'&&(w==='koelsch')===(g.want==='koelsch'));
 function*zapfen(i,T,z){const p=S.pl[i],s=S.st[z],[x,y]=xy(z);yield*hin(i,T,x,y);yield{useP:true};if(!p.zapf)return;const a=zapfApi(S,i),kz=a.kranz().slice();
  const ziel=()=>Math.min(11,Math.max(4,wartet('koelsch').length+2));yield*pause(.5);
  while(kz.length<ziel()&&a.rest()>1&&a.glas()){yield*pause(T.glas*(.8+Math.random()*.4)*(1-T.weg));a.fluss(1);if(Math.random()<T.weg)a.dreckig();else kz.push({q:Math.max(0,Math.min(1,T.q+(Math.random()-.5)*.5)),L:.8,F:.15})}
  a.zu(kz,0,0);yield*pause(.2)}
 function*runde(i,T){const p=S.pl[i];for(let k=0;k<9&&p.item?.k==='kranz';k++){
   const f=11-p.item.g.length-(p.item.d||0),opt=TISCHE.map((t,ti)=>{const w=wartet('koelsch').filter(g=>g.ti===ti);return{ti,t,w:p.item.g.length?w.length:0,not:Math.min(1,...w.map(g=>g.pat/g.max)),d:f?S.tische[ti].dreck:0}}).filter(o=>o.w||o.d>=(o.w?1:2));
   if(!opt.length)break;const dist=o=>Math.hypot(p.x/TS-o.t.x-1,p.y/TS-o.t.y);opt.sort((a,b)=>(b.w*3+(1-b.not)*6+b.d*.4-dist(b)*.4)-(a.w*3+(1-a.not)*6+a.d*.4-dist(a)*.4));yield*nimm(i,T,opt[0].t.x+(p.x/TS>opt[0].t.x+1?1:0),opt[0].t.y);yield*pause(T.re*.4)}
  if(p.item?.d){yield*spuelen(i,T)}
  if(p.item?.k==='kranz'&&!p.item.d){const z=Z.find(z=>S.st[z].c==='Z'&&!S.st[z].kranz);if(z)yield*nimm(i,T,...xy(z));else{const t=ORT.T.map(o=>o.join()).find(q=>!S.st[q].item);if(t)yield*nimm(i,T,...xy(t))}}}
 function*fass(i,T,z){const s=S.st[z],c=xy(z),p=S.pl[i];if(s.fass){yield*nimm(i,T,...c);if(p.item?.k!=='fass')return;yield*nimm(i,T,...ORT.K[0])}yield*nimm(i,T,...ORT.K[0]);yield*nimm(i,T,...c);for(let k=0;k<5&&s.fass&&!s.fass.an;k++){yield{useP:true};yield*pause(.18+T.re*.1)}}
 function*bring(i,T,w){const g=wartet(w).filter(g=>g.want===w).sort((a,b)=>a.pat-b.pat)[0];if(!g){yield*nimm(i,T,...ORT.X[0]);return}const t=TISCHE[g.ti];yield*nimm(i,T,t.x,t.y);if(S.pl[i].item)yield*nimm(i,T,...ORT.X[0])}
 function*hahn(i,T){const h=ORT.H[0],b=S.st[h.join()];yield*nimm(i,T,...ORT.C[0]);yield*nimm(i,T,...h);for(let k=0;k<30&&b.item&&!b.item.cut;k++)yield{use:true};yield*nimm(i,T,...ORT.L[0]);yield*nimm(i,T,...ORT.B[0]);yield*nimm(i,T,...h);yield*bring(i,T,'hahn')}
 function*fisch(i,T){const o=ORT.F[0],f=S.st[o.join()];yield*nimm(i,T,...ORT.W[0]);yield*nimm(i,T,...o);yield*nimm(i,T,...ORT.L[0]);yield*hin(i,T,...o);for(let k=0;k<200&&f.brat&&f.brat.t<5;k++)yield{};if(f.brat&&f.brat.t>=12){yield*nimm(i,T,...ORT.X[0]);yield*nimm(i,T,...o);yield*nimm(i,T,...ORT.X[0]);return}yield{grab:true};yield*bring(i,T,'fisch')}
 function wahl(i,T){const p=S.pl[i],zs=Z.filter(z=>S.st[z].c==='Z'),kw=wartet('koelsch').length,es=wartet('essen'),frisch=(a,g)=>{amt[i]=a;return g};
  if(p.item){if(p.item.k==='kranz')return frisch('runde'+i,runde(i,T));if(p.item.k==='dreck')return frisch('spuel',spuelen(i,T));return frisch('weg',nimm(i,T,...(p.item.k==='fass'?ORT.K[0]:ORT.X[0])))}
  for(const z of zs){const s=S.st[z];if(s.wer==null&&(!s.fass||s.fass.rest<1.2||!s.fass.an)&&!belegt(i,'z'+z)&&S.vorrat.beer>0){if(s.fass&&s.fass.rest>=.5)s.fass.rest=0;return frisch('z'+z,fass(i,T,z))}}
  const L=[];
  for(const w of['hahn','fisch']){const g=es.filter(g=>g.want===w);if(g.length&&!belegt(i,w))L.push([6-4*Math.min(...g.map(g=>g.pat/g.max))+(belegt(i,'hahn')||belegt(i,'fisch')?-1:0),w,()=>w==='hahn'?hahn(i,T):fisch(i,T)])}
  for(const z of zs){const s=S.st[z];if(s.wer!=null||belegt(i,'z'+z)||!s.kranz)continue;const v=s.kranz.length;
   if(v&&(v>=Math.min(kw,6)||S.R<1)&&kw)L.push([5+kw*.3,'z'+z,function*(){yield*nimm(i,T,...xy(z));amt[i]='runde'+i;yield*runde(i,T)}]);
   else if(v<10&&S.R>0&&s.fass&&s.fass.an)L.push([kw?4.5+kw*.3:v<5?2:.5,'z'+z,()=>zapfen(i,T,z)])}
  /* zweiter Kranz: leer an die Zapfstelle, wenn dort keiner steht */
  for(const z of zs)if(!S.st[z].kranz&&S.st[z].wer==null&&!belegt(i,'z'+z)){const t=ORT.T.map(o=>o.join()).find(q=>S.st[q].item?.k==='kranz'&&!S.st[q].item.d);if(t)L.push([4+kw*.3,'z'+z,function*(){yield*nimm(i,T,...xy(t));yield*nimm(i,T,...xy(z))}])}
  const dr=S.tische.reduce((a,t)=>a+t.dreck,0);
  if(S.spuele&&!belegt(i,'spuel'))L.push([S.R<4?6:1+S.spuele*.12,'spuel',()=>spuelen(i,T)]);
  if(dr&&!belegt(i,'raeum'))L.push([S.R+S.spuele<4?5.5:.8+dr*.15,'raeum',function*(){for(let k=0;k<5;k++){const o=S.tische.map((t,ti)=>[t.dreck,ti]).filter(o=>o[0]).sort((a,b)=>b[0]-a[0])[0];if(!o)break;yield*nimm(i,T,TISCHE[o[1]].x,TISCHE[o[1]].y)}yield*spuelen(i,T)}]);
  L.sort((a,b)=>b[0]-a[0]);if(!L.length||L[0][0]<=.5){amt[i]='';return null}return frisch(L[0][1],L[0][2]())}
 while(!S.ende){
  const inp=S.pl.map((p,i)=>{const T=typen[i%typen.length];if(!plan[i]){const w=wahl(i,T);if(!w){M.idle+=dt/n;return{}}plan[i]=(function*(){yield*pause(T.re*(.6+Math.random()*.8)+ZOEGERN*(n-1));yield*w})()}
   const r=plan[i].next();if(r.done){plan[i]=null;amt[i]='';return{}}return r.value});
  const vor=new Map(S.gaeste.map(g=>[g.id,g.ph==='wartet'?g.max-g.pat:null]));schritt(S,dt,inp);S.fx.length=0;
  for(const g of S.gaeste)if(vor.get(g.id)!=null&&g.ph!=='wartet'){M.wart+=vor.get(g.id);M.wn++}
  if(S.gaeste.filter(g=>g.ph==='wartet').length>=4*n)M.stau+=dt}
 return{pkt:S.pkt,st:sterne(S),koelsch:S.koelsch,essen:S.essen,sauer:S.sauer,gaeste:S.gid,idle:M.idle/180,wart:M.wart/Math.max(1,M.wn),stau:M.stau/180}}
export function reihe(n,nr,typ,N){const r=[...Array(N)].map(()=>schicht(n,nr,[TYP[typ]])),m=k=>r.reduce((a,x)=>a+x[k],0)/N;const q=r.map(x=>x.pkt).sort((a,b)=>a-b);return{pkt:m('pkt'),p20:q[N*.2|0],p80:q[N*.8|0],st:m('st'),koelsch:m('koelsch'),essen:m('essen'),sauer:m('sauer'),gaeste:m('gaeste'),idle:m('idle'),wart:m('wart')}}
if(import.meta.url===`file://${process.argv[1]}`){const N=+process.argv[2]||12;
 console.log('Typ           Sp Haus | Punkte (20–80 %)  ⭐ je 1/2/3        | ⭐Ø | Kölsch Essen sauer Gäste | nichts zu tun | Wartezeit');
 for(const t in TYP)for(const n of[1,2,3,4])for(const nr of[1,2,3,4,5,6]){const r=reihe(n,nr,t,N);
  console.log(`${t.padEnd(13)} ${n}  ${nr}    | ${String(r.pkt|0).padStart(4)} (${r.p20}–${r.p80})`.padEnd(44),grenzen(n,nr).join('/').padEnd(14),`| ${r.st.toFixed(1)} | ${r.koelsch|0} ${r.essen|0} ${r.sauer.toFixed(1)} ${r.gaeste|0} | ${(r.idle*100)|0} % | ${r.wart.toFixed(0)} s`)}}
