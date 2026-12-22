/* Ewig Kölle – Pixel Art: Avatare je Rolle und Epoche (0 Ubier, 1 CCAA), Kacheln für Weg, Zone, Wall, Damm.
   Alles wird einmal auf ein kleines Canvas gemalt und als Bild-URL gemerkt. Anzeige mit image-rendering:pixelated. */
const PAL={s:'#f0c39a',x:'#c98e6a',e:'#2a1a10',m:'#a0503a',W:'#f4efe2',w:'#c9c0a8',H:'#b8bec4',R:'#c0392b',G:'#e0b040',B:'#7a4a22',S:'#9aa4ad',
 F:'#f07020',f:'#ffd040',g:'#4a9a3a',K:'#2b4f9a',A:'#3a6fc0',P:'#7a2a8a',O:'#c0643a',o:'#8a3a1a'};
/* Grundfigur 20×20: Kopf, Hals, Schultern. T/t = Kleidung (je Avatar gefärbt) */
const BASE=['....................','....................','....................','....................',
 '.......ssssss.......','......ssssssss......','......ssssssss......','......ssessess......','......ssssssss......','......sssmmsss......',
 '.......ssssss.......','........ssss........','.....TTTTTTTTTT.....','....TTTTTTTTTTTT....','...TTTTTTTTTTTTTT...','...TTTTTTTTTTTTTT...',
 '..TTTTTTTTTTTTTTTT..','..TTTTTTTTTTTTTTTT..','..TTTTTTTTTTTTTTTT..','..TTTTTTTTTTTTTTTT..'];
/* Ebenen: [erste Zeile, Zeilen…], '.' = durchsichtig */
const HAIR_LONG=[3,'......hhhhhhhh......','.....hhhhhhhhhh.....','.....hh......hh.....','.....h........h.....','.....h........h.....','.....h........h.....'];
const BEARD=[9,'......hhh..hhh......','.......hhhhhh.......','........hhhh........'];
const HAIR_SHORT=[3,'.......hhhhhh.......','......hhhhhhhh......','......h......h......'];
const BELT=[16,'..tttttttttttttttt..'];
const AV={
 bau:[
  {n:'Ubier-Zimmermann',T:'#8a5a2b',t:'#5a3a1a',h:'#c08a40',L:[HAIR_LONG,BEARD,BELT,
   [9,'..................SS','.................BSS','.................BSS','.................B..','.................B..','.................B..','.................B..','.................B..','.................B..','.................B..','.................B..']]},
  {n:'Architectus',T:'#f4efe2',t:'#c9c0a8',h:'#3a2a1a',L:[HAIR_SHORT,
   [13,'....w.......w.......','...ww......ww.......','....ww....ww........','.....ww..ww.........','......wwww..........'],
   [3,'..............SSSSSS','..............S...BS','..............S...BS','..............S...B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.']]}],
 handel:[
  {n:'Ubier-Händler',T:'#4a7a3a',t:'#2e5226',h:'#a0703a',L:[HAIR_LONG,BEARD,BELT,
   [13,'.BB.................','BBBB................','BGBB................','BBGB................','BBBB................','.BB.................']]},
  {n:'Mercator',T:'#b0583a',t:'#7a3420',h:'#2a1a10',L:[HAIR_SHORT,BELT,
   [11,'..o.................','.ooo................','OOOOO...............','OOOOO...............','OoOOO...............','OOOOO...............','.OOO................','..O.................','..o.................']]}],
 feld:[
  {n:'Ubier-Krieger',T:'#6a6a4a',t:'#44442e',h:'#d0a050',L:[HAIR_LONG,BEARD,
   [0,'.S..................','SSS.................','.S..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................','.B..................'],
   [12,'..............RRRR..','.............RRRRRR.','............RRRRRRRR','............RRRGGRRR','............RRRGGRRR','............RRRRRRRR','.............RRRRRR.','..............RRRR..']]},
  {n:'Legat',T:'#c0392b',t:'#d8a848',h:'#3a2a1a',L:[
   [0,'.........RR.........','........RRRR........','.......RRRRRR.......','......GGGGGGGG......','.....GGGGGGGGGG.....','.....oooooooooo.....','.....GG......GG.....','.....GG......GG.....','......G......G......'],
   [12,'.....RtttttttttR....','....RRttttttttttRR..','...RRRttGttttGttRRR.','...RRRtttttttttRRRR.','..RRRRttttttttttRRRR','..RRRRtotototottRRRR','..RRRRttttttttttRRRR','..RRRRttttttttttRRRR']]}],
 priester:[
  {n:'Priester der Ara Ubiorum',T:'#f4efe2',t:'#c9c0a8',h:'#8a6030',L:[HAIR_LONG,BEARD,
   [4,'.....gggggggggg.....','.....g........g.....'],
   [14,'.......f..f..f......','......fFffFffFf.....','......FFFFFFFFF.....','.....GGGGGGGGGGG....','......GGGGGGGGG.....','.......GGGGGGG......']]},
  {n:'Pontifex',T:'#f4efe2',t:'#c9c0a8',h:'#5a4a3a',L:[
   [2,'.......WWWWWW.......','......WWWWWWWW......','.....WWWwwwwwwW.....','.....WW......WW.....','.....WW......WW.....','.....WW......WW.....','.....WW......WW.....','.....WW......WW.....','.....WWW....WWW.....','....WWWW....WWWW....'],
   [12,'...........PP.......','............PP......','.............PP.....','..............PP....','...............PP...'],
   [16,'.............GGGGG..','..............GGG...']]}],
 koebes:[
  {n:'Köbes',T:'#2b4f9a',t:'#1c3570',h:'#5a3a20',L:[HAIR_SHORT,
   [7,'...........x........','....................','........m..m........'],
   [15,'....AAAAAAAAAAAA....','....AAAAAAAAAAAA....','....AAAABBBBAAAA....','....AAAABGGBAAAA....','....AAAAAAAAAAAA....'],
   [8,'..............W.W.W.','..............f.f.f.','..............f.f.f.','.............BBBBBBB']]}]
};
/* Jäger: Ubier mit Fellumhang und Bogen, in der CCAA ein römischer Venator mit Jagdspieß */
AV.jaeger=[
 {n:'Ubier-Jäger',T:'#7a6a3a',t:'#4a3a1a',h:'#b07a3a',L:[HAIR_LONG,BEARD,
  [12,'.....oooooooooo.....','....oOooOooOooOo....','...oooOooOooOoooo...'],
  [4,'..B.................','.B..................','.B..................','B...................','B...................','B...................','B...................','.B..................','.B..................','..B.................']]},
 {n:'Venator',T:'#a8783a',t:'#6a4a20',h:'#3a2a1a',L:[HAIR_SHORT,BELT,
  [0,'..................S.','.................SSS','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.','..................B.'],
  [13,'..oooo..............','.oOOoo..............','.ooooo..............']]}];
