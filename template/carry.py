#!/usr/bin/env python3
"""Puts into template/files/ what a new product gets from other folders of the toolkit. Python 3.11+, standard library.

    carry.py             write the files. Run it after a change in guard/, gate/, board/, release/, design/design-baselines.yml,
                         ui/lib/, ui/fronts/, engines/ or of the version in package.json, and commit what it wrote
    carry.py --check     write nothing; exit 1 with the name of each file that is old, missing or too many
    carry.py --locks     first make the lock files of npm again (needs the network): after a change of
                         template/files/package.json.jinja, or of `dependencies` in package.json

Why copies: `copier copy` then runs no script of ours, so it needs no `--trust`, and no person has to say yes to a program that
nobody has read. Why no symlinks: Git for Windows writes a file with a path in it in their place.
The commit in each lock.json is the one that copier renders; test_template.py says that the copies are equal to their source there.
"""
import concurrent.futures
import json
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES, HTML = ROOT / "template" / "files", ROOT / "template" / "html"
sys.dont_write_bytecode = True
for folder in ("guard", "release", "template", "ui", "ui/gallery"):
    sys.path.insert(0, str(ROOT / folder))
import install  # noqa: E402
import release  # noqa: E402
import take  # noqa: E402
import tasks  # noqa: E402
from board_still import dress  # noqa: E402

COMMIT = "{{ _copier_conf.vcs_ref_hash }}"
APP, SITE = ("{% if kind == '" + k + "' %}.{% endif %}/" for k in ("app", "site"))
LOOKED = "{%% if kind in ['app', 'site'] and look == '%s' %%}look{%% endif %%}/"          # the folder look/ of one look
ENGINES = APP + "{% if engines %}engines{% endif %}/"
WHOLE = ("scripts", ".claude", APP + "lib", ENGINES, SITE + "lib")                      # all in these folders comes from here
LOCKS = {"page": (["kind=page"], "kind == 'page' and 'android' not in targets"),
         "page-android": (["kind=page", "targets=[web, android]"], "kind == 'page' and 'android' in targets"),
         "app": (["kind=app"], "kind == 'app' and 'android' not in targets"),
         "app-android": (["kind=app", "targets=[web, android]"], "kind == 'app' and 'android' in targets"),
         "site": (["kind=site"], "kind == 'site'")}


def only(condition, name):
    return "{% if " + condition + " %}" + name + "{% endif %}"


def body(path):
    return path.read_bytes().replace(b"\r\n", b"\n") if path.suffix not in (".woff2", ".png") else path.read_bytes()


def lock_json(path, files):
    return (json.dumps({"repo": take.REPO, "path": path, "commit": COMMIT, "files": files}, indent=2) + "\n").encode()


def guard_files():
    """What guard/install.py writes in a repo that has nothing yet and whose tests are short."""
    files = {**install.FILES, install.GATE_FLOW: install.ONE_JOB}
    out = {n: body(p) for n, p in {**files, **install.SEEDS, **install.GITLEAKS}.items()}
    settings = install.merge_settings({}, install.read_json(install.HERE / "settings.json"))
    out[install.SETTINGS] = (json.dumps(settings, indent=2) + "\n").encode()
    lock = {"toolkit": install.version(), "files": {n: install.guard.digest(p.read_bytes()) for n, p in sorted(files.items())}}
    out[install.guard.LOCK] = (json.dumps(lock, indent=2) + "\n").encode()
    return out


def release_files():
    """A site has no release. The condition is on the last folder: scripts/guard/ is for each kind."""
    return {n.replace("scripts/release/", "scripts/" + only("kind != 'site'", "release") + "/").replace("release.yml", only("kind != 'site'", "release.yml")):
            body(ROOT / "release" / src) for n, src in release.FILES.items()}


