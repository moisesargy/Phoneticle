// Loads every puzzle in the game (Classic, Daily archive, Author's Puzzle)
// as [{ where, p, author }] for the audit/validator scripts.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadAll() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  function buildLevelHints(n, label, text, text2, extra) { const h = text2 ? { label, ci: -1, text, text2 } : { label, ci: -1, text }; return [extra ? Object.assign(h, extra) : h]; }
  const levels = eval(html.match(/const CLASSIC_LEVELS = (\[[\s\S]*?\n  \]);/)[1]);
  const archive = JSON.parse(fs.readFileSync(path.join(ROOT, 'puzzles-archive.json'), 'utf8'));
  const author = JSON.parse(fs.readFileSync(path.join(ROOT, 'author-puzzles-archive.json'), 'utf8'));
  const all = [];
  levels.forEach(l => all.push({ where: 'Classic L' + l.level, p: l }));
  archive.days.forEach((d, i) => ['easy', 'medium', 'hard'].forEach(k => all.push({ where: 'Daily D' + i + k[0], p: d[k] })));
  author.days.forEach((p, i) => all.push({ where: 'Author #' + i, p, author: true }));
  return all;
}

module.exports = { loadAll, ROOT };
