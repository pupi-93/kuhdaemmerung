/* Ewig Kölle – Zeichnen für Straßen, Brücken, Transport: Pflaster (alter Canvas-Boden), Raster-Hilfslinien,
   Esel und Karren, Eselstall und Wagnerei. Werkzeuge (t.g, t.P, t.poly …) kommen aus render.js. */
import {W,MAUER,RASTER,PAVE,ROAD,BRIDGE,GATE,id,inb} from '../sim.js';

export const PAVEC=['#a9a49a','#aaa59a','#b4ad9e','#c4c6c4']; /* Pflasterfarbe je Jahreszeit */
const isR=t=>t===ROAD||t===PAVE||t===BRIDGE||t===GATE;

/* Pflasterfeld im Canvas-Boden (?gl=0): Mittelplatte plus Arme, Fugen */
export function paveTile(t,x,y,TT,s){
 const at=(u,v)=>t.P(x+u,y+v),col=PAVEC[s]||PAVEC[0],dk=t.shade(col,-.25);
 const q=(u0,v0,u1,v1)=>t.poly([at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],col);
 q(.2,.2,.8,.8);
 for(const [a,b,u0,v0,u1,v1] of [[1,0,.7,.2,1,.8],[-1,0,0,.2,.3,.8],[0,1,.2,.7,.8,1],[0,-1,.2,0,.8,.3]])
  if(inb(x+a,y+b)&&isR(TT[id(x+a,y+b)]))q(u0,v0,u1,v1);
 for(let i=1;i<4;i++){t.line(at(.2,i/4),at(.8,i/4),dk,.6);t.line(at(i/4,.2),at(i/4,.8),dk,.6)}
}

/* Raster-Hilfslinien beim Wegebauen (ab der Römerzeit): Cardo und Decumanus kräftig, Rasterlinien in der Mauer zart */
export function rasterGuide(t,st){
 if(!st.S||!(st.S.era>=1)||!['road','pave','zone'].includes(st.mode))return;
 const g=t.g,R=RASTER,M=MAUER,a=.75+.25*Math.sin(st.time*2),z=1/Math.max(.25,st.cam.z); /* Linien und Schrift gleich dick, egal wie weit gezoomt */
 const ln=(x0,y0,x1,y1,col,w,al,dash)=>{g.globalAlpha=al;g.setLineDash(dash.map(d=>d*z));g.lineDashOffset=-(st.time*10%40)*z;t.line(t.P(x0,y0),t.P(x1,y1),col,w*z);g.setLineDash([]);g.globalAlpha=1};
 for(let x=R.cx-R.n*Math.floor((R.cx-M.x0)/R.n);x<=M.x1;x+=R.n)if(x!==R.cx)ln(x+.5,M.y0,x+.5,M.y1+1,'#fff3c0',2,.7*a,[6,6]);
 for(let y=R.cy-R.n*Math.floor((R.cy-M.y0)/R.n);y<=M.y1;y+=R.n)if(y!==R.cy)ln(M.x0,y+.5,M.x1+1,y+.5,'#fff3c0',2,.7*a,[6,6]);
 ln(R.cx+.5,M.y0-20,R.cx+.5,M.y1+21,'#ffcf3a',4,.95*a,[14,6]);
 ln(M.x0-20,R.cy+.5,M.x1+1,R.cy+.5,'#ffcf3a',4,.95*a,[14,6]);
 g.font=`bold ${Math.round(13*z)}px system-ui`;g.textAlign='center';
 for(const [x,y,s] of [[R.cx+.5,M.y0-2,'Cardo maximus'],[M.x0-3,R.cy+.5,'Decumanus maximus']]){const p=t.P(x,y);
  g.fillStyle='rgba(40,20,0,.6)';const w=g.measureText(s).width+10*z;g.fillRect(p[0]-w/2,p[1]-22*z,w,18*z);g.fillStyle='#ffe08a';g.fillText(s,p[0],p[1]-8*z)}
}

