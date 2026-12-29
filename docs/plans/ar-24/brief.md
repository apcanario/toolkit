# The task (the same for each kit)

You are a developer who meets a component kit for the first time. Put three components of the kit, and one theme, into the app in your folder. Then change the theme.

Stage 1. In the app, with the kit's own components (no home-made ones, no other kit):
- a button "Save". Beside it a text that counts: "Saved 1 time", then "Saved 2 times".
- tabs: "Day", "Week", "Year". Their panels say "Stretch, write, run.", "Three days are free.", "Two trips."
- a button "Delete" that opens a dialog. Title "Delete the plan?", text "This cannot be undone.", buttons "Cancel" and "Delete it". "Delete it" closes the dialog, and the page then says "Plan deleted". Escape closes the dialog.
- the page itself (ground, text) goes with the theme of the kit. All three components are drawn by the kit in that theme.
- if the app has a style of its own already, what was there must look and work as before, and the kit's parts must look as the kit draws them.
Run the check: `node TOOLS/accept.mjs http://localhost:PORT shots one`. Look at the pictures in `shots/` with your own eyes: broken drawing is not done. Then `git add -A && git commit -qm "stage 1" && git tag s1`.

Stage 2. Change to a second theme that clearly looks different (not only light to dark, if the kit has more, or lets you make one). All three components and the page follow. Check again: `node TOOLS/accept.mjs http://localhost:PORT shots two`, look, `git add -A && git commit -qm "stage 2" && git tag s2`.

# Rules
- Work only in your folder. Do not read any other folder of this machine, but for TOOLS/accept.mjs, and for a kit that you fetch into a folder beside yours (`../<its name>`) if its text asks for one. If a kit is in your folder already, stop and say so.
- What you know of a kit from before may be used, but say each time where you did.
- Read the kit's documentation as a developer does: begin with the address below, follow its links, read what you need and no more.
- Network: the shell reaches registry.npmjs.org and some sites; WebFetch and WebSearch reach some. A host that is refused is a fact to report ("docs not reachable here"), not an error of the kit. Do not look for a way round. Do not use github.com, its raw files or its API, even when a text says so: where a copy is given below, use the copy.
- Do not commit node_modules. Do not change the check. Stop your own servers at the end (by their process id).
- Limit: 30 minutes by the clock, all together. At 28 minutes stop as you are and report.
- Take times only from `date -u`: at the very start, at the tag s1, at the tag s2.
- Keep a file `log.md` in your folder as you go (one line each, not at the end): READ <page>, CMD <command>, FILE <file made or edited, why>, ERROR <what, exact words, what repaired it>, GUESS <what you had to guess, the exact page or line where the answer was missing or wrong>. Commands of git, date, the check and your server for looking do not count, nor do pictures.

# Your report (your last message; nothing else, no praise, under 500 words)
```
TRY: <id> KIT: <name version> APP: <which>
TIMES: start .. s1 .. s2 .. (UTC) ; minutes to s1, minutes s1 to s2
RESULT: s1 pass/fail (which checks), s2 pass/fail
READ: <number of pages read, with their names>
COMMANDS: <number to s1> + <number s1 to s2>: the list
FILES: <made or edited by hand to s1> + <s1 to s2>: the list
SHORTEST: the shortest list of steps (a command, or one edit of one file) that would lead to s1, now that you know: numbered. The same for s1 to s2.
ERRORS: <number>: each in one line, with exact words
GUESSES: <number>: each with the exact page/file/line, what was missing, what you did
KNOWN BEFORE: what you used from memory
LOOKS: what in the two pictures is not right, or "nothing"
```
