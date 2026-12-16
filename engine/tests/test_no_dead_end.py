"""A decision where every option costs money must be rejected: a short balance would leave the player stuck.
usage: python3 engine/tests/test_no_dead_end.py"""
import json, os, sys, tempfile
ENGINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ENGINE, "tools"))
import validate

assert validate.check("laptop_refund"), "laptop_refund must pass as shipped"

story = json.load(open(os.path.join(ENGINE, "stories", "laptop_refund.json")))
story["scenes"]["s8"]["choices"] = [c for c in story["scenes"]["s8"]["choices"] if c["id"] != "din_skip"]
with tempfile.NamedTemporaryFile("w", suffix=".json", dir=os.path.join(ENGINE, "stories"), delete=False) as f:
    json.dump(story, f)
try:
    assert not validate.check(f.name), "validator must reject a decision with no free option"
finally:
    os.remove(f.name)
print("ok")