def libraries():
    lib = ROOT / "ui" / "lib"
    parts = ["core.js", *sorted(p.name for p in lib.glob("*.js") if p.name != "core.js"), "act-on-many.css", "any-colour.css", "app-message.css", "at-name.css", "breadcrumbs.css", "button-group.css", "cells-to-edit.css", "chart.css", "combobox.css", "compare.css", "commands.css", "comments.css", "count.css", "cut-words.css", "date-range.css", "date.css", "month.css", "edit-in-place.css", "error-page.css", "file-preview.css", "filter-rules.css", "floating-button.css", "foot-bar.css", "dialog.css", "field-extras.css", "form.css", "form-steps.css", "grey-forms.css", "doors.css", "hang.css", "history.css", "huge-table.css", "large-number.css", "large-picture.css", "lib.css", "list-to-select.css", "machine-mark.css", "many-tabs.css", "message-to-close.css", "move-by-hand.css", "multiselect.css", "number-field.css", "old-notes.css", "open-rows.css", "own-columns.css", "page-head.css", "page-strip.css", "pagination.css", "person.css", "plan.css", "pick-in-levels.css", "picture-row.css", "product-menu.css", "range-slider.css", "record-facts.css", "right-click.css", "several-notes.css", "side-nav.css", "signature.css", "side-panel.css", "split-button.css", "stage.css", "handles.css", "stars.css", "table-bar.css", "text-editor.css", "table-in-levels.css", "tag-field.css", "time-field.css", "toolbar.css", "top-bar.css", "tour.css", "tree.css", "two-lists.css", "two-panes.css", "undo.css", "upload.css", "used-space.css", "waiting.css", "work-table.css", *(f"{e.stem}.css" for e in sorted((ROOT / "ui" / "each").glob("*.json")) if (lib / f"{e.stem}.css").is_file())]
    out = {}
    for folder, names in ((APP, parts), (SITE, ["core.js", "art.js", "disclosure.js", "lib.css"])):
        got = {n: body(lib / n) for n in names}
        out |= {f"{folder}lib/{n}": b for n, b in got.items()}
        out[f"{folder}lib/lock.json.jinja"] = lock_json(take.PATH, {n: take.sha(b) for n, b in got.items()})
    return out


def engines():
    """Each engine under a name with its condition, and a lock that names those that were chosen."""
    folder, out, table = ROOT / "engines", {}, []
    for at in sorted(p for p in folder.iterdir() if (p / f"{p.name}.js").is_file()):
        for name in (f"{at.name}.js", f"{at.name}-native.js"):
            if (at / name).is_file():
                out[ENGINES + only(f"'{at.name}' in engines", name)] = body(at / name)
                table.append((at.name, name, take.sha(body(at / name))))
    rows = ",\n  ".join(json.dumps(row) for row in table)
    out[ENGINES + only("engines", "lock.json") + ".jinja"] = (
        "{%- set files = [\n  " + rows + "\n] -%}\n"
        f'{{\n  "repo": "{take.REPO}",\n  "path": "{take.ENGINES}",\n  "commit": "{COMMIT}",\n  "files": {{\n'
        '{%- for engine, name, sha in files if engine in engines %}\n    "{{ name }}": "{{ sha }}"{{ "" if loop.last else "," }}{% endfor %}\n  }\n}\n').encode()
    return out


def looks():
    """Each look of ui/fronts/ as the folder look/ of an app or a site, and the colour names of a site."""
    out = {}
    for front in sorted(p.parent for p in (ROOT / "ui" / "fronts").glob("*/app.toml")):
        name = front.name
        files = tasks.look_files(name, {p.relative_to(front).as_posix(): body(p) for p in sorted(front.rglob("*")) if p.is_file()}, lambda n: body(ROOT / n).decode(), [p.relative_to(ROOT).as_posix() for p in (ROOT / "ui/lib").rglob("*")])
        out |= {LOOKED % name + n: b for n, b in files.items()}
        out[LOOKED % name + "lock.json.jinja"] = lock_json(f"ui/fronts/{name}", {n: take.sha(b) for n, b in sorted(files.items())})
        roles = json.loads((front / "roles.json").read_text(encoding="utf-8"))
        names = {"ground": tasks.GROUND.get(name, roles["ground"]), "text": roles["text"], "quiet": roles["text"], "accent": roles["accent"], "line": roles["line"]}
        own = "".join(f"  --{mine}: var(--{its});\n" for mine, its in names.items() if mine != its)
        out[SITE + "src/" + only(f"look == '{name}'", "tokens.css")] = (
            f"/* The names that site.css uses, from look/look.css (the look `{name}`: colours, ground, type, light and dark). Yours. */\n:root {{\n{own}}}\n"
            "/* A look has the size of its app: a page to read is larger. */\nbody { font-size: 1.0625rem; line-height: 1.6; }\n").encode()
    fonts = ROOT / "ui" / "fronts" / "academy" / "fonts"            # the two of the plain style
    for name in ("dm-sans-latin-400-normal.woff2", "dm-sans-latin-600-normal.woff2", "OFL-DMSans.txt"):
        out[SITE + "src/" + only("look == 'none'", "fonts") + "/" + name] = body(fonts / name)
    return out


