/* Ewig Kölle – Weltkarte: alle Daten und Balancing-Werte (Orte, Laufzeiten, Handel, Spähen). Entscheidungen: docs/WELTKARTE.md */

/* Gitter 100×100, Norden oben, 1 Feld ≈ 2,5 km, Köln in der Mitte (50|50). Lage aus den echten Koordinaten gerundet. */
export const WELT=100;
export const HEIM='koeln';
/* art: stadt = gehört den Spielern, dorf = neutraler Ort, lager = Germanen. stamm: siehe RAIDK in data.js, d = Text beim Antippen, kurz = Name auf der Karte.
   tausch: je Karren gib → nimm bei Kurs 100 %, era = erst ab der Colonia. Weite Wege lohnen mehr */
export const ORTE={
 koeln:{n:'Köln',art:'stadt',x:50,y:50},
 bonn:{n:'Bonn',rom:'Bonna',art:'dorf',x:54,y:59,d:'Auch hier siedeln Ubier. Um 35 n. Chr. entsteht am Rhein ein großes Legionslager.',
  tausch:[{gib:{fish:20},nimm:{wood:26}},{gib:{bread:20},nimm:{wood:34}}]},
 neuss:{n:'Neuss',rom:'Novaesium',art:'dorf',x:42,y:38,d:'Ab 16 v. Chr. lagern hier römische Legionen, dort, wo die Erft in den Rhein fließt.',
  tausch:[{gib:{grain:20},nimm:{clay:22}},{gib:{beer:10},nimm:{clay:22}}]},
 xanten:{n:'Xanten',rom:'Vetera',art:'dorf',x:36,y:18,d:'Das Lager Vetera liegt der Lippe gegenüber: Von hier ziehen die Legionen nach Germanien. Später wächst daneben die Colonia Ulpia Traiana.',
  tausch:[{gib:{pottery:12},nimm:{roman:18}},{gib:{fell:6},nimm:{roman:18}},{gib:{kleid:5},nimm:{oil:18},era:1}]},
 koblenz:{n:'Koblenz',rom:'Confluentes',art:'dorf',x:68,y:76,d:'Confluentes, „die Zusammenfließenden“: Ein kleines Kastell bewacht die Mündung der Mosel in den Rhein.',
  tausch:[{gib:{grain:20},nimm:{stone:28}},{gib:{pottery:12},nimm:{wine:20},era:1},{gib:{glass:8},nimm:{wine:22},era:1}]},
 andernach:{n:'Andernach',rom:'Antunnacum',art:'dorf',x:62,y:72,d:'Vom Hafen Antunnacum gehen Mühlsteine und Tuff aus der Eifel den Rhein hinab.',
  tausch:[{gib:{grain:20},nimm:{stone:24}},{gib:{wood:24},nimm:{stone:22}}]},
 remagen:{n:'Remagen',rom:'Rigomagus',art:'dorf',x:58,y:66,d:'Rigomagus ist ein keltischer Name. Ein Kastell der Hilfstruppen sichert hier die Straße am Rhein.',
  tausch:[{gib:{fish:20},nimm:{stone:18}},{gib:{bread:20},nimm:{stone:24}}]},
 gellep:{n:'Krefeld-Gellep',rom:'Gelduba',art:'dorf',x:42,y:33,d:'Ein kleines Dorf am Rhein. Im Bataveraufstand 69 n. Chr. wird hier heftig gekämpft.',
  tausch:[{gib:{wood:20},nimm:{fish:26}},{gib:{pottery:10},nimm:{fish:36}}]},
 juelich:{n:'Jülich',rom:'Iuliacum',art:'dorf',x:33,y:51,d:'Straßendorf am Übergang über die Rur, an der großen Straße von Köln nach Gallien.',
  tausch:[{gib:{wood:20},nimm:{grain:26}},{gib:{pottery:10},nimm:{grain:38}}]},
 zuelpich:{n:'Zülpich',rom:'Tolbiacum',art:'dorf',x:41,y:61,d:'Straßenknoten vor der Eifel, an der Straße von Trier nach Köln. Die Thermen von Tolbiacum sind heute ein Museum.',
  tausch:[{gib:{fish:20},nimm:{grain:28}},{gib:{fell:5},nimm:{grain:32}}]},
 l_sieg:{n:'Lager an der Sieg',kurz:'Sieg',art:'lager',stamm:'sug',x:58,y:57},
 l_wupper:{n:'Lager an der Wupper',kurz:'Wupper',art:'lager',stamm:'sug',x:54,y:41},
 l_ruhr:{n:'Lager an der Ruhr',kurz:'Ruhr',art:'lager',stamm:'sug',x:48,y:30},
 l_lippe:{n:'Lager an der Lippe',kurz:'Lippe',art:'lager',stamm:'sug',x:46,y:18}
};
/* Sekunden je Feld (Weltuhr). Fußvolk: nahes Lager gut 1 Min., Bonn 1, Koblenz 4, Xanten 4 Min. Ein Zug ist so schnell wie sein langsamster Teil. */
export const TEMPO={spaeher:3,reiter:4,fuss:7,karren:9};
export const ZUG_MIN=10; /* kein Zug ist kürzer (s) */
/* Handel: Karren von Köln, mehr mit diesen Gebäuden. Der Kurs eines Ortes gilt nur eine Weile (s) und ist erst bekannt, wenn jemand dort war */
export const KARREN={basis:2,plus:{market:2,harbor:2}};
export const KURS={min:.75,max:1.4,dauer:[720,1080]};
/* Spähen: Proviant je Späher, höchstens so viele gleichzeitig */
export const SPAEH={cost:{fish:5},max:2};
/* Germanenlager. groesse × Stärke eines Überfalls = Besatzung (mindestens min), ab der Colonia × era. erholung = s von leer bis voll,
   ab dieser Stärke (0–1) kommen wieder Überfälle. beute je Krieger */
export const LAGER={groesse:{l_sieg:1,l_wupper:1.1,l_ruhr:1.5,l_lippe:2.2},min:{l_sieg:18,l_wupper:22,l_ruhr:36,l_lippe:60},era:2,erholung:1800,ab:.35,beute:{wood:1,grain:1.2,fell:.2,roman:.25}};
/* Kampf um ein Lager: palisade stärkt die Verteidiger, pluendern = so viel ihrer Kraft genügt zum Plündern, last = Beute je Mann, glueck ±10 % */
export const KAMPF={palisade:1.15,pluendern:.6,glueck:.1,reiter:{angriff:1,pluendern:1.4},last:{fuss:2,reiter:3}};
export const ZIEL={n:'Alle Lager am rechten Ufer besiegen',lohn:{roman:20,stone:100,wood:100}};
export const BERICHTE=20; /* so viele Berichte bleiben */
export const STAMMN={sug:'Sugambrer'};
/* Text für alle Lager eines Stammes (die genauen Plätze sind erfunden) */
export const STAMM={sug:'Die Sugambrer leben zwischen Lippe und Sieg im freien Germanien. Immer wieder setzen sie über den Rhein und plündern.'};
