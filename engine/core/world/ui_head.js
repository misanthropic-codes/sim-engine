{
const N=window.GW_N,rentLeft=window.GW_rentLeft,G=window.GW,A=window.ART;
const $=s=>document.querySelector(s);
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const val=(x,s)=>typeof x==="function"?x(s):x;
function S(){return G.S}
const IC={bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/></svg>',
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 call:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 house:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-6h4v6"/></svg>',
 you:'<svg viewBox="0 0 240 420"><circle cx="120" cy="120" r="54" fill="#5a3a4a"/><path d="M24 420 C26 280 58 206 120 198 C182 206 214 280 216 420Z" fill="#5a3a4a"/><text x="120" y="140" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="56" fill="#f4b223">?</text></svg>'};
const COL={ZOYA:"#d98a00",ARI:"#b5405c",REHAN:"#3f5f93",MIRA:"#5c7a2e",MINI:"#d2487e",HOME:"#8a5a3c",GRANDFATHER:"#8a5a3c",YOU:"#2a1820"};
const STAGE={ZOYA:"zoya",ARI:"ari",REHAN:"rehan",MIRA:"mira",MINI:"mini"};
const EP={
 1:["The Promise","Some promises are easier to make than to keep.",[],"Plan your month, and keep your promise to Mini."],
 2:["The Plan","The most expensive part of a promise isn't always the money.",["Your ₹25,000 allowance came in.","Rent of ₹7,500 is due on Day 4 by 6 PM.","Zoya wants one last night together. Ari wants to talk."],"Decide your share of the Last Night."],
 3:["The Opportunity","When something looks like a way out, how much will you overlook?",["Ari put a ₹6,000 venue deposit on a credit card.","Only a few friends have paid their share.","Rehan has found some weekend work."],"Look into the gig, and book your ticket home."],
 4:["Cracks","Some things fall apart quietly.",["Ari paid an ₹800 'hold' for the gig.","Now the form wants ₹2,500 more, before midnight."],"Get through tonight without making it worse."],
 5:["Second Chances","Sometimes you hold on because you don't know how to let go.",["Ari told everyone about the card debt.","Zoya got a job in another city, and told only you."],"A real job, a renewal, and a promise to keep."],
 6:["Gone","You never know which moment will become a memory.",["Zoya is moving away for good.","The Last Night is finally here."],"Enjoy the night. Then deal with whatever happens."],
 7:["The Fine Print","You can't be everywhere for everyone.",["Your phone went missing after the party.","The family dinner moved to the evening before Diwali."],"Decide how you get home, and how you replace your phone."],
 8:["Ghar Wapsi","Sometimes home is where somebody kept the lights on for you.",["Your last days in the apartment.","Mini has a surprise waiting at home."],"Get home, with something for Mini."]};
const CAST=[["you","You","Away from home. ₹25,000 allowance, 26 days to Diwali, and a lot of decisions."],["mini","Mini","Your younger sibling at home. Has a surprise, and is counting the days."],["zoya","Zoya","The organiser. Wants one last night before everyone scatters."],["ari","Ari","The generous one. Pays for everyone, and is hiding a card bill."],["rehan","Rehan","Big heart, bigger plans. Always knows a guy."],["mira","Mira","The practical one. Asks the questions everyone else skips."]];
const REMOTE={e1a:{ZOYA:"call"},e1e:{MIRA:"msg",ZOYA:"msg"},e1g:{ARI:"msg"},e1l:{ARI:"msg"},e3b:{REHAN:"msg",ARI:"msg"},e3h:{ARI:"msg"}};
const venueBg=s=>s.f.venue==="cancel"?"living":"rooftop";
const BGMAP={e1a:"bedroom",e1h:"rooftop",e1j:"street",e1l:"bedroom",e2a:"street",e2b:"living",e2e:"kitchen",e2f:"balcony",e3a:"bedroom",e3c:"living",e3d:"bedroom",e3f:"living",e3h:"bedroom",
 e4a:"bedroom",e4e:"kitchen",e4g:"living",e4i:"balcony",e5a:"balcony",e5b:"kitchen",e5d:"cafe",e5f:"living",e5g:"rooftop",e6a:"living",e6b:venueBg,e6f:"street",e6i:"bedroom",
 e7a:"street",e7b:"bedroom",e7c:"shop",e7e:"living",e7f:"rooftop",e8a:"living",e8c:"street",e8d:"living",e8f:s=>s.f.arrival==="none"?"bedroom":"home"};
const APP={e1d:"Planner",e1plan:"Planner",e1buf:"Planner",e1f:"RoomPay",e1h:"Rooftop Nine · Menu",e1j:"DropStore",e2c:"Split · The Last Night",e3c:"Nightshift",e3d:"RailGo",e3f:"Nightshift",e3g:"Split · The Last Night",e3offer:"Split · The Last Night",
 e4b:"Nightshift",e4f:"RoomPay",e4g:"Mixroom",e4trial:"Mixroom",e5fare:"RailGo",e5c:"Crew sign-up",e5trial:"Mixroom",e5d:"Café order",e5f:"Photo wall",e6d:"Group order",e7b:"RailGo",e7pay:"RailGo",e7c:"Shree Mobile",e8b:"BusNow",e8c:"Diwali sale"};
const tod=s=>{const h=s.m/60;return h>=5&&h<16.5?"day":h<19.25&&h>=16.5?"eve":"night"};
