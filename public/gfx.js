/* Grafik-Einstellungen: Kamera und Darstellung. Werden im Browser gespeichert (localStorage). */
export const GFX_DEF={tilt:1,zoom:.85,zoomMax:2,pan:1,grid:false,shadows:true,detail:1,style:'iso'};
export const GFX={...GFX_DEF};
const lim=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
try{
 const s=JSON.parse(localStorage.kd_gfx||'{}');
 GFX.tilt=lim(s.tilt,.5,1.3,GFX_DEF.tilt);
 GFX.zoom=lim(s.zoom,.4,2,GFX_DEF.zoom);
 GFX.zoomMax=lim(s.zoomMax,1,3,GFX_DEF.zoomMax);
 GFX.pan=lim(s.pan,.4,2.5,GFX_DEF.pan);
 GFX.grid=!!s.grid;
 GFX.shadows=s.shadows!==false;
 GFX.detail=lim(s.detail,.5,1.5,GFX_DEF.detail);
 GFX.style=s.style==='pixel'?'pixel':'iso';
}catch{}
export function saveGfx(){try{localStorage.kd_gfx=JSON.stringify(GFX)}catch{}}
