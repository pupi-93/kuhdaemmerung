/* Ewig Kölle – Schänke: kleine Pixel-Sprites (Essen, Geschirr, Fass). Ein Zeichen = ein Pixel, '.' = durchsichtig. */
const PAL={k:'#2a1a0a',w:'#fbfbf6',g:'#e6e6dc',s:'#b8b8ae',b:'#b8742e',L:'#ecc07a',d:'#7a4a1a',
 y:'#f6d65a',o:'#d9ae2c',Y:'#c89a28',r:'#c03a2a',R:'#e05a40',m:'#c89018',n:'#fff8e8',p:'#f2df98',P:'#d4bc6a',a:'#d84a3a',A:'#f6eab8',
 u:'#5a1420',U:'#8a2a30',c:'#3a1a10',C:'#b0602e',x:'#141414',X:'#4a4a4a',t:'#8a5428',T:'#b0743a',h:'#33333a',H:'#8a8a94',
 e:'#8e9096',E:'#d6d8dc',D:'#55575c',f:'#fffaf0',z:'#f0c445',Z:'#b8861e',q:'#a8b8bc',Q:'#d2ecf2',B:'#6a4a2a',W:'#b08448',K:'#dfe3e8',S:'#9ab8c8',V:'#5a7a8c',F:'#d8963c',J:'#9a5a1e',l:'#f4e04a',G:'#5a8a3a'};
const RAW={
 teller:['....kkkkkkkk....','..kkwwwwwwwwkk..','.kwwggggggggwwk.','kwggggggggggggwk','kwggggggggggggwk','kswggggggggggwsk','.kswwggggggwwsk.','..kksssssssskk..','....kkkkkkkk....'],
 roegg:['.kkkkk..kkkkk.','kLLLLbkkLLLLbk','kLbLLbbbLbLLbk','kbLbLLbbbLbLbk','kbbLbbbbbbLbbk','kbbbbbbbbbbbbk','kdbbbbddbbbbdk','.kkkkkkkkkkkk.'],
 roeggH:['.kkkkkkkkkk.','kbAAAAAAAAbk','kbAAAoAAAAbk','kbAAAAAAoAbk','kbbAAAAAAbbk','kdbbbbbbbbdk','.kkkkkkkkkk.'],
 kaese:['kkkkkkkkkkkk','kyyyyyyyyyyk','kyoyyyyyoyyk','kyyyyoyyyyyk','kyyoyyyyyoyk','kyyyyyyoyyyk','kYYYYYYYYYYk','krRrrrrrrRrk','kkkkkkkkkkkk'],
 kaeseS:['kkkk.kkkk.kkkk','kyyk.kyyk.kyyk','kyok.kyyk.koyk','kyyk.koyk.kyyk','kyyk.kyyk.kyok','kYYk.kYYk.kYYk','krrk.krrk.krrk','kkkk.kkkk.kkkk'],
 scheibe:['kkkkkkkkk','kyyoyyyyk','kyyyyyoyk','kYYYYYYYk','kkkkkkkkk'],
 hahn:['..kkkkkkkkkk..','.kyyyyyyyyyyk.','kyyyoyyyyyyyyk','kynnnyyymmyyyk','knyyynymmmyyok','kynnnyyyymyyyk','kYYYYYYYYYYYYk','kbAAAAAAAAAAbk','kdbbbbbbbbbbdk','.kkkkkkkkkkkk.'],
 fisch:['...kkkkkkk..kk','.kkSSSSSSSkkSk','kSwkSVSSVSSSSk','kSSSSSSSSSSSSk','.kkVVVVVVVkkSk','...kkkkkkk..kk'],
 fischG:['...kkkkkkk..kk','.kkFFFFFFFkkFk','kFJkFJFFJFFFFk','kFFJFFFJFFFJFk','.kkJJJJJJJkkFk','...kkkkkkk..kk'],
 zitrone:['.kk.','kllk','kllk','.kk.'],
 kohle:['..kkkkkkkkkk..','.kXxxXxxxXxxk.','kxxXxxxXxxxXxk','kxXxxxxxxXxxxk','.kxxxXxxxxxxk.','..kkkkkkkkkk..'],
 pue:['...kkkkk...','.kkpApppkk.','kppppaAppPk','kpAappppaPk','kPpppPAppPk','.kkkkkkkkk.'],
 fass:['.kkkkkkkkk.','khHHHHHHHhk','ktTtttttTtk','ktTtttttTtk','khHHHHHHHhk','ktTtttttTtk','ktTtttkktTk','ktTtttkktTk','khHHHHHHHhk','ktTtttttTtk','khhhhhhhhhk','.kkkkkkkkk.'],
 stange:['kfffk','kfwfk','kfffk','kzzzk','kzZzk','kzzzk','kzZzk','kzzzk','kzZzk','kzzzk','kQQQk','.kkk.'],
 dreck:['kQQk','kffk','kqqk','kqqk','kqqk','kQQk','.kk.'],
 sauber:['kQQk','kQwk','kQQk','kQwk','kQQk','kQQk','.kk.'],
 korb:['kkkkkkkkkkkkkk','kBWBWBWBWBWBWk','kWBWBWBWBWBWBk','kBWBWBWBWBWBWk','.kBBBBBBBBBBk.','..kkkkkkkkkk..'],
 kiste:['kkkkkkkkkkkkkk','kTTTTTTTTTTTTk','ktttttttttttdk','kTTTTTTTTTTTTk','ktttttttttttdk','kkkkkkkkkkkkkk'],
 brett:['.kkkkkkkkkkkk.','kTTTTTTTTTTTTk','kTtTTTTTtTTTTk','kTTTTtTTTTTtTk','kTTTTTTTTTTTTk','kdddddddddddddk'.slice(0,14),'.kkkkkkkkkkkk.'],
 messer:['kkkkkk.....','kKKKKKkkkkk','kkkkkkkdddk','......kkkkk'],
 eimer:['.kkkkkkkk.','kEEEEEEEEk','kDDDDDDDDk','kekeeeekek','keeeeeeeek','kekeeeekek','.keeeeeek.','..kkkkkk..'],
 stapel:['.kkkkkkkkkkkk.','kwwwwwwwwwwwwk','ksssssssssssskk'.slice(0,14),'kwwwwwwwwwwwwk','kssssssssssssk','kwwwwwwwwwwwwk','kssssssssssssk','.kkkkkkkkkkkk.'],
 senf:['.kk.','kmmk','kmmk','kkkk']};
