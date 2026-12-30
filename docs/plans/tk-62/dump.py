"""What the compositor of a hung page says of itself: python3 dump.py <log of hunt.mjs, or of its job on GitHub>"""
import base64, collections, gzip, json, re, sys

# four searches write into one log, each line with the number of its search: a dump goes on where the same search goes on
parts, current = collections.defaultdict(str), {}
for line in open(sys.argv[1], encoding="utf-8", errors="replace"):
    found = re.match(r"^(?:\S+Z )?(?:\[(\d)\] )?DUMP (\S+) (\S+)$", line.rstrip("\n"))
    more = re.match(r"^(?:\S+Z )?(?:\[(\d)\] )?([A-Za-z0-9+/=]+)$", line.rstrip("\n"))
    if found:
        current[found[1]] = found[2]
        parts[found[2]] += found[3]
    elif more and more[1] in current:  # Playwright cuts a long line
        parts[current[more[1]]] += more[2]
for name, text in parts.items():
    try:
        events = json.loads(gzip.decompress(base64.b64decode(text)))["traceEvents"]
    except (ValueError, EOFError) as why:
        print(name, "cannot be read:", why)
        continue
    states = [e["args"]["cc_scheduler_state"]["state_machine"] for e in events if "cc_scheduler_state" in e.get("args", {})]
    count = collections.Counter((s["major_state"]["begin_main_frame_state"], "a picture waits" if s["minor_state"].get("has_pending_tree") else "no picture waits", "ready" if s["minor_state"].get("pending_tree_is_ready_for_activation") else "not ready") for s in states)
    print(name, count.most_common(2), "tasks for tiles in that second:", sum("RasterizerTask" in e["name"] for e in events))
