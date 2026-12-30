"""What a look does not draw yet (ui/lib/undrawn.json): the one list, and it only gets shorter. Each look and the starter draws each part of ui/lib/parts/, or stands in the list with it."""
import json
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "gallery"))
import board_each  # noqa: E402
ORDER = json.loads((UI / "gallery" / "board.json").read_text("utf-8"))
FOLDERS = {n: UI / "fronts" / n for n in ORDER["looks"]} | {n: UI / "concepts" / n for n in [*ORDER["concepts"], *ORDER["starters"]]}
PARTS = {f.stem: json.loads(f.read_text("utf-8")) for f in (UI / "lib" / "parts").glob("*.json") if not f.name.endswith(".guide.json")}
OTHERS = {n for n in FOLDERS if n != "rcl"}

# How the list began: step -> what came with it, and the looks that did not draw it on that day. A new slice adds a line for its own new parts and states, also when they stand in ui/each/. A look that draws a part goes out of the list and out of its line here, in the same pull request, so a line can only get shorter.
BEGAN = {"AR-32": ({"stack", "grid", "prose"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.1": ({"*.dense", "menu", "popover", "tooltip"}, OTHERS), "AR-18.2": ({"form", "toolbar"}, OTHERS), "AR-18.3": ({"combobox", "tag"}, OTHERS), "AR-18.4": ({"multiselect", "top-bar"}, OTHERS), "AR-18.5": ({"breadcrumbs", "side-nav"}, OTHERS), "AR-18.6": ({"many-tabs", "pagination"}, OTHERS), "AR-18.7": ({"dialog", "side-panel"}, OTHERS), "AR-18.8": ({"progress", "waiting"}, OTHERS), "AR-18.9": ({"nothing-here", "work-table"}, OTHERS), "AR-18.10": ({"act-on-many", "pick-rows"}, OTHERS), "AR-18.11": ({"record-facts", "table-bar"}, OTHERS), "AR-18.12": ({"state"}, OTHERS), "AR-18.13": ({"help-button", "split-button"}, OTHERS), "AR-18.14": ({"field-extras", "right-click"}, OTHERS), "AR-18.15": ({"number-field", "switch-field"}, OTHERS), "AR-18.16": ({"tag-field"}, OTHERS), "AR-18.18": ({"date-range", "range-slider"}, OTHERS), "AR-18.19": ({"edit-in-place", "upload"}, OTHERS), "AR-18.20": ({"form-steps", "page-head"}, OTHERS), "AR-18.21": ({"tree", "two-panes"}, OTHERS), "AR-18.22": ({"open-rows", "small-question"}, OTHERS), "AR-18.23": ({"cells-to-edit", "own-columns"}, OTHERS), "AR-18.24": ({"huge-table", "list-to-select"}, OTHERS), "AR-18.26": ({"count", "move-by-hand"}, OTHERS), "AR-18.27": ({"cut-words", "person"}, OTHERS), "AR-18.29": ({"grey-forms", "several-notes"}, OTHERS), "AR-18.32": ({"pick-in-levels", "product-menu"}, OTHERS), "AR-18.31": ({"button-group", "time-field"}, OTHERS), "AR-18.33": ({"commands", "tour"}, OTHERS), "AR-23.1": ({"compare", "doors"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-23.2": ({"file-preview"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-23.3": ({"stage"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-23.4": ({"handles"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-23.6": ({"undo"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-23.5": ({"page-strip", "signature"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.46": ({"plan"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.43": ({"chart"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.41": ({"text-editor"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.42": ({"qr-code"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-28": ({"menu-bar", "one-time-code", "skip-link"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-31": ({"code-block"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-33": ({"message-field", "message-list"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.40": ({"picture-row"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.39": ({"at-name", "foot-bar"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.17": ({"date", "month"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.38": ({"any-colour", "stars"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.35": ({"comments", "large-picture"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.34": ({"filter-rules", "table-in-levels"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.37": ({"floating-button", "two-lists"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.36": ({"machine-mark", "old-notes"}, OTHERS - {"esc", "portfolio", "grv"}), "AR-18.28": ({"app-message", "message-to-close"}, OTHERS), "AR-18.30": ({"error-page", "used-space"}, OTHERS), "AR-18.25": ({"history", "large-number"}, OTHERS)}
# What went out of those lines: step -> the parts that the base draws since then (ui/lib/draw/), and the looks that have a theme.css for it. A new row of the base adds its line
WENT = {"AR-21.2": ({"count", "cut-words", "large-number", "nothing-here", "person", "record-facts", "state", "tag"}, {"esc", "portfolio", "grv"}), "AR-21.3": ({"button-group", "split-button", "menu", "popover", "tooltip", "dialog", "help-button", "right-click", "several-notes", "side-panel", "small-question", "toolbar"}, {"esc", "portfolio", "grv"}),
        # the parts of a form. field, select, checkbox, radio and search were drawn in all looks before there was a list
        "AR-21.4": ({"form", "combobox", "multiselect", "tag-field", "number-field", "field-extras", "switch-field", "range-slider", "date-range", "time-field", "upload", "edit-in-place", "form-steps"}, {"esc", "portfolio", "grv"}),
        "AR-21.5": ({"act-on-many", "cells-to-edit", "history", "huge-table", "open-rows", "own-columns", "pagination", "pick-rows", "table-bar", "work-table"}, {"esc", "portfolio", "grv"}),
        # the parts of the frame
        "AR-21.6": ({"top-bar", "side-nav", "breadcrumbs", "many-tabs", "page-head", "product-menu", "commands", "tree", "list-to-select", "move-by-hand", "two-panes", "pick-in-levels", "tour"}, {"esc", "portfolio", "grv"}),
        # how it goes
        "AR-21.7": ({"progress", "waiting", "grey-forms", "message-to-close", "app-message", "error-page", "used-space"}, {"esc", "portfolio", "grv"}),
        # all of it: these have one theme.css and no drawing of their own. Not "*.dense": the dense size is a number of the base, as in esc
        "AR-24.8": ({n for names, _ in BEGAN.values() for n in names} - {"*.dense"}, {"academy", "fantasy", "tube"})}
# drawn in all looks before there was a list: such a part never comes in, only a new state of it (as "tabs.more")
OLD = set("alert button card checkbox choice contents continue copy danger disclosure drawer edit-list field fit gallery grouped-list hidden-controls link long-press pager questions radio reader row search select sheet slider switch table tabs theme tick-row tiles toast wide".split())


def faults(listed: dict, drawn) -> list:
    """What is wrong with a list. drawn(look, name): is it in the folder of the look?"""
    out, began = [], {(look, name) for names, looks in BEGAN.values() for name in names for look in looks} - {(look, name) for names, looks in WENT.values() for name in names for look in looks}
    here = {(look, n) for look, names in listed.items() for n in names}
    out += [f"{look}, {n}: it went out of the list, so it goes out of BEGAN too: else it could come back with nobody asked" for look, n in sorted(began - here)]
    for look, names in listed.items():
        out += [f"{look}: no such look"] if look not in FOLDERS else []
        out += [f"{look}, {n}: two times" for n in set(names) if names.count(n) > 1]
        for n in names:
            part, _, state = n.partition(".")
            if n in OLD:
                out.append(f"{look}, {n}: it was drawn, and stays drawn")
            elif (look, n) not in began:
                out.append(f"{look}, {n}: the list only gets shorter")
            if not (part in PARTS and (not state or state in PARTS[part]["states"]) or part == "*" and any(state in p["states"] for p in PARTS.values())):
                out.append(f"{look}, {n}: no part and no state of a contract")
    for look in FOLDERS:
        for part in PARTS:
            if drawn(look, part) == (part in listed.get(look, [])):
                out.append(f"{look}, {part}: " + ("it is drawn, so it goes out of the list" if drawn(look, part) else "it is not drawn, and the list does not say so"))
    return out


LIST = board_each.undrawn(UI)  # with the looks that a component names in its own file
BASED = {f.stem for f in (UI / "lib" / "draw").glob("*.css")} - {"names"}
there = lambda look, part: (FOLDERS[look] / "markup" / f"{part}.html").is_file() or part in BASED and (FOLDERS[look] / "theme.css").is_file()


class Undrawn(unittest.TestCase):
    def test_each_look_and_the_starter_draws_each_part_or_is_in_the_list(self):
        self.assertEqual(faults(LIST, there), [])

    def test_the_dense_size_is_drawn_or_is_in_the_list(self):
        for look, folder in FOLDERS.items():
            css = "".join(f.read_text("utf-8") for f in folder.glob("*.css"))
            self.assertNotEqual('[data-size="dense"]' in css, "*.dense" in LIST.get(look, []), look)

    def test_planted_the_list_gets_longer(self):
        more = lambda look, name: {**LIST, look: [*LIST.get(look, []), name]}
        self.assertEqual(faults(more("rcl", "menu"), there), ["rcl, menu: the list only gets shorter", "rcl, menu: it is drawn, so it goes out of the list"])
        self.assertIn("esc, tabs: it was drawn, and stays drawn", faults(more("esc", "tabs"), lambda look, part: there(look, part) and (look, part) != ("esc", "tabs")))
        self.assertEqual(faults(more("esc", "tabs.chosen"), there), ["esc, tabs.chosen: the list only gets shorter"])
        self.assertIn("esc, menu.sleepy: no part and no state of a contract", faults(more("esc", "menu.sleepy"), there))

    def test_planted_a_part_goes_and_nobody_says_so(self):
        self.assertEqual(faults(LIST, lambda look, part: there(look, part) and (look, part) != ("ram", "tick-row")), ["ram, tick-row: it is not drawn, and the list does not say so"])
        self.assertEqual(faults({**LIST, "ram": [n for n in LIST["ram"] if n != "menu"]}, there), ["ram, menu: it went out of the list, so it goes out of BEGAN too: else it could come back with nobody asked", "ram, menu: it is not drawn, and the list does not say so"])

    def test_no_old_part_was_left_out_here(self):
        self.assertEqual(set(PARTS) - OLD, {n for names, _ in BEGAN.values() for n in names if n[0] != "*"})


if __name__ == "__main__":
    unittest.main()
