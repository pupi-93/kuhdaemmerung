/* Halten am Gebäude: Aktionen kreisen um den Finger. Ohne Auswahl bleibt nur die Karte. */
export default {titel:'Gebäude halten: Aktionen am Finger',stand:'CCAA-2026-12-16',rolle:'bau',
 async los(a){const l=a.bau('lager')||[...a.C.BL.values()][0];if(l)a.waehle(l.k==='lager'?'lager':l.k)}};
