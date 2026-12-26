/* Ewig Kölle – Daten: Karte, Waren, Rollen, Gebäude, Texte, kleine Hilfen. Keine Abhängigkeiten. */
import {pop} from './state.js';
import {cost} from './path.js';
import {flood} from './events.js';
import {tavern} from './koebes.js';

export const W=192,H=192,DT=0.05,VERSION=6,SEASON=45,YEAR=SEASON*4;
export const GRASS=0,AUE=1,FOREST=2,CLAY=3,STONE=4,WATER=5,BACH=6,FORD=7,ROAD=8,BRIDGE=9,WALL=10,GATE=11,DIKE=12;
export const SEAS=['🌱 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'];
export const GOODS=['wood','clay','stone','grain','fish','bread','pottery','roman','beer','wine','oil','glass','wild','fell','kleid'];
export const ICON={wood:'🪵',clay:'🧱',stone:'🪨',grain:'🌾',fish:'🐟',bread:'🍞',pottery:'🏺',roman:'🍷',beer:'🍺',wine:'🍇',oil:'🫒',glass:'🫙',wild:'🍖',fell:'🦊',kleid:'👕'};
export const GNAME={wood:'Holz',clay:'Lehm',stone:'Stein',grain:'Getreide',fish:'Fisch',bread:'Brot',pottery:'Keramik',roman:'Römische Waren',beer:'Bier (Cervesia)',wine:'Wein',oil:'Olivenöl',glass:'Glas',wild:'Wild',fell:'Felle',kleid:'Kleidung'};
export const ROLES={bau:{n:'Baumeister',i:'📐'},handel:{n:'Händler',i:'⚖️'},feld:{n:'Feldherr',i:'⚔️'},priester:{n:'Priester',i:'🔥'},koebes:{n:'Köbes',i:'🍺'},jaeger:{n:'Jäger',i:'🏹'}};
export const RK=Object.keys(ROLES);
/* Zuständigkeit: nur wer gerade diese Rolle spielt, darf das tun. Wechsel jederzeit. */
export const BROLE={market:'handel',harbor:'handel',watch:'feld',well:'priester',altar:'priester',tavern:'koebes',brauhaus:'koebes',weinhandel:'handel',oelhandel:'handel',nordtor:'feld',roemerturm:'feld',kapitol:'priester',jaeger:'jaeger',schneider:'jaeger',pferdestall:'feld',mauerturm:'feld',falle:'feld'};
/* Kneipen: hier sitzen Gäste. Das Brauhaus ist die größte, nur dort gibt es die Schicht (Minispiel) */
export const kneipe=k=>k==='tavern'||k==='brauhaus';
export const broleOf=k=>BROLE[k]||(k==='wall'?'feld':'bau');
export const roleOf=(roles,p)=>roles&&roles[p]||'bau';
export const roleLock=(roles,p,r)=>roleOf(roles,p)!==r?`Das macht ${ROLES[r].i} ${ROLES[r].n}.`:'';
/* Schänke: Bestellungen der Gäste, jede kostet eine Ware aus dem Speicher */
export const DRINK={beer:['🍺','Cervesia'],roman:['🍷','Wein'],bread:['🍞','Brot'],fish:['🐟','Fisch']};
export const DK=Object.keys(DRINK);
/* Hausstufen (Anno): Bedürfnisse je Stufe. era = ab Epoche (1 = CCAA), eat = Essen je Kopf (Römer kaufen Getreide aus dem Umland zu) */
const N3=['food','health','safety','pottery','joy'];
export const LV=[{n:'Hütte',cap:6,need:['food']},{n:'Langhaus',cap:14,need:['food','health','safety']},{n:'Großes Langhaus',cap:24,need:N3},
 {n:'Domus',cap:40,need:[...N3,'wine','oil'],era:1,eat:.5},{n:'Insula',cap:100,need:[...N3,'wine','oil','glass'],era:1,eat:.35}];
