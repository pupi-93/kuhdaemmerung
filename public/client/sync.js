/* Ewig Kölle – Client: Nachrichten vom Server: Schnappschüsse übernehmen, Gebäude/Felder nachführen, Sichtzustand interpolieren. */
import {$,C,DELAY,THEMA,addArrows,fxAt,fxText,groundDirty,iso,say} from './common.js';
import {BK,BUILD,DK,GOODS,H,LV,W,decT,id,season} from '../sim.js';
import {OB} from './fly.js';
import {focus} from './view.js';
import {hideOv,showLobby,showStart} from './screens.js';
import {music} from '../music.js';
import {reloadNew} from './net.js';
import {snd} from '../sfx.js';
import {theke} from './theke.js';
import {onKn} from './brauhaus.js';
import {onWelt,weltHalt} from './reise.js';
import {jagdUI,jagdSchmuck} from './jagd.js';
export function onMsg(m){
 if(m.t==='sleep'){weltHalt();C.asleep=true;netMsg(m.m);return}
 if(m.t==='where'){C.where=m;return}
 if(m.t==='hello'){C.me=m.seat;
  /* nach einem Deploy: neue Version still nachladen – Karte und Fortschritt liegen auf dem Server */
  if(m.b){if(window.__b&&window.__b!==m.b){reloadNew();return}window.__b=m.b}return}
 if(m.t==='err'){showStart(m.m);C.net=null;return}
 if(m.t==='lobby'){C.lobby=m;if(!m.started)showLobby();return}
 if(m.t==='bird'){const o=OB.get(m.s);OB.set(m.s,{a:o?o.b:m.b,b:m.b,t:performance.now()});return} /* a→b weich überblenden */
 if(m.t==='kn'){onKn(m);return}
 if(m.t==='w'){onWelt(m);return}
 if(m.t==='s')onSnap(m);
}
export const bObj=a=>{const k=BK[a[1]];return{id:a[0],k,x:a[2],y:a[3],s:BUILD[k].s,hp:a[4],max:a[5],lv:a[6],res:a[7],wk:a[8],prog:a[9],st:a[10],ok:a[11]}};
export const tObj=a=>({id:a[0],g:GOODS[a[1]],a:a[2],path:a[3],t0:a[4],dur:a[5],v:a[6]||0});
export function setBld(b){
 const o=C.BL.get(b.id);
 /* sofort gezeigter Bau (tmp) wird vom echten abgelöst – ohne zweiten Ton */
 let born=null;if(!o&&b.id>0)for(const q of C.BL.values())if(q.tmp&&q.k===b.k&&q.x===b.x&&q.y===b.y){born=C.BORN.get(q.id);dropTmp(q)}
 if(born!=null){C.BORN.set(b.id,born);C.BL.set(b.id,b);for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)C.TB[id(b.x+i,b.y+j)]=b.id;C.covDirty=true;return}
 if(o)for(let j=0;j<o.s;j++)for(let i=0;i<o.s;i++)C.TB[id(o.x+i,o.y+j)]=0;
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)C.TB[id(b.x+i,b.y+j)]=b.id;
 if(!o&&C.S){C.BORN.set(b.id,C.rt);if(b.k!=='hut')snd.play('build')}
 if(o&&o.k==='hut'&&b.lv>o.lv){snd.play('up');fxText(b.x+.5,b.y+.5,40,`⬆ ${LV[b.lv].n}`,'#ffe680')}
 C.BL.set(b.id,b);C.covDirty=true;
}
function dropTmp(q){for(let j=0;j<q.s;j++)for(let i=0;i<q.s;i++)if(C.TB[id(q.x+i,q.y+j)]===q.id)C.TB[id(q.x+i,q.y+j)]=0;C.BL.delete(q.id);C.BORN.delete(q.id)}
/* Bauen fühlt sich sofort an: das Gebäude steht gleich da, der Server bestätigt nachträglich (nach 3 s ohne Bestätigung wieder weg) */
let tmpN=0;
export function showTmp(k,x,y){const s=BUILD[k].s;setBld({id:-(++tmpN),k,x,y,s,hp:1,max:1,lv:0,res:0,wk:0,prog:0,st:0,ok:0,tmp:performance.now()})}
function oldTmp(){const n=performance.now();for(const q of [...C.BL.values()])if(q.tmp&&n-q.tmp>3000)dropTmp(q)}
export function delBld(i){const o=C.BL.get(i);if(!o)return;for(let j=0;j<o.s;j++)for(let k=0;k<o.s;k++)if(C.TB[id(o.x+k,o.y+j)]===i)C.TB[id(o.x+k,o.y+j)]=0;if(C.S)snd.play('clear');fxAt(o.x+o.s/2,o.y+o.s/2,6,14,{c:'#8a6a45',s:1.4,up:1.2,g:4,l:.8,r:2.5});C.BL.delete(i);C.covDirty=true;if(C.sel&&C.sel.id===i)C.sel=null}
export function onSnap(m){
 oldTmp();C.asleep=false;
 if(m.full){
  groundDirty();C.TT=decT(m.tt);C.ZN=Uint8Array.from(decT(m.zn));C.FL=new Uint8Array(W*H);for(const c of m.fl)C.FL[c]=1;
  C.TB=new Int32Array(W*H);C.BL=new Map();for(const a of m.b)setBld(bObj(a));C.TRIPS=m.tr.map(tObj);
  C.snaps=[];C.rt=m.ts-DELAY;C.sel=null;C.mode=null;C.menu=null;hideOv();C.BORN.clear();
  if(m.ts<5&&!C.introShown){C.introShown=true;C.histQ.push('start')}
  /* Epoche 2 hat begonnen, während man nicht da war: einmal je Gerät zeigen */
  if(m.era&&!C.szene&&!localStorage.ek_ep2&&!C.histQ.includes('agrippina'))C.histQ.push('agrippina');
 }else{
  for(const [c,t,z] of m.tc){if(C.TT[c]!==t)groundDirty();C.TT[c]=t;C.ZN[c]=z}
  for(const a of m.b)setBld(bObj(a));
  for(const i of m.bd)delBld(i);
  for(const a of m.tr)C.TRIPS.push(tObj(a));
  if(m.fl){C.FL=new Uint8Array(W*H);for(const c of m.fl)C.FL[c]=1}
 }
 const regs=new Map();
 if(m.ar)addArrows(m.ar);
 for(const a of m.u)regs.set(a[0],{id:a[0],side:a[1],owner:a[2],x:a[3],y:a[4],men:a[5],max:a[6],fx:a[7],fy:a[8],form:a[9]&1?'wedge':'line',st:['def','agg','hold'][a[9]>>1],morale:a[10],rout:a[11],eng:a[12],hit:a[13],reit:a[14]});
 if(C.S)for(const [i,r] of regs){const o=C.S.regs.get(i);if(o&&r.men<o.men)fxAt(r.x,r.y,10,4*(o.men-r.men),{c:'#ffb0a0',s:.8,up:.6,l:.4,r:2})}
 for(const [to,t,h] of m.ev){if(to>=0&&to!==C.me)continue;if(t){say(names(t));evSound(t)}if(h){C.histQ.push(h);snd.play('goal')}}
 const s={ts:m.ts,sp:m.sp,paused:m.paused,pop:m.pop,force:m.force,jobs:m.jobs,st:m.st,val:m.val,dem:m.dem,hunger:m.hunger,ms:m.ms,era:m.era,roles:m.roles,wall:m.wall,evs:m.evs,regs,kp:m.kp||(C.S&&C.S.kp)||null,jg:m.jg||(C.S&&C.S.jg)||{g:{},r:{},w:{}},km:m.km??50,rep:m.rep||{},qs:m.qs||{},
  pr:m.pr?{x:m.pr[0],y:m.pr[1],cd:m.pr[2],mv:m.pr[3],fx:m.pr[4]}:null,ord:new Map((m.ord||[]).map(([i,o])=>[i,o.map(([d,t])=>[DK[d],t])])),fame:m.fame??30,
  tv:new Map((m.tv||[]).map(([i,mo,c,v,l,kz,sc,nr])=>[i,{mood:mo,combo:c,verz:v,lied:l,kz:[...(kz||'')].map(d=>+d/9),sc:sc||0,nr:nr||0}]))};
 const last=C.snaps[C.snaps.length-1];
 if(last&&last.ts>=s.ts)C.snaps[C.snaps.length-1]=s;else C.snaps.push(s);
 if(C.snaps.length>30)C.snaps.shift();
 if(THEMA.era!==(s.era||0)){THEMA.era=s.era||0;C.lastUI=''} /* neuer Baustil, auch auf den Knöpfen */
 C.S=s;if(C.kOpen)theke();if(C.jOpen)jagdUI();jagdSchmuck();music.set({evs:s.evs,era:s.era,paused:s.paused,season:season(s.ts)});
 if(!C.camSet){const c=[...C.BL.values()].find(b=>b.k==='lager');if(c){focus(c.x+1,c.y+1);C.camSet=true}}
 if(m.full)C.lastUI='';
}
export function evSound(t){const k=t.includes('🐄')?'moo':t.includes('🌊')?'flood':t.includes('⚔️')?'raid':t.includes('🥀')?'blight':t.includes('🍷')?'trade':t.includes('🍺')?'prost':'';if(k)snd.play(k)}
export const names=t=>t.replace(/Spieler (\d)/g,(a,d)=>C.lobby&&C.lobby.seats[d-1]?C.lobby.seats[d-1].name:a);
export function netMsg(s){$('net').textContent=s}

