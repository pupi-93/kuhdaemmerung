/* Episode 2: Bildknöpfe. Freie Fläche neben dem Speicher wird „angetippt“ – unten erscheint die Bau-Auswahl für genau diese Stelle. */
import {openSpot} from '../client/panel.js';
export default {titel:'Freie Fläche antippen: hier bauen',stand:'CCAA-2026-12-16',rolle:'bau',
 async los(a){
  const l=a.bau('lager')||[...a.C.BL.values()][0];if(!l)return;
  for(let r=2;r<14;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.max(Math.abs(dx),Math.abs(dy))===r&&openSpot(l.x+dx,l.y+dy)){a.focus(l.x+dx,l.y+dy);return}
 }};
