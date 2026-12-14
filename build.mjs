// Packt /public in den Worker (src/static.js), damit ein einziger Worker alles ausliefert.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
const files={};
for(const f of readdirSync('public'))files['/'+f]=readFileSync('public/'+f,'utf8');
files['/']=files['/index.html'];
writeFileSync('src/static.js','// automatisch erzeugt von build.mjs – nicht bearbeiten\nexport default '+JSON.stringify(files)+';\n');
console.log('static.js:',Object.keys(files).join(', '));