/* Interpolierter Sichtzustand: Regimenter zwischen zwei Schnappschüssen, Träger entlang ihres Weges */
export function view(dt){
 if(!C.S)return null;
 const target=C.S.ts-DELAY;
 if(!C.S.paused)C.rt+=dt*(C.S.sp||1);
 if(Math.abs(C.rt-target)>.6)C.rt=target;else C.rt+=(target-C.rt)*.04;
 let a=C.snaps[0],b=null;
 for(let i=C.snaps.length-1;i>=0;i--)if(C.snaps[i].ts<=C.rt){a=C.snaps[i];b=C.snaps[i+1]||null;break}
 const f=b&&b.ts>a.ts?Math.min(1,Math.max(0,(C.rt-a.ts)/(b.ts-a.ts))):1,base=b||a,regs=[];
 for(const r of base.regs.values()){
  const o=b&&a.regs.get(r.id);
  const fx=o?o.fx+(r.fx-o.fx)*f:r.fx,fy=o?o.fy+(r.fy-o.fy)*f:r.fy,l=Math.hypot(fx,fy)||1;
  const sr=C.S.regs.get(r.id)||r;
  regs.push(o?{...r,x:o.x+(r.x-o.x)*f,y:o.y+(r.y-o.y)*f,fx:fx/l,fy:fy/l,mv:Math.hypot(r.x-o.x,r.y-o.y)>.001,tx:sr.tx??r.x,ty:sr.ty??r.y}:{...r,tx:r.x,ty:r.y});
 }
 for(const r of regs){const t=TGT.get(r.id);if(t){r.tx=t[0];r.ty=t[1]}}
 /* Träger: gleichmäßig entlang der Feldfolge */
 C.TRIPS=C.TRIPS.filter(t=>C.rt<t.t0+t.dur+.3);
 const trips=[];
 for(const t of C.TRIPS){
  if(C.rt<t.t0)continue;
  const p=Math.min(1,(C.rt-t.t0)/t.dur)*(t.path.length-1),i=Math.floor(p),k=p-i,c0=t.path[i],c1=t.path[Math.min(t.path.length-1,i+1)];
  const x0=c0%W+.5,y0=(c0/W|0)+.5,x1=c1%W+.5,y1=(c1/W|0)+.5,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
  const flip=iso(x1,y1)[0]<iso(x0,y0)[0];
  trips.push({id:t.id,g:t.g,x,y,flip,v:t.v});
 }
 /* Arbeitsfunken: Holzfäller und Steinbruch, wenn sie arbeiten */
 for(const bb of C.BL.values()){if(!bb.wk||bb.st||!['wood','quarry','clay'].includes(bb.k))continue;if(Math.random()<dt*1.2)fxAt(bb.x+.5,bb.y+.5,8,3,{c:bb.k==='wood'?'#c08a4a':bb.k==='clay'?'#8a5a2a':'#c8cdd0',s:.8,up:.9,g:3,l:.5,r:2})}
 let pr=base.pr;if(pr&&b&&a.pr)pr={...pr,x:a.pr.x+(b.pr.x-a.pr.x)*f,y:a.pr.y+(b.pr.y-a.pr.y)*f};
 return{regs,blds:[...C.BL.values()],trips,pr};
}
export const TGT=new Map();
