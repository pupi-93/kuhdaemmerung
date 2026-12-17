import {showGoals} from '../client/screens.js';
export default {titel:'Kampagne: Rückblick',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){G.era=1;const t=G.time;
  G.camp={st:1,h:Array.from({length:60},(_,i)=>Math.round(120+i*i*.2+i*8)),t0:t-60*30,d:30,fz:0,end:0,
   m:[[t-1500,'f'],[t-1200,'m'],[t-900,'r'],[t-700,'h'],[t-400,'e'],[t-200,'b']]}},
 async los(a){showGoals();await a.warte(300);document.querySelector('[data-tab=rueck]').click()}};
