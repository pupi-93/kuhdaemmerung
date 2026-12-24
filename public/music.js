/* Ewig Kölle – Soundtrack: generativ, live synthetisiert (WebAudio), keine Dateien.
   Jede Stimmung hat ein festes Leitmotiv (gleicher Zufallssamen), das sich bei jedem Durchlauf leicht verändert.
   Stimmungen: Ubier (Dudelflöte über Bordun), Colonia (Leier, Tuba, Marsch), Fest (Schunkel-Walzer),
   Überfall (Trommeln, Hörner), Hochwasser (Glucker-Arpeggien). Der Winter macht alles leiser und spärlicher. */
import {audio} from './sfx.js';

let on=localStorage.ek_mus!=='0',vol=+(localStorage.ek_mvol??.6);
let AC=null,bus=null,dry=null,wet=null,timer=null,nextT=0,step=0,bar=0,cur=null,want='ubier',season=0,paused=false,loops=0,pat=null;
const mf=m=>440*2**((m-69)/12);
/* kleiner Zufallsgenerator mit Samen: gleiche Stimmung = gleiches Motiv */
const rnd=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;

function init(){
 if(AC)return true;AC=audio();if(!AC)return false;
 bus=AC.createGain();bus.gain.value=0;bus.connect(AC.destination);
 dry=AC.createGain();dry.gain.value=.8;dry.connect(bus);
 /* Hall: selbst gebaute Impulsantwort (abklingendes Rauschen) */
 const cv=AC.createConvolver(),n=AC.sampleRate*2.2|0,ir=AC.createBuffer(2,n,AC.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++){const k=1-i/n;d[i]=(Math.random()*2-1)*k*k*k}}
 cv.buffer=ir;wet=AC.createGain();wet.gain.value=.3;cv.connect(wet);wet.connect(bus);
 dry.rev=cv;return true;
}
const out=(node,rv=.5)=>{node.connect(dry);if(rv){const g=AC.createGain();g.gain.value=rv;node.connect(g);g.connect(dry.rev)}};
const env=(t,a,d,g,hold=0)=>{const e=AC.createGain();e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(g,t+a);if(hold)e.gain.setValueAtTime(g,t+a+hold);e.gain.exponentialRampToValueAtTime(.0001,t+a+hold+d);return e};
function osc(type,f,t,d,dest,det=0){const o=AC.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(dest);o.start(t);o.stop(t+d+.1);return o}
function lp(f,q=.7){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=q;return b}

/* ---------- Instrumente ---------- */
const I={
 /* Leier/Harfe: gezupft */
 pluck(f,t,d,g=.2){const e=env(t,.005,Math.min(d*2,1.6),g),l=lp(f*5);osc('triangle',f,t,2,l);osc('sine',f*2,t,1,l);l.connect(e);out(e,.6)},
 /* Hirtenflöte: Vibrato setzt verzögert ein, etwas Atem */
 pipe(f,t,d,g=.16){const e=env(t,.04,.12,g,Math.max(.02,d-.1)),o=osc('triangle',f,t,d+.2,e),v=AC.createOscillator(),vg=AC.createGain();
  v.frequency.value=5.5;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.4,d));v.connect(vg);vg.connect(o.frequency);v.start(t);v.stop(t+d+.3);
  breath(t,.08,g*.25,f*2);out(e,.7)},
 /* Bordun (Dudelsack-Brummen) */
 drone(f,t,d,g=.06){const e=env(t,.6,.8,g,Math.max(0,d-.8)),l=lp(700);osc('sawtooth',f,t,d+.6,l,-4);osc('sawtooth',f*1.5,t,d+.6,l,5);l.connect(e);out(e,.4)},
 /* Tuba / Ziehharmonika-Bass */
 tuba(f,t,d,g=.28){const e=env(t,.02,.12,g,Math.max(0,d*.5)),l=lp(f*4,2);osc('square',f,t,d,l);osc('sine',f/2,t,d,e);l.connect(e);out(e,.2)},
 /* Akkordeon: zwei leicht verstimmte Zungen */
 acc(f,t,d,g=.08){const e=env(t,.02,.08,g,Math.max(0,d-.05)),l=lp(2400);osc('square',f,t,d+.1,l,-7);osc('sawtooth',f,t,d+.1,l,7);l.connect(e);out(e,.35)},
 /* Römisches Horn (Buccina) */
 horn(f,t,d,g=.13){const e=env(t,.06,.15,g,Math.max(0,d-.1)),l=lp(f*3,3);l.frequency.setValueAtTime(f*1.2,t);l.frequency.linearRampToValueAtTime(f*4,t+.15);
  const o=osc('sawtooth',f*.985,t,d+.2,l);o.frequency.linearRampToValueAtTime(f,t+.08);l.connect(e);out(e,.6)},
 /* Glocke (Winter) */
 bell(f,t,g=.13){const e=env(t,.003,2.4,g);osc('sine',f,t,2.5,e);const e2=env(t,.003,.9,g*.5);osc('sine',f*2.76,t,1,e2);out(e,.8);out(e2,.8)},
 /* Wassertropfen-Arpeggio */
 drop(f,t,g=.2){const e=env(t,.004,.35,g),o=osc('sine',f,t,.4,e);o.frequency.setValueAtTime(f*.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);out(e,.9)},
 /* Trommeln */
 drum(t,f=110,g=.5,d=.25){const e=env(t,.002,d,g),o=osc('sine',f,t,d,e);o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);out(e,.2);noiseHit(t,.03,g*.3,900)},
 snare(t,g=.18){noiseHit(t,.12,g,2500,'bandpass')},
 tick(t,g=.06){noiseHit(t,.03,g,7000,'highpass')},
 clink(t){[2400,3150].forEach((f,i)=>{const e=env(t+i*.06,.002,.3,.05);osc('sine',f,t+i*.06,.35,e);out(e,.8)})},
};
let NB=null;
function noiseHit(t,d,g,f,type='lowpass'){
 if(!NB){const n=AC.sampleRate|0;NB=AC.createBuffer(1,n,AC.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1}
 const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),e=env(t,.002,d,g);s.buffer=NB;fl.type=type;fl.frequency.value=f;s.connect(fl);fl.connect(e);out(e,.3);s.start(t,Math.random()*.5);s.stop(t+d+.05);
}
function breath(t,d,g,f){noiseHit(t,d,g,f,'bandpass')}

