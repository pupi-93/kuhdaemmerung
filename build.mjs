// Packt /public in den Worker (src/static.js), damit ein einziger Worker alles ausliefert.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files={};
for(const f of readdirSync('public'))files['/'+f]=readFileSync('public/'+f,'utf8');
files['/']=files['/index.html'];
/* Build-Kennung: ändert sich mit jedem geänderten Datei-Inhalt; offene Seiten laden damit nach einem Deploy neu */
const BUILD=createHash('sha1').update(JSON.stringify(files)).digest('hex').slice(0,10);
writeFileSync('src/static.js','// automatisch erzeugt von build.mjs – nicht bearbeiten\nexport const BUILD='+JSON.stringify(BUILD)+';\nexport default '+JSON.stringify(files)+';\n');
console.log('static.js:',Object.keys(files).join(', '));
