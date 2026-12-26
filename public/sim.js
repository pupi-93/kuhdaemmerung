/* Ewig Kölle – Spielsimulation. Diese Datei sammelt nur die öffentlichen Teile aus public/sim/.
   Läuft autoritativ im Durable Object (src/room.js) und im Solo-Modus im Browser. */
export {AUE,BACH,BK,BRIDGE,BUILD,CLAY,DIKE,DK,DRINK,DT,EVN,FAME,FEST,FORD,FOREST,FORMS,GATE,GNAME,GOODS,GRASS,H,HIST,ICON,KACT,KOEBES,KRANZ,LV,MSK,MSK2,MSN,MSN2,POP2,RING2,NEEDN,PAINT,REG,RK,ROAD,ROLES,SEAS,SEASON,STONE,TRADES,VERSION,W,WALL,WATER,YEAR,broleOf,buildable,can,costStr,coverage,id,inb,kneipe,brau,MAUER,SITES,SK,ringCells,siteAt,roleLock,roleOf,season,siteErr,walkable,yearOf,yearStr} from './sim/data.js';
export {STANCE,STK} from './sim/data.js';
export {FORDS,ISLE,genMap,riverX} from './sim/map.js';
export {STN} from './sim/economy.js';
export {AUSR,KOECHER,TIER,TK,revierWild} from './sim/jagdgang.js';
export {newGame,tick} from './sim/core.js';
export {QK,QUEST} from './sim/quests.js';
export {ETAPPEN,GOAL,zuzug} from './sim/kampagne.js';
export {command} from './sim/commands.js';
export {decT,encT,flush,pack,snapshot,unpack} from './sim/net.js';
/* Straßen, Brücken, Transport */
export {PAVE,PFL,BRUECKE,RASTER,VEH} from './sim/data.js';
export {gridBonus,onRaster} from './sim/path.js';
/* Weltkarte: Städte, Weltuhr, Züge */
export {HEIM,KARREN,ORTE,SPAEH,STAMM,TEMPO,WELT,ZIEL} from './sim/welt-data.js';
export {LK,ausgang,raidName,verhaeltnis} from './sim/lager.js';
export {karrenWeg,karrenZahl,kursText,mmss,spaeherWeg,tausch,weltBefehl,weltSnap} from './sim/reisen.js';
export {hs} from './sim/data.js';
export {ANKUNFT,laufzeit,losschicken,newWelt,umkehren,weit,weltPack,weltTick,weltUnpack,wo} from './sim/welt.js';
