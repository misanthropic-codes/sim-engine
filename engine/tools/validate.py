"""Check a story pack before it ships: every link resolves, every option has an id and evidence,
every tag is in the catalog, every scheduled event exists. Exit code 1 on any error.
usage: python3 engine/tools/validate.py              (every story)
       python3 engine/tools/validate.py pehli_kamaai"""
import glob, json, os, sys
import pack as packlib
CATALOG = {"PL.allocation", "PL.buffer", "PL.obligation", "PL.recurring", "PL.liquidity", "PL.future_income",
           "VE.cost", "VE.terms", "VE.investigate", "VE.source", "VE.redflag", "VE.proportion",
           "IC.status", "IC.offer", "IC.restraint", "IC.delay",
           "RJ.leverage", "RJ.affordability", "RJ.loss_response", "RJ.understanding",
           "FT.rule", "FT.adherence", "FT.delay",
           "AD.revision", "AD.sunk_cost", "AD.shock", "AD.learning"}
ROOMS = {"bedroom", "kitchen", "living", "rooftop", "balcony", "street", "cafe", "shop", "home"}
OBJECTS = {"laptop", "menu", "counter", "window"}
def check(name):
  p = packlib.load(name)
  err, warn = [], []; rooms = set(ROOMS)
  scenes = p["scenes"]; events = {e["id"] for e in p.get("schedule", [])}
  speakers = {c["speaker"] for c in p["cast"]}
  # custom art: files are relative to the pack; a custom room adds itself and its objects to the lists above
  def need_file(f, where):
      if not os.path.isfile(f): err.append(f"{where}: art file not found: {os.path.relpath(f)}")
  for c in p["cast"]:
      for key in ("art", "art_f"):
          if c.get(key):
              if "neutral" not in c[key]: err.append(f"characters/{c['id']}: {key} needs a 'neutral' picture")
              for feel, f in c[key].items():
                  if feel not in ("neutral", "happy", "worried", "surprised", "annoyed", "sad", "thinking", "embarrassed"): err.append(f"characters/{c['id']}: unknown feeling {feel}")
                  need_file(f, f"characters/{c['id']}")
  ROOM_OBJ = {}
  for rn, ra in p["room_art"].items():
      for label in (ra.get("spots") or {}):
          if label not in (p.get("rooms") or {}).get(rn, {}): warn.append(f"backgrounds/{rn}: spot '{label}' has no words in rooms.{rn}, so it's hidden")
      rooms.add(rn); ROOM_OBJ[rn] = set((ra.get("objects") or {}).keys())
      if "image" not in ra: err.append(f"backgrounds/{rn}: no image"); continue
      for t, f in ra["image"].items():
          if t not in ("day", "eve", "night"): err.append(f"backgrounds/{rn}: time must be day, eve or night, not {t}")
          need_file(f, f"backgrounds/{rn}")
      for nm, xy in list((ra.get("objects") or {}).items()) + list((ra.get("spots") or {}).items()):
          if not (isinstance(xy, list) and len(xy) == 2 and all(0 <= v <= 100 for v in xy)): err.append(f"backgrounds/{rn}.{nm}: position must be [x%, y%]")
  def targets(nx):
      if not nx: return []
      if isinstance(nx, str): return [nx]
      return [r["go"] for r in nx]
  def walk_effects(effs, where, auto=False):
      for e in effs or []:
          if "pay" in e and "on_fail" not in e:
              # a charge the player didn't pick must say what happens when it fails
              (err if auto else warn).append(f"{where}: pay '{e.get('label')}' has no on_fail")
          if "schedule" in e and e["schedule"] not in events: err.append(f"{where}: unknown event {e['schedule']}")
          if "cancel" in e and e["cancel"] not in events: err.append(f"{where}: unknown event {e['cancel']}")
          if "tag" in e and e["tag"] not in CATALOG: err.append(f"{where}: tag {e['tag']} not in catalog")
          if "settle" in e:
              for ev in e.get("evidence", []):
                  if ev["tag"] not in CATALOG: err.append(f"{where}: settle evidence tag {ev['tag']} not in catalog")
                  if ev["score"] not in (-1, 0, 1): err.append(f"{where}: settle score must be -1, 0 or 1")
          for k in ("then", "else", "on_ok", "on_fail"): walk_effects(e.get(k), where, auto)
  for s in p["meta"]["start"].get("schedule", []):
      if s not in events: err.append(f"start: unknown event {s}")
  for e in p.get("schedule", []): walk_effects(e.get("then"), "event " + e["id"], True); walk_effects(e.get("else"), "event " + e["id"], True)
  reach = set(); ids_seen = set()
  for sid, sc in scenes.items():
      if sc.get("room") and sc["room"] not in rooms: err.append(f"{sid}: unknown room {sc['room']} (built-in rooms: {', '.join(sorted(ROOMS))}; or add engine/backgrounds/{sc['room']}/)")
      g = sc.get("gate")
      if g and g["type"] == "object" and g["object"] not in OBJECTS | ROOM_OBJ.get(sc.get("room"), set()): err.append(f"{sid}: unknown object {g['object']}")
      if g and g["type"] == "person" and g["who"] not in speakers: err.append(f"{sid}: unknown person {g['who']}")
      for l in sc.get("lines", []):
          if isinstance(l, list) and l[0] not in speakers | {"-", "$", "*", "YOU"}: warn.append(f"{sid}: speaker {l[0]} isn't in the cast (shown without a body)")
      walk_effects(sc.get("on_enter"), sid, True)
      for t in sc.get("tags_after", []):
          if t["tag"] not in CATALOG: err.append(f"{sid}: tag {t['tag']} not in catalog")
      # shortcut: a free option behind an "if" counts, so a fallback whose "if" never holds slips through; upgrade by evaluating each scene's "if"s across balances
      if sc.get("choices") and all(c.get("cost") for c in sc["choices"]):
          err.append(f"{sid}: every option costs money, so a short balance gets stuck; add a free option (it can be shown only when money is short)")
      for c in sc.get("choices", []):
          if not c.get("id"): err.append(f"{sid}: a choice has no id")
          elif c["id"] in ids_seen: err.append(f"{sid}: duplicate option id {c['id']}")
          ids_seen.add(c.get("id"))
          if not c.get("evidence") and not sc.get("evidence_after"): warn.append(f"{sid}.{c.get('id')}: no evidence (not scored)")
          for ev in c.get("evidence", []):
              if ev["tag"] not in CATALOG: err.append(f"{sid}.{c['id']}: evidence tag {ev['tag']} not in catalog")
              if ev["score"] not in (-1, 0, 1): err.append(f"{sid}.{c['id']}: score must be -1, 0 or 1")
          for t in c.get("tags", []):
              if t["tag"] not in CATALOG: err.append(f"{sid}.{c['id']}: tag {t['tag']} not in catalog")
          walk_effects(c.get("effects"), f"{sid}.{c.get('id')}")
          for t in targets(c.get("next") or sc.get("next_after_choice")): reach.add(t)
      for t in targets(sc.get("next")): reach.add(t)
      if not sc.get("choices") and not sc.get("next") and not sc.get("ui"): err.append(f"{sid}: dead end (no choices, no next)")
  for t in reach:
      if t != "credits" and t not in scenes: err.append(f"link to missing scene {t}")
  start = p["meta"]["start_scene"]
  for sid in scenes:
      if sid != start and sid not in reach: warn.append(f"{sid}: no scene leads here")
  fams = {}
  for sc in scenes.values():
      for c in sc.get("choices", []):
          for ev in c.get("evidence", []): fams.setdefault(ev["tag"], 0); fams[ev["tag"]] += 1
  print(f"{len(scenes)} scenes, {len(ids_seen)} options, {len(events)} scheduled events")
  print("tags with scored options:", ", ".join(f"{k}({v})" for k, v in sorted(fams.items())))
  for w in dict.fromkeys(warn): print("warn:", w)
  for e in err: print("ERROR:", e)
  return not err


if __name__ == "__main__":
  ok = True
  for n in sys.argv[1:] or sorted(glob.glob(os.path.join(packlib.STORIES, "*.json"))):
    print(f"== {os.path.basename(n)}"); ok = check(n) and ok
  sys.exit(0 if ok else 1)
