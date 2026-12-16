/* Vogelflug: Man fliegt als Vogel über Köln und führt von oben Regie.
   Die Karte dreht sich nie (keine Sprünge der Gebäude). Drei Steuerarten:
     daumen   linker Daumen zeigt die Richtung auf dem Bildschirm, wie weit = wie schnell;
              rechter Schieber = Flughöhe (oben = Überblick, unten = nah dran)
     neigen   Handy kippen wie eine Murmel: Richtung und Tempo; rechter Schieber = Höhe
     lenkrad  aus dem Köln-Heli (📱 LENKRAD): Handy drehen = Kurve, rechter Schieber = Tempo,
              linker Daumen hoch/runter = Höhe
   Physik: Tempo und Kurve haben Trägheit, Sturzflug macht schnell, Steigen kostet Tempo.
   Jeder Vogel fliegt anders (BIRDS), auch wenn man loslässt (idle). */
import {tiltShare} from './gyro.js';

const D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const FULL=24,DEAD=2.5;
export const ATOP=800,ZMIN=.07;   /* Überblick: so hoch kann jeder Vogel steigen (m) */

/* v in Feldern/s, turn in rad/s, tacc in rad/s², Höhe in m.
   idle: was der Vogel tut, wenn niemand steuert */
export const BIRDS={
 adler:{n:'Adler',i:'🦅',d:'Segelt hoch und ruhig in weiten Kurven. Lässt man los, kreist er in der Thermik und steigt dabei.',
  vMin:5,vMax:14,acc:2.5,turn:1.1,tacc:2.5,aMin:20,aMax:ATOP,climb:10,sink:18,idle:'circle',glide:.9,flap:1.4,span:34,col:'#5a3c22',head:'#f4efe4'},
 eule:{n:'Eule',i:'🦉',d:'Lautlos und weich: ein paar Flügelschläge, dann langes Gleiten. Bremst blitzschnell.',
  vMin:0,vMax:11,acc:6,turn:2.4,tacc:7,aMin:5,aMax:ATOP,climb:9,sink:12,idle:'slow',glide:.6,flap:3,span:26,col:'#7a5a38',head:'#a8865a'},
 schleiereule:{n:'Schleiereule',i:'🤍',d:'Fliegt tief und langsam. Lässt man los, rüttelt sie auf der Stelle.',
  vMin:0,vMax:8,acc:5,turn:2.6,tacc:8,aMin:4,aMax:ATOP,climb:7,sink:9,idle:'hover',glide:.4,flap:4,span:24,col:'#d8b98a',head:'#fbf4e6'},
 schwalbe:{n:'Schwalbe',i:'🐦',d:'Pfeilschnell und wendig, steht nie still. Im Sturzflug noch schneller.',
  vMin:8,vMax:22,acc:14,turn:4.2,tacc:18,aMin:3,aMax:ATOP,climb:15,sink:25,idle:'weave',glide:.3,flap:8,span:18,col:'#1c2a4a',head:'#c8452e'},
 taubos:{n:'Taubos',i:'🕊️',d:'Kölns Stadttaube: flattert eifrig, nickt bei jedem Schlag. Lässt man los, setzt sie sich hin.',
  vMin:0,vMax:10,acc:8,turn:2.8,tacc:10,aMin:2,aMax:ATOP,climb:8,sink:10,idle:'sit',glide:.15,flap:5,span:20,col:'#8a92a0',head:'#5a7a8a',jerk:true}
};
export const BIRD_KEYS=Object.keys(BIRDS);
export const STEERS={daumen:'👍 Daumen',neigen:'📱 Neigen',lenkrad:'🚗 Lenkrad (Heli)'};

