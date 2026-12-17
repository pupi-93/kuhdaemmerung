export default {titel:'Germanen-Überfall',stand:'CCAA-2026-12-16',rolle:'feld',
 vorher(G){G.evs.raidAt=G.time+2},
 async los(a){await a.warte(2500);const g=[...a.C.S.regs.values()].find(r=>r.side===1);if(g)a.focus(g.x,g.y)}};
