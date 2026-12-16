eng=open('engine.js').read()
for a,b in [('const push=(k,a,b)=>S.chat.push({k,a,b});','const push=(k,a,b,c)=>S.chat.push(c?{k,a,b,c}:{k,a,b});'),('"gw_save_v1"','"gw_game_C"'),
 ('const tag=(t,note)=>{(S.ev[t]=S.ev[t]||[]).push(note)};','const H=(k,d)=>{try{window.GW_HOOK&&window.GW_HOOK(k,d)}catch(e){console.error(e)}};\nconst tag=(t,note)=>{(S.ev[t]=S.ev[t]||[]).push(note);H("tag",{t,note})};'),
 ('function pay(amt,label,cat,fee){','function pay(amt,label,cat,fee){const b=S.bal;const ok=pay0(amt,label,cat,fee);if(amt>0)H(ok?"pay":"decline",{amt,label,cat,fee,b,a:S.bal});return ok}\nfunction pay0(amt,label,cat,fee){'),
 ('function credit(amt,label){','function credit(amt,label){credit0(amt,label);if(amt>0)H("credit",{amt,label,a:S.bal})}\nfunction credit0(amt,label){'),
 ('function runEvent(e){','function runEvent(e){H("sched",{k:e.k,d:e.d,m:e.m});')]:
  assert a in eng, a[:50]; eng=eng.replace(a,b)
scr=open('ui_screens.js').read(); scr=scr[:scr.index('function renderCredits')].replace('class="card"','class="card0"')
ui=open('ui_main_head.js').read()+scr+open(__import__('os').path.join(__import__('os').path.dirname(__file__), '../../engine/core/emotion.js')).read()+open('ui2_body.js').read()+open('chibi.js').read()+open('data.js').read()+open('ui2_tail.js').read()
out=open('page2.html').read().replace('/*SCRIPTS*/','<script>\n'+open(__import__('os').path.join(__import__('os').path.dirname(__file__),'art.js')).read()+'\n</script>\n<script>\n'+open('audio.js').read()+'\n</script>\n<script>\n'+eng+'\n</script>\n<script>\n'+open('nodes.js').read()+'\n</script>\n<script>\n'+ui+'\n</script>')
open('gameC.html','w').write(out);print(len(out))
