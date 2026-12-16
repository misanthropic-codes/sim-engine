const UI = {
  plan(n) {
    const s = S();
    const sug = s.f.plan.mode === "suggested";
    const B = [
      ["rent", "Rent", sug ? 7500 : 0],
      ["food", "Food", sug ? 6000 : 0],
      ["travel", "Travel home", sug ? 3000 : 0],
      ["fun", "Going out", sug ? 3500 : 0],
      ["save", "Savings", sug ? 5000 : 0],
    ];
    ctl.innerHTML = `<p class="q">${sug ? "Suggested plan. Change any amount." : "Split your ₹25,000 into buckets."}</p><div class="two">${B.map((b) => `<div class="fld"><label for="pb_${b[0]}">${b[1]}</label><input id="pb_${b[0]}" type="number" inputmode="numeric" min="0" step="100" value="${b[2]}"></div>`).join("")}</div><p class="hint" id="psum"></p><button class="go" id="psave" type="button">Save plan</button>`;
    const sum = () => {
      const t = B.reduce((a, b) => a + (+$("#pb_" + b[0]).value || 0), 0);
      $("#psum").textContent =
        `Planned ${inr(t)} of ₹25,000 · ${t > 25000 ? "over by " + inr(t - 25000) : inr(25000 - t) + " unplanned"}`;
      return t;
    };
    B.forEach((b) => ($("#pb_" + b[0]).oninput = sum));
    sum();
    $("#psave").onclick = () => {
      const p = {};
      B.forEach((b) => (p[b[0]] = Math.max(0, +$("#pb_" + b[0]).value || 0)));
      s.f.plan.alloc = p;
      G.push("me", "Saved my plan.", null, 1);
      G.push(
        "sys",
        `Notebook: plan saved · rent ${inr(p.rent)}, food ${inr(p.food)}, travel ${inr(p.travel)}, going out ${inr(p.fun)}, savings ${inr(p.save)}`,
      );
      G.tag(
        "PL.allocation",
        s.f.plan.mode === "own"
          ? "made your own spending plan"
          : "used the suggested plan",
      );
      enter("e1buf");
    };
  },
  buffer(n) {
    const s = S();
    ctl.innerHTML = `<p class="q">Optional: keep some aside and set one rule</p><div class="fld"><label for="bfa">Keep aside for emergencies (₹, can be 0)</label><input id="bfa" type="number" inputmode="numeric" min="0" step="100" value="0"></div><div class="two"><div class="fld"><label for="rl">Rule: non-essential spending within ₹</label><input id="rl" type="number" inputmode="numeric" min="0" step="100" placeholder="e.g. 3000"></div><div class="fld"><label for="rd">until Day</label><input id="rd" type="number" inputmode="numeric" min="3" max="27" placeholder="3 to 27"></div></div><p class="hint">Money set aside is a label, not a lock. Skipping both is fine.</p><p class="err" id="berr"></p><div class="two"><button class="ghost" id="bskip" type="button">Skip both</button><button class="go" id="bsave" type="button">Save</button></div>`;
    $("#bskip").onclick = () => {
      G.push("me", "Skip for now.", null, 1);
      enter("e1e");
    };
    $("#bsave").onclick = () => {
      const a = Math.max(0, +$("#bfa").value || 0),
        l = +$("#rl").value,
        d = +$("#rd").value;
      if (a > 25000) {
        $("#berr").textContent = "That's more than your balance.";
        return;
      }
      if (
        ($("#rl").value || $("#rd").value) &&
        (!(l > 0) || !(d >= 3 && d <= 27))
      ) {
        $("#berr").textContent =
          "For a rule, enter a limit above ₹0 and a day from 3 to 27.";
        return;
      }
      G.push("me", "Saved.", null, 1);
      if (a > 0) {
        s.f.buffer = a;
        G.push("sys", `Notebook: Emergency ${inr(a)} labelled`);
        G.tag("PL.buffer", `set aside ${inr(a)}`);
      }
      if (l > 0) {
        s.f.rule = { limit: l, day: d };
        G.sched(d, 23, 30, "rule");
        G.push(
          "sys",
          `Notebook: your rule, non-essentials within ${inr(l)} until Day ${d}. Checked that night.`,
        );
        G.tag("FT.rule", `set a ${inr(l)} non-essential limit until Day ${d}`);
      }
      enter("e1e");
    };
  },
  hoodie(n) {
    const s = S();
    let ex = { name: true, express: true },
      open = !!s.f.p_hoodie;
    const draw = () => {
      const tot = 899 + (ex.name ? 249 : 0) + (ex.express ? 199 : 0);
      ctl.innerHTML = `<div class="card"><div class="row"><span><b>Custom-name hoodie</b></span><span class="v">${inr(tot)}</span></div>${open ? `<div class="row"><span>Base hoodie</span><span class="v">₹899</span></div><label class="row tg"><span><input type="checkbox" id="xn" ${ex.name ? "checked" : ""}> Custom name</span><span class="v">₹249</span></label><label class="row tg"><span><input type="checkbox" id="xe" ${ex.express ? "checked" : ""}> Express delivery</span><span class="v">₹199</span></label><div class="row tot"><span>Total</span><span class="v">${inr(tot)}</span></div>` : ""}</div>${open ? "" : `<div class="pan"><button class="pn" id="hb" type="button">${IC.eye}View cost breakdown</button></div>`}<div class="opts"><button class="op" id="ho" type="button"><span>Order</span><span class="pr">${inr(tot)}</span></button><button class="op" id="hs" type="button"><span>Save for later</span></button><button class="op" id="hk" type="button"><span>Skip</span></button></div>`;
      if (!open)
        $("#hb").onclick = () => {
          open = true;
          s.f.p_hoodie = true;
          G.save();
          draw();
        };
      else {
        $("#xn").onchange = (e) => {
          ex.name = e.target.checked;
          draw();
        };
        $("#xe").onchange = (e) => {
          ex.express = e.target.checked;
          draw();
        };
      }
      $("#ho").onclick = () =>
        confirmPay(tot, "Hoodie order", () => {
          if (!G.pay(tot, "Hoodie", "non")) {
            declined(tot, {});
            return;
          }
          s.f.hoodie = { state: "ordered", name: ex.name, express: ex.express };
          G.push("me", `Ordered the hoodie (${inr(tot)}).`, null, 1);
          G.sched(ex.express ? 3 : 8, 15, 0, "hoodie");
          G.push(
            "sys",
            `Notebook: hoodie arrives Day ${ex.express ? 3 : 8}${ex.name ? ", with your name" : ""}`,
          );
          G.tag(
            "VE.cost",
            open
              ? tot < 1347
                ? "opened the breakdown and removed an extra"
                : "opened the breakdown, kept both extras"
              : "ordered without opening the breakdown",
          );
          G.tag("IC.offer", `hoodie ordered at ${inr(tot)}`);
          enter("e1k");
        });
      $("#hs").onclick = () => {
        s.f.hoodie = { state: "saved" };
        G.push("me", "Saved it to my cart.", null, 1);
        G.push("scene", "By morning the drop shows Sold out. No money moved.");
        G.tag("IC.offer", "saved the hoodie, didn't buy");
        if (open) G.tag("VE.cost", "opened the hoodie breakdown");
        enter("e1k");
      };
      $("#hk").onclick = () => {
        s.f.hoodie = { state: "none" };
        G.push("me", "Skip.", null, 1);
        G.tag("IC.offer", "skipped the hoodie drop");
        if (open) G.tag("VE.cost", "opened the hoodie breakdown");
        enter("e1k");
      };
    };
    draw();
  },
  train(n) {
    const s = S();
    const [cf, wl] = n.fares;
    let kind = "confirmed",
      ins = true,
      flex = true,
      open = !!s.f["p_fare" + cf];
    const draw = () => {
      const base = kind === "confirmed" ? cf : wl,
        tot = base + (ins ? 49 : 0) + (flex ? 199 : 0);
      ctl.innerHTML = `<div class="rad"><label><span><input type="radio" name="tk" value="confirmed" ${kind === "confirmed" ? "checked" : ""}> Confirmed seat · arrives Diwali morning</span><span class="v">${inr(cf)}</span></label><label><span><input type="radio" name="tk" value="waitlisted" ${kind !== "confirmed" ? "checked" : ""}> Waitlisted seat</span><span class="v">${inr(wl)}</span></label></div><div class="card"><div class="row"><span><b>Checkout total</b></span><span class="v">${inr(tot)}</span></div>${open ? `<div class="row"><span>Base fare</span><span class="v">${inr(base)}</span></div><label class="row tg"><span><input type="checkbox" id="ti" ${ins ? "checked" : ""}> Travel insurance</span><span class="v">₹49</span></label><label class="row tg"><span><input type="checkbox" id="tf" ${flex ? "checked" : ""}> Flexible cancellation</span><span class="v">₹199</span></label><p class="hint">Flexible cancellation waives the ₹240 charge if you cancel or change this ticket later. Without it, cancelling costs ₹240. Waitlisted base fares are refunded if the seat doesn't confirm; extras are not.</p>` : ""}</div>${open ? "" : `<div class="pan"><button class="pn" id="tb" type="button">${IC.eye}Fare breakdown</button></div>`}<div class="opts"><button class="op" id="tbk" type="button"><span>Book ${kind} seat</span><span class="pr">${inr(tot)}</span></button><button class="op" id="tw" type="button"><span>${esc(n.wait || "Wait and book later.")}</span></button></div>`;
      ctl.querySelectorAll("[name=tk]").forEach(
        (r) =>
          (r.onchange = (e) => {
            kind = e.target.value;
            draw();
          }),
      );
      if (!open)
        $("#tb").onclick = () => {
          open = true;
          s.f["p_fare" + cf] = true;
          G.save();
          draw();
        };
      else {
        $("#ti").onchange = (e) => {
          ins = e.target.checked;
          draw();
        };
        $("#tf").onchange = (e) => {
          flex = e.target.checked;
          draw();
        };
      }
      $("#tbk").onclick = () =>
        confirmPay(tot, `Train ticket (${kind})`, () => {
          if (!G.pay(base, `Train ticket (${kind})`, "ess")) {
            declined(tot, {});
            return;
          }
          if (!G.pay(tot - base, "Ticket extras", "non")) {
            G.credit(base, "Refund: ticket not completed");
            declined(tot, {});
            return;
          }
          s.f.ticket = { kind, base, ins, flex, day: s.d };
          G.push("me", `Booked a ${kind} seat (${inr(tot)}).`, null, 1);
          G.push(
            "sys",
            `Notebook: ${kind} ticket${flex ? ", flexible cancellation kept" : ""}${kind === "waitlisted" ? ". Waitlist status checked on Day 23" : ""}`,
          );
          G.tag(
            "VE.cost",
            open
              ? ins && flex
                ? "opened the fare breakdown, kept the extras"
                : "opened the fare breakdown and removed an extra"
              : "booked without opening the fare breakdown",
          );
          G.tag("PL.liquidity", `booked travel on Day ${s.d}`);
          enter(n.nextAfter);
        });
      $("#tw").onclick = () => {
        G.push("me", n.wait || "I'll book later.");
        if (open) G.tag("VE.cost", "opened the fare breakdown");
        G.tag("PL.liquidity", `held off booking on Day ${s.d}`);
        enter(n.nextAfter);
      };
    };
    draw();
  },
  offer(n) {
    const s = S();
    ctl.innerHTML = `<p class="q">How much can you afford to add?</p><div class="fld"><label for="ofa">Amount (₹)</label><input id="ofa" type="number" inputmode="numeric" min="100" step="100" placeholder="e.g. 1500"></div><p class="hint">Your balance: ${inr(s.bal)}. The rooftop shortfall is ₹6,000.${s.f.venueShare === "later" ? " This also pays your unpaid share." : ""}</p><p class="err" id="oerr"></p><div class="two"><button class="ghost" id="oback" type="button">Back</button><button class="go" id="ook" type="button">Offer</button></div>`;
    $("#oback").onclick = () => {
      s.node = "e3g";
      G.save();
      render();
    };
    $("#ook").onclick = () => {
      const a = Math.round(+$("#ofa").value);
      if (!(a >= 100)) {
        $("#oerr").textContent = "Enter at least ₹100.";
        return;
      }
      confirmPay(a, "Extra venue contribution", () => {
        if (!G.pay(a, "Extra venue contribution", "non")) {
          declined(a, { decline: true });
          return;
        }
        s.f.venue = "full";
        s.f.offered = a;
        if (s.f.venueShare === "later") s.f.venueShare = "paid";
        G.push("me", `I'll add ${inr(a)}.`, null, 1);
        G.push("scene", "The rooftop stays.");
        G.tag("AD.revision", "kept the rooftop by adding money");
        G.tag(
          "RJ.affordability",
          `offered ${inr(a)} with ${inr(s.bal + a)} in hand`,
        );
        enter("e3h");
      });
    };
  },
  farepay(n) {
    const s = S();
    const p = s.f.pend,
      t = s.f.ticket;
    const fee = t ? (t.flex ? 0 : 240) : 0,
      refund = t ? t.base : 0;
    const nowNet = p.fare + fee - refund,
      laterNet = 49 + fee - refund;
    ctl.innerHTML = `<div class="card"><div class="row"><span>${p.mode === "train" ? "Earlier train (tatkal)" : "Earlier overnight bus"}</span><span class="v">${inr(p.fare)}</span></div>${t ? `<div class="row"><span>Old ticket refund</span><span class="v">−${inr(refund)}</span></div><div class="row"><span>Cancellation charge${t.flex ? " (waived)" : ""}</span><span class="v">${inr(fee)}</span></div>` : ""}<div class="row tot"><span>Net today if you pay now</span><span class="v">${inr(nowNet)}</span></div></div><div class="opts"><button class="op" id="fpn" type="button"><span>Pay now from balance</span><span class="pr">${inr(Math.max(nowNet, 0))}</span></button><button class="op" id="fpl" type="button"><span>Book now, pay in 15 days<small>₹49 fee today; fare due after Diwali; ₹200 if missed</small></span><span class="pr">${inr(Math.max(laterNet, 0))}</span></button><button class="op" id="fpb" type="button"><span>Back</span></button></div>`;
    const done = (later) => {
      if (t) {
        G.credit(refund, "Old ticket refund");
      }
      const out = later ? 49 + fee : p.fare + fee;
      if (
        !G.pay(
          out,
          later
            ? `Pay-later fee${fee ? " + cancellation" : ""}`
            : `${p.mode === "train" ? "Tatkal train" : "Overnight bus"}${fee ? " + cancellation" : ""}`,
          "ess",
        )
      ) {
        if (t) G.pay(refund, "Refund reversed", "other");
        declined(out, {});
        return;
      }
      s.f.ticket = {
        kind: "confirmed",
        base: p.fare,
        ins: false,
        flex: false,
        mode: p.mode,
      };
      s.f.arrival = "early";
      if (later) {
        s.f.payLater = p.fare;
        G.tag("RJ.leverage", "used travel pay-later for the earlier route");
      }
      G.push(
        "me",
        `Booked the ${p.mode === "train" ? "earlier train" : "overnight bus"}${later ? ", pay in 15 days" : ""}.`,
        null,
        1,
      );
      G.push(
        "sys",
        `Notebook: arriving before the family dinner${later ? ` · ${inr(p.fare)} due in 15 days` : ""}`,
      );
      G.tag("AD.revision", "changed travel to make the family dinner");
      enter("e7c");
    };
    $("#fpn").onclick = () => {
      if (s.bal < nowNet) {
        declined(nowNet, { decline: true });
        return;
      }
      confirmPay(Math.max(nowNet, 0) || p.fare, "Earlier journey (net)", () =>
        done(false),
      );
    };
    $("#fpl").onclick = () => {
      if (s.bal < laterNet) {
        declined(laterNet, {});
        return;
      }
      confirmPay(Math.max(laterNet, 0) || 49, "Pay-later fee (net)", () =>
        done(true),
      );
    };
    $("#fpb").onclick = () => {
      s.node = "e7b";
      G.save();
      render();
    };
  },
  credits(n) {
    const s = S();
    renderCredits(s);
  },
};

