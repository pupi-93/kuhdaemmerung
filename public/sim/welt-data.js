/* Ewig Kölle – Weltkarte: alle Daten und Balancing-Werte (Orte, Laufzeiten). Entscheidungen: docs/WELTKARTE.md */

/* Gitter 100×100, Norden oben, 1 Feld ≈ 2,5 km, Köln in der Mitte (50|50). Lage aus den echten Koordinaten gerundet. */
export const WELT=100;
export const HEIM='koeln';
/* art: stadt = gehört den Spielern, dorf = neutraler Ort, lager = Germanen. stamm: siehe RAIDK in data.js, d = Text beim Antippen, kurz = Name auf der Karte */
export const ORTE={
 koeln:{n:'Köln',art:'stadt',x:50,y:50},
 bonn:{n:'Bonn',rom:'Bonna',art:'dorf',x:54,y:59,d:'Auch hier siedeln Ubier. Um 35 n. Chr. entsteht am Rhein ein großes Legionslager.'},
 neuss:{n:'Neuss',rom:'Novaesium',art:'dorf',x:42,y:38,d:'Ab 16 v. Chr. lagern hier römische Legionen, dort, wo die Erft in den Rhein fließt.'},
 xanten:{n:'Xanten',rom:'Vetera',art:'dorf',x:36,y:18,d:'Das Lager Vetera liegt der Lippe gegenüber: Von hier ziehen die Legionen nach Germanien. Später wächst daneben die Colonia Ulpia Traiana.'},
 koblenz:{n:'Koblenz',rom:'Confluentes',art:'dorf',x:68,y:76,d:'Confluentes, „die Zusammenfließenden“: Ein kleines Kastell bewacht die Mündung der Mosel in den Rhein.'},
 andernach:{n:'Andernach',rom:'Antunnacum',art:'dorf',x:62,y:72,d:'Vom Hafen Antunnacum gehen Mühlsteine und Tuff aus der Eifel den Rhein hinab.'},
 remagen:{n:'Remagen',rom:'Rigomagus',art:'dorf',x:58,y:66,d:'Rigomagus ist ein keltischer Name. Ein Kastell der Hilfstruppen sichert hier die Straße am Rhein.'},
 gellep:{n:'Krefeld-Gellep',rom:'Gelduba',art:'dorf',x:42,y:33,d:'Ein kleines Dorf am Rhein. Im Bataveraufstand 69 n. Chr. wird hier heftig gekämpft.'},
 juelich:{n:'Jülich',rom:'Iuliacum',art:'dorf',x:33,y:51,d:'Straßendorf am Übergang über die Rur, an der großen Straße von Köln nach Gallien.'},
 zuelpich:{n:'Zülpich',rom:'Tolbiacum',art:'dorf',x:41,y:61,d:'Straßenknoten vor der Eifel, an der Straße von Trier nach Köln. Die Thermen von Tolbiacum sind heute ein Museum.'},
 l_sieg:{n:'Lager an der Sieg',kurz:'Sieg',art:'lager',stamm:'sug',x:58,y:57},
 l_wupper:{n:'Lager an der Wupper',kurz:'Wupper',art:'lager',stamm:'sug',x:54,y:41},
 l_ruhr:{n:'Lager an der Ruhr',kurz:'Ruhr',art:'lager',stamm:'sug',x:48,y:30},
 l_lippe:{n:'Lager an der Lippe',kurz:'Lippe',art:'lager',stamm:'sug',x:46,y:18}
};
/* Sekunden je Feld (Weltuhr). Fußvolk: nahes Lager gut 1 Min., Bonn 1, Koblenz 4, Xanten 4 Min. Ein Zug ist so schnell wie sein langsamster Teil. */
export const TEMPO={spaeher:3,reiter:4,fuss:7,karren:9};
export const ZUG_MIN=10; /* kein Zug ist kürzer (s) */
/* Text für alle Lager eines Stammes (die genauen Plätze sind erfunden) */
export const STAMM={sug:'Die Sugambrer leben zwischen Lippe und Sieg im freien Germanien. Immer wieder setzen sie über den Rhein und plündern.'};
