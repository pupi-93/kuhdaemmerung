/* Ewig Kölle – Neues Spiel und ein Simulationsschritt (tick). */
import {kneipe,DT,H,KOEBES,VERSION,W} from './data.js';
import {E,G,IDX,addB,rnd,say,setG,setIDX,use} from './state.js';
import {OFF,genMap} from './map.js';
import {produce,staff} from './economy.js';
import {eat,houses,immigrate} from './houses.js';
import {flood,milestones,nextEvent} from './events.js';
import {combat,moveReg,startRaid} from './combat.js';
import {newPriest,priestStep} from './priest.js';
import {fameStep,tavern} from './koebes.js';
import {quests} from './quests.js';
import {paintCell} from './commands.js';
import {strassen} from './path.js';

/* ---------- Neues Spiel ---------- */
export function newGame(){
 const m=genMap();
 setG({v:VERSION,time:0,sp:1,paused:0,nid:1,mapV:1,tt:m.tt,bt:m.tt.slice(),ta:m.ta,tb:new Array(W*H).fill(0),zn:new Array(W*H).fill(0),fl:new Array(W*H).fill(0),
  st:{wood:150,clay:0,stone:15,grain:0,fish:40,bread:0,pottery:0,roman:0,beer:0},blds:[],regs:[],trips:[],roles:[],qs:{},rep:{},qst:{},km:50,fame:30,pr:null,
  val:{food:1,health:0,safety:0,joy:0,happy:1,work:1},dem:1,hunger:0,ms:{},era:0,evs:{},evT:240,evLast:'',wave:0,cowT:600,
  t1:0,t10:0,ev:[],tch:[],flc:0,bch:new Set(),bdel:[],newTrips:[]});
 setIDX(new Map());
 /* Startsiedlung der Ubier auf der Terrasse */
 const X=48+OFF,Y=42+OFF;
 addB('lager',X,Y);
 for(let x=X-4;x<=X+6;x++)paintCell('road',x,Y+2,true);
 for(let y=Y-3;y<=Y+7;y++)paintCell('road',X+3,y,true);
 for(let y=Y+3;y<=Y+5;y++)for(let x=X-4;x<=X+2;x++)paintCell('zone',x,y,true);
 for(const [x,y] of [[X-3,Y+3],[X-1,Y+3],[X+1,Y+3]]){const h=addB('hut',x,y);h.res=4}
 G.pr=newPriest();
 return G;
}
/* ---------- ein Simulationsschritt ---------- */
export function tick(state){
 use(state);if(G.paused)return;
 const dt=DT*G.sp;G.time+=dt;
 for(const b of [...G.blds])if(IDX.has(b.id))produce(b,dt);
 /* angekommene Träger */
 for(const t of G.trips)if(G.time>=t.t0+t.dur){
  t.done=1;
  if(t.kind==='out')G.st[t.g]+=t.a;
  else{const b=E(t.to);if(b){b.inp[t.g]=(b.inp[t.g]||0)+t.a;if(--b.fetch<0)b.fetch=0}}
 }
 G.trips=G.trips.filter(t=>!t.done);
 for(const r of [...G.regs])if(r.men>0)moveReg(r,dt);
 combat(dt);flood(dt);
 priestStep(dt);for(const b of G.blds)if(kneipe(b.k))tavern(b,dt);
 if((G.t1+=dt)>=1){G.t1=0;staff();houses(1);strassen(1);fameStep();milestones();quests()}
 if((G.t10+=dt)>=10){G.t10=0;eat()}
 if(Math.floor(G.time/2.5)!==Math.floor((G.time-dt)/2.5))immigrate();
 if(G.time>=G.evT)nextEvent();
 if(G.evs.raidAt&&G.time>=G.evs.raidAt)startRaid();
 if(G.evs.trader&&G.evs.trader<G.time){G.evs.trader=0;say('🍷 Der Händler zieht weiter.')}
 if((G.kbT=(G.kbT??200)-dt)<=0){G.kbT=rnd(180,360);if(G.blds.some(b=>kneipe(b.k)&&b.wk))say('🍺 Köbes: „'+KOEBES[(Math.random()*KOEBES.length)|0]+'“')}
 if((G.cowT-=dt)<=0){G.cowT=rnd(500,900);say(G.wallN?'🐄 Eine Kuh ist auf den Wall geklettert und muht Richtung Deutz. Niemand weiß, warum.':'🐄 Muuuh. Eine Kuh bestaunt den Rhein. Sie wird hier noch lange bleiben.')}
}
