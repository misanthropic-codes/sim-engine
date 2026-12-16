function setCap(t) {
  const el = $("#cap");
  el.textContent = t;
  el.classList.remove("fade");
  void el.offsetWidth;
  el.classList.add("fade");
}
let toastQ = [],
  toastOn = false;
function toast(t) {
  toastQ.push(t);
  if (!toastOn) nextToast();
}
function nextToast() {
  const t = toastQ.shift();
  if (!t) {
    toastOn = false;
    return;
  }
  toastOn = true;
  SND.sfx("note");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `${IC.note}<span>${esc(t.replace(/^Notebook: /, ""))}</span>`;
  $("#toasts").appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => {
      el.remove();
      nextToast();
    }, 350);
  }, 2600);
}
function nameOf(sp) {
  return sp === "GRANDFATHER"
    ? "Dadu"
    : sp === "HOME"
      ? "Home"
      : sp.charAt(0) + sp.slice(1).toLowerCase();
}
function openSheet(html, bind) {
  sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true">${html}</div>`;
  sheet.hidden = false;
  bind && bind(sheet);
  const b = sheet.querySelector(".go") || sheet.querySelector("button");
  b && b.focus();
}
function closeSheet() {
  sheet.hidden = true;
  sheet.innerHTML = "";
}
sheet.addEventListener("click", (e) => {
  e.stopPropagation();
  if (e.target === sheet) {
    closeSheet();
    if (mode === "play") play();
  }
});
function confirmPay(amt, label, ok) {
  const s = S();
  const after = s.bal - amt;
  openSheet(
    `<h3>Confirm payment</h3><p>${esc(label)}</p><div class="bigamt">${inr(amt)}</div><p class="hint">Balance now ${inr(s.bal)} · after ${after < 0 ? "not enough" : inr(after)}</p><div class="btns"><button class="ghost" data-x type="button">Cancel</button><button class="go" data-ok type="button">Pay ${inr(amt)}</button></div>`,
    (el) => {
      el.querySelector("[data-x]").onclick = () => {
        emit("payment_cancelled", { payload: { amount: amt, label } });
        closeSheet();
      };
      el.querySelector("[data-ok]").onclick = () => {
        closeSheet();
        ok();
      };
    },
  );
}
function openPanel(p) {
  const s = S();
  s.f["p_" + p.id] = true;
  G.save();
  const t0 = performance.now();
  emit("panel_opened", { payload: { panel: p.id, title: p.t } });
  openSheet(
    `<h3>${esc(p.t)}</h3><p>${esc(val(p.body, s))}</p><div class="btns one"><button class="go" data-x type="button">Got it</button></div>`,
    (el) => {
      el.querySelector("[data-x]").onclick = () => {
        emit("panel_closed", {
          payload: { panel: p.id, ms_open: Math.round(performance.now() - t0) },
        });
        closeSheet();
        const n = N[S().node];
        showPanel(n);
      };
    },
  );
}

