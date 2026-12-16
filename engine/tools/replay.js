#!/usr/bin/env node
/* Server-side replay: rebuild a run's state from what the player did, with the same runtime.js the
   game runs. The client's balances, tags and scores are never read, only its inputs:
   avatar, panels opened, and the option committed in each scene.

   usage: node replay.js <story.json> <runtime.js> <run.json>     (run.json: {"events": [...]})
   prints JSON: {ok, problems, choices:[{scene, option, visible, bal}], settled, final:{bal, f, node, ledger, ending}} */
const fs = require("fs"), vm = require("vm");

function replay(story, runtimeSrc, events) {
  const window = { STORY: story };
  const hooks = [];
  window.GW_HOOK = (k, d) => hooks.push([k, d]);
  const ctx = { window, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, crypto: {} };
  vm.runInNewContext(runtimeSrc, ctx);
  const G = window.GW, N = window.GW_N, RT = window.GW_RT, S = G.S;

  const ev = [...events].sort((a, b) => a.client_seq - b.client_seq);
  const avatar = ev.find((e) => e.event_type === "avatar_chosen");
  if (avatar) S.f.avatar = (avatar.payload || {}).avatar;
  const picks = ev.filter((e) => e.event_type === "option_chosen" || e.event_type === "choice_committed")
    .map((e) => [e.scene_id, e.option_id]);
  const panels = {};
  for (const e of ev) if (e.event_type === "panel_opened")
    (panels[e.scene_id] = panels[e.scene_id] || []).push((e.payload || {}).panel_id || (e.payload || {}).panel);

  const out = { ok: true, problems: [], choices: [], settled: [] };
  let id = S.node, steps = 0, k = 0;
  while (id && id !== "credits" && steps++ < 10000) {
    const n = N[id];
    if (!n) { out.problems.push(`missing scene ${id}`); break; }
    S.node = id;
    if (n.at) G.advance(n.at[0], n.at[1], n.at[2]);
    if (n.enter) n.enter(S);
    if (n.lines) n.lines();
    if (n.choices) {
      if (k >= picks.length) { out.stopped = { scene: id, visible: n.choices.filter((c) => !c.if || c.if()).map((c) => c.id) }; break; }
      const [sid, oid] = picks[k++];
      if (sid !== id) { out.problems.push(`pick ${k} is for ${sid}, replay is at ${id}`); break; }
      for (const p of panels[id] || []) S.f["p_" + p] = true;
      const visible = n.choices.filter((c) => !c.if || c.if()).map((c) => c.id);
      const c = n.choices.find((x) => x.id === oid);
      if (!c || !visible.includes(oid)) { out.problems.push(`${id}.${oid} was not on screen (shown: ${visible})`); break; }
      const cost = c.cost ? c.cost() : 0;
      if (cost > 0 && !G.pay(cost, RT.text(c.why), c.cat)) { out.problems.push(`${id}.${oid} costs ${cost}, balance ${S.bal}`); break; }
      c.do(S);
      out.choices.push({ scene: id, option: oid, visible, bal: S.bal });
      id = c.go();
    } else id = n.next ? n.next() : null;
  }
  if (k < picks.length) out.problems.push(`${picks.length - k} picks not replayed`);
  out.settled = hooks.filter(([h]) => h === "settle").map(([, d]) => d);
  const ending = (RT.P.endings || []).find((e) => RT.test(e.if));
  out.final = { bal: S.bal, f: S.f, node: id, ledger: S.ledger, ending: ending && ending.id };
  out.ok = !out.problems.length;
  return out;
}

module.exports = { replay };
if (require.main === module) {
  const [story, runtime, run] = process.argv.slice(2);
  const r = replay(JSON.parse(fs.readFileSync(story, "utf8")), fs.readFileSync(runtime, "utf8"),
                   JSON.parse(fs.readFileSync(run, "utf8")).events);
  process.stdout.write(JSON.stringify(r));
}
