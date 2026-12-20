/* Ewig Kölle – Jagd: Trommel-Musik, die mit der Serie schneller wird, und knackige Treffer-Töne. Live synthetisiert, eigener Lautstärkeregler. */
import {audio,snd} from '../sfx.js';
let out=null;
const A=()=>{if(!snd.on)return null;const a=audio();if(!a)return null;if(!out){out=a.createGain();out.connect(a.destination)}out.gain.value=snd.vol*.45;return a};
function ton(f0,f1,d,{typ='square',g=.3,t=0}={}){const a=A();if(!a)return;const t0=a.currentTime+t,o=a.createOscillator(),e=a.createGain();
 o.type=typ;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+d);e.gain.setValueAtTime(g,t0);e.gain.exponentialRampToValueAtTime(.0001,t0+d);
 o.connect(e);e.connect(out);o.start(t0);o.stop(t0+d+.02)}
function rausch(d,{g=.3,f=2000,t=0,typ='bandpass'}={}){const a=A();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
 for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),fl=a.createBiquadFilter(),e=a.createGain();s.buffer=b;fl.type=typ;fl.frequency.value=f;e.gain.value=g;
 s.connect(fl);fl.connect(e);e.connect(out);s.start(a.currentTime+t)}
/* Aufsammeln: Tonleiter steigt, je schneller hintereinander */
let pickN=0,pickT=0;
const LEITER=[0,2,4,7,9,12,14,16,19,21,24];
export const T={
 schuss(){ton(900,300,.06,{typ:'triangle',g:.18});rausch(.06,{g:.12,f:4000})},
 treffer(){ton(220,80,.08,{g:.28});rausch(.05,{g:.25,f:900})},
 voll(){ton(220,70,.12,{g:.3});[0,4,7,12].forEach((n,i)=>ton(660*2**(n/12),660*2**(n/12),.08,{g:.12,t:i*.035}))},
 kill(){ton(160,40,.25,{typ:'sawtooth',g:.25});rausch(.18,{g:.3,f:600})},
 daneben(){rausch(.08,{g:.12,f:300})},
 pick(){const a=A();if(!a)return;if(a.currentTime-pickT>.6)pickN=0;pickT=a.currentTime;const n=LEITER[Math.min(pickN++,LEITER.length-1)];const f=880*2**(n/12);ton(f,f,.07,{g:.14});ton(f*2,f*2,.05,{g:.05,t:.03})},
 pfeil(){ton(1400,1800,.04,{typ:'triangle',g:.12})},
 fell(){[0,4,7,12,16].forEach((n,i)=>ton(784*2**(n/12),784*2**(n/12),.12,{typ:'triangle',g:.16,t:i*.05}))},
 au(){ton(300,90,.25,{typ:'sawtooth',g:.3});rausch(.2,{g:.3,f:400})},
 stufe(){[0,4,7,12,7,12,16,19].forEach((n,i)=>ton(523*2**(n/12),523*2**(n/12),.1,{g:.12,t:i*.06}))},
 truhe(){ton(200,400,.2,{typ:'triangle',g:.2});[12,16,19,24].forEach((n,i)=>ton(523*2**(n/12),523*2**(n/12),.18,{typ:'triangle',g:.12,t:.15+i*.07}))},
 karte(){ton(700,1400,.08,{typ:'triangle',g:.15})},
 serie(n){const f=440*2**(Math.min(n,12)/12);ton(f,f*1.5,.1,{g:.12})},
 fieber(){[0,7,12,19,24].forEach((n,i)=>ton(330*2**(n/12),330*2**(n/12),.09,{typ:'sawtooth',g:.1,t:i*.04}))},
 sturm(){rausch(.4,{g:.25,f:200});ton(120,60,.4,{typ:'sawtooth',g:.15})},
 tiefe(){ton(110,110,.8,{typ:'triangle',g:.2});ton(165,165,.8,{typ:'triangle',g:.12,t:.1})},
 leer(){ton(400,200,.2,{g:.15});ton(300,150,.25,{g:.15,t:.2})}
};
/* Musik: Taktschläge im Voraus planen (Aufruf jedes Bild). bpm steigt mit der Serie, im Fieber kommt der Bass dazu */
let next=0,step=0;
export function musik(bpm,fieber,gefahr){
 const a=A();if(!a){next=0;return}const now=a.currentTime;if(next<now)next=now+.05;
 while(next<now+.15){const s=step%16,d=60/bpm/4;
  if(s%4===0)ton(110,40,.12,{typ:'sine',g:.5,t:next-now});
  if(s%4===2||(fieber&&s%2===1))rausch(.03,{g:.06,f:8000,typ:'highpass',t:next-now});
  if(s===4||s===12)rausch(.08,{g:.12,f:1500,t:next-now});
  if(gefahr&&s%8===6)ton(73,73,.2,{typ:'sawtooth',g:.08,t:next-now});
  if(fieber){const n=[0,0,7,0,10,0,7,12][s%8];ton(55*2**(n/12),55*2**(n/12),d*1.5,{typ:'sawtooth',g:.07,t:next-now})}
  next+=d;step++}
}
export const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};
