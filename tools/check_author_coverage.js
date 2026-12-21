#!/usr/bin/env node
// Dry run: how many upcoming days have an Author's Puzzle queued?
// Reads author-puzzles-archive.json and reports, for an Eastern date
// (default: today in America/New_York), whether today has a puzzle, the
// last covered date and how many days in a row are covered from today.
// It only prints; it never edits files, opens issues or sends anything.
//
//   node tools/check_author_coverage.js                 report for today
//   node tools/check_author_coverage.js --today 2026-12-24 --min 3
//   node tools/check_author_coverage.js --strict        exit 1 when low
//   node tools/check_author_coverage.js --self-test     date-boundary tests
//
// "Low" = fewer than --min days (default 3) covered in a row from today.
// Go-live is 12:00 AM Eastern, the same rule the app uses (easternDateKey).
'use strict';
const fs = require('fs');
const path = require('path');

function easternDateKey(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date());
}
function addDays(key, n) {
  const t = new Date(key + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

// A usable go-live date: YYYY-MM-DD and a real calendar day. A missing or
// invalid date never counts as coverage (Home shows neutral wording for it).
function validDate(d) {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(d + 'T12:00:00Z');
  return !isNaN(t) && t.toISOString().slice(0, 10) === d;
}

// Pure: what the app would do on `today`, plus queue depth.
function coverage(days, today, min) {
  const dated = new Set(days.filter(p => validDate(p.date)).map(p => p.date));
  const live = days.filter(p => !p.date || p.date <= today);
  const latest = live[live.length - 1] || null;
  const hasToday = !!latest && validDate(latest.date) && latest.date === today;
  const badDates = days.filter(p => p.date !== undefined && !validDate(p.date)).map(p => p.answer + ' (' + JSON.stringify(p.date) + ')');
  let streak = 0;
  while (dated.has(addDays(today, streak))) streak++;
  const allDated = [...dated].sort();
  const lastDate = allDated[allDated.length - 1] || null;
  const gaps = [];
  for (let k = today; lastDate && k <= lastDate; k = addDays(k, 1)) if (!dated.has(k)) gaps.push(k);
  return {
    today, hasToday, latest: latest ? (latest.date || 'undated') + ' ' + latest.answer : null,
    lastCoveredDate: lastDate, daysCoveredFromToday: streak,
    firstUncovered: addDays(today, streak), gapsAhead: gaps, low: streak < min,
    latestUndated: !!latest && !latest.date, badDates,
  };
}

function selfTest() {
  const days = [
    { answer: 'Old', }, { answer: 'A', date: '2026-12-23' }, { answer: 'B', date: '2026-12-24' },
    { answer: 'C', date: '2026-12-27' },
  ];
  const at = iso => easternDateKey(new Date(iso));
  const cases = [
    // Rollover boundary: 11:59:59 PM Eastern is still the 24th, midnight is the 25th.
    ['EST 23:59:59 is still Dec 24', at('2026-12-25T04:59:59Z'), '2026-12-24'],
    ['EST midnight is Dec 25', at('2026-12-25T05:00:00Z'), '2026-12-25'],
    // Summer time: midnight Eastern is 04:00 UTC.
    ['EDT 23:59:59 is still Jul 4', at('2027-07-05T03:59:59Z'), '2027-07-04'],
    ['EDT midnight is Jul 5', at('2027-07-05T04:00:00Z'), '2027-07-05'],
  ];
  let fail = 0;
  for (const [name, got, want] of cases) { const ok = got === want; if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + ' -> ' + got); }
  const checks = [
    ['Dec 24 has today', coverage(days, '2026-12-24', 3), c => c.hasToday && c.daysCoveredFromToday === 1 && c.low],
    ['Dec 23 covers 2 days', coverage(days, '2026-12-23', 3), c => c.hasToday && c.daysCoveredFromToday === 2 && c.low],
    ['Dec 25 has no puzzle (latest is B)', coverage(days, '2026-12-25', 3), c => !c.hasToday && /B$/.test(c.latest) && c.gapsAhead.join() === '2026-12-25,2026-12-26'],
    ['Dec 27 is covered again', coverage(days, '2026-12-27', 1), c => c.hasToday && !c.low],
    // Missing or invalid dates never count as coverage.
    ['undated-only queue is not covered', coverage([{ answer: 'Old' }], '2026-12-25', 1), c => !c.hasToday && c.daysCoveredFromToday === 0 && c.low && c.latestUndated],
    ['undated entry after a dated one is not today', coverage(days.concat([{ answer: 'U' }]), '2026-12-24', 1), c => !c.hasToday && c.latestUndated && c.daysCoveredFromToday === 1],
    ['invalid date "2026-12-32" is not coverage', coverage([{ answer: 'X', date: '2026-12-32' }], '2026-12-25', 1), c => !c.hasToday && c.daysCoveredFromToday === 0 && c.badDates.length === 1],
    ['invalid date "12/25/2026" is not coverage', coverage([{ answer: 'Y', date: '12/25/2026' }], '2026-12-25', 1), c => !c.hasToday && c.daysCoveredFromToday === 0 && c.badDates.length === 1],
    ['non-string date is not coverage', coverage([{ answer: 'Z', date: 20261225 }], '2026-12-25', 1), c => !c.hasToday && c.badDates.length === 1],
  ];
  for (const [name, c, pred] of checks) { const ok = pred(c); if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' ' + JSON.stringify(c))); }
  console.log(fail ? fail + ' self-test(s) failed' : 'all self-tests passed');
  return fail ? 1 : 0;
}

function main() {
  const args = process.argv.slice(2);
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  if (args.includes('--self-test')) process.exit(selfTest());
  const today = opt('--today') || easternDateKey();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('--today must be YYYY-MM-DD'); process.exit(2); }
  const min = parseInt(opt('--min') || '3', 10);
  const file = path.join(__dirname, '..', 'author-puzzles-archive.json');
  const days = (JSON.parse(fs.readFileSync(file, 'utf8')).days) || [];
  const c = coverage(days, today, min);
  console.log("Author's Puzzle coverage (dry run, Eastern date " + c.today + ')');
  console.log('  today has a puzzle: ' + (c.hasToday ? 'yes' : 'NO (Home shows "coming soon")'));
  console.log('  newest live entry:  ' + c.latest);
  console.log('  last covered date:  ' + c.lastCoveredDate);
  console.log('  days covered in a row from today: ' + c.daysCoveredFromToday + ' (first uncovered: ' + c.firstUncovered + ')');
  if (c.gapsAhead.length) console.log('  gaps before the last covered date: ' + c.gapsAhead.join(', '));
  if (c.latestUndated) console.log('  newest live entry has no date: not counted as today (Home shows neutral wording)');
  if (c.badDates.length) console.log('  invalid dates (not counted): ' + c.badDates.join(', '));
  console.log(c.low ? '  LOW: fewer than ' + min + ' days queued. Would warn (not sent: dry run).' : '  OK: at least ' + min + ' days queued.');
  process.exit(args.includes('--strict') && c.low ? 1 : 0);
}
if (require.main === module) main();
module.exports = { coverage, easternDateKey, addDays };
