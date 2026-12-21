/* Ewig Kölle – Sprüche in der Schicht, nach Anlass. Gäste (oben) und Köbes (k_…). Neue einfach dazuschreiben, höchstens ~45 Zeichen. */
export const SPRUCH={
 rein:['Tach zosamme!','Es hee noch frei?','Jemötlich hee!','Mir han Doosch!','Nur ein Kölsch. Ehrlich.','Ming Frau meint, ich wör om Maat.','Lurens, wat ne Laade!','Bin nur fünf Minutte hee.'],
 koelsch:['Köbes, e Kölsch!','Maach mer ens eins!','Ich ben am verdrüsche!','Eins för der Wääch!','Wat? Natürlich Kölsch!','Dat Üvvlije, Köbes!','Ming Zung klääv ald!'],
 essen:['Ich han Hunger wie ne Bär!','Jet för zo müffele, bitte!','Mem lääre Mage drink et sich schlääch.','Wat jitt et Joodes?','Ävver flöck, ich ben am schwaade!'],
 prost:['Prost zosamme!','Aaah, dat deit jot!','Dat Krönche! E Jedeech!','Läuf wie Öl!','Wat en lecker Kölsch!','Op Kölle!','Noch eins, bevür dat he leddich es!','Medizin, sag ich immer.'],
 mampf:['Mmmh, wie bei der Oma!','Dat es e Jedeech op nem Teller!','Leck mich en de Täsch, es dat jot!','Do künnt ich mich eren läje!'],
 warten:['Köbes? Hallo?','Ben ich us Jlas?','Der Rhing es flöcker!','Ich verdrüsch hee!','Schläf der Köbes?','Bes ich dran ben, es Karneval!','Han ich jet Falsches jesaht?','Ming Jlas hät Heimwieh.'],
 sauer:['Ich jonn noh Düsseldorf! … Nä, doch nit.','Nie widder! Bes morje.','Dat verzäll ich ming Mamm!','Do drink ich leever Rhingwasser!','Su nit, Köbes!'],
 heim:['Bes morje, Köbes!','Schön wor et!','Wo es ming Huus?','Mer sin uns!','Dä Deckel zahl ich … hück!','Tschö met ö!'],
 k_fass:['Frisch Fass, frisch Jlöck!','Weiter em Text!','Do es Musik dren!'],
 k_spuel:['Suuvere Jläser, suuver Jewesse!','Spöle, spöle, spöle …','Do kütt mer jet zosamme!'],
 k_kranz:['Achtung, heiß un fettich! … Nä, kalt un lecker!','Platz do, dä Köbes kütt!','Kranz-Alarm!'],
 k_lauf:['Läuf wie jeschmiert!','Immer met der Rauh!','Zwei Häng, zehn Desche!','Wasser? Zom Wäsche do hinge!','Drink doch ene met!','Nit esu vill schwaade, drinke!']};
const letzt={};
export const spruch=was=>{const l=SPRUCH[was];let i=Math.random()*l.length|0;if(i===letzt[was])i=(i+1)%l.length;letzt[was]=i;return l[i]};
