"""The groups of the parts: a field of each contract, by what a person does with the part and not by its folder. The names and the order: lib/groups.json. Why these: docs/plans/ds-groups/README.md."""
import json
import unittest
from pathlib import Path

LIB = Path(__file__).resolve().parent / "lib"


def once(pairs: list) -> dict:
    """A key that stands two times in a file is a fault: a reader takes the last one and says nothing."""
    names = [k for k, _ in pairs]
    if twice := {n for n in names if names.count(n) > 1}:
        raise ValueError(f"two times: {', '.join(sorted(twice))}")
    return dict(pairs)


def faults(groups: dict, contracts: dict) -> list:
    """contracts: { part: contract }"""
    out = [f"{part}: its group is {c.get('group')!r}, and groups.json does not have it" for part, c in contracts.items() if not isinstance(c.get("group"), str) or c["group"] not in groups]
    return out + [f"{g}: no part is in this group" for g in groups if g not in [c.get("group") for c in contracts.values()]]


class Groups(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.groups = json.loads((LIB / "groups.json").read_text("utf-8"), object_pairs_hook=once)
        cls.contracts = {f.stem: json.loads(f.read_text("utf-8"), object_pairs_hook=once) for d in ("parts", "instruments") for f in sorted((LIB / d).glob("*.json")) if not f.name.endswith(".guide.json")}

    def test_each_part_has_one_known_group_and_each_group_has_parts(self):
        self.assertGreater(len(self.contracts), 60)
        self.assertEqual(faults(self.groups, self.contracts), [])

    def test_there_are_six_to_nine_groups_each_with_a_name_of_its_own(self):
        self.assertIn(len(self.groups), range(6, 10))
        self.assertEqual(len(set(self.groups.values())), len(self.groups))

    def test_each_planted_fault_is_found(self):
        part = lambda **c: {**self.contracts, "tabs": c}
        self.assertIn("tabs", faults(self.groups, part(part="tabs"))[0])
        self.assertIn("'form'", faults(self.groups, part(group="form"))[0])
        self.assertIn("['music', 'inputs']", faults(self.groups, part(group=["music", "inputs"]))[0])
        self.assertIn("empty", faults({**self.groups, "empty": "Empty"}, self.contracts)[0])
        with self.assertRaises(ValueError):
            json.loads('{"group": "music", "group": "inputs"}', object_pairs_hook=once)


if __name__ == "__main__":
    unittest.main()