export class Bird{
 constructor(kind,x,y){this.set(kind);this.x=x;this.y=y;this.h=-Math.PI*.75;this.w=0;this.bank=0;
  this.alt=this.altT=this.altC=Math.min(this.p.aMax,Math.max(this.p.aMin,22));this.v=this.p.vMax*.5;this.vz=0;
  this.lever=.5;this.ph=0;this.t=0;this.glideT=0;this.sit=false;this.active=false}
 set(kind){this.kind=BIRDS[kind]?kind:'taubos';this.p=BIRDS[this.kind];
  if(this.alt!==undefined){this.alt=clamp(this.alt,this.p.aMin,this.p.aMax);this.altT=clamp(this.altT,this.p.aMin,this.p.aMax);this.altC=clamp(this.altC,this.p.aMin,this.p.aMax)}}
 /* Höhe als Anteil 0..1 (Schieber) */
 /* logarithmisch: unten fein, oben bis zum Überblick */
 get altShare(){return Math.log(this.altC/this.p.aMin)/Math.log(this.p.aMax/this.p.aMin)}
 set altShare(f){this.altC=this.p.aMin*Math.pow(this.p.aMax/this.p.aMin,clamp(f,0,1))}
 /* c: {dir:[x,y] Welt-Richtung (Länge 0..1) | turn:-1..1, climb:-1..1, brake:0..1, mode} */
 step(dt,c,W,H){
  const p=this.p;this.t+=dt;
  const mag=c.dir?Math.min(1,Math.hypot(c.dir[0],c.dir[1])):0;
  this.active=c.mode==='lenkrad'?true:mag>.12;
  /* Wunsch-Tempo und Wunsch-Drehrate */
  let vt,wt=0;
  if(c.mode==='lenkrad'){
   vt=Math.max(p.vMin,this.lever*p.vMax);
   wt=(c.turn||0)*p.turn;
  }else if(this.active){
   vt=Math.max(p.vMin,p.vMax*Math.pow((mag-.12)/.88,.7));
   const d=wrap(Math.atan2(c.dir[1],c.dir[0])-this.h);
   wt=clamp(d*3.2,-p.turn,p.turn);
  }else{
   const id=p.idle;
   vt=id==='circle'?p.vMin*1.15:id==='weave'?p.vMin:id==='slow'?p.vMax*.2:0;
   if(id==='circle')wt=p.turn*.45;
   if(id==='weave')wt=Math.sin(this.t*1.7)*p.turn*.35;
  }
  if(c.brake>.02)vt*=1-c.brake;
  /* Drehrate mit Trägheit; bei Tempo nahe 0 dreht man sich auf der Stelle (langsamer) */
  if(c.free&&this.active&&c.mode!=='lenkrad'){
   /* ohne Wendekreis: der Vogel fliegt sofort dorthin, wohin der Daumen zeigt (kurz geglättet fürs Auge) */
   const d=wrap(Math.atan2(c.dir[1],c.dir[0])-this.h),k=Math.min(1,dt*18);
   this.w=d*k/Math.max(dt,1e-3);this.h=wrap(this.h+d*k);
  }else{
   const wmax=p.turn*(this.v<1?.6:1);
   this.w+=clamp(clamp(wt,-wmax,wmax)-this.w,-p.tacc*dt,p.tacc*dt);
   this.h=wrap(this.h+this.w*dt);
  }
  /* Höhe: weich zum Ziel; im Lenkrad-Modus steuert climb direkt */
  if(c.mode==='lenkrad'&&c.climb)this.altC=clamp(this.alt+c.climb*(c.climb>0?p.climb:p.sink)*.6,p.aMin,p.aMax);
  if(p.idle==='circle'&&!this.active&&c.mode!=='lenkrad')this.altC=Math.min(p.aMax,this.altC*(1+.02*dt));   /* Thermik */
  this.altT=p.idle==='sit'&&!this.active&&c.mode!=='lenkrad'?p.aMin:this.altC;   /* Taube setzt sich, fliegt danach auf die alte Höhe */
  const hk=1+this.alt/25;   /* je höher, desto schneller ändert sich die Höhe */
  const vzt=clamp((this.altT-this.alt)*1.6,-p.sink*hk,p.climb*hk);
  this.vz+=clamp(vzt-this.vz,-30*hk*dt,30*hk*dt);
  this.alt=clamp(this.alt+this.vz*dt,p.aMin,p.aMax);
  /* Tempo: zum Wunsch, dazu Energie: Sinken beschleunigt, Steigen bremst */
  const a=c.brake>.02?p.acc*2.5:p.acc;
  this.v+=clamp(vt-this.v,-a*dt,a*dt)-this.vz/hk*.35*dt;
  this.v=clamp(this.v,0,p.vMax*1.45);
  if(p.vMin>0&&this.v<p.vMin*.8)this.v+=p.acc*dt;
  /* Schräglage für die Grafik: aus Drehrate und Tempo */
  const bt=clamp(this.w*(this.v+2)/(p.turn*(p.vMax*.5+2)),-1,1)*.9;
  this.bank+=(bt-this.bank)*Math.min(1,dt*6);
  /* Flügelschlag: schnell beim Steigen und Beschleunigen, Gleitphasen je Vogel */
  const work=clamp((vt-this.v)/(p.vMax*.3),0,1)+clamp(this.vz/p.climb,0,1)+(this.v<1.5&&p.idle==='hover'?1:0);
  if(this.glideT>0)this.glideT-=dt;
  const flapping=work>.15||this.glideT<=0&&Math.random()<dt*(1-p.glide)*3||this.v<2&&!this.sit;
  if(flapping&&this.glideT<=0&&work<.15&&Math.random()<dt*p.glide*2)this.glideT=1+p.glide*2;
  const fr=this.sit?0:flapping&&this.glideT<=0?p.flap*(1+work*.6):0;
  if(fr)this.ph+=fr*dt*Math.PI*2;else this.ph+=(Math.round(this.ph/Math.PI/2)*Math.PI*2-this.ph)*Math.min(1,dt*6);
  this.sit=p.idle==='sit'&&!this.active&&this.v<.4&&this.alt<=p.aMin+.6;
  /* bewegen; Taube nickt mit jedem Schlag */
  let v=this.v*(1+Math.max(0,this.alt-40)/40);   /* hoch oben kommt man auf der Karte schneller voran */
  if(p.jerk&&fr)v*=1+.18*Math.sin(this.ph);
  this.x+=Math.cos(this.h)*v*dt;this.y+=Math.sin(this.h)*v*dt;
  /* Kartenrand: zurück zur Mitte drehen */
  if(this.x<2||this.y<2||this.x>W-2||this.y>H-2){const d=wrap(Math.atan2(H/2-this.y,W/2-this.x)-this.h);this.h+=clamp(d,-2*dt,2*dt)}
  this.x=clamp(this.x,0,W);this.y=clamp(this.y,0,H);
 }
 /* Zoom aus der Höhe (tief = nah), bei hohem Tempo etwas weiter weg */
 zoom(max){const a=this.alt,z=a<=100?2.2*Math.pow(8/(a+8),.55):.5256*Math.pow(108/(a+8),.98);return clamp(z*(1-.12*clamp(this.v/this.p.vMax,0,1.4)),ZMIN,max)}
 /* Flügel offen 0..1 */
 wing(){return this.sit?0:.62+.38*Math.cos(this.ph)}
 /* für Mitspieler: [x,y,h,alt,art,flügel] */
 pack(){return[+this.x.toFixed(2),+this.y.toFixed(2),+this.h.toFixed(3),Math.round(this.alt),BIRD_KEYS.indexOf(this.kind),+this.wing().toFixed(2)]}
}

