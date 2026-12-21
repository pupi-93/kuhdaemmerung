export default {
 titel:'Spüle und Küche',
 stand:'CCAA-2026-12-16',
 rolle:'koebes',
 vorher(G){const t=G.blds.find(b=>b.k==='tavern');if(t){t.dreck=3;t.glas=3;t.teller={bread:1,fish:0};t.kochen=[{d:'fish',t:7}]}},
 los(a){a.theke()}
};
