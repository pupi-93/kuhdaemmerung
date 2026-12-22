/* Brauhaus: eine Schicht als Köbes, Kneipe von oben. Gäste kommen gleich rein. &haus=1…6 wählt das Brauhaus. */
import {command,siteErr} from '../sim.js';
/* Brauhaus auf den ersten freien Platz am Speicher stellen, Lager füllen */
export function stelleBrauhaus(G){
 Object.assign(G.st,{wood:G.st.wood+80,clay:G.st.clay+40,stone:G.st.stone+20,beer:Math.max(G.st.beer,8),bread:Math.max(G.st.bread,6),fish:Math.max(G.st.fish,4),grain:Math.max(G.st.grain,60)});
 const l=G.blds.find(b=>b.k==='lager');
 for(let r=2;r<40;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&!siteErr(G.tt,G.tb,G.fl,'brauhaus',l.x+i,l.y+j)){
  command(G,0,{c:'build',k:'brauhaus',x:l.x+i,y:l.y+j},[true]);const b=G.blds.at(-1);if(b.k==='brauhaus'){b.wk=5;return b}}
}
export default {titel:'Schicht im Brauhaus',stand:'CCAA-2026-12-16',rolle:'koebes',vorher(G){const nr=Math.min(6,+new URLSearchParams(location.search).get('haus')||1);for(let i=0;i<nr;i++)stelleBrauhaus(G)},
 async los(a){
  const nr=+new URLSearchParams(location.search).get('haus')||1,b=[...a.C.BL.values()].filter(b=>b.k==='brauhaus')[Math.min(6,nr)-1];const {schichtStart}=await import('../client/brauhaus.js');await schichtStart(b.id);
 }};
