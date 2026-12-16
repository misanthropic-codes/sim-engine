import asyncio, random, sys, json
from playwright.async_api import async_playwright
# Estimates a real player's time: bubble durations from the game's own dur() formula,
# plus assumed human time for each kind of interaction.
T_CHOICE=9; T_PANEL=40; T_GATE=6; T_CARD=6; T_SHEET=4; T_NOTIF=3; T_SPLASH=2.2; T_MORNING=6; T_RECAP=12
def dur(t): return max(1900,min(6800,1300+len(str(t))*42))/1000
async def run(pg,seed):
  r=random.Random(seed); await pg.evaluate("()=>{localStorage.clear()}"); await pg.reload(); await pg.wait_for_timeout(150)
  t={'read':0,'choice':0,'panel':0,'gate':0,'card':0,'sheet':0,'notif':0,'splash':0,'morning':0,'recap':0}; seen={}; words=0; nch=0
  for steps in range(3000):
    st=await pg.evaluate("()=>({n:GW.S.node,ep:GW.S.ep,c:GW.S.chat.map(e=>[e.k,e.a,e.b]),mode:GW_UI.mode(),card:!document.getElementById('card').hidden,sheet:!document.getElementById('sheet').hidden,panel:!document.getElementById('panel').hidden,notif:!document.getElementById('notif').hidden,gate:!!document.querySelector('.spot.gate')})")
    c=st['c']; k=st['ep']; old=seen.get(k,0)
    for e in c[old:]:
      txt=e[2] if e[0]=='msg' else e[1]
      if e[0] in('msg','me','scene','bank'): t['read']+=dur(txt)+(0.4 if e[0]=='bank' else 0); words+=len(str(txt).split())
      if e[0]=='set' and isinstance(e[1],dict) and e[1].get('d') is not None: t['splash']+=T_SPLASH
    seen[k]=max(old,len(c))
    if st['n']=='credits' and st['card']: break
    if st['sheet']:
      if await pg.locator('.mc-h').count(): t['morning']+=T_MORNING
      else: t['sheet']+=T_SHEET
      ok=pg.locator('#sheet [data-ok]')
      await (ok.first.click() if await ok.count() else pg.locator('#sheet [data-x]').first.click()); continue
    if st['card']:
      if await pg.locator('#card [data-g]').count(): t['card']+=T_CARD; await pg.locator('#card [data-g]').first.click(); continue
      if await pg.locator('#card [data-r]').count(): t['recap']+=T_RECAP; await pg.locator('#card [data-r]').nth(r.randrange(4)).click(); continue
      t['card']+=T_CARD; await pg.locator('#card .go').first.click(); continue
    if st['panel']:
      n=st['n']
      if n=='e1plan': t['panel']+=T_PANEL; await pg.click('#psave'); continue
      if n=='e1buf': t['panel']+=T_PANEL; await pg.click('#bskip'); continue
      if n=='e3offer':
        t['panel']+=T_PANEL; await pg.fill('#ofa','500'); await pg.click('#ook')
        if await pg.locator('#sheet [data-ok]').count(): await pg.click('#sheet [data-ok]')
        if (await pg.evaluate("()=>GW.S.node"))=='e3offer' and await pg.locator('#oback').count(): await pg.click('#oback')
        continue
      opts=pg.locator('#ctl .op'); kk=await opts.count()
      if not kk: return None
      t['choice']+=T_CHOICE; nch+=1; await opts.nth(r.randrange(kk)).click(); continue
    if st['notif']: t['notif']+=T_NOTIF; await pg.click('#ntOpen'); continue
    if st['gate']:
      t['gate']+=T_GATE; await pg.evaluate("document.querySelector('.spot.gate').click()")
      for _ in range(30):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("GW_UI.mode()")!='gate': break
      continue
    if st['mode'] in ('play','read'): await pg.click('#stage',position={"x":200,"y":200}); continue
    await pg.wait_for_timeout(150)
  return t,words,nch
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1280,"height":800})
    await pg.goto("file:///home/claude/vA2/"+sys.argv[2])
    for i in range(int(sys.argv[1])):
      res=await run(pg,i)
      if not res: print("fail",i); continue
      t,w,n=res; tot=sum(t.values())
      print(f"run{i}: total {tot/60:.1f} min | reading {t['read']/60:.1f} | choices {n} ({t['choice']/60:.1f}) | panels {t['panel']/60:.1f} | walking to decisions {t['gate']/60:.1f} | morning checks {t['morning']/60:.1f} | recaps {t['recap']/60:.1f} | other {(t['card']+t['sheet']+t['notif']+t['splash'])/60:.1f} | words {w}", flush=True)
    await b.close()
asyncio.run(main())
