/* Ewig Kölle – Pfeile der Türme: fliegen in einem Bogen vom Turm zum Ziel. Reine Client-Grafik, Daten kommen als Schnappschuss-Feld „ar“. */
export const ARROWS=[];
const T=.4; /* Flugzeit in Sekunden */
export function addArrows(list){for(const [x0,y0,x1,y1] of list){if(ARROWS.length>120)break;ARROWS.push({x0,y0,x1,y1,t:-Math.random()*.25})}}
export function stepArrows(dt){for(const a of ARROWS)a.t+=dt;for(let i=ARROWS.length-1;i>=0;i--)if(ARROWS[i].t>T)ARROWS.splice(i,1)}
/* P(x,y,z) = Weltpunkt → Bildpunkt */
export function drawArrows(g,P){
 for(const a of ARROWS){if(a.t<0)continue;
  const f=a.t/T,at=(k)=>{const x=a.x0+(a.x1-a.x0)*k,y=a.y0+(a.y1-a.y0)*k,z=30*(1-k)+4*k+Math.sin(k*Math.PI)*22;return P(x,y,z)};
  const p=at(f),q=at(Math.max(0,f-.14));
  g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(p[0],p[1]);g.stroke();
  g.strokeStyle='#e8e0c8';g.lineWidth=.8;g.beginPath();g.moveTo(p[0]-(p[0]-q[0])*.15,p[1]-(p[1]-q[1])*.15);g.lineTo(p[0],p[1]);g.stroke();
 }
}
