# The backlog of this repo: toolkit, armory and devops

**Each open item is one row of `items.csv`, best first.** The column `repo` says what it is for: `armory` is the library, whose source is `ui/` here; `toolkit` is all else: the checks, the template, the shared tools, the speed of all repos (devops).

- **Take one:** the first row with an empty `hold` whose `blocked_by` has no row any more. `needs_pedro`: his word comes first. `his_part`: what he does at the end.
- **Done:** delete the row in the same pull request.
- **Add one:** a new id, and always a `size`: S, M or L. The usage estimate follows from it. Know it better: add the column `usage`, in percent of a week.
- **`proof` says "code not checked":** the item comes from a note. Look first if it is still true.
- **`hold`** says why an item is not for now.

Why one table and not a file for each, as in the other repos: most of these items are small notes that wait until after the MVP of armory. The notes themselves stand in `docs/NEXT.md`; `ui/product/BACKLOG.md` is the public wish list of armory. A new item goes here.
