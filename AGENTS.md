# Phoneticle — AI handoff

Start here. This file explains what the game is, how it runs, and how the
owner wants it maintained. It is the entry point for any AI (or person)
working on the repo. **Read `PUZZLE_STYLE_GUIDE.md` in full before
touching any puzzle content.**

Live site: https://phoneticle.pages.dev · Repo: moisesargy/Phoneticle ·
Cloudflare Pages deploys automatically from `main`.

## What the game is

Phoneticle is a phonetic rebus game ("say it out loud"). Each puzzle shows
a row of clues. Every clue stands for a *sound*; say the sounds in order
and they form the answer. Example: 🚗 (CAR) + D (DEE) + 🐝 (BEE) =
"Cardi B". Players type the answer and may spend hints (reveal one clue's
sound, or "Give me a hint": a cryptic hint, then a clearer second hint on
the same button; see the style guide). Skipping is allowed with no
penalty.

## Modes

On-screen names (Dec 2026, owner's choice): the home screen leads with the
**Author's Daily Puzzle**, then **Classic Mode** and **Daily Warm-Ups**. Only
the Author's puzzle has "Daily Puzzle" in its name. Never describe the
warm-ups as AI- or machine-generated.

| Mode | Source of puzzles | Notes |
|---|---|---|
| Classic | `CLASSIC_LEVELS` array inline in `index.html` (75 levels) | The Classic card opens a packs screen with all 5 packs, tiers in order: Bronze, Silver, Gold, Platinum, Diamond (`PACK_TIERS`, badge drawn by `packBadgeSvg()`). All are shown; Bronze is open, and each tier unlocks when the whole tier before it is finished (a tier the player already has solves in stays open). Levels are dealt into the packs by `buildClassicPacks()`: easy round-robin first, then medium, then hard, so every pack is about equally hard; inside a pack levels run easy to hard. Never theme a pack (it would give answers away). Finishing a pack earns 1 star (5 in all). Progress is stored by *answer text*, not level number. |
| Daily Warm-Ups ("Daily" in code and files) | `puzzles-archive.json` by date, `puzzles.json` as fallback | 3 puzzles a day: easy, medium, hard. Must be solved in that order. Resets at midnight. |
| Author's Daily Puzzle ("author" in code and files; the big top block on the home screen) | `author-puzzles-archive.json` (`{ days: [...] }`, oldest first) | Hand-crafted by the owner. No rotation: the **last** entry is the current puzzle, earlier ones appear under "Past puzzles". Opens straight into the latest puzzle. No text hint, category reveal only. |

The app is a single-file vanilla JS SPA (`index.html`): a `state` object, a
`render()` function, delegated click handlers using `data-action`. No
build step. Progress lives in `localStorage`. The puzzle timer pauses on leaving to a menu or backgrounding/closing the app and resumes on return that Eastern day (`phoneticle_timers`). Answers match after
lowercasing and stripping everything except a-z and 0-9; near-misses get a
"close" nudge.

## Data and daily rotation

- `puzzles-archive.json` = `{ anchor, nextIndex, repeating, days: [{easy, medium, hard}, ...] }`.
- **The app picks the Daily by date.** `anchor` = `{ date, index }` says
  which archive day was served on which date; any date maps to
  `anchor.index + (date - anchor.date)`, using the **Eastern** date. So the
  set changes at midnight Eastern for everyone, however late GitHub runs
  the job. If the archive doesn't cover today (or can't be loaded), the app
  falls back to `puzzles.json`. Daily progress, streaks and stats use the
  Eastern date too. **Everything daily turns over at 12:00 AM Eastern
  (America/New_York, EST/EDT)**: Warm-Ups, Author's Puzzle `date` go-live
  (was the player's local date until Dec 17, 2026), streaks, the "Come back
  at 12 AM Eastern" text (was computed from 05:00 UTC, so it said 1 AM in
  summer), and an open tab refreshes its content after midnight Eastern
  (`checkDayRollover`).
- **Backup job:** a GitHub Actions cron (`.github/workflows/daily-puzzles.yml`,
  05:00 UTC, but GitHub often starts it hours late) runs
  `activate-daily-puzzle.js`. It does the same date math, writes
  `puzzles.json` (the fallback), sets `nextIndex` to tomorrow's day, appends
  the day's answers to `tools/served_answers.json`, and commits.
  (Author's Puzzle is not part of this; to publish one, append it to
  `author-puzzles-archive.json`, optionally with a `"date": "YYYY-MM-DD"`
  go-live day.)
