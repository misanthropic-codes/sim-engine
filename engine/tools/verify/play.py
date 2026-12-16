"""Coverage-driven playthroughs of a built sim. Each run picks the least-used visible option at every
decision (ties random), opens info panels at random, and saves the full export: events, ledger, final
state and the ending the story computes. usage: python3 play.py <build.html> <out_dir> <runs> [seed] [picks_json] [read]
picks_json: option ids to prefer in order (a scripted player); 'read' opens every panel.
needs: pip install playwright && python -m playwright install chromium"""
import asyncio, json, os, random, sys
from playwright.async_api import async_playwright

BUILD, OUT, RUNS = sys.argv[1], sys.argv[2], int(sys.argv[3])
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 1
_plan = json.loads(open(sys.argv[5][1:]).read() if len(sys.argv) > 5 and sys.argv[5].startswith('@') else sys.argv[5]) if len(sys.argv) > 5 else []
# a list = preferred option ids, in order (scripted players); {"picks": [...], "panels": {scene: [panel ids]}} = replay a recorded run
PICKS = _plan['picks'] if isinstance(_plan, dict) else _plan
PANEL_PLAN = _plan.get('panels') if isinstance(_plan, dict) else None
PANELS = len(sys.argv) > 6 and sys.argv[6] == 'read'
import os
SKIP = os.environ.get('SKIP') == '1'  # press Skip on dialogue (faster; logs dialogue_skipped)
os.makedirs(OUT, exist_ok=True)
used = {}  # option id -> times chosen, shared across runs so every option gets played


async def run(pg, k, r):
    await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(250)
    await pg.click('#tstart'); await pg.wait_for_timeout(120)
    if await pg.locator('[data-g]').count():
        await pg.locator('[data-g]').nth(k % 2).click()
    await pg.click('#cgo'); await pg.wait_for_timeout(120)
    stuck = 0; last = None
    for i in range(6000):
        st = await pg.evaluate("""({n:GW.S.node,m:GW_UI.mode(),card:!document.getElementById('card').hidden,
            sheet:!document.getElementById('sheet').hidden,len:GW.S.chat.length,shown:GW.S.shown})""")
        key = json.dumps(st)
        stuck = stuck + 1 if key == last else 0; last = key
        if stuck > 400: return 'stuck at ' + st['n'] + ' ' + st['m']
        if st['n'] == 'credits' and st['card']: return 'ok'
        if await pg.evaluate("!document.getElementById('nb').hidden"): await pg.click('#nbClose'); await pg.wait_for_timeout(80); continue
        if st['card']:
            if await pg.locator('#card [data-r]').count(): await pg.locator('#card [data-r]').nth(r.randrange(4)).click()
            elif await pg.locator('#card .go').count(): await pg.locator('#card .go').first.click()
            continue
        if st['sheet']:
            ok = pg.locator('#sheet [data-ok]')
            if await ok.count(): await ok.first.click()
            else: await pg.locator('#sheet [data-x]').first.click()
            continue
        if st['m'] == 'gate':
            if await pg.locator('#notif:not([hidden]) #ntOpen').count(): await pg.click('#ntOpen'); continue
            if not PICKS and r.random() < .3 and await pg.locator('.spot.idle').count():  # look around first sometimes
                await pg.evaluate("(()=>{const s=document.querySelectorAll('.spot.idle');s[Math.floor(Math.random()*s.length)].click()})()")
                await pg.wait_for_timeout(900)
            await pg.evaluate("document.querySelector('.spot.gate')&&document.querySelector('.spot.gate').click()")
            for _ in range(40):
                await pg.wait_for_timeout(100)
                if await pg.evaluate("GW_UI.mode()") != 'gate': break
            continue
        if st['m'] == 'choose':
            n = st['n']
            npan = await pg.evaluate(f"(GW_N['{n}'].panels||[]).length")
            pids = await pg.evaluate(f"(GW_N['{n}'].panels||[]).map(x=>x.id)")
            for i2 in range(npan):
                want = (pids[i2] in PANEL_PLAN.get(n, [])) if PANEL_PLAN is not None else (PANELS or (not PICKS and r.random() < .5))
                if want and await pg.locator(f'#ctl [data-p="{i2}"]').count():
                    await pg.click(f'#ctl [data-p="{i2}"]'); await pg.wait_for_timeout(120)
                    if await pg.locator('#sheet [data-x]').count(): await pg.click('#sheet [data-x]'); await pg.wait_for_timeout(80)
            vis = await pg.evaluate(f"GW_N['{n}'].choices?GW_N['{n}'].choices.filter(c=>!c.if||c.if()).map(c=>[c.id,c.cost?c.cost():0]):null")
            if not vis:  # a story screen without choices
                await pg.click('#stage', position={"x": 200, "y": 420}); continue
            bal = await pg.evaluate("GW.S.bal")
            afford = [v for v in vis if v[1] <= bal]
            if not afford:  # every option costs more than the balance: the player can't move on
                return f'softlock at {n}: balance {bal}, cheapest option {min(v[1] for v in vis)}'
            pref = [x for x in PICKS if x in [v[0] for v in afford]]
            if pref:
                pick = pref[0]; used[pick] = used.get(pick, 0) + 1
                if pick in PICKS: PICKS.remove(pick)
                await pg.evaluate(f"GW_UI.choose(GW_N['{n}'],GW_N['{n}'].choices.find(c=>c.id==='{pick}'))"); await pg.wait_for_timeout(60); continue
            low = min(used.get(v[0], 0) for v in afford)
            pick = r.choice([v for v in afford if used.get(v[0], 0) == low])[0]
            used[pick] = used.get(pick, 0) + 1
            await pg.evaluate(f"GW_UI.choose(GW_N['{n}'],GW_N['{n}'].choices.find(c=>c.id==='{pick}'))")
            await pg.wait_for_timeout(60)
            continue
        if st['m'] == 'play' and SKIP: await pg.evaluate("GW_UI.skip()"); await pg.wait_for_timeout(30); continue
        await pg.click('#stage', position={"x": 200, "y": 420}); await pg.wait_for_timeout(15)
    return 'too long'


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width": 420, "height": 800})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file://" + os.path.abspath(BUILD))
        for k in range(RUNS):
            r = random.Random(SEED * 1000 + k); errs.clear()
            res = await run(pg, k, r)
            dump = await pg.evaluate("""(()=>{const s=GW.S;return {result:null,events:s.events||[],telemetry:s.telemetry||[],ledger:s.ledger,bal:s.bal,f:s.f,
                ending:(GW_RT.P.endings.find(e=>GW_RT.test(e.if))||{}).id,start:GW_RT.P.meta.start,node:s.node}})()""")
            dump['result'] = res; dump['page_errors'] = list(errs)
            json.dump(dump, open(os.path.join(OUT, f'run_{SEED}_{k:02d}.json'), 'w'), ensure_ascii=False)
            print(k, res, dump['ending'], len(dump['events']), 'errors:', len(errs), flush=True)
        await b.close()

asyncio.run(main())
