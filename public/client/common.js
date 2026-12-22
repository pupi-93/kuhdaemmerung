/* Ewig Kölle – Client: Gemeinsamer Zustand des Clients (C), Kartenfelder, kleine Hilfen. */
import {GFX} from '../gfx.js';
import {H,W,genMap,roleLock,season} from '../sim.js';
import * as ISO from '../render.js';
export const C={}; /* alle veränderlichen Werte des Clients, damit jedes Modul sie lesen und setzen kann */
export const {VIEW,iso,toWorld,bounds,render,buildingAt,fxAt,fxText,fxStep,groundDirty,PCOL,THEMA,addArrows}=ISO;
VIEW.k=GFX.tilt;

export const DELAY=.2;
export const $=i=>document.getElementById(i);
export const token=localStorage.kd_token||(localStorage.kd_token=crypto.getRandomValues(new Uint32Array(4)).join('-'));
C.name=localStorage.kd_name||'';
C.net=null;C.me=0;C.lobby=null;C.S=null;C.snaps=[];C.rt=0;C.ping=0;C.R=null;C.camSet=false;
C.where=null;C.fps=60;
/* Karte: TT Gelände, ZN Wohnzone, FL überflutet, TB Gebäude je Feld, BT Grundgelände (für die Flutansicht) */
C.TT=[];C.ZN=new Uint8Array(W*H);C.FL=new Uint8Array(W*H);C.TB=new Int32Array(W*H);
export const BT=genMap().tt;
C.BL=new Map();C.TRIPS=[];C.COV=null;C.covDirty=true;C.BORN=new Map();
/* Bedienung: mode = Bauart (Gebäude) oder Malart (PAINT); menu = Untermenü; sel = {t:'b'|'r',id} */
C.menuOpen=false;C.cityOpen=false;C.mode=null;C.menu=null;C.sel=null;C.overlay=null;C.histQ=[];C.introShown=false;C.rolePrompted=false;
/* Menüsteuerung (⚙️): 'beide', 'menu' = nur ☰ unten, 'pin' = nur Kreis am Finger (☰ steckt dort unter „Mehr“) */
C.steuer=['menu','pin'].includes(localStorage.ek_steuer)?localStorage.ek_steuer:'beide';
export const OVL=[null,'supply','health','safety','joy','flood'],OVN={supply:'⚖️ Versorgung',health:'💧 Wasser',safety:'🛡️ Sicherheit',joy:'🍺 Geselligkeit',flood:'🌊 Flutgebiet'}; /* zuletzt befohlene Ziele eigener Regimenter (nur Anzeige) */

/* ---------- Hilfen ---------- */
export const ssn=()=>season(C.S?C.S.ts:0);
export const myRole=()=>C.S&&C.S.roles[C.me];
C.msgT=undefined;
export function say(s){const m=$('msg');m.textContent=s;clearTimeout(C.msgT);C.msgT=setTimeout(()=>m.textContent='',4000)}
export const pct=v=>Math.round(v*100)+' %';
export const selObj=()=>!C.sel?null:C.sel.t==='b'?C.BL.get(C.sel.id):C.sel.t==='p'?C.R&&C.R.pr:C.R&&C.R.regs.find(r=>r.id===C.sel.id);
export const RL=r=>C.S?roleLock(C.S.roles,C.me,r):'';
export const canCmdReg=r=>r&&r.side===0&&!RL('feld')&&(r.owner===C.me||!C.lobby||!C.lobby.seats[r.owner]||!C.lobby.seats[r.owner].on);
