"""How far each part is: one field, `status.state` of its guide; and the parts that are planned. The names and what they mean: lib/states.json. How to choose one: guide.md."""
import json
import re
import sys
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parent
sys.path.insert(0, str(UI / "gallery"))
import board_each  # noqa: E402
LIB = UI / "lib"
PLAN = UI.parent / "docs" / "plans" / "ar-17" / "README.md"


def faults(far: dict, guides: dict, undrawn: set, groups: dict, plan: str, plans: dict) -> list:
    """guides: { part: guide, or None when it has none }; plans: { a file that status.plan can name: its text }"""
    out, own = [], [s for s in far["states"] if s != "todo"]
    for part, guide in guides.items():
        state = ((guide or {}).get("status") or {}).get("state")
        if state not in own:
            out.append(f"{part}: write how far it is into `status.state` of {part}.guide.json: {', '.join(own)}. It is {state!r} (ui/guide.md)")
        elif state == "done" and part in undrawn:
            out.append(f"{part}: it is done, and lib/undrawn.json names a look that does not draw it")
        elif state == "progress" and part not in undrawn:
            out.append(f"{part}: it is in progress, and each look draws it: it is done, or it needs an update")
        elif state == "update" and not re.search(rf"\b{re.escape(part)}\b", plans.get(guide["status"].get("plan"), "")):
            out.append(f"{part}: it needs an update, and `status.plan` names no file that speaks of it")
    names = [c.get("part") for c in far["coming"]]
    out += [f"{n}: two times under coming" for n in sorted({n for n in names if names.count(n) > 1})]
    for c in far["coming"]:
        if set(c) != {"part", "group", "state", "is", "from"} or c["state"] != "todo" or c["group"] not in groups or not re.fullmatch(r"[a-z]+(?:-[a-z]+)*", c["part"]) or not c["is"]:
            out.append(f"{c.get('part')}: a planned part has a part, a group, the state todo, what it is, and the line that it comes from")
        elif not (row := re.search(rf'<a id="{re.escape(c["from"])}"></a>[^|]*\| (\w[^.|]*)', plan)) or row[1].strip() == "have":
            out.append(f"{c['part']}: the plan has no open line {c['from']!r}")
    return out


class States(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        read = lambda f: json.loads(f.read_text("utf-8"))
        cls.far, cls.groups, cls.plan = read(LIB / "states.json"), read(LIB / "groups.json"), PLAN.read_text("utf-8")
        cls.undrawn = {n for names in board_each.undrawn(LIB.parent).values() for n in names}
        contracts = [f for d in ("parts", "instruments") for f in sorted((LIB / d).glob("*.json")) if not f.name.endswith(".guide.json")]
        cls.plans = {f.relative_to(UI.parent).as_posix(): f.read_text("utf-8") for f in [UI / "product" / "BACKLOG.md", *(UI.parent / "docs" / "plans").rglob("*.md")]}
        cls.guides = {f.stem: read(g) if (g := f.with_name(f"{f.stem}.guide.json")).exists() else None for f in contracts}

    def of(self, far=None, **guides):
        return faults(far or self.far, {**self.guides, **guides}, self.undrawn, self.groups, self.plan, self.plans)

    def test_each_part_has_one_state_and_each_planned_part_a_line_of_the_plan(self):
        self.assertGreater(len(self.guides), 80)
        self.assertEqual(self.of(), [])

    def test_the_states_have_a_name_and_a_line_and_the_form_of_a_guide_has_the_same_ones(self):
        self.assertEqual(list(self.far["states"]), ["done", "update", "progress", "todo"])
        self.assertTrue(all(one["name"] and one["means"] for one in self.far["states"].values()))
        form = json.loads((UI / "guide.schema.json").read_text("utf-8"))["properties"]["status"]
        self.assertEqual(form["properties"]["state"]["enum"], ["done", "update", "progress"])
        self.assertIn("state", form["required"])

    def test_each_planted_fault_is_found(self):
        guide = lambda state: {"status": {"state": state}}
        waits = next(p for p in self.guides if p in self.undrawn)  # a part that a look does not draw
        for name, got, want in [
            ("no guide", self.of(tabs=None), "tabs: write how far"), ("no state", self.of(tabs={"status": {}}), "tabs: write how far"),
            ("an old word", self.of(tabs=guide("trial")), "'trial'"), ("a part with a contract that is only planned", self.of(tabs=guide("todo")), "'todo'"),
            ("done, and a look does not draw it", self.of(**{waits: guide("done")}), f"{waits}: it is done"),
            ("in progress, and each look draws it", self.of(tabs=guide("progress")), "tabs: it is in progress"),
            ("an update that nobody has planned", self.of(tabs=guide("update")), "tabs: it needs an update"),
            ("a planned part with no state", self.of({**self.far, "coming": [{k: v for k, v in self.far["coming"][0].items() if k != "state"}]}), "a planned part has"),
            ("a planned part of no plan", self.of({**self.far, "coming": [{**self.far["coming"][0], "from": "robot"}]}), "no open line 'robot'"),
            ("a line that the library has", self.of({**self.far, "coming": [{**self.far["coming"][0], "from": "checkbox"}]}), "no open line 'checkbox'"),
            ("two times", self.of({**self.far, "coming": self.far["coming"][:1] * 2}), "two times"),
        ]:
            with self.subTest(name):
                self.assertEqual(len(got), 1, got)
                self.assertIn(want, got[0])


if __name__ == "__main__":
    unittest.main()
