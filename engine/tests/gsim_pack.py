import asyncio, random, sys, os
GAME = "file://" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "../builds/pehli_kamaai.html")
from playwright.async_api import async_playwright
RUNS=int(sys.argv[1])
async def run(pg,seed):
  r=random.Random(seed); await pg.evaluate("()=>{localStorage.clear()}"); await pg.reload(); await pg.wait_for_timeout(150)
  minbal=10**9; steps=0
  while steps<2500:
    steps+=1
    st=await pg.evaluate("()=>({n:GW.S.node,b:GW.S.bal,mode:GW_UI.mode(),card:!document.getElementById('card').hidden,sheet:!document.getElementById('sheet').hidden,panel:!document.getElementById('panel').hidden,notif:!document.getElementById('notif').hidden,gate:!!document.querySelector('.spot.gate')})")
    minbal=min(minbal,st['b'])
    if st['n']=='credits' and st['card']: break
    if st['sheet']:
      ok=pg.locator('#sheet [data-ok]')
      x=pg.locator('#sheet [data-x]')
      await (ok.click() if await ok.count() and (r.random()<.9 or not await x.count()) else x.first.click()); continue
    if st['card']:
      if await pg.locator('#card [data-g]').count(): await pg.locator('#card [data-g]').nth(r.randrange(2)).click(); continue
      if await pg.locator('#card [data-r]').count(): await pg.locator('#card [data-r]').nth(r.randrange(4)).click()
      else: await pg.locator('#card .go').first.click()
      continue
    if st['panel']:
      n=st['n']
      if await pg.locator('#psave').count() and n=='e1plan':
        for i in range(r.randrange(0,30)): await pg.locator('[data-d="500"]').nth(r.randrange(5)).click()
        if await pg.locator('#psave[disabled]').count():
          for i in range(30): await pg.locator('[data-d="-500"]').nth(r.randrange(5)).click()
        await pg.click('#psave'); continue
      if n=='e1buf':
        if r.random()<.5: await pg.fill('#bfa','1500'); await pg.fill('#rl',str(r.choice([800,3000]))); await pg.fill('#rd',str(r.choice([3,10,20]))); await pg.click('#bsave')
        else: await pg.click('#bskip')
        continue
      if n=='e3offer':
        await pg.fill('#ofa',str(r.choice([500,30000]))); await pg.click('#ook')
        if await pg.locator('#sheet [data-ok]').count(): await pg.click('#sheet [data-ok]')
        if (await pg.evaluate("()=>GW.S.node"))=='e3offer' and await pg.locator('#oback').count(): await pg.click('#oback')
        continue
      pans=pg.locator('#ctl .pn')
      if await pans.count() and r.random()<.3:
        await pans.nth(r.randrange(await pans.count())).click()
        if await pg.locator('#sheet [data-x]').count(): await pg.click('#sheet [data-x]')
        continue
      tg=pg.locator('#ctl input[type=checkbox], #ctl input[type=radio]')
      if await tg.count() and r.random()<.3: await tg.nth(r.randrange(await tg.count())).click(); continue
      opts=pg.locator('#ctl .op')
      k=await opts.count()
      if not k: return st,minbal,steps,'no options'
      await opts.nth(r.randrange(k)).click(); continue
    if st['notif']: await pg.click('#ntOpen'); continue
    if st['gate']:
      await pg.evaluate("document.querySelector('.spot.gate').click()")
      for _ in range(30):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("GW_UI.mode()")!='gate': break
      continue
    if st['mode'] in ('play','read'):
      if r.random()<.1: await pg.click('#skipBtn')
      else: await pg.click('#stage',position={"x":200,"y":200})
      continue
    await pg.wait_for_timeout(200)
  s=await pg.evaluate("()=>({n:GW.S.node,a:(GW_RT.P.endings.find(e=>GW_RT.test(e.if))||{}).id,b:GW.S.bal,ev:(GW.S.events||[]).length,fee:GW.S.f.feePaid})")
  return s,minbal,steps,None
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1280,"height":800}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(GAME)
    ends={};bad=0
    for i in range(RUNS):
      s,mb,steps,err=await run(pg,i)
      ends[s.get('a')]=ends.get(s.get('a'),0)+1
      if s['n']!='credits' or mb<0 or err: bad+=1; print("BAD",i,s,mb,steps,err)
    print("ends",ends,"bad",bad,"errors",set(errs)); await b.close()
asyncio.run(main())
