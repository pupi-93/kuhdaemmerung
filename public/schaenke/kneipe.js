/* Ewig Kölle – Schänke: Spiellogik einer Schicht (ohne DOM). Läuft im Browser: solo, online auf dem Handy des Köbes (netz.js).
   Zustand S ist reines JSON. schritt(S,dt,eingaben) – eingaben je Spieler {mx,my,grab,use,useP}; Mitspieler schicken statt mx/my ihren Platz pos. Ereignisse für die Oberfläche in S.fx. */
import {plan} from './grundrisse.js';
import {spruch} from './sprueche.js';
export const TS=16,MW=20,MH=15,DAUER=180,FASS=60,STERNE=[90,200,330];
/* Schwierigkeit nach Spielerzahl: allein ruhig, zu viert voll. gast = Andrang, max = Gäste zugleich, pat = Geduld, st = Sterne-Grenzen */
export const STUFE=[null,{gast:.75,max:.75,pat:1.25,st:1,gr:0,essen:.16},{gast:1.6,max:1.3,pat:1,st:1.8,gr:0,essen:.28},{gast:2.4,max:1.6,pat:.9,st:3.3,gr:1,essen:.3},{gast:3.1,max:1.8,pat:.82,st:4.5,gr:1,essen:.32}];
/* dazu das Brauhaus (nr ab 1, jedes schwerer als das davor, ab dem 6. gleich): mehr Andrang, weniger Geduld, mehr Essen, höhere Grenzen */
export const stufe=(n,nr=1)=>{const a=STUFE[n],k=Math.max(0,Math.min(5,(nr|0)-1));return{gast:a.gast*(1+.16*k),max:a.max*(1+.1*k),pat:a.pat*.95**k,st:a.st*(1+[0,.13,.08,.06,.04][n]*k),gr:a.gr+(k>1?1:0),essen:a.essen+.03*k}};
export const grenzen=(n,nr=1)=>STERNE.map(s=>Math.round(s*stufe(n,nr).st*(plan(nr).st||1)/10)*10);
export const NAME={K:'Keller (Fässer)',S:'Spüle',T:'Ablage',R:'Gläserregal',Z:'Zapfstelle',B:'Röggelchen',C:'Käse',H:'Schneidbrett',F:'Pfanne',L:'Teller',W:'Fischkiste',X:'Abfall',t:'Tisch'};
export const DISH={hahn:{n:'Halve Hahn',need:['roegg','kaese']},fisch:{n:'Bratfisch',need:['fisch']}};
const key=(x,y)=>x+','+y;
/* aktueller Raum: Grundriss des Brauhauses; Sonderzeichen werden zu ihrer Station (Y = zweite Zapfstelle erst ab 3 Spielern) */
let M=[],ROH=[];
export let TISCHE=[],BODEN=[];
export const ORT={}; /* Station → Felder [[x,y],…], dazu ORT.k / ORT.q (Kränze) und ORT.Y */
const at=(x,y)=>M[y]?.[x]||'#';
export const roh=(x,y)=>ROH[y]?.[x]||'#';
export const frei=(x,y)=>'.hD'.includes(at(x,y));
export function richte(n,nr=1){
 const g=plan(nr);ROH=g.k;BODEN=g.boden;M=ROH.map(z=>[...z].map(c=>c==='Y'?(n>2?'Z':'T'):c==='k'||c==='q'?'T':c===','?'.':c==='s'?'#':c));
 for(const k in ORT)delete ORT[k];TISCHE=[];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=at(x,y),o=roh(x,y);for(const k of new Set([c,o]))if(!'#.,ht'.includes(k))(ORT[k]||=[]).push([x,y]);
  /* Tische: 2 Felder t, Plätze h darüber und darunter */
  if(c==='t'&&at(x-1,y)!=='t')TISCHE.push({x,y,w:2,seats:[[x,y-1],[x+1,y-1],[x,y+1],[x+1,y+1]]})}
 ORT.Z.sort((a,b)=>(roh(...a)==='Z'?0:1)-(roh(...b)==='Z'?0:1)); /* die erste Zapfstelle zuerst */
}
const tischAn=(x,y)=>TISCHE.findIndex(t=>y===t.y&&x>=t.x&&x<t.x+t.w);
/* Startplätze: freie Felder rund um die Zapfstelle, mit etwas Abstand */
function start(n){const[zx,zy]=ORT.Z[0],f=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(at(x,y)==='.'){const w=weg(zx,zy+1,x,y);f.push([w.length,x,y])}
 f.sort((a,b)=>a[0]-b[0]);const o=[];for(const[,x,y]of f)if(o.length<n&&o.every(q=>Math.hypot(q[0]-x,q[1]-y)>=1.5))o.push([x,y]);return o}

