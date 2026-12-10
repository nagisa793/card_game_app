import { cp, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { inventory } from './files.mjs';
import { omit, excluded } from './publication-files.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'www'), output = path.join(root, 'pages-dist');
const files = await inventory(source);
if (!files['app/runtime/interface.css'] || !files['app/fonts/duel.woff2']) throw Error('Optimized build missing');
for (const name of Object.keys(files)) {
  if (omit(name) || name === 'sw.js' || !/\.(html|js|css)$/.test(name) || name.startsWith('vendor/')) continue;
  const code = await readFile(path.join(source, name), 'utf8');
  for (const asset of excluded) {
    if (code.includes(path.posix.basename(asset))) throw Error('Active code references excluded file: '+name+' -> '+asset);
  }
  if (/(?:["'\x60])(?:\.\/|\.\.\/)+src\//.test(code)) throw Error('Active code references original src/: '+name);
}
await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true, filter: file => !omit(path.relative(source, file).split(path.sep).join('/')) });
const copied = await inventory(output);
for (const [name, hash] of Object.entries(files)) {
  if (omit(name) ? Object.hasOwn(copied,name) : copied[name] !== hash) throw Error('Unexpected publication change: '+name);
}
const sw = await readFile(path.join(output,'sw.js'),'utf8');
const cache = JSON.parse(sw.match(/^const FILES = (.*);$/m)[1]);
const expected = Object.keys(copied).filter(name=>name!=='sw.js').map(name=>'./'+name);
if (JSON.stringify([...cache].sort()) !== JSON.stringify(expected.sort())) throw Error('Cache and public files differ');
console.log('Published runtime only; offline cache includes every active published file.');
