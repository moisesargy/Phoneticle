# Phoneticle Puzzle Style Guide

Rules for writing or editing any puzzle content — Classic Mode
(`CLASSIC_LEVELS` in `index.html`) and Daily Mode
(`puzzles-archive.json`). Read this before authoring or editing a
single clue.

**This is a living document.** Whenever the user gives a new
instruction about puzzle content or design, add it here — with a
one-line rationale if one was given — before the session ends, and
commit it alongside whatever puzzle changes prompted it. Don't wait to
be asked to update it.

## Clue type caps

- At most **one** `"big"` (bold letter/fragment) clue per puzzle, and
  it must be a **single character**. No multi-letter fragments like
  `"THE"`, `"KRIS"`, `"MOD"` — even as the one allowed big clue.
  Stacking bold letters spells the answer out directly; that isn't a
  clue.
- At most **one** `"text"` (definition) clue per puzzle where
  feasible. Favor emoji, a struck-antonym pair, or the one allowed
  big letter instead. Text is fine when nothing else fits — just cap
  it at one.

## Picture clues (`"image"` type)

- Shape: `{ type: "image", content: "images/<file>.svg", alt: "<what it shows>", sound: "WORD" }`.
  Files live in `images/` (SVG preferred; PNG/WebP fine). Any source is OK
  — hand-made SVG, AI art, clip art — as long as the picture is instantly
  understandable on its own and reads clearly at about 130px wide.
- A picture clue is for things emoji can't say: a labelled diagram, a
  word with an arrow or circle on one part, a unique drawing. Use dark-
  theme colors (light letters, lime `#c8f135` for pointers/highlights).
- Keep one idea per picture. If you need a sentence to explain it, it's
  not a good picture clue.
- Crop to the thing you want said. Draw only what names the sound, so
  nothing around it pulls the player to another word. Owner's example
  (Lord of the Rings, Dec 2026): for EARRINGS, show a close-up of just
  the earlobe with the earrings as the focus, never the whole ear, or
  players say "ear" (`images/earrings-lobe.jpg`). Show plurals plainly:
  EARRINGS needs two earrings in the picture.
- Prefer a real photo or the real logo over a drawing (owner, Dec 2026:
  "don't generate new pictures that look weird"). Use a free-to-use photo
  (Pexels, Unsplash, Wikimedia Commons) cropped to the thing, and record
  its source and license in `images/CREDITS.md`.
- First one: Classic level 53 (`images/lgbt-arrow-g.svg`: "LGBT" with an
  arrow at the G, sound GAY).
- Text clue wording: **max ~8 words**. Cut long "as in ___" examples
  when the core definition alone already nails it.
- **One clue = one idea, no exceptions.** Never stack a definition
  with a redundant confirmation, e.g. "To use your eyes, like the
  letter C" — the second half adds nothing; cut to "To use your eyes."

## The real test: does it get the player to the answer?

The owner's rule, stated Dec 2026: a tile doesn't have to be a real
word. It only has to get the player to the sound, and the sounds have
to get the player to the answer. "Famous extinct bird, but backwards"
-> ODOD is a great clue even though ODOD isn't a word. Judge every
clue by reading the puzzle as a player would, out loud, with the
category in mind. Don't "fix" a puzzle that works just because it
breaks a mechanical rule.

How the owner's puzzles work (from reading all of Classic and
Author's Puzzle). Write new puzzles the same way:

- **A big letter stands for its sound in the word**, not always its
  name: [T] in WHY+T+BORED (Whiteboard), [S] in CHI+TOE+S (Cheetos)
  and in YOU+NIGHT+ED+S+TATES, [Z] in MOW+Z+ART (Mozart). [A] is
  often "uh".
- **Wordplay instructions are welcome:** "but backwards" (ODOD), an
  acronym with one letter highlighted (GOAT -> ALL), a picture whose
  name sounds right (a Sherlock picture -> HOLMES for "homes").
- **Names and pop culture are the fun, not a flaw:** Aaron Burr,
  Barney's friend Fred, Aubrey Graham (Drake), Eren from Attack on
  Titan, Ken, Mel Gibson, Ed Sheeran, Tate's cookies.
