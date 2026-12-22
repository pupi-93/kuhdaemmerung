/* ⚙️ offen: Menüsteuerung umschalten, dann auf die Karte tippen */
export default {titel:'Menüsteuerung: ☰ oder Karte',stand:'CCAA-2026-12-16',rolle:'bau',
 async los(a){const l=a.bau('lager');if(l)a.focus(l.x,l.y);document.getElementById('gfxBtn').click()}};
