#!/usr/bin/env node
"use strict";

/**
 * Daily rotation, by date. The archive's "anchor" says which archive day was
 * served on which date (Eastern time); every later date maps to the next
 * day: index = anchor.index + (date - anchor.date). The app does the same
 * math itself, so a new set appears at midnight Eastern no matter when this
 * job runs. This job keeps puzzles.json in step as a fallback, records
 * served answers in tools/served_answers.json (so queued days can be checked
 * for repeats), advances nextIndex, and warns when the archive runs low.
 *
 * If the archive has run out for today's date, it falls back to cycling
 * through old days ("repeating": true). After a refill, re-anchor so the new
 * days start tomorrow: anchor = { date: <tomorrow>, index: <first new day> }.
 */

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const ARCHIVE_PATH = path.join(ROOT, "puzzles-archive.json");
const OUTPUT_PATH = path.join(ROOT, "puzzles.json");
const SERVED_PATH = path.join(ROOT, "tools", "served_answers.json");
const LOW_DAYS = 7;

function easternDate(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function dayNum(dateStr) {
  const p = String(dateStr).split("-").map(Number);
  return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
}

const archive = JSON.parse(fs.readFileSync(ARCHIVE_PATH, "utf8"));
if (!Array.isArray(archive.days) || archive.days.length === 0) {
  console.error("puzzles-archive.json has no days — nothing to activate.");
  process.exitCode = 1;
  return;
}
const len = archive.days.length;
const dateStr = process.env.PHONETICLE_DATE || easternDate(new Date());

let idx;
if (archive.anchor && archive.anchor.date && Number.isInteger(archive.anchor.index)) {
  idx = archive.anchor.index + (dayNum(dateStr) - dayNum(archive.anchor.date));
}
if (Number.isInteger(idx) && idx >= 0 && idx < len) {
  archive.repeating = false;
  archive.nextIndex = idx + 1;
} else {
  // No fresh day for this date: repeat old days rather than show nothing.
  idx = (((archive.nextIndex || 0) % len) + len) % len;
  archive.repeating = true;
  archive.nextIndex = (idx + 1) % len;
}
const day = archive.days[idx];

fs.writeFileSync(OUTPUT_PATH, JSON.stringify({
  date: dateStr,
  generatedAt: new Date().toISOString(),
  archiveIndex: idx,
  easy: day.easy,
  medium: day.medium,
  hard: day.hard
}, null, 2) + "\n", "utf8");
fs.writeFileSync(ARCHIVE_PATH, JSON.stringify(archive, null, 2) + "\n", "utf8");

// Record what players got, so future puzzles never reuse a served answer.
let served = [];
try { served = JSON.parse(fs.readFileSync(SERVED_PATH, "utf8")); } catch (e) { served = []; }
const key = a => String(a).toLowerCase().replace(/[^a-z0-9]/g, "");
const known = new Set(served.map(s => key(s.answer)));
["easy", "medium", "hard"].forEach(k => {
  if (!known.has(key(day[k].answer))) served.push({ answer: day[k].answer, firstServed: dateStr });
});
fs.writeFileSync(SERVED_PATH, JSON.stringify(served, null, 1) + "\n", "utf8");

console.log("Activated archive day " + idx + " for " + dateStr + ": " +
  day.easy.answer + " / " + day.medium.answer + " / " + day.hard.answer);

// Low-archive warning: fewer than LOW_DAYS fresh days left, or already
// repeating. In GitHub Actions this becomes a warning annotation, a line in
// the run summary, and a "low=true" output the workflow turns into an issue.
const freshLeft = archive.repeating ? 0 : len - (idx + 1);
console.log("Fresh days left after today: " + freshLeft);
if (freshLeft < LOW_DAYS) {
  const msg = archive.repeating
    ? "Daily archive has run out: players are getting repeat puzzles. Add fresh days to puzzles-archive.json, then set \"anchor\" to { \"date\": <tomorrow>, \"index\": <first new day> } and \"repeating\": false."
    : "Daily archive is low: only " + freshLeft + " fresh day(s) left before repeats start. Add more days to puzzles-archive.json.";
  console.log("::warning title=Daily archive low::" + msg);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### ⚠️ " + msg + "\n");
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, "low=true\n");
    fs.appendFileSync(process.env.GITHUB_OUTPUT, "message=" + msg.replace(/\n/g, " ") + "\n");
  }
}