export const LVA=['eine Hütte','ein Langhaus','ein großes Langhaus','eine Domus','eine Insula'];
export const NEEDN={food:'🍞 Nahrung',health:'💧 Wasser',safety:'🛡️ Sicherheit',pottery:'🏺 Keramik',joy:'🍺 Geselligkeit',wine:'🍇 Wein',oil:'🫒 Öl',glass:'🫙 Glas'};
/* Gebäude. jobs = Arbeitsplätze, out/amt/t = Erzeugnis je Durchgang, inp = Zutaten, cov/r = Versorgungsradius */
export const BUILD={
 hut:{n:'Wohnhaus',i:'🛖',s:1,hp:40,auto:1},
 lager:{n:'Speicher',i:'📦',s:2,hp:150,cost:{wood:40},jobs:2,cov:'supply',r:6,d:'Träger bringen alle Waren hierher. Versorgt Häuser in der Nähe'},
 fisher:{n:'Fischer',i:'🐟',s:1,hp:60,cost:{wood:20},jobs:2,out:'fish',amt:3,t:16,need:'water',d:'direkt am Rhein bauen'},
 wood:{n:'Holzfäller',i:'🪓',s:1,hp:60,cost:{wood:10},jobs:2,out:'wood',amt:3,t:14,need:'forest',d:'braucht Wald in der Nähe'},
 farm:{n:'Gehöft',i:'🌾',s:2,hp:80,cost:{wood:30},jobs:4,out:'grain',amt:5,t:20,d:'Getreide. Auf der fruchtbaren Rheinaue +50 %, im Winter Pause'},
 bakery:{n:'Backhaus',i:'🍞',s:1,hp:60,cost:{wood:30,stone:5},jobs:2,inp:{grain:2},out:'bread',amt:4,t:16,d:'2 🌾 → 4 🍞'},
 clay:{n:'Lehmgrube',i:'🟤',s:1,hp:60,cost:{wood:20},jobs:3,out:'clay',amt:3,t:18,need:'clay',d:'braucht Lehmboden in der Nähe'},
 potter:{n:'Töpferei',i:'🏺',s:1,hp:60,cost:{wood:30,clay:10},jobs:3,inp:{clay:2,wood:1},out:'pottery',amt:2,t:20,d:'2 🧱 + 1 🪵 → 2 🏺'},
 quarry:{n:'Steinbruch',i:'⛏️',s:1,hp:80,cost:{wood:30},jobs:4,out:'stone',amt:2,t:22,need:'stone',d:'braucht Tuffstein in der Nähe'},
 tavern:{n:'Schänke',i:'🍺',s:1,hp:60,cost:{wood:30,clay:5},jobs:2,inp:{grain:2},out:'beer',amt:3,t:18,cov:'joy',r:7,d:'2 🌾 → 3 🍺 Cervesia. Geselligkeit im Umkreis, solange Bier im Speicher ist. Hier arbeitet der Köbes'},
 well:{n:'Brunnen',i:'💧',s:1,hp:60,cost:{wood:5,stone:10},cov:'health',r:6,netz:1,d:'Wasser für Häuser im Umkreis. In der Colonia: ohne Anschluss an eine Leitung nur schlechtes Grundwasser (Seuchengefahr)'},
 market:{n:'Marktplatz',i:'⚖️',s:2,hp:80,cost:{wood:40},jobs:2,cov:'supply',r:10,d:'versorgt Häuser im großen Umkreis, Händler kommen hierher'},
 watch:{n:'Wachposten',i:'🛡️',s:1,hp:100,cost:{wood:40},jobs:3,cov:'safety',r:8,d:'Sicherheit im Umkreis. Stellt Regimenter auf'},
 harbor:{n:'Rheinhafen',i:'⚓',s:2,hp:150,cost:{wood:80,stone:20},jobs:4,need:'shore',cov:'supply',r:6,ms:'harbor',d:'Meilenstein. Römische Händler kommen öfter, bessere Preise'},
 altar:{n:'Ara Ubiorum',i:'🔥',s:2,hp:300,cost:{wood:40,stone:60,roman:20},ms:'altar',d:'Meilenstein. Altar für Augustus, braucht römische Waren'},
 /* Epoche 2: Colonia (CCAA) */
 glass:{n:'Glashütte',i:'🫙',s:1,hp:80,cost:{wood:40,stone:20,clay:20},jobs:3,inp:{clay:2,wood:2},out:'glass',amt:3,t:22,d:'2 🧱 + 2 🪵 → 3 🫙 Glas. Kölner Glas war im ganzen Reich begehrt. Insulae brauchen es'},
 weinhandel:{n:'Weinkontor',i:'🍇',s:1,hp:80,cost:{wood:40,stone:20,roman:5},jobs:2,need:'shore',inp:{pottery:2,grain:2},out:'wine',amt:4,t:20,d:'am Rheinufer. Schiffe bringen Wein von der Mosel: 2 🏺 + 2 🌾 → 4 🍇. Für Domus und Insula'},
 oelhandel:{n:'Ölkontor',i:'🫒',s:1,hp:80,cost:{wood:40,stone:20,roman:5},jobs:2,need:'shore',inp:{pottery:2,fish:2},out:'oil',amt:4,t:20,d:'am Rheinufer. Amphoren mit Olivenöl aus Hispanien: 2 🏺 + 2 🐟 → 4 🫒. Für Domus und Insula'},
 thermen:{n:'Thermen',i:'♨️',s:2,hp:200,cost:{stone:100,clay:40,glass:10},jobs:4,cov:'health',r:10,netz:2,d:'Öffentliche Bäder: Wasser für Häuser im großen Umkreis. Brauchen Anschluss an eine Leitung der Eifelwasserleitung'},
 aqua:{n:'Eifelwasserleitung',i:'🌉',s:2,hp:400,cost:{stone:200,clay:60,wood:40},cov:'health',r:8,ms:'aqua',d:'Meilenstein. Aquädukt aus der Eifel mit Wasserturm: sauberes Wasser im Umkreis und für alle Leitungen, die hier anschließen'},
 praet:{n:'Praetorium',i:'🏛️',s:3,hp:500,cost:{stone:250,wood:80,glass:20,roman:20},jobs:6,cov:'safety',r:16,ms:'praet',d:'Meilenstein. Palast des Statthalters am Rhein. Sicherheit im großen Umkreis'},
 nordtor:{n:'Nordtor',i:'🏰',s:2,hp:600,cost:{stone:150,wood:40},ms:'nordtor',d:'Meilenstein mit der Mauer. Steinernes Stadttor, ein Bogen steht heute am Dom'},
 roemerturm:{n:'Römerturm',i:'🗼',s:1,hp:400,cost:{stone:60,clay:20},ms:'roemerturm',d:'Meilenstein mit der Mauer. Runder Eckturm mit Steinmosaik, steht noch heute'},
 kapitol:{n:'Kapitol',i:'🛕',s:2,hp:400,cost:{stone:200,roman:30,wine:20,oil:20},ms:'kapitol',d:'Meilenstein mit Thermen. Tempel für Jupiter, Juno und Minerva auf dem Kapitolshügel. 🍇 Wein und 🫒 Öl liefern Weinkontor und Ölkontor (baut der ⚖️ Händler)'},
 /* Epoche 2: Transport (Straßen-Session). r = Reichweite für Träger, die dort losgehen */
 stall:{n:'Eselstall',i:'🫏',s:1,hp:60,cost:{wood:30,grain:10},jobs:1,r:12,d:'4 Esel: Träger im Umkreis laufen 1,6× so schnell. Frisst 1 🌾 alle 30 s'},
 wagner:{n:'Wagnerei',i:'🛒',s:1,hp:80,cost:{wood:40,stone:15},jobs:2,r:12,d:'3 Karren, nur auf Pflaster und Brücken: 2,5× so schnell. Braucht 1 🪵 alle 30 s'},
 /* Wassernetz und Jagd (sim/wasser.js, sim/jagd.js) */
 leitung:{n:'Wasserleitung',i:'🚰',s:1,hp:20,cost:{stone:1,clay:1},line:1,d:'Führt Wasser von der Eifelwasserleitung zu Brunnen und Thermen, läuft unter Wegen hindurch'},
 jaeger:{n:'Jägerhütte',i:'🏹',s:1,hp:60,cost:{wood:25},jobs:2,out:'wild',amt:3,t:18,need:'forest',jagd:1,d:'am Wald. Wild ist Nahrung, selten gibt es Felle. Das Wild wächst nur langsam nach'},
 schneider:{n:'Schneiderei',i:'🧵',s:1,hp:60,cost:{wood:30,clay:10},jobs:2,inp:{fell:2},out:'kleid',amt:2,t:24,d:'2 🦊 → 2 👕 Kleidung. Häuser ab Langhaus werden zufriedener, Händler zahlen gut'},
 /* Reiterei (Epoche 2) */
 pferdestall:{n:'Pferdestall',i:'🐎',s:2,hp:120,cost:{wood:50,stone:10},jobs:2,d:'Besetzt: zieht aus 3 🌾 je ein Pferd (bis 8). Bei 4 Pferden wird das nächste Regiment am Wachposten ein schnelles Reiter-Regiment'},
 /* Verteidigung an der Mauer: muss an Mauer oder Tor grenzen (Feld mauer) */
 mauerturm:{n:'Mauerturm',i:'🗼',s:1,hp:260,cost:{stone:40,wood:10},mauer:1,d:'mit der Mauer verbunden. Schießt Pfeile auf Germanen in Reichweite, auch ohne Besatzung. Ohne Mauer schießt er nicht'},
 falle:{n:'Baumstamm-Falle',i:'🪵',s:1,hp:90,cost:{wood:30,stone:5},mauer:1,d:'hängt an der Mauer. Auslösen: Baumstämme rollen die Germanen im Umkreis um. Dann lädt sie nach'},
 brauhaus:{n:'Brauhaus',i:'🍻',s:2,hp:150,cost:{wood:80,clay:40,stone:20},jobs:5,inp:{grain:4},out:'beer',amt:10,t:18,cov:'joy',r:12,gast:10,d:'4 🌾 → 10 🍺, füllt das Lager. Jedes weitere ist im Spiel schwerer und bringt mehr Beliebtheit. Größte Kneipe der Stadt, Geselligkeit im großen Umkreis. Nur hier: 🍻 Schicht für 1–4 Spieler'}
};
export const BK=Object.keys(BUILD);
/* Flächen, die man mit dem Finger zieht */
export const PAINT={
 road:{n:'Weg',i:'🛣️',cost:{wood:1},d:'Häuser wachsen nur an Wegen, Träger laufen dort schneller'},
 zone:{n:'Wohnzone',i:'🏠',cost:{},d:'hier ziehen Ubier ein, wenn Nahrung da ist'},
 wall:{n:'Holz-Erd-Wall',i:'🪵',cost:{wood:3},d:'hält Germanen auf. Auf einem Weg wird er zum Tor'},
 dike:{n:'Damm',i:'⛰️',cost:{wood:2},d:'hält das Rheinhochwasser ab'},
 clear:{n:'Abreißen',i:'🧹',cost:{},d:'Gebäude, Wege, Wälle und Zonen entfernen'}
};
export const FORMS={line:{n:'Linie',atk:1,def:1.25,spd:1},wedge:{n:'Keil',atk:1.35,def:.85,spd:1.12}};
export const REG={men:12,cost:{wood:20,fish:15},pop:12};
export const TRADES=[{give:{pottery:5},get:{roman:5}},{give:{grain:10},get:{stone:6}},{give:{fish:10},get:{roman:2}},{give:{wood:20},get:{stone:5}},
 {give:{pottery:6},get:{wine:6}},{give:{grain:12},get:{oil:5}},{give:{glass:4},get:{roman:8}},
 {give:{fell:3},get:{roman:6}},{give:{kleid:3},get:{wine:8}}];
