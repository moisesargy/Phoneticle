// Cloudflare Pages Function: private play stats for the owner.
//
//   POST /api/stats   batch from the app (navigator.sendBeacon), about one
//        per visit: { pid, newPlayer, visit, visitor, activeMs,
//        start/solve/reveal: {mode: n}, puzzles: [{m, a, o, ms, t, h}] }
//        pid = random anonymous browser ID; o = start|solve|reveal|open;
//        ms = time spent since the last report; t = total time on the
//        puzzle; h = hints used.
//   GET  /api/stats?key=<STATS_KEY>               -> HTML report
//   GET  /api/stats?key=<STATS_KEY>&format=json   -> raw days
//   (or send the key as "Authorization: Bearer <STATS_KEY>" instead of ?key=)
//
// One KV value per Eastern day ("stats:<date>" in the AUTHOR_TIMES
// namespace) holds that day's totals, per-puzzle counts and per-browser
// activity, so each batch is one KV write (free tier: 1,000 writes/day).
// Anonymous only: no names, IPs or locations are stored. The report needs
// a STATS_KEY secret in Cloudflare (Pages project > Settings > Variables
// and Secrets). Players never see any of it.

const MODES = ["classic", "daily", "author"];
const KINDS = ["start", "solve", "reveal"];
const MAX_PLAYERS = 3000, MAX_TIMES = 300, MAX_EVENTS = 60;
const MAX_MS = 3 * 60 * 60 * 1000;

function easternDate(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
}
function blank() {
  const o = { visits: 0, visitors: 0, newPlayers: 0, activeMs: 0, timedVisits: 0, players: {}, puzzles: {} };
  KINDS.forEach(function (k) { o[k] = { classic: 0, daily: 0, author: 0 }; });
  return o;
}
function int(v, max) { v = Math.floor(Number(v) || 0); return v < 0 ? 0 : v > max ? max : v; }
function str(v, max) { return String(v == null ? "" : v).slice(0, max); }

export async function onRequestPost(ctx) {
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return new Response(null, { status: 204 });
  let b;
  try { b = JSON.parse(await ctx.request.text()); } catch (e) { return new Response(null, { status: 400 }); }
  if (!b || typeof b !== "object") return new Response(null, { status: 400 });
  const date = easternDate();
  const key = "stats:" + date;
  let day;
  try { day = Object.assign(blank(), JSON.parse((await kv.get(key)) || "{}")); } catch (e) { day = blank(); }
  KINDS.forEach(function (k) { day[k] = Object.assign({ classic: 0, daily: 0, author: 0 }, day[k]); });

  const activeMs = int(b.activeMs, MAX_MS);
  if (b.visit) day.visits += 1;
  if (b.visitor) day.visitors += 1;
  if (b.newPlayer) day.newPlayers += 1;
  if (activeMs) { day.activeMs += activeMs; if (b.visit) day.timedVisits += 1; }
  KINDS.forEach(function (k) {
    const src = b[k] || {};
    MODES.forEach(function (m) { day[k][m] += int(src[m], 200); });
  });

  const pid = /^[a-z0-9]{4,24}$/.test(String(b.pid || "")) ? b.pid : null;
  let pl = null;
  if (pid && (day.players[pid] || Object.keys(day.players).length < MAX_PLAYERS)) {
    pl = day.players[pid] = Object.assign({ visits: 0, activeMs: 0, isNew: false, played: {} }, day.players[pid]);
    if (b.visit) pl.visits += 1;
    if (b.newPlayer) pl.isNew = true;
    pl.activeMs += activeMs;
  }
  (Array.isArray(b.puzzles) ? b.puzzles.slice(0, MAX_EVENTS) : []).forEach(function (e) {
    const mode = MODES.indexOf(e.m) >= 0 ? e.m : null;
    const answer = str(e.a, 60);
    const o = ["start", "solve", "reveal", "open"].indexOf(e.o) >= 0 ? e.o : null;
    if (!mode || !answer || !o) return;
    const pk = mode + ":" + answer;
    const pz = day.puzzles[pk] = Object.assign({ mode: mode, answer: answer, starts: 0, solves: 0, reveals: 0, hints: 0, ms: 0, solveTimes: [] }, day.puzzles[pk]);
    const ms = int(e.ms, MAX_MS);
    pz.ms += ms;
    if (o === "start") pz.starts += 1;
    if (o === "solve") { pz.solves += 1; pz.hints += int(e.h, 50); if (pz.solveTimes.length < MAX_TIMES) pz.solveTimes.push(int(e.t, MAX_MS)); }
    if (o === "reveal") { pz.reveals += 1; pz.hints += int(e.h, 50); }
    if (pl) {
      const r = pl.played[pk] = Object.assign({ ms: 0, result: "started", hints: 0 }, pl.played[pk]);
      r.ms += ms;
      if (o === "solve") { r.result = "solved"; r.hints = int(e.h, 50); }
      if (o === "reveal") { r.result = "revealed"; r.hints = int(e.h, 50); }
    }
  });
  await kv.put(key, JSON.stringify(day));
  return new Response(null, { status: 204 });
}

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function fmt(ms) {
  if (!ms) return "0s";
  const s = Math.round(ms / 1000);
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? h + "h " + (m % 60) + "m" : m + "m " + (s % 60) + "s";
}
function median(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; }

