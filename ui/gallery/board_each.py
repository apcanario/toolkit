"""One file for each component: ui/each/<name>.json. It says what the lists of all components said before: board.json, undrawn.json, frame.css, page.css, board_places.css and the words of the search.
A line in one of those lists still works. A component stands in its file or in the lists, and not in both. The keys: ui/lib/README.md, "A new component"; the same reader for the checks: ui/each.mjs."""
import json
from pathlib import Path


def each(ui: Path) -> dict:
    """{component: what its file says}, from A to Z."""
    return {f.stem: json.loads(f.read_text("utf-8")) for f in sorted((ui / "each").glob("*.json"))}


def order(ui: Path) -> dict:
    """board.json, with the word of each component that has a file of its own."""
    said = json.loads((ui / "gallery" / "board.json").read_text("utf-8"))
    own = {n: e["word"] for n, e in each(ui).items()}
    if twice := set(own) & set(said.get("desk", {})):
        raise SystemExit(f"{', '.join(sorted(twice))}: it has a file in ui/each/, so it goes out of ui/gallery/board.json")
    return {**said, "desk": {**said.get("desk", {}), **own}} if own else said


def undrawn(ui: Path) -> dict:
    """{look: what it does not draw yet}: lib/undrawn.json, and the looks that a component names in its own file."""
    path = ui / "lib" / "undrawn.json"
    looks = json.loads(path.read_text("utf-8"))["looks"] if path.exists() else {}
    for name, own in each(ui).items():
        for look in own.get("undrawn", []):
            looks[look] = [*looks.get(look, []), name]
    return looks


def tiles(ui: Path) -> str:
    """The height of a tile on the board, beside those of frame.css."""
    return "".join(f'[data-board-tiles] > [data-item="{n}"] {{ min-height: {e["tile"]}px; }}\n' for n, e in each(ui).items() if "tile" in e)


def compared(ui: Path) -> str:
    """In the view of one part a component of a desktop app is not narrower than on the smallest phone, as those in page.css. `one`: the height of its tile there, when that is not the usual one."""
    return "".join(f'[data-compare][data-compare="{n}"] #compare-list {{ grid-template-columns: repeat(auto-fill, minmax(min(100%, 288px), 1fr)); }}\n' + (f'[data-compare="{n}"][data-compare] .one {{ height: {e["one"]}px; }}\n' if "one" in e else "") for n, e in each(ui).items())


def places(ui: Path) -> str:
    """board_places.css, and the place of a component in its tile when the usual one does not do."""
    return (ui / "gallery" / "board_places.css").read_text("utf-8") + "".join(f'[data-place="{n}"] {{ {e["place"]} }}\n' for n, e in each(ui).items() if "place" in e)