- **Clues can share a theme:** Game of Thrones is all football (a
  punt muff, 🏈 for THROWN), so 🏈 reads as "thrown" there.
- **Close is enough:** CONNECT+A+CUT, BEE+TOE+OVEN, CAMEL+E+ON and
  VAULT+A+MORE (Rowling's own silent T) all land on the answer when
  said quickly.

## Hints (owner, Dec 2026)

- Each puzzle has one "Reveal clue N sound" hint per clue, plus one
  **"Give me a hint"**. There is no "Reveal all sounds" hint any more (the
  owner removed it); `check_puzzles.js` errors if one comes back.
- "Give me a hint" must be an **oblique nudge**, not the answer: a famous
  quote, a related fact or a lateral association the player has to think
  about. Never a definition that hands it over ("It's the yellow electric
  Pokémon who rides on Ash's shoulder" was the old, too-easy style).
  Good: Pikachu: "It mostly just says its own name." Alligator: "See you
  later..." Cappuccino: "Named after the color of a monk's robe."
  Spatula: "Lift, turn, repeat. It never cooks anything itself." Never
  use the answer's own words (checker error).
- **Two levels on one button (owner, Dec 2026).** The first tap on "Give
  me a hint" shows the cryptic hint (`text`); the same button then reads
  "Give me a second hint" and shows a clearer one (`text2`) that still
  doesn't give the answer away, e.g. Spatula: first "Lift, turn, repeat.
  It never cooks anything itself.", second "Pancakes need one to flip."
  Every puzzle needs both (checker error), neither may use the answer's
  words, and each tap counts toward hints used. In Classic:
  `buildLevelHints(n, "Give me a hint", "<cryptic>", "<clearer>")`; in a
  batch: `pz(answer, category, difficulty, clues, "<cryptic>", "<clearer>")`.
  Author's Daily Puzzle entries still have no text hint at all.
- **Calibration (owner, round 2):** "Pancakes need one to flip" (Spatula),
  "He never grows up", "Don't open the box" and "88 keys" were still too
  easy: they state the thing's function, definition or famous catchphrase.
  Aim for a lateral fact or wordplay the player has to connect, but keep
  it fair (it should click once you know the answer).

### GIF hints (owner asked, Dec 2026)

- A "Give me a hint" can carry a GIF: `gif` + `gifAlt` show with the
  first tap, `gif2` + `gif2Alt` with the second tap. Daily/Author: add the
  fields to the hint object (`ci: -1`). Classic: pass them as the 5th
  argument, `buildLevelHints(n, "Give me a hint", "...", "...", { gif:
  "images/x.gif", gifAlt: "..." })`.
- The file lives in `images/` as `.gif` or `.webp` (webp is smaller), under
  1500 KB (aim under 700 KB), with alt text saying what it shows. The app
  preloads it when the puzzle opens. `check_puzzles.js` enforces all this.
- Same rules as the hint text: it nudges, it never shows or spells the
  answer. The first-tap GIF stays cryptic; save the obvious one for
  `gif2`. Prefer a real, free-to-use clip (record the source in
  `images/CREDITS.md`), not a generated one.

## The golden rule

**Every clue must be something an ordinary player can read once and
immediately think of ONE specific word, picture, or thing.** If a
player would have to decode the clue before they could even guess at
it, or if the clue is a nonsense stand-in for a sound fragment, the
clue is bad — and so is the puzzle, even if it passes every
mechanical check. Read each clue cold, as a player would, and ask "what
would I say out loud?" If the honest answer is "no idea what this means,"
rewrite the clue or pick a different answer. Prefer swapping the
answer over forcing a fragment that has no real clue.

## Banned clue content

- **"Rhymes with ___" clues are banned outright, no exceptions.**
- **Grammar/linguistics jargon is banned**: nobody knows what these
  mean. No "indefinite/definite article", "suffix", "prefix",
  "comparative", "conjunction", "preposition", "pronoun", "modal
  verb", "consonant blend/sound", "vowel sound", "Latin root", etc.
  If the sound is a tiny function word (a, the, in, or, us...), find a
  plain real-world clue for it, restructure the puzzle so it isn't
  needed, or pick a different answer.
- No "Exclamation of X" clues, no "hesitation sound", no "sound you
  make when..." — cheap filler that doesn't require real thought.
- No bare vowel-sound-quality descriptions ("Open vowel sound, as in
  'father'", "Short vowel sound of the letter U").
- No fake letter riddles ("The letter after T" for a sound that isn't
  that letter's name, "the first letter of the alphabet" for "ah").
  A genuine single big letter is fine; a riddle about the alphabet is
  not. Don't use "The letter after X" at all.
- No obscure trivia nobody would know unless it's the point of the
  puzzle (e.g. "a sea eagle, also spelled erne", "the sixth note in
  do-re-mi", "a Russian emperor, alternately spelled tsar").
- No nickname clues that are ambiguous ("Common nickname for Melissa
  or Melvin" could be anything). A clue must point to ONE answer.
- **Never reword, "tighten," or "improve" a clue the author wrote
  themselves.** In Author's Puzzle entries, use the author's clue text
  verbatim, character for character. Rewording one clue ("Aubrey
  Graham" -> "Drake's real name") gave away the answer and ruined the
  puzzle. If a clue seems off, ask — don't fix it silently.
- No literal restating of the answer's real meaning.
- No spelling out a chunk of a proper noun's actual name via multiple
  "big" fragments (e.g. "KRIS" for Chris, "DEZ" for Mendes) — not
  genuine wordplay, just a shortcut.

## Lessons from player reports

The owner plays every day and sends screenshots of bad puzzles. Each
fix adds a line here: what was wrong, and the general rule it taught.
Check new puzzles against this list.

- **Buccaneer (Warm-Up, Dec 22, 2026): "Pass the ___, shift the blame" ->
  BUCK was a bad clue.** It only works if the player knows the idiom "pass
  the buck", and the gloss explains the idiom, not the word. **Idiom rule:**
  don't build a blank on a figure of speech; use a plain definition of the
  word ("Male deer" for BUCK). Name blanks ("Bruce ___, kung fu legend") are
  still fine. Rejected clues go in `REJECTED_CLUES` in `tools/qc_lists.js`
  (checker error). The same puzzle's first hint, "One of Tampa's NFL team.",
  was ungrammatical; it is now "A pirate by another name."

- **Abraham Lincoln (Author's Puzzle, Dec 18, 2026): the CON clue showed
  "PIG" in a red no-sign picture; it should have been PRO crossed out.**
  Owner: opposites always use the same format as the earlier ones, a
  crossed-out word (`"struck"`), never a word inside a no-sign picture.
  Fixed Lincoln (PRO -> CON) and the same mistake in XXXTentacion (OFF ->
  ON) and Percy Jackson (MOON -> SUN); the three no-sign drawings were
  deleted. `tools/check_puzzles.js` now errors on any no-sign picture clue,
  in every mode.

- **Quality audit (Dec 16, 2026):** "Past tense of 'get'" (GOT) and "Moved
  fast; past tense of run" (RAN) are grammar jargon; "past tense",
  "plural of" and similar are now banned in `tools/banned_clues.js`. Also
  don't reuse the same clue wording within a few days ("Hens ___ eggs",
  "Finished, all ___" appeared twice in a week).

- **Celine Dion (Dec 16, 2026): "Have your ___" -> SAY was "way too
  broad".** Say, way, cake, turn and fun all fit. **Open blanks rule:** a
  fill-in-the-blank must have one obvious filler. Before using one, list
  every common word that fits; if there's more than one, narrow it ("Simon
  ___s") or use a definition instead ("Ledge under a window" for SILL, not
  "Window ___"). Shapes that are usually open: one word then the blank
  ("Hockey ___", "Window ___"), and a verb + "your/my" then the blank
  ("Have your ___"). Same sweep fixed "It's ___ turn!" (MY -> "Oh ___
  gosh!"), "Guys and ___s" (GAL; "dolls" also fits), "Gym ___, a fitness
  fan" (BUFF; "rat"), "Hockey ___" (STICK; puck, rink). Known open blanks
  are errors via `OPEN_BLANKS` in `tools/qc_lists.js` (add each new one);
  the open shapes above are checker warnings to judge.

- **Gladiator (Daily):** SAD crossed out with sound GLAD. The
  opposite of SAD isn't clearly GLAD, and the app's old antonym
  "auto-correct" changed the shown sound to HAPPY, which made the
  puzzle wrong. "Finished dinner" for ATE was too vague. Lessons: a
  struck word needs one obvious opposite; text clues must be anchored
  to one word; never let code rewrite a clue's sound. Fixed with GLAD
  -> "\"___ you asked!\"", ATE -> 8️⃣, TORE -> OAR. The same
  auto-correct had also turned Classic Flamingo's STOP -> GO into
  START; removing it fixed that too.
- **Full QC pass (Dec 2026), from a list of 17 broken puzzles.** What
  went wrong, and the rule each one taught:
  - Flamingo (FLAME), Instagram (STAGE), Cantaloupe (dropped T),
    Voldemort (dropped T), Cheetos and every "+ big S" plural (S says
    "ess"): the tiles didn't *sound* like the answer. Rule: read the
    tiles aloud; no dropped, added or changed sounds, and a letter tile
    says its letter name. `tools/check_puzzles.js` now checks this with
    CMUdict.
  - The Simpsons (THUH), Volcano (VOL), United States (TATES): tiles
    that aren't real words. Rule: every tile is a dictionary word or a
    letter.
  - Hot Air Balloon (HOT, AIR), Justin Timberlake (TIMBER, LAKE), Great
    Wall of China, Toy Story, Eiffel Tower, Elton John, Bruno Mars,
    Ice Cream, Britney Spears: a tile was one of the answer's own words.
    Rule: no tile repeats a word of the answer; that's restating it,
    not a puzzle.
  - Celebration (WELCOME -> SHUN), Telescope (ASK -> TELL), Popsicle
    (HEALTHY -> SICK), Matilda (WELL -> ILL), Great Wall (TERRIBLE ->
    GREAT): crossed-out words with no single obvious opposite. Rule:
    only pairs in the approved list in `tools/qc_lists.js`.
  - Telescope ("Mouthwash brand"), Ariel (ELLE magazine), Gladiator
    (trash-bag brand), Cheetos ("pronounced chee"), Parasite ("say it
    out loud"): brand trivia and clues that explain their own
    pronunciation. Both banned.
  - 💨 for AIR, 🤒 for SICK, 👋 for BYE, 🌳 for OAK, 🦵 for KNEE, 😡
    for MAD, 🧱 for WALL and more: emoji whose obvious word isn't the
    sound. Rule: an emoji must map to one obvious word; only use emoji
    from the approved list.
  - Investigate, Celebration, Bibliophile: category "Word". Categories
    must be specific.
  - Antelope: "antalope" was rejected. The game now accepts phonetic
    spellings of the answer (same sound, a few letters off).
- **Chewbacca (Classic 58) and Morgan Freeman (Daily):** 🔙 and 🆓
  have the words BACK and FREE printed on them, so the clue just said
  the word. Rule: a clue must make the player *think* of the word, never
  *show* it. No emoji with letters on it, and no text clue containing its
  own sound word. Now a checker error. Fixed with ~FRONT~ -> BACK and
  "Costs nothing at all" -> FREE.
- **Daily recheck (Dec 2026).** Re-running the Dec 9 Daily changes
  through the owner's "does it get the player there" test: about half of
  the clue swaps (🌳 OAK, 😡 MAD, 🏀 DUNK, ~HEALTHY~ SICK and similar)
  were judgment calls where the original also worked, and several
  replacements (Doghouse, Beehive, Rainbow, Sherlock Holmes) were only
  failing the old letter-name rule. Those days have already been played,
  so they stay as they are; the lesson is the one above. It also found a
  real gap: two real words that literally spell an answer word (TIMBER +
  LAKE, JACK + SON, PAR + TON, TUB + MAN, COT + TON) restate the answer
  just like Hot Air Balloon. Now a checker error; short glue tiles (JUST
  + IN) are still fine.
- **Dec 12 weekly top-up and queued days (Dec 2026).** Five queued
  answers had already been served months earlier (Beehive, Doghouse,
  Rainbow, Harry Potter, and Kathmandu from my own Dec 10 refill): the
  duplicate check only compared against current content. Rule: never
  reuse an answer players have had; `tools/served_answers.json` now holds
  the full history and the checker enforces it. Luke Skywalker used SKY +
  WALK, which spell most of "Skywalker" (the Timberlake problem), plus an
  obscure "Lou Gehrig" clue; the checker now also catches whole-word tiles
  spelling most of one word of a multi-word name. Read-through catches the
  checkers can't make: a definition with several answers ("poke with a
  sharp point" = prick, stab or stick; "cooking vessel" = pot or pan;
  "swear" = curse or cuss); prefer a fill-in-the-blank ("Hockey ___",
  "Frying ___", "___ word"). And don't give two puzzles on the same day
  the same clue (Perseus and Percy Jackson both used PURSE).
- **Over-correction (Dec 2026).** That pass applied the rules too
  mechanically and replaced or rewrote Classic puzzles that worked
  (Mozart, Whiteboard, Beethoven, Chameleon, Volcano, United States,
  Cheetos, Celebration, Voldemort, Alfredo, Connecticut and others).
  They were restored, keeping only the fixes for the specific problems
  the owner had reported (Cheetos' "pronounced chee" -> "Tai ___",
  Celebration's SHUN and category). Lesson: understand what a puzzle is
  going for before changing it, and judge it by whether it gets the
  player to the answer.

## Answer selection

- Don't use "thin" name answers. A real person/character name is
  fine **only** if it has enough genuine material (real words, emoji)
  to build clues without falling back on bare letters plus filler.
  - Fine: Dumbledore, Pinocchio, Hermione, Kardashian, Einstein —
    rich material to work with.
  - Bad: Selena — nothing but "SELL" + two bare letters + filler.
- Movie/show titles that aren't just a person's name (Titanic,
  Avatar, Encanto) are fine regardless of the
  above.

## Structural requirements

- Clue-count minimums: easy ≥ 3, medium ≥ 3 (4 preferred), hard ≥ 4.
- 2+ distinct clue types per puzzle (never all-text, never all-big).
- No duplicate clue (same type + content) within one puzzle.
- No duplicate answer across Classic Mode and the Daily archive, or
  within the Daily archive.
- Struck clues need a genuine dictionary antonym pair, **and the
  crossed-out word must have exactly one obvious opposite, which is the
  sound.** SAD -> GLAD fails: a player says HAPPY first. Good: OUT -> IN,
  STOP -> GO, HOT -> COLD. The app shows the `sound` exactly as written;
  nothing corrects it at runtime, so a wrong sound shows up wrong.
- **Text clues must point to one exact word.** "Finished dinner" could
  be ATE, DONE, FULL or ATE DINNER. Anchor it (a fill-in-the-blank, a
  named reference, a word with no synonym) or use a homophone emoji
  instead: 8️⃣ for ATE, 👁️ for I, 🐝 for BE.
- Every clue's `sound` must concatenate correctly with the others to
  actually reconstruct the answer's real pronunciation. Never pad
  with an extra sound that doesn't belong just to hit the clue-count
  minimum — that's how a puzzle stops making sense.

## How to build a puzzle that actually works

There are no fallback tricks for stubborn fragments. If a chunk of the
answer has no clean clue (an emoji, a struck antonym, a plain short
definition of a real common word, a well-known name or title, or a
single bold letter), **choose a different answer** rather than forcing
it. Pick answers that split naturally into whole, familiar words or
pictures that are *not* the answer's own words, e.g. Catalog (🐱 +
A + 🪵), Paradise (🍐 + A + 🎲), Winston Churchill (~LOSE~ WIN +
STUN + ⛪ + HILL), Goldilocks (🥇 + E + LOX).
Prefer emoji whenever a natural pictograph exists.

## Puzzle QC checklist (every live puzzle, every new daily)

Run this on any new or edited puzzle before it ships, and on the whole
set after any batch change. Items marked **(auto)** are checked by
`node tools/check_puzzles.js`; the rest need a person (or Claude)
reading the puzzle as a player would.

SOUND
1. **(auto)** The tiles read aloud in order match the answer's
   pronunciation: no dropped, added or changed sounds. A high score that
   still reads right aloud goes in `tools/sound_reviewed.json` (tied to
   the exact tiles, so any edit re-checks it).
2. Stress and vowel sounds match closely (FLAME is not "flam").
3. **(auto)** A big-letter tile sounds like the letter: its name or
   its plain sound (S as in Cheetos). A can also be "uh".
4. The answer has one common pronunciation.

TILES
5. Every tile gets the player to its sound. It does **not** have to be
   a dictionary word (ODOD, VOL, TATES are fine) as long as the clue
   leads there. Add how it's said to `tools/pronunciations.json` so
   the sound check can run.
6. **(auto)** No tile repeats a word of the answer.
7. **(auto)** Tile count fits the difficulty (easy 3, medium 3–4, hard 4+).

CLUES
8. Each clue has exactly one obvious answer. "Merely" could be JUST or
   ONLY; "___ you asked!" can only be GLAD.
9. **(auto, partly)** No clue names or hints at the answer.
10. **(auto)** No clue explains its own pronunciation.
11. **(auto, warning)** Pop-culture references are fine (the owner
    uses them a lot); just make sure most players would know them.
12. Spelling, grammar and quote marks are correct.

OPPOSITES
13. **(auto, warning)** A true, common antonym. Pairs outside the list
    in `tools/qc_lists.js` are flagged to check in context.
14. **(auto)** It resolves to exactly the word the sound needs.

EMOJI
15. **(auto, warning)** Maps to one obvious word *in this puzzle's
    context* and renders on iOS, Android and the web. Emoji outside
    the list in `tools/qc_lists.js` are flagged to check.
16. No near-duplicate emoji confusion (dash vs wind, sprout vs grass).

ANSWER
17. Well known, matches the category, spelled correctly.
18. **(auto)** The category is specific; never "Word".
19. The difficulty label fits.

GUESSING
20. The game accepts case, spacing, punctuation and phonetic spellings
    (built in). Add an `alternates` array to a puzzle for other names
    people really use, e.g. `"alternates": ["Bieber"]`.
21. Common alternate names are accepted (see 20).

SET
22. **(auto)** No duplicate answers anywhere; distinctive clues aren't
    reused on nearby days (warning).
23. **(auto)** Every daily has an easy, a medium and a hard.
24. Nothing offensive or sensitive.

UI
25. Clue text fits the tiles at 375px wide, with no overlap with the
    keyboard. Keep text clues to about 40 characters.
26. The reveal shows every tile's word, exactly as the puzzle stores it.
27. The timer, level count and progress dots are correct.

## Before shipping any puzzle-content change

- Run `node tools/check_puzzles.js` and `node tools/audit_all.js`:
  both must report 0 errors.
- Verify: no exclamation-style or vowel-quality clues, ≤1 big clue
  (single char), ≤1 text clue where feasible, ≤8 words per clue, no
  duplicate clues/answers, clue-count minimums met, 2+ clue types.
- Verify JS/JSON syntax is still valid before committing.

## Weekly Daily-archive top-up (recurring)

A scheduled task runs every **Saturday morning** and adds **10 new
days (30 puzzles: 10 easy + 10 medium + 10 hard)** to
`puzzles-archive.json`. This keeps the archive's day count growing
faster than the rotation consumes it (1 day/day = 7/week; 10/week
added), so the "which day repeats when" cycle described in
`activate-daily-puzzle.js` never actually has to wrap.

**These steps and AGENTS.md override any older routine prompt.** In
particular: do the per-clue player read-through from AGENTS.md ("Making
a new puzzle") for all 30 puzzles; no emoji with letters printed on it
(🔙, 🆓) and no text clue that contains its own sound word; run
`node tools/check_puzzles.js` (0 errors) as well as the batch
validator; never reuse an answer from `tools/served_answers.json`; and
re-anchor only if the archive had run out (step 8). Check that
the final `git push` really succeeded before reporting success. The
current full instructions for the routine are in
`tools/weekly_topup_prompt.md`.

Process for that run (or for any manual batch-authoring session):

1. Read this whole file first.
2. Use `tools/gen_helpers.js` to author 10 new `day()` objects (30
   puzzles) as a batch script — see `tools/gen_helpers.js` for the
   `pz`/`day`/`t`/`e`/`b`/`s` builder functions.
3. **Manually read every single puzzle's clue sequence and confirm it
   phonetically reconstructs the answer when spoken aloud in order.**
   This is the step that actually catches real bugs — a redundant
   clue that overlaps a chunk already covered by an earlier clue (e.g.
   an emoji for "BLUE" plus a separate clue that also tries to
   produce part of "blue") is a common mistake that no automated
   check below can catch on its own.
4. Run `node tools/validate_batch.js <yourBatch.js>` — this only
   catches structural issues (duplicate answers/clues, clue-count
   minimums, the single-letter big-clue cap, word-length cap, banned
   clue patterns, type diversity). A clean run here is necessary but
   NOT sufficient — step 3 still has to happen.
5. Fix anything flagged, re-run steps 3-4 until clean.
6. `git fetch`/merge first (the daily-activation cron may have pushed
   same-day), then `node tools/merge_batch.js <yourBatch.js>`.
7. Run `node tools/check_puzzles.js` and `node tools/audit_all.js` on
   the whole game: both must report 0 errors. New words need
   pronunciations first (`node tools/update_pronunciations.mjs`, see
   AGENTS.md).
8. The app picks each day by date from `anchor`, so appended days are
   reached in order with no pointer changes. Only if the archive had run
   out (`"repeating": true`), re-anchor: `"anchor": { "date": "<tomorrow,
   Eastern>", "index": <first new day> }` and `"repeating": false`.
   Never reuse an answer from `tools/served_answers.json`.
9. Commit and push.

If a week's run is ever skipped or fails, nothing breaks immediately —
`activate-daily-puzzle.js` just wraps to day 0 once the buffer runs
out, same as it always has. The buffer built up week over week is the
safety margin for exactly that scenario.

## Author's Puzzle mode

A third mode alongside Classic and Daily: hand-authored puzzles written
by Phoneticle's creator (not generated). Data lives in
`author-puzzles-archive.json` as `{ days: [...] }`, oldest first, each
entry a single puzzle object. **There is no rotation and no cron job for
this mode.** The newest entry (the last one in `days`) is the current
puzzle; the owner makes new ones whenever they like, and every earlier
entry shows up under the "Past puzzles" button on the Author's Puzzle
screen. To publish a new one, append it to the end of `days`. An entry
may have an optional `"date": "YYYY-MM-DD"` — it stays hidden until that
day (use this to line one up for tomorrow); with no date it is live
immediately. If the
archive is empty the site shows a "no puzzles yet" state.

**Author puzzles have no "Give me a hint" text hint** — only the
category reveal (just the category word, e.g. "Animal") and the sound
reveals. The owner found a descriptive hint far too specific. Don't add
a text hint to author entries.

**How entries get added:** the creator describes a new puzzle in a
chat session; whoever's assisting (Claude) encodes it into the
correct format, validates it the same way as any other puzzle (see
"Before shipping any puzzle-content change" above — still applies
here even though there's no batch/rotation-buffer concern for a
single entry), appends it to `author-puzzles-archive.json`, and
commits. There's no in-app authoring form.

**These entries are also a style reference.** Because they're written
by the person who set every rule in this document, they're the
clearest signal available for what "good" looks like beyond the
written rules — which clue types get reached for, how terse the
wording is, what kind of wordplay gets used for a given sound. Before
writing new Daily-archive content (the weekly top-up run included),
skim the current entries in `author-puzzles-archive.json` if any
exist, and lean toward matching that style where this document doesn't
already dictate something specific.

**Observed style notes** (update this list as more entries come in):

- Comfortable stacking celebrity/pop-culture trivia across every clue
  in a puzzle (e.g. "Kendrick Lamar" = male Barbie + Drake's real name
  + a lamb emoji + "automatic rifle, for short") even when that means
  every remaining clue is "text" type. The 2+ clue-type rule bent for
  this puzzle only because a clean, non-forced emoji fit (🐑 for LAMB)
  was available — the fix was "use the one that's obviously better,"
  not "hit the type quota." Don't force a type-diversity fix that
  waters down a clue just to satisfy the rule; ask first if no natural
  fit exists, the way this one got resolved.
- Willing to lean on layered, moderately obscure trivia (an NFL wide
  receiver's first name, a rapper's legal name) rather than sticking
  to widely-known facts — depth over accessibility, for this mode at
  least.
