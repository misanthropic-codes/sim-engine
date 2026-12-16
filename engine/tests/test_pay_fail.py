"""An automatic charge that fails must never be silent.
usage: python3 engine/tests/test_pay_fail.py   (needs node)"""
import json, os, subprocess, sys, tempfile
ENGINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ENGINE, "tools"))
import validate

story = json.load(open(os.path.join(ENGINE, "stories", "laptop_refund.json")))
ev = next(e for e in story["schedule"] if e["id"] == "trialRenew2")
del ev["then"][0]["on_fail"]

with tempfile.NamedTemporaryFile("w", suffix=".json", dir=os.path.join(ENGINE, "stories"), delete=False) as f:
    json.dump(story, f)
try:
    assert not validate.check(f.name), "validator must reject a scheduled pay with no on_fail"
finally:
    os.remove(f.name)

# runtime: the same charge with no money left still tells the player
js = f"""
globalThis.window = {{STORY: {json.dumps(story)}}};
{open(os.path.join(ENGINE, "core", "runtime.js")).read()}
const S = window.GW.S; S.bal = 0; S.f.trial = true; S.q = [];
window.GW.sched("trialRenew2"); window.GW.advance(17, 11, 0);
const last = S.chat[S.chat.length - 1];
if (!last || last.k !== "bank" || !last.a.startsWith("Payment failed: CashbackKing renewal")) {{
  console.error("no failure line:", JSON.stringify(S.chat.slice(-2))); process.exit(1) }}
if (S.bal !== 0 || S.ledger.length) {{ console.error("money moved on a failed charge"); process.exit(1) }}
"""
subprocess.run(["node", "-e", js], check=True)
print("ok")
