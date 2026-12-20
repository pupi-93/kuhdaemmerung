/* Ewig Kölle – Zeichnen: Posten eines gewählten Regiments (Fahne und Aggro-Kreis um den Zielpunkt). */
export function drawPost(g,P,r,S){
 const [px,py]=P(r.tx,r.ty);
 if(S.r){g.save();g.setLineDash([5,6]);g.strokeStyle='rgba(255,224,102,.55)';g.lineWidth=1.6;g.beginPath();
  for(let i=0;i<=40;i++){const a=i/40*6.2832,q=P(r.tx+Math.cos(a)*S.r,r.ty+Math.sin(a)*S.r);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}
  g.stroke();g.restore()}
 g.strokeStyle='#3a2a1a';g.lineWidth=2;g.beginPath();g.moveTo(px,py);g.lineTo(px,py-26);g.stroke();
 g.fillStyle='#ffe066';g.beginPath();g.moveTo(px,py-26);g.lineTo(px+13,py-22);g.lineTo(px,py-17);g.fill();
 g.font='12px system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText(S.i,px,py-30);
}
