"""The words of the site: a person reads "component" and "theme". In the code a component is a `part` and a theme is a `look`, and there the names stay.

`faults(text)` names each "part" or "look" that a person would read as one of those two. English keeps its own: "a part of the page", "a person looks for".
`changed(text)` puts the two words in. The page of the changelog needs it: an old entry stays in its file as it was written.
"""
import re
from functools import lru_cache

# a name in code is no word: `draw(part)`, data-part, "look" as a value, tabs.part.html, --look, <part>
CODE = r"""`[^`]*`|\b\w+\([^()]*\)|"[\w-]+"|<[^<>]*>|--[\w-]+|\w+(?:[-/_.]+\w+)+|[\w-]+=(?=\S)|[\w-]+:(?=[\w"'])"""
# "look" as something that one does
VERB_AFTER = r"(?:at|for|like|up|through|round|into|ahead|alike|as|back|away|out|the same|different|right|good|once|soon|broken|disabled|grey|odd)\b"
VERB = r"\b(?:(?:it|one|app|he|she|person|who|nobody|somebody|ear|this|that|text|page|which|what|everything|nothing) looks|look here|(?:to|not|cannot|can|must|they|you|we|I|people|words|buttons) look)\b"
# "part 3" is a chapter; "in part" and "take part" are English
PART = r"(?<!\bin )(?<!\btake )(?<!\btakes )(?<!\bmost )(?P<part>\bparts?\b)(?! \d)(?! of (?!the library|armory|a look|a theme|the kit|its own|their own)| did not load)"
LOOK = rf"(?P<look>\blooks?\b)(?! {VERB_AFTER})"
WORD = re.compile(rf"(?P<code>{CODE})|(?P<verb>{VERB})|{PART}|{LOOK}", re.I)
SAY = {"part": "component", "parts": "components", "look": "theme", "looks": "themes"}


@lru_cache(None)  # the menu stands on each page
def faults(text: str) -> tuple:
    return tuple(text[max(0, m.start() - 40):m.end() + 30].strip() for m in WORD.finditer(text) if m["part"] or m["look"])


@lru_cache(None)
def changed(text: str) -> str:
    def one(m):
        if not (word := m["part"] or m["look"]):
            return m[0]
        new = SAY[word.lower()]
        return new[0].upper() + new[1:] if word[0].isupper() else new
    return WORD.sub(one, text)