/* Esel mit Packtaschen (v=1) oder Eselkarren mit Kiste (v=2), Farbe der Ware */
export function drawVehicle(t,c,time,gcol){
 const [fx,fy]=t.P(c.x,c.y),k=time*10+c.id,bob=Math.abs(Math.sin(k))*1.2,sw=Math.sin(k)*2,g=t.g;
 t.ell(fx,fy,c.v===2?14:10,4,'rgba(0,0,0,.25)');
 g.save();g.translate(fx,fy);g.scale(.8,.8);if(c.flip)g.scale(-1,1);
 const fur='#8a7f74',dk=t.shade(fur,-.35);
 const donkey=(ox)=>{
  for(const lx of [-7,-3,3,7]){const l=lx<0?sw:-sw;t.line([ox+lx,-8+bob],[ox+lx+l*.6,0],dk,2.2)}
  t.ell(ox,-12+bob,10,5,fur);t.ell(ox,-10+bob,8,2.5,t.shade(fur,.25));
  t.poly([[ox+7,-14+bob],[ox+11,-22+bob],[ox+15,-20+bob],[ox+11,-12+bob]],fur);
  t.ell(ox+15,-20+bob,4,2.6,t.shade(fur,-.1));t.circ(ox+18,-19+bob,1,'#ddd');
  t.line([ox+11,-23+bob],[ox+10,-30+bob],dk,2);t.line([ox+13,-23+bob],[ox+14,-30+bob],dk,2);
  t.line([ox-10,-13+bob],[ox-13,-6+bob],dk,1.4)};
 if(c.v===2){ /* Karren hinter dem Esel */
  donkey(10);
  t.line([-4,-10],[4,-12+bob],'#5e3b1f',2);
  t.poly([[-20,-10],[-2,-10],[-2,-20],[-20,-20]],'#9a6a3a');t.poly([[-20,-20],[-2,-20],[-4,-23],[-18,-23]],t.shade('#9a6a3a',.2));
  t.poly([[-17,-20],[-6,-20],[-6,-27],[-17,-27]],gcol);t.poly([[-17,-27],[-6,-27],[-8,-29],[-15,-29]],t.shade(gcol,.25));
  t.circ(-11,-7,6,'#5e3b1f');t.circ(-11,-7,4,'#8a5d36');const a=time*6;t.line([-11-Math.cos(a)*4,-7-Math.sin(a)*4],[-11+Math.cos(a)*4,-7+Math.sin(a)*4],'#5e3b1f',1.2);
 }else{
  donkey(0);
  t.ell(-3,-15+bob,4,5,gcol);t.ell(3,-14+bob,3.5,4.5,t.shade(gcol,-.2));t.line([-5,-18+bob],[5,-18+bob],'#6b4a2b',1.5);
  /* Treiber läuft nebenher */
  g.translate(-14,2);g.scale(.8,.8);t.humanA('#7a6a4a','#f0c9a0',null,{sw,bob,hair:'#4a3a2a',tool:1,ang:-.5,len:14,stem:'#6b4a2b'});
 }
 g.restore();
}

/* Gebäude: Eselstall (Holzstall mit Koppel) und Wagnerei (Werkstatt mit Rad). haus = anderes Haus im Thema einer späteren Epoche */
export const BAU={
 stall(t,b,o,haus){const x=b.x,y=b.y,THATCH='#c9a85a';
  t.fence(x+.06,y+.5,x+.94,y+.94);
  if(haus)haus();else{t.prism(x+.1,y+.08,x+.9,y+.46,0,10,'#9a6a3a');t.gable(x+.1,y+.08,x+.9,y+.46,10,8,THATCH,'#9a6a3a',true);
  t.faceY(x+.4,x+.6,y+.46,0,8,'#3b2414')}
  if(b.wk){const p=t.P(x+.5,y+.72),k=Math.sin(o.time*1.5+b.id)*1.5;t.ell(p[0],p[1],8,3,'rgba(0,0,0,.2)');
   t.g.save();t.g.translate(p[0],p[1]);t.g.scale(.7,.7);
   for(const lx of [-6,-2,3,7])t.line([lx,-7],[lx,0],'#5a4f44',2);t.ell(0,-10,9,4.5,'#8a7f74');
   t.ell(11,-15+k,3.5,2.4,'#7a6f64');t.line([10,-17+k],[9,-23+k],'#5a4f44',1.8);t.line([12,-17+k],[13,-23+k],'#5a4f44',1.8);t.g.restore()}},
 wagner(t,b,o,haus){const x=b.x,y=b.y;
  if(haus)haus();else{t.prism(x+.12,y+.12,x+.88,y+.7,0,11,'#b08454');t.gable(x+.12,y+.12,x+.88,y+.7,11,9,'#b5533a','#b08454',false);
  t.faceY(x+.3,x+.6,y+.7,0,9,'#3b2414')}
  const p=t.P(x+.78,y+.86,7);t.circ(p[0],p[1],7,'#5e3b1f');t.circ(p[0],p[1],5,'#8a5d36');
  for(let i=0;i<4;i++){const a=i*Math.PI/4+(b.wk?o.time:0);t.line([p[0]-Math.cos(a)*5,p[1]-Math.sin(a)*5],[p[0]+Math.cos(a)*5,p[1]+Math.sin(a)*5],'#5e3b1f',1.2)}
  if(b.wk)t.smoke(x+.3,y+.3,28,o.time+b.id,2)}
};
export const BAU_H={stall:22,wagner:30};
