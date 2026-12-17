/* Boden in WebGL2: die ganze Karte ist ein einziges Viereck. Drehen, Neigen und Zoomen rechnet die Grafikkarte –
   kostet nichts, egal wie groß die Karte ist. Je Feld liegen Farbe und Muster-Nummer in einer kleinen Textur (1 Texel = 1 Feld),
   die Muster (Wege, Ufer, Gras, Blumen …) in einem Atlas. Zonen, Hochwasser, Umkreise und Wasserglitzern macht der Shader.
   Ohne WebGL2 bleibt alles beim alten Canvas-Boden (render.js). */
import {W,H,GRASS,AUE,FOREST,CLAY,WATER,BACH,FORD,ROAD,BRIDGE,GATE,DIKE,PAVE,id,inb} from '../sim.js';
import {PAVEC} from '../draw/strassen.js';
import {GFX} from '../gfx.js';
import {VIEW,TW,TH,groundTop,shade,hs,vnoise,GRASSC,OVC} from '../render.js';

const VS=`#version 300 es
in vec2 aP;uniform vec2 uC,uR,uView;uniform vec3 uCam;uniform float uK;out vec2 vW;
void main(){vec2 d=aP-uC;float rx=d.x*uR.x-d.y*uR.y,ry=d.x*uR.y+d.y*uR.x;
 vec2 s=(vec2((rx-ry)*${TW/2}.,(rx+ry)*${TH/2}.*uK)-uCam.xy)*uCam.z+uView*.5;
 gl_Position=vec4(s/uView*2.-1.,0.,1.);gl_Position.y=-gl_Position.y;vW=aP;}`;
const FS=`#version 300 es
precision highp float;precision highp usampler2D;
in vec2 vW;uniform sampler2D uAtlas;uniform usampler2D uBase,uFlag,uOv;uniform float uT,uDecor,uGrid;uniform vec2 uMap;out vec4 o;
float hs(vec2 p,float n){float v=sin(p.x*127.1+p.y*311.7+n*74.7)*43758.5453;return fract(v);}
void main(){
 if(vW.x<0.||vW.y<0.||vW.x>=uMap.x||vW.y>=uMap.y)discard;
 vec2 t=floor(vW),f=vW-t;ivec2 ti=ivec2(t);
 uvec4 b=texelFetch(uBase,ti,0),fl=texelFetch(uFlag,ti,0),ov=texelFetch(uOv,ti,0);
 vec3 c=vec3(b.rgb)/255.;
 if(b.a>0u){float i=float(b.a);vec2 cell=vec2(mod(i,16.),floor(i/16.));
  vec4 d=texture(uAtlas,(cell+clamp(f,1./64.,63./64.))/16.);c=d.rgb*uDecor+c*(1.-d.a*uDecor);}
 if(uGrid>0.&&fl.r==0u&&(min(f.x,f.y)<.02||max(f.x,f.y)>.98))c=mix(c,vec3(.08,.14,.05),.22);
 if(fl.r>0u&&uDecor>.5){float ph=fract(uT*.5+hs(t,3.));vec2 d=f-vec2(.25+.5*hs(t,4.),.3+.4*ph);
  float a=abs(d.x-d.y)*.707,e=abs(d.x+d.y)*.707;c=mix(c,vec3(.9,.965,1.),sin(ph*3.1416)*.6*(1.-smoothstep(.08,.11,a))*(1.-smoothstep(.012,.03,e)));}
 if(fl.g>0u){vec2 q=abs(f-.5);float m=max(q.x,q.y);if(m<.42)c=mix(c,vec3(1.,.9,.5),.22);if(abs(m-.4)<.02)c=mix(c,vec3(1.,.9,.5),.55);}
 if(ov.a>0u)c=mix(c,vec3(ov.rgb)/255.,float(ov.a)/255.);
 if(fl.b>0u)c=mix(c,vec3(.184,.525,.784),.72+sin(uT*2.+t.x*.7+t.y*.3)*.05);
 o=vec4(c,1.);}`;

