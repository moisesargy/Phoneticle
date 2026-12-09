// Pronunciation matching for puzzle checks. Phonemes are ARPAbet (CMUdict)
// with stress digits removed. Data lives in tools/pronunciations.json.
const fs = require('fs');
const path = require('path');

const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, 'pronunciations.json'), 'utf8'));

// Spoken letter names, so a big-letter tile reads the way the letter is said.
const LETTER_NAMES = {
  A: ['EY', 'AH'], B: ['B IY'], C: ['S IY'], D: ['D IY'], E: ['IY'], F: ['EH F'],
  G: ['JH IY'], H: ['EY CH'], I: ['AY'], J: ['JH EY'], K: ['K EY'], L: ['EH L'],
  M: ['EH M'], N: ['EH N'], O: ['OW'], P: ['P IY'], Q: ['K Y UW'], R: ['AA R'],
  S: ['EH S'], T: ['T IY'], U: ['Y UW'], V: ['V IY'], W: ['D AH B AH L Y UW'],
  X: ['EH K S'], Y: ['W AY'], Z: ['Z IY']
};

// The plain sound a letter makes inside a word (S in "Cheetos", T in
// "Whiteboard"). Owner puzzles use big letters both ways.
const LETTER_SOUNDS = {
  B: 'B', C: 'K', D: 'D', F: 'F', G: 'G', H: 'HH', J: 'JH', K: 'K', L: 'L', M: 'M', N: 'N',
  P: 'P', Q: 'K', R: 'R', S: 'S', T: 'T', V: 'V', W: 'W', X: 'K S', Y: 'Y', Z: 'Z'
};

const VOWELS = new Set(['AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW']);
const REDUCED = new Set(['AH','IH','UH','ER']);
const VOICING = [['P','B'],['T','D'],['K','G'],['F','V'],['S','Z'],['TH','DH'],['CH','JH'],['SH','ZH']];
const voicePair = new Set(VOICING.flatMap(([a, b]) => [a + b, b + a]));

function words(s) { return String(s).toLowerCase().replace(/[^a-z' -]/g, '').split(/[\s-]+/).filter(Boolean); }

// All pronunciations of a word, as arrays of phonemes, or null if unknown.
// ER is split into AH + R so "her" lines up with "-ter" and "car" with "kuh-r".
const split = p => p.split(' ').flatMap(x => x === 'ER' ? ['AH', 'R'] : [x]);
function lookup(w) { const e = DICT[w.toLowerCase()]; return e ? e.map(split) : null; }

// Every way a clue's sound can be read aloud (a cartesian product of its parts).
function soundVariants(clue) {
  const s = String(clue.sound).trim();
  if (clue.type === 'big' && /^[A-Za-z]$/.test(clue.content) && s.toUpperCase() === clue.content.toUpperCase()) {
    const L = s.toUpperCase();
    return LETTER_NAMES[L].concat(LETTER_SOUNDS[L] ? [LETTER_SOUNDS[L]] : []).map(split);
  }
  let out = [[]];
  for (const w of words(s)) {
    const prons = lookup(w) || (w.length === 1 && LETTER_NAMES[w.toUpperCase()] || []).map(p => p.split(' '));
    if (!prons.length) return null;
    out = out.flatMap(a => prons.map(p => a.concat(p)));
    if (out.length > 64) out = out.slice(0, 64);
  }
  return out;
}

function answerVariants(answer) {
  let out = [[]];
  for (const w of words(answer)) {
    const prons = lookup(w);
    if (!prons) return null;
    out = out.flatMap(a => prons.map(p => a.concat(p)));
  }
  return out;
}

function subCost(a, b) {
  if (a === b) return 0;
  const va = VOWELS.has(a), vb = VOWELS.has(b);
  if (va && vb && (a + b === 'AAAO' || a + b === 'AOAA')) return 0.25; // cot/caught
  if (va && vb) return (REDUCED.has(a) && REDUCED.has(b)) ? 0.25 : (REDUCED.has(a) || REDUCED.has(b)) ? 0.75 : 1;
  if (!va && !vb && voicePair.has(a + b)) return 0.5;
  return 1.5;
}

// Weighted edit distance between two phoneme arrays. Dropping a consonant
// that sits next to an identical one (ANT + TELL) is nearly free.
function distance(x, y) {
  const n = x.length, m = y.length;
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const indel = (arr, i) => (arr[i] === arr[i - 1] || arr[i] === arr[i + 1]) ? 0.1 : (arr[i] === 'HH' || arr[i] === 'Y' ? 0.5 : 1);
  for (let i = 1; i <= n; i++) D[i][0] = D[i - 1][0] + indel(x, i - 1);
  for (let j = 1; j <= m; j++) D[0][j] = D[0][j - 1] + indel(y, j - 1);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    D[i][j] = Math.min(D[i - 1][j] + indel(x, i - 1), D[i][j - 1] + indel(y, j - 1), D[i - 1][j - 1] + subCost(x[i - 1], y[j - 1]));
  }
  return D[n][m];
}

// Best (lowest) distance between any reading of the clues and any
// pronunciation of the answer. Returns { cost, missing } where missing lists
// words with no known pronunciation.
function soundMatch(p) {
  const missing = [];
  const ans = answerVariants(p.answer);
  if (!ans) missing.push(...words(p.answer).filter(w => !lookup(w)));
  let tiles = [[]];
  for (const c of p.clues) {
    const v = soundVariants(c);
    if (!v) { missing.push(...words(c.sound).filter(w => !lookup(w))); continue; }
    tiles = tiles.flatMap(a => v.map(b => a.concat(b)));
    if (tiles.length > 256) tiles = tiles.slice(0, 256);
  }
  if (missing.length) return { cost: null, missing };
  let best = Infinity, bestPair = null;
  for (const a of ans) for (const t of tiles) { const d = distance(a, t); if (d < best) { best = d; bestPair = [a, t]; } }
  return { cost: Math.round(best * 100) / 100, answer: bestPair[0].join(' '), tiles: bestPair[1].join(' '), missing };
}

module.exports = { lookup, words, soundMatch, LETTER_NAMES };
