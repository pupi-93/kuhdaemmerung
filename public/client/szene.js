/* Ewig Kölle – Client: Szenen. ?szene=<name> startet ein Solo-Köln aus einem festen Spielstand und springt direkt zu einem Feature.
   Jede Szene ist eine Datei public/szenen/<name>.js (siehe dort). Szenen speichern nie etwas. */
import {$,C,say} from './common.js';
import {unpack,newGame} from '../sim.js';
import {Local,cmd} from './net.js';
import {hideOv} from './screens.js';
import {resize,focus} from './view.js';
import {showRoles} from './roles.js';
import {openTheke} from './theke.js';
import {setFly} from './fly.js';
const warte=ms=>new Promise(r=>setTimeout(r,ms));
/* Hilfen für Szenen-Dateien */
const api={C,cmd,warte,focus,showRoles,
 knopf:async t=>{for(let i=0;i<20;i++){const b=[...document.querySelectorAll('#btns button')].find(e=>e.textContent.includes(t)&&!e.disabled);if(b){b.click();await warte(150);return true}await warte(100)}return false},
 bau:k=>[...C.BL.values()].find(b=>b.k===k),
 waehle:k=>{const b=api.bau(k);if(b){C.sel={t:'b',id:b.id};C.menuOpen=false;focus(b.x+b.s/2,b.y+b.s/2);C.lastUI=''}return b},
 menue:(m=null)=>{C.menuOpen=true;C.menu=m;C.lastUI=''},
 theke:()=>{const b=api.bau('brauhaus')||api.bau('tavern');if(b)openTheke(b.id);return b}};
export async function startSzene(name){
 let S;
 try{if(!/^[a-z0-9-]+$/.test(name))throw 0;S=(await import(`../szenen/${name}.js`)).default}
 catch{say(`Szene „${name}“ gibt es nicht.`);return false}
 let G;
 if(S.stand){const r=await fetch(`/saves/${S.stand}.json`);G=unpack((await r.json()).G)}else G=newGame();
 G.paused=0;G.roles=[S.rolle||'bau'];
 if(S.vorher)S.vorher(G);
 C.introShown=true;C.szene=name;hideOv();resize();
 setFly(!!S.vogel);
 C.net=new Local(false,{G,nosave:true});
 const b=document.createElement('div');b.id='szene';b.textContent=`🎬 ${S.titel||name} · wird nicht gespeichert`;$('wrap').append(b);
 await warte(600);if(S.los)await S.los(api);
 document.body.dataset.szene='bereit'; /* für Tests und Screenshots */
 return true;
}
