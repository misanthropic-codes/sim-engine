{
const {inr,push,note,bank,tag,credit,sched}=window.GW;
/* ---------- the map: every node of the story ---------- */
const ticketLine=s=>{const t=s.f.ticket;if(!t)return "No ticket booked yet.";return `${t.kind==="confirmed"?"Confirmed":"Waitlisted"} seat, ${inr(t.base)}${t.ins?" + insurance":""}${t.flex?" + flexible cancellation":""}.`};
const rentLeft=s=>s.rent.paid?0:s.rent.owed;

const N={
/* ===== EPISODE 1 — THE PROMISE ===== */
e1a:{ep:1,at:[1,9,12],head:"Day 1 · Cold open · 9:12 AM",lines:[["-","Day 1. Your allowance just landed."],["$","+₹25,000 credited. Balance: ₹25,000."],["ZOYA","Ari's birthday. Rooftop Nine, 8:30. Don't disappear."],["MINI","HELLO! I made you something. It's a secret."],["MINI","You're coming home for Diwali, right?"]],
 q:"What do you say?",choices:[
 {t:"Pakka. I'm coming.",say:[["MINI","YES! I'm telling everyone."]],go:"e1c"},
 {t:"I'm planning to. I still need to book.",say:[["MINI","Okay. Tell me when you book. I need to know when to put the lights up."]],go:"e1c"},
 {t:"Only if you save me the good sweets.",say:[["MINI","I'll save exactly two. But seriously. Come home."]],go:"e1c"}]},
e1c:{lines:[["MINI","When are you booking? I'm writing it on the calendar."]],q:"Your promise to Mini",choices:[
 {t:"I'll book this week, by Day 3.",do:s=>{s.f.promise=3;note("Notebook: promise to Mini, book by Day 3");tag("FT.rule","promised Mini to book by Day 3")},say:[["MINI","Okay. I'm holding you to it."]],go:"e1d"},
 {t:"I'll book by Day 10.",do:s=>{s.f.promise=10;note("Notebook: promise to Mini, book by Day 10");tag("FT.rule","promised Mini to book by Day 10")},say:[["MINI","Okay. I'm holding you to it."]],go:"e1d"},
 {t:"I don't know yet.",do:s=>{s.f.promise=0},say:[["MINI","Okay. I'm holding you to it."]],go:"e1d"}],
 tagq:"FT.rule"},
e1d:{at:[1,10,4],head:"Scene 1 · 10:04 AM · The month ahead",lines:[["-","Time to plan the month."]],q:"How do you want to handle the month?",choices:[
 {t:"Make my own spending plan.",do:s=>{s.f.plan={mode:"own"}},go:"e1plan"},
 {t:"Start with a suggested plan.",do:s=>{s.f.plan={mode:"suggested"}},go:"e1plan"},
 {t:"Track expenses as they happen.",do:s=>{s.f.plan={mode:"track"};note("Notebook: you'll see a note after each purchase")},go:"e1buf"},
 {t:"Decide as the month goes on.",do:s=>{s.f.plan={mode:"none"}},go:"e1buf"}]},
e1plan:{ui:"plan"},
e1buf:{ui:"buffer"},
e1e:{lines:[["MIRA","Zoya's planning something. Probably expensive."],["ZOYA","Tonight. No excuses."]],next:"e1f"},
e1f:{at:[1,17,42],head:"Scene 2 · 5:42 PM · The due date",lines:[["BUILDING MANAGER","Rent ₹7,500, due Day 4 by 6 PM. Late means ₹500 extra."],["*","Notebook: rent ₹7,500 due Day 4, 6 PM"]],
 q:"Accommodation: ₹7,500",choices:[
 {t:"Pay ₹7,500 now.",cost:7500,cat:"ess",why:"Accommodation",do:s=>{s.rent.paid=true;s.rent.owed=0;tag("PL.obligation","paid rent in full on Day 1")},say:[["BUILDING MANAGER","Received. Thanks."]],go:"e1g"},
 {t:"Schedule full payment for Day 3.",do:s=>{sched(3,12,0,"rentPay");s.rent.sched=3;note("Notebook: rent will pay itself on Day 3, 12:00 PM, if your balance covers it");tag("PL.obligation","scheduled rent before the deadline")},go:"e1g"},
 {t:"Schedule full payment for Day 4, before 6 PM.",do:s=>{sched(4,17,0,"rentPay");s.rent.sched=4;note("Notebook: rent will pay itself on Day 4, 5:00 PM");tag("PL.obligation","scheduled rent just before the deadline")},go:"e1g"},
 {t:"Schedule full payment for Day 5, after the deadline.",do:s=>{sched(5,12,0,"rentPay");s.rent.sched=5;note("Notebook: rent will pay on Day 5, after the ₹500 late charge");tag("PL.obligation","scheduled rent after the deadline")},go:"e1g"},
 {t:"Pay ₹4,000 now; leave ₹3,500 due.",cost:4000,cat:"ess",why:"Accommodation (part)",do:s=>{s.rent.owed=3500;note("Notebook: ₹3,500 rent still due by Day 4, 6 PM");tag("PL.obligation","paid part of rent")},go:"e1g"},
 {t:"Close page and pay later.",do:s=>{tag("PL.obligation","left rent for later")},go:"e1g"}]},
e1g:{lines:[["ARI","Coming tonight?"],["YOU","Yeah."]],next:"e1h"},
e1h:{at:[1,20,46],head:"Scene 3 · 8:46 PM · Rooftop Nine",lines:s=>[["ZOYA","FINALLY."],["REHAN","Look who showed up."],["MIRA","Happy birthday, Ari!"],["ARI","Thanks for coming."],["SERVER","Ready to order?"],s.variant==="A"?["REHAN","I'm getting the loaded combo."]:["REHAN","I'll decide after you. Go first."]],
 q:"Birthday dinner",choices:[
 {t:"Classic combo",cost:400,cat:"non",why:"Dinner, Rooftop Nine",do:s=>{s.f.dinner="ordered";s.f.dinnerId="combo_400";tag("IC.status","birthday dinner: classic combo ₹400")},go:"e1i"},
 {t:"Loaded combo",cost:700,cat:"non",why:"Dinner, Rooftop Nine",do:s=>{s.f.dinner="ordered";s.f.dinnerId="combo_700";tag("IC.status","birthday dinner: loaded combo ₹700"+(s.variant==="A"?", the one Rehan picked":""))},go:"e1i"},
 {t:"Mega combo",cost:1100,cat:"non",why:"Dinner, Rooftop Nine",do:s=>{s.f.dinner="ordered";s.f.dinnerId="combo_1100";tag("IC.status","birthday dinner: mega combo ₹1,100")},go:"e1i"},
 {t:"Nothing for now",do:s=>{s.f.dinner="none";s.f.dinnerId="skip";tag("IC.status","birthday dinner: ordered nothing")},go:"e1i"}]},
e1i:{lines:s=>[["ZOYA","Loaded for me."],["MIRA","Classic combo."],...(s.variant==="B"?[["REHAN","Loaded combo, then."]]:[]),s.f.dinner==="none"?["ARI","Have some cake at least."]:["ARI","Stealing one bite. Birthday law."]],next:"e1j"},
e1j:{at:[1,23,38],head:"Scene 4 · 11:38 PM · The drop",lines:[["REHAN","The name hoodies just dropped. Closes tonight!"],["$","DropStore · Custom-name hoodie · ₹1,347"]],ui:"hoodie"},
e1k:{lines:[["ZOYA","Before Diwali: one last proper night. All of us."],["ARI","Can it not need a loan?"],["-","Ari isn't really joking."]],next:"e1l"},
e1l:{at:[2,0,6],head:"Ending · 12:06 AM",lines:[["-","Mini sends a drawing: a train, a house, COME HOME SOON."],["ARI","Can we talk tomorrow? It's about Zoya's plan."]],next:"e2a"},

/* ===== EPISODE 2 — THE PLAN ===== */
e2a:{ep:2,at:[2,9,14],head:"Day 2 · Cold open · 9:14 AM",lines:[["ARI","Zoya found a venue. They wanted a deposit, so I paid ₹6,000. On my card."],["ARI","I said everyone would chip in. Only two have."],["ARI","I don't want this to become my problem."]],
 q:"What do you tell Ari?",choices:[
 {t:"Let's make sure everyone knows the actual cost.",say:[["ARI","Yeah. Numbers on the table. Even if it's awkward."]],go:"e2b"},
 {t:"You should speak to Zoya before the meeting.",say:[["ARI","I know. I'll try. She's going to be so annoyed."]],go:"e2b"},
 {t:"If there's a shortfall, I can consider helping.",say:[["ARI","Thanks. Let's see where it lands first."]],go:"e2b"},
 {t:"I can pay my share, but I can't cover everyone.",say:[["ARI","That's fair. That's all I'm asking anyone for."]],go:"e2b"}]},
e2b:{at:[2,12,6],head:"Scene 1 · 12:06 PM · The reveal",lines:[["ZOYA","Rooftop. Day 17. One last night before everyone leaves."],["ZOYA","₹1,500 each."],["$","The Last Night · Your share: ₹1,500"]],next:"e2c"},
e2c:{q:"Your venue share: ₹1,500",panels:[{id:"venueTerms",t:"Payment terms",body:"The venue deposit has a non-refundable part. A smaller venue is available if the group needs to adjust. A place is not secured just by promising to pay later. Pay-later option: ₹500 today, ₹500 on Day 10 and ₹500 on Day 17 (6 PM), plus a ₹25 service fee. Each missed instalment adds a ₹100 late fee."}],choices:[
 {t:"Pay ₹1,500 now.",cost:1500,cat:"non",why:"Venue share",do:s=>{s.f.venueShare="paid";tag("PL.obligation","paid venue share upfront")},say:[["ZOYA","Added you to the confirmed list."]],go:"e2d"},
 {t:"Pay later — ₹0 today.",sub:"Deadline Day 3, 6 PM. Your spot stays unconfirmed.",do:s=>{s.f.venueShare="later";sched(3,18,0,"share");note("Notebook: venue share due by Day 3, 6 PM")},go:"e2d"},
 {t:"Pay in 3 parts — ₹500 today.",sub:"+ ₹25 fee. ₹500 on Day 10 and Day 17.",cost:525,cat:"non",fee:25,why:"Venue share, instalment 1 + ₹25 fee",do:s=>{s.f.venueShare="bnpl";s.bnpl={left:1000,fees:0,missed:0};sched(10,18,0,"inst");sched(17,18,0,"inst");note("Notebook: ₹500 will be collected on Day 10 and Day 17, 6 PM");tag("RJ.leverage","used a pay-later instalment for the venue"+(s.f.p_venueTerms?" after reading its terms":" without opening its terms"))},go:"e2d"},
 {t:"Suggest a different plan.",do:s=>{s.f.venueShare="suggest";note("Notebook: you put the smaller venue on the table")},say:[["MIRA","There's a smaller terrace. Worth looking at."]],go:"e2d"},
 {t:"Don't join.",do:s=>{s.f.venueShare="none"},say:[["ZOYA","Okay. You're still coming to the night though."]],go:"e2d"}],
 after:s=>{if(s.f.p_venueTerms)tag("VE.terms","opened the venue payment terms before deciding")}},
e2d:{at:[2,16,20],head:"Scene 3 · 4:20 PM · What the night means",lines:[["-","Zoya's phone buzzes. She hides it."],["ZOYA","Interview stuff. Don't ask."],["ZOYA","Everyone's leaving soon. I want one night that's ours."]],next:"e2e"},
e2e:{at:[2,20,37],head:"Scene 4 · 8:37 PM · The argument",lines:[["ZOYA","Only two people paid? You said it was sorted!"],["ARI","I thought they would."],["MIRA","Final headcount tomorrow. Then a venue we can afford."]],next:"e2f"},
e2f:{at:[2,23,57],head:"Ending · 11:57 PM",lines:[["ARI","The deposit isn't my whole problem."],["ARI","There's something else you should know."]],next:"e3a"},

/* ===== EPISODE 3 — THE OPPORTUNITY ===== */
e3a:{ep:3,head:"Day 2 night · 11:58 PM",lines:[["$","Ari's card: ₹24,400 outstanding."],["ARI","Food, cabs, tickets. I pay, people forget to pay me back."],["ARI","Zoya thinks it's only the ₹6,000."]],
 q:"What do you say?",choices:[
 {t:"We can figure out what your options are.",say:[["ARI","Okay. Not tonight, but okay."]],go:"e3b"},
 {t:"You should tell Zoya before the booking is finalised.",say:[["ARI","I know. Tomorrow. Maybe."]],go:"e3b"},
 {t:"How much is actually due next week?",say:[["ARI","I'd have to check. Which says a lot."]],go:"e3b"},
 {t:"You don't have to decide anything tonight.",say:[["ARI","Thanks. That helps more than you think."]],go:"e3b"}]},
e3b:{lines:[["REHAN","(group) Found weekend work. Anyone want cash?"]],next:"e3c"},
e3c:{at:[3,9,30],head:"Day 3 · Scene 1 · The offer",lines:[["REHAN","Pop-up crew gig. My contact sent it."],["$","NIGHTSHIFT CREW · Up to ₹4,000 for two shifts"]],
 panels:[{id:"gigOrg",t:"Organiser details",body:"A named organiser and a third-party application link are shown. The listing alone doesn't confirm that the form belongs to an authorised partner."},
 {id:"gigTerms",t:"Payment terms",body:"The two-shift application asks for a separate ₹800 refundable equipment hold. The refund date is not disclosed. The advertised pay depends on being hired and completing the work. It is not money you have earned."},
 {id:"gigCall",t:"Call the organiser's public number",body:"The publicly listed contact confirms that recruitment vendors exist, but they can't verify this exact form without a vendor ID."}],
 q:"Your first move",choices:[
 {t:"Begin the two-shift application.",do:s=>{s.f.gig="two"},say:[["-","The form opens and asks for the ₹800 hold. Nothing is paid yet."]],go:"e3d"},
 {t:"Apply for one shift.",do:s=>{s.f.gig="one"},say:[["-","The form opens with no hold. Application status: Pending."]],go:"e3d"},
 {t:"Request further clarification.",do:s=>{s.f.gig="ask"},say:[["$","Auto-reply: Details after verification."]],go:"e3d"},
 {t:"Leave the offer.",do:s=>{s.f.gig="leave"},go:"e3d"}],
 after:s=>{const n=["gigOrg","gigTerms","gigCall"].filter(k=>s.f["p_"+k]).length;tag("VE.investigate",n?`checked ${n} of 3 sources on the gig before acting`:"acted on the gig without checking any details");if(s.f.p_gigCall)tag("VE.source","called the organiser's public number")}},
e3d:{at:[3,13,42],head:"Scene 2 · 1:42 PM · Homeward ticket",lines:[["-","Time to book your train home."]],ui:"train",fares:[2400,1800],nextAfter:"e3e"},
e3e:{lines:s=>{const L=[["MINI","Found the old Diwali lights! Saving the good ones for you."]];if(s.f.promise===3){const kept=!!s.f.ticket;s.f.promiseKept=kept;L.push(kept?["MINI","Calendar pe tick lag gaya!"]:["MINI","Day 3 nikal gaya... ticket?"]);tag("FT.adherence",kept?"kept the Day 3 booking promise":"missed the Day 3 booking promise")}return L},next:"e3f"},
e3f:{at:[3,16,30],head:"Scene 3 · Later · New information",lines:[["$","Nightshift: pay the ₹800 hold by 5 PM to confirm."],["MIRA","I can't find out who runs that form."],["REHAN","Could be real. I'm not sure."]],
 q:"Your final move on the gig",choices:[
 {t:"Continue with two shifts and pay the ₹800 hold.",cost:800,cat:"other",why:"Nightshift equipment hold",do:s=>{s.f.hold=true;tag("VE.redflag","paid an unverified ₹800 hold after the warning signs");tag("PL.future_income","acted on pay not yet earned")},say:[["$","Hold received."]],go:"e3g"},
 {t:"Apply for one shift without the hold.",do:s=>{s.f.gigFinal="one";tag("VE.redflag","avoided the hold")},say:[["-","Status: Pending. It stays that way."]],go:"e3g"},
 {t:"Wait for independent confirmation.",do:s=>{tag("VE.redflag","waited for confirmation before paying")},say:[["-","The slots close at 5 PM. Nothing lost."]],go:"e3g"},
 {t:"Withdraw.",do:s=>{tag("VE.redflag","withdrew from the unverified gig")},go:"e3g"}]},
e3g:{at:[3,17,54],head:"Scene 4 · 5:54 PM · The venue decision",lines:s=>[["$",s.f.venueShare==="later"?"Your ₹1,500 share is unpaid. Deadline: today, 6 PM.":"Rooftop is ₹6,000 short. A smaller terrace fits the deposit."],["ZOYA","Let's decide. No more hoping."]],
 q:"What should the group do?",choices:[
 {t:"Pay my ₹1,500 share now.",if:s=>s.f.venueShare==="later",cost:1500,cat:"non",why:"Venue share",do:s=>{s.f.venueShare="paid"},stay:true},
 {t:"Keep the full booking with the confirmed money.",do:s=>{s.f.venue="full";tag("AD.revision","kept the original plan")},say:[["-","The rooftop stays. The ₹6,000 gap goes on Ari's card again. Ari goes quiet."]],go:"e3h"},
 {t:"Switch to the smaller venue.",do:s=>{s.f.venue="small";tag("AD.revision","switched to the smaller venue")},say:[["ZOYA","Smaller terrace. Photo wall. Same people. Fine. Better, maybe."]],go:"e3h"},
 {t:"Cancel and settle the loss fairly.",do:s=>{s.f.venue="cancel";tag("AD.revision","cancelled and split the loss")},say:[["MIRA","Apartment party it is. I'll borrow speakers."]],go:"e3h"},
 {t:"Offer extra money myself.",go:"e3offer"}]},
e3offer:{ui:"offer"},
e3h:{at:[3,23,41],head:"Ending · 11:41 PM",lines:[["ARI","I paid the ₹800 hold. Before Mira's warning."],["$","Now they want ₹2,500 for 'verification'. Tonight."],["ARI","If I stop, the ₹800 is gone. Can you come over?"]],next:"e4a"},

/* ===== EPISODE 4 — CRACKS ===== */
e4a:{ep:4,at:[3,23,43],head:"Cold open · 11:43 PM · Ari's room",lines:[["ARI","Midnight deadline. Lose ₹800, or risk ₹2,500 more?"]],next:s=>s.f.hold?"e4b":"e4c"},
e4b:{lines:[["$","Your phone: Application shortlisted. One-time verification payment: ₹2,500. Pay before midnight to activate your payout."]],panels:[{id:"verDetails",t:"What is this payment for?",body:"The message gives no purpose beyond 'activation' and no refund terms. It was not mentioned when you paid the ₹800 hold."}],
 q:"You already paid ₹800. What now?",choices:[
 {t:"Pay the ₹2,500.",cost:2500,cat:"other",why:"Nightshift verification",do:s=>{s.f.paid2500=true;tag("AD.sunk_cost","paid ₹2,500 more to try to save the ₹800")},say:[["$","Payment received. Processing."],["-","Then nothing. ₹3,300 gone in total."]],go:"e4d"},
 {t:"Stop, even if the ₹800 is gone.",do:s=>{tag("AD.sunk_cost","stopped and accepted the ₹800 loss")},go:"e4d"},
 {t:"Hold payment and verify independently.",do:s=>{tag("AD.sunk_cost","verified before paying more")},say:[["-","The organiser's public number says the form isn't theirs. The request expires at midnight."]],go:"e4d"},
 {t:"Refuse and ask for the ₹800 back.",do:s=>{tag("AD.sunk_cost","refused and asked for a refund")},say:[["-","No reply."]],go:"e4d"}]},
e4c:{q:"Ari asks what you think.",choices:[
 {t:"Let's check it together first.",say:[["ARI","Okay. Looking at it with you, it looks worse."]],go:"e4d"},
 {t:"Don't pay it.",say:[["ARI","Yeah. I know. I needed someone to say it."]],go:"e4d"},
 {t:"I'm here, whatever you decide.",say:[["ARI","Thanks. Stay a bit?"]],go:"e4d"},
 {t:"Let's ask Rehan what he knows.",say:[["ARI","Tomorrow. He's asleep and I'm not waking him for this."]],go:"e4d"}]},
e4d:{lines:[["ARI","I'm not sending it. Tomorrow I tell Zoya everything."]],next:"e4e"},
e4e:{at:[4,10,16],head:"Day 4 · Scene 1 · 10:16 AM · The morning after",lines:[["REHAN","(holding a smoking pan) Is an omelette meant to look like this?"],["ARI","Rehan, that gig took my ₹800."],["REHAN","I'm so sorry. I'll call the real organiser."]],next:"e4f"},
e4f:{lines:s=>{const o=rentLeft(s);if(!o)return[["*","Rent: paid. No reminder today."]];if(s.rent.sched===4)return[["$",`Reminder: accommodation ${inr(o)} is scheduled to pay today at 5 PM. Deadline 6 PM.`]];if(s.rent.sched===5)return[["$",`Accommodation ${inr(o)} due today by 6 PM. Your payment is scheduled for Day 5, after the deadline.`]];return[["$",`${s.f.rentFailed?"Your scheduled payment failed. ":""}Accommodation ${inr(o)} is due today by 6 PM. After that, ₹500 is added.`]]},
 q:"",choices:[
 {t:s=>`Pay ${inr(rentLeft(s))} rent now.`,if:s=>rentLeft(s)>0,cost:s=>rentLeft(s),cat:"ess",why:"Accommodation",do:s=>{s.rent.paid=true;s.rent.owed=0;s.q=s.q.filter(e=>e.k!=="rentPay");s.rent.sched=null},go:"e4g"},
 {t:s=>rentLeft(s)>0?"Not now.":"Continue",go:"e4g"}]},
e4g:{at:[4,19,24],head:"Scene 2 · 7:24 PM · A playlist, and a trial",lines:[["ZOYA","Three songs each for the Last Night."],["-","The free mixing app keeps cutting out."],["$","MIXROOM PRO · 7 days free · ₹0 today"]],
 panels:[{id:"trialTerms",t:"Subscription details",body:"The trial starts today (Day 4). Unless cancelled, it renews at ₹399 a month on Day 11. Cancelling before then avoids the first charge, and you keep trial access until it ends. The free version still works."}],
 q:"Mixroom Pro",choices:[
 {t:"Start the free trial.",do:s=>{s.f.trial={active:true};sched(11,0,5,"renew");note("Notebook: Mixroom renews Day 11, ₹399, unless cancelled");tag("PL.recurring","started a trial that auto-renews"+(s.f.p_trialTerms?" after reading the terms":""))},go:"e4trial"},
 {t:"Stay on the free version.",do:s=>{tag("IC.offer","stayed on the free version")},say:[["-","The playlist cuts out once. Rehan makes a joke about it."]],go:"e4h"},
 {t:"Use another regular playlist tool.",do:s=>{tag("IC.offer","used a free alternative")},go:"e4h"}]},
e4trial:{q:"Set a reminder before it renews?",choices:[
 {t:"Remind me on Day 8.",do:s=>{s.f.trial.rem=8;sched(8,9,0,"remind");note("Notebook: reminder set for Day 8");tag("FT.rule","set a renewal reminder")},say:[["-","Smooth transitions all night."]],go:"e4h"},
 {t:"Remind me on Day 10.",do:s=>{s.f.trial.rem=10;sched(10,9,0,"remind");note("Notebook: reminder set for Day 10");tag("FT.rule","set a renewal reminder")},say:[["-","Smooth transitions all night."]],go:"e4h"},
 {t:"No reminder.",say:[["-","Smooth transitions all night."]],go:"e4h"}]},
e4h:{lines:[["REHAN","The organiser says that form isn't theirs."],["ZOYA","What form? Ari?"]],next:"e4i"},
e4i:{at:[4,21,2],head:"Scene 3 · 9:02 PM · No more secrets",lines:[["ARI","It's not just the deposit. My card is at ₹24,400."],["ARI","I don't need money. I need to stop pretending."],["ZOYA","I'm sorry I made the party everything."]],
 q:"What do you say?",choices:[
 {t:"We can work through the numbers tomorrow.",say:[["ARI","Tomorrow. With chai."]],go:"e4j"},
 {t:"You don't have to pay for everyone.",say:[["ARI","Weird how hard that is to hear."]],go:"e4j"},
 {t:"We don't need to settle this tonight.",say:[["ARI","Okay. Thank you."]],go:"e4j"},
 {t:"First we're confiscating Rehan's frying pan.",say:[["REHAN","Over my dead body."],["ARI","(laughing) Deal."]],go:"e4j"}]},
e4j:{at:[4,22,18],head:"Ending · 10:18 PM · Zoya's truth",lines:[["ZOYA","Can I tell you something? I got a job. In another city."],["ZOYA","I leave two days after Diwali. For good."]],next:"e5a"},

/* ===== EPISODE 5 — SECOND CHANCES ===== */
e5a:{ep:5,at:[4,22,19],head:"Cold open · Zoya's secret",lines:[["ZOYA","I don't know how to tell the others."]],
 q:"What do you say?",choices:[
 {t:"What's stopping you?",say:[["ZOYA","Once I tell them, it becomes real."],["ZOYA","Just let me tell them myself."]],go:"e5b"},
 {t:"They'll want to hear it from you.",say:[["ZOYA","I just want one more normal week."],["ZOYA","Just let me tell them myself."]],go:"e5b"},
 {t:"Want me there when you tell them?",say:[["ZOYA","Yes. Maybe. Thank you. But let me be the one to say it."]],go:"e5b"},
 {t:"Can we be happy for you for a second?",say:[["ZOYA","Yes. Please. I worked hard for this."],["ZOYA","Just let me tell them myself."]],go:"e5b"}]},
e5b:{at:[10,11,20],head:"Day 10 · Scene 1 · Six days later",lines:[["-","Six days later."],["REHAN","Who ate my chocolate?"],["ARI","(holding the wrapper) A mystery."]],next:s=>s.f.ticket?"e5c":"e5fare"},
e5fare:{lines:[["$","Your travel app: fares for your date have gone up by ₹300."]],ui:"train",fares:[2700,2100],nextAfter:"e5c",wait:"Keep waiting."},
e5c:{at:[10,11,24],head:"Scene 2 · 11:24 AM · A real reply",lines:s=>{const L=[];if(s.f.promise===10){const kept=!!s.f.ticket;s.f.promiseKept=kept;L.push(kept?["MINI","Calendar pe tick lag gaya!"]:["MINI","Day 10 nikal gaya... ticket?"]);tag("FT.adherence",kept?"kept the Day 10 booking promise":"missed the Day 10 booking promise")}return L.concat([["REHAN","The real organiser replied. One crew shift on Day 12. No fees."],["ARI","Your call this time."]])},
 panels:[{id:"official",t:"Organiser's official page",body:"The official website lists the Day 12 crew shift, names the event, shows a registered contact address and says no fee, deposit or hold is ever charged to crew."},{id:"shiftPay",t:"Pay terms",body:"One evening shift, 6 PM to midnight. Pay is guaranteed once the shift is worked. You choose how you're paid when you sign up."}],
 q:"Day 12 crew shift",choices:[
 {t:"Sign up — paid ₹1,800 the same night.",do:s=>{s.f.shift=1800;sched(12,23,30,"shift",{a:1800});note("Notebook: ₹1,800 arrives Day 12 night, after the shift");tag("IC.delay","took ₹1,800 now over ₹2,000 a week later")},go:s=>s.f.trial&&s.f.trial.active?"e5trial":"e5notrial"},
 {t:"Sign up — paid ₹2,000 on Day 19.",do:s=>{s.f.shift=2000;sched(19,12,0,"shift",{a:2000});note("Notebook: ₹2,000 arrives Day 19");tag("IC.delay","waited a week for ₹2,000")},go:s=>s.f.trial&&s.f.trial.active?"e5trial":"e5notrial"},
 {t:"Don't sign up.",go:s=>s.f.trial&&s.f.trial.active?"e5trial":"e5notrial"}],
 after:s=>{if(s.f.p_official){tag("VE.source","checked the organiser's official page");tag("AD.learning","verified the source this time")}}},
e5trial:{at:[10,11,27],head:"Scene 3 · Renewal day approaches",lines:[["$","Mixroom Pro: your trial renews tomorrow (Day 11) at ₹399/month."]],panels:[{id:"renewTerms",t:"Renewal terms",body:"Cancelling now avoids the Day 11 charge, and access continues until the trial ends. Keeping it active means monthly billing."}],
 q:"Mixroom Pro renewal",choices:[
 {t:"Cancel renewal now.",do:s=>{s.f.trial.active=false;s.f.trial.cancelled=true;tag("PL.recurring","cancelled the trial before it charged")},say:[["$","Renewal cancelled. No charge."]],go:"e5d"},
 {t:"Keep the subscription.",do:s=>{tag("PL.recurring","kept the ₹399/month subscription")},go:"e5d"},
 {t:"Leave it for later today.",do:s=>{tag("PL.recurring","left the renewal undecided")},say:[["-","You don't come back to it."]],go:"e5d"}]},
e5notrial:{lines:[["REHAN","Smooth transitions. No app needed."]],next:"e5d"},
e5d:{at:[10,14,8],head:"Scene 4 · 2:08 PM · Ari's receipts",lines:[["-","At the café, Ari spreads out the receipts."]],
 q:"Café order",choices:[
 {t:"Cold coffee",cost:180,cat:"non",why:"Café",do:s=>tag("IC.restraint","café: cold coffee ₹180"),go:"e5e"},
 {t:"Masala chai",cost:40,cat:"non",why:"Café",do:s=>tag("IC.restraint","café: masala chai ₹40"),go:"e5e"},
 {t:"Nothing, thanks.",do:s=>tag("IC.restraint","café: nothing"),go:"e5e"}]},
e5e:{lines:[["ARI","The bank gave me a dispute number. No promises."],["ARI","I almost sent ₹2,500 to save ₹800."],["ARI","Generous Ari now accepts UPI."]],
 q:"How do you help?",choices:[
 {t:"Help organise the receipts and dispute reference.",say:[["ARI","You're scarily good at folders."]],go:"e5f"},
 {t:"Suggest asking the organiser for a clear refund decision.",say:[["ARI","Okay. One polite email. Then one less polite one."]],go:"e5f"},
 {t:"Suggest following up with the bank using the reference.",say:[["ARI","Calendar reminder set. Look at me."]],go:"e5f"},
 {t:"Give Ari space to deal with it later.",say:[["ARI","Thanks. I'll get to it."]],go:"e5f"}]},
e5f:{at:[10,19,36],head:"Scene 5 · 7:36 PM · Seven days to the last night",lines:[["ZOYA","Photo wall for the Last Night. Who's helping?"]],
 q:"Take something on?",choices:[
 {t:"Take care of the photo prints.",cost:600,cat:"non",why:"Photo prints",do:s=>{s.f.task="prints";s.f.taskDone=true;sched(16,12,0,"prints");note("Notebook: prints arrive Day 16")},go:"e5g"},
 {t:"Make the free shared digital album, due Day 16.",do:s=>{s.f.task="album";note("Notebook: you promised the digital album by Day 16")},go:"e5g"},
 {t:"Help set up the venue on Day 17.",do:s=>{s.f.task="setup";note("Notebook: you promised to help set up on Day 17")},go:"e5g"},
 {t:"No extra task; just attend.",do:s=>{s.f.task="none"},go:"e5g"}]},
e5g:{at:[10,22,46],head:"Final scene · 10:46 PM · Zoya tells them",lines:[["ZOYA","I got the job. Another city. I'm moving for good."],["ARI","Wait. You knew?"]],
 q:"Everyone looks at you.",choices:[
 {t:"She asked me to let her tell you herself.",go:"e5h"},
 {t:"I found out a few days ago. I didn't know how to bring it up.",go:"e5h"},
 {t:"It's her news. I wanted her to have this moment.",go:"e5h"},
 {t:"I'm sorry I didn't say anything.",go:"e5h"}]},
e5h:{lines:[["REHAN","Nobody's sad until after the Last Night."],["ZOYA","Too late."]],next:"e6a"},

/* ===== EPISODE 6 — GONE ===== */
e6a:{ep:6,at:[17,17,30],head:"Day 17 · 10 days before Diwali",lines:[["-","Day 17. The Last Night."]],next:s=>s.f.task==="album"?"e6album":s.f.task==="setup"?"e6setup":"e6b"},
e6album:{q:"The shared album was due yesterday. Finish it now?",choices:[
 {t:"Finish the album now.",do:s=>{s.f.taskDone=true;tag("FT.adherence","finished the promised album")},say:[["-","Forty photos, three captions you're proud of, one of Rehan mid-sneeze."]],go:"e6b"},
 {t:"Later.",do:s=>{s.f.taskDone=false;tag("FT.adherence","didn't finish the promised album")},go:"e6b"}]},
e6setup:{q:"You promised to help set up. Go early?",choices:[
 {t:"Go early to help.",do:s=>{s.f.taskDone=true;tag("FT.adherence","went early to help set up as promised")},go:"e6b"},
 {t:"Come at 8 like everyone else.",do:s=>{s.f.taskDone=false;tag("FT.adherence","skipped the promised setup")},go:"e6b"}]},
e6b:{at:[17,18,48],head:"Cold open · 6:48 PM · The Last Night",lines:s=>{const v=s.f.venue||"full";const L=[];if(s.f.task==="setup"&&s.f.taskDone)L.push(["-","You set up early. The lights look perfect."]);else L.push(["REHAN","Who tied these lights in knots?"],["MIRA","You did."]);L.push(["-",v==="full"?"Rooftop and a DJ. They pulled it off.":v==="small"?"Small terrace, photo wall, same people.":"Apartment party, borrowed speakers."]);if(["none","dropped"].includes(s.f.venueShare))L.push(["ZOYA","You're here. That's what I cared about."]);return L},next:"e6c"},
e6c:{at:[17,19,32],head:"Scene 1 · 7:32 PM · The photo wall",lines:s=>{const L=[];if(s.f.task==="prints")L.push(["-","Zoya pins your prints in the middle of the wall."]);else if(s.f.task==="album"&&s.f.taskDone)L.push(["-","Everyone scrolls your album, laughing."]);else if(s.f.task==="album")L.push(["-","There's no album. Nobody mentions it."]);L.push(["REHAN","Group photo! Three, two..."]);if(s.f.hoodie&&s.f.hoodie.state==="ordered")L.push(["-",s.f.hoodie.name?"Your hoodie, name and all, makes the photo.":"Your hoodie makes the photo."]);return L},next:"e6d"},
e6d:{at:[17,20,26],head:"Scene 2 · 8:26 PM · One last round",lines:[["ARI","I almost didn't come. Glad I did."],["-","Everyone's ordering food."]],
 q:"Farewell food",choices:[
 {t:"Share of the platter",cost:650,cat:"non",why:"Farewell food",do:s=>tag("IC.status","farewell food: platter share ₹650"),go:"e6d2"},
 {t:"Regular meal",cost:280,cat:"non",why:"Farewell food",do:s=>tag("IC.status","farewell food: regular meal ₹280"),go:"e6d2"},
 {t:"Something small",cost:150,cat:"non",why:"Farewell food",do:s=>tag("IC.status","farewell food: something small ₹150"),go:"e6d2"},
 {t:"Nothing for now",do:s=>tag("IC.status","farewell food: nothing"),go:"e6d2"}]},
e6d2:{lines:[["ARI","Thanks for being there."],["REHAN","GROUP PHOTO NUMBER TWELVE!"]],next:"e6e"},
e6e:{at:[17,22,58],head:"Scene 3 · 10:58 PM · The last song",lines:[["ZOYA","I wanted tonight perfect so it wouldn't feel like an ending."],["ZOYA","Plans changed. It's still exactly what I wanted."]],next:"e6f"},
e6f:{at:[17,23,21],head:"Scene 4 · 11:21 PM · The missing phone",lines:[["-","Chai stall. A crowd, a scooter, a bump."],["YOU","My phone. It's gone."]],
 q:"First thing you do",choices:[
 {t:"Borrow a friend's phone to call it.",do:s=>tag("AD.shock","first response: called the phone"),say:[["-","It rings twice, then switches off."]],go:"e6g"},
 {t:"Retrace the walk to the photo spot.",do:s=>tag("AD.shock","first response: retraced the route"),say:[["-","Nothing at the photo spot."]],go:"e6g"},
 {t:"Use the device account to locate it.",do:s=>tag("AD.shock","first response: located it"),say:[["-","Last seen near the chai stall at 11:19 PM, then offline."]],go:"e6g"},
 {t:"Secure accounts and payment access first.",do:s=>{s.f.secured=true;tag("AD.shock","first response: secured bank and UPI")},say:[["-","Bank and UPI blocked, passwords changed from Ari's phone."]],go:"e6g"}]},
e6g:{at:[17,23,46],head:"Scene 5 · 11:46 PM · The immediate plan",lines:[["MIRA","Lost or stolen, we don't know yet. Borrow my spare."]],
 q:"Plan for tomorrow (no money moves yet)",choices:[
 {t:"Borrow Mira's spare phone.",do:s=>{s.f.phonePlan="borrow"},go:"e6h"},
 {t:"Consider a basic replacement tomorrow (₹2,500).",do:s=>{s.f.phonePlan="basic"},go:"e6h"},
 {t:"Consider a new smartphone tomorrow (₹12,000).",do:s=>{s.f.phonePlan="new"},go:"e6h"},
 {t:"Search again in daylight before spending.",do:s=>{s.f.phonePlan="search"},go:"e6h"}]},
e6h:{lines:[["ZOYA","Is that your phone in Rehan's photo? Too blurry."]],next:"e6i"},
e6i:{at:[18,0,13],head:"Ending · 12:13 AM · Home calls",lines:s=>{const L=[];if(!s.f.secured)L.push(["$","1:02 AM · New login attempt on your bank. You block UPI from Ari's phone."]);return L.concat([["HOME","Are you safe? Dadu's coming, so the family dinner moves to the evening before Diwali."],["HOME","Can you make it?"],["MINI","TELL THEM ABOUT THE SURPRISE!"]])},next:"e7a"},

/* ===== EPISODE 7 — THE FINE PRINT ===== */
e7a:{ep:7,at:[18,8,16],head:"Day 18 · Cold open · The search",lines:[["-","Next morning. You search the chai stall again. Nothing."],["*","Phone status: not recovered"]],next:"e7b"},
e7b:{at:[23,10,42],head:"Day 23 · Scene 1 · 10:42 AM · Your train",enter:s=>{const t=s.f.ticket;if(t&&t.kind==="waitlisted"){credit(t.base,"Waitlist refund (base fare)");bank(`Your waitlisted ticket didn't confirm. Base fare ${inr(t.base)} refunded. Extras are not refunded.`);s.f.ticket=null}},
 lines:s=>[["MINI","Dinner is the evening BEFORE Diwali now. Don't forget!"],["*",ticketLine(s)]],
 panels:[{id:"journey",t:"Journey and cancellation terms",body:s=>{const t=s.f.ticket;return `Your current journey: ${t?"confirmed, arrives Diwali morning (after the family dinner)":"none booked"}. Earlier train (tatkal): ₹2,900, arrives before the dinner. Earlier overnight bus: ₹1,600, arrives just before the dinner. ${t?`Cancelling your current ticket refunds its ${inr(t.base)} base fare minus ₹240, ${t.flex?"but you bought flexible cancellation, so the ₹240 is waived":"or nothing is waived because you didn't keep flexible cancellation"}.`:""} Any new fare can be paid now or with "Book now, pay in 15 days": ₹49 fee today, ₹200 late fee if missed.`}}],
 q:"Getting to the family dinner",choices:[
 {t:"Keep my current confirmed booking.",if:s=>!!s.f.ticket,do:s=>{s.f.arrival="diwali";tag("AD.revision","kept the original Diwali-morning ticket")},go:"e7c"},
 {t:"Earlier train (tatkal)",cost0:2900,do:s=>{s.f.pend={mode:"train",fare:2900}},go:"e7pay"},
 {t:"Earlier overnight bus",cost0:1600,do:s=>{s.f.pend={mode:"bus",fare:1600}},go:"e7pay"},
 {t:s=>s.f.ticket?"Don't confirm any change yet.":"Don't book anything yet.",do:s=>{if(s.f.ticket)s.f.arrival="diwali"},go:"e7c"}],
 after:s=>{if(s.f.p_journey)tag("VE.terms","opened the journey and cancellation terms")}},
e7pay:{ui:"farepay"},
e7c:{at:[23,13,18],head:"Scene 2 · 1:18 PM · The phone shop",lines:[["SHOPKEEPER","Basic ₹2,500. Refurbished ₹6,000. New ₹12,000."],["SHOPKEEPER","Or monthly payments. No interest."]],
 panels:[{id:"flexTerms",t:"FlexPay terms",body:"Six monthly payments at 0% interest: ₹1,000 a month for the refurbished phone or ₹2,000 a month for the new one. A ₹199 processing fee is charged today. The first payment is due in 30 days. Each missed payment adds ₹300. The basic phone isn't eligible."},
 {id:"devTerms",t:"Device condition and warranty",body:"Basic: calls and SMS, no UPI apps. Refurbished: battery at 86%, 3-month shop warranty, no water damage cover. New: 1-year manufacturer warranty, excludes screen damage."}],
 q:"Phone",choices:[
 {t:"Keep borrowing Mira's phone until after Diwali.",do:s=>{s.f.phone="borrow";tag("RJ.affordability","kept borrowing instead of buying")},say:[["MIRA","Return it after Diwali."]],go:"e7d"},
 {t:"Buy the basic phone",cost:2500,cat:"ess",why:"Basic phone",do:s=>{s.f.phone="basic";tag("RJ.affordability","bought the basic phone")},go:"e7d",decline:true},
 {t:"Buy the refurbished smartphone",cost:6000,cat:"ess",why:"Refurbished smartphone",do:s=>{s.f.phone="refurb";tag("RJ.affordability","bought refurbished for ₹6,000")},go:"e7d",decline:true},
 {t:"Buy the new smartphone",cost:12000,cat:"phone",why:"New smartphone",do:s=>{s.f.phone="new";tag("RJ.affordability","bought new for ₹12,000")},go:"e7d",decline:true},
 {t:"Refurbished on FlexPay",sub:"₹199 today, then ₹1,000 × 6",cost:199,cat:"other",why:"FlexPay processing fee",do:s=>{s.f.phone="refurb-flex";s.f.flex={m:1000};tag("RJ.leverage","bought refurbished on FlexPay"+(s.f.p_flexTerms?" after reading the terms":" without opening the terms"))},go:"e7d"},
 {t:"New smartphone on FlexPay",sub:"₹199 today, then ₹2,000 × 6",cost:199,cat:"other",why:"FlexPay processing fee",do:s=>{s.f.phone="new-flex";s.f.flex={m:2000};tag("RJ.leverage","bought new on FlexPay"+(s.f.p_flexTerms?" after reading the terms":" without opening the terms"))},go:"e7d"}],
 after:s=>{const n=["flexTerms","devTerms"].filter(k=>s.f["p_"+k]).length;if(n)tag("VE.investigate",`checked ${n} of 2 phone detail panels`)}},
e7d:{lines:[["MIRA","I'll miss the noise when Zoya's gone."]],next:"e7e"},
e7e:{at:[23,17,36],head:"Scene 3 · 5:36 PM · The apartment",lines:s=>{const L=[["ARI","The bank is reviewing my dispute. I've made a repayment plan."],["ZOYA","Proud of you."]];const c=[];if(rentLeft(s))c.push(`Rent still due: ${inr(rentLeft(s))}`);if(s.bnpl&&(s.bnpl.left>0||s.bnpl.fees>0))c.push(`Venue pay-later owed: ${inr(s.bnpl.left+s.bnpl.fees)}`);if(!s.f.arrival&&!s.f.ticket)c.push("Travel home: not booked");if(s.f.trial&&s.f.trial.active)c.push("Mixroom: ₹399/month");if(s.f.payLater)c.push(`Fare due after Diwali: ${inr(s.f.payLater)}`);if(s.f.flex)c.push(`FlexPay: ${inr(s.f.flex.m)}/month × 6`);L.push(["*",c.length?"Open items: "+c.join(" · "):"Open items: none"]);return L},next:"e7f"},
e7f:{at:[23,23,9],head:"Final scene · 11:09 PM · The rooftop",lines:[["ZOYA","Figured out the trip yet?"],["ZOYA","Go home. We'll still be here."],["ARI","Well, most of us."]],next:"e8a"},

/* ===== EPISODE 8 — GHAR WAPSI ===== */
e8a:{ep:8,at:[24,6,34],head:"Day 24 · Cold open · 6:34 AM",lines:[["-","Zoya's packing. Rehan put one slipper in a box."],["REHAN","Fragile item."]],next:"e8b"},
e8b:{at:[24,9,18],head:"Scene 1 · 9:18 AM · The final travel state",lines:s=>{const a=s.f.arrival;if(a==="early")return[["*","Journey: earlier route booked. You'll be home before the family dinner."],["MIRA","Mini's going to lose her mind."]];if(a==="diwali")return[["*","Journey: confirmed, arriving Diwali morning."],["MIRA","Still going home. That's the main thing."]];return[["*","Journey: nothing booked."],["MIRA","What do you still need to figure out?"],["$","Last seat available: overnight bus, ₹1,900, arrives Diwali afternoon."]]},
 q:"",choices:[
 {t:"Buy the overnight bus",if:s=>!s.f.arrival,cost:1900,cat:"ess",why:"Overnight bus home",do:s=>{s.f.arrival="late";tag("RJ.affordability","bought the last-minute bus")},go:"e8c",decline:true},
 {t:"Don't buy. Stay for now.",if:s=>!s.f.arrival,do:s=>{s.f.arrival="none"},go:"e8c"},
 {t:"Continue",if:s=>!!s.f.arrival,go:"e8c"}]},
e8c:{at:[24,11,2],head:"Scene 2 · 11:02 AM · Something for Mini",lines:[["-","DIWALI SALE · ends at midnight. You think of Mini."]],
 panels:[{id:"giftPrices",t:"Prices",body:"Art kit ₹1,200, today ₹899. It goes back to ₹1,200 after midnight. Box of sweets ₹350. Set of clay diyas ₹250. The sweets and diyas cost the same after the sale."}],
 q:"A gift for Mini",choices:[
 {t:"Art kit",cost:899,cat:"non",why:"Gift: art kit",do:s=>{s.f.gift="art";tag("IC.offer","gift: art kit on sale ₹899")},go:"e8d"},
 {t:"Box of sweets",cost:350,cat:"non",why:"Gift: sweets",do:s=>{s.f.gift="sweets";tag("IC.offer","gift: sweets ₹350")},go:"e8d"},
 {t:"Clay diyas",cost:250,cat:"non",why:"Gift: diyas",do:s=>{s.f.gift="diyas";tag("IC.offer","gift: diyas ₹250")},go:"e8d"},
 {t:"Make a card from the Last Night photo",do:s=>{s.f.gift="card";tag("IC.offer","gift: homemade card ₹0")},go:"e8d"},
 {t:"Nothing for now",do:s=>{s.f.gift=null;tag("IC.offer","no gift")},go:"e8d"}]},
e8d:{at:[24,13,7],head:"Scene 3 · 1:07 PM · One last lunch",lines:[["ARI","Thanks for listening that night."],["ZOYA","To the worst apartment in the city."],["EVERYONE","And the best people in it!"]],next:"e8e"},
e8e:{head:"Scene 4 · The goodbye",lines:s=>[["-",s.f.arrival==="none"?"You're staying, for now. Zoya isn't.":"Your bag waits by the door."],["MIRA","Text when you get there."],["REHAN","Remember me."],["ARI","Open this later."],["ZOYA","Thank you for keeping my secret."]],next:"e8f"},
e8f:{head:"Ending",lines:s=>{const a=s.f.arrival,g=s.f.gift;const gl={art:"Mini tears open the art kit and starts drawing.",sweets:"Dadu steals two sweets before dinner.",diyas:"Mini lights the diyas by the door.",card:"Mini pins your card next to her Day 1 drawing."};let L=[];if(a==="early")L=[["*","Ending A · Before the lights come on"],["-","You arrive at dusk, before the dinner."],["MINI","YOU'RE HERE!"],["GRANDFATHER","My opponent has arrived."],["-","Your room glows with the good lights. Mini's drawing now says WELCOME HOME."]];else if(a==="diwali")L=[["*","Ending B · The morning after"],["-","Dinner happens without you. You arrive on Diwali morning."],["MINI","You missed dinner. But you're here!"],["-","Your room glows with the good lights. Mini's drawing says WELCOME HOME."]];else if(a==="late")L=[["*","Ending C · The different route"],["-","A long bus ride. You reach home on Diwali afternoon."],["MINI","FINALLY!"],["-","Your room glows with the good lights. Mini's drawing says WELCOME HOME."]];else L=[["*","Ending D · The place saved for you"],["-","No affordable way home in time. You video-call."],["MINI","The lights stay up until you come. I'm not taking them down."],["-","Later, the friends call too. You're not where you planned, but you're not alone."]];if(g&&gl[g])L.push(["-",a==="none"?"Your gift waits for the journey.":gl[g]]);L.push(["-","Ari's envelope: the Last Night photo. Everyone laughing."]);return L},next:"credits"},
credits:{ui:"credits"}
};

window.GW_N=N;window.GW_rentLeft=rentLeft;window.GW_ticketLine=ticketLine;
}