def drawn():
    """template/html/<look>/<part>.html: each part of the first page of an app in the drawing of the look. index.html.jinja includes them."""
    def flat(path):
        return re.sub(r"\s*\n\s*", "", path.read_text(encoding="utf-8"))
    out = {}
    for front in sorted(p.parent for p in (ROOT / "ui" / "fronts").glob("*/app.toml")):
        for bare in sorted((HTML / "bare").glob("*.html")):
            drawn = front / "markup" / bare.name
            # what the base draws has the one markup, with no class and as high as it is: buttons stand in a stack of the app
            out[f"{front.name}/{bare.name}"] = (f'    <div class="cell">{dress(flat(bare), flat(drawn))}</div>\n' if drawn.exists() else f'    <div class="stack">\n{bare.read_text(encoding="utf-8")}    </div>\n').encode()
    return out


def npm_locks(again):
    """package-lock.json of each kind, so that `npm ci` has nothing to look up. The versions change only with --locks."""
    out, mine = {}, json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    if again:
        with concurrent.futures.ThreadPoolExecutor() as pool:
            fresh = dict(zip(LOCKS, pool.map(resolve, (a for a, _ in LOCKS.values()))))
    for name, (_, condition) in LOCKS.items():
        path = only(condition, "package-lock.json") + ".jinja"
        if again:
            text = fresh[name]
        elif (FILES / path).is_file():
            text = (FILES / path).read_text(encoding="utf-8")
        else:
            sys.exit(f"carry.py: no lock file for {name}: run carry.py --locks")
        lock = json.loads(text)
        ours = lock["packages"]["node_modules/toolkit"]
        if ours.get("dependencies") != mine["dependencies"]:
            sys.exit("carry.py: `dependencies` of the toolkit changed: run carry.py --locks")
        ours["version"] = mine["version"]
        out[path] = (json.dumps(lock, indent=2, ensure_ascii=False) + "\n").encode()
    return out


def resolve(answers):
    """npm makes the lock from the package.json of this kind, with the toolkit at the newest commit of main."""
    import jinja2
    head = subprocess.run(["git", "ls-remote", "https://github.com/apcanario/toolkit", "refs/heads/main"], capture_output=True, text=True, check=True).stdout.split()[0]
    given = {"kind": "page", "targets": ["web"]} | {k: v.strip("[]").split(", ") if v[0] == "[" else v for k, v in (a.split("=") for a in answers)}
    text = jinja2.Environment().from_string((FILES / "package.json.jinja").read_text(encoding="utf-8")).render(
        name="carried", description="", look="none", engines=[], toolkit_dep=f"github:apcanario/toolkit#{head}", **given)
    with tempfile.TemporaryDirectory() as tmp:
        (pathlib.Path(tmp) / "package.json").write_text(text, encoding="utf-8")
        subprocess.run(["npm", "install", "--package-lock-only", "--no-fund", "--no-audit", "--loglevel=error"], cwd=tmp, check=True)
        lock = json.loads((pathlib.Path(tmp) / "package-lock.json").read_text(encoding="utf-8"))
    lock["packages"]["node_modules/toolkit"].pop("integrity", None)         # npm does not look at it for a git address
    return json.dumps(lock).replace(head, COMMIT).replace('"carried"', '"{{ name }}"')


def wanted(again=False):
    """{path in template/: bytes}"""
    files = {**guard_files(), **release_files(), **libraries(), **engines(), **looks(), **npm_locks(again),
             ".github/workflows/" + only("kind != 'engine'", "design-baselines.yml"): body(ROOT / "design" / "design-baselines.yml")}
    for name, data in files.items():
        if not name.endswith(".jinja"):
            continue
        assert b"{#" not in data, name
    return {**{f"files/{n}": b for n, b in files.items()}, **{f"html/{n}": b for n, b in drawn().items()}}


def there():
    """The files in the folders that only this script writes."""
    tops = [*(FILES / w for w in WHOLE), *FILES.glob("{% if kind in *look{% endif %}"), *(p for p in HTML.iterdir() if p.name != "bare")]
    return {p.relative_to(ROOT / "template").as_posix() for top in tops for p in top.rglob("*") if p.is_file() and "__pycache__" not in p.parts}


def main(argv):
    want = wanted("--locks" in argv)
    extra = sorted(there() - set(want))
    old = [n for n, b in want.items() if not (ROOT / "template" / n).is_file() or (ROOT / "template" / n).read_bytes() != b]
    if "--check" in argv:
        for name in old + extra:
            print(("OLD    " if name in want else "EXTRA  ") + name)
        print("run: python3 template/carry.py" if old or extra else f"OK: {len(want)} files, each as its source")
        return 1 if old or extra else 0
    for name in old:
        path = ROOT / "template" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(want[name])
    for name in want:
        if name.startswith("files/scripts/guard/") and name.endswith(".sh"):
            (ROOT / "template" / name).chmod(0o755)
    for name in extra:
        (ROOT / "template" / name).unlink()
    print(f"{len(want)} files: {len(old)} written, {len(extra)} removed")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
