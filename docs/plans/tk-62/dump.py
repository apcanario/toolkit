"""What the compositor of a hung page says of itself: python3 dump.py <log of hunt.mjs>"""
import base64, collections, gzip, json, re, sys

parts = collections.defaultdict(str)
for name, text in re.findall(r"DUMP (\S+) (\S+)", open(sys.argv[1], encoding="utf-8").read()):
    parts[name] += text
for name, text in parts.items():
    events = json.loads(gzip.decompress(base64.b64decode(text)))["traceEvents"]
    names = {(e["pid"], e["tid"]): e["args"]["name"] for e in events if e["name"] == "thread_name"}
    own = [e for e in events if names.get((e["pid"], e["tid"])) == "Compositor"]
    # the second page has a compositor too: the one of the page that hung says that it waits, and says it most often
    pid = collections.Counter(e["pid"] for e in own).most_common(1)[0][0]
    own = [e for e in own if e["pid"] == pid]
    said = collections.Counter(e["name"] for e in own if e["ph"] == "I")
    states = [e["args"]["cc_scheduler_state"]["state_machine"] for e in own if "cc_scheduler_state" in e.get("args", {})]
    print(name, dict(said.most_common(8)))
    if states:
        print("  ", states[-1]["major_state"])
        print("  ", {k: v for k, v in states[-1]["minor_state"].items() if v not in (False, 0)})
