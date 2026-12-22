/* Ewig Kölle – Schänke: Tasten-Hinweise am Computer (Maus/Trackpad statt Touch). Am Handy bleibt alles beim Joystick. */
export const PC=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
const k=(...a)=>a.map(x=>`<kbd>${x}</kbd>`).join('');
export const LAUFEN=`<div class="sc-keys"><div>${k('W')}</div><div>${k('A','S','D')}</div><small>oder Pfeiltasten</small></div>`;
export const ZAPFEN=`<div class="sc-zk"><span><b>Linker Hahn</b> ${k('S')} halten · ${k('A','D')} kippen</span><span><b>Rechter Hahn</b> ${k('↓')} halten · ${k('←','→')} kippen</span></div>`;
export const css=`#schicht kbd,#probe kbd{display:inline-block;min-width:14px;text-align:center;background:#f6ead2;color:#2a1808;border-radius:5px;box-shadow:0 2px 0 #0008;padding:2px 6px;margin:1px 2px;font:700 12px system-ui}
#schicht .sc-keys{text-align:center;line-height:1.5}#schicht .sc-keys kbd{min-width:20px;padding:5px 7px;font-size:15px}#schicht .sc-keys small{opacity:.8}
#schicht .sc-zk{display:flex;flex-wrap:wrap;gap:4px 24px;justify-content:center;font-size:13px}
#schicht.pc .sc-joy{display:none}#schicht.pc .sc-btns button{width:104px;height:104px}`;
