/* Ewig Kölle – ein Thema (Baustil) je Epoche. Stelle = G.era, Inhalt: Gebäude k → fn(b,o,h).
   Fehlt ein Gebäude im Thema, gilt das der Epoche davor, am Ende die Grundzeichnung in render.js (Ubier).
   Neue Epoche: Datei draw/<epoche>.js anlegen und hier eintragen. Wohnhäuser wandeln sich über ihre Stufe (lv), nicht über das Thema. */
import {DRAW_CCAA} from './ccaa.js';
const THEMEN=[
 {},         /* 0: Ubier – Holz, Flechtwerk, Stroh */
 DRAW_CCAA,  /* 1: Colonia – Putz, Ziegel, Säulen */
 {}          /* 2: Colonia vollendet – wie 1 */
];
/* laufende Epoche, gesetzt mit jedem Schnappschuss (client/sync.js) */
export const THEMA={era:0};
export function themaBild(k){
 for(let e=Math.min(THEMA.era,THEMEN.length-1);e>=0;e--)if(THEMEN[e][k])return THEMEN[e][k];
 return null;
}
