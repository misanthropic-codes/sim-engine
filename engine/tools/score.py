"""Reference server-side scorer: exported run events + the story pack's evidence map -> micro-tag
and trait scores, using the backend microtag engine's rules (one chance per tag per scene, score
-1/0/+1, tag = net/chances, trait = (sum net / sum chances + 1) * 50, 'Building' unless 5+ chances
across 2+ tags). The client never sends scores: only scene ids, option ids and panels opened.
usage: python3 engine/tools/score.py engine/stories/<name>.json run.json"""
import json, sys
pack = json.load(open(sys.argv[1])); events = json.load(open(sys.argv[2]))["events"]
FAM = {"PL": "Planning", "VE": "Verification", "IC": "Impulse control", "RJ": "Risk judgement", "FT": "Follow-through", "AD": "Adaptability"}
seen = {}          # scene -> panels opened before the choice
chances = {}       # (scene, tag) -> score (one chance per tag per scene, last write wins within a scene)
def holds(cond, scene):
    if cond is None: return True
    if "seen" in cond: return cond["seen"] in seen.get(scene, set())
    if "not" in cond: return not holds(cond["not"], scene)
    raise ValueError("scorer only evaluates panel conditions: " + json.dumps(cond))
for e in sorted(events, key=lambda e: e["client_seq"]):
    sc = e["scene_id"]
    if e["event_type"] == "panel_opened": seen.setdefault(sc, set()).add(e["payload"]["panel"])
    if e["event_type"] != "option_chosen": continue
    scene = pack["scenes"].get(sc)
    if not scene: continue
    choice = next((c for c in scene.get("choices", []) if c["id"] == e["option_id"]), None)
    if not choice: print("unknown option", sc, e["option_id"]); continue
    for ev in choice.get("evidence", []): chances[(sc, ev["tag"])] = max(-1, min(1, ev["score"]))
    for ev in scene.get("evidence_after", []):
        if holds(ev.get("if"), sc): chances[(sc, ev["tag"])] = max(-1, min(1, ev["score"]))
tags = {}
for (sc, t), v in chances.items(): tags.setdefault(t, []).append(v)
print("micro-tags (net / chances, confidence):")
for t in sorted(tags):
    v = tags[t]; n = len(v); conf = "hint" if n == 1 else "tentative" if n <= 3 else "solid"
    print(f"  {t:18} {sum(v):+d}/{n}  = {sum(v)/n:+.2f}  ({conf})")
print("traits:")
for pre, name in FAM.items():
    ts = {t: v for t, v in tags.items() if t.startswith(pre + ".")}
    ch = sum(len(v) for v in ts.values()); net = sum(sum(v) for v in ts.values())
    if not ch: print(f"  {name:16} not observed"); continue
    score = (net / ch + 1) * 50
    band = "strong" if score >= 65 else "steady" if score >= 50 else "developing" if score >= 35 else "early"
    building = not (ch >= 5 and len(ts) >= 2)
    print(f"  {name:16} {score:5.1f}  {band}{'  (Building: ' + str(ch) + ' chances across ' + str(len(ts)) + ' tags)' if building else ''}")
