import asyncio, random
from playwright.async_api import async_playwright
async def run(pg,seed):
  r=random.Random(seed); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(200)
  kb=pg.keyboard; await kb.press('Enter'); await pg.wait_for_timeout(50); await kb.press('Enter')
  for i in range(4000):
    st=await pg.evaluate("({n:GW.S.node,m:GW_UI.mode(),card:!document.getElementById('card').hidden,sheet:!document.getElementById('sheet').hidden})")
    if st['n']=='credits' and st['card']: return st
    if st['card'] or st['sheet']: await kb.press('Enter'); await pg.wait_for_timeout(30); continue
    if st['m']=='gate':
      await kb.press('Enter')
      for _ in range(40):
        await pg.wait_for_timeout(150)
        if await pg.evaluate('GW_UI.mode()')!='gate': break
      continue
    if st['m']=='choose':
      if st['n']=='e3offer':
        await pg.fill('#ofa','500'); await pg.click('#ook')
        if await pg.locator('#sheet [data-ok]').count(): await pg.click('#sheet [data-ok]')
        if (await pg.evaluate("GW.S.node"))=='e3offer' and await pg.locator('#oback').count(): await pg.click('#oback')
        continue
      if st['n']=='e1buf': await pg.focus('#bskip'); await kb.press('Enter'); continue
      if st['n']=='e1plan': await pg.focus('#psave'); await kb.press('Enter'); continue
      for _ in range(r.randrange(1,4)): await kb.press('ArrowDown')
      await kb.press('Enter'); await pg.wait_for_timeout(60); continue
    await kb.press('ArrowRight'); await pg.wait_for_timeout(25)
  return st
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1280,"height":800}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/vA2/gameA2.html")
    for i in range(2):
      r=await run(pg,i); print(r, await pg.evaluate("GW.S.f.arrival"), await pg.evaluate("(GW.S.events||[]).length"), flush=True)
    # walking: hold right arrow at a gate
    print("errors",errs); await b.close()
asyncio.run(main())
