"""The parts of a desktop app (step AR-18.1 and after): what each look that draws them must hold in its files. What they do: tests/lib-hang.spec.ts, lib-toolbar.spec.ts, lib-long-form.spec.ts, lib-combobox.spec.ts, lib-tag.spec.ts, lib-multiselect.spec.ts, lib-top-bar.spec.ts, lib-side-nav.spec.ts, lib-breadcrumbs.spec.ts, lib-many-tabs.spec.ts, lib-pagination.spec.ts, lib-dialog.spec.ts, lib-side-panel.spec.ts, lib-waiting.spec.ts, lib-work-table.spec.ts, lib-pick-rows.spec.ts, lib-table-bar.spec.ts, lib-state.spec.ts, lib-help-button.spec.ts, lib-split-button.spec.ts, lib-right-click.spec.ts, lib-field-extras.spec.ts, lib-number-field.spec.ts, lib-switch-field.spec.ts, lib-tag-field.spec.ts, lib-date-range.spec.ts, lib-button-group.spec.ts, lib-time-field.spec.ts, lib-commands.spec.ts, lib-tour.spec.ts, lib-table-in-levels.spec.ts, lib-filter-rules.spec.ts, lib-floating-button.spec.ts, lib-two-lists.spec.ts, lib-comments.spec.ts, lib-large-picture.spec.ts, lib-machine-mark.spec.ts, lib-old-notes.spec.ts, lib-any-colour.spec.ts, lib-month.spec.ts, lib-date.spec.ts, lib-stars.spec.ts, lib-at-name.spec.ts, lib-text-editor.spec.ts, lib-foot-bar.spec.ts, lib-picture-row.spec.ts, lib-chart.spec.ts, lib-plan.spec.ts, lib-qr-code.spec.ts, lib-doors.spec.ts, lib-compare.spec.ts, lib-stage.spec.ts, lib-handles.spec.ts, lib-undo.spec.ts, lib-file-preview.spec.ts, lib-page-strip.spec.ts, lib-signature.spec.ts, lib-pick-in-levels.spec.ts, lib-product-menu.spec.ts, lib-range-slider.spec.ts, lib-edit-in-place.spec.ts, lib-upload.spec.ts, lib-page-head.spec.ts, lib-form-steps.spec.ts, lib-tree.spec.ts, lib-two-panes.spec.ts, lib-large-number.spec.ts, lib-history.spec.ts, lib-small-question.spec.ts, lib-open-rows.spec.ts, lib-own-columns.spec.ts, lib-cells-to-edit.spec.ts, lib-huge-table.spec.ts, lib-list-to-select.spec.ts, lib-message-to-close.spec.ts, lib-app-message.spec.ts, lib-error-page.spec.ts, lib-used-space.spec.ts. What a look does not draw yet: test_undrawn.py."""
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "gallery"))
import board_each  # noqa: E402
PLAN = UI.parent / "docs" / "plans" / "ar-18"
PARTS = board_each.order(UI)["desk"]
DRAWN = sorted(f.parent for f in UI.glob("*/*/desk.css"))      # none today: rcl had the last one until AR-21.7, and the base draws all of these parts. A look may bring one, and then it holds what stands here
bare = lambda text: re.sub(r"/\*.*?\*/", "", text, flags=re.S)
code = lambda name: re.sub(r"^\s*//.*$|\s//.*$|/\*\*.*?\*/", "", (UI / "lib" / name).read_text("utf-8"), flags=re.M | re.S)



def twice(css: str) -> dict:
    """Each class that begins a rule alone in more than one section: two parts then have one drawing. What stands before the first section is shared."""
    found = {}
    for at, section in enumerate(css.split("/* ---- ")[1:]):
        for name in re.findall(r"(?:^|[};/]\s*)\.(d-[\w-]+) \{", section, flags=re.M):
            found.setdefault(name, set()).add(at)
    return {name: len(at) for name, at in found.items() if len(at) > 1}