export const EVN={flood:'🌊 Rheinhochwasser',raid:'⚔️ Germanen-Überfall',blight:'🥀 Missernte',trader:'🍷 Römischer Händler'};
/* Der Köbes: Kellner im Kölner Brauhaus. Seine Sprüche (Kölsch) erscheinen, sobald es eine Schänke gibt */
export const KOEBES=[
 'Wat wells do? Kölsch? Dat jitt et eets en 1.900 Johr. Hück jitt et Cervesia.',
 'Wasser? Dat kriss do am Brunne, nit bei mir.',
 'Ich bin hee dä Köbes, nit dinge Kellner!',
 'Ich frog nit, ich bring. Deckel drop, dann es Schluss.',
 'Dä Römer well Wein. Soll hä doch noh Rom jonn.',
 'Et kütt wie et kütt.',
 'Et hätt noch immer jot jejange.',
 'Wat fott es, es fott. Och dat Bier.',
 'Mer muss och jönne künne. Noch e Bier?',
 'Jede Jeck es anders. Ävver all han se Doosch.',
 'Dä Kuh jitt et nix. Die hätt ald Milch.',
 'Bier es och Brot, nur flüssig.',
 'Rheinhochwasser? Dann rück ens e Stück op dr Bank.'
];
export const FEST={cost:{beer:12},dur:90,cool:150};
/* Köbes-Metaspiel: Aktionen an der Theke (Abklingzeit in s) */
export const KACT={verz:{cd:30,m:8},lied:{cd:90,m:15,need:60}};
/* Brauhäuser: jedes neue ist schwerer als das davor (b.nr, ab 1). Name und wie es dort zugeht */
export const BRAUHAUS=[['Em kleine Köbes','gemütlich'],['Zum durstigen Legionär','gut besucht'],['Beim schääle Pitter','voll'],['Em wilde Kranz','rappelvoll'],['Zur letzten Stang','Wahnsinn'],['Em kölsche Himmel','unmöglich, sagt der Köbes']];
export const brau=nr=>{const i=Math.max(1,nr|0||1),q=BRAUHAUS[i-1];return{nr:i,n:q?q[0]:`Brauhaus Nr. ${i}`,wie:(q||BRAUHAUS.at(-1))[1],stufe:'🔥'.repeat(Math.min(i,6))}};
export const SCHICHT={pause:300,wirkt:600,mood:[30,60,75,90],fame:[0,1,2.5,5]}; /* Schänken-Schicht: Pause, Wirkdauer, Stimmung und Beliebtheit je Sterne */
export const KRANZ=11; /* so viele Stangen passen in den Kölschkranz */
export const VERZ=['Wat fott es, es fott.','Et hätt noch immer jot jejange.','Drink doch eine met!','Et kütt wie et kütt.','Jede Jeck es anders.','Wat wellste maache?','Kenne mer nit, bruche mer nit, fott domet!'];
export const FAME=[[85,3],[65,2],[0,1]]; /* ab Beliebtheit → Familien je Zuzug */
export const MSN={wall:'Holz-Erd-Wall (40 Felder)',altar:'Ara Ubiorum',harbor:'Rheinhafen',pop:'1.000 Einwohner'};
export const MSK=Object.keys(MSN);
/* Epoche 2 (CCAA): zählen ab G.era=1, Ziel 10.000 Einwohner */
export const MSN2={mauer:'Römermauer mit Nordtor und Römerturm',aqua:'Eifelwasserleitung',praet:'Praetorium',kapitol:'Kapitol und Thermen',pop2:'10.000 Einwohner'};
export const MSK2=Object.keys(MSN2),POP2=10000,RING2=.9; /* Anteil der Mauerlinie, der Mauer sein muss */
/* Stadtbild: Wahrzeichen an ihren echten Orten, 1 Feld ≈ 25 m. Koordinaten der 192er-Karte (alte 96er + 48). Begründung: docs/STADTBILD.md */
const O=48;
export const MAUER={x0:19+O,y0:26+O,x1:55+O,y1:62+O,n:'Römermauer'}; /* Rechteck 37×37 Felder ≈ 925 m: Ostseite am Rhein, Süden am Duffesbach */
export const SITES={
 nordtor:{x:44+O,y:25+O,n:'Nordmauer am Dom',wall:1},
 roemerturm:{x:19+O,y:26+O,n:'Nordwestecke der Mauer',wall:1},
 praet:{x:52+O,y:39+O,n:'am Rhein, gegenüber der Insel (unter dem Rathaus)'},
 kapitol:{x:49+O,y:57+O,n:'Südostecke auf dem Hügel (St. Maria im Kapitol)'}
};
export const SK=Object.keys(SITES);
/* Feste Bauplätze: welcher Wahrzeichen-Platz liegt auf (x,y)? */
export const siteAt=(x,y)=>SK.find(k=>{const s=SITES[k],n=BUILD[k].s;return x>=s.x&&y>=s.y&&x<s.x+n&&y<s.y+n})||'';
/* Felder der Mauerlinie (Rand des Rechtecks) */
let RING=null;
export function ringCells(){if(RING)return RING;const m=MAUER;RING=[];
 for(let y=m.y0;y<=m.y1;y++)for(let x=m.x0;x<=m.x1;x++)if(x===m.x0||x===m.x1||y===m.y0||y===m.y1)RING.push(y*W+x);return RING}
