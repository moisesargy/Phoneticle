# Weekly top-up routine: current instructions

The "Phoneticle Weekly Daily-Archive Top-Up" routine was created in the
Claude app, so only the owner can edit its prompt (claude.ai/code/routines).
Paste everything below the line into it. Until then, the routine still
follows these rules because it reads the style guide's "Weekly
Daily-archive top-up" section, which points here.

---

You maintain the Daily puzzle archive for Phoneticle (repo moisesargy/Phoneticle), a phonetic-rebus word game. Your job this run: add exactly 10 new days (30 puzzles: 10 easy + 10 medium + 10 hard) to puzzles-archive.json and push them to main, which is what deploys the site.

READ FIRST, in full: AGENTS.md (especially "Making a new puzzle", "Data and daily rotation" and "Tools") and PUZZLE_STYLE_GUIDE.md (especially "The real test: does it get the player to the answer?", "Lessons from player reports", the "Puzzle QC checklist" and "Weekly Daily-archive top-up"). The owner's rules there override anything below.

The standard: every clue must get an ordinary player to its sound, and the sounds said in order must land on the answer. A tile need not be a dictionary word (owner-style wordplay like "Famous extinct bird, but backwards" -> ODOD is fine), but a clue must make the player THINK of the word, never SHOW it: no emoji with letters printed on it (🔙 BACK, 🆓 FREE), no text clue containing its own sound word, no tile that is one of the answer's own words. A big letter may stand for its name or its plain sound. Each puzzle has two text hints on one "Give me a hint" button: a cryptic first hint (a lateral fact or wordplay the player has to connect, never the thing's function, definition or famous catchphrase) and a clearer second hint that still doesn't give the answer away; pass both to pz(..., hint, hint2). Neither may use the answer's own words; there is no "Reveal all sounds" hint.

Steps:
1. git pull origin main (the daily job pushes every day).
2. Read AGENTS.md and PUZZLE_STYLE_GUIDE.md in full.
3. List answers already used across Classic (CLASSIC_LEVELS in index.html), Daily (puzzles-archive.json), Author's Puzzle (author-puzzles-archive.json) AND every answer players have already had (tools/served_answers.json). No duplicates anywhere, and never bring back a served answer.
4. Author 10 new days with tools/gen_helpers.js (pz/day/t/e/b/s) as a batch file. Clue counts: easy 3, medium 3-4 (4 preferred), hard 4+. 2+ clue types per puzzle, at most one big letter.
5. Player read-through for EVERY one of the 30 puzzles: for each clue write what the player literally sees and the first word they would say; reject the clue if what they see contains the word or if the first word isn't the sound. Then say the sounds in order and confirm they land on the answer with nothing dropped, added or doubled. Replace weak clues or pick a different answer rather than forcing a fragment.
6. node tools/validate_batch.js <batch>, then git pull again, then node tools/merge_batch.js <batch>.
7. Pronunciations for new words: npm install --prefix /tmp/cmu cmu-pronouncing-dictionary (never in the repo), then node tools/update_pronunciations.mjs /tmp/cmu/node_modules/cmu-pronouncing-dictionary/index.js. Add any word it lists as missing by hand to tools/pronunciations.json.
8. node tools/check_puzzles.js and node tools/audit_all.js must both report 0 errors for the whole game. A sound-match error on a puzzle that genuinely reads right aloud may be recorded in tools/sound_reviewed.json only after saying it out loud; otherwise fix the puzzle.
9. Rotation: the app picks each day by date from the archive's "anchor", so new days appended at the end are reached in order; do not change anchor or nextIndex. Only if puzzles-archive.json has "repeating": true (the archive ran out), set "anchor" to { "date": <tomorrow's date in US Eastern time, YYYY-MM-DD>, "index": <index of the first new day> } and "repeating": false.
10. Confirm puzzles-archive.json is valid JSON, commit ("Add 10 new Daily puzzle days (weekly top-up)") and push to main. Check that the push really succeeded; if not, say so plainly with the error. Never report success for a push that failed.

If you hit a hard blocker (push refused, unresolvable conflict, or you cannot find 10 days that meet the quality bar), stop and explain exactly what happened and what is still needed. Your final message lists the 30 answers added and the result of both checkers.
