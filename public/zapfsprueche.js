/* Ewig Kölle – Sprüche an der Theke (Kölsch). pick() nimmt einen zufälligen, nie zweimal denselben hintereinander. */
let last='';
export const pick=a=>{let s;for(let k=0;k<4;k++){s=a[Math.random()*a.length|0];if(s!==last)break}last=s;return s};
export const SP={
 perfekt:['⭐⭐⭐ Wie us dem Lehrbuch!','⭐⭐⭐ Dat Krönche – e Jedeech!','⭐⭐⭐ Su zapp nur ene echte Köbes.','⭐⭐⭐ Do kriss mer jo Tröne en de Auge.','⭐⭐⭐ Dä Eichmeister wör stolz op dich.','⭐⭐⭐ Schaumkrone wie dä Dom em Winter!'],
 joot:['⭐⭐ Joot jezapp.','⭐⭐ Kammer drinke.','⭐⭐ Nit schlääch, Jung!','⭐⭐ Passt, wackelt un hät Luff.','⭐⭐ Do weed noch ene Köbes us dir.'],
 winnig:['⭐ Zo winnig! Bis zum Eichstrich!','⭐ Es dat e Kölsch oder e Pröbche?','⭐ Dä Gass zällt nohm!','⭐ Halv leer – dat es Pessimiste-Kölsch.'],
 nackig:['⭐ Kein Krönche – dat Bier es nackig!','⭐ Ohne Schaum? Dat es Wasser met Farv.','⭐ Jlas fröher jrad halde, dann jitt et Schaum!'],
 schaum:['⭐ Nur Schaum! Dat es e Schaumbad.','⭐ Su vill Schaum zapp mer en Düsseldorf.','⭐ Mie Schaum wie Bier – dat es kei Kölsch, dat es Rasierschaum.','⭐ Jlas schräg halde, dann schäump et nit su.'],
 ueber:['Övverjelaufe! Dat Bier es op d’r Theke.','Hahn zo! Mer sin doch kei Brunne!','De Theke hät och Doosch – ävver nit su vill.','Dä Lappe! Wo es dä Lappe?!'],
 nix:['Nix jezapp. Hahn met dem Finger runterträcke!','Dä Hahn es zo! Finger drop un runterzeehe.'],
 klack:['Klack!','Eins mieh em Kranz.','Ab en dä Kranz.','Schön en de Reih.'],
 voll:['Dä Kranz es voll! Jetz eröm domet!','Elf Stange – Fußballmannschaff komplett!','Voll wie de Domplaat am Rusemondaach!','Kranz voll! Schieb en röm, Köbes!'],
 kranz:['Kölsch för all!','Dä Kranz kütt!','Prost zesamme!','Drink doch eine met!','Hee kütt dä Nohschub!'],
 kranzLeer:['Dä Kranz es leer. Eets zappe!','Met nem leere Kranz jeiht mer nit eröm.'],
 keinerWill:['Keiner will Kölsch? Dann bliev dä Kranz hee.','Hück drinke se all jet anders … komisch.'],
 danke:['Danke, Köbes!','Dat flutsch!','Prost!','Ahh, dat dät joot.','Endlich!','Do bes ene Joode.','Noch eins, Köbes!','Op dich!','Dat es Kölsch!'],
 dankeTop:['Wat e Krönche! Prost!','Su muss dat! Danke!','Bestes Kölsch vun d’r Stadt!','Do kriss en Trinkjeld … villeich.'],
 dankeSonst:['Danke!','Lecker!','Mer sin zofredde.','Joot, dat et dich jitt.'],
 falsch:d=>[`Nä, ich wollt ${d}!`,`Han ich Kölsch jesaht? ${d}!`,`Ich drink hück ${d}, Köbes.`,`Brell op? ${d}, bitte!`],
 klirr:['Klirr! Scherbe bränge Jlöck … för d’r Glaser.','Övver de Kant! Dat wor zo fess jeschubb.','Futsch! Dä Lappe un dä Besem, bitte.'],
 kuett:['Kölsch kütt, wann et kütt – eets zappe!','Dä Kranz es leer. Zapp eets eine!'],
 alle:d=>[`${d} es alle! Eets Nohschub holle.`],
 hallo:['Köbes, eins!','Ene Kölsch, bitte!','Hee, Köbes!','Ich han Doosch!','Eimol Kölsch, flöck!','Wo bliev mie Kölsch?'],
 halloSonst:d=>[`Eimol ${d}, bitte.`,`Köbes, ${d}!`,`Hätt Ehr ${d}?`],
 jeiht:['Ich jonn!','Do kanns ding Kölsch selvs drinke!','Bes Morje, Köbes – ohne Kölsch!','Dann jonn ich en de nächste Weetschaff.'],
 serie:n=>n>=8?[`🔥 ${n} Krönche hingerenein! Dä Köbes es en Form!`]:n>=5?[`🔥 ${n} Krönche! Do weeds de Leejende vun d’r Theke.`]:[`🔥 ${n} Krönche hingerenein!`],
 leerFass:['Dat Fass es leer! Eets Bier brauen.'],
};