AV.koebes[1]=AV.koebes[0]; /* Köbes bleibt Köbes */
export const avatarName=(r,era=0)=>(AV[r]||AV.bau)[era?1:0].n;
const MEMO=new Map();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* Avatar als Bild-URL (22×22 Pixel mit Umriss) */
export function avatar(r,era=0){
 const key='a'+r+(era?1:0);if(MEMO.has(key))return MEMO.get(key);
 const a=(AV[r]||AV.bau)[era?1:0],P={...PAL,T:a.T,t:a.t,h:a.h},g=BASE.map(l=>[...l]);
 for(const [y0,...rows] of a.L)rows.forEach((l,dy)=>[...l].forEach((ch,x)=>{if(ch!=='.'&&g[y0+dy])g[y0+dy][x]=ch}));
 const [c,x]=mk(22,22),on=(i,j)=>g[j]&&g[j][i]&&g[j][i]!=='.';
 x.fillStyle='#1a120c';
 for(let j=-1;j<=20;j++)for(let i=-1;i<=20;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))x.fillRect(i+1,j+1,1,1);
 g.forEach((l,j)=>l.forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=P[ch]||'#f0f';x.fillRect(i+1,j+1,1,1)}));
 /* etwas Licht von links oben */
 x.globalCompositeOperation='source-atop';x.fillStyle='#0002';x.fillRect(14,0,8,22);
 const u=c.toDataURL();MEMO.set(key,u);return u;
}
/* Pixel-Kacheln 16×16 für Flächen-Werkzeuge */
const rnd=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+1013904223|0)>>>0)/4294967296;
export function tile(k){
 const key='t'+k;if(MEMO.has(key))return MEMO.get(key);
 const [c,x]=mk(16,16),r=rnd(7),px=(i,j,col)=>{x.fillStyle=col;x.fillRect(i,j,1,1)};
 for(let j=0;j<16;j++)for(let i=0;i<16;i++)px(i,j,r()<.18?'#5aa83e':r()<.1?'#8ad060':'#6fbb4a');
 if(k==='road')for(let j=0;j<16;j++)for(let i=0;i<16;i++){const d=Math.abs(i+j-15);if(d<=3)px(i,j,d===3?'#8a6a3a':r()<.15?'#b89868':r()<.08?'#8c8478':'#a8844e')}
 if(k==='pave')for(let j=0;j<16;j++)for(let i=0;i<16;i++){const d=Math.abs(i+j-15);if(d<=4)px(i,j,d===4?'#6a6458':(i*3+j)%4===0||(i+j*2)%5===0?'#7c776c':r()<.3?'#b8b2a4':'#a39d90')}
 if(k==='zone'){for(let i=1;i<15;i++)if(i%3)for(const [a,b] of [[i,1],[i,14],[1,i],[14,i]])px(a,b,'#ffe066');
  for(let j=8;j<12;j++)for(let i=5;i<11;i++)px(i,j,j===11?'#8a6a3a':'#d8c090');px(7,10,'#4a3020');px(7,11,'#4a3020');
  for(let j=0;j<4;j++)for(let i=4+j;i<12-j;i++)px(i,7-j,j?'#c0392b':'#8a2a1a')}
 if(k==='wall'){for(let j=11;j<16;j++)for(let i=0;i<16;i++)px(i,j,j===11?'#6a8a3a':r()<.2?'#7a5a30':'#8a6a3a');
  for(let i=1;i<15;i+=3){for(let j=3;j<13;j++){px(i,j,'#9a6a32');px(i+1,j,'#7a4a22')}px(i,2,'#c08a48');px(i+1,2,'#9a6a32');px(i,1,'#c08a48');px(i,8,'#4a2a12');px(i+1,8,'#4a2a12')}}
 if(k==='dike'){for(let j=0;j<16;j++)for(let i=0;i<16;i++){const d=i-j;if(d>2)px(i,j,(i+j*3)%7?'#3a80c0':'#7ab8e8');else if(d>-3)px(i,j,d===2?'#6a4a28':r()<.25?'#7a9a3a':'#8a6a3a')}}
 const u=c.toDataURL();MEMO.set(key,u);return u;
}