/* Steuereingaben → c für step(). sx,sy: Bildschirmrichtung (Stick, Tasten, Neigen), toW: Bildschirm → Welt */
export function tiltDir(g){
 /* Murmel: rechts kippen = rechts, Oberkante weg = nach oben */
 if(!g)return null;
 const x=tiltShare(g.roll,3*D2R,18*D2R)*g.k,y=-tiltShare(g.pitch,3*D2R,18*D2R)*g.k;
 return[x,-y];
}
export function wheelTurn(g){return g?tiltShare(g.roll,DEAD*D2R,FULL*D2R)*g.k:0}

/* Vogel von oben zeichnen: a = Bildschirmwinkel der Flugrichtung, bank = Schräglage -1..1 */
export function drawBird(g,kind,sx,sy,a,wing,scale,shadow,col,bank=0,speed=0){
 const p=BIRDS[kind]||BIRDS.taubos,S=p.span*scale/2;
 if(shadow){g.save();g.globalAlpha=.22;g.fillStyle='#000';g.translate(shadow[0],shadow[1]);g.rotate(a+Math.PI/2);g.beginPath();g.ellipse(0,0,S*(.5+.5*wing),S*.3,0,0,Math.PI*2);g.fill();g.restore()}
 g.save();g.translate(sx,sy);g.rotate(a+Math.PI/2);
 /* Fahrtwind */
 if(speed>.65){g.strokeStyle='rgba(255,255,255,'+Math.min(.5,(speed-.65)*1.5)+')';g.lineWidth=1.5;
  for(const o of[-.7,.7,-.35,.35]){const l=S*(1+speed)*(.6+.4*Math.abs(o));g.beginPath();g.moveTo(o*S,S*.2);g.lineTo(o*S,S*.2+l);g.stroke()}}
 const w=.3+.7*wing,L=1-.45*Math.max(0,bank),R=1-.45*Math.max(0,-bank);   /* kurveninnerer Flügel kürzer */
 g.fillStyle=p.col;g.strokeStyle='#fffa';g.lineWidth=1.2;
 for(const sd of[-1,1]){const k=w*(sd<0?L:R);g.beginPath();g.moveTo(0,-S*.15);
  if(kind==='schwalbe'){g.lineTo(sd*S*k,S*.3);g.lineTo(sd*S*k*.72,S*.4);g.lineTo(0,S*.12)}
  else{g.quadraticCurveTo(sd*S*k*.6,-S*.5,sd*S*k,-S*.02);g.lineTo(sd*S*k*.85,S*.12);g.quadraticCurveTo(sd*S*k*.5,S*.28,0,S*.2)}
  g.closePath();g.fill();g.stroke()}
 g.beginPath();g.ellipse(0,0,S*.16,S*.42,0,0,Math.PI*2);g.fill();g.stroke();
 g.beginPath();
 if(kind==='schwalbe'){g.moveTo(-S*.1,S*.35);g.lineTo(-S*.24,S*.9);g.lineTo(0,S*.52);g.lineTo(S*.24,S*.9);g.lineTo(S*.1,S*.35)}
 else{g.moveTo(-S*.12,S*.35);g.lineTo(-S*.22,S*.64);g.lineTo(S*.22,S*.64);g.lineTo(S*.12,S*.35)}
 g.closePath();g.fill();g.stroke();
 g.fillStyle=p.head;g.beginPath();g.arc(0,-S*.42,S*(kind.includes('eule')?.21:.14),0,Math.PI*2);g.fill();g.stroke();
 if(kind.includes('eule')){g.fillStyle='#111';for(const sd of[-1,1]){g.beginPath();g.arc(sd*S*.08,-S*.46,S*.04,0,7);g.fill()}}
 if(kind==='adler'){g.fillStyle='#e8b830';g.beginPath();g.moveTo(-S*.05,-S*.55);g.lineTo(S*.05,-S*.55);g.lineTo(0,-S*.68);g.fill()}
 if(col){g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();g.arc(0,0,S*.6,0,Math.PI*2);g.stroke()}
 g.restore();
}