/* Geschichte: kurze, historisch belegte Texte zu Start, Meilensteinen und Ereignissen */
export const HIST={
 start:['38 v. Chr. – Die Ubier','Der römische Feldherr Marcus Agrippa siedelt den germanischen Stamm der Ubier vom rechten auf das linke Rheinufer um. Auf einer hochwassersicheren Terrasse am Strom entsteht ihr Hauptort: das Oppidum Ubiorum, die Stadt der Ubier. Hier beginnt Köln.'],
 wall:['Der Holz-Erd-Wall','Ein Wall aus Erde und Holzbalken schützt das Oppidum. Auf der anderen Rheinseite leben Stämme wie die Sugambrer, die den romfreundlichen Ubiern feindlich gesinnt sind.'],
 altar:['Ara Ubiorum','Um die Zeitenwende errichten die Römer im Oppidum den Altar der Ubier, ein Kultzentrum für Kaiser Augustus und ganz Germanien. Im Jahr 9 n. Chr. dient hier der Cherusker Segimundus als Priester, bis er zu Arminius überläuft.'],
 harbor:['Der Rheinhafen','Vor der Siedlung liegt eine lang gestreckte Rheininsel. Der ruhige Rheinarm dahinter wird zum Hafen: Hier legen Händler mit Wein, Öl und feiner Keramik aus dem Süden an.'],
 pop:['Tausend Ubier','Das Oppidum ist zur größten Siedlung am Niederrhein gewachsen. Römische Soldaten, Händler und Ubier leben Seite an Seite.'],
 agrippina:['15 n. Chr. – Agrippina','Im Oppidum Ubiorum wird Julia Agrippina geboren, Tochter des Feldherrn Germanicus. Als Frau von Kaiser Claudius erwirkt sie im Jahr 50 n. Chr. für ihren Geburtsort das Stadtrecht: Colonia Claudia Ara Agrippinensium, kurz CCAA. Jetzt beginnt die Römerstadt: Domus und Insula brauchen Wein, Öl und Glas. Ziel: 10.000 Einwohner.'],
 mauer:['Die Römische Stadtmauer','Um 80 n. Chr. umgibt eine fast 4 km lange Steinmauer mit 19 Türmen und 9 Toren die Colonia. Durch das Nordtor lief die Straße nach Novaesium (Neuss); ein Bogen davon steht heute neben dem Dom. An der Nordwestecke steht noch der Römerturm mit seinem Mosaik aus hellem und dunklem Stein.'],
 aqua:['Die Eifelwasserleitung','Fast 100 km lang führt die Leitung kalkhaltiges Quellwasser aus der Eifel nach Köln, meist unterirdisch, am Ende über Bögen. Bis zu 20 Millionen Liter am Tag speisen Brunnen, Thermen und Häuser.'],
 praet:['Das Praetorium','Am Rheinufer residiert der Statthalter der Provinz Niedergermanien in einem prächtigen Palast. Seine Reste liegen heute unter dem Kölner Rathaus und sind zu besichtigen.'],
 kapitol:['Kapitol und Thermen','Auf einer Anhöhe im Süden der Stadt steht der Tempel der drei Staatsgötter Jupiter, Juno und Minerva; an seiner Stelle steht heute St. Maria im Kapitol. In den Thermen treffen sich die Bürger zum Baden und Reden.'],
 pop2:['Zehntausend in der Colonia','Die CCAA ist die größte Stadt am Rhein: Händler, Handwerker, Soldaten und Veteranen wohnen in Domus und mehrstöckigen Insulae. Kölner Glas wird bis nach Rom verkauft.'],
 ccaa:['Colonia vollendet','Mauer, Wasser, Palast und Tempel: Die Colonia Claudia Ara Agrippinensium ist eine römische Großstadt und Hauptstadt der Provinz Niedergermanien. Die nächste Epoche folgt.'],
 flood:['Rheinhochwasser','Schmelzwasser und Regen lassen den Rhein über die Ufer treten. Die Aue steht unter Wasser. Deshalb bauten die Ubier ihre Siedlung auf die höhere Terrasse. Dämme halten das Wasser fern.'],
 raid:['Germanen-Überfall','Krieger der Sugambrer setzen über die Furten des Rheins. Stell Regimenter am Wachposten auf, wähle eine Formation und greif sie von der Seite an.'],
 blight:['Missernte','Nässe und Fäulnis verderben das Getreide auf den Feldern. Wer Vorräte im Speicher hat oder Fisch fängt, kommt durch.'],
 koebes:['Bier bei den Ubiern','Germanen und Kelten brauten Bier aus Gerste und Weizen, die Römer nannten es Cervesia und tranken lieber Wein. Den Köbes gibt es in Köln erst viel später: Er ist der Kellner im Brauhaus, mit blauer Schürze, und sein Name kommt von Jakob. Hier hilft er mit Augenzwinkern schon den Ubiern.'],
 trader:['Römischer Händler','Ein Händler aus dem Süden bietet Wein, Öl und Tuffstein aus der Eifel. Er nimmt Keramik, Getreide, Fisch und Holz.']
};
export const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
export const id=(x,y)=>y*W+x;
export const season=t=>Math.floor(t/SEASON)%4;
export const yearOf=t=>{const y=-38+Math.floor(t/YEAR);return y>=0?y+1:y}; /* es gibt kein Jahr 0 */
export const yearStr=y=>y<0?`${-y} v. Chr.`:`${y} n. Chr.`;
export const can=(res,c)=>Object.entries(c).every(([k,v])=>(res[k]||0)>=v);
export const costStr=c=>Object.entries(c).map(([k,v])=>v+ICON[k]).join(' ')||'kostenlos';
export const walkable=t=>t!==WATER&&t!==BACH&&t!==WALL;
export const buildable=t=>t===GRASS||t===AUE;
export const N4=[[1,0],[-1,0],[0,1],[0,-1]];
export const hs=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
/* Versorgungsabdeckung (Markt/Speicher, Brunnen, Wachposten). Nur besetzte Gebäude zählen. Client und Server rechnen gleich. */
export function coverage(blds){
 const c={supply:new Uint8Array(W*H),health:new Uint8Array(W*H),safety:new Uint8Array(W*H),joy:new Uint8Array(W*H)};
 for(const b of blds){const d=BUILD[b.k];if(!d.cov||(d.jobs&&!b.wk))continue;
  if(d.netz===2&&b.st===7)continue; /* Thermen ohne Anschluss: kein Wasser */
  const cx=b.x+d.s/2,cy=b.y+d.s/2,r=d.r,a=c[d.cov]; /* Brunnen ohne Anschluss geben weiter Wasser, aber schlechtes (Seuche, sim/wasser.js) */
  for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(H-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,Math.ceil(cx+r));x++)if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)a[y*W+x]=1}
 return c;
}
/* Standortbedingung eines Gebäudes: leer = erlaubt */
export function siteErr(tt,tb,fl,k,x,y){
 const d=BUILD[k],s=d.s,st=SITES[k];
 if(st&&(x!==st.x||y!==st.y))return`${d.n}: nur am historischen Ort – ${st.n}.`;
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X=x+i,Y=y+j;if(!inb(X,Y))return'Kein Platz hier.';const c=id(X,Y);
  /* Wahrzeichen: der Platz muss von allein frei sein (Abreißen-Knopf). Mauer und Wall am Platz sind erlaubt */
  if(st){
   if(tt[c]===WATER||tt[c]===BACH||tt[c]===FORD||fl[c])return`${d.n}: Der Bauplatz steht unter Wasser.`;
   if(tb[c])return`${d.n}: Der Bauplatz ist belegt. Erst abreißen.`;
   if(!(buildable(tt[c])||tt[c]===WALL||tt[c]===GATE))return`${d.n}: Der Bauplatz ist belegt (${tt[c]===ROAD?'Weg':'Wald'}). Erst wegräumen.`;
   continue}
  if(!buildable(tt[c])||tb[c]||fl[c])return'Kein Platz hier.'}
 const near=(r,f)=>{for(let j=-r;j<s+r;j++)for(let i=-r;i<s+r;i++){const X=x+i,Y=y+j;if(inb(X,Y)&&f(tt[id(X,Y)]))return true}return false};
 if(d.need==='water'&&!near(1,t=>t===WATER))return'Fischer: direkt ans Rheinufer bauen.';
 if(d.need==='shore'&&!near(1,t=>t===WATER))return`${d.n}: muss ans Rheinufer grenzen.`;
 if(d.need==='forest'&&!near(4,t=>t===FOREST))return`${d.n}: kein Wald in der Nähe.`;
 if(d.mauer&&!near(1,t=>t===WALL||t===GATE))return`${d.n}: nur an der Mauer oder am Tor.`;
 if(d.need==='clay'&&!near(3,t=>t===CLAY))return'Lehmgrube: kein Lehmboden in der Nähe.';
 if(d.need==='stone'&&!near(3,t=>t===STONE))return'Steinbruch: kein Tuffstein in der Nähe.';
 return'';
}
/* ---------- Epoche 2: Straßen, Brücken, Transport (Straßen-Session) ---------- */
export const PFL=900; /* G.ta eines gepflasterten Wegs; die Feldart bleibt ROAD, damit Häuser, Priester und Aufgaben ihn als Weg kennen */
export const PAVE=13; /* nur im Schnappschuss für den Client: gepflasterter Weg */
PAINT.pave={n:'Pflasterstraße',i:'🧱',cost:{stone:2},d:'Steinpflaster: Träger laufen fast doppelt so schnell, Karren fahren nur hier. Auch auf alte Wege'};
export const BRUECKE={bach:{wood:4},furt:{wood:8,stone:4}}; /* Aufpreis für Brücken über Duffesbach und Rheinfurt */
/* Straßenraster der Colonia: Cardo (Hohe Straße, Nord-Süd) und Decumanus (Schildergasse, Ost-West), Raster alle n Felder in der Mauer */
export const RASTER={cx:46+O,cy:43+O,n:4,axis:.08,grid:.05,pave:.02};
export const VEH={stall:{v:1,n:4,spd:1.6,eat:'grain'},wagner:{v:2,n:3,spd:2.5,eat:'wood'}}; /* v: 1 = Esel, 2 = Karren */