/* Symbol-Pixelart für die Statusleiste oben rechts (10×10). Farben: K Umriss, Y gelb, W weiß, B/b braun, L/l blau, R rot, S grau, A/a orange */
const ICON={
 time:['..........','.RRRRRRRR.','.WWWWWWWW.','.WKWWWWKW.','.WWWWWWWW.','.WWKKWWWW.','.WWWWWWWW.','.WWWWWWWW.','.WWWWWWWW.','..........'],
 'mood-h':['..YYYYYY..','.YYYYYYYY.','YYYYYYYYYY','YYKYYYYKYY','YYKYYYYKYY','YYYYYYYYYY','YKYYYYYYKY','.YKKKKKKY.','..YYYYYY..'],
 'mood-n':['..YYYYYY..','.YYYYYYYY.','YYYYYYYYYY','YYKYYYYKYY','YYKYYYYKYY','YYYYYYYYYY','YYYYYYYYYY','YYKKKKKKYY','..YYYYYY..'],
 'mood-s':['..YYYYYY..','.YYYYYYYY.','YYYYYYYYYY','YYKYYYYKYY','YYKYYYYKYY','YYYYYYYYYY','.YKKKKKKY.','YKYYYYYYKY','..YYYYYY..'],
 food:['..........','...BBBB...','..BbbbbB..','.BbWbbbbB.','BbbbbbbbbB','BbbbbbbbbB','BBBBBBBBBB','..........','..........'],
 water:['....L.....','...LL.....','...LLl....','..LLLl....','.LLLLl....','.LLLLLl...','.LLLLLl...','..LLLl....','...LL.....'],
 safety:['..SSSSSS..','.SSLLLLSS.','.SLLLLLLS.','.SLLWWLLS.','.SLLWWLLS.','..SLLLLS..','..SLLLLS..','...SLLS...','....SS....'],
 joy:['..WWWW....','.WWWWW....','AAAAAAA...','AaAAAAAAS.','AaAAAAAAS.','AaAAAAAAS.','AaAAAAAAS.','AAAAAAAAS.','.AAAAAAS..'],
 fame:['....YY....','....YY....','...YYYY...','YYYYYYYYYY','.YYYYYYYY.','..YYYYYY..','..YYYYYY..','.YY....YY.','.Y......Y.'],
 jobs:['..SSSSS...','.SSSSSSS..','.SSSSSSS..','....BB....','....BB....','....BB....','....BB....','....BB....','....BB....'],
 wood:['............','....KKKKKK..','...KbbbbbbK.','..KbBBBBBbK.','..KbBbbbBbK.','..KbBbbbBbK.','..KbBBBBBbK.','...KbbbbbbK.','....KKKKKK..'],
 clay:['............','............','KKKKKKKKKKKK','KRRRRRKRRRRK','KRrRRRKRrRRK','KKKKKKKKKKKK','KRRRKRRRRKRK','KRRRKRRRRKRK','KKKKKKKKKKKK'],
 stone:['............','.....SSS....','...SSWSSS...','..SWSSSSSs..','.SSSSSSSSSs.','.SSsSSSSSSs.','SSSSSSsSSSss','SSsSSSSSsSss','.sssssssss...'],
 grain:['.....YY.....','....YYYY....','...YyYYyY...','....YYYY....','...YyYYyY...','....YYYY....','...YyYYyY....','.....GG.....','.....GG.....','....GG......','...GG.......'],
 fish:['............','............','..LLLL......','.LLLLLL.....','LLLLLLLLL...','LKLLLLLLLL..','LLLLLLLLLL..','.LLLLLLLLL..','..LLLLLL.L..','...LLL...LL.','.........LL.'],
 bread:['............','............','....KKKK....','...KBBBBK...','..KBbBBbBK..','.KBbBBBBbBK.','KBBbBBBbBBBK','KKKKKKKKKKKK'],
 pottery:['...KKKKKK...','..KAAAAAAK..','.KKAAAAAAKK.','KAKAaaaaAKAK','KAKAAAAAAKAK','.KKAaaaaAKK.','...KAAAAAK...','..KAAaAAAK...','..KAAAAAAK...','...KAAAAK....','....KKKK.....'],
 wine:['....KK......','....KK......','...KGGK.....','..KGGGGK....','..KGRRGK....','..KGRRGK....','..KGRRGK....','..KGGGGK....','..KGGGGK....','...KKKKK....'],
 /* Wein (Trauben) und Öl (Olive mit Tropfen); „wine“ oben ist die Flasche der römischen Waren */
 trauben:['.....KK.....','..KKKBKKK...','.KGGGBGGGK..','.KKKKKKKKKK.','KVvVKVvVKVvK','KVVVKVVVKVVK','.KKKKKKKKKK.','..KVvVKVvK..','..KVVVKVVK..','...KKKKKK...','....KVvK....','.....KK.....'],
 olive:['......KKKK..','....KKGGGK..','...KBKGGK...','..KKBKKK....','.KOoOOOK....','KOooOOOOK...','KOoOOOOOK.K.','KOOOOOOOKKYK','KOOOOOgOKYWK','.KOOOgOKKYYK','..KKKKK..KK.'],
 glas:['...KKKKKK...','...KllllK...','....KllK....','....KLLK....','...KLLLLK...','..KLWLLLLK..','.KLWLLLLLLK.','.KLWLLLLLLK.','.KLLLLLLLLK.','..KLLLLLLK..','...KKKKKK...'],
 wild:['......KKKK..','....KKAAAAK.','...KAApAAAAK','...KApAAAAAK','...KAAAAAAaK','...KAAAAAaK.','...KaAAaaK..','..KWKKKKK...','KKWWK.......','KWWK........','KKWK........','..K.........'],
 fell:['.KK......KK.','KAAK.KK.KAAK','KAAAKAAKAAAK','.KAAAAAAAAK.','..KAAWWAAK..','..KAWWWWAK..','..KAWWWWAK..','.KAAAWWAAAK.','KAAAKAAKAAAK','KaaK.KaK.KaK','.KK..KaK..K.','......K.....'],
 kleid:['..KKK..KKK..','.KRRRKKRRRK.','KRRRRRRRRRRK','KRRRRRRRRRRK','KrRKRRRRKRrK','.KKKRRRRKKK.','...KRRRRK...','...KYYYYK...','...KRRRRK...','..KRRRRRRK..','..KrrrrrrK..','..KKKKKKKK..'],
 beer:['..WWWWWW....','.WWWWWWWW...','.KKKKKKKKK..','.KAAAAAAAK..','.KAaAaAAAKK.','.KAaAAAAAK..','.KAaAAAAAK..','.KAAAAAAAK..','.KKKKKKKKK..'],
 people:['....BBBB....','...BBBBBB...','...pppppp...','...pKppKp...','...pppppp...','....pppp....','..RRRRRRRR..','.RRRRRRRRRR.','.RRRRRRRRRR.'],
 house:['....RR....','...RRRR...','..RRRRRR..','.RRRRRRRR.','WWWWWWWWWW','.WbbbbbbW.','.WbbLLbbW.','.WbbLLbbW.','.WWWWWWWW.'],
};
const IPAL={K:'#1a120c',Y:'#f2c038',y:'#c08a20',W:'#f4efe2',B:'#7a4a22',b:'#b98a4e',L:'#3a8ad0',l:'#8fd0f5',R:'#c0392b',r:'#8a2a1a',S:'#a9b2bb',s:'#6a747e',A:'#e0883a',a:'#a85a20',G:'#4aa03a',g:'#2f6e28',p:'#e8b890',V:'#7a3a9a',v:'#c08ae0',O:'#8a9a30',o:'#c8d468'};
export function ico(n){
 const key='i'+n;if(MEMO.has(key))return MEMO.get(key);
 const [c,x]=mk(12,12);
 (ICON[n]||ICON.time).forEach((row,j)=>[...row.padEnd(12,'.').slice(0,12)].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=IPAL[ch]||'#f0f';x.fillRect(i,j,1,1)}}));
 const u=c.toDataURL();MEMO.set(key,u);return u;
}
