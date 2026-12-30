"""Where the drawing of an instrument is, for the tests that ask each look the same: in the files of the look, or in the base with a theme over it (ui/lib/draw/, AR-22)."""
import re
from pathlib import Path

UI = Path(__file__).resolve().parent
LIB = UI / "lib" / "instruments"
HAND = UI.parent / "docs" / "plans" / "ar-22" / "by-hand"      # the drawings by hand of the four, as they were. Their first comments say what each is made after
SIZE = r"(?<![\w-])(?:width|height|inset[\w-]*|top|left|right|bottom|position|touch-action|translate)\s*:"
bare = lambda css: re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def looks(sheet: str, parts) -> list[tuple[Path, dict[str, str], str, str]]:
    """(the folder of the instruments of a look, {part: its markup}, its css with no comment, the comment that says the model) of each look that draws them. sheet: the name of the file by hand."""
    found = []
    for folder in sorted(p.parent for p in UI.glob(f"*/*/instruments/{sheet}.css")):
        text = (folder / f"{sheet}.css").read_text("utf-8")
        found.append((folder, {p: (folder / f"{p}.html").read_text("utf-8") for p in parts}, bare(text), re.match(r"(?s)/\*.*?\*/", text)[0]))
    for theme in sorted(f for home in ("fronts", "concepts") for f in UI.glob(f"{home}/*/theme.css")):
        folder = theme.parent / "instruments"
        if (folder / f"{sheet}.css").exists():
            assert not any((UI / "lib" / "draw" / f"{p}.css").exists() for p in parts), f"{folder}: drawn two times"
            continue
        css = bare("\n".join((UI / "lib" / "draw" / f"{p}.css").read_text("utf-8") for p in parts))       # red when the base has no drawing of it
        said = bare(theme.read_text("utf-8"))
        of_theme = "\n".join(m[0] for m in re.finditer(r"[^{}]+\{[^{}]*\}", said) if any(f'[data-part="{p}"]' in m[0].split("{")[0] for p in parts))
        assert not any((folder / f"{p}.html").exists() for p in parts), f"{folder}: drawn two times"
        model = re.match(r"(?s)/\*.*?\*/", (HAND / theme.parent.name / f"{sheet}.css").read_text("utf-8"))[0]
        found.append((folder, {p: (LIB / f"{p}.html").read_text("utf-8") for p in parts}, css + "\n" + of_theme, model))
    return found


def held(css: str, name: str) -> list[str]:
    """The rules that give a place or a size to an element itself, and not to what is drawn in its ::before or ::after."""
    return [m[0].strip() for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css) if re.search(SIZE, m[2]) and any(re.search(rf'\[data-el="{name}"\][^\s>+~:]*(?::(?!:)[\w-]+)*\s*$', s) for s in m[1].split(","))]
