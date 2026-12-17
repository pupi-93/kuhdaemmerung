/* Simulation: läuft durch, bleibt gleich (Fingerabdruck), keine kaputten Werte.
   Fingerabdruck absichtlich geändert (Balance, neue Regeln)? Neu schreiben: UPDATE=1 npm test */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import * as SIM from '../public/sim.js';
import {seed,loadSave,play,scriptFor,popOf} from './run.mjs';

const GOLD=new URL('./golden.json',import.meta.url);
const gold=existsSync(GOLD)?JSON.parse(readFileSync(GOLD)):{};
const check=(k,v)=>{if(process.env.UPDATE){gold[k]=v;writeFileSync(GOLD,JSON.stringify(gold,null,1)+'\n');return}
 assert.deepEqual(v,gold[k],`${k}: Spielablauf hat sich geändert. Absicht? Dann UPDATE=1 npm test`)};

test('neues Köln: 5 Spielminuten',()=>{
 seed(1);const G=SIM.newGame();const r=play(G,6000);
 assert.ok(r.pop>=12,`zu wenige Einwohner: ${r.pop}`);
 for(const [k,v] of Object.entries(G.st))assert.ok(Number.isFinite(v)&&v>=0,`Ware ${k}=${v}`);
 check('neu',r);
});
test('Spielstand Ende Episode 1 (CCAA) mit Befehlen: 3 Spielminuten',()=>{
 seed(2);const G=loadSave();const p0=popOf(G);const r=play(G,3600,scriptFor(G));
 assert.ok(r.pop>p0*.8,`Einwohner eingebrochen: ${p0} → ${r.pop}`);
 for(const [k,v] of Object.entries(G.st))assert.ok(Number.isFinite(v)&&v>=0,`Ware ${k}=${v}`);
 check('ccaa',r);
});
test('Speichern und Laden ergibt denselben Stand',()=>{
 seed(3);const G=loadSave();play(G,400);
 const a=SIM.pack(G),b=SIM.pack(SIM.unpack(JSON.parse(JSON.stringify(a))));
 assert.deepEqual(b,a);
});
