// Cloudflare Pages Function: key-free, aggregate-only visit counts.
//
//   GET /api/public-stats            last 30 Eastern days
//   GET /api/public-stats?days=7     1 to 90 days
//
// Owner's request (Dec 22, 2026), after being told the URL is findable
// because the repo is public: a quick way to read visitor numbers without
// the STATS_KEY. It reads the same "stats:<date>" KV values that
// /api/stats writes and returns only daily totals: visits, unique players
// (browsers seen that day), new players, puzzles started and solved.
// Never player IDs, IPs, puzzle answers or anything per person. The game
// never links here, and /api/stats (the full report) still needs the key.

const MODES = ["classic", "daily", "author"];

function easternDate(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
}
function n(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
function byMode(o) { const r = {}; MODES.forEach(function (m) { r[m] = n(o && o[m]); }); return r; }
function sum(o) { return MODES.reduce(function (a, m) { return a + o[m]; }, 0); }

export async function onRequestGet(ctx) {
  const headers = { "content-type": "application/json", "cache-control": "public, max-age=60", "x-robots-tag": "noindex" };
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return new Response(JSON.stringify({ error: "stats storage not available" }), { status: 503, headers: headers });
  const url = new URL(ctx.request.url);
  const span = Math.min(90, Math.max(1, parseInt(url.searchParams.get("days") || "30", 10) || 30));

  const now = Date.now();
  const days = [];
  const seen = new Set(); // distinct browsers across the period (only counted, never returned)
  for (let i = 0; i < span; i++) {
    const date = easternDate(new Date(now - i * 86400000));
    let d = null;
    try { d = JSON.parse((await kv.get("stats:" + date)) || "null"); } catch (e) { d = null; }
    if (!d) continue;
    Object.keys(d.players || {}).forEach(function (id) { seen.add(id); });
    const started = byMode(d.start), solved = byMode(d.solve);
    days.push({
      date: date,
      visits: n(d.visits),
      uniquePlayers: n(d.visitors),
      newPlayers: n(d.newPlayers),
      puzzlesStarted: sum(started),
      puzzlesSolved: sum(solved),
      solvedByMode: solved
    });
  }
  days.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  const total = function (k) { return days.reduce(function (a, d) { return a + d[k]; }, 0); };
  const today = easternDate();
  const body = {
    source: "Phoneticle play stats (anonymous, counted per Eastern day by /api/stats)",
    timezone: "America/New_York",
    from: days.length ? days[0].date : null,
    to: days.length ? days[days.length - 1].date : null,
    today: days.find(function (d) { return d.date === today; }) || { date: today, visits: 0, uniquePlayers: 0, newPlayers: 0, puzzlesStarted: 0, puzzlesSolved: 0, solvedByMode: byMode(null) },
    totals: {
      visits: total("visits"),
      distinctPlayers: seen.size,
      newPlayers: total("newPlayers"),
      puzzlesStarted: total("puzzlesStarted"),
      puzzlesSolved: total("puzzlesSolved")
    },
    days: days
  };
  return new Response(JSON.stringify(body, null, 2), { headers: headers });
}
