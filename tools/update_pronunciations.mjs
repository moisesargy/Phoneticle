// Adds CMUdict pronunciations for every answer and tile word that is missing
// from tools/pronunciations.json. Needs the cmu-pronouncing-dictionary npm
// package somewhere outside the repo (never install it in the repo root:
// Cloudflare Pages would try to deploy node_modules):
//   npm install --prefix /tmp/cmu cmu-pronouncing-dictionary
//   node tools/update_pronunciations.mjs /tmp/cmu/node_modules/cmu-pronouncing-dictionary/index.js
// Words CMUdict lacks (names, brands) are listed; add those by hand.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { pathToFileURL, fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { loadAll } = require('./load_all.js');
const dictPath = process.argv[2];
if (!dictPath) { console.error('usage: node tools/update_pronunciations.mjs <path to cmu-pronouncing-dictionary/index.js>'); process.exit(1); }
const { dictionary } = await import(pathToFileURL(path.resolve(dictPath)).href);

const file = path.join(here, 'pronunciations.json');
const out = JSON.parse(fs.readFileSync(file, 'utf8'));
const words = s => String(s).toLowerCase().replace(/[^a-z' -]/g, '').split(/[\s-]+/).filter(Boolean);
const wanted = new Set();
for (const { p } of loadAll()) { words(p.answer).forEach(w => wanted.add(w)); p.clues.forEach(c => words(c.sound).forEach(w => wanted.add(w))); }
const missing = [];
for (const w of wanted) {
  if (out[w]) continue;
  const v = [dictionary[w], dictionary[w + '(1)'], dictionary[w + '(2)']].filter(Boolean).map(p => p.replace(/\d/g, ''));
  if (v.length) out[w] = [...new Set(v)]; else missing.push(w);
}
const sorted = Object.fromEntries(Object.keys(out).sort().map(k => [k, out[k]]));
fs.writeFileSync(file, JSON.stringify(sorted, null, 0).replace(/\],"/g, '],\n"') + '\n');
console.log(Object.keys(sorted).length + ' words. Not in CMUdict (add by hand if real): ' + (missing.join(', ') || 'none'));
