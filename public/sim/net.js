/* Ewig Kölle – Schnappschüsse fürs Netz, Speichern und Laden. */
import {BK,DK,GOODS,H,PAVE,PFL,RK,ROAD,W,id} from './data.js';
import {OFF,OLD,genMap} from './map.js';
import {E,G,pop,setG,use} from './state.js';
import {flood} from './events.js';
import {tavern} from './koebes.js';
import {QUEST,qCur} from './quests.js';
import {jgSnap} from './jagdgang.js';

/* ---------- Netzwerk-Schnappschuss ---------- */
export const r2=v=>Math.round(v*100)/100;
export const bArr=b=>[b.id,BK.indexOf(b.k),b.x,b.y,Math.ceil(b.hp),b.max,b.lv,b.res,b.wk,Math.round(b.prog*10),b.st,b.ok];
export const tArr=t=>t.v?[t.id,GOODS.indexOf(t.g),t.a,t.path,r2(t.t0),r2(t.dur),t.v]:[t.id,GOODS.indexOf(t.g),t.a,t.path,r2(t.t0),r2(t.dur)];
/* Feldart für den Client: gepflasterter Weg wird PAVE */
const tv=c=>G.tt[c]===ROAD&&G.ta[c]===PFL?PAVE:G.tt[c];
export function snapshot(state,full){
 setG(state);if(!G.qs||!G.pr)use(state);
 const P=G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0);
 const s={t:'s',ts:r2(G.time),sp:r2(G.sp),paused:G.paused,pop:P,force:G.force||0,jobs:G.jobs||0,
  st:Object.fromEntries(GOODS.map(k=>[k,Math.floor(G.st[k])])),val:G.val,dem:G.dem,hunger:G.hunger,ms:G.ms,era:G.era,roles:G.roles,wall:G.wallN||0,km:Math.round(G.km),fame:Math.round(G.fame),rep:G.rep,
  qs:Object.fromEntries(RK.map(r=>[r,(G.qs[r]||[]).map(q=>[QUEST[q.k].t(q),Math.min(q.n,qCur(q)),q.n])])),
  pr:[r2(G.pr.x),r2(G.pr.y),Math.ceil(G.pr.cd),G.pr.path.length?1:0,G.pr.fx],
  kp:full||G.camp?._d?G.camp:undefined,
  jg:G.jg&&Object.keys(G.jg).length||full||G._jgW||Math.floor(G.time/5)!==Math.floor((G.time-.1)/5)?jgSnap():undefined, /* Jagd-Minigame, einmal mehr nach dem Ende */
  ord:G.blds.filter(b=>b.k==='tavern'&&b.ord&&b.ord.length).map(b=>[b.id,b.ord.map(o=>[DK.indexOf(o.d),Math.ceil(o.t)])]),
  tv:G.blds.filter(b=>b.k==='tavern').map(b=>[b.id,Math.round(b.mood??50),b.combo||0,Math.max(0,Math.ceil(((b.cd||{}).verz||0)-G.time)),Math.max(0,Math.ceil(((b.cd||{}).lied||0)-G.time)),(b.kz||[]).map(q=>Math.round(q*9)).join(''),b.dreck||0,b.glas??6,(b.teller||{}).bread||0,(b.teller||{}).fish||0,(b.kochen||[]).map(k=>[k.d,Math.ceil(k.t)])]),
  evs:{flood:G.evs.flood>G.time?1:0,blight:G.evs.blight>G.time?Math.ceil(G.evs.blight-G.time):0,trader:G.evs.trader>G.time?Math.ceil(G.evs.trader-G.time):0,tradeAt:G.evs.tradeAt,raid:G.evs.raid?1:0,fert:G.evs.fert>G.time?1:0,fest:G.evs.fest>G.time?Math.ceil(G.evs.fest-G.time):0,festCool:G.evs.festCool>G.time?Math.ceil(G.evs.festCool-G.time):0,next:Math.ceil(G.evT-G.time)},
  u:G.regs.map(r=>[r.id,r.side,r.owner,r2(r.x),r2(r.y),r.men,r.max,r2(r.fx),r2(r.fy),(r.form==='wedge'?1:0)+(r.st?2*(r.st==='agg'?1:2):0),Math.round(r.morale),r.rout,r.eng?1:0,r.hit?1:0,...(r.reit?[1]:[])]),
  ev:full?[]:G.ev,...(G._ar&&G._ar.length?{ar:G._ar}:{})};
 G._ar=[];
 for(const r of G.regs)r.hit=0;
 if(full){
  s.full=1;s.tt=encT(G.tt.map((t,c)=>t===ROAD?tv(c):t));s.zn=encT(G.zn);s.fl=flList();s.b=G.blds.map(bArr);s.tr=G.trips.map(tArr);
 }else{
  s.b=[...G.bch].map(E).filter(b=>b&&b.s).map(bArr);s.bd=G.bdel;s.tr=G.newTrips.map(tArr);
  s.tc=[...new Set(G.tch)].map(c=>[c,tv(c),G.zn[c]]);
  if(G.flCh)s.fl=flList();
 }
 return s;
}
export const flList=()=>{const o=[];for(let c=0;c<W*H;c++)if(G.fl[c])o.push(c);return o};
/* Felder als Zeichenkette: ein Zeichen je Feld */
export const encT=a=>String.fromCharCode(...a.map(v=>48+v));
export const decT=s=>Array.from(s,ch=>ch.charCodeAt(0)-48);
export function flush(state){if(state.camp)state.camp._d=0;state.ev=[];state.tch=[];state.bdel=[];state.newTrips=[];state.bch=new Set();state.flCh=0}
/* Speicherform: ohne abgeleitete Felder; Sets werden zu Listen */
export function pack(state){
 const o=JSON.parse(JSON.stringify(state,(k,v)=>k[0]==='_'||k==='tb'||k==='fl'?undefined:v instanceof Set?[...v]:v));
 o.tt=encT(o.tt);o.bt=encT(o.bt);o.zn=encT(o.zn);o.ta=o.ta.map(v=>Math.round(v)).join(',');return o;
}
/* Episode 1 → 2: Karte 96×96 → 192×192. Das alte Köln kommt unverändert in die Mitte, drumherum neues Land. */
function grow(s){
 const m=genMap(),mv=c=>((c/OLD|0)+OFF)*W+c%OLD+OFF;
 const lay=(old,neu)=>{for(let c=0;c<OLD*OLD;c++)neu[mv(c)]=old[c];return neu};
 s.tt=lay(s.tt,m.tt.slice());s.bt=lay(s.bt,m.tt.slice());s.ta=lay(s.ta,m.ta.slice());s.zn=lay(s.zn,new Array(W*H).fill(0));
 for(const b of s.blds){b.x+=OFF;b.y+=OFF}
 for(const r of s.regs){r.x+=OFF;r.y+=OFF;r.tx+=OFF;r.ty+=OFF;r.path=null}
 for(const t of s.trips)t.path=t.path.map(mv);
 if(s.pr){s.pr.x+=OFF;s.pr.y+=OFF;s.pr.path=[]}
 s.mapV=(s.mapV||0)+1;s.v=6;
}
export function unpack(s){
 if(!s||typeof s.tt!=='string')return s;
 s.tt=decT(s.tt);s.bt=decT(s.bt);s.zn=decT(s.zn);s.ta=s.ta.split(',').map(Number);
 if(s.tt.length===OLD*OLD)grow(s);
 s.fl=new Array(W*H).fill(0);s.flc=0;if(s.evs)s.evs.flood=0;
 s.tb=new Array(W*H).fill(0);for(const b of s.blds)for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)s.tb[id(b.x+i,b.y+j)]=b.id;
 for(const k of GOODS)s.st[k]=s.st[k]||0;s.val.happy??=1;s.val.joy??=0;
 s.bch=new Set(s.bch||[]);return s;
}