export async function onRequestGet(ctx) {
  const secret = ctx.env.STATS_KEY;
  if (!secret) return new Response("Stats view not set up: add a STATS_KEY secret in Cloudflare, then redeploy.", { status: 503 });
  const url = new URL(ctx.request.url);
  // The key can come as ?key=... (owner in a browser) or as an
  // "Authorization: Bearer <key>" header (a saved credential, so Claude can
  // read the report without the key ever appearing in a chat or URL).
  const auth = ctx.request.headers.get("Authorization") || "";
  const given = url.searchParams.get("key") || (auth.match(/^Bearer\s+(.+)$/i) || [])[1] || "";
  if (given.trim() !== secret) return new Response("Forbidden", { status: 403 });
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return new Response("KV binding AUTHOR_TIMES missing.", { status: 503 });
  const span = Math.min(90, Math.max(1, parseInt(url.searchParams.get("days") || "30", 10) || 30));

  const days = [];
  const now = Date.now();
  for (let i = 0; i < span; i++) {
    const date = easternDate(new Date(now - i * 86400000));
    let d = null;
    try { d = JSON.parse((await kv.get("stats:" + date)) || "null"); } catch (e) { d = null; }
    if (d) { const full = Object.assign(blank(), d); KINDS.forEach(function (k) { full[k] = Object.assign({ classic: 0, daily: 0, author: 0 }, d[k]); }); full.date = date; days.push(full); }
  }
  if (url.searchParams.get("format") === "json") {
    return new Response(JSON.stringify(days, null, 2), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  const sumModes = function (o) { return MODES.reduce(function (a, m) { return a + (o[m] || 0); }, 0); };
  // Per puzzle (whole span) and per browser (whole span).
  const pz = {}, pl = {};
  days.forEach(function (d) {
    Object.keys(d.puzzles || {}).forEach(function (k) {
      const s = d.puzzles[k];
      const t = pz[k] = pz[k] || { mode: s.mode, answer: s.answer, starts: 0, solves: 0, reveals: 0, hints: 0, ms: 0, solveTimes: [] };
      t.starts += s.starts; t.solves += s.solves; t.reveals += s.reveals; t.hints += s.hints; t.ms += s.ms;
      t.solveTimes = t.solveTimes.concat(s.solveTimes || []);
    });
    Object.keys(d.players || {}).forEach(function (id) {
      const s = d.players[id];
      const t = pl[id] = pl[id] || { id: id, days: 0, visits: 0, activeMs: 0, isNew: false, last: d.date, first: d.date, played: {} };
      t.days += 1; t.visits += s.visits; t.activeMs += s.activeMs; if (s.isNew) t.isNew = true;
      if (d.date > t.last) t.last = d.date;
      if (d.date < t.first) t.first = d.date;
      Object.keys(s.played || {}).forEach(function (k) {
        const r = s.played[k], q = t.played[k] = t.played[k] || { ms: 0, result: "started", hints: 0 };
        q.ms += r.ms;
        if (r.result !== "started") { q.result = r.result; q.hints = r.hints; }
      });
    });
  });

  const td = function (v) { return "<td>" + v + "</td>"; };
  const dayRows = days.map(function (d) {
    const returning = Math.max(0, d.visitors - d.newPlayers);
    return "<tr><td>" + d.date + "</td>" + td(d.visitors) + td(d.newPlayers) + td(returning) + td(d.visits) +
      td(fmt(d.timedVisits ? d.activeMs / d.timedVisits : 0)) + td(sumModes(d.start)) + td(sumModes(d.solve)) +
      td(d.solve.daily) + td(d.solve.classic) + td(d.solve.author) + td(sumModes(d.reveal)) + "</tr>";
  }).join("");

  const puzzleRows = Object.keys(pz).map(function (k) { return pz[k]; })
    .sort(function (a, b) { return b.starts - a.starts || b.solves - a.solves; })
    .map(function (t) {
      const done = t.solves + t.reveals;
      const left = Math.max(0, t.starts - done);
      return "<tr><td>" + esc(t.answer) + "</td><td>" + t.mode + "</td>" + td(t.starts) + td(t.solves) + td(t.reveals) + td(left) +
        td(t.starts ? Math.round(100 * t.solves / t.starts) + "%" : "-") + td(done ? (t.hints / done).toFixed(1) : "-") +
        td(t.solveTimes.length ? fmt(median(t.solveTimes)) : "-") + td(fmt(t.starts ? t.ms / t.starts : 0)) + "</tr>";
    }).join("");

  const players = Object.keys(pl).map(function (id) { return pl[id]; })
    .sort(function (a, b) { return (b.last > a.last ? 1 : b.last < a.last ? -1 : 0) || b.activeMs - a.activeMs; });
  const playerRows = players.slice(0, 300).map(function (t) {
    const keys = Object.keys(t.played);
    const solved = keys.filter(function (k) { return t.played[k].result === "solved"; }).length;
    const list = keys.slice(0, 40).map(function (k) {
      const r = t.played[k], ans = k.slice(k.indexOf(":") + 1), mode = k.slice(0, k.indexOf(":"));
      const mark = r.result === "solved" ? "&#10003;" : r.result === "revealed" ? "&#128065;" : "&hellip;";
      return mark + " " + esc(ans) + " <span class=dim>(" + mode + ", " + fmt(r.ms) + (r.hints ? ", " + r.hints + " hint" + (r.hints > 1 ? "s" : "") : "") + ")</span>";
    }).join("<br>");
    return "<tr><td><code>" + esc(t.id) + "</code>" + (t.isNew ? " <span class=new>new</span>" : "") + "</td>" + td(t.first) + td(t.last) + td(t.days) + td(t.visits) +
      td(fmt(t.activeMs)) + td(keys.length) + td(solved) + '<td class="list">' + (list || "-") + "</td></tr>";
  }).join("");

  const totVisitors = days.reduce(function (a, d) { return a + d.visitors; }, 0);
  const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
    "<title>Phoneticle stats</title><style>body{font:14px system-ui,sans-serif;background:#0f0f14;color:#eee;margin:16px}" +
    "h2{margin:28px 0 6px;font-size:17px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}" +
    "th,td{padding:6px 8px;border-bottom:1px solid #2a2a34;text-align:right;vertical-align:top;white-space:nowrap}" +
    "th:first-child,td:first-child{text-align:left}th{color:#a3a3ad;font-weight:600;font-size:12px}td.list{text-align:left;white-space:normal;min-width:260px}" +
    ".wrap{overflow-x:auto}p,.dim{color:#a3a3ad}.new{font-size:11px;color:#3ddc84}code{color:#c8f135}nav a{color:#c8f135;margin-right:12px}</style>" +
    "<h1>Phoneticle stats</h1><p>Last " + span + " days (Eastern dates). Anonymous: each player is a random browser ID, no names, IPs or locations. " +
    "Different browsers in the period: " + players.length + " &middot; daily visitors summed: " + totVisitors + ".</p>" +
    '<nav><a href="?key=' + encodeURIComponent(secret) + '&days=7">7 days</a><a href="?key=' + encodeURIComponent(secret) + '&days=30">30 days</a><a href="?key=' + encodeURIComponent(secret) + '&days=90">90 days</a></nav>' +
    "<h2>By day</h2><p>New = first ever visit in that browser; returning = the rest. Avg visit = time the tab was open and visible.</p>" +
    '<div class="wrap"><table><tr><th>Date</th><th>Visitors</th><th>New</th><th>Returning</th><th>Visits</th><th>Avg visit</th><th>Started</th><th>Solved</th><th>Daily</th><th>Classic</th><th>Author</th><th>Revealed</th></tr>' + dayRows + "</table></div>" +
    "<h2>By puzzle</h2><p>Left = started but not solved or revealed (yet). Median solve = time to solve. Avg time = time spent per start.</p>" +
    '<div class="wrap"><table><tr><th>Puzzle</th><th>Mode</th><th>Started</th><th>Solved</th><th>Revealed</th><th>Left</th><th>Solve rate</th><th>Avg hints</th><th>Median solve</th><th>Avg time</th></tr>' + puzzleRows + "</table></div>" +
    "<h2>By player (anonymous)</h2><p>&#10003; solved &middot; &#128065; revealed &middot; &hellip; started, not finished. Newest activity first, up to 300 players.</p>" +
    '<div class="wrap"><table><tr><th>Browser ID</th><th>First seen</th><th>Last seen</th><th>Days</th><th>Visits</th><th>Time on site</th><th>Puzzles</th><th>Solved</th><th>What they played</th></tr>' + playerRows + "</table></div>";
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
