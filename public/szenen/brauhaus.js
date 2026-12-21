/* Brauhaus: steht neben dem Lager, Theke offen. „Schicht starten“ ist sofort bereit. */
import {stelleBrauhaus} from './schicht.js';
export default {titel:'Brauhaus',stand:'CCAA-2026-12-16',rolle:'koebes',vorher:stelleBrauhaus,
 async los(a){a.waehle('brauhaus');await a.warte(400);a.theke()}};
