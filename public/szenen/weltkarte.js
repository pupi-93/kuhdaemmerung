/* Weltkarte des Rheinlands: öffnet die Karte und wählt ein Germanenlager */
import {openWelt} from '../client/weltkarte.js';
export default {titel:'Weltkarte: das Rheinland',stand:'episode-1-ende',rolle:'feld',vorher(G){G.evT=G.time+600},async los(a){openWelt('l_sieg');await a.warte(300)}};
