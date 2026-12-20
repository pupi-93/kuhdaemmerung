/* Ewig Kölle – Soundeffekte: alles live synthetisiert (WebAudio), keine Dateien. */
let AC=null,master=null,on=localStorage.ek_snd!=='0',vol=+(localStorage.ek_vol||.7);
const ensure=()=>{
 if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();master=AC.createGain();master.gain.value=vol*.5;master.connect(AC.destination)}
 if(AC.state==='suspended')AC.resume();return AC;
};
/* Ton: Frequenz-Verlauf f0→f1 in d Sekunden, optional Vibrato (Wackeln) */
function tone(f0,f1,d,{type='sine',g=.5,t0=0,vib=0,vf=7}={}){
 if(!on)return;const a=ensure();if(!a)return;
 const t=a.currentTime+t0,o=a.createOscillator(),e=a.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
 if(vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=vf;lg.gain.value=vib;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
 e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(g,t+.012);e.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(e);e.connect(master);o.start(t);o.stop(t+d+.05);
}
function noise(d,{g=.3,t0=0,f=2000,q=1,type='bandpass'}={}){
 if(!on)return;const a=ensure();if(!a)return;
 const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
 for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);
 const s=a.createBufferSource(),fl=a.createBiquadFilter(),e=a.createGain(),t=a.currentTime+t0;
 s.buffer=b;fl.type=type;fl.frequency.value=f;fl.Q.value=q;e.gain.value=g;
 s.connect(fl);fl.connect(e);e.connect(master);s.start(t);
}
const seq=(notes,step,o={})=>notes.forEach((f,i)=>f&&tone(f,f*1.003,step*1.6,{...o,t0:i*step}));

export const SFX={
 /* Knopf: kleines „blubb“ */
 tap(){tone(520,780,.07,{type:'triangle',g:.25})},
 back(){tone(600,380,.08,{type:'triangle',g:.22})},
 /* Gebäude steht: Boing + Plumps */
 build(){tone(160,420,.16,{type:'sine',g:.55,vib:30,vf:14});tone(90,50,.15,{type:'sine',g:.6,t0:.12});noise(.08,{g:.25,t0:.12,f:600})},
 /* Wege/Zonen geplant und gebaut: Hämmern */
 paint(){[0,.09,.18].forEach(t=>{tone(300,180,.05,{type:'square',g:.18,t0:t});noise(.04,{g:.2,t0:t,f:3000})})},
 /* geht nicht: trauriges Posaunen-„wah wah“ */
 fail(){tone(220,200,.18,{type:'sawtooth',g:.22,vib:6});tone(196,170,.18,{type:'sawtooth',g:.22,t0:.2,vib:6});tone(165,120,.4,{type:'sawtooth',g:.24,t0:.4,vib:10,vf:9})},
 /* Abriss: Krach */
 clear(){noise(.35,{g:.5,f:500,q:.7});tone(120,40,.3,{type:'square',g:.3})},
 /* Haus steigt auf: kleine Fanfare */
 up(){seq([523,659,784,1047],.07,{type:'square',g:.16})},
 /* Fest: „Schunkel“-Walzer + Prost-Klirren */
 prost(){seq([392,330,330,392,330,330],.14,{type:'triangle',g:.3});tone(2400,2400,.25,{type:'sine',g:.15,t0:.05});tone(3100,3100,.3,{type:'sine',g:.12,t0:.12})},
 /* Händler: Ka-Ching */
 trade(){tone(1318,1318,.1,{type:'square',g:.16});tone(1760,1760,.35,{type:'square',g:.16,t0:.1});noise(.12,{g:.12,t0:.1,f:7000,type:'highpass'})},
 /* Überfall: Kazoo-Horn, schräg */
 raid(){tone(220,220,.28,{type:'sawtooth',g:.25,vib:8});tone(220,330,.5,{type:'sawtooth',g:.25,t0:.3,vib:12,vf:9});tone(165,165,.5,{type:'sawtooth',g:.2,t0:.3})},
 /* Hochwasser: Gluckern */
 flood(){for(let i=0;i<6;i++)tone(300+Math.random()*300,700+Math.random()*500,.1,{type:'sine',g:.25,t0:i*.09});noise(.6,{g:.18,f:900,q:.5})},
 /* Missernte */
 blight(){tone(300,90,.6,{type:'sawtooth',g:.22,vib:5})},
 /* Kuh: tiefes „Muuuh“ mit Schlenker */
 moo(){tone(130,95,.9,{type:'sawtooth',g:.4,vib:6,vf:5});tone(260,190,.9,{type:'sawtooth',g:.12,vib:8,vf:5});noise(.9,{g:.06,f:300,q:2})},
 /* Zapfhahn auf: Zischen und Gluckern ins Glas */
 zapf(){noise(.5,{g:.16,f:2600,q:.8});for(let i=0;i<4;i++)tone(420+i*60,520+i*70,.08,{type:'sine',g:.12,t0:.12+i*.1})},
 /* Meilenstein */
 goal(){seq([392,523,659,784,659,784,1047],.09,{type:'square',g:.16})},
 /* Vogel-Flügelschlag/Quietschen */
 bird(){tone(1800,2600,.08,{type:'sine',g:.15});tone(2600,1900,.1,{type:'sine',g:.12,t0:.09})},
 /* Jagd (jagd/spiel.js): Bogen knarzt, Sehne schnalzt, Pfeil schlägt ein */
 spann(){tone(90,140,.35,{type:'sawtooth',g:.08,vib:20,vf:30})},
 schuss(){tone(180,90,.12,{type:'triangle',g:.4});noise(.18,{g:.18,f:2400,q:1.5})},
 treffer(){tone(140,60,.1,{type:'square',g:.35});noise(.08,{g:.3,f:800})},
 volltreffer(){tone(140,60,.1,{type:'square',g:.35});seq([784,1047,1319,1568,2093],.05,{type:'square',g:.13})},
 daneben(){noise(.12,{g:.2,f:500,q:.8});tone(260,180,.1,{type:'triangle',g:.15})},
 horn(){seq([392,523,659,523,784],.16,{type:'sawtooth',g:.14,vib:4})},
 knurr(){tone(90,70,.7,{type:'sawtooth',g:.28,vib:18,vf:22});noise(.6,{g:.12,f:250,q:2})},
 ruf(){tone(180,260,.5,{type:'sawtooth',g:.22,vib:6,vf:5});tone(260,150,.6,{type:'sawtooth',g:.18,t0:.5,vib:8})},
 tick(){tone(1800,1800,.03,{type:'square',g:.12});tone(900,900,.04,{type:'square',g:.1,t0:.03})},
 roar(){tone(110,60,1,{type:'sawtooth',g:.32,vib:25,vf:18});noise(.9,{g:.2,f:300,q:1})},
 fell(){seq([1047,1319,1568,2093,2637],.06,{type:'triangle',g:.2});tone(3200,3200,.3,{type:'sine',g:.1,t0:.3})},
};
/* gemeinsamer AudioContext für die Musik (music.js) */
export const audio=()=>ensure();
export const snd={
 get on(){return on},get vol(){return vol},
 set on(v){on=!!v;localStorage.ek_snd=on?'1':'0';if(on)SFX.tap()},
 set vol(v){vol=v;localStorage.ek_vol=v;if(master)master.gain.value=v*.5},
 /* auf dem Handy startet Audio erst nach einer Berührung */
 unlock(){ensure()},
 play(n){try{SFX[n]&&SFX[n]()}catch{}},
};
