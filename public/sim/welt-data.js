/* Ewig Kölle – Weltkarte: alle Daten und Balancing-Werte (Orte, Laufzeiten). Entscheidungen: docs/WELTKARTE.md */

/* Gitter 100×100, Norden oben, 1 Feld ≈ 2,5 km, Köln in der Mitte (50|50). Lage aus den echten Koordinaten gerundet. */
export const WELT=100;
export const HEIM='koeln';
/* art: stadt = gehört den Spielern, dorf = neutraler Ort, lager = Germanen. stamm: siehe RAIDK in data.js */
export const ORTE={
 koeln:{n:'Köln',art:'stadt',x:50,y:50},
 bonn:{n:'Bonn',rom:'Bonna',art:'dorf',x:54,y:59},
 neuss:{n:'Neuss',rom:'Novaesium',art:'dorf',x:42,y:38},
 xanten:{n:'Xanten',rom:'Vetera',art:'dorf',x:36,y:18},
 koblenz:{n:'Koblenz',rom:'Confluentes',art:'dorf',x:68,y:76},
 andernach:{n:'Andernach',rom:'Antunnacum',art:'dorf',x:62,y:72},
 remagen:{n:'Remagen',rom:'Rigomagus',art:'dorf',x:58,y:66},
 gellep:{n:'Krefeld-Gellep',rom:'Gelduba',art:'dorf',x:42,y:33},
 juelich:{n:'Jülich',rom:'Iuliacum',art:'dorf',x:33,y:51},
 zuelpich:{n:'Zülpich',rom:'Tolbiacum',art:'dorf',x:41,y:61},
 l_sieg:{n:'Lager an der Sieg',art:'lager',stamm:'sug',x:58,y:57},
 l_wupper:{n:'Lager an der Wupper',art:'lager',stamm:'sug',x:54,y:41},
 l_ruhr:{n:'Lager an der Ruhr',art:'lager',stamm:'sug',x:48,y:30},
 l_lippe:{n:'Lager an der Lippe',art:'lager',stamm:'sug',x:46,y:18}
};
/* Sekunden je Feld (Weltuhr). Fußvolk: nahes Lager gut 1 Min., Bonn 1, Koblenz 4, Xanten 4 Min. Ein Zug ist so schnell wie sein langsamster Teil. */
export const TEMPO={spaeher:3,reiter:4,fuss:7,karren:9};
export const ZUG_MIN=10; /* kein Zug ist kürzer (s) */
