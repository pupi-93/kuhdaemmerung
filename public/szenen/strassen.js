/* Straßen: CCAA-Stand in der Römerzeit. Cardo und Decumanus gepflastert, Brücke über die nördliche Rheinfurt,
   Eselstall und Wagnerei am Speicher. Pflaster-Werkzeug ist gewählt, damit das Raster sichtbar ist. */
import {command,siteErr,RASTER,MAUER,W,FORD} from '../sim.js';
import {cam} from '../client/view.js';
const P=(G,k,cells)=>command(G,0,{c:'paint',k,cells});
export default {titel:'Straßen: Pflaster, Raster, Brücken, Esel und Karren',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){G.era=1;Object.assign(G.st,{stone:3000,wood:2000,grain:300});
  const R=RASTER,M=MAUER,cardo=[],dec=[],furt=[];
  for(let y=M.y0;y<=M.y1;y++)cardo.push(y*W+R.cx);
  for(let x=M.x0;x<=M.x1;x++)dec.push(R.cy*W+x);
  P(G,'pave',cardo);P(G,'pave',dec);
  for(let x=0;x<W;x++)if(G.tt[60*W+x]===FORD)furt.push(60*W+x);
  P(G,'road',furt);
  /* Eselstall und Wagnerei nah am ersten Speicher */
  const l=G.blds.find(b=>b.k==='lager');
  for(const k of ['stall','wagner'])for(let r=2,done=0;r<12&&!done;r++)for(let j=-r;j<=r&&!done;j++)for(let i=-r;i<=r&&!done;i++){
   if(siteErr(G.tt,G.tb,G.fl,k,l.x+i,l.y+j))continue;command(G,0,{c:'build',k,x:l.x+i,y:l.y+j});done=1}},
 async los(a){a.C.mode='pave';a.C.lastUI='';await a.warte(200);a.focus(RASTER.cx,RASTER.cy);cam.z=.55}};
