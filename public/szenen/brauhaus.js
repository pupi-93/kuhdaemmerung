/* Drei Brauhäuser, jedes schwerer als das davor; Theke des ersten offen. „Schicht starten“ ist sofort bereit. */
import {stelleBrauhaus} from './schicht.js';
export default {titel:'Brauhaus',stand:'CCAA-2026-12-16',rolle:'koebes',vorher(G){for(let i=0;i<3;i++)stelleBrauhaus(G)},
 async los(a){a.waehle('brauhaus');await a.warte(400);a.theke()}};