class Desk(unittest.TestCase):
    def test_the_page_is_current_and_asks_for_nothing(self):
        for build, name in (("build.py", "desk.html"), ("build-2.py", "tools-form.html"), ("build-3.py", "tag-pick.html"), ("build-4.py", "many-bar.html"), ("build-5.py", "side-crumbs.html"), ("build-6.py", "tabs-pages.html"), ("build-7.py", "dialog-panel.html"), ("build-8.py", "waiting.html"), ("build-9.py", "work-table.html"), ("build-10.py", "pick-rows.html"), ("build-11.py", "table-facts.html"), ("build-12.py", "state.html"), ("build-13.py", "help-split.html"), ("build-14.py", "right-field.html"), ("build-15.py", "number-switch.html"), ("build-16.py", "choice-tags.html"), ("build-18.py", "from-to.html"), ("build-19.py", "edit-files.html"), ("build-20.py", "order-steps.html"), ("build-21.py", "tree-panes.html"), ("build-22.py", "ask-open.html"), ("build-23.py", "cells-columns.html"), ("build-24.py", "huge-list.html"), ("build-26.py", "order-count.html"), ("build-27.py", "people-notes.html"), ("build-29.py", "notes-grey.html"), ("build-28.py", "messages.html"), ("build-31.py", "answer-time.html"), ("build-33.py", "find-round.html"), ("build-34.py", "levels-rules.html"), ("build-35.py", "talk-pictures.html"), ("build-37.py", "main-lists.html"), ("build-36.py", "mark-notes.html"), ("build-38.py", "paint-stars.html"), ("build-39.py", "name-foot.html"), ("build-41.py", "day-report.html"), ("build-40.py", "picture-row.html"), ("build-43.py", "chart.html"), ("build-44.py", "bars.html"), ("build-45.py", "points.html"), ("build-46.py", "plan.html"), ("build-42.py", "phone-code.html"), ("build-17.py", "one-day.html"), ("build-32.py", "levels-products.html"), ("build-30.py", "no-page-space.html"), ("build-25.py", "numbers-history.html")):
            done = subprocess.run([sys.executable, str(PLAN / build), "--check"], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)
            page = (PLAN / name).read_text("utf-8")
            page = page.replace('<a href="https://mill.example/oats">', "<a>")      # the one link in the text of day-report.html: it asks for nothing until somebody presses it
            self.assertNotRegex(re.sub(r"http://www\\?.w3\\?.org/2000/svg", "", page), r"""(?:src|href)=["']?(?:https?:)?//|url\(["']?(?:https?:)?//|\bfetch\(|@import""")

    def test_a_drawing_has_the_colours_of_its_look_and_no_name_that_the_look_has_already(self):
        for look in DRAWN:
            css, tokens = bare((look / "desk.css").read_text("utf-8")), set(re.findall(r"(--[\w-]+):", (look / "design" / "tokens.css").read_text("utf-8") + (look / "components.css").read_text("utf-8")))
            self.assertNotRegex(css, r":[^;{}]*#(?!(?:000|fff)\b)[0-9a-fA-F]{3,8}\b|rgba?\(", look)
            self.assertEqual(sorted(set(re.findall(r"var\((--[\w-]+)\)", css)) - tokens - set(re.findall(r"(--[\w-]+):", css))), [], look)
            own, others = {n for n in re.findall(r"\.([a-z][\w-]*)", css)}, set()
            for f in look.glob("*.css"):
                if f.name != "desk.css":
                    others |= set(re.findall(r"\.([a-z][\w-]*)", bare(f.read_text("utf-8"))))
            self.assertEqual({n for n in own & others if n != "btn"}, set(), "the buttons in a box are those of the look; another name would draw over a part")

    def test_a_class_is_drawn_in_one_section(self):
        """The switch of a form took the name of the box of `progress`, and each bar got a circle."""
        for look in DRAWN:
            self.assertEqual(twice((look / "desk.css").read_text("utf-8")), {}, look)
        text = (PLAN / "desk-by-hand.css").read_text("utf-8")      # that of rcl, as it was
        self.assertEqual(twice(text), {})
        self.assertEqual(twice(text + "/* ---- Planted ---- */\n.d-way { width: 52px; }"), {"d-way": 2})

    def test_the_place_is_of_the_library_and_not_of_the_look(self):
        for name in ("hang.css", "toolbar.css", "form.css", "combobox.css", "multiselect.css", "top-bar.css", "side-nav.css", "breadcrumbs.css", "many-tabs.css", "pagination.css", "dialog.css", "side-panel.css", "waiting.css", "plan.css", "progress.css", "work-table.css", "act-on-many.css", "table-bar.css", "record-facts.css", "split-button.css", "right-click.css", "field-extras.css", "number-field.css", "tag-field.css", "date-range.css", "range-slider.css", "edit-in-place.css", "upload.css", "page-head.css", "form-steps.css", "tree.css", "two-panes.css", "open-rows.css", "own-columns.css", "cells-to-edit.css", "huge-table.css", "list-to-select.css", "move-by-hand.css", "count.css", "person.css", "cut-words.css", "several-notes.css", "grey-forms.css", "message-to-close.css", "app-message.css", "button-group.css", "time-field.css", "commands.css", "tour.css","pick-in-levels.css", "product-menu.css", "error-page.css", "table-in-levels.css", "filter-rules.css", "floating-button.css", "two-lists.css", "comments.css", "large-picture.css", "machine-mark.css", "old-notes.css", "any-colour.css", "stars.css", "at-name.css", "text-editor.css", "foot-bar.css", "picture-row.css", "chart.css", "qr-code.css", "doors.css", "compare.css", "stage.css", "handles.css", "undo.css", "file-preview.css", "page-strip.css", "signature.css", "month.css", "date.css", "used-space.css", "large-number.css", "history.css"):
            self.assertNotRegex(bare((UI / "lib" / name).read_text("utf-8")), r"(?:^|[\s;{])(?:color|background[\w-]*|border[\w-]*|box-shadow|font[\w-]*|transition|animation)\s*:")
        for look in DRAWN:
            for rule in re.findall(r"\.d-(?:box|menu|note|tip|picks|sure|cols|amiss)\b[^{}]*\{([^{}]*)\}", bare((look / "desk.css").read_text("utf-8"))) + re.findall(r"\.d-(?:under|mid|say|side)\[popover\] \{([^{}]*)\}", bare((look / "desk.css").read_text("utf-8"))):
                self.assertNotRegex(rule, r"(?:^|[\s;])(?:position|inset|left|top|right|bottom|max-height|overflow|margin)\s*:", look)

    def test_the_library_makes_no_node_writes_no_word_and_stores_nothing(self):
        for name in ("hang.js", "calendar.js", "message.js", *(f"{p}.js" for p in PARTS if p not in ("nothing-here", "record-facts", "state", "large-number", "stack", "grid", "prose"))):
            for word in ("createElement", "className", "classList", "innerHTML", "Storage", "setInterval", "history."):
                self.assertNotIn(word, code(name), name)

    def test_a_tooltip_holds_words_alone(self):
        """In the bare markup and in each good example; the bad example has the link."""
        has = lambda text: re.search(r'<[a-z]+ data-part="tooltip"[^>]*>[^<]*<(?!/div)', text)
        self.assertTrue(has((UI / "lib" / "parts" / "tooltip.bad-link.html").read_text("utf-8")), "the test finds one")
        for f in [*(UI / "lib" / "parts").glob("*.html"), PLAN / "desk.html"]:
            if ".bad-" not in f.name:
                self.assertIsNone(has(f.read_text("utf-8")), f.name)


if __name__ == "__main__":
    unittest.main()
