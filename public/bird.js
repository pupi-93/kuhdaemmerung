/* Vogelflug: Man fliegt als Vogel über Köln und führt von oben Regie.
   Steuerung aus „GTA 7 Köln-Heli“ (Modus 📱 LENKRAD, web/heli/tilt.js), angepasst an einen Vogel:
     Handy wie ein Lenkrad drehen = Kurve (volle Kurve bei FULL°, Totzone DEAD°)
     Oberkante zu sich kippen = steigen, weg = sinken
     rechte Bildschirmhälfte = Tempo-Schieber (bleibt, wo man ihn lässt)
     linker Daumen = Stick, wo er aufsetzt: hoch/runter = steigen/sinken, seitlich = seitwärts
                     (ohne Lagesensor lenkt er auch)
     Tastatur: ←/→ oder A/D Kurve, W/S Höhe, ↑/↓ Tempo, Leertaste bremsen
   Jeder Vogel fliegt anders (BIRDS). Kein DOM außer dem, was client.js übergibt. */
import {tiltShare} from './gyro.js';

const D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const FULL=24,DEAD=2.5;

/* Flugprofile. Einheiten: Felder/s, Höhe in m, Kurve in rad/s.
   vMin>0: kann nicht stehen bleiben, kreist dann. hover: kann auf der Stelle stehen. */
export const BIRDS={
 adler:{n:'Adler',i:'🦅',d:'Segelt hoch und ruhig, weite Kurven. In der Kurve trägt ihn die Thermik nach oben.',
  vMax:12,vMin:4,acc:2.2,turn:.95,aMin:25,aMax:150,climb:9,sink:14,flap:.6,span:30,col:'#5a3c22',head:'#f4efe4'},
 eule:{n:'Eule',i:'🦉',d:'Lautlos und weich. Gleitet lange, bremst blitzschnell ab.',
  vMax:10,vMin:2,acc:5,brake:18,turn:2.2,aMin:6,aMax:70,climb:8,sink:10,flap:1.8,span:22,col:'#7a5a38',head:'#9a7a50'},
 schleiereule:{n:'Schleiereule',i:'🤍',d:'Fliegt tief und langsam. Rüttelt auf der Stelle, wenn das Tempo auf null steht.',
  vMax:7,vMin:0,hover:true,acc:5,turn:2.1,aMin:4,aMax:40,climb:6,sink:8,flap:3,span:20,col:'#d8b98a',head:'#fbf4e6'},
 schwalbe:{n:'Schwalbe',i:'🐦',d:'Pfeilschnell und wendig, steht nie still. Wer stürzt, wird schneller.',
  vMax:24,vMin:9,acc:14,turn:4.4,aMin:3,aMax:55,climb:14,sink:22,flap:7,span:14,col:'#1c2a4a',head:'#c8452e',dive:true},
 taubos:{n:'Taubos',i:'🕊️',d:'Kölns Stadttaube. Flattert ruckartig, setzt sich hin, wenn das Tempo auf null steht. Gurr.',
  vMax:11,vMin:0,acc:8,turn:2.6,aMin:2,aMax:45,climb:7,sink:9,flap:5,span:16,col:'#8a92a0',head:'#5a7a8a',jerk:true,sits:true}
};
export const BIRD_KEYS=Object.keys(BIRDS);

