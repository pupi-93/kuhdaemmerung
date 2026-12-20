/* Ewig Kölle – Jagd: die Welt. Breites Waldpanorama in Ebenen (Parallaxe). Ebenen werden einmal vorgezeichnet (1× Auflösung),
   Himmel, Büsche und Farn vorn live. Tiefe z: 0 = fern, 1 = mitte, 2 = nah. */
export const VW=360,WW=1080; /* Bildbreite, Breite der nahen Ebene */
export const PZ=z=>.45+z*.175; /* Parallaxe je Tiefe */
export const LW=p=>VW+(WW-VW)*p; /* Breite einer Ebene */
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
/* Boden-y und Maßstab je Tiefe (VH wächst im Hochformat) */
export const groundY=(z,VH)=>z<=2?VH*(.5+z*.075+z*z*.0225):VH*(.8+(z-2)*.3);
export const scaleZ=z=>.5+z*.3+(z>2?(z-2)*.6:0);
function layer(p,VH,fn){const w=Math.ceil(LW(p)),c=document.createElement('canvas');c.width=w;c.height=Math.ceil(VH);fn(c.getContext('2d'),w);return{p,c}}
function tree(b,x,y,s,col,dark){b.fillStyle=dark;b.fillRect(x-1.6*s,y-12*s,3.2*s,12*s);
 for(let i=0;i<4;i++){b.fillStyle=i%2?col:dark;b.beginPath();b.moveTo(x-(11-i*2)*s,y-8*s-i*8*s);b.lineTo(x,y-26*s-i*8*s);b.lineTo(x+(11-i*2)*s,y-8*s-i*8*s);b.fill()}}
function oak(b,x,y,s,col){b.fillStyle='#3a2818';b.fillRect(x-3*s,y-26*s,6*s,26*s);for(const [dx,dy,r] of [[-9,-30,12],[9,-32,13],[0,-42,14],[-14,-40,9],[14,-44,9]]){b.fillStyle=col;b.beginPath();b.arc(x+dx*s,y+dy*s,r*s,0,7);b.fill()}
 b.fillStyle='#ffffff14';b.beginPath();b.arc(x+4*s,y-46*s,8*s,0,7);b.fill()}
function ground(b,w,y0,VH,c0,c1){const gr=b.createLinearGradient(0,y0,0,VH);gr.addColorStop(0,c0);gr.addColorStop(1,c1);b.fillStyle=gr;b.beginPath();b.moveTo(0,VH);
 for(let x=0;x<=w;x+=8)b.lineTo(x,y0-Math.sin(x*.013)*3-Math.sin(x*.041)*1.5);b.lineTo(w,VH);b.fill();
 b.fillStyle='#ffffff10';for(let i=0;i<w/6;i++){const x=rnd()*w,y=y0+rnd()*(VH-y0);b.fillRect(x,y,1.5,3)}}
