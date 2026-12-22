// Quality checks for every puzzle in all three modes. Covers the automatable
// parts of the QC checklist in PUZZLE_STYLE_GUIDE.md ("Puzzle QC checklist").
// Run: node tools/check_puzzles.js        (exit code 1 if any error)
//      node tools/check_puzzles.js --all  (also print warnings)
//
// The test for every tile is "does it get a player to the sound?", not
// "is it a dictionary word". So errors are kept for things that are wrong
// whatever the context (sounds that don't add up, a tile that IS an answer
// word, a wrong opposite, vague categories); judgment calls (emoji, opposites
// not in the list, brand clues) are warnings to read in context.
// Author's Puzzle entries are owner-written: their problems are reported as
// warnings for the owner to decide on, never auto-fixed.
const fs = require('fs');
const path = require('path');
const { loadAll, ROOT } = require('./load_all');
const { lookup, words, soundMatch, LETTER_NAMES } = require('./phonetics');
const { EMOJI_WORDS, EMOJI_AMBIGUOUS, ANTONYMS, VAGUE_CATEGORIES, OPEN_BLANKS, REJECTED_CLUES } = require('./qc_lists');

// Sound-match cost above which a puzzle fails. 0 = identical phonemes. Small
// costs come from unstressed vowels (A as "uh"), voicing (S/Z) and dropped
// H. Anything over this usually means a dropped, added or changed sound.
const SOUND_LIMIT = 0.9;
// Puzzles a person read aloud and accepted despite a high automatic score
// (usually a dictionary quirk). Keyed by answer + tile sounds, so any edit
// to the puzzle drops the exemption.
const REVIEWED = JSON.parse(fs.readFileSync(path.join(__dirname, 'sound_reviewed.json'), 'utf8'));

const PRONOUNCE_HINT = /pronounced|say it out loud|sounds like|rhymes? with|spelled|spelling/i;
const TRIVIA = /\bbrand\b|\bmagazine\b|\blogo\b|\bslogan\b/i;
// Only distinctive clues count as repeats; single letters and OUT->IN are fine.
const REUSE_TYPES = ['emoji', 'text', 'image'];
const REUSE_OK = ['⭕']; // the O emoji is really a letter, like a big [O]
// Emoji that are really printed words or letters: enclosed letters (🆓 🆗
// 🅰️), the arrow words (🔙 🔚 🔛 🔜 🔝), ™ ℹ️ Ⓜ️ and the Japanese sign emoji.
const TEXT_EMOJI = /[\u{1F170}-\u{1F1E5}\u{1F201}-\u{1F251}\u{1F519}-\u{1F51D}\u2122\u2139\u24C2\u3297\u3299]/u;
const STOPWORDS = ['THE', 'AND', 'FOR', 'BUT', 'NOT'];
const BIG_A = ['A', 'AH', 'UH', 'AY'];