export class Bird{
 constructor(kind,x,y){this.set(kind);this.x=x;this.y=y;this.h=-Math.PI/4*3;this.v=0;this.alt=this.p.aMin+(this.p.aMax-this.p.aMin)*.25;
  this.lever=.35;this.ph=0;this.t=0;this.zz=0;this.sit=false;this.share=0;this.climbIn=0}
 set(kind){this.kind=BIRDS[kind]?kind:'taubos';this.p=BIRDS[this.kind];if(this.alt!==undefined)this.alt=clamp(this.alt,this.p.aMin,this.p.aMax)}
 /* Eingaben in die Steuergrößen wie tilt.js apply(): g = gyro.read() oder null,
    th = {turn -1..1 (Tasten, Stick ohne Sensor), climb -1..1, side -1..1, brake 0..1} */
 input(g,th){
  const k=g?g.k:0;
  let share=g?tiltShare(g.roll,DEAD*D2R,FULL*D2R)*k:0;
  if(th.turn)share=clamp(share+th.turn,-1,1);
  let climb=clamp(th.climb||0,-1,1);
  if(g&&Math.abs(climb)<.05){const pd=(4.5+4*Math.abs(share))*D2R;climb=tiltShare(g.pitch,pd,20*D2R)*k}
  this.share=share;this.climbIn=climb;this.side=clamp(th.side||0,-1,1);this.brake=clamp(th.brake||0,0,1);
 }
 /* ein Schritt Flugphysik; W,H = Kartengröße */
 step(dt,W,H){
  const p=this.p;this.t+=dt;
  let want=this.lever*p.vMax;
  if(this.brake>.02)want=Math.max(p.vMin,want*(1-this.brake));
  want=Math.max(p.vMin,want);
  /* Sturzflug (Schwalbe): sinken macht schnell, steigen kostet Tempo */
  if(p.dive)want=clamp(want-this.climbIn*p.vMax*.35,p.vMin,p.vMax*1.35);
  const a=this.brake>.02&&p.brake?p.brake:p.acc;
  this.v+=clamp(want-this.v,-a*dt*(this.brake>.02?2:1),a*dt);
  /* Kurve: bei hohem Tempo enger begrenzt wie turnMax im Heli */
  let tr=p.turn*clamp(1.5-.6*this.v/p.vMax,.7,1.5);
  /* Schwalbe: ständige kleine Haken */
  if(p.dive){this.zz+=dt*(Math.random()-.5)*6;this.zz*=.92}
  this.h+=(this.share*tr+(p.dive?this.zz*.4:0))*dt;
  /* Höhe */
  let vz=this.climbIn>0?this.climbIn*p.climb:this.climbIn*p.sink;
  if(this.kind==='adler'&&Math.abs(this.share)>.35)vz+=4*Math.abs(this.share);   /* Thermik */
  if(this.kind==='adler'&&Math.abs(this.climbIn)<.05&&Math.abs(this.share)<.2)vz-=.6; /* Gleitflug sinkt leicht */
  this.alt=clamp(this.alt+vz*dt,p.aMin,p.aMax);
  /* Taubos setzt sich bei Tempo 0 hin und flattert beim Anfliegen hoch */
  this.sit=!!(p.sits&&this.lever<.02&&this.v<.3&&this.alt<=p.aMin+.5);
  /* Flügelschlag: Phase; Taubos ruckelt mit jedem Schlag */
  const fr=p.hover&&this.v<1?p.flap*2.2:this.sit?0:p.flap*(.5+.5*this.v/p.vMax+(vz>0?.6:0));
  this.ph+=fr*dt*Math.PI*2;
  let v=this.v;if(p.jerk&&!this.sit)v*=1+.35*Math.sin(this.ph);
  const c=Math.cos(this.h),s=Math.sin(this.h);
  this.x+=(c*v-s*this.side*p.vMax*.35)*dt;this.y+=(s*v+c*this.side*p.vMax*.35)*dt;
  /* Kartenrand: sanft zurückdrehen */
  const m=2;
  if(this.x<m||this.y<m||this.x>W-m||this.y>H-m){const back=Math.atan2(H/2-this.y,W/2-this.x);let d=back-this.h;d=Math.atan2(Math.sin(d),Math.cos(d));this.h+=clamp(d,-2*dt,2*dt)}
  this.x=clamp(this.x,0,W);this.y=clamp(this.y,0,H);
 }
 /* Kamerazoom aus der Höhe: tief = nah, hoch = Überblick */
 zoom(max){return clamp(2.1*Math.pow(8/(this.alt+8),.55),.33,max)}
 /* Flügel offen 0..1 (Zeichnen). Adler segelt meist, Rüttelflug schnell */
 wing(){const p=this.p;if(this.sit)return .1;if(this.kind==='adler'&&this.climbIn<=.05)return .85+.1*Math.sin(this.ph*.3);return .5+.5*Math.sin(this.ph)}
 /* für Mitspieler: [x,y,h,alt,art,flügel] */
 pack(){return[+this.x.toFixed(2),+this.y.toFixed(2),+this.h.toFixed(3),Math.round(this.alt),BIRD_KEYS.indexOf(this.kind),+this.wing().toFixed(2)]}
}

/* Vogel von oben in Bildschirmkoordinaten zeichnen (Richtung a = Bildschirmwinkel), mit Schatten */
export function drawBird(g,kind,sx,sy,a,wing,scale,shadow,col){
 const p=BIRDS[kind]||BIRDS.taubos,S=p.span*scale/2;
 if(shadow){g.save();g.globalAlpha=.25;g.fillStyle='#000';g.beginPath();g.ellipse(shadow[0],shadow[1],S*.9,S*.35,0,0,Math.PI*2);g.fill();g.restore()}
 g.save();g.translate(sx,sy);g.rotate(a+Math.PI/2);
 const w=.35+.65*wing;
 /* Flügel */
 g.fillStyle=p.col;g.strokeStyle='#fff9';g.lineWidth=1.2;
 for(const sd of[-1,1]){g.beginPath();g.moveTo(0,-S*.15);
  if(kind==='schwalbe'){g.lineTo(sd*S*w,S*.25);g.lineTo(sd*S*w*.75,S*.38);g.lineTo(0,S*.12)}
  else{g.quadraticCurveTo(sd*S*w*.6,-S*.45,sd*S*w,-S*.05);g.quadraticCurveTo(sd*S*w*.55,S*.25,0,S*.18)}
  g.closePath();g.fill();g.stroke()}
 /* Körper, Schwanz, Kopf */
 g.beginPath();g.ellipse(0,0,S*.16,S*.42,0,0,Math.PI*2);g.fill();g.stroke();
 g.beginPath();
 if(kind==='schwalbe'){g.moveTo(-S*.1,S*.35);g.lineTo(-S*.22,S*.85);g.lineTo(0,S*.5);g.lineTo(S*.22,S*.85);g.lineTo(S*.1,S*.35)}
 else{g.moveTo(-S*.12,S*.35);g.lineTo(-S*.2,S*.62);g.lineTo(S*.2,S*.62);g.lineTo(S*.12,S*.35)}
 g.closePath();g.fill();g.stroke();
 g.fillStyle=p.head;g.beginPath();g.arc(0,-S*.42,S*(kind.includes('eule')?.2:.14),0,Math.PI*2);g.fill();g.stroke();
 if(kind==='adler'){g.fillStyle='#e8b830';g.beginPath();g.moveTo(-S*.05,-S*.54);g.lineTo(S*.05,-S*.54);g.lineTo(0,-S*.66);g.fill()}
 if(col){g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.arc(0,0,S*.55,0,Math.PI*2);g.stroke()}
 g.restore();
}