/* ---------- full-screen cards: title, cast, episode, credits ---------- */
function showCard(html, bind) {
  card.innerHTML = `<div class="cd">${html}</div>`;
  card.hidden = false;
  hidePanel();
  bind && bind(card);
  const b = card.querySelector(".go");
  b && b.focus({ preventScroll: true });
  card.scrollTop = 0;
}
function hideCard() {
  card.hidden = true;
  card.innerHTML = "";
}
function showTitle() {
  showCard(
    `<div class="ttl"><small>An AlphaPE Original</small><h1>Ghar Wapsi</h1><p>Twenty-six days before Diwali. ₹25,000. Five friends, one little sister, and one way home.</p><button class="go" id="tstart" type="button">Start</button>${S().started ? "" : ""}</div>`,
    (c) => {
      c.querySelector("#tstart").onclick = () => {
        SND.init();
        SND.sfx("tap");
        const s = S();
        if (!s.started) showAvatar();
        else showCast();
      };
    },
  );
}
function showAvatar() {
  const t0 = performance.now();
  showCard(
    `<h2>Who are you in this story?</h2><p class="sub">Pick how you look. It changes your character, not the story or your score.</p><div class="avg"><button class="av" data-g="m" type="button"><span class="avp">${A.charSVG("you", true)}</span><b>Him</b></button><button class="av" data-g="f" type="button"><span class="avp">${A.charSVG("youF", true)}</span><b>Her</b></button></div>`,
    (c) => {
      c.querySelectorAll("[data-g]").forEach(
        (b) =>
          (b.onclick = () => {
            SND.sfx("tap");
            const s = S();
            s.f.avatar = b.dataset.g;
            G.save();
            $("#me").dataset.ex = "neutral";
            $("#me").innerHTML = A.charSVG(meId(), true, "neutral");
            emit("avatar_chosen", {
              scene_id: null,
              payload: {
                avatar: b.dataset.g,
                ms: Math.round(performance.now() - t0),
              },
            });
            showCast();
          }),
      );
      c.querySelector("[data-g]").focus();
    },
  );
}
function showCast() {
  showCard(
    `<h2>Meet the people</h2><p class="sub">You'll get to know them over 26 days. Tap anyone later in the Notebook to see them again.</p><div class="castg">${CAST.map(([id, nm, bio]) => `<div class="cc"><div class="cp">${A.charSVG(id === "you" ? meId() : id)}</div><b>${nm}</b><p>${esc(bio)}</p></div>`).join("")}</div><div class="how"><b>How to play</b><span>Conversations play by themselves; tap to hurry them along. When it's your turn, walk around with the arrow buttons (or ← → keys, or tap the floor). Walk up to people and things and press the button that appears (on a laptop: ← → walk, E or Space uses what's next to you, Enter takes you to what needs you, → or Space moves conversations on); answer your phone when it buzzes. Every rupee you spend is confirmed on your phone, and the Notebook keeps your bills and promises.</span></div><button class="go" id="cgo" type="button">Begin Episode 1</button>`,
    (c) => {
      c.querySelector("#cgo").onclick = () => {
        hideCard();
        const s = S();
        if (!s.started) {
          s.started = true;
          emit("run_started", {
            scene_id: null,
            payload: {
              screen: { w: innerWidth, h: innerHeight },
              touch: "ontouchstart" in window,
            },
          });
          enter("e1a");
        } else play();
      };
    },
  );
}
function showEpisode(n) {
  SND.sfx("episode");
  const s = S(),
    [t, tag, prev, goal] = EP[n];
  showCard(
    `<div class="epc"><small>Episode ${n} of 8</small><h2>${esc(t)}</h2><p class="tagl">${esc(tag)}</p>${prev.length ? `<div class="prev"><b>Previously</b><ul>${prev.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}<div class="goal"><b>This episode</b><span>${esc(goal)}</span></div><p class="stat">Day ${s.d} · ${inr(s.bal)} in your account${todos(s).length ? ` · ${todos(s).length} thing${todos(s).length > 1 ? "s" : ""} on your to-do list` : ""}</p><button class="go" id="ego" type="button">Play</button></div>`,
    (c) => {
      c.querySelector("#ego").onclick = () => {
        hideCard();
        play();
      };
    },
  );
}
function renderCredits(s) {
  SND.sfx("festive");
  SND.setMood("home");
  if (!run().done) {
    run().done = true;
    const sp = s.ledger.filter((x) => x.a < 0).reduce((a, x) => a - x.a, 0);
    emit("run_completed", {
      payload: {
        ending: s.f.arrival || "none",
        balance: s.bal,
        spent: sp,
        taps: run().taps,
        skips: run().skips,
        walked_tiles: +run().walk.toFixed(1),
      },
    });
  }
  const ev = s.ev;
  const sec = (title, keys) => {
    const items = keys.flatMap((k) => ev[k] || []);
    return `<div class="cred"><h5>${title}</h5>${
      items.length
        ? `<ul>${items
            .slice(0, 7)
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
  showCard(
    `<div class="credc"><small>After the credits</small><h2>Your money moves</h2><p class="sub">Twenty-six days. One story. Your decisions. These are observations from what you did, not a verdict.</p>
 <div class="cred hi"><h5>Ending ${esc(end)}</h5><ul><li>Started with ₹25,000 · spent ${inr(spent)} · received ${inr(earned)}</li><li>Balance at the end: <b>${inr(s.bal)}</b></li><li>Still owed: ${owed.length ? esc(owed.join(", ")) : "nothing"}</li></ul></div>
 <div class="credg">${sec("Planning", ["PL.allocation", "PL.buffer", "PL.obligation", "PL.recurring", "PL.liquidity", "PL.future_income"])}${sec("Checking before paying", ["VE.cost", "VE.terms", "VE.investigate", "VE.source", "VE.redflag"])}${sec("Impulse control", ["IC.status", "IC.offer", "IC.restraint", "IC.delay"])}${sec("Risk and credit", ["RJ.leverage", "RJ.affordability"])}${sec("Follow-through", ["FT.rule", "FT.adherence"])}${sec("Adapting", ["AD.revision", "AD.sunk_cost", "AD.shock", "AD.learning"])}</div>
 <p class="un">Loss response (RJ.loss_response) isn't measured in this story, so it stays unobserved rather than guessed.</p>
 <div class="brand">What's your money move?</div><div class="btns"><button class="ghost" id="seeData" type="button">See collected data</button><button class="go" id="again" type="button">Play again</button></div></div>`,
    (c) => {
      c.querySelector("#again").onclick = restart;
      c.querySelector("#seeData").onclick = () => {
        hideCard();
        openData();
        const x = sheet.querySelector("[data-x]");
        x.onclick = () => {
          closeSheet();
          renderCredits(S());
        };
      };
    },
  );
}

/* ---------- to-do, notebook, log, HUD ---------- */
function todos(s) {
  const f = s.f,
    t = [];
  const r = rentLeft(s);
  if (r && !s.rent.paid)
    t.push(
      s.rent.sched && !s.rent.late
        ? `Rent ${inr(r)} scheduled for Day ${s.rent.sched}`
        : `Pay rent ${inr(r)}${s.rent.late ? " (late fee added)" : " by Day 4, 6 PM"}`,
    );
  if (f.venueShare === "later")
    t.push("Pay your ₹1,500 venue share by Day 3, 6 PM");
  if (s.bnpl && s.bnpl.left > 0)
    t.push(`Venue instalment ₹500 on Day ${s.d < 10 ? 10 : 17}, 6 PM`);
  if (f.promise && !f.ticket && s.d <= f.promise)
    t.push(`Book your ticket: you promised Mini, Day ${f.promise}`);
  else if (!f.ticket && !f.arrival && s.ep >= 3)
    t.push("Book a way home before Diwali");
  if (f.trial && f.trial.active && !f.trial.renewed && s.d <= 11)
    t.push("Mixroom renews at ₹399 on Day 11");
  if (f.task === "album" && f.taskDone === undefined)
    t.push("Make the photo album by Day 16");
  if (f.task === "setup" && f.taskDone === undefined)
    t.push("Help set up the Last Night on Day 17");
  if (f.rule && f.rule.ok === undefined)
    t.push(
      `Your rule: non-essentials within ${inr(f.rule.limit)} until Day ${f.rule.day}`,
    );
  if (s.d >= 18 && !f.phone) t.push("Sort out a phone");
  return t;
}
function renderHud() {
  const s = S();
  const ep = s.ep ? EP[s.ep] : null;
  $("#hEp").textContent = ep ? `Ep ${s.ep} · ${ep[0]}` : "Ghar Wapsi";
  const vd = s.vd || s.d,
    vm = s.vm !== undefined ? s.vm : s.m;
  $("#hDay").innerHTML =
    `Day ${vd} <span>· ${G.clock(vd, vm)}${vd < 27 ? ` · ${27 - vd} days to Diwali` : " · Diwali"}</span>`;
  $("#hBal").textContent = inr(s.bal);
  const n = todos(s).length;
  $("#hTodo").textContent = n ? String(n) : "";
  if (G.flash()) {
    const b = $("#balBtn");
    b.classList.remove("flash");
    void b.offsetWidth;
    b.classList.add("flash");
  }
  if (!$("#nb").hidden) renderNB();
}
function renderNB() {
  const s = S(),
    f = s.f;
  const kv = (k, v, c) =>
    `<div class="kv ${c || ""}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
  const t = todos(s);
  const KN = {
    rentPay: "Rent payment",
    rentDue: "Rent deadline",
    share: "Venue share deadline",
    inst: "Venue instalment ₹500",
    remind: "Mixroom reminder",
    renew: "Mixroom renews ₹399",
    shift: "Crew shift pay",
    rule: "Your rule check",
    hoodie: "Hoodie delivery",
    prints: "Prints arrive",
  };
  const q = s.q
    .filter((e) => !(e.k === "rentDue" && (s.rent.paid || !s.rent.owed)))
    .slice(0, 6);
  const rem = [];
  if (f.promise !== undefined)
    rem.push([
      "Promise to Mini",
      f.promise
        ? `book by Day ${f.promise}${f.promiseKept === true ? " · kept" : f.promiseKept === false ? " · missed" : ""}`
        : "none",
    ]);
  if (f.buffer) rem.push(["Emergency label", inr(f.buffer)]);
  if (f.hoodie) rem.push(["Hoodie", f.hoodie.state]);
  if (f.venueShare) rem.push(["Venue share", f.venueShare]);
  if (f.venue) rem.push(["Last Night venue", f.venue]);
  rem.push([
    "Ticket home",
    f.ticket ? `${f.ticket.kind}${f.ticket.flex ? ", flexible" : ""}` : "none",
  ]);
  if (f.trial)
    rem.push([
      "Mixroom",
      f.trial.cancelled
        ? "cancelled"
        : f.trial.renewed
          ? "₹399/month"
          : f.trial.active
            ? "trial"
            : "off",
    ]);
  if (f.shift) rem.push(["Crew shift", inr(f.shift)]);
  if (f.phone) rem.push(["Phone", f.phone]);
  $("#nbBody").innerHTML =
    `<h4>To-do</h4>${t.length ? `<ul class="todo">${t.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="nbx">Nothing pending.</p>`}
 <h4>Coming up</h4>${q.length ? q.map((e) => kv(KN[e.k] || e.k, `Day ${e.d}, ${G.clock(e.d, e.m)}`)).join("") : `<p class="nbx">Nothing scheduled.</p>`}
 <h4>Money</h4>${kv("Balance", inr(s.bal))}${
   s.ledger
     .slice(-8)
     .reverse()
     .map((l) =>
       kv(
         `Day ${l.d} · ${l.t}`,
         (l.a > 0 ? "+" : "−") + inr(Math.abs(l.a)),
         l.a > 0 ? "pos" : "neg",
       ),
     )
     .join("") || `<p class="nbx">No payments yet.</p>`
 }
 <h4>What the game remembers</h4>${rem.map((x) => kv(x[0], String(x[1]))).join("")}
 <h4>People</h4><div class="mini-cast">${CAST.slice(1)
   .map(
     ([id, nm, bio]) =>
       `<div title="${esc(bio)}"><div class="mc">${A.charSVG(id)}</div><span>${nm}</span></div>`,
   )
   .join("")}</div>`;
}
function openNB() {
  clearTimeout(timer);
  emit("notebook_opened", {
    payload: { on_your_turn: mode === "gate" || mode === "choose" },
  });
  $("#nb").hidden = false;
  renderNB();
  $("#nbClose").focus();
}
function closeNB() {
  $("#nb").hidden = true;
  if (mode === "play") play();
}
function openLog() {
  clearTimeout(timer);
  emit("story_log_opened");
  const s = S();
  const rows = s.chat
    .slice(0, s.shown)
    .filter(
      (e) =>
        ["msg", "me", "scene", "bank"].includes(e.k) && !(e.k === "me" && e.c),
    )
    .slice(-40);
  openSheet(
    `<h3>Story so far</h3><div class="log">${rows.map((e) => (e.k === "msg" ? `<p><b style="color:${COL[e.a] || "#6b5a60"}">${esc(nameOf(e.a))}</b> ${esc(e.b)}</p>` : e.k === "me" ? `<p><b>You</b> ${esc(e.a)}</p>` : e.k === "bank" ? `<p class="lb">${esc(e.a)}</p>` : `<p class="ln">${esc(e.a)}</p>`)).join("") || "<p>Nothing yet.</p>"}</div><div class="btns one"><button class="go" data-x type="button">Back to the story</button></div>`,
    (el) => {
      el.querySelector("[data-x]").onclick = () => {
        closeSheet();
        if (mode === "play") play();
      };
      const l = el.querySelector(".log");
      l.scrollTop = l.scrollHeight;
    },
  );
}
function restart() {
  clearTimeout(timer);
  MV.dir = 0;
  MV.target = null;
  closeSheet();
  hideCard();
  clearGate();
  hideBubble();
  hideCine();
  hideCall();
  G.reset();
  bgKey = "";
  $("#me").dataset.ex = "neutral";
  $("#me").innerHTML = A.charSVG(meId(), true, "neutral");
  world.querySelectorAll(".actor:not(#me)").forEach((e) => e.remove());
  $("#cap").textContent = "";
  const s = S();
  s.bg = "bedroom";
  s.vbg = "bedroom";
  s.vcast = [];
  meX = 38;
  $("#me").style.left = "38%";
  camTo(44, true);
  renderBg();
  renderHud();
  showTitle();
}

/* ---------- input ---------- */
stage.addEventListener("click", (e) => {
  if (e.target.closest("input,label,.panel,.sheet,.card,#notif,.ctrls,.spot"))
    return;
  const act = e.target.closest(".actor:not(#me)");
  if (act && canMove()) {
    walkTo(
      parseFloat(act.style.left) + (parseFloat(act.style.left) > meX ? -6 : 6),
    );
    return;
  }
  if (mode === "play" || mode === "read") {
    advance();
    return;
  }
  if (canMove() && !e.target.closest(".pad,#actBtn")) {
    const r = stage.getBoundingClientRect();
    walkTo(((e.clientX - r.left + camX) / world.offsetWidth) * 100);
  }
});
/* keyboard: → ↓ Space Enter move the story on; ← → or A D walk on your turn; E or Space use what's next to you;
   Enter takes you to what needs you; ↑ ↓ pick between choices; Esc closes */
document.addEventListener("keydown", (e) => {
  if (e.target.closest("input,textarea,select")) return;
  const k = e.key.toLowerCase();
  if (k === "escape") {
    if (!sheet.hidden) closeSheet();
    else if (!$("#nb").hidden) closeNB();
    return;
  }
  if (!sheet.hidden || !card.hidden || !$("#nb").hidden) {
    if (k.startsWith("arrow")) {
      const box = !sheet.hidden ? sheet : !card.hidden ? card : $("#nb");
      const bs = [...box.querySelectorAll("button:not([disabled])")];
      if (bs.length) {
        e.preventDefault();
        const i = bs.indexOf(document.activeElement);
        bs[
          (i + (k === "arrowdown" || k === "arrowright" ? 1 : -1) + bs.length) %
            bs.length
        ].focus();
      }
    }
    return;
  }
  if (mode === "play" || mode === "read") {
    if (
      k === "arrowright" ||
      k === "arrowdown" ||
      ((k === " " || k === "enter") && !e.target.closest("button"))
    ) {
      e.preventDefault();
      advance();
    }
    return;
  }
  if (canMove()) {
    if (k === "arrowleft" || k === "a" || k === "arrowright" || k === "d") {
      e.preventDefault();
      MV.target = null;
      MV.dir = k === "arrowleft" || k === "a" ? -1 : 1;
      return;
    }
    if (k === "enter") {
      e.preventDefault();
      if (MV.near && MV.near.gate) {
        interact();
        return;
      }
      const g = world.querySelector(".spot.gate");
      if (g) g.click();
      else if (!$("#notif").hidden) $("#ntOpen").click();
      else if (MV.near) interact();
      return;
    }
    if (k === "e" || k === " ") {
      e.preventDefault();
      if (MV.near) interact();
      else {
        const g = world.querySelector(".spot.gate");
        if (g) g.click();
        else if (!$("#notif").hidden) $("#ntOpen").click();
      }
      return;
    }
    return;
  }
  if (mode === "choose" && (k === "arrowdown" || k === "arrowup")) {
    const bs = [...ctl.querySelectorAll("button:not([disabled])")];
    if (!bs.length) return;
    e.preventDefault();
    const i = bs.indexOf(document.activeElement);
    bs[
      i < 0 ? 0 : (i + (k === "arrowdown" ? 1 : -1) + bs.length) % bs.length
    ].focus();
  }
});
document.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (
    ((k === "arrowleft" || k === "a") && MV.dir < 0) ||
    ((k === "arrowright" || k === "d") && MV.dir > 0)
  )
    MV.dir = 0;
});
window.addEventListener("blur", () => {
  MV.dir = 0;
});
document.querySelectorAll(".pad button").forEach((b) => {
  const d = +b.dataset.dir;
  const on = (e) => {
    e.preventDefault();
    e.stopPropagation();
    SND.init();
    if (!canMove()) return;
    MV.target = null;
    MV.dir = d;
    b.classList.add("on");
    b.setPointerCapture && b.setPointerCapture(e.pointerId);
  };
  const off = (e) => {
    if (MV.dir === d) MV.dir = 0;
    b.classList.remove("on");
  };
  b.addEventListener("pointerdown", on);
  b.addEventListener("pointerup", off);
  b.addEventListener("pointercancel", off);
  b.addEventListener("lostpointercapture", off);
  b.addEventListener("click", (e) => e.stopPropagation());
  b.addEventListener("contextmenu", (e) => e.preventDefault());
});
$("#actBtn").onclick = (e) => {
  e.stopPropagation();
  interact();
};
$("#skipBtn").onclick = (e) => {
  e.stopPropagation();
  skip();
};
$("#logBtn").onclick = (e) => {
  e.stopPropagation();
  openLog();
};
$("#dataBtn").onclick = (e) => {
  e.stopPropagation();
  openData();
};
const setAuto = (v) => {
  auto = v;
  try {
    localStorage.setItem("gw_auto", v ? "1" : "0");
  } catch (e) {}
  $("#autoBtn").setAttribute("aria-pressed", v);
  $("#autoBtn span").textContent = v ? "Auto" : "Paused";
  if (v && mode === "read") play();
};
$("#autoBtn").onclick = (e) => {
  e.stopPropagation();
  setAuto(!auto);
};
setAuto(auto);
$("#balBtn").onclick = openNB;
$("#todoBtn").onclick = openNB;
$("#nbClose").onclick = closeNB;
$("#restart").onclick = () => {
  clearTimeout(timer);
  openSheet(
    `<h3>Start over?</h3><p>Your current run will be cleared.</p><div class="btns"><button class="ghost" data-x type="button">Cancel</button><button class="go" data-ok type="button">Start over</button></div>`,
    (el) => {
      el.querySelector("[data-x]").onclick = () => {
        closeSheet();
        if (mode === "play") play();
      };
      el.querySelector("[data-ok]").onclick = restart;
    },
  );
};
window.addEventListener("resize", () => {
  renderActors();
  hideBubble();
  camTo(camF, true);
});

const SICON = {
  all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>',
  sfx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
};
const SLBL = {
  all: "Music and sounds on",
  sfx: "Sounds only, music off",
  off: "All sound off",
};
function renderSnd() {
  const p = SND.pref(),
    b = $("#sndBtn");
  b.innerHTML = SICON[p];
  b.setAttribute("aria-label", SLBL[p]);
  b.title = SLBL[p];
}
$("#sndBtn").onclick = () => {
  const p = SND.cycle();
  renderSnd();
  toast(SLBL[p]);
};
renderSnd();
document.addEventListener("pointerdown", () => SND.init(), { once: true });
window.GW_UI = { enter, play, skip, choose, render, advance, mode: () => mode };
/* ---------- boot ---------- */
{
  const s = S();
  if (!s.bg) s.bg = "bedroom";
  if (!s.vbg) s.vbg = s.bg;
  $("#me").dataset.ex = "neutral";
  $("#me").innerHTML = A.charSVG(meId(), true, "neutral");
  $("#me").style.left = meX + "%";
  camTo(44, true);
  renderBg();
  renderActors();
  renderHud();
  if (!s.started) showTitle();
  else if (s.node === "credits") renderCredits(s);
  else {
    const n = N[s.node];
    if (s.shown >= s.chat.length && (n.choices || n.ui)) awaitPlayer(n);
    else play();
  }
}

}
