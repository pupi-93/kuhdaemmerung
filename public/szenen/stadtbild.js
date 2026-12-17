/* Stadtbild: Endstand Episode 1 in der Römerzeit, Umrisse der festen Bauplätze und der Mauerlinie, Baumeister wählt das Praetorium. */
import {cam} from '../client/view.js';
export default {titel:'Stadtbild: feste Bauplätze der Wahrzeichen',stand:'episode-1-ende',rolle:'bau',
 vorher(G){G.era=1;Object.assign(G.st,{stone:3000,glass:50,roman:50})},
 async los(a){await a.warte(200);a.focus(34+48,38+48);cam.z=.42}};