/* Startplatz i hängt nicht von der Spielerzahl ab: Köbes und Gast rechnen denselben aus */
const neuerKoebes=(i,[x,y]=start(i+1)[i])=>({x:(x+.5)*TS,y:(y+.5)*TS,dx:0,dy:1,item:null,zapf:false,bob:0});
export function neueSchicht(v={},spieler=1,nr=1){
 richte(spieler,nr);const platz=start(spieler);
 const S={n:spieler,nr,t:0,ende:false,pkt:0,koelsch:0,essen:0,sauer:0,fass:1,brot:0,fisch:0,gid:0,spawn:6,fx:[],
  vorrat:{beer:Math.max(0,(v.beer|0)-1),bread:(v.bread|0)*2,fisch:(v.fish|0)*2},
  pl:[...Array(spieler)].map((_,i)=>neuerKoebes(i,platz[i])),
  st:{},gaeste:[],tische:TISCHE.map(()=>({dreck:0,teller:0})),R:10+spieler*4,spuele:0,wasch:0};
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=at(x,y);if('ZSTHPFK'.includes(c))S.st[key(x,y)]={c,item:null,p:0}}
 const st=o=>S.st[key(...o)],[z1,z2]=ORT.Z.map(st);z1.fass={rest:FASS,an:true,hit:4};z1.kranz=[];st(ORT.k[0]).item={k:'kranz',g:[]};
 if(spieler>1)st(ORT.q[0]).item={k:'kranz',g:[]};
 /* zweite Zapfstelle: eigenes Fass, wenn die Stadt noch eins hat */
 if(z2){z2.kranz=[];if(S.vorrat.beer>0){S.vorrat.beer--;S.fass++;z2.fass={rest:FASS,an:true,hit:4}}}
 st(ORT.F[0]).brat=null;
 return S;
}
/* Einstieg in die laufende Schicht: Platz i neu besetzen, i = S.n hängt einen Platz an. Der Andrang steigt sofort, die Sterne-Grenzen nur für die Restzeit */
export function dazu(S,i){
 if(i<S.n){raus(S,i);S.pl[i]=neuerKoebes(i);return}
 const alt=grenzen(S.n,S.nr),g=grenzenVon(S),rest=Math.max(0,1-S.t/DAUER);S.n=i+1;S.gz=grenzen(S.n,S.nr).map((s,k)=>Math.round((g[k]+(s-alt[k])*rest)/10)*10);
 const p=S.pl[i]=neuerKoebes(i);S.R+=4;richte(S.n,S.nr);
 const t=S.st[key(...ORT.q[0])];if(S.n===2&&!t.item)t.item={k:'kranz',g:[]};
 /* zu dritt: aus der Ablage Y wird die zweite Zapfstelle. Was darauf stand, zieht um – notfalls in die Hand des Neuen */
 if(S.n===3){const y=S.st[key(...ORT.Y[0])],it=y.item;y.c='Z';y.item=null;y.kranz=[];
  if(it){const a=Object.values(S.st).find(s=>s.c==='T'&&!s.item);if(a)a.item=it;else p.item=it}
  if(S.vorrat.beer>0){S.vorrat.beer--;S.fass++;y.fass={rest:FASS,an:true,hit:4}}}
}
const tuer=()=>ORT.D[0],anTuer=()=>({x:(tuer()[0]+.5)*TS,y:(tuer()[1]+.5)*TS});
const say=(S,text,x,y,c)=>S.fx.push({t:'say',text,x,y,c});
/* Spruch als Sprechblase: höchstens einer alle 2,5 s (wichtige sofort nach 1 s), damit man noch durchblickt */
const sag=(S,was,o,p=.5,eilig=false)=>{const j=S.t-(S.spt??-9);if(S.tut||j<(eilig?1:2.5)||Math.random()>p)return;S.spt=S.t;S.fx.push({t:'sag',text:spruch(was),x:o.x,y:o.y-(o.ph==='wartet'?38:22),k:was[1]==='_'?1:0})};
const snd=(S,n)=>S.fx.push({t:'snd',n});
export function schritt(S,dt,inp){
 if(S.ende)return;if(!S.tut)S.t+=dt;if(S.t>=DAUER){S.ende=true;S.fx.push({t:'ende'});return}
 S.pl.forEach((p,i)=>spieler(S,p,inp[i]||{},dt));
 gaeste(S,dt);kueche(S,dt);
 /* Ruhe im Laden: der Köbes verzällt jet */
 if(S.t-(S.spt??0)>9){const p=S.pl[Math.random()*S.pl.length|0];if(!p.off&&!p.zapf)sag(S,'k_lauf',p,1)}
}
/* ---------- Spieler ---------- */
function spieler(S,p,e,dt){
 if(p.zapf||p.off)return;
 if(e.pos){const q=e.pos;if(frei(Math.floor(q.x/TS),Math.floor(q.y/TS)))Object.assign(p,q)}else laufen(p,e,dt);
 const[tx,ty]=ziel(p);
 if(e.grab)greifen(S,p,tx,ty);
 benutzen(S,p,tx,ty,e.use,e.useP,dt);
}
export function laufen(p,e,dt){
 let mx=e.mx||0,my=e.my||0;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
 if(l>.15){p.dx=Math.abs(mx)>Math.abs(my)?Math.sign(mx):0;p.dy=p.dx?0:Math.sign(my);p.bob+=dt*10}
 const sp=78*dt,r=5,ok=(x,y)=>frei(Math.floor((x-r)/TS),Math.floor((y-r)/TS))&&frei(Math.floor((x+r)/TS),Math.floor((y-r)/TS))&&frei(Math.floor((x-r)/TS),Math.floor((y+r)/TS))&&frei(Math.floor((x+r)/TS),Math.floor((y+r)/TS));
 if(ok(p.x+mx*sp,p.y))p.x+=mx*sp;if(ok(p.x,p.y+my*sp))p.y+=my*sp;
}
/* Ziel: das Feld in Blickrichtung, sonst das nächste Nachbarfeld mit Station oder Tisch */
export function ziel(p){
 const cx=Math.floor(p.x/TS),cy=Math.floor(p.y/TS),f=[cx+p.dx,cy+p.dy];
 if(!frei(...f)&&at(...f)!=='#')return f;
 for(const[dx,dy]of[[0,-1],[1,0],[-1,0],[0,1]]){const x=cx+dx,y=cy+dy;if(!frei(x,y)&&at(x,y)!=='#')return[x,y]}
 return f;
}
function greifen(S,p,x,y){
 const c=at(x,y),s=S.st[key(x,y)],it=p.item,px=(x+.5)*TS,py=y*TS;
 if(c==='t'){const ti=tischAn(x,y),t=S.tische[ti];
  /* Kranz: erst Kölsch verteilen, dann leere Gläser in die freien Plätze */
  if(it&&it.k==='kranz'){const n=bedienen(S,p,ti,true),frei=11-it.g.length-(it.d||0),m=Math.min(frei,t.dreck);
   if(m){it.d=(it.d||0)+m;t.dreck-=m;snd(S,'tap');say(S,`+${m} leer`,(x+.5)*TS,y*TS-6)}
   else if(!n)say(S,t.dreck?'Dä Kranz es voll!':'Hier will keiner Kölsch',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(it&&it.k==='teller'){bedienen(S,p,ti);return}
  if((!it||it.k==='dreck')&&t.dreck){p.item={k:'dreck',n:(it?it.n:0)+t.dreck};t.dreck=0;snd(S,'tap');return}
  return}
 if(c==='K'){if(it&&it.k==='fass'&&it.leer){p.item=null;say(S,'Fass in dä Keller',px,py);return}
  if(!it){if(S.vorrat.beer<1){say(S,'Keller leer! Stadt muss brauen',px,py,'#ffb0a0');return}S.vorrat.beer--;S.fass++;p.item={k:'fass',leer:false};snd(S,'tap')}return}
 if(c==='X'){if(it){p.item=null;say(S,'wech domet',px,py);snd(S,'back')}return}
 if(c==='L'){if(!it){p.item={k:'teller',c:[]};snd(S,'tap')}return}
 if(c==='B'){if(it&&it.k==='teller'&&!it.c.includes('roegg')){if(S.vorrat.bread<1){say(S,'Kein Brot!',px,py,'#ffb0a0');return}S.vorrat.bread--;S.brot++;it.c.push('roegg');snd(S,'tap')}return}
 if(c==='C'){if(!it){p.item={k:'kaese'};snd(S,'tap')}return}
 if(c==='W'){if(!it){if(S.vorrat.fisch<1){say(S,'Kein Fisch! Stadt muss fischen',px,py,'#ffb0a0');return}S.vorrat.fisch--;S.fisch++;p.item={k:'fisch'};snd(S,'tap')}return}
 if(c==='F'&&s){
  if(it&&it.k==='fisch'&&!s.brat){p.item=null;s.brat={t:0};snd(S,'tap');return}
  if(s.brat&&s.brat.t>=12&&!it){s.brat=null;p.item={k:'kohle'};return}
  if(s.brat&&s.brat.t>=5&&it&&it.k==='teller'&&!it.c.length){s.brat=null;it.c.push('fisch');snd(S,'tap')}
  return}
 if(c==='S'){if(it&&it.k==='dreck'){S.spuele+=it.n;p.item=null;snd(S,'tap')}else if(it&&it.k==='kranz'&&it.d){S.spuele+=it.d;it.d=0;snd(S,'tap')}return}
 if(c==='R')return;
 if(!s)return;
 if(c==='Z'){
  if(s.wer!=null){say(S,'Hee zapp ald einer!',(x+.5)*TS,py,'#ffb0a0');return}
  if(it&&it.k==='kranz'&&!s.kranz){if(it.d){say(S,'Eets die leere Jläser in de Spüle!',(x+.5)*TS,py,'#ffb0a0');return}s.kranz=it.g;p.item=null;return}
  if(it&&it.k==='fass'&&!it.leer&&!s.fass){s.fass={rest:FASS,an:false,hit:0};p.item=null;say(S,'Anstechen! 🔨',(x+.5)*TS,py);return}
  if(!it&&s.fass&&s.fass.rest<.5){s.fass=null;p.item={k:'fass',leer:true};say(S,'Ab in dä Keller damit',(x+.5)*TS,py);return}
  if(!it&&s.kranz){p.item={k:'kranz',g:s.kranz};s.kranz=null;if(p.item.g.length>5)sag(S,'k_kranz',p,.7);return}
  return}
 /* Ablage und Brett: ein Ding drauf, eins runter; Teller holt geschnittenen Käse */
 if(c==='H'&&it&&it.k==='teller'&&s.item&&s.item.k==='kaese'&&s.item.cut&&!it.c.includes('kaese')){s.item=null;it.c.push('kaese');snd(S,'tap');return}
 if(c==='T'&&it&&it.k==='teller'&&s.item&&s.item.k==='kaese'&&s.item.cut&&!it.c.includes('kaese')){s.item=null;it.c.push('kaese');return}
 if(it&&!s.item){s.item=it;p.item=null;s.p=0}else if(!it&&s.item){p.item=s.item;s.item=null}
}
function benutzen(S,p,x,y,use,useP,dt){
 const c=at(x,y),s=S.st[key(x,y)];p.work=0;
 if(c==='Z'&&useP&&s){
  if(s.wer!=null){say(S,'Hee zapp ald einer!',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(!s.fass){say(S,'Kein Fass! Aus dem Keller holen',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(!s.fass.an){s.fass.hit++;snd(S,'tap');if(s.fass.hit>=4){s.fass.an=true;say(S,'Ozapft! 🍺',(x+.5)*TS,y*TS,'#fff6c8');snd(S,'up');sag(S,'k_fass',p,1,true)}return}
  if(s.fass.rest<.5){say(S,'Fass leer! Wechseln',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(!s.kranz){say(S,'Kein Kranz an der Zapfstelle',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(s.kranz.length>=11){say(S,'Dä Kranz es voll! Erömjonn',(x+.5)*TS,y*TS,'#ffb0a0');return}
  if(p.item){say(S,'Hände frei zum Zapfen',(x+.5)*TS,y*TS,'#ffb0a0');return}
  const i=S.pl.indexOf(p);p.zapf=true;p.zk=key(x,y);p.zg=0;s.wer=i;S.fx.push({t:'zapf',p:i});return}
 if(!use)return;
 if(c==='S'&&S.spuele>0){S.wasch+=dt;p.work=S.wasch/.45;if(S.wasch>=.45){S.wasch=0;S.spuele--;S.R++;S.gespuelt=(S.gespuelt||0)+1;snd(S,'tap');sag(S,'k_spuel',p,.12)}return}
 if(c==='H'&&s&&s.item&&s.item.k==='kaese'&&!s.item.cut){s.p+=dt/1.2;p.work=s.p;if(s.p>=1){s.item.cut=true;s.p=0;snd(S,'tap')}}
}
/* Zapf-Nahansicht: Fass, Gläser und Kranz kommen aus S. p.zg = Gläser, die der Zapfer gerade hat */
export function zapfApi(S,i){const p=S.pl[i],z=S.st[p.zk];return{
 rest:()=>z.fass&&z.fass.an?z.fass.rest:0,fluss:q=>{if(z.fass)z.fass.rest=Math.max(0,z.fass.rest-q)},
 glas:()=>S.R>0?(S.R--,p.zg++,true):false,kranz:()=>z.kranz||[],
 dreckig:()=>{S.spuele++;p.zg--},
 zu(kz,leer,dreck=0){z.kranz=kz;S.R+=leer;S.spuele+=dreck;p.zapf=false;p.zg=0;z.wer=null}}}
/* Mitspieler weg (Netz): Zapfstelle frei, Gläser zurück, Kranz auf eine freie Ablage – nichts geht verloren */
export function raus(S,i){const p=S.pl[i];if(p.off)return;p.off=true;
 if(p.zapf){S.st[p.zk].wer=null;S.R+=p.zg;p.zg=0;p.zapf=false}
 const it=p.item;p.item=null;if(!it)return;
 if(it.k==='dreck')S.spuele+=it.n;
 else if(it.k==='kranz'){S.spuele+=it.d||0;it.d=0;const t=Object.values(S.st).find(s=>s.c==='T'&&!s.item)||Object.values(S.st).find(s=>s.c==='H'&&!s.item);if(t)t.item=it;else S.spuele+=it.g.length}
 else if(it.k==='fass'&&!it.leer){S.vorrat.beer++;S.fass--}}
/* ---------- Gäste ---------- */
const LOOK=['#b04030','#3a6ab0','#4a8a3a','#8a4a9a','#c08a30','#407a7a'],HAAR=['#2a1a0a','#8a5a2a','#d8c070','#5a3a1a','#aaaaaa'];
function weg(fx,fy,tx,ty){ /* Breitensuche über freie Felder */
 const prev=new Map([[key(fx,fy),null]]),q=[[fx,fy]];
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty)break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+dx,y+dy],k=key(...n);if(!prev.has(k)&&frei(...n)){prev.set(k,[x,y]);q.push(n)}}}
 const out=[];let c=[tx,ty];while(c){out.unshift(c);c=prev.get(key(...c))}return out;
}
function gaeste(S,dt){
 const prog=S.t/DAUER,sf=stufe(S.n,S.nr);
 /* sanft anfangen: erst einzelne Gäste, alle ~15 s; gegen Ende Gruppen alle ~6 s. Nie mehr Gäste als die Zeit erlaubt */
 if(!S.tut&&(S.spawn-=dt)<=0&&S.gaeste.length<Math.floor((3+prog*10)*sf.max)){S.spawn=(15-prog*9)/sf.gast*(.8+Math.random()*.4);
  const besetzt=new Set(S.gaeste.map(g=>key(...g.seat))),opts=TISCHE.map((t,i)=>[i,t.seats.filter(s=>!besetzt.has(key(...s)))]).filter(([,f])=>f.length);
  if(opts.length){const[ti,f]=opts[Math.random()*opts.length|0],n=Math.min(f.length,1+(Math.random()*(prog<.3?1+sf.gr:prog<.65?2:3)|0));
   for(let k=0;k<n;k++){const s=f[k],w=weg(...tuer(),...s);S.gaeste.push({id:S.gid++,ti,seat:s,path:w,...anTuer(),ph:'gehen',want:null,pat:0,max:1,t:k*.6,n:0,
    look:LOOK[S.gid%LOOK.length],haar:HAAR[(S.gid*7)%HAAR.length]})}}}
 for(const g of S.gaeste){
  if(g.ph==='gehen'||g.ph==='raus'){if((g.t-=dt)>0)continue;const nx=g.path[0];if(!nx){g.ph=g.ph==='raus'?'fort':'sitzt';g.t=.8;if(g.ph==='sitzt')sag(S,'rein',g,.4);continue}
   const tx=(nx[0]+.5)*TS,ty=(nx[1]+.5)*TS,d=Math.hypot(tx-g.x,ty-g.y),v=60*dt;if(d<=v){g.x=tx;g.y=ty;g.path.shift()}else{g.x+=(tx-g.x)/d*v;g.y+=(ty-g.y)/d*v}continue}
  if(g.ph==='sitzt'&&(g.t-=dt)<=0){bestellt(g,g.fix||(Math.random()<(prog<.25?1-sf.essen*.36:1-sf.essen)||g.n?'koelsch':Math.random()<.5?'hahn':'fisch'),prog,sf.pat);sag(S,g.want==='koelsch'?'koelsch':'essen',g,.45);continue}
  if(g.ph==='wartet'){if(!S.tut)g.pat-=dt;if(g.pat<g.max*.45&&!g.mault){g.mault=1;sag(S,'warten',g,.8)}if(g.pat<=0){g.ph='raus';g.path=weg(...g.seat,...tuer());S.sauer++;S.pkt=Math.max(0,S.pkt-10);say(S,'😠',g.x,g.y-12,'#ffb0a0');snd(S,'fail');sag(S,'sauer',g,1,true)}continue}
  if(g.ph==='trinkt'||g.ph==='isst'){if((g.t-=dt)<=0){
   if(g.ph==='trinkt')S.tische[g.ti].dreck++;
   /* beim Köbes kommt dat nächste Kölsch von allein – bis der Deckel drauf liegt */
   if(!S.tut&&Math.random()<(g.n<2?.75:g.n<4?.45:.15))bestellt(g,'koelsch',prog,sf.pat);else{g.ph='raus';g.path=weg(...g.seat,...tuer());say(S,'💰',g.x,g.y-12,'#fff6c8');sag(S,'heim',g,.5)}}}
 }
 S.gaeste=S.gaeste.filter(g=>g.ph!=='fort');
}
/* ein bestimmter Gast an einen bestimmten Tisch (für die Einführung) */
export function gastRein(S,ti,want){const besetzt=new Set(S.gaeste.map(g=>key(...g.seat))),s=TISCHE[ti].seats.find(q=>!besetzt.has(key(...q)));if(!s)return;
 S.gaeste.push({id:S.gid++,ti,seat:s,path:weg(...tuer(),...s),...anTuer(),ph:'gehen',want:null,fix:want,pat:0,max:1,t:0,n:0,look:LOOK[S.gid%LOOK.length],haar:HAAR[0]})}
function bestellt(g,w,prog,pat=1){g.ph='wartet';g.want=w;g.mault=0;g.max=g.pat=(w==='koelsch'?50:70)*(1-prog*.3)*pat}
function bedienen(S,p,ti,still){
 const it=p.item,gs=S.gaeste.filter(g=>g.ti===ti&&g.ph==='wartet');let n=0;
 if(it.k==='kranz'){it.g.sort((a,b)=>b.q-a.q);for(const g of gs)if(g.want==='koelsch'&&it.g.length){const gl=it.g.shift();g.ph='trinkt';g.t=6+Math.random()*4;g.n++;n++;
   const pk=10+Math.round(gl.q*5)+(g.pat>g.max/2?3:0);S.pkt+=pk;S.koelsch++;say(S,'+'+pk,g.x,g.y-12,'#fff6c8');sag(S,'prost',g,.45)}
  if(n)snd(S,'prost');else if(!still)say(S,gs.length?'Hier will keiner Kölsch':'Keiner wartet',(TISCHE[ti].x+1)*TS,TISCHE[ti].y*TS);return n}
 if(it.k==='teller'){const d=Object.entries(DISH).find(([,v])=>v.need.every(c=>it.c.includes(c))&&it.c.length===v.need.length);
  const g=d&&gs.find(g=>g.want===d[0]);
  if(!g){say(S,d?'Dat hätt hee keiner bestellt':'Dä Teller es noch nit fäädig',(TISCHE[ti].x+1)*TS,TISCHE[ti].y*TS,'#ffb0a0');return}
  p.item=null;g.ph='isst';g.t=9;S.essen++;const pk=25+(g.pat>g.max/2?5:0);S.pkt+=pk;say(S,'+'+pk,g.x,g.y-12,'#fff6c8');snd(S,'up');sag(S,'mampf',g,.8,true)}
}
/* ---------- Küche: Fisch brät (und brennt an) ---------- */
function kueche(S,dt){
 const o=ORT.F[0],f=S.st[key(...o)];
 if(f.brat){const a=f.brat.t;f.brat.t+=dt;if(a<5&&f.brat.t>=5)snd(S,'tap');if(a<12&&f.brat.t>=12){say(S,'Aanjebrannt!',(o[0]+.5)*TS,o[1]*TS,'#ffb0a0');snd(S,'fail')}}
}
/* Grenzen dieser Schicht (gz: gemischt, wenn unterwegs jemand dazukam) */
export const grenzenVon=S=>S.gz||grenzen(S.n,S.nr);
export function sterne(S){return grenzenVon(S).filter(s=>S.pkt>=s).length}
export function ergebnis(S){return{spieler:S.n,sterne:sterne(S),pkt:S.pkt,koelsch:S.koelsch,essen:S.essen,sauer:S.sauer,fass:S.fass,brot:Math.ceil(S.brot/2),fisch:Math.ceil(S.fisch/2)}}
export{at,key};
