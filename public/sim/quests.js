/* Ewig Kölle – Aufgaben je Rolle. */
import {kneipe,BRIDGE,BUILD,GATE,RK,ROAD,ROLES,WALL,costStr} from './data.js';
import {G,pop,qv,say} from './state.js';
import {tavern} from './koebes.js';
import {kampagne} from './kampagne.js';

/* ---------- Aufgaben je Rolle (gehören der Rolle, nicht dem Spieler) ---------- */
export const cntB=k=>G.blds.filter(b=>b.k===k).length;
const kn=()=>G.blds.some(b=>kneipe(b.k));
export const cntT=(...t)=>G.tt.reduce((n,v)=>n+(t.includes(v)?1:0),0);
export const huts=()=>G.blds.filter(b=>b.k==='hut');
export const newB=(r,list)=>({r,t:q=>`Baue ${BUILD[q.a].i} ${BUILD[q.a].n}`,m:q=>cntB(q.a),mk:()=>{const a=list.find(k=>!cntB(k)&&(k!=='altar'||G.st.roman>=20));return a&&{a,n:1}},rw:{wood:30,stone:10}});
export const up=(v,s)=>(Math.floor(v/s)+1)*s;
export const QUEST={
 b_new:newB('bau',['fisher','wood','farm','bakery','clay','quarry','potter']),
 b_road:{r:'bau',t:q=>`Lege ${q.n} Felder Weg`,m:()=>cntT(ROAD,BRIDGE,GATE),mk:()=>({n:12}),rw:{wood:25}},
 b_pop:{r:'bau',abs:1,t:q=>`Bringe Köln auf ${q.n} Einwohner`,m:()=>pop(),mk:()=>({n:up(pop(),40)}),rw:{fish:30,wood:30}},
 b_lv:{r:'bau',abs:1,t:q=>`${q.n} Häuser auf Stufe Langhaus`,m:()=>huts().filter(b=>b.lv>=1).length,mk:()=>huts().length>=4&&{n:huts().filter(b=>b.lv>=1).length+2},rw:{clay:20,stone:10}},
 h_new:newB('handel',['market','harbor']),
 h_trade:{r:'handel',t:q=>`Handle ${q.n}× mit dem römischen Händler`,m:()=>qv('trade'),mk:()=>(cntB('market')||cntB('harbor'))&&{n:2},rw:{stone:20}},
 h_food:{r:'handel',abs:1,t:q=>`Lagere ${q.n} Nahrung (🐟 + 🍞)`,m:()=>G.st.fish+G.st.bread,mk:()=>({n:up(Math.max(G.st.fish+G.st.bread,pop()*.6),20)}),rw:{wood:40}},
 h_pot:{r:'handel',abs:1,t:q=>`Lagere ${q.n} 🏺 Keramik`,m:()=>G.st.pottery,mk:()=>cntB('potter')&&{n:up(G.st.pottery,10)},rw:{roman:4}},
 f_new:newB('feld',['watch']),
 f_wall:{r:'feld',t:q=>`Ziehe ${q.n} Felder Holz-Erd-Wall`,m:()=>cntT(WALL,GATE),mk:()=>!G.ms.wall&&pop()>=30&&{n:10},rw:{wood:30,stone:10}},
 f_reg:{r:'feld',t:()=>'Stelle ein Regiment auf',m:()=>qv('recruit'),mk:()=>cntB('watch')&&pop()>=32&&{n:1},rw:{fish:30}},
 f_kill:{r:'feld',t:()=>'Schlage einen Kriegerhaufen der Germanen',m:()=>qv('kill'),mk:()=>pop()>=40&&{n:1},rw:{stone:30,roman:3}},
 f_safe:{r:'feld',abs:1,t:q=>`Sicherheit für ${q.n} % der Häuser`,m:()=>Math.round(G.val.safety*100),mk:()=>cntB('watch')&&G.val.safety<.95&&{n:Math.min(100,up(G.val.safety*100,20))},rw:{wood:30}},
 p_bless:{r:'priester',t:q=>`Segne ${q.n} Häuser`,m:()=>qv('bless'),mk:()=>({n:4}),rw:{fish:20,clay:10}},
 p_heal:{r:'priester',t:q=>`Heile ${q.n} Soldaten`,m:()=>qv('heal'),mk:()=>G.regs.some(r=>r.side===0)&&{n:4},rw:{stone:15}},
 p_new:newB('priester',['well','altar']),
 p_water:{r:'priester',abs:1,t:q=>`Wasser für ${q.n} % der Häuser`,m:()=>Math.round(G.val.health*100),mk:()=>cntB('well')&&G.val.health<.95&&{n:Math.min(100,up(G.val.health*100,20))},rw:{clay:15}},
 k_new:newB('koebes',['tavern','brauhaus']),
 k_serve:{r:'koebes',t:q=>`Bediene ${q.n} Gäste`,m:()=>qv('serve'),mk:()=>kn()&&{n:5},rw:{grain:15,wood:15}},
 k_streak:{r:'koebes',abs:1,t:q=>`${q.n} Gäste in Folge richtig bedienen`,m:()=>qv('streak'),mk:()=>kn()&&{n:4},rw:{roman:3}},
 k_krone:{r:'koebes',t:q=>`Zapfe ${q.n} Kölsch mit schönem Krönchen`,m:()=>qv('krone'),mk:()=>kn()&&{n:4},rw:{wood:20,clay:10}},
 k_runde:{r:'koebes',t:()=>'Schmeiß eine Runde',m:()=>qv('runde'),mk:()=>kn()&&{n:1},rw:{grain:20}},
 k_fame:{r:'koebes',abs:1,t:q=>`Bring Kölns ⭐ Beliebtheit auf ${q.n} %`,m:()=>Math.round(G.fame),mk:()=>kn()&&G.fame<95&&{n:Math.min(100,up(G.fame,15))},rw:{roman:4,wood:20}},
 k_beer:{r:'koebes',abs:1,t:q=>`Lagere ${q.n} 🍺 Bier`,m:()=>G.st.beer,mk:()=>kn()&&{n:up(G.st.beer,10)},rw:{fish:25}},
 /* Jäger (Jagd-Minigame, sim/jagdgang.js) */
 j_new:newB('jaeger',['jaeger','schneider']),
 j_tiere:{r:'jaeger',t:q=>`Erlege ${q.n} Tiere bei der Jagd`,m:()=>qv('jagd'),mk:()=>cntB('jaeger')&&{n:10},rw:{wood:30}},
 j_hirsch:{r:'jaeger',t:q=>`Erlege ${q.n} Hirsche`,m:()=>qv('jagd_hirsch'),mk:()=>cntB('jaeger')&&{n:3},rw:{stone:20}},
 j_tief:{r:'jaeger',abs:1,t:q=>`Dringe bis Tiefe ${q.n} in den Wald vor`,m:()=>((G.jrek||{}).tiefe||[0])[0],mk:()=>cntB('jaeger')&&((G.jrek||{}).tiefe||[0])[0]<6&&{n:((G.jrek||{}).tiefe||[0])[0]+1},rw:{roman:3}},
 j_fell:{r:'jaeger',abs:1,t:q=>`Lagere ${q.n} 🦊 Felle`,m:()=>G.st.fell||0,mk:()=>cntB('jaeger')&&{n:up(G.st.fell||0,5)},rw:{grain:20}},
 j_wolf:{r:'jaeger',t:()=>'Vertreibe das Wolfsrudel',m:()=>qv('wolfweg'),mk:()=>G.wolf&&{n:1},rw:{fish:20,stone:10}}
};
export const QK=Object.keys(QUEST);
export const qCur=q=>Math.max(0,Math.floor(QUEST[q.k].m(q)-q.b));
export function quests(){
 kampagne();
 for(const r of RK){
  const L=G.qs[r]=(G.qs[r]||[]).filter(q=>QUEST[q.k]);
  for(const q of [...L])if(qCur(q)>=q.n){
   L.splice(L.indexOf(q),1);for(const [k,v] of Object.entries(QUEST[q.k].rw))G.st[k]+=v;G.rep[r]=(G.rep[r]||0)+1;
   say(`✅ ${ROLES[r].i} ${ROLES[r].n}: ${QUEST[q.k].t(q)} – Belohnung ${costStr(QUEST[q.k].rw)}`);
  }
  if(L.length<2){
   const c=QK.filter(k=>QUEST[k].r===r&&!L.some(q=>q.k===k)).map(k=>[k,QUEST[k].mk()]).filter(x=>x[1]&&!(QUEST[x[0]].abs&&QUEST[x[0]].m(x[1])>=x[1].n));
   if(c.length){const [k,o]=c[Math.random()*c.length|0],q={k,a:o.a,n:o.n,b:0};if(!QUEST[k].abs)q.b=QUEST[k].m(q);L.push(q)}
  }
 }
}