/* ---------- Reiterei, Bataveraufstand, Frankeneinfälle, Brand (Epoche 2) ---------- */
/* Reiter-Regiment: schneller, stark gegen Fußvolk, schwach gegen die Linie und gegen Mauern. horses = Pferde aus dem Stall je Regiment */
export const REITER={men:10,horses:4,spd:1.8,vsFoot:1.45,vsLine:.85,wall:.4,grain:3,t:36,cap:8};
/* Angreifer: n = Name, vs = „über den Rhein“-Text. Bataver: Warnung 2 Minuten, Reiterei, Mauer nötig */
export const RAIDK={sug:{n:'Sugambrer',i:'⚔️'},batav:{n:'Bataver',i:'🐎'},franken:{n:'Franken',i:'🪓'}};
export const WARN2=120;
/* Brand: Nachbarschaft in Feldern, Löschwirkung je Brunnen / besetzter Wachposten, Schaden in Lebenspunkten je Sekunde */
export const FIRE={r:2.6,burn:1.6,well:.05,watch:.07,spread:.06,minLv:3};
EVN.batav='🐎 Bataveraufstand';EVN.franken='🪓 Frankeneinfall';EVN.fire='🔥 Brand';
HIST.batav=['69/70 n. Chr. – Bataveraufstand','Unter Iulius Civilis erheben sich die Bataver gegen Rom. Ihre Reiterei zieht den Rhein hinauf, auch die romtreuen Ubier werden bedrängt. Eine Mauer um die Stadt hält Reiter auf, in der offenen Ebene sind sie kaum zu stoppen.'];
HIST.franken=['Frankeneinfälle','Ab dem 3. Jahrhundert setzen fränkische Verbände immer wieder über den Rhein. 259 n. Chr. fallen sie weit ins Reich ein. Die Colonia muss ihre Mauern halten und ihre Reserven vorhalten.'];
HIST.rheinland=['8 v. Chr. – Das Ende der Sugambrer','Jahrzehntelang ziehen die Sugambrer über den Rhein und plündern. Dann unterwirft sie der Feldherr Tiberius und siedelt viele Tausend von ihnen auf das linke Ufer um. Danach verschwindet ihr Name fast aus den Berichten der Römer.'];
HIST.fire=['Brand in der Colonia','Mehrstöckige Mietshäuser aus Holz und Lehmfachwerk brannten schnell. Die Römer hielten Löschtrupps (vigiles) und Wasservorräte bereit. In Köln fand man Brandschichten unter dem Straßenpflaster.'];