const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const isW=t=>t===WATER||t===BACH||t===FORD;
const isR=t=>t===ROAD||t===BRIDGE||t===GATE||t===PAVE;

/* Atlas: 16×16 Zellen à 64 px, von oben gesehen (u,v = Feldkoordinaten 0..1). Muster wie im alten tile(). */
const CELL=64;
function atlas(s){
 const c=document.createElement('canvas');c.width=c.height=CELL*16;const g=c.getContext('2d');g.lineCap='round';
 const cell=(i,f)=>{g.save();g.translate((i%16)*CELL,(i/16|0)*CELL);g.scale(CELL,CELL);g.beginPath();g.rect(0,0,1,1);g.clip();f();g.restore()};
 const circ=(x,y,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
 const quad=(u0,v0,u1,v1,col)=>{g.fillStyle=col;g.fillRect(u0,v0,u1-u0,v1-v0)};
 const ln=(a,b,c2,d,col,w,al=1)=>{g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c2,d);g.stroke();g.globalAlpha=1};
 const shore=m=>{const e=.07;if(m&1)ln(0,e,1,e,'#d7f1ff',.045,.55);if(m&2)ln(e,0,e,1,'#d7f1ff',.045,.55);if(m&4)ln(1-e,0,1-e,1,'#d7f1ff',.045,.55);if(m&8)ln(0,1-e,1,1-e,'#d7f1ff',.045,.55)};
 const road=s===3?'#b8ab92':'#b8925c',edge=shade(road,-.2);
 for(let m=0;m<16;m++){
  cell(1+m,()=>{quad(.28,.28,.72,.72,road);if(m&1)quad(.6,.28,1,.72,road);if(m&2)quad(0,.28,.4,.72,road);if(m&4)quad(.28,.6,.72,1,road);if(m&8)quad(.28,0,.72,.4,road);
   for(let i=0;i<2;i++)circ(.35+.3*hs(m,i,30),.35+.3*hs(m,i,31),.035,edge)});
  cell(17+m,()=>shore(m));
  cell(33+m,()=>{circ(.5,.5,.2,'#0d4f80',.25);shore(m)});
  cell(49+m,()=>{for(let i=0;i<3;i++)circ(.2+.6*hs(7,i,1),.2+.6*hs(7,i,5),.08,'#b9b2a0');shore(m)});
 }
  /* Pflasterstraße 96+m: graue Steinplatten mit Fugen, Arme wie beim Weg */
 const pc=PAVEC[s]||PAVEC[0],pd=shade(pc,-.25);
 for(let m=0;m<16;m++)cell(96+m,()=>{quad(.2,.2,.8,.8,pc);if(m&1)quad(.7,.2,1,.8,pc);if(m&2)quad(0,.2,.3,.8,pc);if(m&4)quad(.2,.7,.8,1,pc);if(m&8)quad(.2,0,.8,.3,pc);
  const fug=(u0,v0,u1,v1)=>{for(let k=1;k<6;k++){const f=k/6;if(f>u0&&f<u1)ln(f,v0,f,v1,pd,.016,.7);if(f>v0&&f<v1)ln(u0,f,u1,f,pd,.016,.7)}};
  fug(.2,.2,.8,.8);if(m&1)fug(.8,.2,1,.8);if(m&2)fug(0,.2,.2,.8);if(m&4)fug(.2,.8,.8,1);if(m&8)fug(.2,0,.8,.2)});
 for(const [k,ew] of [[65,1],[66,0]])cell(k,()=>{for(let i=0;i<5;i++){const f=.12+i*.19,col=i%2?'#9a6a3a':'#8a5a30';ew?quad(.05,f,.95,f+.15,col):quad(f,.05,f+.15,.95,col)}});
 cell(67,()=>{quad(.1,.1,.9,.9,shade('#8a7a52',.05));circ(.5,.5,.34,'#7e9a48');circ(.5,.48,.27,'#8fae52')});
 const tuft=shade(GRASSC[s],-.28),n=Math.round(4*GFX.detail);
 const tufts=v=>{for(let i=0;i<n;i++){const x=.12+.76*hs(v,i+1,9),y=.12+.76*hs(v,i+20,9);
  if(s===3){circ(x,y,.07+.05*hs(v,i,9),'#fff',.6);continue}
  for(const o of [-.035,0,.035])ln(x+o,y-o,x+o-.06,y-o-.06+(o?.015:0),tuft,.03)}};
 for(let v=0;v<4;v++){
  cell(70+v,()=>tufts(v));
  cell(74+v,()=>{tufts(v);for(let i=0;i<3;i++)circ(.2+.6*hs(v,i+50,9),.2+.6*hs(v,i+60,9),.045,['#fff','#ffe14d','#ff8ec7','#b58cff'][(hs(v,i+70,9)*4)|0])});
  cell(78+v,()=>{tufts(v);for(let i=0;i<4;i++)circ(.15+.7*hs(v,i+50,9),.15+.7*hs(v,i+60,9),.05,['#e0812c','#c9452a','#e8b23a'][i%3])});
  cell(82+v,()=>{tufts(v);for(let i=0;i<3;i++)circ(.2+.6*hs(v,i+50,8),.2+.6*hs(v,i+60,8),.1,'#a8703c')});
  cell(86+v,()=>{tufts(v);for(let i=-2;i<=2;i++)ln(.5+i*.05,.5-i*.05,.5+i*.05-.13,.5-i*.05-.13-hs(v,i+5,9)*.05,'#5f9a3a',.03)});
 }
 return c;
}
/* Muster-Nummer eines Feldes (0 = keins) */
function decor(x,y,t,s,TT){
 const nb=(a,b,f)=>inb(x+a,y+b)&&f(TT[id(x+a,y+b)]);
 if(t===BRIDGE){const ns=[[0,-1],[0,1]].filter(([a,b])=>nb(a,b,isR)).length,ew=[[-1,0],[1,0]].filter(([a,b])=>nb(a,b,isR)).length;return ns>ew?66:65} /* auch lange Brücken über die Furt */
 if(isW(t)){const land=u=>!isW(u)&&u!==BRIDGE;const m=(nb(0,-1,land)?1:0)|(nb(-1,0,land)?2:0)|(nb(1,0,land)?4:0)|(nb(0,1,land)?8:0);return(t===WATER?33:t===FORD?49:17)+m}
 if(t===PAVE)return 96+((nb(1,0,isR)?1:0)|(nb(-1,0,isR)?2:0)|(nb(0,1,isR)?4:0)|(nb(0,-1,isR)?8:0));
 if(isR(t))return 1+((nb(1,0,isR)?1:0)|(nb(-1,0,isR)?2:0)|(nb(0,1,isR)?4:0)|(nb(0,-1,isR)?8:0));
 if(t===DIKE)return 67;
 const v=(hs(x,y,99)*4)|0,deco=hs(x,y,40);
 if(s===0&&deco>.6&&t===GRASS)return 74+v;
 if(s===2&&deco>.45)return 78+v;
 if(t===CLAY)return 82+v;
 if(t===AUE&&s!==3&&hs(x,y,41)>.6)return 86+v;
 return 70+v;
}

