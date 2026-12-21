/* Neue Zapf-Nahansicht: Kranz-Probe mit zwei Hähnen. Zeigt kurz, wie's geht (links schräg, rechts aufrecht), dann seid ihr dran. */
export default {titel:'Kranz-Probe (Zapfen)',stand:'CCAA-2026-12-16',rolle:'koebes',
 async los(a){
  const {kranzProbe}=await import('../schaenke/probe.js');const p=kranzProbe(),z=p.z;
  await a.warte(300);z.hold(0,true,.8);z.hold(1,true,0);
  setTimeout(()=>{z.hold(1,false)},700);
  setTimeout(()=>{z.hold(0,true,0)},900);
  setTimeout(()=>{z.hold(0,false)},1050);
  setTimeout(()=>z.reset(),2600);
 }};