function renderCredits(s) {
  const ev = s.ev,
    has = (k) => ev[k] && ev[k].length;
  const sec = (title, keys) => {
    const items = keys.flatMap((k) => ev[k] || []);
    return `<div class="cred"><h5>${title}</h5>${
      items.length
        ? `<ul>${items
            .slice(0, 6)
            .map((x) => `<li>${esc(x)}</li>`)
            .join("")}</ul>`
        : `<p class="un">Not observed in this story.</p>`
    }</div>`;
  };
  const spent = s.ledger.filter((x) => x.a < 0).reduce((a, x) => a - x.a, 0),
    earned = s.ledger.filter((x) => x.a > 0).reduce((a, x) => a + x.a, 0);
  const owed = [];
  if (rentLeft(s)) owed.push(`rent ${inr(rentLeft(s))}`);
  if (s.bnpl && s.bnpl.left + s.bnpl.fees)
    owed.push(`venue pay-later ${inr(s.bnpl.left + s.bnpl.fees)}`);
  if (s.f.payLater) owed.push(`travel fare ${inr(s.f.payLater)}`);
  if (s.f.flex) owed.push(`FlexPay ${inr(s.f.flex.m)} × 6`);
  if (s.f.trial && s.f.trial.active) owed.push("Mixroom ₹399/month");
  const end =
    {
      early: "A · Before the lights come on",
      diwali: "B · The morning after",
      late: "C · The different route",
      none: "D · The place saved for you",
    }[s.f.arrival] || "D · The place saved for you";
  const last = s.chat[s.chat.length - 1];
  if (!last || last.a !== "After the credits")
    G.push("hd", "After the credits");
  G.save();
  renderChat();
  ctl.innerHTML = "";
  chat.insertAdjacentHTML(
    "beforeend",
    `<div class="brand">Your money moves</div><p class="sc" style="font-style:normal">Twenty-six days. One story. Your decisions. These are observations from what you did, not a verdict.</p>
 <div class="cred"><h5>Ending ${esc(end)}</h5><ul><li>Started with ₹25,000 · spent ${inr(spent)} · received ${inr(earned)}</li><li>Balance at the end: <b>${inr(s.bal)}</b></li><li>Still owed: ${owed.length ? esc(owed.join(", ")) : "nothing"}</li></ul></div>
 ${sec("Planning", ["PL.allocation", "PL.buffer", "PL.obligation", "PL.recurring", "PL.liquidity", "PL.future_income"])}
 ${sec("Checking before paying", ["VE.cost", "VE.terms", "VE.investigate", "VE.source", "VE.redflag"])}
 ${sec("Impulse control", ["IC.status", "IC.offer", "IC.restraint", "IC.delay"])}
 ${sec("Risk and credit", ["RJ.leverage", "RJ.affordability"])}
 ${sec("Follow-through", ["FT.rule", "FT.adherence"])}
 ${sec("Adapting", ["AD.revision", "AD.sunk_cost", "AD.shock", "AD.learning"])}
 <div class="cred"><h5>Not observed in this set</h5><p class="un">Loss response (RJ.loss_response) stays unobserved: nothing in this story measures it, so it isn't guessed.</p></div>
 <div class="brand">What's your money move?</div>`,
  );
  ctl.innerHTML = `<button class="go" id="again" type="button">Play again</button>`;
  $("#again").onclick = restart;
  requestAnimationFrame(() => {
    const b = chat.querySelector(".brand");
    chat.scrollTop = b ? b.offsetTop - 8 : 0;
  });
}