export function makeWelt(VH){
 const L=[];
 L.push(layer(.08,VH,(b,w)=>{b.fillStyle='#9ab8b0';b.beginPath();b.moveTo(0,VH);for(let x=0;x<=w;x+=6)b.lineTo(x,VH*.4-Math.sin(x*.01)*14-Math.sin(x*.031)*6);b.lineTo(w,VH);b.fill()}));
 L.push(layer(.22,VH,(b,w)=>{for(let x=0;x<w;x+=9+rnd()*6)tree(b,x,VH*.47,.5+rnd()*.2,'#5a8a6a','#4a7a5a');b.fillStyle='#e8f0d850';b.fillRect(0,VH*.43,w,VH*.06)}));
 L.push(layer(PZ(0),VH,(b,w)=>{for(let x=0;x<w;x+=22+rnd()*20)(rnd()<.6?tree:oak)(b,x,VH*.5,.75+rnd()*.25,'#3e7a44','#2e6234');ground(b,w,VH*.495,VH,'#8ab85a','#6a9a42')}));
 L.push(layer(PZ(1),VH,(b,w)=>{for(let x=0;x<w;x+=80+rnd()*90)oak(b,x,VH*.6,1.1+rnd()*.3,'#3a6e30');ground(b,w,VH*.595,VH,'#7aaa4c','#5a8a38');
  for(let i=0;i<w/40;i++){const x=rnd()*w,y=VH*.62+rnd()*VH*.08;b.fillStyle='#e8e0a0';b.beginPath();b.arc(x,y,1.5,0,7);b.fill()}}));
 L.push(layer(PZ(2),VH,(b,w)=>{ground(b,w,VH*.73,VH,'#6a9a40','#4a7a2c');for(let i=0;i<w/30;i++){const x=rnd()*w,y=VH*.76+rnd()*VH*.2;b.fillStyle=rnd()<.5?'#f0e070':'#f4f4f4';b.beginPath();b.arc(x,y,2,0,7);b.fill()}}));
 /* nahe Stämme vor den Tieren: zum Verstecken und Vorbeischauen */
 const front=layer(1.05,VH,(b,w)=>{for(let x=120;x<w;x+=260+rnd()*200){const s=2.2+rnd()*.6;b.fillStyle='#2a1c10';b.fillRect(x-7*s,0,14*s,VH);b.fillStyle='#3e2a18';b.fillRect(x-7*s,0,5*s,VH);
  b.fillStyle='#1e3a18';for(let i=0;i<5;i++){b.beginPath();b.arc(x+(rnd()-.5)*60,rnd()*VH*.12,20+rnd()*20,0,7);b.fill()}}});
 return{L,front};
}
/* Ebene zeichnen: Versatz nach Kameraschwenk cx (0–1) und Neigung cy */
export function drawLayer(g,l,cx,cy,VH){g.drawImage(l.c,-cx*(l.c.width-VW),-cy*VH*.12*(.5+l.p*.5))}
export function sky(g,VH,T,light){
 const s=g.createLinearGradient(0,0,0,VH*.5);s.addColorStop(0,`hsl(${28+light*170},${60-light*20}%,${62+light*12}%)`);s.addColorStop(1,'#f2e8c0');g.fillStyle=s;g.fillRect(-VW,-VH,VW*3,VH*2.5);
 g.fillStyle='#fff6d0';g.globalAlpha=.9;g.beginPath();g.arc(VW*.7,VH*(.42-light*.25),18,0,7);g.fill();g.globalAlpha=.15;g.beginPath();g.arc(VW*.7,VH*(.42-light*.25),34,0,7);g.fill();g.globalAlpha=1;
}
/* Büsche einer Tiefenreihe (live, damit Rascheln möglich ist). shake: Map x→Stärke */
const BUSH=[0,1,2].map(z=>{const o=[],w=LW(PZ(z));for(let x=40;x<w;x+=70+((x*37)%60))o.push(x);return o});
export function bushes(g,z,cx,cy,VH,T,rustle){
 const p=PZ(z),off=-cx*(LW(p)-VW),oy=-cy*VH*.12*(.5+p*.5),y=groundY(z,VH)+3,s=scaleZ(z);
 for(const x of BUSH[z]){const sx=x+off;if(sx<-40||sx>VW+40)continue;const r=rustle(z,x),sw=Math.sin(T*1.3+x)*1.2*s+(r?Math.sin(T*40)*3*r:0);
  for(const [dx,dy,rr,c] of [[-11,0,10,'#3e7a2e'],[11,0,10,'#3e7a2e'],[0,-6,12,'#4a8a36'],[4,2,9,'#468232'],[-3,-11,6,'#6aaa48']]){g.fillStyle=c;g.beginPath();g.arc(sx+(dx+sw)*s,y+dy*s+oy,rr*s,0,7);g.fill()}}
}
export const bushXs=z=>BUSH[z];
/* Farn und Gräser ganz vorn (Parallaxe > 1) */
export function farn(g,cx,VH,T){const w=LW(1.3),off=-cx*(w-VW);g.fillStyle='#2e5a22';
 for(let x=0;x<w;x+=7){const sx=x+off;if(sx<-20||sx>VW+20)continue;const h=10+Math.sin(x*1.7)*6+(x%49<8?14:0),sw=Math.sin(T*1.8+x*.2)*2.5;g.beginPath();g.moveTo(sx,VH);g.quadraticCurveTo(sx+sw,VH-h*.6,sx+3+sw*1.5,VH-h);g.lineTo(sx+5,VH);g.fill()}}
