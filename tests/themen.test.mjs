/* Baustil je Epoche: Themen kennen nur echte Gebäude, fehlende fallen auf die Epoche davor zurück. Berührt den Fingerabdruck nicht. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILD} from '../public/sim.js';
import {DRAW_CCAA} from '../public/draw/ccaa.js';
import {THEMA,themaBild} from '../public/draw/themen.js';
test('Themen: Auswahl je Epoche',()=>{
 for(const k in DRAW_CCAA)assert.ok(BUILD[k],'unbekanntes Gebäude: '+k);
 THEMA.era=0;assert.equal(themaBild('lager'),null);
 for(const e of [1,2,3]){THEMA.era=e;assert.equal(themaBild('lager'),DRAW_CCAA.lager);assert.equal(themaBild('hut'),null)}
 THEMA.era=0;
});
