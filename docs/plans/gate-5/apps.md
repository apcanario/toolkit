# A slow check under 5 minutes, with the same tests

For the session that repairs one app. The limit counts the plan, the longest machine with its set-up, and the verdict; not the wait for a machine. **No test goes, none gets weaker, none is skipped.** A faster check with one case less is a failed repair.

**The sum:** 300 s, less 10 for the plan, 40 for the set-up and 25 for the verdict. So the longest machine has 225 s for tests. Aim at 160: then the check is not "near" either.

## 1. First look where the seconds are
- The last check `gate` on GitHub prints `measured, for [split.seconds]`: the seconds of each part, corrected for a slow machine. Write them in `.agent/gate.toml` first. Old or missing numbers give a bad split, or none.
- `gate-time` names the slowest step. When it is `install`, read the log of the set-up and do not touch the tests.
- Inside the longest part: print the seconds of each case. Repair the longest first; the others change nothing.

## 2. The repairs, in this order
1. **No fixed waits.** A test waits for a state (an element, a value, an event of the app), not for a time. A time limit only ends a hang: it can be long, for it costs nothing when all is well. A wait that is itself the thing under test ("after 2 seconds it closes") runs on a clock that the test moves on.
2. **Shared set-up.** One build, one server and one browser for a part, not for a case. Each case gets a new context (storage, cookies, clock), so no case sees what another one left. Prove that: run the cases in another order, two times.
3. **One long part cut into two** that hold the same cases (point 3). Put both names in `smoke.parts`, in each line of `smoke.map` that had the old name, in `smoke.default` and in `split.seconds`. A part that is a unit suite: `unit.shards` (`gate/README.md`).
4. **The longest first.** The gate gives the longest part to a machine first, by `[split.seconds]`. Inside a part with several workers do the same: a long case that starts last leaves the others idle.
5. **Alone what needs to be alone.** A case that needs the focus or the keys of the browser, the clipboard, the sound or a measured time runs with no other case beside it: a second page takes the focus away, and the case is red by chance. Put these cases in one group with one worker, after the others. (wado-ryu 30 and rstr 25, 25 December 2026.)

Not more parts than needed: each machine costs 40 s of set-up, 10 is the most for one check, and GitHub gives 20 at a time for all repos.

## Where three apps lose their minutes
From the numbers in the toolkit and those of the night of 25 December. **No app was read for this**: the seconds are old or raw, so read the last `measured` line first, and trust it more than this table. 225 s is the most for one machine, 160 the aim.

| App | Over 225 s | What to cut | After, if the halves are equal |
|---|---|---|---|
| wado-ryu, 7 to 9 min | `cases`, 355 to 455 s | `cases` in two | 178 to 228 s: at the edge. Three gives 118 to 152 |
| rstr, 9 to 10 min | `app`, 350 to 400 s | `app` in two | 175 to 200 s: under 5 minutes, but near. Three gives 117 to 133 |
| groovebox, 7 to 8 min | `pages` 291 s **and** `play` 249 s (23 December) | both in two | 200 s, and then `unit` is the longest |

- **wado-ryu:** one part is the whole loss, so nothing else is worth a look before it. Its `[split.seconds]` first: without them `guard/install.py` gives it one machine, and a cut brings nothing.
- **rstr:** the unit tests are not the problem: 311 s in three shards, the longest 141 (one test file has 94). `app` was red by chance on 21 December (`gate/adopt/rstr-measure.md`). So first the fixed waits and the cases that need to be alone, then the cut: a cut repairs no case that is red by chance, and it makes the proof of point 4 unclear.
- **groovebox:** a cut of `pages` alone leaves `play` at 249 s, still over. `pages` has two lanes that run at the same time, `desk` 225 s and `dock` 293 s, so a cut between the lanes leaves `dock` almost as long as before. Cut inside each lane. `unit` is ten programs one after the other, so shards do not work there; when it has to get shorter, two parts of five programs.

## 3. Cut a part so that no case can fall between
- One list of cases, in one place. Each case names its half, or a rule gives it one. A case with no half is an error, not a silence.
- A test in the repo, which stays: every case is in exactly one half. So a case that somebody adds next month is safe too.
- Both halves run with the same `GATE_TIER`, the same seeds and the same widths as before.

## 4. Prove that no case got lost
Names of cases that **ran**, from the report of the runner. Not the names in the code, and not only a count: one lost and one new give the same count.
```
# on main, then on the branch, with the same GATE_TIER; one name on each line, with the file and each size, theme and seed
sort before.txt > a
sort half-1.txt half-2.txt > b
diff a b            # must print nothing
sort b | uniq -d    # must print nothing: no case two times
```
1. The two commands print nothing. In a runner with skipped cases: the list of the skipped ones is the same too.
2. For a case that is a loop: the count of its rounds, or of its assertions, is the same before and after.
3. **Plant one fault in each half**, in the app and not in the test: the check is red, and the right half says so. Take it out again.
4. Three runs of the new check on GitHub are green, with no case that was red and then green.

Write in the pull request: the count before and after, "diff: empty", the two planted faults, the seconds before and after from `gate-seconds` (`corrected`). When a case had to change to run faster, name it and say why it still finds the same fault.

## Not a repair
A longer time limit of a test, `retry`, `quarantine`, `full_only` or `unit.slow`, fewer seeds or widths, a case that is now only in the night, `split.on` changed to hide a number, a change of `scripts/guard/`. When 5 minutes cannot be met without one of these: say so, with the numbers, and stop. That is a decision for Pedro.
