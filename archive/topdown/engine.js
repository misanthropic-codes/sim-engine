{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ICON={
 bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/></svg>',
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
};
const COL={ZOYA:"#d98a00",ARI:"#c0466b",REHAN:"#6a4fb3",MIRA:"#5c7a2e",MINI:"#e0548a",HOME:"#8a5a3c",SERVER:"#7a6a60",SHOPKEEPER:"#7a6a60","BUILDING MANAGER":"#7a6a60",GRANDFATHER:"#8a5a3c",EVERYONE:"#2a1820"};


/* ---------- state (the "notebook") ---------- */
const fresh=()=>({node:"e1a",ep:0,d:1,m:552,bal:25000,f:{},rent:{owed:7500,paid:false,late:false,sched:null},bnpl:null,q:[
  {d:4,m:1080,k:"rentDue"}],ledger:[],non:[],ev:{},chat:[],variant:Math.random()<.5?"A":"B",shown:0,done:false});
let S=fresh();
try{const r=localStorage.getItem("gw_save_v1");if(r){const o=JSON.parse(r);if(o&&o.node)S=o}}catch(e){}
const save=()=>{try{localStorage.setItem("gw_save_v1",JSON.stringify(S))}catch(e){}};

const T=()=>S.d*1440+S.m;
const clock=(d,m)=>{const h=Math.floor(m/60),mi=m%60,ap=h>=12?"PM":"AM",hh=((h+11)%12)+1;return `${hh}:${String(mi).padStart(2,"0")} ${ap}`};
const tag=(t,note)=>{(S.ev[t]=S.ev[t]||[]).push(note)};
const push=(k,a,b)=>S.chat.push({k,a,b});
const note=t=>push("sys",t);
const bank=t=>push("bank",t);

function pay(amt,label,cat,fee){if(amt<=0)return true;if(S.bal<amt)return false;S.bal-=amt;S.ledger.push({d:S.d,t:label,a:-amt});const nonAmt=cat==="non"?amt-(fee||0):cat==="phone"?Math.max(0,amt-6000):0;if(nonAmt>0)S.non.push({t:T(),a:nonAmt});flashBal();return true}
function credit(amt,label){S.bal+=amt;S.ledger.push({d:S.d,t:label,a:amt});flashBal()}
function sched(d,h,mi,k,x){S.q.push(Object.assign({d,m:h*60+mi,k},x||{}));S.q.sort((a,b)=>(a.d*1440+a.m)-(b.d*1440+b.m))}
const nonSince=(t1)=>S.non.filter(x=>x.t<=t1).reduce((s,x)=>s+x.a,0);
let flashT=0;function flashBal(){flashT=1}

/* ---------- scheduler: runs everything due when the clock moves ---------- */
function runEvent(e){
 const f=S.f;
 switch(e.k){
  case "rentPay":{if(S.rent.paid)break;const a=S.rent.owed;if(pay(a,"Accommodation (scheduled)","ess")){S.rent.paid=true;S.rent.owed=0;bank(`Scheduled payment sent: accommodation ${inr(a)}.`)}else{bank(`Scheduled accommodation payment failed. Balance ${inr(S.bal)}, due ${inr(a)}.`);f.rentFailed=true}S.rent.sched=null;break}
  case "rentDue":{if(!S.rent.paid&&S.rent.owed>0){S.rent.owed+=500;S.rent.late=true;bank(`Accommodation deadline passed. ₹500 late charge added. Now due: ${inr(S.rent.owed)}.`)}break}
  case "share":{if(f.venueShare==="later"){f.venueShare="dropped";push("msg","ZOYA","Venue headcount is locked. You're off the paid list, but you're still coming to the night.")}break}
  case "inst":{const b=S.bnpl;if(!b||b.left<=0)break;if(pay(500,"Venue instalment","non")){b.left-=500;bank(`Pay-later instalment collected: ₹500. Remaining: ${inr(b.left)}.`)}else{b.fees+=100;b.missed++;bank(`Instalment failed: balance too low. ₹100 late fee added.`)}break}
  case "remind":{if(f.trial&&f.trial.active)bank("Your reminder: Mixroom Pro renews on Day 11 at ₹399/month unless you cancel.");break}
  case "renew":{const t=f.trial;if(!t||!t.active)break;if(pay(399,"Mixroom Pro renewal","non")){t.renewed=true;bank("Mixroom Pro renewed: ₹399. Next charge in a month.")}else{t.failed=true;bank("Mixroom Pro renewal failed: balance too low. The app will keep asking.")}break}
  case "shift":{credit(e.a,"Crew shift pay");bank(`Crew shift pay received: +${inr(e.a)}.`);if(e.a===1800)push("msg","REHAN","Shift done. Feet destroyed. Worth it.");break}
  case "rule":{const r=f.rule;if(!r)break;const sp=nonSince(T());r.spent=sp;r.ok=sp<=r.limit;bank(`Your rule check (Day ${r.day}): non-essential spending ${inr(sp)} against your limit of ${inr(r.limit)}. ${r.ok?"Within your rule.":"Over your rule by "+inr(sp-r.limit)+"."}`);tag("FT.adherence",r.ok?"kept own spending rule":"went over own spending rule");break}
  case "hoodie":{if(f.hoodie&&f.hoodie.state==="ordered")bank("Your hoodie has been delivered.");break}
  case "prints":{if(f.task==="prints")bank("Photo prints delivered. Zoya is already picking spots on the wall.");break}
 }
}
function advance(d,h,mi){const target=d*1440+h*60+mi;while(S.q.length&&(S.q[0].d*1440+S.q[0].m)<=target){const e=S.q.shift();S.d=e.d;S.m=e.m;runEvent(e)}if(target>T()){S.d=d;S.m=h*60+mi}}
window.GW={get S(){return S},inr,push,note,bank,tag,pay,credit,sched,advance,save,clock,
 flash(){const v=flashT;flashT=0;return v},reset(){S=fresh();try{localStorage.removeItem("gw_save_v1")}catch(e){}}};
}