export function makeGround(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl)return null;
 const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);const U={};for(const n of ['uC','uR','uView','uCam','uK','uAtlas','uBase','uFlag','uOv','uT','uDecor','uGrid','uMap'])U[n]=gl.getUniformLocation(pr,n);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,W,0,0,H,W,H]),gl.STATIC_DRAW);
 const aP=gl.getAttribLocation(pr,'aP');gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,0,0);
 const tex=(unit,int)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,int?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,int?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(int)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,W,H,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,null);return t};
 const tA=tex(0,false),tB=tex(1,true),tF=tex(2,true),tO=tex(3,true);
 gl.uniform1i(U.uAtlas,0);gl.uniform1i(U.uBase,1);gl.uniform1i(U.uFlag,2);gl.uniform1i(U.uOv,3);gl.uniform2f(U.uMap,W,H);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const base=new Uint8Array(W*H*4),flag=new Uint8Array(W*H*4),ovb=new Uint8Array(W*H*4),nf=new Uint8Array(W*H*4),no=new Uint8Array(W*H*4);
 let atlasKey='',lastS=-1,lastVer=-1,lastTT=null;const prevTT=new Uint8Array(W*H);
 const up=(unit,t,data)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,data)};
 const same=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true};
 return{
  lost:()=>gl.isContextLost(),
  draw(st,groundVer){
   const {vw,vh,cam,TT,ZN,FL,TB,BT,season:s,time,dpr}=st;
   const w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   if(!TT)return;
   const ak=s+'|'+GFX.detail;
   if(ak!==atlasKey){atlasKey=ak;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); /* Atlas vormultipliert (auch für Mipmaps), Datentexturen nicht */
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas(s));gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
   /* Feldfarben: alles neu bei neuer Jahreszeit oder neuer Karte, sonst nur geänderte Felder samt Nachbarn (Ufer, Wegarme) */
   const one=(x,y)=>{const c=id(x,y),t=TT[c],bt=t===BRIDGE?BACH:t===ROAD||t===GATE||t===PAVE?GRASS:t;
    const col=rgb(shade(groundTop(x,y,bt,s,TT),(hs(x,y)-.5)*.08+(vnoise(x,y)-.5)*.24)),i=c*4;
    base[i]=col[0];base[i+1]=col[1];base[i+2]=col[2];base[i+3]=decor(x,y,t,s,TT)};
   if(s!==lastS||TT!==lastTT){lastS=s;lastTT=TT;for(let y=0;y<H;y++)for(let x=0;x<W;x++)one(x,y);prevTT.set(TT);up(1,tB,base)}
   else if(groundVer!==lastVer){let n=0;
    for(let c=0;c<W*H;c++)if(TT[c]!==prevTT[c]){n++;const x=c%W,y=c/W|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(inb(x+i,y+j))one(x+i,y+j)}
    if(n){prevTT.set(TT);up(1,tB,base)}}
   lastVer=groundVer;
   /* Zonen, Hochwasser, Umkreise: jedes Bild neu bestimmen, nur bei Änderung hochladen */
   const ov=st.overlay,COV=st.COV,oc=ov&&OVC[ov]?rgb(OVC[ov]):null;
   for(let c=0;c<W*H;c++){const t=TT[c],i=c*4;
    nf[i]=isW(t)?1:0;nf[i+1]=ZN&&ZN[c]&&!TB[c]?1:0;nf[i+2]=FL&&FL[c]?1:0;
    if(ov==='flood'&&BT&&BT[c]===AUE){no[i]=58;no[i+1]=124;no[i+2]=255;no[i+3]=77}
    else if(oc&&COV&&COV[ov]&&COV[ov][c]&&t!==WATER){no[i]=oc[0];no[i+1]=oc[1];no[i+2]=oc[2];no[i+3]=71}
    else no[i+3]=0}
   if(!same(nf,flag)){flag.set(nf);up(2,tF,flag)}
   if(!same(no,ovb)){ovb.set(no);up(3,tO,ovb)}
   gl.uniform2f(U.uC,W/2,H/2);gl.uniform2f(U.uR,Math.cos(VIEW.a),Math.sin(VIEW.a));gl.uniform1f(U.uK,VIEW.k);
   gl.uniform2f(U.uView,vw,vh);gl.uniform3f(U.uCam,cam.x,cam.y,cam.z);gl.uniform1f(U.uT,time);
   gl.uniform1f(U.uDecor,Math.max(0,Math.min(1,(cam.z-.22)/.12)));gl.uniform1f(U.uGrid,GFX.grid?1:0);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
 };
}