export const SP={};
for(const[n,rows]of Object.entries(RAW)){const px=[];rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'&&PAL[c])px.push([x,y,PAL[c]])}));SP[n]={w:Math.max(...rows.map(r=>r.length)),h:rows.length,px}}
/* zeichnen mit Mitte unten bei x,y */
export function spr(R,n,x,y){const s=SP[n];if(!s)return;const ox=Math.round(x-s.w/2),oy=Math.round(y-s.h);for(const[a,b,c]of s.px)R(ox+a,oy+b,1,1,c)}
/* Teller mit Inhalt */
export function teller(R,x,y,c){
 spr(R,'teller',x,y);const hahn=c.includes('roegg')&&c.includes('kaese'),fi=c.includes('fisch');
 if(hahn)spr(R,'hahn',x,y-1);else{if(c.includes('roegg'))spr(R,'roeggH',x-1,y-2);if(c.includes('kaese'))spr(R,'scheibe',x+1,y-3)}
 if(fi){spr(R,'fischG',x,y-1);spr(R,'zitrone',x+5,y-3)}
}
/* Kölschkranz von oben: Ring mit Griff, Gläser als runde Krönchen */
export function kranz(R,x,y,g,d=0){
 const cx=x,cy=y-6;
 for(let j=-6;j<=6;j++)for(let i=-9;i<=9;i++){const e=(i/9.5)**2+(j/6.5)**2;if(e>1)continue;R(cx+i,cy+j,1,1,e>.8?PAL.k:e>.6?PAL.E:PAL.e)}
 for(let k=0;k<11;k++){const a=k/11*Math.PI*2-Math.PI/2,gx=Math.round(cx+Math.cos(a)*6.5),gy=Math.round(cy+Math.sin(a)*3.8),v=g[k];
  if(!v&&k<g.length+d){R(gx-1,gy-1,3,3,PAL.k);R(gx-1,gy-1,3,3,PAL.q);R(gx,gy,1,1,PAL.Q)}else if(v){R(gx-1,gy-1,3,3,PAL.k);R(gx-1,gy-1,3,3,PAL.z);R(gx,gy-1,1,2,PAL.f);R(gx-1,gy,3,1,PAL.f);R(gx-1,gy-1,1,1,PAL.w)}else R(gx,gy,1,1,PAL.D)}
 R(cx-1,cy-5,3,6,PAL.k);R(cx,cy-5,1,5,PAL.E);R(cx-2,cy-7,5,2,PAL.k);R(cx-1,cy-7,3,1,PAL.H);
}
export {PAL};
