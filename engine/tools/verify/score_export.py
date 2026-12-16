"""Score one run exported from the game (See collected data -> download) with AlphaEngine, the backend
microtag_engine and the story's own rules, and show where they differ.
usage (repo root, backend venv): ../alphape-backend-master/venv/bin/python engine/tools/verify/score_export.py <export.json> [story]
Writes <export>.scored.json next to the export."""
import json, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analyze as A
import pandas as pd


def to_run(exp):
    """The export carries run + events only; rebuild the ledger and final state from the money events."""
    d = A.normalize({'events': exp['events'], 'telemetry': exp.get('telemetry')})
    ev = sorted(d['events'], key=lambda e: e['client_seq'])
    ledger = []
    for e in ev:
        p = e.get('payload') or {}
        if e['event_type'] == 'payment_confirmed': ledger.append({'d': e.get('sim_day'), 't': p.get('label'), 'a': -p['amount']})
        if e['event_type'] == 'money_received': ledger.append({'d': e.get('sim_day'), 't': p.get('label'), 'a': p['amount']})
    avatar = next((e['payload'].get('avatar') for e in ev if e['event_type'] == 'avatar_chosen'), None)
    return {'result': 'ok' if exp['run'].get('node') == 'credits' else exp['run'].get('node'), 'events': ev, 'contract': d.get('contract'), 'ledger': ledger,
            'bal': exp['run'].get('balance'), 'ending': exp['run'].get('ending'), 'f': {'avatar': avatar}, 'page_errors': []}


def main(path, story):
    exp = json.load(open(path)); p = A.packlib.load(story); d = to_run(exp)
    out_dir = os.path.join(A.REPORTS, story); os.makedirs(out_dir, exist_ok=True)
    cat = A.ae_catalogue(p, os.path.join(out_dir, 'alpha_catalogue.csv'))
    ver = 'sim_' + story
    A.mte.CATALOG_DIRS[ver] = __import__('pathlib').Path(A.backend_catalog(p, os.path.join(out_dir, 'backend_catalog')))
    check = A.check_run(p, d)
    rows, unmapped, invalid = A.adapt(p, d['events'], 'b6f0c2a4-0000-4000-8000-000000000001')
    raw = d.get('contract') or [e for e in d['events'] if not e.get('_tel')]
    raw_bad = sum(1 for e in raw if A.raw_valid(e))
    tables = A.run_pipeline(pd.DataFrame(rows), cat, run_id='export', with_v0=False)
    ts, tr = tables.tag_scores, tables.trait_scores
    alpha = {'tags': {x.micro_tag: {'net': int(x.net), 'chances': int(x.opportunities)} for x in ts.itertuples()},
             'traits': {x.trait: {'net': int(x.net), 'chances': int(x.opportunities), 'score': None if pd.isna(x.score) else round(float(x.score), 1),
                                  'band': x.band, 'enough': bool(x.enough_evidence)} for x in tr.itertuples()}}
    res = {'run': exp['run'], 'capture': check, 'contract': {'raw_events': len(raw), 'raw_rejected': raw_bad, 'adapted_valid': len(rows),
                                                               'adapted_invalid': invalid, 'unmapped': dict(unmapped)},
           'runtime': A.score_runtime(p, d['events']), 'facts': A.score_facts(p, d['events']), 'spec': A.score_spec(p, d['events']),
           'backend': A.score_backend(p, d['events'], ver), 'alpha': alpha}
    json.dump(res, open(path.rsplit('.', 1)[0] + '.scored.json', 'w'), ensure_ascii=False, indent=1, default=str)
    print(f"run {exp['run']['attempt_id'][:8]}  ending {exp['run'].get('ending')}  balance {exp['run'].get('balance')}")
    print('capture problems:', check['problems'] or 'none')
    print(f"contract: {raw_bad} of {len(raw)} raw events rejected by AlphaEngine")
    print(f"{'trait':6} {'story rules':>14} {'engine facts':>14} {'backend':>16} {'AlphaEngine':>18}")
    for f in A.FAM:
        def cell(s):
            t = res[s]['traits'].get(f, {})
            return f"{t.get('score') if t.get('enough') else '-'} ({t.get('net', 0)}/{t.get('chances', 0)})"
        print(f"{f:6} {cell('runtime'):>14} {cell('facts'):>14} {cell('backend'):>16} {cell('alpha'):>18}")
    return res


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'pehli_salary')
