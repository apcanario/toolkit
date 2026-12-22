#!/usr/bin/env python3
"""Shared pure-stdlib extractors for narrative/ledger.py and narrative/factgate.py.

Extracts verbatim spans and normalized keys for:
- URLs
- dates (ISO and English month forms)
- quoted strings
- numbers with optional measured units
- proper names (mid-sentence capitalized phrases, CamelCase, acronyms, non-common sentence-initial names)
- verbatim sentences (never rewritten)
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from decimal import Decimal

MONTHS: dict[str, int] = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

WEEKDAYS = {
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
    "mon", "tue", "tues", "wed", "thu", "thur", "thurs", "fri", "sat", "sun",
}

MONTH_CAP_RE = (
    r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|"
    r"Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
)

URL_RE = re.compile(r"https?://[^\s<>\"'`\])]+")

ISO_DATE_RE = re.compile(r"\b((?:19|20)\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?:\b|(?=T\d{2}:))")
DMY_DATE_RE = re.compile(
    rf"\b([1-9]|[12]\d|3[01])(?:st|nd|rd|th)?\s+({MONTH_CAP_RE})\.?,?\s+((?:19|20)\d{{2}})\b"
)
MDY_DATE_RE = re.compile(
    rf"\b({MONTH_CAP_RE})\.?\s+([1-9]|[12]\d|3[01])(?:st|nd|rd|th)?,?\s+((?:19|20)\d{{2}})\b"
)
ISO_YM_RE = re.compile(r"\b((?:19|20)\d{2})-(0[1-9]|1[0-2])\b(?!-\d{2})")
MY_DATE_RE = re.compile(rf"\b({MONTH_CAP_RE})\.?\s+((?:19|20)\d{{2}})\b")
DM_DATE_RE = re.compile(rf"\b([1-9]|[12]\d|3[01])(?:st|nd|rd|th)?\s+(?:of\s+)?({MONTH_CAP_RE})\b")
MD_DATE_RE = re.compile(
    rf"\b({MONTH_CAP_RE})\.?\s+([1-9]|[12]\d|3[01])(?:st|nd|rd|th)?\b(?![.,:/-]?\d|\s*%)"
)
YEAR_RE = re.compile(r"(?<![\w.,/$€£-])((?:19|20)\d{2})(?![\w%]|[.,]\d)")

# An apostrophe is not a quote: a single quote opens only before a word and after a non-word, never
# in an elision ('90s, 'til, rock 'n' roll); inside, a mark between two letters is an apostrophe.
_ELISION = r"(?!\d\ds\b|(?i:n|til|em|tis|twas|cause|bout|round)\b)"
SINGLE_QUOTE = (
    rf"(?<![\w'’])'{_ELISION}(?=[^\W_])(?:[^'‘\n]|(?<=\w)'(?=\w))+(?<=[^\s'])'(?![\w'])"
    rf"|(?<!\w)‘{_ELISION}(?=\S)(?:[^‘’\n]|(?<=\w)’(?=\w))+(?<=\S)’(?!\w)"
)
QUOTE = (
    r'"[^"\n]+"|“[^”\n]+”|„[^„“”"\n]+[“”"]|«[^«»\n]+»|»[^«»\n]+«|‹(?=[^\s‹›])[^‹›\n]*[^\s‹›]›|'
    + SINGLE_QUOTE
)
QUOTE_RE = re.compile(QUOTE)
# The same marks over a line end. A straight mark must sit against the words, so that a stray inch
# sign or an unclosed quote does not pair with a later one.
WRAPPED_QUOTE_RE = re.compile(
    r'(?<![\w"])"(?=[^\s"])[^"]+(?<=\S)"(?![\w"])|'
    + QUOTE.split("|", 1)[1].replace("\\n]", "]")
)
QUOTE_OPENERS = "\"“„«»‹'‘"
# Four words or more in italics read as speech or a citation; less is emphasis.
ITALIC_QUOTE_RE = re.compile(
    r"(?<![*\w\\])\*(?=[^\s*])([^*\n]+)(?<=\S)\*(?![*\w])|(?<![_\w\\/])_(?=[^\s_])([^_\n]+)(?<=\S)_(?![_\w])"
)
ITALIC_QUOTE_WORDS = 4
BLOCKQUOTE_RE = re.compile(r"^\s*(?:>\s?)+")
CALLOUT_RE = re.compile(r"^\[!\w+\]")
ATTRIBUTION_RE = re.compile(r"(?:^|\s+)(?:—|–|--)\s*[^\W\d_a-z][^—–]{0,60}$")
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
# Inline code that holds words, not code: one to four, letters and digits only, the first with a
# capital, and not all in capitals (`PASS` is a constant).
CODE_WORDS_RE = re.compile(r"`(?=[A-Z])(?=[^`]*[a-z])[^\W_]+(?:[ -][^\W_]+){0,3}`")
MD_LINK_TARGET_RE = re.compile(r"\]\([^)\n]*\)")
HEX_HASH_RE = re.compile(r"\b(?=[0-9a-f]*[a-f])(?=[0-9a-f]*\d)[0-9a-f]{7,40}\b")

UNIT_ALIASES: dict[str, str] = {
    "%": "%", "percent": "%", "pct": "%",
    "ms": "ms", "millisecond": "ms", "milliseconds": "ms",
    "s": "s", "sec": "s", "secs": "s", "second": "s", "seconds": "s",
    "min": "min", "mins": "min", "minute": "min", "minutes": "min",
    "h": "h", "hr": "h", "hrs": "h", "hour": "h", "hours": "h",
    "day": "day", "days": "day",
    "week": "week", "weeks": "week", "wk": "week", "wks": "week",
    "month": "month", "months": "month", "mo": "month", "mos": "month",
    "year": "year", "years": "year", "yr": "year", "yrs": "year",
    "px": "px", "pixel": "px", "pixels": "px",
    "dp": "dp", "pt": "pt", "em": "em", "rem": "rem",
    "b": "b", "byte": "b", "bytes": "b",
    "kb": "kb", "mb": "mb", "gb": "gb", "tb": "tb",
    "hz": "hz", "khz": "khz", "mhz": "mhz", "fps": "fps",
    "mm": "mm", "cm": "cm", "m": "m", "km": "km",
    "g": "g", "kg": "kg", "lb": "lb", "lbs": "lb",
    "usd": "$", "eur": "€", "gbp": "£",
    "vcpu": "vcpu", "vcpus": "vcpu",
}

SCALES: dict[str, int] = {
    "k": 10**3, "thousand": 10**3, "hundred": 100,
    "m": 10**6, "mn": 10**6, "million": 10**6,
    "b": 10**9, "bn": 10**9, "billion": 10**9,
}

UNIT_WORDS_RE = "|".join(
    sorted((re.escape(k) for k in UNIT_ALIASES if k != "%"), key=len, reverse=True)
)

APPROX_PREFIX = r"(?:(?:about|around|roughly|nearly|almost|approx\.?|approximately|~)\s+)"

SEMVER_RE = re.compile(r"(?<![A-Za-z0-9_.-])v?(\d+\.\d+\.\d+)(?![A-Za-z0-9_.-])")
DIM_RE = re.compile(
    r"(?<![A-Za-z0-9_.-])(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)"
    r"(?:\s*(px|dp|pt|mm|cm|m)\b)?(?![A-Za-z0-9_])"
)
RATIO_RE = re.compile(r"(?<![A-Za-z0-9_.:-])(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)(?![A-Za-z0-9_.:-])")
NUM = r"\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?"
SCALE_WORDS = r"(?:\s+|-)(?:hundred|thousand|million|billion)\b"
CURRENCY_RE = re.compile(
    rf"(?P<approx>{APPROX_PREFIX})?(?P<sym>[$€£¥])\s*"
    rf"(?P<num>{NUM})(?P<scale>(?:[kKmMbB]|bn|mn)\b|{SCALE_WORDS})?"
)
# "41k", "41 thousand", "2.5M", "3bn". A lower-case "m" is a metre and a "B" a byte, as before.
NUMBER_RE = re.compile(
    rf"(?P<approx>{APPROX_PREFIX})?"
    rf"(?<![A-Za-z0-9_/.:-])(?P<num>{NUM})"
    rf"(?P<scale>(?:\s?k|(?-i:M)|bn|mn)(?![A-Za-z0-9_])|{SCALE_WORDS})?"
    rf"(?:(?:\s*|\s*-\s*)(?P<unit>{UNIT_WORDS_RE})\b|\s*(?P<pct>%)|(?P<mult>x|\s?×)|(?:st|nd|rd|th))?(?![A-Za-z0-9_])",
    re.IGNORECASE,
)
# "x4173", "×4173". x86, x64 and x1 to x9 are names of things.
MULT_PREFIX_RE = re.compile(rf"(?<![\w.@-])(?:x(?!86\b|64\b|\d\b)|×\s?)(?P<num>{NUM})(?![A-Za-z0-9_])")
# "1/4173", "3-5 days", "24/7": every number of the chain is a number.
CHAIN_RE = re.compile(r"(?<![\w./:#-])\d[\d,]*(?:\.\d+)?(?:[/-]\d[\d,]*(?:\.\d+)?)+(?![\d/]|-\w)")

# Numbers in words. "two" to "ten" are ordinary words of prose: only with a unit ("ten weeks") are they
# a claim. "one" alone never is.
WORD_ONES = {w: i for i, w in enumerate(
    "one two three four five six seven eight nine".split(), start=1)}
WORD_TEENS = {w: i for i, w in enumerate(
    "ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(), start=10)}
WORD_TENS = {w: i * 10 for i, w in enumerate(
    "twenty thirty forty fifty sixty seventy eighty ninety".split(), start=2)}
WORD_VALUES = {**WORD_ONES, **WORD_TEENS, **WORD_TENS, "a": 1, "an": 1, "dozen": 12}
_SP = r"(?:\s+|[-‑])"
_ONES, _TEENS, _TENS = ("(?:" + "|".join(d) + ")" for d in (WORD_ONES, WORD_TEENS, WORD_TENS))
_S99 = rf"(?:{_TENS}(?:{_SP}{_ONES})?|{_TEENS}|{_ONES})\b"
_S999 = rf"(?:(?:(?:an?|{_S99}){_SP})?hundred\b(?:(?:{_SP}and)?{_SP}{_S99})?|{_S99})"
_BIG = r"(?:thousand|million|billion)\b"
_JOIN = rf"(?:{_SP}and)?{_SP}"
WORD_NUMBER_RE = re.compile(
    rf"(?P<approx>{APPROX_PREFIX})?(?<![\w-])(?P<num>half{_SP}an?{_SP}(?:dozen\b|hundred\b|{_BIG})"
    rf"|(?:(?:an?|{_S99}){_SP})?dozen\b"
    rf"|(?:(?:{_S999}|an?){_SP})?{_BIG}(?:{_JOIN}{_S999}{_SP}{_BIG})*(?:{_JOIN}{_S999})?"
    rf"|{_S999})"
    rf"(?:{_SP}(?P<unit>{'|'.join(k for k in UNIT_ALIASES if len(k) > 2)})\b|\s*(?P<pct>%))?",
    re.IGNORECASE,
)
WORD_NUMBER_MIN = 11
# "53 times" and "53-fold" in a record also back "53x" in a text.
TIMES_RE = re.compile(r"[\s-]*(?:times|fold)\b", re.IGNORECASE)

# Leading words stripped from sentence-initial multi-word capitalized runs.
LEADING_STOPWORDS = {
    "the", "a", "an", "in", "on", "at", "for", "with", "without", "from", "to",
    "by", "of", "after", "before", "under", "over", "when", "where", "while",
    "if", "unless", "until", "since", "because", "as", "my", "his", "her",
    "our", "their", "its", "your", "this", "that", "these", "those", "each",
    "every", "all", "no", "not", "and", "or", "but", "so", "yet", "nor",
    "is", "are", "was", "were", "be", "been", "only", "just", "even", "still",
    "also", "both", "either", "neither", "some", "any", "most", "many", "few",
    "more", "less", "several", "other", "another", "first", "second", "third",
    "last", "next", "new", "old", "same", "one", "two", "three", "four", "five",
    "six", "seven", "eight", "nine", "ten", "here", "there", "now", "then",
}

# Common English words that may appear capitalized at the start of a sentence or label.
COMMON_STARTERS = LEADING_STOPWORDS | {
    "i", "i'm", "i've", "i'll", "i'd", "we", "they", "he", "she", "you", "it",
    "it's", "we're", "they're", "that's", "there's", "here's", "what's", "who's",
    "what", "which", "who", "whom", "whose", "why", "how", "whether",
    "although", "though", "once", "however", "instead", "otherwise", "therefore",
    "thus", "meanwhile", "never", "always", "often", "sometimes", "rarely",
    "nothing", "everything", "anything", "something", "nobody", "everybody",
    "anyone", "someone", "none", "much", "such", "about", "between", "through",
    "during", "against", "across", "around", "behind", "beside", "beyond", "near",
    "past", "per", "into", "onto", "out", "up", "down", "off", "above", "below",
    "within", "outside", "inside", "along", "toward", "towards", "upon",
    # Common prose verbs/nouns/adjectives at sentence start or markdown headings/labels
    "add", "added", "adding", "allow", "allowed", "allows", "almost", "already",
    "annual", "annually", "applied", "apply", "app", "apps", "archive",
    "archived", "asked", "automatically", "avoid", "back", "backup",
    "based", "baseline", "best", "big", "biggest", "board", "both", "branch",
    "brief", "build", "builder", "building", "builds", "built", "button",
    "call", "called", "calls", "can", "cannot", "can't", "cap", "caption",
    "captions", "capture", "captured", "case", "cases", "categories", "category",
    "caught", "change", "changed", "changes", "chat", "chats", "check", "checked",
    "checks", "chip", "chips", "choice", "choices", "chose", "chosen", "clear",
    "closed", "code", "color", "colors", "colour", "colours", "command",
    "commands", "commit", "commits", "committed", "compare", "config", "confirm",
    "confirmed", "console", "contact", "content", "contrast", "control", "copy",
    "copied", "core", "correct", "corrected", "correction", "cost", "costs",
    "could", "count", "counted", "counter", "counters", "counts", "create",
    "created", "crossing", "current", "custom", "cut", "cuts",
    "daily", "dark", "data", "date", "dated", "dates", "day", "days", "dead",
    "decided", "decision", "decisions", "default", "defaults", "defined",
    "delete", "deleted", "deleting", "delivery", "deploy", "deployed", "deploys",
    "describe", "description", "design", "designed", "detail", "details",
    "development", "device", "diagram", "diagrams", "diff", "different", "direct",
    "display", "do", "doc", "docs", "document", "documentation", "does", "done",
    "don't", "draft", "draw", "draws", "dropped", "dry", "due",
    "earlier", "early", "easy", "edit", "edited", "editing", "empty", "end",
    "ended", "ends", "engine", "enough", "ensure", "entry", "entries", "equal",
    "error", "errors", "estimate", "estimated", "evening", "event", "events",
    "evidence", "exact", "example", "examples", "exception", "execute", "executed",
    "existing", "exit", "expand", "expected", "export", "exported", "extract",
    "extracted", "extra",
    "fact", "facts", "fail", "failed", "failing", "fails", "failure", "fallback",
    "false", "family", "fast", "feature", "features", "feedback", "field",
    "fields", "file", "filed", "files", "filing", "fill", "filled", "filter",
    "final", "find", "finding", "findings", "finish", "finished", "fix", "fixed",
    "fixes", "fixture", "fixtures", "flag", "flat", "flow", "focus", "folder",
    "folders", "follow", "followed", "following", "follows", "font", "fonts",
    "force", "forced", "form", "format", "formats", "found", "frame", "frames",
    "free", "fresh", "full", "future",
    "gate", "general", "generated", "get", "gets", "give", "given", "gives",
    "global", "go", "goal", "goals", "goes", "going", "good", "got", "grid",
    "group", "grouped", "groups", "guard", "guess", "guide",
    "habit", "half", "hand", "handle", "handled", "handles", "hard", "has",
    "hash", "have", "having", "head", "header", "headers", "heading", "headings",
    "held", "help", "helps", "hidden", "hide", "hides", "high", "history", "hit",
    "hits", "hold", "holds", "home", "hook", "hooks", "hour", "hours", "hue",
    "hues",
    "icon", "icons", "idea", "ideas", "identity", "ignore", "ignored", "image",
    "images", "impact", "import", "imports", "improve", "improved", "include",
    "included", "includes", "index", "indexes", "info", "initial", "inline",
    "input", "inputs", "install", "installed", "instruction", "instructions",
    "internal", "invented", "inventory", "issue", "issues", "item", "items",
    "job", "jobs", "join", "joined", "judge", "just",
    "keep", "keeping", "keeps", "kept", "key", "keys", "kind", "kinds", "kit",
    "know", "known", "knows",
    "label", "labels", "land", "landed", "language", "large", "later", "latest",
    "launch", "launched", "layer", "layout", "lead", "lean", "learn", "learned",
    "learning", "leave", "leaves", "leaving", "ledger", "ledgers", "left",
    "legacy", "length", "lesson", "lessons", "let", "lets", "let's", "level",
    "light", "like", "limit", "limits", "line", "lines", "link", "linked",
    "links", "list", "listed", "listing", "lists", "live", "load", "loaded",
    "local", "locator", "lock", "log", "logged", "logs", "long", "look", "looked",
    "looking", "looks", "loop", "loops", "loss", "lost", "low", "lower", "lowest",
    "made", "main", "make", "makes", "making", "manual", "map", "mark", "marked",
    "marks", "match", "matched", "matches", "matching", "matrix", "max", "may",
    "maybe", "mean", "meaning", "means", "measure", "measured", "media", "memory",
    "merge", "merged", "merges", "message", "messages", "meta", "metadata",
    "method", "methods", "metric", "metrics", "mic", "mid", "midnight", "min",
    "minimal", "minor", "minors", "minute", "minutes", "mirror", "miss", "missed",
    "missing", "mockup", "mockups", "mode", "model", "models", "month", "monthly",
    "months", "morning", "mostly", "motion", "move", "moved", "moves", "moving",
    "multi", "must",
    "name", "named", "names", "narrative", "narrow", "need", "needed", "needs",
    "network", "new", "newest", "night", "nightly", "noise", "normal", "note",
    "noted", "notes", "notice", "number", "numbers",
    "object", "observed", "offline", "ok", "old", "older", "omit", "omitted",
    "open", "opened", "opening", "opens", "option", "optional", "options", "order",
    "ordered", "original", "other", "others", "outcome", "outcomes", "output",
    "outputs", "overview", "own", "owned", "owner", "owns",
    "pack", "package", "packages", "page", "pages", "pair", "pairs", "palette",
    "palettes", "paper", "paragraph", "park", "parked", "parking", "parse",
    "parsed", "parser", "part", "parts", "pass", "passed", "passes", "passing",
    "passage", "password", "paste", "pasted", "patch", "path", "paths", "pattern",
    "patterns", "pause", "paused", "pauses", "pending", "people", "percent",
    "personal", "phase", "phases", "phone", "photo", "photos", "pick", "picked",
    "picker", "picture", "pile", "pilot", "pin", "pinned", "pipeline", "pixel",
    "pixels", "place", "placed", "placeholder", "places", "plain", "plan",
    "planned", "planner", "planning", "plans", "play", "played", "plays",
    "please", "plugin", "plugins", "plus", "point", "pointed", "pointer",
    "pointers", "points", "policy", "pool", "port", "portfolio", "post", "poster",
    "posts", "prefix", "prepare", "prepared", "present", "preserve", "press",
    "preview", "previews", "previous", "price", "primary", "print", "printed",
    "prints", "prioritizing", "priority", "privacy", "private", "problem",
    "process", "produced", "product", "production", "profile", "profiles",
    "progress", "project", "projects", "promo", "prompt", "prompts", "proof",
    "proper", "proposal", "proposed", "protect", "prove", "proved", "proven",
    "provides", "prune", "public", "publish", "published", "publishes", "pull",
    "pulled", "pulls", "pure", "purpose", "push", "pushed", "pushes", "put",
    "puts",
    "quality", "quarantine", "quarantined", "query", "question", "questions",
    "queue", "queued", "quick", "quiet", "quote", "quoted", "quotes",
    "ran", "range", "rate", "ratio", "raw", "reach", "reached", "reaches", "read",
    "reader", "reading", "reads", "ready", "real", "reason", "reasons", "rebuild",
    "rebuilt", "recall", "received", "recent", "record", "recorded", "records",
    "red", "reduced", "reel", "ref", "reference", "references", "refresh",
    "refused", "register", "registry", "reject", "rejected", "related", "release",
    "releases", "reload", "remain", "remaining", "remember", "reminder",
    "reminders", "remote", "remove", "removed", "removes", "rename", "renamed",
    "render", "rendered", "reorder", "repeat", "repeated", "replace", "replaced",
    "replaces", "reply", "replies", "report", "reported", "reports", "repo",
    "repos", "repository", "request", "requested", "requests", "require",
    "required", "requirement", "requires", "rerun", "research", "reset", "resets",
    "resolve", "resolved", "resource", "resources", "response", "rest", "result",
    "results", "resume", "retaken", "retries", "retry", "return", "returned",
    "returns", "reuse", "reused", "reverse", "reversed", "review", "reviewed",
    "reviewer", "reviews", "revision", "revisions", "rewrite", "rewritten",
    "right", "risk", "role", "roles", "roll", "rollover", "root", "round",
    "rounded", "route", "routed", "router", "row", "rows", "rule", "rules",
    "ruling", "rulings", "run", "runner", "running", "runs",
    "safe", "said", "sample", "samples", "save", "saved", "saves", "saving",
    "say", "saying", "says", "scale", "scan", "schedule", "scheduled", "schema",
    "scope", "scoped", "scratch", "screen", "screens", "screenshot",
    "screenshots", "script", "scripts", "search", "section", "sections", "secret",
    "secrets", "security", "see", "seed", "seeded", "seeds", "seen", "select",
    "selected", "self", "send", "sends", "sent", "sentence", "sentences",
    "separate", "sequence", "serve", "served", "server", "serves", "service",
    "session", "sessions", "set", "sets", "setting", "settings", "setup",
    "settled", "shape", "share", "shared", "sheet", "shell", "ship", "shipped",
    "ships", "short", "shortcut", "shot", "shots", "should", "show", "showcase",
    "shown", "shows", "side", "sign", "signed", "signing", "silent", "silently",
    "similar", "simple", "single", "site", "sites", "situation", "size",
    "skeleton", "skill", "skills", "skip", "skipped", "skips", "slice", "slot",
    "slots", "slow", "small", "smaller", "smoke", "snapshot", "snapshots",
    "source", "sources", "space", "span", "spans", "spec", "specific", "specs",
    "speech", "speed", "spend", "split", "square", "squares", "stable", "stack",
    "stage", "stages", "stale", "standard", "start", "started", "starting",
    "starts", "stash", "stat", "state", "stated", "states", "static", "stats",
    "status", "stay", "stays", "step", "stepper", "steps", "still", "stop",
    "stopped", "stops", "storage", "store", "stored", "story", "strategy",
    "strict", "string", "strings", "strip", "structure", "style", "styled",
    "styles", "sub", "subject", "summary", "support", "supported", "supports",
    "surface", "surprise", "swap", "swapped", "switch", "switched", "sync",
    "synced", "system", "systems",
    "tab", "table", "tables", "tabs", "tag", "tagged", "tagline", "tags", "take",
    "taken", "takes", "taking", "talk", "tap", "tapped", "tapping", "target",
    "task", "tasks", "team", "template", "templates", "term", "terms", "test",
    "tested", "tester", "testers", "testing", "tests", "text", "texts", "theme",
    "themes", "thing", "things", "think", "thinking", "thought", "tick", "ticked",
    "ticks", "tier", "tiers", "tile", "tiles", "time", "timeline", "timer",
    "times", "title", "titles", "toast", "toasts", "today", "todo", "together",
    "token", "tokens", "told", "tomorrow", "tone", "too", "took", "tool",
    "tooling", "tools", "top", "topic", "topics", "total", "totals", "touch",
    "touched", "touches", "track", "tracked", "tracker", "tracking", "tradeoff",
    "transcript", "trigger", "trip", "true", "trust", "try", "tries", "turn",
    "turned", "turns", "two", "type", "typecheck", "typed", "types", "typing",
    "unblocked", "unchanged", "undo", "unfiltered", "unfiled", "unit", "units",
    "unknown", "unplaced", "unpublished", "unresolved", "unsigned", "unticked",
    "untouched", "unused", "unverified", "update", "updated", "updates", "upload",
    "uploaded", "url", "urls", "usage", "use", "used", "user", "users", "uses",
    "using",
    "valid", "validate", "validated", "value", "values", "variant", "variants",
    "vendor", "verbatim", "verdict", "verdicts", "verified", "verifier", "verify",
    "version", "versions", "veto", "view", "views", "visible", "visual", "voice",
    "wait", "waits", "waiting", "warn", "warning", "warnings", "warns", "watch",
    "water", "way", "ways", "web", "week", "weekday", "weekend", "weekly",
    "weeks", "weight", "well", "went", "whole", "width", "will", "win", "window",
    "wins", "word", "wording", "words", "work", "worked", "worker", "workers",
    "workflow", "workflows", "working", "works", "workspace", "world", "worst",
    "worth", "would", "wrap", "wrapped", "write", "writer", "writes", "writing",
    "written", "wrong", "wrote",
    "year", "yearly", "years", "yes", "yesterday", "zero",
} | MONTHS.keys() | WEEKDAYS

ABBREV_ENDINGS = (
    "e.g", "i.e", "etc", "vs", "approx", "fig", "ref", "no", "dr", "mr", "ms", "st",
)

BOLD_LABEL_PREFIX_RE = re.compile(r"^\*\*[A-Z][^*\n]{0,40}\.\*\*$")


@dataclass(frozen=True)
class ExtractedItem:
    kind: str       # url | date | quote | number | name
    raw: str        # verbatim text as found
    norm: str       # canonical comparable key
    unit: str = ""  # for numbers: canonical unit or ""
    approx: bool = False
    start: int = 0
    end: int = 0


def normalize_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def normalize_quote(text: str) -> str:
    s = normalize_marks(text).replace("“", '"').replace("”", '"')
    # Markdown emphasis and code marks are looks, not words.
    s = re.sub(r"[*`]|(?<!\w)_|_(?!\w)", "", s)
    s = normalize_ws(s).lower()
    s = s.strip(".,;:!?")
    return s


def normalize_marks(text: str) -> str:
    """One form for a character that has two: composed accents, straight apostrophes."""
    return unicodedata.normalize("NFC", text).replace("’", "'").replace("‘", "'")


def normalize_url(url: str) -> str:
    u = url.strip().rstrip(".,;:!?")
    while u.endswith(")") and u.count(")") > u.count("("):
        u = u[:-1]
    m = re.match(r"^(https?://[^/]+)(.*)$", u, re.IGNORECASE)
    if not m:
        return u
    head, tail = m.group(1).lower(), m.group(2)
    if tail == "/":
        tail = ""
    elif tail.endswith("/") and len(tail) > 1:
        tail = tail.rstrip("/")
    return head + tail


def normalize_number_str(num_str: str) -> str:
    s = num_str.replace(",", "").strip()
    if "." in s:
        whole, frac = s.split(".", 1)
        frac = frac.rstrip("0")
        whole = whole.lstrip("0") or "0"
        return f"{whole}.{frac}" if frac else whole
    return s.lstrip("0") or "0"


def scale_number(norm: str, scale: str) -> str:
    """"41" and "k" give "41000": the same key as "41,000"."""
    factor = SCALES.get(scale.strip(" -\t\n").lower(), 1)
    return normalize_number_str(f"{Decimal(norm) * factor:f}")


def parse_word_number(text: str) -> str:
    """"two thousand and twelve" gives "2012". The text must match WORD_NUMBER_RE's num."""
    words = [w for w in re.split(r"[\s‑-]+", text.lower()) if w and w != "and"]
    half = words[0] == "half"
    total, cur = 0, 0
    for w in words[1:] if half else words:
        if w == "dozen":
            cur = max(cur, 1) * 12
        elif w == "hundred":
            cur = max(cur, 1) * 100
        elif w in SCALES:
            total, cur = total + max(cur, 1) * SCALES[w], 0
        else:
            cur += WORD_VALUES[w]
    return str((total + cur) // 2 if half else total + cur)


def _mask_spans(text: str, spans: list[tuple[int, int]]) -> str:
    chars = list(text)
    for start, end in spans:
        for i in range(max(0, start), min(len(chars), end)):
            chars[i] = " "
    return "".join(chars)


def _overlaps(start: int, end: int, spans: list[tuple[int, int]]) -> bool:
    for s, e in spans:
        if start < e and end > s:
            return True
    return False


def extract_urls(text: str) -> list[ExtractedItem]:
    items: list[ExtractedItem] = []
    for m in URL_RE.finditer(text):
        raw = m.group(0).rstrip(".,;:!?")
        while raw.endswith(")") and raw.count(")") > raw.count("("):
            raw = raw[:-1]
        end = m.start() + len(raw)
        items.append(ExtractedItem("url", raw, normalize_url(raw), start=m.start(), end=end))
    return items


def extract_dates(text: str, occupied: list[tuple[int, int]] | None = None) -> list[ExtractedItem]:
    spans = list(occupied or [])
    items: list[ExtractedItem] = []

    def add(raw: str, norm: str, start: int, end: int) -> None:
        if _overlaps(start, end, spans):
            return
        spans.append((start, end))
        items.append(ExtractedItem("date", raw, norm, start=start, end=end))

    for m in ISO_DATE_RE.finditer(text):
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        add(m.group(0), f"{y:04d}-{mo:02d}-{d:02d}", m.start(), m.end())

    for m in DMY_DATE_RE.finditer(text):
        d = int(m.group(1))
        mo = MONTHS[m.group(2).lower()]
        y = int(m.group(3))
        add(m.group(0), f"{y:04d}-{mo:02d}-{d:02d}", m.start(), m.end())

    for m in MDY_DATE_RE.finditer(text):
        mo = MONTHS[m.group(1).lower()]
        d = int(m.group(2))
        y = int(m.group(3))
        add(m.group(0), f"{y:04d}-{mo:02d}-{d:02d}", m.start(), m.end())

    for m in ISO_YM_RE.finditer(text):
        y, mo = int(m.group(1)), int(m.group(2))
        add(m.group(0), f"{y:04d}-{mo:02d}", m.start(), m.end())

    for m in MY_DATE_RE.finditer(text):
        mo = MONTHS[m.group(1).lower()]
        y = int(m.group(2))
        add(m.group(0), f"{y:04d}-{mo:02d}", m.start(), m.end())

    for m in DM_DATE_RE.finditer(text):
        d = int(m.group(1))
        mo = MONTHS[m.group(2).lower()]
        add(m.group(0), f"--{mo:02d}-{d:02d}", m.start(), m.end())

    for m in MD_DATE_RE.finditer(text):
        mo = MONTHS[m.group(1).lower()]
        add(m.group(0), f"--{mo:02d}-{int(m.group(2)):02d}", m.start(), m.end())

    items.sort(key=lambda x: x.start)
    return items


def extract_quotes(text: str) -> list[ExtractedItem]:
    code_spans = [(m.start(), m.end()) for m in INLINE_CODE_RE.finditer(text)]
    items: list[ExtractedItem] = []

    def add(raw: str, start: int, end: int) -> None:
        norm = normalize_quote(raw.strip(QUOTE_OPENERS + "”’›*_"))
        # Skip punctuation-only UI symbols like "‹" or empty quotes.
        if any(ch.isalnum() for ch in norm):
            items.append(ExtractedItem("quote", raw, norm, start=start, end=end))

    for m in QUOTE_RE.finditer(text):
        # A mark inside code is code. A quote around a code word is a quote.
        if _overlaps(m.start(), m.start() + 1, code_spans) or _overlaps(m.end() - 1, m.end(), code_spans):
            continue
        # One word in single quotes is a string of code or a label, not speech.
        if m.group(0)[0] in "'‘" and len(m.group(0).split()) < 2:
            continue
        add(m.group(0), m.start(), m.end())

    marked = [(x.start, x.end) for x in items]
    for m in ITALIC_QUOTE_RE.finditer(text):
        inner = m.group(1) or m.group(2)
        if len(inner.split()) < ITALIC_QUOTE_WORDS or _overlaps(m.start(), m.end(), marked + code_spans):
            continue
        add(m.group(0), m.start(), m.end())

    block = blockquote_text(text)
    if block:
        # Words outside the marks are quoted too, unless the line is only the marks and a name.
        rest = _WORD_RE.findall(_mask_spans(text, [(x.start, x.end) for x in items]))
        if not items or len(rest) >= ITALIC_QUOTE_WORDS:
            start = text.index(block)
            add(block, start, start + len(block))
    return items


def blockquote_text(line: str) -> str:
    """The quoted words of one Markdown blockquote line, without the attribution; "" for any other line."""
    m = BLOCKQUOTE_RE.match(line)
    if not m:
        return ""
    body = line[m.end():].strip()
    if CALLOUT_RE.match(body):
        return ""
    return ATTRIBUTION_RE.sub("", body)


def extract_wrapped_quotes(lines: list[str]) -> list[tuple[int, ExtractedItem]]:
    """Quotes that open on one line of a paragraph and close on a later one, with the index of the first line."""
    masked = []
    for line in lines:
        m = BLOCKQUOTE_RE.match(line)
        spans = [(x.start, x.end) for x in extract_quotes(line) if x.raw[0] in QUOTE_OPENERS]
        spans += [(c.start(), c.end()) for c in INLINE_CODE_RE.finditer(line) if re.search("[" + QUOTE_OPENERS + "”’›]", c.group(0))]
        masked.append(_mask_spans(line, spans + ([(0, m.end())] if m else [])))
    text = "\n".join(masked)
    out: list[tuple[int, ExtractedItem]] = []
    for m in WRAPPED_QUOTE_RE.finditer(text):
        norm = normalize_quote(m.group(0)[1:-1])
        if "\n" not in m.group(0) or not any(ch.isalnum() for ch in norm):
            continue
        index = text.count("\n", 0, m.start())
        out.append((index, ExtractedItem("quote", normalize_ws(m.group(0)), norm)))
    return out


def extract_numbers(text: str, occupied: list[tuple[int, int]] | None = None) -> list[ExtractedItem]:
    spans = list(occupied or [])
    for m in HEX_HASH_RE.finditer(text):
        spans.append((m.start(), m.end()))
    items: list[ExtractedItem] = []

    def add(raw: str, norm: str, unit: str, start: int, end: int, approx: bool = False) -> None:
        if _overlaps(start, end, spans):
            return
        spans.append((start, end))
        items.append(ExtractedItem("number", raw.strip(), norm, unit=unit, approx=approx, start=start, end=end))

    for m in SEMVER_RE.finditer(text):
        add(m.group(0), m.group(1), "", m.start(), m.end())

    for m in DIM_RE.finditer(text):
        a = normalize_number_str(m.group(1))
        b = normalize_number_str(m.group(2))
        unit = UNIT_ALIASES.get((m.group(3) or "").lower(), "")
        add(m.group(0), f"{a}x{b}", unit, m.start(), m.end())

    for m in RATIO_RE.finditer(text):
        a, b = m.group(1), m.group(2)
        # Preserve clock times like 04:00 or 13:31 verbatim; normalize non-time ratios.
        if "." not in a and "." not in b and len(b) == 2 and int(a) <= 23 and int(b) <= 59:
            norm = f"{int(a):02d}:{b}"
        else:
            norm = f"{normalize_number_str(a)}:{normalize_number_str(b)}"
        add(m.group(0), norm, "", m.start(), m.end())

    for m in CURRENCY_RE.finditer(text):
        num = scale_number(normalize_number_str(m.group("num")), m.group("scale") or "")
        add(m.group(0), num, m.group("sym"), m.start(), m.end(), approx=bool(m.group("approx")))

    for m in MULT_PREFIX_RE.finditer(text):
        add(m.group(0), normalize_number_str(m.group("num")), "x", m.start(), m.end())

    # Same length, so the spans still fit: "1/4173" is read as "1 4173".
    apart = CHAIN_RE.sub(lambda m: re.sub(r"[/-]", " ", m.group(0)), text)
    for m in NUMBER_RE.finditer(apart):
        num = scale_number(normalize_number_str(m.group("num")), m.group("scale") or "")
        raw_unit = (m.group("unit") or m.group("pct") or "").lower()
        unit = "x" if m.group("mult") else UNIT_ALIASES.get(raw_unit, "")
        add(text[m.start():m.end()], num, unit, m.start(), m.end(), approx=bool(m.group("approx")))

    for m in WORD_NUMBER_RE.finditer(text):
        num = parse_word_number(m.group("num"))
        unit = UNIT_ALIASES.get((m.group("unit") or m.group("pct") or "").lower(), "")
        if int(num) >= WORD_NUMBER_MIN or "dozen" in m.group("num").lower() or (unit and num != "1"):
            add(m.group(0), num, unit, m.start(), m.end(), approx=bool(m.group("approx")))

    items.sort(key=lambda x: x.start)
    return items


def number_keys(text: str, items: list[ExtractedItem]) -> set[tuple[str, str]]:
    """The (value, unit) keys that a record's text backs."""
    keys = {(x.norm, x.unit) for x in items}
    keys |= {(x.norm, "x") for x in items if not x.unit and TIMES_RE.match(text, x.end)}
    return keys


def _is_upper_letter(ch: str) -> bool:
    return ch.isalpha() and ch.isupper()


def _is_camel_or_brand(word: str) -> bool:
    """Detect internal uppercase like GitHub, IndexedDB, JavaScript, iOS, macOS."""
    letters = [c for c in word if c.isalpha()]
    if len(letters) < 2:
        return False
    return any(c.isupper() for c in letters[1:]) and any(c.islower() for c in letters)


def _is_acronym(word: str) -> bool:
    """Detect ALL-CAPS acronyms of 2+ letters like APK, HTML, CSS, API, ADHD."""
    letters = [c for c in word if c.isalpha()]
    return len(letters) >= 2 and all(c.isupper() for c in letters)


def _strip_possessive(word: str) -> str:
    if word.endswith("'s") or word.endswith("’s"):
        return word[:-2]
    return word


def _starts_sentence(text: str, pos: int) -> bool:
    """True if pos is at the start of a line, clause, heading, quote, or label."""
    prefix = text[:pos].rstrip()
    if not prefix:
        return True
    # Markdown formatting wrappers before the word (e.g. "- **Today", "> ", "## ")
    stripped = re.sub(r"[\*_~`]+$", "", prefix).rstrip()
    if not stripped:
        return True
    last = stripped[-1]
    if last in ".!?:|—–·([\"“'‘>/-#":
        return True
    return False


# Unicode-aware word token (letters, digits, internal apostrophes/hyphens)
_WORD_RE = re.compile(r"[^\W\d_](?:[\w'’\-]*[^\W_])?", re.UNICODE)


def extract_proper_names(text: str, occupied: list[tuple[int, int]] | None = None) -> list[ExtractedItem]:
    """Extract proper names, brand names, and acronyms from prose."""
    spans = list(occupied or [])
    for m in INLINE_CODE_RE.finditer(text):
        if not CODE_WORDS_RE.fullmatch(m.group(0)):
            spans.append((m.start(), m.end()))
    for m in MD_LINK_TARGET_RE.finditer(text):
        spans.append((m.start(), m.end()))

    masked = _mask_spans(text, spans)

    tokens: list[tuple[str, int, int, bool]] = []
    for m in _WORD_RE.finditer(masked):
        word = m.group(0)
        start, end = m.start(), m.end()
        # Only capitalized tokens, camelCase/brand tokens, or ALL-CAPS acronyms.
        if _is_upper_letter(word[0]) or _is_camel_or_brand(word) or _is_acronym(word):
            tokens.append((word, start, end, text[start - 1:start] == "`" or _starts_sentence(text, start)))

    # Group adjacent capitalized tokens separated only by spaces (not punctuation/newlines).
    groups: list[list[tuple[str, int, int, bool]]] = []
    for tok in tokens:
        if groups:
            prev = groups[-1][-1]
            between = masked[prev[2]:tok[1]]
            if between == " " and not tok[3]:
                groups[-1].append(tok)
                continue
        groups.append([tok])

    items: list[ExtractedItem] = []
    for grp in groups:
        at_start = grp[0][3]
        # Strip leading sentence-starter stopword from multi-word groups ("The Play Store" -> "Play Store").
        if at_start and len(grp) > 1:
            first_low = _strip_possessive(grp[0][0]).lower()
            if first_low in LEADING_STOPWORDS:
                grp = grp[1:]
                at_start = False

        # Skip single-word sentence starters that are common English words, unless CamelCase or acronym.
        if len(grp) == 1:
            w = grp[0][0]
            clean = _strip_possessive(w)
            low = clean.lower()
            if low in ("i", "i'm", "i've", "i'll", "i'd") or low in MONTHS or low in WEEKDAYS:
                continue
            if len(clean) == 1 and not _is_acronym(clean):
                continue
            if at_start and not _is_camel_or_brand(clean) and not _is_acronym(clean):
                if low in COMMON_STARTERS:
                    continue
            # Also skip pure alphanumeric row/section codes like S1, H3, T3f, R0, B2, A1.
            if re.fullmatch(r"[A-Z]{1,2}\d+[a-z]?", clean):
                continue
            items.append(ExtractedItem("name", w, clean.lower(), start=grp[0][1], end=grp[0][2]))
        else:
            raw = text[grp[0][1]:grp[-1][2]]
            clean_parts = [_strip_possessive(t[0]) for t in grp]
            # If every word in a heading-style phrase at sentence start is a common starter word, skip.
            if at_start and all(
                p.lower() in COMMON_STARTERS and not _is_camel_or_brand(p) and not _is_acronym(p)
                for p in clean_parts
            ):
                continue
            norm = normalize_ws(" ".join(clean_parts)).lower()
            items.append(ExtractedItem("name", raw, norm, start=grp[0][1], end=grp[-1][2]))

    return items


def extract_all(text: str) -> dict[str, list[ExtractedItem]]:
    """Extract urls, dates, quotes, numbers, and proper names consistently."""
    urls = extract_urls(text)
    url_spans = [(x.start, x.end) for x in urls]

    dates = extract_dates(text, occupied=url_spans)
    date_spans = [(x.start, x.end) for x in dates]

    quotes = extract_quotes(text)
    # A name in a marked quote is checked with the quote. In a blockquote or italics it is still a name.
    quote_spans = [(x.start, x.end) for x in quotes if x.raw[0] in QUOTE_OPENERS]

    numbers = extract_numbers(text, occupied=url_spans + date_spans)
    word_spans = [(x.start, x.end) for x in numbers if not any(c.isdigit() for c in x.raw)]
    names = extract_proper_names(text, occupied=url_spans + date_spans + quote_spans + word_spans)

    return {
        "url": urls,
        "date": dates,
        "quote": quotes,
        "number": numbers,
        "name": names,
    }


def split_sentences_verbatim(line: str) -> list[str]:
    """Split a line into verbatim sentence slices without ever rewriting characters."""
    s = line.strip()
    if not s:
        return []
    # Strip a single leading markdown list marker so the span is the verbatim sentence.
    m_bullet = re.match(r"^(?:[-*+]\s+|\d+\.\s+)", s)
    if m_bullet:
        s = s[m_bullet.end():].strip()
    if not s:
        return []

    sentences: list[str] = []
    start = 0
    in_code = False
    in_quote = False
    paren_depth = 0
    n = len(s)
    i = 0

    while i < n:
        ch = s[i]
        if ch == "`":
            in_code = not in_code
            i += 1
            continue
        if in_code:
            i += 1
            continue
        if ch in ('"', "“", "”"):
            in_quote = not in_quote
            i += 1
            continue
        if ch == "(":
            paren_depth += 1
            i += 1
            continue
        if ch == ")" and paren_depth > 0:
            paren_depth -= 1
            i += 1
            continue

        if ch in ".!?" and not in_quote and paren_depth == 0:
            # Look back to avoid splitting decimals, versions, file extensions, abbreviations, or bold labels.
            before = s[start:i]
            after = s[i + 1:]

            # Keep bold lead-in labels like "**Done.** ..." attached to their sentence.
            if after.startswith("**") and BOLD_LABEL_PREFIX_RE.match(before.strip() + ".**"):
                i += 1
                continue

            # Must be followed by end-of-string, or closing quote + space, or whitespace + next start.
            j = i + 1
            while j < n and s[j] in ('"', "”", "'", ")"):
                j += 1
            if j < n and not s[j].isspace():
                i += 1
                continue

            # Check abbreviation / decimal / single-letter initial before '.'.
            if ch == ".":
                word_before = re.search(r"([A-Za-z0-9._-]+)$", before)
                if word_before:
                    wb = word_before.group(1).lower()
                    if wb in ABBREV_ENDINGS or len(wb) == 1:
                        i += 1
                        continue
                    # Dotted path/version like docs/SPEC.md or v0.3.0
                    if j < n and s[i + 1:i + 2].isalnum():
                        i += 1
                        continue

            # Peek at the first non-space char after the boundary.
            k = j
            while k < n and s[k].isspace():
                k += 1
            if k >= n or s[k].isupper() or s[k].isdigit() or s[k] in ('"', "“", "`", "*", "("):
                chunk = s[start:j].strip()
                if chunk:
                    sentences.append(chunk)
                start = k
                i = k
                continue

        i += 1

    tail = s[start:].strip()
    if tail:
        sentences.append(tail)
    return sentences


def word_boundary_contains(haystack_lower: str, needle_lower: str) -> bool:
    """Check whether needle appears in haystack on non-alphanumeric boundaries."""
    if not needle_lower:
        return False
    pattern = r"(?<![^\W_])" + re.escape(needle_lower) + r"(?![^\W_])"
    return re.search(pattern, haystack_lower, re.UNICODE) is not None


def strip_accents(s: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c)
    )
