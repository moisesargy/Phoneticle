// Cloudflare Pages Function: solve times for the Author's Daily Puzzle.
//
//   GET  /api/author-times?key=<puzzle key>   -> { enough, n, sum, hist }
//   POST /api/author-times  { key, ms }        -> { enough, n, sum, hist, counted }
//
// Until a puzzle has RANK_MIN timed solves the reply is only
// { enough: false } (plus counted on POST): the player count is never
// exposed while it's small, and the app shows a solo speed rating instead.
//
// <puzzle key> is the answer lowercased with everything but a-z0-9 removed
// (authorKeyFor() in index.html). hist maps whole seconds -> number of
// players. Only hint-free solves are sent by the app.
//
// Needs a KV namespace bound to this Pages project as AUTHOR_TIMES
// (Cloudflare dashboard: Workers & Pages > phoneticle > Settings >
// Bindings > KV namespace). Without it the API answers 503 and the app
// simply hides the comparison.

const KEY_RE = /^[a-z0-9]{1,80}$/;
const MAX_SECONDS = 3 * 60 * 60;   // ignore anything over 3 hours
const DEDUPE_TTL = 3 * 24 * 60 * 60; // one counted solve per visitor per puzzle
const RANK_MIN = 25;                 // solves needed before the comparison shows

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" }
  });
}

function emptyStats() { return { n: 0, sum: 0, hist: {} }; }

function publicStats(stats, extra) {
  const out = stats.n >= RANK_MIN
    ? { enough: true, n: stats.n, sum: stats.sum, hist: stats.hist }
    : { enough: false };
  return Object.assign(out, extra || {});
}

async function readStats(kv, key) {
  const raw = await kv.get("times:" + key);
  if (!raw) return emptyStats();
  try { return JSON.parse(raw); } catch (e) { return emptyStats(); }
}

// Only accept keys of puzzles that exist in the published archive.
async function isRealPuzzle(env, request, key) {
  try {
    const url = new URL("/author-puzzles-archive.json", request.url);
    const res = env.ASSETS ? await env.ASSETS.fetch(url) : await fetch(url);
    if (!res.ok) return false;
    const data = await res.json();
    const days = Array.isArray(data) ? data : (data.days || []);
    return days.some(function (p) {
      return String(p.answer || "").toLowerCase().replace(/[^a-z0-9]/g, "") === key;
    });
  } catch (e) {
    return false;
  }
}

async function visitorId(request, key) {
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (!ip) return null;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key + "|" + ip));
  return Array.from(new Uint8Array(buf)).slice(0, 16).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}

export async function onRequestGet(ctx) {
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return json({ error: "not configured" }, 503);
  const key = new URL(ctx.request.url).searchParams.get("key") || "";
  if (!KEY_RE.test(key)) return json({ error: "bad key" }, 400);
  return json(publicStats(await readStats(kv, key)));
}

export async function onRequestPost(ctx) {
  const kv = ctx.env.AUTHOR_TIMES;
  if (!kv) return json({ error: "not configured" }, 503);
  let body;
  try { body = await ctx.request.json(); } catch (e) { return json({ error: "bad body" }, 400); }
  const key = String((body && body.key) || "");
  const ms = Number(body && body.ms);
  if (!KEY_RE.test(key)) return json({ error: "bad key" }, 400);
  if (!isFinite(ms) || ms < 1000 || ms > MAX_SECONDS * 1000) return json({ error: "bad time" }, 400);
  if (!(await isRealPuzzle(ctx.env, ctx.request, key))) return json({ error: "unknown puzzle" }, 404);

  const stats = await readStats(kv, key);
  const vid = await visitorId(ctx.request, key);
  const seenKey = vid ? "seen:" + key + ":" + vid : null;
  if (seenKey && (await kv.get(seenKey))) return json(publicStats(stats, { counted: false }));

  const s = Math.max(1, Math.floor(ms / 1000));
  stats.n += 1;
  stats.sum += s;
  stats.hist[s] = (stats.hist[s] || 0) + 1;
  await kv.put("times:" + key, JSON.stringify(stats));
  if (seenKey) await kv.put(seenKey, "1", { expirationTtl: DEDUPE_TTL });
  return json(publicStats(stats, { counted: true }));
}
