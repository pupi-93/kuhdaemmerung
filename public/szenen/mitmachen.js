/* Schicht läuft schon: der Köbes (Nachbau in dieser Szene) spielt seit 40 s allein, du bist Baumeister. Brauhaus ist angetippt → „Mitmachen“. */
import {stelleBrauhaus} from './schicht.js';
import {onKn} from '../client/brauhaus.js';
import {neueSchicht,schritt} from '../schaenke/kneipe.js';
import {gastgeber} from '../schaenke/netz.js';
export default {titel:'Laufende Schicht: mitmachen',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){G.roles=['koebes'];stelleBrauhaus(G);G.roles=['bau']},
 async los(a){
  const{C}=a,b=a.bau('brauhaus'),namen=['Tünnes'],kn=d=>onKn({s:1,d:JSON.parse(JSON.stringify(d))});
  C.lobby={...C.lobby,seats:[C.lobby.seats[0],{name:'Tünnes',on:true}]};
  const S=neueSchicht({beer:9,bread:9,fish:9},1),H=gastgeber(S,[1],(to,d)=>kn(d));S.namen=namen;while(S.t<40)schritt(S,.05,[{}]);S.fx=[];
  const echt=C.net.send.bind(C.net);
  C.net.send=m=>{if(m.t!=='kn'){echt(m);return}const d=m.d;
   if(d.a!=='rein'){H.von(0,d);return}
   const i=H.dazu(0);namen[i]=C.name||'Du';kn({a:'drin',i,wer:H.sitze(),namen,nr:1})};
  const melde=()=>{if(!S.ende)kn({a:'laeuft',b:b.id,nr:1,wer:H.sitze(),frei:H.frei(),rest:Math.round(180-S.t)})};
  let last=performance.now();setInterval(()=>{const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;if(S.ende)return;schritt(S,dt,H.eingaben({},dt));H.senden(S.ende?1:dt,S.fx.splice(0))},33);
  melde();setInterval(melde,3000);a.waehle('brauhaus');await a.warte(300);
 }};
