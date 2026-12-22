/* Ewig Kölle – Zeichnen: Brauhaus (2×2). Langes Fachwerkhaus mit Ziegeldach und Schornstein, davor Biergarten, Fässer und Köbes. h = Hilfen aus render.js, haus = anderes Haus im Thema einer späteren Epoche */
export const DRAW_BRAU={
 brauhaus(b,o,h,haus){
  const {x,y}=b,{P,g,rect,line,ell,circ}=h,t=o.time,W='#efe6d2',T='#5a3a22',D='#a8482e',v=b.id;
  h.poly([P(x+.04,y+.04),P(x+1.96,y+.04),P(x+1.96,y+1.96),P(x+.04,y+1.96)],'#b8a88a');
  /* Haus: Steinsockel, Putz mit Fachwerk, Ziegeldach */
  if(haus)haus();else{h.prism(x+.12,y+.12,x+1.88,y+1.1,0,5,'#b0a58e');h.prism(x+.14,y+.14,x+1.86,y+1.08,5,17,W);
  for(let i=0;i<=6;i++)line(P(x+.14+i*.286,y+1.08,5),P(x+.14+i*.286,y+1.08,22),T,1.6);
  line(P(x+.14,y+1.08,14),P(x+1.86,y+1.08,14),T,1.4);line(P(x+.14,y+1.08,5),P(x+.43,y+1.08,14),T,1.2);line(P(x+1.86,y+1.08,5),P(x+1.57,y+1.08,14),T,1.2);
  for(const i of [.5,1.35])h.faceY(x+i,x+i+.14,y+1.08,9,8,b.wk?'#ffd060':'#4a4038');
  h.faceY(x+.88,x+1.12,y+1.08,0,13,'#3b2414');
  h.gable(x+.1,y+.1,x+1.9,y+1.12,22,17,D,W,true);
  h.prism(x+1.4,y+.45,x+1.58,y+.62,30,16,'#8a7a6a');if(b.wk)h.smoke(x+1.49,y+.53,48,t+v*3,4)}
  /* Schild mit zwei Krügen */
  const s=P(x+1.25,y+1.2,24);line(P(x+1.25,y+1.08,24),s,T,1.6);rect(s[0]-6,s[1],13,9,'#2a4a9a');for(const i of [-4,2]){rect(s[0]+i,s[1]+3,3.5,5,'#f2c040');rect(s[0]+i,s[1]+1.5,3.5,2,'#fffaf0')}
  /* Fässer, gestapelt */
  for(const[fx,fy,fz]of [[1.62,1.32,0],[1.82,1.32,0],[1.72,1.32,9]]){const f=P(x+fx,y+fy,fz);rect(f[0]-5,f[1]-10,10,10,'#8a5a2a');rect(f[0]-5,f[1]-10,3,10,'#b0743a');line([f[0]-5,f[1]-7.5],[f[0]+5,f[1]-7.5],'#33333a',1.2);line([f[0]-5,f[1]-2.5],[f[0]+5,f[1]-2.5],'#33333a',1.2)}
  /* Biergarten: Tische, Gäste, wenn offen */
  [[.35,1.5],[.95,1.65]].forEach(([tx,ty],k)=>{h.prism(x+tx,y+ty,x+tx+.36,y+ty+.18,0,6,'#7a4a22','#a8703a');
   if(b.wk)for(let i=0;i<2;i++){const p=P(x+tx+.08+i*.22,y+ty-.06),n=Math.sin(t*3+i*2+k+v)*.6;rect(p[0]-2.5,p[1]-11+n,5,8,['#b04030','#3a6ab0','#4a8a3a','#c08a30'][k*2+i]);circ(p[0],p[1]-13+n,2.4,'#f0c9a0');const q=P(x+tx+.08+i*.22,y+ty+.08,6);rect(q[0]-1,q[1]-5,2.2,5,'#f2c040');rect(q[0]-1,q[1]-6.2,2.2,1.6,'#fffaf0')}});
  /* der Köbes mit Kranz */
  if(b.wk){const k=P(x+.8+Math.sin(t*.8+v)*.18,y+1.36);g.save();g.translate(k[0],k[1]);ell(0,1,5,2,'rgba(0,0,0,.25)');rect(-2.5,-2,2,3,'#2a2a2a');rect(.5,-2,2,3,'#2a2a2a');
   rect(-2.5,-11,5,9,'#2a4a9a');rect(-2,-6,4,5,'#1c2c58');circ(0,-13,2.6,'#f0c9a0');ell(6,-9,4.5,1.6,'#8e9096');for(const gx of [4,6,8])rect(gx-.8,-13,1.6,4,'#f2c040');g.restore()}
 }};