- **No repeats:** `tools/served_answers.json` lists every Daily answer
  players have had (back to July 2026, rebuilt from git history).
  `check_puzzles.js` errors if a queued day reuses one. The plain duplicate
  check only sees current content, which is how Beehive, Doghouse, Rainbow,
  Kathmandu and Harry Potter slipped back in.
- If the archive runs out for today's date, the job cycles through old days
  and sets `"repeating": true`. The owner does **not** want repeats, so the
  archive must always stay ahead.
- **Low-archive warning:** when fewer than 7 fresh days remain, or the
  archive is repeating, the daily job adds a warning to the run and opens
  (or comments on) a GitHub issue titled "Daily puzzle archive running low".
- **Refilling:** append new days at the end. While days are still queued,
  nothing else changes (the date math reaches them in order). Only if the
  archive had run out (`"repeating": true`), re-anchor so the first new day
  is served tomorrow: `"anchor": { "date": "<tomorrow, Eastern>", "index":
  <first new day> }`, `"repeating": false`.
- A weekly Saturday routine ("Phoneticle Weekly Daily-Archive Top-Up")
  adds 10 days (30 puzzles) using the process below and both checkers. Its
  current instructions are in `tools/weekly_topup_prompt.md`.

## Puzzle format

Each puzzle: `{ answer, category, difficulty, clues: [...], hints: [...] }`.
Each clue has a `type` and a `sound`; the sounds read in order must
reconstruct the answer when spoken aloud.

| Clue type | Looks like | Rules |
|---|---|---|
| `emoji` | 🐝 → BEE | Preferred whenever a natural emoji exists. |
| `text` | a short definition, e.g. "Spill a secret" → TELL | Max 8 words. At most one per puzzle where feasible. |
| `big` | one large letter | A single character only, at most one per puzzle. |
| `struck` | a crossed-out word whose opposite is the sound, e.g. ~OUT~ → IN | Must be a clean antonym pair. |
| `acronym` | letters with one highlighted | Highlight says which letter to read as a word. |
| `math` | a sum | Rare. |
| `image` | `{ content: "images/x.svg", alt, sound }` | Picture clue. See the style guide. First one is Classic level 53. |
| `group` | `( pic − pic )`: `{ type: "group", op: "−", parts: [{type:"image",content,alt}, ...], sound }` | One sound from a little equation (Mark Zuckerberg: marble − bull = MAR). Brackets stretch to the height of what they hold (tall around pictures, text-height around words); the operator matches the plus signs (owner, Dec 17 2026). |

Optional fields (Dec 2026): an `image` clue may have a `"caption"` (a short
line shown under the picture, e.g. Ed Sheeran "What's his first name?"), and
any puzzle may have a `"funFact"` shown on its Solved screen (Isaac Newton,
Dec 25: born on Christmas Day). A puzzle may also list `"alternates"` (other accepted
spellings) and set `"fuzzy": N` to accept typos within N letters of the main
answer (6+ letters only; Tyrannosaurus Rex, Dec 29, uses 2). Number
words and digits always count the same ("Fantastic 4").

Difficulty: easy = 3 clues, medium = 3 (4 preferred), hard = 4+. Every puzzle
needs 2+ clue types, no duplicate clues, and no answer reused anywhere
across Classic, Daily and Author. `hints` is built by
`buildLevelHints(n, "Give me a hint", "<cryptic hint>", "<clearer second hint>")` in
Classic; Daily/Author store the expanded array (see any entry in
`puzzles-archive.json`).

## Non-negotiable owner rules

1. **Every clue must make sense to an ordinary player.** If a clue needs
   explaining, replace it. A fragment that doesn't read naturally is a bug.
2. **Banned clue content:** "rhymes with…" clues, grammar jargon (article,
   suffix, prefix, pronoun, conjunction, consonant blend, vowel sound…),
   alphabet riddles ("the letter after D"), obscure trivia, vague slang or
   nickname clues, and exclamation or filler clues. Full list and reasons
   are in the style guide. `tools/banned_clues.js` enforces them.
