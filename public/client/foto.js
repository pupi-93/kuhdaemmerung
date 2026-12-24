/* Ewig Kölle – Client: Bildschirmfoto von allem, was gerade zu sehen ist (Karte, Menüs, Minispiele), als JPEG.
   Karte direkt aus den Leinwänden, darüber die Oberfläche als SVG-Bild. Klappt das im Browser nicht, bleibt die Karte allein. */
import {C} from './common.js';
import {cv,draw} from './view.js';
const warte=ms=>new Promise(r=>setTimeout(r,ms));
/* Oberfläche nachbauen: Leinwände werden Bilder, Rollstand und Eingaben bleiben erhalten */
function oberflaeche(w,h){
 const o=[document.body,...document.body.querySelectorAll('*')],k=document.body.cloneNode(true),n=[k,...k.querySelectorAll('*')],weg=[];
 o.forEach((e,i)=>{const c=n[i];
  if(e.id==='ticket'||e.tagName==='SCRIPT'||e===cv||e.id==='gl'){weg.push(c);return}
  if(e.tagName==='CANVAS'){const s=getComputedStyle(e),b=document.createElement('img');
   for(const p of['position','left','top','right','bottom','width','height','zIndex','display','transform','opacity','margin','borderRadius','imageRendering'])b.style[p]=s[p];
   try{b.src=e.width&&e.height?e.toDataURL():''}catch{}c.replaceWith(b);return}
  if(e.tagName==='INPUT'){c.setAttribute('value',e.value);if(e.checked)c.setAttribute('checked','')}
  if(e.scrollTop||e.scrollLeft)for(const q of c.children)q.style.translate=`${-e.scrollLeft}px ${-e.scrollTop}px`});
 weg.forEach(e=>e.remove());
 k.style.cssText+=`;background:none;width:${w}px;height:${h}px;margin:0`;
 const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n')+'\n*{animation:none!important;transition:none!important}';
 const st=document.createElement('style');st.textContent=css;k.prepend(st);
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">${new XMLSerializer().serializeToString(k)}</foreignObject></svg>`;
}
export async function foto(){
 const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1),neu=()=>{const c=document.createElement('canvas');c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);return[c,g]};
 const [karte,g]=neu(),r=cv.getBoundingClientRect();g.fillStyle='#123552';g.fillRect(0,0,w,h);
 /* WebGL-Bild gilt nur direkt nach dem Zeichnen */
 try{draw();for(const c of[C.gl&&document.getElementById('gl'),cv])if(c&&c.width)g.drawImage(c,r.left,r.top,r.width,r.height)}catch{}
 try{
  const b=new Image(),da=new Promise((ok,no)=>{b.onload=ok;b.onerror=()=>no(Error('SVG'));setTimeout(()=>no(Error('zu langsam')),4000)});
  b.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(oberflaeche(w,h));await da;
  const [voll,v]=neu();v.drawImage(b,0,0,w,h);await warte(120); /* Safari zeigt Bilder im SVG erst beim zweiten Zeichnen */
  v.clearRect(0,0,w,h);v.drawImage(karte,0,0,w,h);v.drawImage(b,0,0,w,h);
  return voll.toDataURL('image/jpeg',.8);
 }catch(e){console.warn('Foto nur mit Karte:',e.message);return karte.toDataURL('image/jpeg',.8)}
}
