/* Ewig Kölle – Zeichnen: Mauerturm (steht an der Mauer) und Baumstamm-Falle (hängt an der Mauer). In render.js registriert (DRAW).
   h = Zeichenhilfen aus render.js (h.P = Iso-Punkt, h.prism, h.poly, h.line). */
export const DRAW_VERT={
 /* Mauerturm: Steinklotz mit Zinnen, Schießscharte nach außen. Die Mauer schließt an seinen Seiten an */
 mauerturm(b,o,h){const {x,y}=b,S='#b9ab8c',D='#8a7c62';
  h.prism(x+.2,y+.2,x+.8,y+.8,0,24,S);
  h.prism(x+.14,y+.14,x+.86,y+.86,24,4,D);
  for(const [px,py] of [[.18,.18],[.82,.18],[.18,.82],[.82,.82]])h.prism(x+px-.07,y+py-.07,x+px+.07,y+py+.07,28,5,'#d8ccb0');
  h.prism(x+.46,y+.2,x+.54,y+.1,10,8,'#2c2620');
  h.line(h.P(x+.5,y+.5,32),h.P(x+.5,y+.5,46),'#5e3b1f',1.4);
  h.poly([h.P(x+.5,y+.5,46),h.P(x+.72,y+.5,44),h.P(x+.5,y+.5,40)],o.pcol||'#c33')},
 /* Falle: Holzgestell an der Mauer, zwei Seile, ein Stamm liegt bereit. Nach dem Auslösen ein kahler Balken */
 falle(b,o,h){const {x,y}=b,W='#8b5a2b',R='#c9a86a';
  h.prism(x+.12,y+.12,x+.88,y+.88,0,3,'#6a4a2a');
  h.line(h.P(x+.2,y+.2,3),h.P(x+.2,y+.2,26),'#5e3b1f',2);
  h.line(h.P(x+.8,y+.8,3),h.P(x+.8,y+.8,26),'#5e3b1f',2);
  h.line(h.P(x+.2,y+.5,24),h.P(x+.5,y+.5,16),R,1);
  h.line(h.P(x+.8,y+.5,24),h.P(x+.5,y+.5,16),R,1);
  h.prism(x+.05,y+.36,x+.95,y+.64,16,9,W)}
};