3. **Never reword, tighten or "improve" a clue the owner wrote** (the
   Author's Puzzle entries especially). If one looks wrong, ask.
4. **Never force a bad fragment to hit a quota.** Pick a different answer
   instead.
5. **Whenever the owner states a new content rule, add it to
   `PUZZLE_STYLE_GUIDE.md`** in the same session.
6. No repeats. No duplicate answers across any mode.

## Making a new puzzle (do every step, every time)

1. Pick an answer that splits into sounds with good clues; follow the
   owner's style in `PUZZLE_STYLE_GUIDE.md` ("The real test").
2. **Player read-through.** For each clue, write down what the player
   literally *sees* and the first word they'd *say*. Reject the clue if
   what they see already contains the word (🔙 shows BACK), or if the
   first word they'd say isn't the sound.
3. Say the sounds in order out loud. They must land on the answer.
4. `node tools/check_puzzles.js` and `node tools/audit_all.js`: 0 errors.
5. Play it in the app at 375px wide, including a likely misspelling.
6. Only then show it to the owner, with the read-through for each clue.

**Every mistake the owner catches becomes a checker error in
`tools/check_puzzles.js`, not just a line in the style guide.** Written
rules get missed; automated ones can't be. Add the rule, prove it flags
the bad version, then fix the content.

## Screenshot feedback loop (how the owner works)

The owner plays daily on their phone and sends a screenshot of any
puzzle that's wrong, usually with a one-line complaint. For each one:

1. Find the puzzle (search the answer in `puzzles-archive.json`,
   `puzzles.json`, `author-puzzles-archive.json` and `CLASSIC_LEVELS`
   in `index.html`) and compare the data to the screenshot. If the
   screen differs from the data, the bug is in the app code, not the
   puzzle.
2. Fix it: replace the bad clues (or the answer) following the style
   guide, in every file that holds the puzzle. Don't touch owner-written
   Author's Puzzle clues without asking (rule 3).
3. Work out *why* it was wrong as a general rule, add that rule to
   `PUZZLE_STYLE_GUIDE.md`, and log the case under "Lessons from player
   reports". Then check the rest of the content for the same mistake
   and fix those too.
4. Run `node tools/check_puzzles.js` and `node tools/audit_all.js` (both
   0 errors), commit, push, and reply
   briefly: what was wrong, what changed, which rule was added.

## Tools (run from the repo root)

- `node tools/check_puzzles.js` — the QC checker: sound match against
  CMUdict pronunciations (`tools/pronunciations.json`), tile sounds,
  letters, no answer words in tiles, opposites and emoji (warnings,
  judged in context; `tools/qc_lists.js`), categories, duplicates, daily set
  shape. **Must print 0 errors before any puzzle change is pushed.** New
  words need pronunciations: `node tools/update_pronunciations.mjs
  <path to cmu-pronouncing-dictionary/index.js>` (install that package
  outside the repo). The full QC checklist is in the style guide.

- `node tools/audit_all.js` — audits every puzzle in all three modes
  (banned content, clue counts, type diversity, duplicates). **Must print 0
  problems before any puzzle-content change is pushed.**
- `node tools/validate_batch.js <batch.js>` and `node tools/merge_batch.js
  <batch.js>` — validate and merge a new batch into the archive (helpers in
  `tools/gen_helpers.js`).
- Automated checks cannot confirm that a clue sequence actually *sounds*
  like the answer. Read every new puzzle aloud, clue by clue, yourself.

## Author's Puzzle time comparison

- After a hint-free solve of the Author's Puzzle, the completion box
  shows, once a puzzle has 25+ timed solves (`RANK_MIN` in the function),
  the player's time against everyone's (bar chart, "you", average,
  "faster than X%"). Below that, or if the API is down, it shows a solo
  speed rating on a gauge: Lightning, Quick, Steady, Thoughtful.
- **Speed ratings are tailored to each puzzle** (owner, Dec 21 2026: the
  fixed brackets were too generous; Dec 30 2026: "a sliding scale depending
  on the puzzle... consider a bunch of factors"). `puzzlePar()` /
  `modelPar()` in `index.html` add up: a reading cost per clue by type
  (`clueSeconds()`: picture or emoji at a glance, text by word count, extra
  for a fill-in blank, opposite, minus group or acronym, plus caption
  words), how loosely the sounds match the answer (consonant skeletons
  compared, so "DEE" for D costs nothing), word-pair sounds ("IS A"),
  answer letters and words, and a small easy/medium/hard nudge (0/2/4s).
  Once an Author's Puzzle has enough timed solves, par blends toward the
  players' median (`authorParData`, weight up to 80% at 100 solves). A
  puzzle may set its own `"par"` in seconds. Lightning < 0.75 par, Quick <
  1.5 par, Steady < 3 par, else Thoughtful. Used by the Author's Puzzle and Warm-Up
  solved screens and both share texts. Any hint, category reveal or answer reveal
  means the time isn't sent and a short note shows instead.
- **Never show a player count** (owner, Dec 2026: a new game shouldn't
  reveal how few people play). Percentages only; the API returns only
  `{ enough: false }` below 25 solves. No fake players or invented data.
- Server side: `functions/api/author-times.js`, a Cloudflare Pages Function
  (deploys with the site). It stores a per-puzzle histogram of whole
  seconds in a KV namespace bound as **`AUTHOR_TIMES`**, keyed by the
  answer (lowercase a-z0-9). It only accepts keys of puzzles in
  `author-puzzles-archive.json`, times from 1s to 3h, and counts one solve
  per visitor (hashed IP, 3 days).
- The KV binding is set up by the owner in the Cloudflare dashboard (done
  Dec 15, 2026: namespace "phoneticle-author-times", bound as
  `AUTHOR_TIMES` for production). Without it the API answers 503 and the
  app just hides the comparison. A binding change needs a new deploy.

## Visitor and play stats (private, owner only)

- **Visits:** Cloudflare Web Analytics, switched on by the owner in the
  Cloudflare dashboard (Workers & Pages > phoneticle > Metrics > Web
  Analytics). Cloudflare injects its script; nothing in the repo.
- **Plays:** `functions/api/stats.js`. Anonymous only: a random browser
  ID in localStorage (`phoneticle_pid`), never a name, IP or location. The
  app batches one beacon per visit (tab hidden or closed): visit, first
  visit today, new browser, visible time, and per puzzle started / solved
  / revealed / left with time spent and hints. Stored per Eastern day as
  one KV value `stats:<date>` (totals, per puzzle, per browser) in the
  `AUTHOR_TIMES` namespace, so about one KV write per visit (free tier
  1,000 writes a day, shared with the speed chart; move to D1 if traffic
  grows).
- **Owner's view:** https://phoneticle.pages.dev/api/stats?key=<STATS_KEY>
  (`&days=7|30|90`, `&format=json` for raw data). The key can also be sent as an
  `Authorization: Bearer <key>` header, so a Claude session can read the
  report from a saved network secret for `phoneticle.pages.dev` (never paste
  the key into a chat, prompt or file). Sections: by day (new vs
  returning, average visit), by puzzle (solve rate, hints, median solve
  time), by anonymous player (what they played, time). `STATS_KEY` is a secret the owner
  sets in the Pages project (Settings > Variables and Secrets), then
  redeploys. Never show these numbers to players (see the player-count
  rule above).
- **Key-free summary:** https://phoneticle.pages.dev/api/public-stats
  (`?days=1..90`, default 30), `functions/api/public-stats.js`. Added at the
  owner's request (Dec 22, 2026) after being told the URL is findable
  because the repo is public. JSON of daily totals only (visits, unique
  players, new players, puzzles started/solved) from the same KV values;
  never IDs, IPs or puzzle answers. The game never links to it.

## Search engines (SEO)

- `index.html` head: title, meta description, canonical
  (`https://phoneticle.pages.dev/`), Open Graph / Twitter tags with
  `images/og-image.png` (1200x630), and WebApplication JSON-LD. Keep
  "Phoneticle" in the title and description.
- A static "What is Phoneticle?" section after `#app` gives crawlers real
  text; `render()` shows it on the home screen only.
- `robots.txt` allows everything and points to `sitemap.xml` (one URL:
  the home page; the game is a single page).
- Google Search Console / Bing Webmaster Tools verification is done by the
  owner while signed in. If Google gives an HTML-tag token, it goes in the
  head as `<meta name="google-site-verification" content="...">`; an HTML
  file token goes at the repo root, unchanged. Google's tag is in the
  head now (added Dec 15, 2026). Never remove it: Search Console
  re-checks it and drops verification if it disappears.

## Running it locally

`npx serve -l 5173 .` (also configured as `phoneticle-static` in
`.claude/launch.json`), then open http://localhost:5173. Check the browser
console for errors and test at phone width (375px) as well as desktop.

## Working agreements

- Commit and push straight to `main` (that is what deploys); keep commits
  small and described.
- Don't read, extract or reuse cached credentials (e.g. `git credential
  fill`) to call APIs for the owner.
- Windows + Git Bash quirk: inline `node -e` with backslash paths fails;
  put scripts in files.
- `index.html` is large. Edit it with targeted replacements rather than
  rewriting it.

## Known loose ends

- Daily archive: 74 days, anchored at day 25 = 2026-12-14, so it runs to
  2027-01-31 (Jan 4-31 added Dec 17, 2026, spaced so no tile sound other
  than OH/TOE/KNEE/EYE/AIR repeats within 7 days and no day has two answers
  from the same group). The weekly routine should keep it ahead. Strong
  hard answers are the scarce resource.
- Classic mediums with only 3 clues were deferred by the owner.
