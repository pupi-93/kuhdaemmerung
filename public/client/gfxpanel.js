/* Ewig Kölle – Client: ⚙️ Grafik- und Ton-Einstellungen. */
import {$,C,VIEW,groundDirty,toWorld} from './common.js';
import {GFX,GFX_DEF,saveGfx} from '../gfx.js';
import {cam,focus} from './view.js';
import {music} from '../music.js';
import {snd} from '../sfx.js';
import {ticketAn,zeigTicket} from './ticket.js';
/* ---------- Menüsteuerung ---------- */
const STEUER={menu:['☰ Menü','Alles über ☰ unten. Antippen der Karte öffnet keinen Bau-Kreis.'],pin:['📍 Karte','Boden oder Gebäude antippen: Kreis am Finger. Alles andere dort unter „☰ Mehr“.'],beide:['Beides','☰ unten und Kreis am Finger.']};
/* ---------- Grafik-Einstellungen ---------- */
export function gfxRow(id,label,min,max,step,val,fmt){return`<label class="gr"><span>${label} <b id="${id}v">${fmt(val)}</b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`}
export const pctf=v=>Math.round(v*100)+' %';
export function buildGfxPanel(){
 const p=$('gfxp');
 p.innerHTML=`<div class="gh2">⚙️ Einstellungen <button id="gfxX" class="mini alt">✕</button></div>
 <div class="gr"><span>Menüsteuerung</span></div>
 <div class="grow">${Object.entries(STEUER).map(([k,[n]])=>`<button class="mini alt${C.steuer===k?' on':''}" data-steuer="${k}">${n}</button>`).join('')}</div>
 <div class="gr"><small>${STEUER[C.steuer][1]}</small></div>
 ${gfxRow('gTilt','Kamera-Neigung',.5,1.3,.02,GFX.tilt,pctf)}
 ${gfxRow('gZoom','Start-Zoom',.4,2,.05,cam.z,v=>v.toFixed(2)+'×')}
 ${gfxRow('gZmax','Max. Zoom',1,3,.1,GFX.zoomMax,v=>v.toFixed(1)+'×')}
 ${gfxRow('gPan','Wisch-Tempo',.4,2.5,.1,GFX.pan,v=>v.toFixed(1)+'×')}
 <div class="gr"><span>Drehen</span></div>
 <div class="grow"><button id="rl" class="mini alt">↺ 45°</button><button id="rr" class="mini alt">↻ 45°</button><button id="rz" class="mini alt">🧭 Nord</button></div>
 <label class="gc"><input type="checkbox" id="gGrid" ${GFX.grid?'checked':''}> Feldgitter</label>
 <label class="gc"><input type="checkbox" id="gSh" ${GFX.shadows?'checked':''}> Schatten</label>
 <label class="gr"><span>Detail</span><select id="gDet"><option value="0.5">niedrig</option><option value="1">normal</option><option value="1.5">hoch</option></select></label>
 ${gfxRow('gVol','🔊 Lautstärke',0,1,.05,snd.vol,pctf)}
 ${gfxRow('gMus','🎵 Musik',0,1,.05,music.vol,pctf)}
 <label class="gc"><input type="checkbox" id="gTick" ${ticketAn()?'checked':''}> 🎙️ Ticket-Knopf (Fehler und Ideen einsprechen)</label>
 <button id="gRes" class="mini alt">Standard wiederherstellen</button>`;
 p.querySelectorAll('[data-steuer]').forEach(b=>b.onclick=()=>{C.steuer=localStorage.ek_steuer=b.dataset.steuer;C.spot=null;C.sel=null;C.menu=null;C.menuOpen=false;C.lastUI='';buildGfxPanel()});
 $('gDet').value=String(GFX.detail);
 const sl=(id,f,fn)=>{$(id).oninput=e=>{const v=+e.target.value;fn(v);$(id+'v').textContent=f(v);saveGfx()}};
 sl('gTilt',pctf,v=>{GFX.tilt=v;VIEW.k=v;groundDirty()});
 sl('gZoom',v=>v.toFixed(2)+'×',v=>{cam.z=v});
 sl('gZmax',v=>v.toFixed(1)+'×',v=>{GFX.zoomMax=v;if(cam.z>v)cam.z=v});
 sl('gVol',pctf,v=>{snd.vol=v;snd.play('tap')});
 sl('gMus',pctf,v=>{music.vol=v});
 sl('gPan',v=>v.toFixed(1)+'×',v=>{GFX.pan=v});
 $('gTick').onchange=e=>{localStorage.ek_ticket=e.target.checked?'1':'0';zeigTicket()};
 $('gGrid').onchange=e=>{GFX.grid=e.target.checked;groundDirty();saveGfx()};
 $('gSh').onchange=e=>{GFX.shadows=e.target.checked;saveGfx()};
 $('gDet').onchange=e=>{GFX.detail=+e.target.value;groundDirty();saveGfx()};
 $('rl').onclick=()=>{VIEW.a-=Math.PI/4};$('rr').onclick=()=>{VIEW.a+=Math.PI/4};$('rz').onclick=()=>{VIEW.a=0};
 $('gRes').onclick=()=>{const [wx,wy]=toWorld(cam.x,cam.y);Object.assign(GFX,GFX_DEF);focus(wx,wy);saveGfx();VIEW.a=0;VIEW.k=GFX.tilt;cam.z=GFX.zoom;groundDirty();buildGfxPanel()};
 $('gfxX').onclick=()=>p.style.display='none';
}
$('gfxBtn').onclick=()=>{const p=$('gfxp');if(p.style.display==='block'){p.style.display='none';return}buildGfxPanel();p.style.display='block'};
