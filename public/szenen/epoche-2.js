/* Epoche 2 läuft: Endstand Episode 1, Epoche-Text und danach die neuen Ziele (Meilensteine der Colonia). */
import {showHist} from '../client/screens.js';
export default {titel:'Epoche 2: die neuen Ziele',stand:'episode-1-ende',rolle:'bau',
 async los(a){showHist('agrippina');await a.warte(300);document.getElementById('histOk').click()}};
