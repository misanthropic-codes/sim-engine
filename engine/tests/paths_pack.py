import asyncio, sys, json, os
GAME = "file://" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "../builds/pehli_kamaai.html")
from playwright.async_api import async_playwright
PATHS={
 "careful":{"seen":{"s3":["price"],"s6":["reviews","emi"],"s10":["month"]},"pick":["pot_full","groc_split","rent_now","snk_skip","rule_2500","gig_yes","fi_wait","ch_compat","scam_call","party_card","med_balance","rp_ontrack","fee_pot","lrn_aside"]},
 "risky":{"seen":{},"pick":["pot_none","groc_none","rent_later","snk_buy","rule_none","gig_yes","fi_spend","ch_emi","scam_pay","shock_wait","party_gift","party_share","med_borrow","rp_later","fee_part","lrn_same"]},
 "middle":{"seen":{"s3":["price"]},"pick":["pot_half","groc_weekly","rent_sched","snk_wait","rule_5000","gig_no","ch_orig","scam_ignore","party_share","med_pot","rp_topup","fee_mix","fee_pot","lrn_check"]}}
async def main(name):
  P=PATHS[name]
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":420,"height":800}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(GAME); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(300)
    await pg.click('#tstart'); await pg.wait_for_timeout(150); await pg.click('[data-g=%s]' % ('f' if name!='risky' else 'm')); await pg.click('#cgo'); await pg.wait_for_timeout(200)
    picked=[]
    for i in range(4000):
      st=await pg.evaluate("({n:GW.S.node,m:GW_UI.mode(),card:!document.getElementById('card').hidden,sheet:!document.getElementById('sheet').hidden})")
      if st['n']=='credits' and st['card']: break
      if st['card']:
        if await pg.locator('#card [data-r]').count(): await pg.locator('#card [data-r]').first.click()
        else: await pg.locator('#card .go').first.click()
        continue
      if st['sheet']:
        ok=pg.locator('#sheet [data-ok]'); await (ok.first.click() if await ok.count() else pg.locator('#sheet [data-x]').first.click()); continue
      if st['m']=='gate':
        if await pg.locator('#notif:not([hidden]) #ntOpen').count(): await pg.click('#ntOpen'); continue
        await pg.evaluate("document.querySelector('.spot.gate')&&document.querySelector('.spot.gate').click()")
        for _ in range(40):
          await pg.wait_for_timeout(120)
          if await pg.evaluate("GW_UI.mode()")!='gate': break
        continue
      if st['m']=='choose':
        n=st['n']
        for pid in P['seen'].get(n,[]):
          idx=await pg.evaluate(f"GW_N['{n}'].panels.findIndex(x=>x.id==='{pid}')")
          await pg.click(f'#ctl [data-p="{idx}"]'); await pg.wait_for_timeout(150); await pg.click('#sheet [data-x]'); await pg.wait_for_timeout(100)
        vis=await pg.evaluate(f"GW_N['{n}'].choices.filter(c=>!c.if||c.if()).map(c=>c.id)")
        want=[x for x in P['pick'] if x in vis and x not in picked]
        cid=want[0] if want else vis[0]
        bal=await pg.evaluate("GW.S.bal")
        cost=await pg.evaluate(f"(()=>{{const c=GW_N['{n}'].choices.find(c=>c.id==='{cid}');return c.cost?c.cost():0}})()")
        if cost>bal and len(want)>1: cid=want[1]
        picked.append(cid)
        await pg.evaluate(f"GW_UI.choose(GW_N['{n}'],GW_N['{n}'].choices.find(c=>c.id==='{cid}'))"); await pg.wait_for_timeout(80)
        continue
      await pg.click('#stage',position={"x":200,"y":420}); await pg.wait_for_timeout(15)
    r=await pg.evaluate("""(()=>{const s=GW.S;const ev=s.events||[];const by={};ev.forEach(e=>by[e.event_type]=(by[e.event_type]||0)+1);
      return {ending:(GW_RT.P.endings.find(e=>GW_RT.test(e.if))||{}).id,bal:s.bal,feePot:s.f.feePot,feePaid:s.f.feePaid,owesDev:s.f.owesDev,ruleOk:s.f.ruleOk,
        ledger:s.ledger.map(l=>[l.d,l.t,l.a]),tags:s.ev,events:ev.length,by,
        chosen:ev.filter(e=>e.event_type==='option_chosen').map(e=>e.scene_id+':'+e.option_id)}})()""")
    bundle=await pg.evaluate("JSON.stringify({events:GW.S.events})")
    open(f"runA_{name}.json","w").write(bundle)
    print(json.dumps({k:r[k] for k in ['ending','bal','feePot','feePaid','owesDev','ruleOk','events']}))
    lines=await pg.evaluate("[...GW.S.chat].filter(e=>e.k==='msg'&&e.a==='MOM').map(e=>e.b).slice(0,3)")
    print("mom says:",lines)
    print("chosen:",r['chosen']); print("ledger:",r['ledger']); print("by type:",r['by']); print("errors",errs)
    await b.close()
asyncio.run(main(sys.argv[1]))
