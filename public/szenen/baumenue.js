/* Baumenü: Gebäude-Liste offen. Gebäude wählen → Leiste bleibt offen, ✕ schließt alles, Tippen neben die Liste auch */
export default {titel:'Baumenü: bleibt offen, ✕ schließt',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){G.st.wood=400;G.st.clay=400},
 async los(a){const l=a.bau('lager');if(l)a.focus(l.x,l.y);a.menue('build')}};