/* ---------- Stimmungen ---------- */
const DOR=[0,2,3,5,7,9,10],MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],HMIN=[0,2,3,5,7,8,11];
const MOODS={
 ubier:{bpm:84,beats:4,root:62,scale:DOR,prog:[0,0,6,6,0,3,6,0],seed:38,lead:'pipe',dens:.55},
 colonia:{bpm:96,beats:4,root:60,scale:MAJ,prog:[0,3,4,0,5,3,4,0],seed:50,lead:'horn',dens:.4},
 fest:{bpm:168,beats:3,root:65,scale:MAJ,prog:[0,0,4,4,4,4,0,0],seed:11,lead:'acc',dens:.7},
 raid:{bpm:138,beats:4,root:50,scale:HMIN,prog:[0,0,5,4,0,0,5,4],seed:9,lead:'horn',dens:.3},
 flood:{bpm:64,beats:4,root:57,scale:MIN,prog:[0,5,3,4,0,5,6,4],seed:7,lead:'drop',dens:.5},
};
/* Tonleiterstufe → MIDI (Stufen dürfen über die Oktave hinaus) */
const deg=(M,d)=>M.root+12*Math.floor(d/7)+M.scale[((d%7)+7)%7];

/* Melodie: ein Motiv aus einem Takt, Phrase A A' B A'' über 4 Takte, zweimal (8 Takte) */
function compose(M,seed){
 const r=rnd(seed),spb=M.beats*4,notes=[];
 const motif=()=>{const m=[];let d=0;for(let s=0;s<spb;s+=2){const strong=s%4===0;if(r()<(strong?M.dens+.25:M.dens*.6)){d+=Math.round((r()-.5)*4);d=Math.max(-3,Math.min(7,d));m.push({s,d,l:r()<.3?4:2})}}if(!m.length)m.push({s:0,d:0,l:4});return m};
 const A=motif(),B=motif(),C=motif();
 for(let b=0;b<8;b++){
  const src=[A,A,B,A,A,C,B,A][b],shift=[0,M.prog[1]?2:1,0,0,0,1,0,0][b];
  for(const n of src){let d=n.d+shift;
   /* auf Schlagzeiten zum Akkord ziehen */
   if(n.s%4===0){const ch=M.prog[b];const opts=[ch,ch+2,ch+4,ch-3,ch+7];d=opts.reduce((a,c)=>Math.abs(c-d)<Math.abs(a-d)?c:a)}
   if(b===7&&n===src[src.length-1])d=Math.round(d/7)*7;/* Schluss auf dem Grundton */
   notes.push({b,s:n.s,d,l:n.l})}
 }
 return notes;
}

function pickMood(){const M=MOODS[want];if(cur!==M){cur=M;loops=0;pat=compose(M,M.seed)}}