const norm = s => String(s).toUpperCase().replace(/[^A-Z']/g, '');
const key = p => p.answer + '|' + p.clues.map(c => c.sound).join('+');

function letterNameOk(c) {
  const L = c.content.toUpperCase();
  const s = norm(c.sound);
  if (L === 'A' && BIG_A.includes(s)) return true;
  const want = LETTER_NAMES[L];
  if (!want) return false;
  if (s === L || s === L + L) return true;
  const prons = lookup(s.toLowerCase());
  return !!prons && prons.some(p => want.includes(p.join(' ')));
}

function check(entry, all) {
  const { p, where } = entry;
  const errors = [], warnings = [];
  const answerWords = words(p.answer).map(w => w.toUpperCase().replace(/'/g, ''));

  // SOUND (1-3)
  const m = soundMatch(p);
  if (m.cost === null) errors.push('no pronunciation for: ' + [...new Set(m.missing)].join(', ') + ' (a tile needn\'t be a real word, but add how it is said to tools/pronunciations.json so the sound check can run)');
  else if (m.cost > SOUND_LIMIT && !(REVIEWED[key(p)] >= m.cost)) errors.push('sounds don\'t match the answer (cost ' + m.cost + '): answer "' + m.answer + '" vs tiles "' + m.tiles + '"');

  p.clues.forEach((c, i) => {
    const n = 'clue ' + (i + 1) + ' (' + c.type + ' "' + c.content + '" -> ' + c.sound + ')';
    const content = String(c.content);
    // Group clue: ( picture op picture ) for one sound, e.g. marble − bull = MAR.
    if (c.type === 'group') {
      if (!Array.isArray(c.parts) || c.parts.length < 2) errors.push(n + ': a group needs 2+ parts');
      else c.parts.forEach((pt, j) => {
        if (!pt.content) errors.push(n + ': part ' + (j + 1) + ' has no content');
        if (pt.type === 'image') {
          if (!fs.existsSync(path.join(ROOT, pt.content))) errors.push(n + ': part ' + (j + 1) + ' file is missing: ' + pt.content);
          if (!pt.alt) errors.push(n + ': part ' + (j + 1) + ' needs alt text');
        }
      });
    }
    if (c.type === 'image' && c.content && !fs.existsSync(path.join(ROOT, c.content))) errors.push(n + ': picture file is missing: ' + c.content);
    // Owner, Dec 18 2026: an opposite is always a crossed-out word (type "struck"), never a word in a red no-sign picture.
    if (c.type === 'image' && (/no[-_ ]?\w*[-_ ]sign/i.test(String(c.content)) || /\bno[- ]sign\b/i.test(String(c.alt || '')))) errors.push(n + ': opposite shown as a no-sign picture: use a crossed-out word (type "struck") like the other opposites');
    if (c.type === 'big' && !letterNameOk(c)) errors.push(n + ': a letter tile must sound like the letter (its name or its plain sound)');
    // TILES (6) / CLUES (9): no answer words
    if (answerWords.includes(norm(c.sound))) errors.push(n + ': tile repeats the answer\'s own word "' + c.sound + '"');
    if (c.type === 'text') {
      const cw = words(content).map(w => w.toUpperCase().replace(/'/g, ''));
      answerWords.filter(w => w.length > 2 && !STOPWORDS.includes(w) && cw.includes(w)).forEach(w => errors.push(n + ': clue text contains the answer word "' + w + '"'));
      // CLUES (10, 11)
      if (PRONOUNCE_HINT.test(content)) errors.push(n + ': clue explains its own pronunciation');
      if (TRIVIA.test(content)) warnings.push(n + ': brand/magazine clue; fine only if most players know it');
      // Open blanks: a "___" that many common words fill. Known ones are
      // errors; a short blank with no narrowing words is a warning to judge.
      {
        const rk = content.toLowerCase().replace(/_{2,}/g, ' _ ').replace(/[^a-z_ ]/g, '').replace(/\s+/g, ' ').trim();
        REJECTED_CLUES.filter(r => rk.includes(r)).forEach(r => errors.push(n + ': the owner rejected this clue ("' + r + '"); use a plain definition (see tools/qc_lists.js REJECTED_CLUES)'));
      }
      if (/_{2,}/.test(content)) {
        const blankKey = content.toLowerCase().replace(/_{2,}/g, ' _ ').replace(/[^a-z_ ]/g, '').replace(/\s+/g, ' ').trim();
        if (OPEN_BLANKS.includes(blankKey)) errors.push(n + ': the blank has several common answers; use a clue that only ' + c.sound + ' fits (see "Open blanks" in the style guide)');
        else {
          // "Window ___", "Bowling ___" (one word then the blank) and
          // "Have your ___" (verb + possessive then the blank) are the shapes
          // that usually take many answers.
          const t = blankKey.split(' ');
          const endsInBlank = /^_/.test(t[t.length - 1]);
          const openShape = endsInBlank && (t.length === 2 || (t.length === 3 && /^(your|my|his|her|their|our|a|the)$/.test(t[1])));
          if (openShape && !/[,;:(]|\bfor\b/i.test(content)) warnings.push(n + ': open fill-in-the-blank; check only ' + c.sound + ' fits (if several common words fit, rewrite it)');
        }
      }
    }
    // CLUES (9): a clue must never just show its own word. Emoji with
    // letters printed on them (🔙 BACK, 🆓 FREE, 🆗 OK, 🔝 TOP) and text
    // clues containing the sound word give the tile away.
    if (c.type === 'emoji' && TEXT_EMOJI.test(content)) errors.push(n + ': this emoji has the word printed on it, so it just says ' + c.sound);
    if (c.type === 'text' && norm(c.sound).length > 1 && words(content).map(w => norm(w)).includes(norm(c.sound))) errors.push(n + ': the clue text contains its own answer word ' + c.sound);
    // OPPOSITES (13, 14)
    if (c.type === 'struck') {
      const want = ANTONYMS[norm(content)];
      if (!want) warnings.push(n + ': "' + content + '" isn\'t in the opposites list (tools/qc_lists.js); check a player gets ' + c.sound + ' from it');
      else if (norm(want) !== norm(c.sound)) errors.push(n + ': the obvious opposite of ' + content + ' is ' + want + ', not ' + c.sound);
    }
    // EMOJI (15, 16)
    if (c.type === 'emoji') {
      if (EMOJI_AMBIGUOUS[content]) warnings.push(n + ': ambiguous emoji, ' + EMOJI_AMBIGUOUS[content]);
      else if (!EMOJI_WORDS[content]) warnings.push(n + ': emoji not in the list (tools/qc_lists.js); check a player reads it as ' + c.sound);
      else if (!EMOJI_WORDS[content].map(norm).includes(norm(c.sound))) warnings.push(n + ': ' + content + ' reads as ' + EMOJI_WORDS[content].join('/') + ', not ' + c.sound);
    }
  });
  // TILES (6): two or more whole words that literally spell an answer word
  // (TIMBER + LAKE = Timberlake, COT + TON = Cotton) just restate it.
  // Short glue tiles (IN, A) don't count: JUST + IN is fine.
  for (let i = 0; i < p.clues.length; i++) {
    let joined = '';
    for (let j = i; j < p.clues.length; j++) {
      const w = norm(p.clues[j].sound);
      if (w.length < 3 || !lookup(w.toLowerCase())) break;
      joined += w;
      if (j > i && joined.length >= 6 && answerWords.includes(joined)) errors.push('clues ' + (i + 1) + '-' + (j + 1) + ' literally spell the answer word ' + joined);
      // ...or most of one word of a multi-word name (SKY + WALK spells 7 of
      // SKYWALKER's 9 letters). Single-word answers split this way normally
      // (KEN + TUCK + KEY), so they're left alone.
      else if (j > i && joined.length >= 6 && answerWords.length > 1) answerWords.forEach(w => {
        if (w !== joined && w.startsWith(joined) && joined.length / w.length >= 0.75) errors.push('clues ' + (i + 1) + '-' + (j + 1) + ' literally spell most of the answer word ' + w + ' (' + joined + ')');
      });
    }
  }
  // HINTS: "Give me a hint" is an oblique nudge, never the answer; and the
  // retired "Reveal all sounds" hint must not come back.
  (p.hints || []).forEach(h => {
    if (h.ci === -2) errors.push('has a "Reveal all sounds" hint (retired; remove it)');
    if (h.ci === -1) {
      // Two levels on one button: a cryptic first hint, then a clearer one.
      if (!h.text) errors.push('"Give me a hint" has no first (cryptic) hint text');
      if (!h.text2) errors.push('"Give me a hint" has no second (clearer) hint, text2');
      [['first', h.text], ['second', h.text2]].forEach(([which, t]) => {
        if (!t) return;
        const hw = words(t).map(w => norm(w));
        answerWords.filter(w => w.length > 2 && !STOPWORDS.includes(w) && hw.includes(w)).forEach(w => errors.push('the ' + which + ' hint names the answer word ' + w + ': "' + t + '"'));
      });
    }
    // GIF hints: a local, small .gif/.webp with alt text, on the
    // "Give me a hint" button only (gif = first tap, gif2 = second tap).
    [['gif', 'gifAlt'], ['gif2', 'gif2Alt']].forEach(([k, altK]) => {
      if (!h[k]) return;
      if (h.ci !== -1) { errors.push(k + ' is only allowed on the "Give me a hint" hint'); return; }
      if (k === 'gif2' && !h.text2) errors.push('gif2 needs a second hint (text2) to show with');
      if (!/^images\/[\w.-]+\.(gif|webp)$/i.test(h[k])) { errors.push(k + ' must be a .gif or .webp in images/ (got "' + h[k] + '")'); return; }
      const f = path.join(ROOT, h[k]);
      if (!fs.existsSync(f)) errors.push(k + ' file is missing: ' + h[k]);
      else {
        const kb = fs.statSync(f).size / 1024;
        if (kb > 1500) errors.push(k + ' is ' + Math.round(kb) + ' KB; keep GIF hints under 1500 KB so they load fast on phones');
        else if (kb > 700) warnings.push(k + ' is ' + Math.round(kb) + ' KB; under 700 KB loads faster');
      }
      if (!h[altK] || String(h[altK]).trim().length < 5) errors.push(k + ' needs alt text (' + altK + ') describing what it shows');
    });
  });
  // ANSWER (18)
  if (!p.category || VAGUE_CATEGORIES.includes(String(p.category).toLowerCase())) errors.push('category "' + p.category + '" is too vague');
  // TILES (7)
  const min = { easy: 3, medium: 3, hard: 4 }[p.difficulty];
  if (!min) errors.push('unknown difficulty "' + p.difficulty + '"');
  else if (p.clues.length < min) errors.push('too few clues for ' + p.difficulty + ' (' + p.clues.length + ')');
  return { errors, warnings };
}

function main() {
  const showAll = process.argv.includes('--all');
  const all = loadAll();
  let nErr = 0, nWarn = 0, bad = 0;
  const report = (where, answer, errors, warnings) => {
    if (!errors.length && !(showAll && warnings.length)) return;
    if (errors.length) bad++;
    console.log(where + '  ' + answer);
    errors.forEach(e => console.log('   ERROR  ' + e));
    if (showAll) warnings.forEach(w => console.log('   warn   ' + w));
  };
  all.forEach(entry => {
    let { errors, warnings } = check(entry, all);
    // Owner-written content is only flagged, but a missing picture file is
    // an app bug players would see, so it stays an error.
    if (entry.author) { const tech = errors.filter(e => /file is missing|needs alt text|group needs|no-sign picture/.test(e)); warnings = errors.filter(e => !tech.includes(e)).map(e => 'owner-written, ask before changing: ' + e).concat(warnings); errors = tech; }
    nErr += errors.length; nWarn += warnings.length;
    report(entry.where, entry.p.answer, errors, warnings);
  });

  // SET (22, 23)
  const seen = new Map();
  all.forEach(({ where, p }) => {
    const k = p.answer.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(k)) { nErr++; console.log(where + '  ' + p.answer + '\n   ERROR  duplicate answer (also ' + seen.get(k) + ')'); }
    seen.set(k, where);
  });
  const archive = JSON.parse(fs.readFileSync(path.join(ROOT, 'puzzles-archive.json'), 'utf8'));
  const akey = a => String(a).toLowerCase().replace(/[^a-z0-9]/g, '');
  const served = new Map();
  try { JSON.parse(fs.readFileSync(path.join(__dirname, 'served_answers.json'), 'utf8')).forEach(s => served.set(akey(s.answer), s.firstServed)); } catch (e) { /* no history yet */ }
  let todayIdx = null;
  if (archive.anchor && archive.anchor.date) {
    const dn = s => { const p = String(s).split('-').map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); };
    const today = process.env.PHONETICLE_DATE || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    todayIdx = archive.anchor.index + (dn(today) - dn(archive.anchor.date));
    archive.days.forEach((d, i) => { if (i <= todayIdx) ['easy', 'medium', 'hard'].forEach(k => { if (!served.has(akey(d[k].answer))) served.set(akey(d[k].answer), 'archive day ' + i); }); });
  }
  archive.days.forEach((d, i) => {
    ['easy', 'medium', 'hard'].forEach(k => {
      if (!d[k]) { nErr++; console.log('Daily D' + i + '\n   ERROR  missing ' + k + ' puzzle'); }
      else if (d[k].difficulty !== k) { nErr++; console.log('Daily D' + i + k[0] + '\n   ERROR  difficulty label "' + d[k].difficulty + '" in the ' + k + ' slot'); }
    });
    // SET (6, no repeats): a queued (not yet served) day must not reuse an
    // answer players already got. Served = tools/served_answers.json (written
    // by the daily job) plus every archive day up to today's anchor index.
    if (todayIdx !== null && i > todayIdx) {
      ['easy', 'medium', 'hard'].forEach(k => {
        const hit = served.get(akey(d[k].answer));
        if (hit) { nErr++; console.log('Daily D' + i + k[0] + '  ' + d[k].answer + '\n   ERROR  already served on ' + hit + '; players have seen this answer'); }
      });
    }
    // same clue on nearby days feels repetitive
    for (let j = Math.max(0, i - 2); j < i; j++) {
      const prev = new Set(['easy', 'medium', 'hard'].flatMap(k => archive.days[j][k].clues.filter(c => REUSE_TYPES.includes(c.type) && !REUSE_OK.includes(c.content)).map(c => c.type + '|' + c.content)));
      ['easy', 'medium', 'hard'].forEach(k => archive.days[i][k].clues.forEach(c => {
        if (prev.has(c.type + '|' + c.content)) { nWarn++; if (showAll) console.log('Daily D' + i + k[0] + '\n   warn   clue "' + c.content + '" also used on day D' + j); }
      }));
    }
  });

  console.log('\nPuzzles checked: ' + all.length + ' | puzzles with errors: ' + bad + ' | errors: ' + nErr + ' | warnings: ' + nWarn);
  process.exitCode = nErr ? 1 : 0;
}

if (require.main === module) main();
module.exports = { check };
