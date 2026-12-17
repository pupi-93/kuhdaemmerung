// Packt /public (mit Unterordnern) in den Worker (src/static.js), damit ein einziger Worker alles ausliefert.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files={};
for(const e of readdirSync('public',{recursive:true,withFileTypes:true}))if(e.isFile()){
 const p=(e.parentPath||e.path).replace(/\\/g,'/')+'/'+e.name;
 /* Bilder als Latin-1-Zeichenkette: jedes Byte bleibt erhalten; der Worker macht daraus wieder Bytes */
 files[p.slice('public'.length)]=readFileSync(p,/\.png$/i.test(p)?'latin1':'utf8')}
/* Spielstände für Szenen (?szene=…): /saves/<datei>.json */
for(const f of readdirSync('saves'))if(f.endsWith('.json'))files['/saves/'+f]=readFileSync('saves/'+f,'utf8');
files['/']=files['/index.html'];
/* Build-Kennung: ändert sich mit jedem geänderten Datei-Inhalt; offene Seiten laden damit nach einem Deploy neu */
const BUILD=createHash('sha1').update(JSON.stringify(files)).digest('hex').slice(0,10);
writeFileSync('src/static.js','// automatisch erzeugt von build.mjs – nicht bearbeiten\nexport const BUILD='+JSON.stringify(BUILD)+';\nexport default '+JSON.stringify(files)+';\n');
console.log('static.js:',Object.keys(files).length,'Dateien');