/* ein Sechzehntel spielen */
function play(t){
 const M=cur,spb=M.beats*4,s=step%spb,b=bar%8,ch=M.prog[b],sp=60/M.bpm/4,beat=s%4===0?s/4:-1;
 const win=season===3,sum=season===1,r=Math.random;
 const chord=[0,2,4].map(i=>mf(deg(M,ch+i)));
 /* Melodie */
 for(const n of pat)if(n.b===b&&n.s===s){
  const f=mf(deg(M,n.d)+(M.lead==='drop'?12:0)),d=n.l*sp;
  if(win&&M!==MOODS.raid&&M!==MOODS.fest){if(r()<.8)I.bell(f*(M.lead==='pipe'?1:2),t)}
  else if(M.lead==='drop')I.drop(f,t);else I[M.lead](M.lead==='horn'&&M!==MOODS.raid?f/2:f,t,d);
 }
 const name=want;
 if(name==='ubier'){
  if(s===0&&b%2===0)I.drone(mf(M.root-24),t,sp*spb*2);
  if(!win){if(s===0||s===10)I.drum(t,95,.45);if(s===6&&r()<.5)I.drum(t,140,.2,.15);if(sum&&s%2===0)I.tick(t,.035)}
  if(s%8===4&&r()<.35)I.pluck(chord[r()*3|0],t,sp*4,.08);
 }else if(name==='colonia'){
  if(s%2===0){const i=[0,1,2,1][(s/2)%4];if(!win||s%4===0)I.pluck(chord[i]*(s>=8?2:1),t,sp*2,.11)}
  if(beat===0||beat===2)I.tuba(mf(deg(M,ch)-24+(beat===2?7:0)),t,sp*3);
  if(!win){if(beat===1||beat===3)I.snare(t,.1);if(s===14&&b%4===3)for(let i=0;i<4;i++)I.snare(t+i*sp/2,.05+i*.02);if(s===0&&b===0)I.drum(t,70,.4,.4)}
 }else if(name==='fest'){
  /* Umpa-pa */
  if(s===0)I.tuba(mf(deg(M,ch)-24+(b%2?7:0)),t,sp*3);
  if(s===4||s===8)chord.forEach(f=>I.acc(f,t,sp*2,.035));
  if(s===0)I.drum(t,90,.3);if(s===4||s===8)I.tick(t,.05);
  if(s===0&&b===0)I.clink(t+sp*2);
 }else if(name==='raid'){
  if(s%2===0)I.tuba(mf(deg(M,ch)-12+(s%8===6?12:0)),t,sp*1.5,.2);
  if(s===0||s===6||s===8||s===12)I.drum(t,s===0?75:100,.55,.3);
  if(s%4===2)I.snare(t,.08);
  if(b%4===3&&s>=8)I.drum(t,120+s*4,.25,.12);
 }else if(name==='flood'){
  if(s===0)I.drone(mf(deg(M,ch)-24),t,sp*spb);
  if(s%2===0&&r()<.85)I.drop(chord[(s/2)%3]*(s%8>3?2:1),t,.06);
  if(s===8&&r()<.4)I.drum(t,55,.25,.5);
 }
}

function tick(){
 if(!AC)return;
 while(nextT<AC.currentTime+.25){
  if(step%(cur.beats*4)===0){pickMood()}
  play(nextT);
  const sp=60/cur.bpm/4*(season===3&&want!=='raid'&&want!=='fest'?1.15:1);
  nextT+=sp;step++;
  if(step%(cur.beats*4)===0){bar++;step=0;if(bar%8===0){loops++;pat=compose(cur,cur.seed+(loops%3?loops*97:0))}}
 }
}
let still=false; /* während einer Sprachaufnahme */
function fade(){if(!bus)return;const g=on&&!still?vol*(paused?.15:.32):0;bus.gain.cancelScheduledValues(AC.currentTime);bus.gain.setTargetAtTime(g,AC.currentTime,.6)}
function start(){
 if(!on||timer||document.hidden||!init())return;
 cur=null;pickMood();nextT=AC.currentTime+.1;step=0;bar=0;timer=setInterval(tick,60);fade();
}
function stop(){if(timer){clearInterval(timer);timer=null}fade()}
document.addEventListener('visibilitychange',()=>{document.hidden?stop():start()});

export const music={
 get on(){return on},get vol(){return vol},
 set on(v){on=!!v;localStorage.ek_mus=on?'1':'0';on?start():stop()},
 set vol(v){vol=v;localStorage.ek_mvol=v;fade()},
 set still(v){still=!!v;fade()},
 start,
 /* Spielzustand → Stimmung; gewechselt wird am nächsten Taktanfang */
 set(S){
  if(!S){want='ubier';return}
  want=S.evs?.raid?'raid':S.evs?.flood?'flood':S.evs?.fest?'fest':S.era?'colonia':'ubier';
  season=S.season??0;
  if(paused!==!!S.paused){paused=!!S.paused;fade()}
 },
 get mood(){return want},
};
