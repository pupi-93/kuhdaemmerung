/* Ewig Kölle – Zeichnen: Wasserleitung, Jägerhütte, Schneiderei, kranke Häuser. In render.js registriert (DRAW).
   haus = anderes Haus im Thema einer späteren Epoche (draw/themen.js), Schmuck davor bleibt gleich.
   h = Zeichenhilfen aus render.js (h.g = Leinwand, h.P = Iso-Punkt, h.prism, h.gable …). */
const WET='#4aa8e0',DRY='#9a8f7a';
export const DRAW_WASSER={
 /* Leitung: gemauerte Rinne als Kreuz bis an die Feldränder, Nachbarn stoßen so aneinander. Blau = Wasser, grau = kein Anschluss */
 leitung(b,o,h){const {x,y}=b,w=b.st===7?DRY:WET,T='#c8bca2';
  h.prism(x+.36,y,x+.64,y+1,0,3,T);h.prism(x,y+.36,x+1,y+.64,0,3,T);
  h.poly([h.P(x+.44,y,3),h.P(x+.56,y,3),h.P(x+.56,y+1,3),h.P(x+.44,y+1,3)],w);
  h.poly([h.P(x,y+.44,3),h.P(x+1,y+.44,3),h.P(x+1,y+.56,3),h.P(x,y+.56,3)],w);
  h.prism(x+.38,y+.38,x+.62,y+.62,3,3,'#b0a58e'); /* Schacht */
  if(b.st!==7){const c=h.P(x+.5,y+.5,7),f=(o.time*1.5+b.id*.37)%1;h.g.globalAlpha=.7*(1-f);h.circ(c[0],c[1]-f*3,1.5+f*2,'#bfe6ff');h.g.globalAlpha=1}},
 /* Jägerhütte: Rindenhütte, Felle zum Trocknen, Geweih über der Tür */
 jaeger(b,o,h,haus){const {x,y}=b;
  if(haus)haus();else{h.prism(x+.2,y+.3,x+.75,y+.8,0,9,'#7a5a3a');h.pyramid(x+.16,y+.26,x+.8,y+.84,9,13,'#5a4a2a',.05);h.faceY(x+.4,x+.55,y+.8,0,7,'#2a1a10')}
  const a=h.P(x+.47,y+.8,10);h.line([a[0]-4,a[1]-3],a,'#e8dcc0',1.2);h.line([a[0]+4,a[1]-3],a,'#e8dcc0',1.2);
  h.line(h.P(x+.82,y+.3,0),h.P(x+.82,y+.3,12),'#4a3020',1.4);h.line(h.P(x+.82,y+.9,0),h.P(x+.82,y+.9,12),'#4a3020',1.4);
  h.line(h.P(x+.82,y+.3,11),h.P(x+.82,y+.9,11),'#4a3020',1.2);
  h.poly([h.P(x+.84,y+.38,11),h.P(x+.84,y+.6,11),h.P(x+.84,y+.58,4),h.P(x+.84,y+.4,5)],'#a8703a');
  h.poly([h.P(x+.84,y+.66,11),h.P(x+.84,y+.84,11),h.P(x+.84,y+.82,5),h.P(x+.84,y+.68,6)],'#8a5a30');
  /* Trophäen an der Front: Geweih, Hörner, Felle */
  const T=b.tro?Object.keys(b.tro):[];T.slice(0,5).forEach((k,i)=>{const q=h.P(x+.24+i*.12,y+.8,6+(i%2)*1.5),c={weiss:'#f4f4ff',gold:'#f0c030',ur:'#efe6d2',hirsch:'#d8c8a0',baer:'#5a3a22',wolf:'#8a8a90'}[k];
   if(k==='baer'||k==='wolf')h.poly([[q[0]-2.5,q[1]-2],[q[0]+2.5,q[1]-2],[q[0]+2,q[1]+2.5],[q[0]-2,q[1]+2.5]],c);
   else if(k==='ur'){h.line([q[0]-3,q[1]-2],[q[0]-1,q[1]],c,1.2);h.line([q[0]+3,q[1]-2],[q[0]+1,q[1]],c,1.2)}
   else{h.line([q[0]-3,q[1]-3],q,c,1);h.line([q[0]+3,q[1]-3],q,c,1);h.line([q[0]-2,q[1]-1.5],[q[0]-3.5,q[1]-1.5],c,.8);h.line([q[0]+2,q[1]-1.5],[q[0]+3.5,q[1]-1.5],c,.8);if(k==='gold'||k==='weiss')h.circ(q[0],q[1]-4,1,'#fff8c0')}});
  /* Wolfsrudel lauert vor der Hütte (steht im zwischengespeicherten Bildchen, daher fest) */
  [[.05,.95,1],[.95,1.05,-1],[.45,1.2,1],[1.05,.45,-1]].slice(0,b.wf||0).forEach(([dx,dy,f])=>{const q=h.P(x+dx,y+dy,0);
   h.ell(q[0],q[1],4.5,1.6,'rgba(0,0,0,.3)');h.poly([[q[0]-4*f,q[1]-4.5],[q[0]+3*f,q[1]-4.5],[q[0]+3*f,q[1]-1.5],[q[0]-4*f,q[1]-1.5]],'#7a7a80');
   h.line([q[0]-3*f,q[1]-1.5],[q[0]-3*f,q[1]],'#5a5a60',1);h.line([q[0]+2*f,q[1]-1.5],[q[0]+2*f,q[1]],'#5a5a60',1);
   h.circ(q[0]+4*f,q[1]-5.5,2,'#8a8a90');h.poly([[q[0]+3*f,q[1]-7],[q[0]+3.6*f,q[1]-9],[q[0]+4.4*f,q[1]-7]],'#6a6a70');h.line([q[0]-4*f,q[1]-4],[q[0]-6.5*f,q[1]-5.5],'#6a6a70',1.4);h.circ(q[0]+4.9*f,q[1]-5.8,.6,'#ffd040')})},
 /* Schneiderei: kleines Haus, Webrahmen mit Tuch davor */
 schneider(b,o,h,haus){const {x,y}=b;
  if(haus)haus();else{h.prism(x+.15,y+.2,x+.75,y+.7,0,11,'#d8c8a0');h.gable(x+.15,y+.2,x+.75,y+.7,11,10,'#b5533a','#d8c8a0',true);h.faceY(x+.38,x+.52,y+.7,0,8,'#3b2414')}
  h.line(h.P(x+.3,y+.88,0),h.P(x+.3,y+.88,10),'#6a4a30',1.4);h.line(h.P(x+.8,y+.88,0),h.P(x+.8,y+.88,10),'#6a4a30',1.4);
  h.poly([h.P(x+.32,y+.88,9),h.P(x+.78,y+.88,9),h.P(x+.78,y+.88,3),h.P(x+.32,y+.88,3)],'#c84a4a');
  for(const f of [.42,.54,.66])h.line(h.P(x+f,y+.88,9),h.P(x+f,y+.88,3),'#efe6d2',.8)},
 /* krankes Haus: grünliche Wolke und Fähnchen über dem Dach */
 _krank(b,o,h){const c=h.P(b.x+.5,b.y+.5,30+b.lv*4);
  for(let i=0;i<3;i++){const f=(o.time*.6+i/3)%1;h.g.globalAlpha=.45*(1-f);h.circ(c[0]+Math.sin(i*2.1+o.time)*5,c[1]-f*14,3+f*5,'#9ac84a')}
  h.g.globalAlpha=1;h.line(c,[c[0],c[1]-12],'#3a2a1a',1.2);h.poly([[c[0],c[1]-12],[c[0]+8,c[1]-10],[c[0],c[1]-7]],'#e8d84a')}
};
/* Farben der Träger für die neuen Waren */
export const GCOL_WASSER={wild:'#8a3a2a',fell:'#b07a40',kleid:'#c84a4a'};
