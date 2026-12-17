/* Ewig Kölle – Daten: Karte, Waren, Rollen, Gebäude, Texte, kleine Hilfen. Keine Abhängigkeiten. */
import {pop} from './state.js';
import {cost} from './path.js';
import {flood} from './events.js';
import {tavern} from './koebes.js';

export const W=192,H=192,DT=0.05,VERSION=6,SEASON=45,YEAR=SEASON*4;
export const GRASS=0,AUE=1,FOREST=2,CLAY=3,STONE=4,WATER=5,BACH=6,FORD=7,ROAD=8,BRIDGE=9,WALL=10,GATE=11,DIKE=12;
export const SEAS=['🌱 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'];
export const GOODS=['wood','clay','stone','grain','fish','bread','pottery','roman','beer'];
export const ICON={wood:'🪵',clay:'🧱',stone:'🪨',grain:'🌾',fish:'🐟',bread:'🍞',pottery:'🏺',roman:'🍷',beer:'🍺'};
export const GNAME={wood:'Holz',clay:'Lehm',stone:'Stein',grain:'Getreide',fish:'Fisch',bread:'Brot',pottery:'Keramik',roman:'Römische Waren',beer:'Bier (Cervesia)'};
export const ROLES={bau:{n:'Baumeister',i:'📐'},handel:{n:'Händler',i:'⚖️'},feld:{n:'Feldherr',i:'⚔️'},priester:{n:'Priester',i:'🔥'},koebes:{n:'Köbes',i:'🍺'}};
export const RK=Object.keys(ROLES);
/* Zuständigkeit: nur wer gerade diese Rolle spielt, darf das tun. Wechsel jederzeit. */
export const BROLE={market:'handel',harbor:'handel',watch:'feld',well:'priester',altar:'priester',tavern:'koebes'};
export const broleOf=k=>BROLE[k]||(k==='wall'?'feld':'bau');
export const roleOf=(roles,p)=>roles&&roles[p]||'bau';
export const roleLock=(roles,p,r)=>roleOf(roles,p)!==r?`Das macht ${ROLES[r].i} ${ROLES[r].n}.`:'';
/* Schänke: Bestellungen der Gäste, jede kostet eine Ware aus dem Speicher */
export const DRINK={beer:['🍺','Cervesia'],roman:['🍷','Wein'],bread:['🍞','Brot'],fish:['🐟','Fisch']};
export const DK=Object.keys(DRINK);
/* Hausstufen (Anno): Bedürfnisse je Stufe */
export const LV=[{n:'Hütte',cap:6,need:['food']},{n:'Langhaus',cap:14,need:['food','health','safety']},{n:'Großes Langhaus',cap:24,need:['food','health','safety','pottery','joy']}];
export const LVA=['eine Hütte','ein Langhaus','ein großes Langhaus'];
export const NEEDN={food:'🍞 Nahrung',health:'💧 Wasser',safety:'🛡️ Sicherheit',pottery:'🏺 Keramik',joy:'🍺 Geselligkeit'};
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
 well:{n:'Brunnen',i:'💧',s:1,hp:60,cost:{wood:5,stone:10},cov:'health',r:6,d:'Wasser für Häuser im Umkreis'},
 market:{n:'Marktplatz',i:'⚖️',s:2,hp:80,cost:{wood:40},jobs:2,cov:'supply',r:10,d:'versorgt Häuser im großen Umkreis, Händler kommen hierher'},
 watch:{n:'Wachposten',i:'🛡️',s:1,hp:100,cost:{wood:40},jobs:3,cov:'safety',r:8,d:'Sicherheit im Umkreis. Stellt Regimenter auf'},
 harbor:{n:'Rheinhafen',i:'⚓',s:2,hp:150,cost:{wood:80,stone:20},jobs:4,need:'shore',cov:'supply',r:6,ms:'harbor',d:'Meilenstein. Römische Händler kommen öfter, bessere Preise'},
 altar:{n:'Ara Ubiorum',i:'🔥',s:2,hp:300,cost:{wood:40,stone:60,roman:20},ms:'altar',d:'Meilenstein. Altar für Augustus, braucht römische Waren'}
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
export const TRADES=[{give:{pottery:5},get:{roman:5}},{give:{grain:10},get:{stone:6}},{give:{fish:10},get:{roman:2}},{give:{wood:20},get:{stone:5}}];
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
export const KRANZ=11; /* so viele Stangen passen in den Kölschkranz */
export const VERZ=['Wat fott es, es fott.','Et hätt noch immer jot jejange.','Drink doch eine met!','Et kütt wie et kütt.','Jede Jeck es anders.','Wat wellste maache?','Kenne mer nit, bruche mer nit, fott domet!'];
export const FAME=[[85,3],[65,2],[0,1]]; /* ab Beliebtheit → Familien je Zuzug */
export const MSN={wall:'Holz-Erd-Wall (40 Felder)',altar:'Ara Ubiorum',harbor:'Rheinhafen',pop:'1.000 Einwohner'};
export const MSK=Object.keys(MSN);
/* Geschichte: kurze, historisch belegte Texte zu Start, Meilensteinen und Ereignissen */
export const HIST={
 start:['38 v. Chr. – Die Ubier','Der römische Feldherr Marcus Agrippa siedelt den germanischen Stamm der Ubier vom rechten auf das linke Rheinufer um. Auf einer hochwassersicheren Terrasse am Strom entsteht ihr Hauptort: das Oppidum Ubiorum, die Stadt der Ubier. Hier beginnt Köln.'],
 wall:['Der Holz-Erd-Wall','Ein Wall aus Erde und Holzbalken schützt das Oppidum. Auf der anderen Rheinseite leben Stämme wie die Sugambrer, die den romfreundlichen Ubiern feindlich gesinnt sind.'],
 altar:['Ara Ubiorum','Um die Zeitenwende errichten die Römer im Oppidum den Altar der Ubier, ein Kultzentrum für Kaiser Augustus und ganz Germanien. Im Jahr 9 n. Chr. dient hier der Cherusker Segimundus als Priester, bis er zu Arminius überläuft.'],
 harbor:['Der Rheinhafen','Vor der Siedlung liegt eine lang gestreckte Rheininsel. Der ruhige Rheinarm dahinter wird zum Hafen: Hier legen Händler mit Wein, Öl und feiner Keramik aus dem Süden an.'],
 pop:['Tausend Ubier','Das Oppidum ist zur größten Siedlung am Niederrhein gewachsen. Römische Soldaten, Händler und Ubier leben Seite an Seite.'],
 agrippina:['15 n. Chr. – Agrippina','Im Oppidum Ubiorum wird Julia Agrippina geboren, Tochter des Feldherrn Germanicus. Als Frau von Kaiser Claudius erwirkt sie im Jahr 50 n. Chr. für ihren Geburtsort das Stadtrecht: Colonia Claudia Ara Agrippinensium, kurz CCAA. Die Epoche der Römerstadt folgt im nächsten Update.'],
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
  const cx=b.x+d.s/2,cy=b.y+d.s/2,r=d.r,a=c[d.cov];
  for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(H-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,Math.ceil(cx+r));x++)if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)a[y*W+x]=1}
 return c;
}
/* Standortbedingung eines Gebäudes: leer = erlaubt */
export function siteErr(tt,tb,fl,k,x,y){
 const d=BUILD[k],s=d.s;
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X=x+i,Y=y+j;if(!inb(X,Y))return'Kein Platz hier.';const c=id(X,Y);if(!buildable(tt[c])||tb[c]||fl[c])return'Kein Platz hier.'}
 const near=(r,f)=>{for(let j=-r;j<s+r;j++)for(let i=-r;i<s+r;i++){const X=x+i,Y=y+j;if(inb(X,Y)&&f(tt[id(X,Y)]))return true}return false};
 if(d.need==='water'&&!near(1,t=>t===WATER))return'Fischer: direkt ans Rheinufer bauen.';
 if(d.need==='shore'&&!near(1,t=>t===WATER))return'Hafen: muss ans Rheinufer grenzen.';
 if(d.need==='forest'&&!near(4,t=>t===FOREST))return'Holzfäller: kein Wald in der Nähe.';
 if(d.need==='clay'&&!near(3,t=>t===CLAY))return'Lehmgrube: kein Lehmboden in der Nähe.';
 if(d.need==='stone'&&!near(3,t=>t===STONE))return'Steinbruch: kein Tuffstein in der Nähe.';
 return'';
}
