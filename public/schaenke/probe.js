/* Ewig Kölle – Schänke: Kranz-Probe. 11 Stangen zapfen, so schnell et jeht. Zeit + Qualität → Titel. Rekord nur im Browser. */
import {mountZapfen,KRANZ} from './zapfen.js';
import {snd} from '../sfx.js';
const TITEL=[[9,.8,'🏆 Meister-Köbes'],[13,.7,'🥇 Köbes vum Fach'],[18,.55,'🥈 Zapfjung'],[30,.35,'🥉 Aushilfe'],[1e9,0,'🙈 Imi']];
const css=`#probe{position:fixed;inset:0;z-index:20;background:#1a0f07f4;color:#f6ead2;display:flex;flex-direction:column;gap:6px;padding:10px 10px 14px;font:600 14px system-ui;overflow:auto}
#probe .pr-h{display:flex;justify-content:space-between;align-items:center;font-size:17px}
#probe .pr-x{background:#0006;border:0;color:#fff;border-radius:8px;width:38px;height:34px;font-size:17px}
#probe .pr-hud{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;gap:6px}
#probe .pr-hud b{display:block;font-size:24px;font-variant-numeric:tabular-nums;color:#fbe48a}
#probe .pr-z{flex:none}#probe .pr-tip{font-size:12px;opacity:.8;text-align:center;line-height:1.4}
#probe .pr-end{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#000a}
#probe .pr-card{background:#3a2614;border:3px solid #b9782a;border-radius:16px;padding:18px 22px;text-align:center;display:flex;flex-direction:column;gap:8px;min-width:240px}
#probe .pr-card big{font-size:26px}#probe .pr-card button{background:#d8a838;border:0;border-radius:10px;padding:10px;font:700 16px system-ui;color:#2a1808}`;
export function kranzProbe(){
 document.getElementById('probe')?.remove();
 if(!document.getElementById('probe-css')){const s=document.createElement('style');s.id='probe-css';s.textContent=css;document.head.append(s)}
 const el=document.createElement('div');el.id='probe';
 el.innerHTML=`<div class="pr-h"><b>🍻 Kranz-Probe</b><button class="pr-x">✕</button></div>
 <div class="pr-hud"><div>Zeit<b class="pr-t">0,0</b></div><div>Kranz<b class="pr-n">0/${KRANZ}</b></div><div>Rekord<b class="pr-r">–</b></div></div>
 <div class="pr-z"></div>
 <div class="pr-tip">Halten = Hahn auf · Daumen zur Seite = Glas schräg (wenig Schaum)<br>zum Schluss aufrichten = Krönchen · links und rechts gleichzeitig zapfen!<br>PC: S + A/D · ↓ + ←/→</div>
 <div class="pr-end"><div class="pr-card"><big class="pr-ti"></big><div class="pr-res"></div><button class="pr-again">Nochmal zapfen</button></div></div>`;
 document.body.append(el);
 const $=s=>el.querySelector(s),rek=()=>+localStorage.ek_kranzrekord||0,fmt=t=>t.toFixed(1).replace('.',',');
 const showRek=()=>{$('.pr-r').textContent=rek()?fmt(rek())+' s':'–'};showRek();
 const z=mountZapfen($('.pr-z'),{fass:1e9,sound:n=>snd.play(n),
  voll:(q,n)=>{$('.pr-n').textContent=`${n}/${KRANZ}`},
  kranzVoll:(kz,t)=>{
   const avg=kz.reduce((a,k)=>a+k.q,0)/kz.length,[,,ti]=TITEL.find(([s,q])=>t<=s&&avg>=q),neu=!rek()||t<rek();
   if(neu&&avg>=.35)localStorage.ek_kranzrekord=t.toFixed(2);showRek();
   $('.pr-ti').textContent=ti;$('.pr-res').innerHTML=`${KRANZ} Kölsch in <b>${fmt(t)} s</b><br>Qualität ${Math.round(avg*100)} %${neu&&avg>=.35?'<br>🎉 Neuer Rekord!':''}`;
   $('.pr-end').style.display='flex';snd.play('up')}});
 let run=true;const tick=()=>{if(!run)return;$('.pr-t').textContent=fmt(z.time());requestAnimationFrame(tick)};tick();
 const close=()=>{run=false;z.stop();el.remove()};
 $('.pr-x').onclick=close;
 $('.pr-again').onclick=()=>{z.reset();$('.pr-end').style.display='none';$('.pr-n').textContent=`0/${KRANZ}`};
 return{z,close,el};
}