/* ---------- Türme schießen, Regimenter halten ihren Posten ---------- */
/* r = Reichweite in Feldern, cd = Sekunden zwischen Pfeilen, dmg = Mann je Treffer (Wachposten × besetzte Plätze / 3) */
export const TURM={watch:{r:7,cd:1.4,dmg:.55,staff:1},roemerturm:{r:9,cd:1.2,dmg:.7},nordtor:{r:8,cd:1.4,dmg:.6},mauerturm:{r:7.5,cd:1.3,dmg:.6,wall:1}};
/* Baumstamm-Falle: Reichweite, Verlust je Haufen, Moral, Nachladezeit (Sekunden) */
export const TRAP={r:3.2,men:4,morale:22,cd:75};
/* Mauerkontakt: ein Feld am Gebäude oder daneben ist Mauer oder Tor */
export const anMauer=(tt,b)=>{for(let j=-1;j<=b.s;j++)for(let i=-1;i<=b.s;i++){const X=b.x+i,Y=b.y+j;if(inb(X,Y)&&(tt[id(X,Y)]===WALL||tt[id(X,Y)]===GATE))return true}return false};
/* Posten = der Zielpunkt des Regiments. Ein Feind näher als r am Posten zieht es an, es folgt höchstens leash vom Posten weg, dann zurück */
export const AGGRO={r:6,leash:10,pull:5};
/* Haltung eines Regiments (wie in Age of Empires): r = Aggro-Radius um den Posten, leash = wie weit es dem Feind folgt */
export const STANCE={def:{n:'Verteidigen',i:'🛡️',r:6,leash:10,d:'greift Feinde nahe am Posten an, kehrt zurück'},
 agg:{n:'Angreifen',i:'⚔️',r:11,leash:20,d:'jagt Feinde weit und folgt ihnen'},
 hold:{n:'Stellung halten',i:'⛰️',r:0,leash:0,d:'bleibt stehen, kämpft nur, wer herankommt'}};
export const STK=Object.keys(STANCE);
