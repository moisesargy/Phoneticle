// Cloudflare Pages Function: private play stats for the owner.
//
//   POST /api/stats   { visitor: bool, start: {mode: n}, solve: {...}, reveal: {...} }
//        Sent by the app (navigator.sendBeacon) when a visit ends or the
//        tab is hidden: one small batch per flush, so about one KV write
//        per visit. visitor = first visit today in this browser.
//   GET  /api/stats?key=<STATS_KEY>            -> HTML table, last 60 days
//   GET  /api/stats?key=<STATS_KEY>&format=json
//
// Counts live in the AUTHOR_TIMES KV namespace under "stats:<date>" keys
// (date = Eastern, like the Daily). Nothing personal is stored. The view
// needs a secret STATS_KEY set in Cloudflare (Pages project > Settings >
// Variables and Secrets); without it the view answers 503. Players never
// see these numbers.

const MODES = ["classic", "daily", "author"];
const KINDS = ["start", "solve", "reveal"];

function easternDate(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
}
function blank() {
  const o = { visits: 0, visitors: 0 };
  KINDS.forEach(function (k) { o[k] = { classic: 0, daily: 0, author: 0 }; });
  return o;
}
function clampCount(v) { v = Math.floor(Number(v) || 0); return v < 0 ? 0 : v > 200 ? 200 : v; }

export async function onRequestPost(ctx) {
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return new Response(null, { status: 204 });
  let body;
  try { body = JSON.parse(await ctx.request.text()); } catch (e) { return new Response(null, { status: 400 }); }
  if (!body || typeof body !== "object") return new Response(null, { status: 400 });
  const key = "stats:" + easternDate();
  let day;
  try { day = Object.assign(blank(), JSON.parse((await kv.get(key)) || "{}")); } catch (e) { day = blank(); }
  if (body.visit) day.visits += 1;
  if (body.visitor) day.visitors += 1;
  KINDS.forEach(function (k) {
    const src = body[k] || {};
    MODES.forEach(function (m) { day[k][m] = (day[k][m] || 0) + clampCount(src[m]); });
  });
  await kv.put(key, JSON.stringify(day));
  return new Response(null, { status: 204 });
}

export async function onRequestGet(ctx) {
  const secret = ctx.env.STATS_KEY;
  if (!secret) return new Response("Stats view not set up: add a STATS_KEY secret in Cloudflare, then redeploy.", { status: 503 });
  const url = new URL(ctx.request.url);
  if (url.searchParams.get("key") !== secret) return new Response("Forbidden", { status: 403 });
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return new Response("KV binding AUTHOR_TIMES missing.", { status: 503 });

  const days = [];
  const now = Date.now();
  for (let i = 0; i < 60; i++) {
    const date = easternDate(new Date(now - i * 86400000));
    let d = null;
    try { d = JSON.parse((await kv.get("stats:" + date)) || "null"); } catch (e) { d = null; }
    if (d) days.push(Object.assign({ date: date }, blank(), d));
  }
  if (url.searchParams.get("format") === "json") {
    return new Response(JSON.stringify(days, null, 2), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  const sum = function (o) { return MODES.reduce(function (a, m) { return a + (o[m] || 0); }, 0); };
  const tot = blank();
  days.forEach(function (d) {
    tot.visits += d.visits; tot.visitors += d.visitors;
    KINDS.forEach(function (k) { MODES.forEach(function (m) { tot[k][m] += d[k][m] || 0; }); });
  });
  const row = function (label, d, strong) {
    const c = function (v) { return "<td>" + v + "</td>"; };
    return "<tr" + (strong ? ' class="tot"' : "") + "><td>" + label + "</td>" + c(d.visitors) + c(d.visits) +
      c(sum(d.start)) + c(sum(d.solve)) + c(d.solve.daily) + c(d.solve.classic) + c(d.solve.author) + c(sum(d.reveal)) + "</tr>";
  };
  const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
    "<title>Phoneticle stats</title><style>body{font:14px system-ui,sans-serif;background:#0f0f14;color:#eee;margin:16px}" +
    "table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:6px 8px;border-bottom:1px solid #2a2a34;text-align:right}" +
    "th:first-child,td:first-child{text-align:left}th{color:#a3a3ad;font-weight:600;font-size:12px}.tot td{font-weight:700;color:#c8f135}" +
    ".wrap{overflow-x:auto}p{color:#a3a3ad}</style><h1>Phoneticle stats</h1>" +
    "<p>Dates are Eastern. Visitors = different browsers that day; visits = browser sessions. Puzzles started / solved / revealed count every mode.</p>" +
    '<div class="wrap"><table><tr><th>Date</th><th>Visitors</th><th>Visits</th><th>Started</th><th>Solved</th><th>Daily solved</th><th>Classic solved</th><th>Author solved</th><th>Revealed</th></tr>' +
    row("Last " + days.length + " days", tot, true) + days.map(function (d) { return row(d.date, d); }).join("") +
    "</table></div>";
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
