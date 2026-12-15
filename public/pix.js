/* Kuhdämmerung – Pixel-Werkzeugkasten.
   Alles wird ohne Kantenglättung Pixel für Pixel in kleine Leinwände gemalt (1 Kunst-Pixel = 2 Welt-Pixel)
   und mit Hue-Shift-Rampen (Schatten bläulich-violett, Licht warm) gefärbt. */
const RGB=new Map();
export const rgb=c=>{let r=RGB.get(c);if(!r){const n=parseInt(c.slice(1),16);r=[n>>16&255,n>>8&255,n&255];RGB.set(c,r)}return r};
const cl=v=>v<0?0:v>255?255:Math.round(v);
export const hex=(r,g,b)=>'#'+((1<<24)|(cl(r)<<16)|(cl(g)<<8)|cl(b)).toString(16).slice(1);
export function mix(a,b,t){const A=rgb(a),B=rgb(b);return hex(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)}
const SM=new Map(),SHD=[40,26,98],LGT=[255,238,168];
/* Hue-Shift: f<0 dunkler Richtung Violett, f>0 heller Richtung Warmgelb */
export function sh(c,f){
 if(!f)return c;const k=c+f;let v=SM.get(k);if(v)return v;
 const [r,g,b]=rgb(c);
 if(f<0){const t=Math.min(1,-f),d=1-t*.5,m=t*.3;v=hex(r*d*(1-m)+SHD[0]*m,g*d*(1-m)+SHD[1]*m,b*d*(1-m)+SHD[2]*m)}
 else{const t=Math.min(1,f)*.62;v=hex(r+(LGT[0]-r)*t,g+(LGT[1]-g)*t,b+(LGT[2]-b)*t)}
 SM.set(k,v);return v;
}
export const hs=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const BAY=[[0,.5],[.75,.25]]; /* 2×2-Dither */
export const bay=(x,y)=>BAY[y&1][x&1]-.375;

export class Pix{
 constructor(w,h){const c=this.c=document.createElement('canvas');c.width=w;c.height=h;this.g=c.getContext('2d',{willReadFrequently:true});this.w=w;this.h=h}
 p(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this.g.fillStyle=c;this.g.fillRect(x,y,1,1)}
 r(x,y,w,h,c){this.g.fillStyle=c;this.g.fillRect(Math.round(x),Math.round(y),w,h)}
 l(x0,y0,x1,y1,c){ /* Bresenham */
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
  for(;;){this.p(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}
 }
 poly(pts,f){
  const n=pts.length;let y0=1e9,y1=-1e9;for(const q of pts){if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
  y0=Math.max(0,Math.floor(y0));y1=Math.min(this.h-1,Math.ceil(y1));
  const fn=typeof f==='function';if(!fn)this.g.fillStyle=f;
  for(let y=y0;y<=y1;y++){
   const yc=y+.5,xs=[];
   for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
   xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2){
    const xa=Math.max(0,Math.ceil(xs[i]-.5)),xb=Math.min(this.w-1,Math.ceil(xs[i+1]-.5)-1);
    if(!fn){if(xb>=xa)this.g.fillRect(xa,y,xb-xa+1,1);continue}
    for(let x=xa;x<=xb;x++){const c=f(x,y);if(c){this.g.fillStyle=c;this.g.fillRect(x,y,1,1)}}
   }
  }
 }
 e(cx,cy,rx,ry,f){
  const fn=typeof f==='function';if(!fn)this.g.fillStyle=f;
  for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
   const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy>1)continue;
   if(x<0||y<0||x>=this.w||y>=this.h)continue;
   if(fn){const c=f(x,y,dx,dy);if(c){this.g.fillStyle=c;this.g.fillRect(x,y,1,1)}}else this.g.fillRect(x,y,1,1);
  }
 }
 /* Kugel mit Licht links oben, gedithertem Farbverlauf */
 ball(cx,cy,r,col,ry=r){
  this.e(cx,cy,r,ry,(x,y,nx,ny)=>{
   const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),l=-.55*nx-.65*ny+.6*nz+bay(x,y)*.28;
   return l>.78?sh(col,.34):l>.46?sh(col,.16):l>.08?col:l>-.28?sh(col,-.2):sh(col,-.4);
  });
 }
 /* Außenkontur: farbig, aus der Nachbarfarbe abgeleitet (selektiv) */
 outline(tint='#1c1030',amt=.72){
  const w=this.w,h=this.h,im=this.g.getImageData(0,0,w,h),a=im.data,o=new Uint8ClampedArray(a),T=rgb(tint);
  const N=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;if(a[i+3]>60)continue;
   for(const [dx,dy] of N){
    const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
    const j=(yy*w+xx)*4;if(a[j+3]<200)continue;
    o[i]=a[j]*(1-amt)+T[0]*amt;o[i+1]=a[j+1]*(1-amt)+T[1]*amt;o[i+2]=a[j+2]*(1-amt)+T[2]*amt;o[i+3]=255;break;
   }
  }
  im.data.set(o);this.g.putImageData(im,0,0);return this;
 }
}
/* weiße Silhouette (Treffer-Blitz) */
export function whiten(src,col='#fff'){
 const p=new Pix(src.width,src.height);p.g.drawImage(src,0,0);p.g.globalCompositeOperation='source-atop';p.g.fillStyle=col;p.g.fillRect(0,0,src.width,src.height);return p.c;
}
