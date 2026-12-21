/* Schänke: eine Schicht als Köbes, Kneipe von oben. Gäste kommen gleich rein. */
export default {titel:'Schicht in der Schänke',stand:'CCAA-2026-12-16',rolle:'koebes',
 vorher(G){G.st.beer=Math.max(G.st.beer,8);G.st.bread=Math.max(G.st.bread,6);G.st.wild=Math.max(G.st.wild,4)},
 async los(a){
  const b=a.bau('tavern');const {schichtStart}=await import('../client/theke.js');await schichtStart(b.id);
  a.C.schicht.S.spawn=.3;
 }};
