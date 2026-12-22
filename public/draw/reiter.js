/* Ewig Kölle – Zeichnen: Reiter (Pferd + Reiter) und Stall. Reine Zeichenfunktionen, der Canvas-Kontext g kommt von render.js. */

const el=(g,x,y,rx,ry,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()};
const ln=(g,x0,y0,x1,y1,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
const pl=(g,pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill()};

/* Ein Reiter am Bildpunkt (sx,sy). r = Regiment (side, mv, eng, rout, id), left = Blick nach links, i = Platz in der Formation.
   pcol = Spielerfarbe (nur eigene Reiter: Schild) */
export function drawRider(g,sx,sy,r,time,i,pcol,left){
 const t=time*11+i*1.7+r.id,mv=r.mv,fight=r.eng&&!r.rout,foe=!!r.side;
 const gal=mv?Math.sin(t):0,bob=mv?Math.abs(Math.sin(t))*2:0;
 const coat=foe?'#3a2a20':['#8a5a36','#d8d0c0','#5a4030'][r.id%3],dark=foe?'#241810':'#3a2418';
 g.save();g.translate(sx,sy);g.scale(.52,.52);if(left)g.scale(-1,1);
 el(g,0,2,17,5,'rgba(0,0,0,.25)');
 /* Beine: vorn/hinten gegenläufig */
 for(const [lx,ph] of [[-11,0],[-7,Math.PI],[9,Math.PI],[13,0]]){const sw=mv?Math.sin(t+ph)*6:0;ln(g,lx,-12-bob,lx+sw,0,dark,3)}
 /* Rumpf, Hals, Kopf, Schweif */
 el(g,0,-17-bob,16,8,coat);el(g,5,-19-bob,9,5,coat);
 pl(g,[[10,-20-bob],[19,-33-bob+gal*.6],[24,-31-bob+gal*.6],[16,-17-bob]],coat);
 el(g,23,-31-bob+gal*.6,5.5,3.6,coat,.5);
 ln(g,15,-32-bob+gal,10,-22-bob,dark,2.4);
 ln(g,-15,-20-bob,-23,-12-bob+gal*3,dark,3);
 /* Reiter */
 const ry=-24-bob;
 pl(g,[[-3,ry],[4,ry],[3,ry-12],[-3,ry-12]],foe?'#6a5a3a':'#b8a070');
 el(g,0,ry-17,4.6,4.6,'#f0c9a0');
 pl(g,[[-5,ry-18],[5,ry-18],[3,ry-24],[-3,ry-24]],foe?'#c89a4a':'#8a939b');
 if(!foe&&pcol)el(g,-5,ry-6,4,6,pcol);else if(foe)el(g,-5,ry-6,4,6,'#9a3a2a');
 /* Lanze: gestreckt im Galopp und beim Angriff, sonst aufrecht */
 const a=fight||mv?-.25:-1.2;ln(g,3,ry-6,3+Math.cos(a)*24,ry-6+Math.sin(a)*24,'#a07a4a',2);
 el(g,3+Math.cos(a)*24,ry-6+Math.sin(a)*24,2.2,2.2,'#d5dde2');
 g.restore();
}

/* Stall: Holzbau mit Strohdach und offener Box, Heuballen davor. H = Hilfen aus render.js {P,prism,gable,faceY,line,poly,shade,TIMBER,THATCH} */
export function drawStall(g,b,time,H){
 const {P,prism,gable,faceY,line,TIMBER,THATCH,WALL='#a8784a'}=H,x=b.x,y=b.y;
 prism(x+.08,y+.12,x+1.92,y+1.88,0,3,'#9a8a70');
 prism(x+.12,y+.16,x+1.88,y+1.84,3,11,WALL);
 for(const fx of [.12,.7,1.3,1.88])line(P(x+fx,y+1.84,3),P(x+fx,y+1.84,14),TIMBER,1.6);
 gable(x+.12,y+.16,x+1.88,y+1.84,14,13,THATCH,WALL,true);
 faceY(x+.5,x+1.5,y+1.84,3,11,'#2e1c10'); /* offene Box */
 const q=P(x+1,y+1.84,6),n=b.ho|0,s=Math.sin(time*2+b.id)*1.2;
 if(n>0){g.fillStyle='#6a4a30';g.beginPath();g.ellipse(q[0],q[1]-2,4.5,3.4,0,0,7);g.fill();g.fillStyle='#e8d8b0';g.beginPath();g.arc(q[0]+4,q[1]-6+s,2,0,7);g.fill()}
 const h=P(x+1.7,y+2.05,0);g.fillStyle='#d8b84a';g.fillRect(h[0]-5,h[1]-5,10,5);g.fillStyle='#b89a3a';g.fillRect(h[0]-5,h[1]-5,10,1.5);
}
