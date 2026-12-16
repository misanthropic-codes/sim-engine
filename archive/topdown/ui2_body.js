
/* ================= sound hooks on money ================= */
{const _p=G.pay,_c=G.credit;G.pay=function(a,...r){const ok=_p.call(G,a,...r);if(a>0)SND.sfx(ok?"pay":"decline");return ok};G.credit=function(a,...r){const v=_c.call(G,a,...r);if(a>0)SND.sfx("credit");return v}}
/* ================= world: top-down rooms drawn on a canvas =================
   The story engine is unchanged. This layer only decides where people stand and
   lets the player walk. DOM "anchors" track each character so speech bubbles,
   labels and tests keep working on plain elements. */
const stage=$("#stage"),world=$("#cam"),panel=$("#panel"),ctl=$("#ctl"),card=$("#card"),sheet=$("#sheet");
const cv=$("#room"),cx=cv.getContext("2d");
const REM=(s,sp)=>(REMOTE[s.vnode||s.node]||{})[sp];
const C=9,R=14;                       // room grid: 9 tiles wide, 14 tall; rows 0-1 are the back wall
let T=40,OX=0,OY=0,camX=0,camF=0;
function camTo(){return false}        // rooms fit the screen: nothing to pan
let bgKey="",timer=null,mode="play",auto=true,meX=0;
try{const a=localStorage.getItem("gw_auto");if(a==="0")auto=false}catch(e){}
function vtod(s){return tod({m:s.vm!==undefined?s.vm:s.m})}

/* ---- rooms: o = objects [x,y,w,h,kind,{id,label,say,act,solid}] ; npc = standing spots ; door = entry tile ---- */
const SAY=(t)=>t;
const ROOMS={
 bedroom:{floor:["#c99a6b","#bd8e60"],wall:"#efd9bd",trim:"#b98a5f",door:[4,13],spawn:[4,11],npc:[[5,7],[2,9],[6,10],[3,11]],o:[
  [3,.15,3,1.6,"window",{label:"Window",say:"Somewhere out there, a train goes home."}],
  [.6,.35,1.2,1.3,"calendar",{label:"Calendar",act:"nb"}],
  [0,2,3,4,"bed"],[3,2,1,1,"sidetable",{label:"Wallet",say:s=>`${inr(s.bal)} in the bank. The wallet itself has ₹40 and a bus ticket.`}],
  [6,2,3,2,"desk",{id:"laptop",label:"Laptop",say:"Forty tabs open. Three are about trains."}],[7,4,1,1,"chair",{solid:false}],
  [8,7,1,3,"wardrobe"],[2,8,4,3,"rug",{solid:false}],[0,12,1,1,"plant"],[0,7,1,2,"bookshelf",{label:"Bookshelf",say:"Engineering Mathematics, Volume 2. Bookmarked at page 14 since August."}]]},
 kitchen:{floor:["#eadfca","#d8c8ab"],check:true,wall:"#f3e6cf",trim:"#c49a6a",door:[4,13],spawn:[4,11],npc:[[2,5],[6,5],[2,10],[7,10]],o:[
  [2,.3,3,1.3,"shelf",{label:"Shelf",say:"Maggi, more Maggi, and one brave packet of oats."}],
  [0,2,6,1,"counter"],[1,2,1,1,"jar",{label:"Grocery jar",say:"The shared grocery jar. Three coins and a button."}],[4,2,1,1,"stove"],[2,2,1,1,"sink",{label:"Sink",say:"Four mugs in the sink. All of them Rehan's."}],
  [7,2,2,2,"fridge",{label:"Fridge note",say:"DO NOT TOUCH. Signed, Rehan. Nobody has ever obeyed it."}],
  [3,6,3,3,"table"],[0,12,1,1,"plant"]]},
 living:{floor:["#b88a5e","#ab7d52"],wall:"#ead2b5",trim:"#9c6c44",door:[4,13],spawn:[4,11],npc:[[1,4],[7,4],[1,9],[7,10]],o:[
  [.3,.25,2.4,1.5,"photos",{label:"Photo wall",say:"Every photo has Rehan blinking in it."}],
  [6.3,.25,2.4,1.5,"board",{label:"Flat whiteboard",say:s=>`Flat board: "Rent ₹7,500 each, Day 4, 6 PM. NO EXCUSES." ${s.rent&&s.rent.paid?"Your name is ticked.":"Your name isn't ticked yet."}`}],
  [3,2,3,1,"tv",{label:"TV",say:"Paused on a cooking show nobody is watching."}],[0,10,1,2,"shoes",{label:"Shoe rack",say:"Eleven shoes. No two of them a pair."}],[2,4,5,3,"rug",{solid:false}],[2,7,5,2,"sofa",{label:"Sofa",say:"The sofa has eaten four remotes and one phone charger."}],[3,5,3,1,"lowtable"],[8,12,1,1,"plant"]]},
 rooftop:{floor:["#a39a90","#978e84"],sky:true,wall:"#3b2a4a",trim:"#6e5a6a",door:[0,3],spawn:[1,4],npc:[[3,4],[6,4],[3,9],[6,9]],o:[
  [0,1.7,9,.5,"lights",{label:"Fairy lights",say:"Half of them flicker. Zoya calls it ambience."}],
  [7,2,2,3,"tank"],[4,6,2,2,"rtable",{id:"menu",label:"Menu",say:"Rooftop Nine. Every combo has a name like a movie."}],
  [3,6,1,1,"stool",{solid:false}],[6,7,1,1,"stool",{solid:false}],[0,7,1,1,"plant"],[0,13,9,1,"parapet",{label:"Railing",say:"The whole city is lit up. Diwali is getting closer."}]]},
 balcony:{floor:["#c9b59b","#bba68b"],check:true,wall:"#e7cfae",trim:"#a87e55",door:[4,2],spawn:[4,4],npc:[[2,5],[6,5],[3,8],[6,8]],o:[
  [4,.2,1.4,1.8,"glassdoor"],[5,3,4,.4,"line",{solid:false,label:"Clothesline",say:"Someone's socks have been drying since August."}],
  [0,8,2,2,"plants",{label:"Plants",say:"Ari's plants. Two alive, one being optimistic."}],[3,6,1,1,"stool",{solid:false}],[5,6,1,1,"stool",{solid:false}],
  [0,11,9,1,"railing"],[0,12,9,2,"void"]]},
 street:{floor:["#bcae9c","#b1a290"],wall:"#7a4b3a",trim:"#5c3628",door:[0,6],spawn:[1,6],npc:[[4,4],[6,5],[3,8],[6,8]],o:[
  [.3,.2,2.2,1.6,"poster",{label:"Poster",say:"A poster: 'Diwali sale! Up to 70% off!' The 'up to' is very small."}],
  [4.6,.2,3.6,1.6,"shopwin",{id:"window",label:"Shop window",say:"Phones, earbuds, a cardboard Diwali sale sign."}],
  [0,3,3,2,"stall",{label:"Chai stall",say:"₹10 chai. The best thing on this street."}],
  [8,2,1,2,"atm",{label:"ATM",say:s=>`ATM screen: available balance ${inr(s.bal)}.`}],[5,9,3,1,"bench",{solid:false}],[0,10,9,4,"road"]]},
 cafe:{floor:["#a8775a","#9b6c50"],wall:"#e9cfb2",trim:"#7c4f35",door:[0,12],spawn:[1,12],npc:[[3,5],[4,9],[7,10],[2,12]],o:[
  [.4,.2,3,1.6,"menuboard",{label:"Menu board",say:"Cold coffee ₹180. The same coffee in a jar: ₹240."}],
  [5,2,4,2,"cafecounter",{id:"counter",label:"Counter",say:"The barista is drawing a leaf in someone's latte."}],
  [8,4,1,1,"tip",{label:"Tip jar",say:"A tip jar labelled 'for our dreams'."}],
  [1,6,2,2,"ctable"],[5,7,2,2,"ctable"],[1,10,2,2,"ctable"],[8,8,1,2,"plant"]]},
 shop:{floor:["#e6dac8","#d9ccb8"],check:true,wall:"#f2ece2",trim:"#a39380",door:[4,13],spawn:[4,11],npc:[[4,4],[7,4],[5,9],[2,11]],o:[
  [4.5,.3,4.2,1.4,"shelves"],[0,2,4,2,"shopcounter",{id:"counter",label:"Counter",say:"A bell, a calculator and a bowl of mints."}],
  [5,5,3,2,"display",{label:"Display phone",say:"The display phone is chained to the table. Fair."}],
  [1,7,3,2,"display",{label:"Price tags",say:"Every tag says 'EMI available' bigger than the price."}]]},
 home:{floor:["#dcbf92","#d2b385"],wall:"#e2a77a",trim:"#a3563b",door:[4,13],spawn:[4,11],npc:[[2,5],[6,5],[3,9],[6,9]],o:[
  [3.4,.1,2.2,1.9,"housedoor",{label:"Door",say:"The door you've been thinking about for 26 days."}],
  [1,2,7,1,"diyas",{label:"Diyas",say:"Mini has lined up diyas along the steps, counting them twice."}],
  [3,5,3,3,"rangoli",{solid:false}],[7,8,1,1,"tulsi"],[0,8,1,1,"plant"]]}
};
const GATEB={e1d:{id:"laptop",label:"Open your laptop"},e1h:{id:"menu",label:"Look at the menu"},e5d:{id:"counter",label:"Order at the counter"},e7c:{id:"counter",label:"Talk to the shopkeeper"},e8c:{id:"window",label:"Look in the shop window"}};
let room=ROOMS.bedroom,roomKey="",block=[];
const P={x:4.5,y:11.5,dir:"down",walk:0,moving:false};
const NPC={};                     // id -> {x,y,tx,ty,path,dir,walk}
function solidAt(c,r){if(c<0||r<0||c>=C||r>=R)return true;return block[r*C+c]}
function rebuildBlock(){block=new Array(C*R).fill(false);for(let c=0;c<C;c++){block[c]=true;block[C+c]=true}
 for(const o of room.o){const [x,y,w,h,k,m]=o;if(m&&m.solid===false)continue;for(let r=Math.floor(y);r<Math.ceil(y+h);r++)for(let c=Math.floor(x);c<Math.ceil(x+w);c++)if(r>=0&&r<R&&c>=0&&c<C)block[r*C+c]=true}
 const [dc,dr]=room.door;block[dr*C+dc]=false}
function npcAt(c,r,except){return Object.entries(NPC).some(([id,n])=>id!==except&&Math.floor(n.x)===c&&Math.floor(n.y)===r)}
function bfs(sc,sr,goal,except){const key=(c,r)=>r*C+c;const prev=new Map([[key(sc,sr),null]]);const q=[[sc,sr]];
 while(q.length){const [c,r]=q.shift();if(goal(c,r)){const path=[];let k=key(c,r);while(k!==null){path.unshift([k%C,Math.floor(k/C)]);k=prev.get(k)}return path}
  for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){const nc=c+dc,nr=r+dr;const k=key(nc,nr);if(prev.has(k)||solidAt(nc,nr)||npcAt(nc,nr,except))continue;prev.set(k,key(c,r));q.push([nc,nr])}}
 return null}
function freeTile(c,r,except){if(!solidAt(c,r)&&!npcAt(c,r,except))return [c,r];const p=bfs(...room.spawn,(a,b)=>Math.abs(a-c)+Math.abs(b-r)<=1,except);return p?p[p.length-1]:room.spawn}
function objRect(o){return {x:o[0],y:o[1],w:o[2],h:o[3]}}
function rectDist(px,py,o){const r=objRect(o);const dx=Math.max(r.x-px,0,px-(r.x+r.w)),dy=Math.max(r.y-py,0,py-(r.y+r.h));return Math.hypot(dx,dy)}
function standTile(o){const r=objRect(o);let best=null;for(let rr=Math.max(2,Math.floor(r.y)-1);rr<=Math.ceil(r.y+r.h);rr++)for(let c=Math.floor(r.x)-1;c<=Math.ceil(r.x+r.w);c++){if(solidAt(c,rr))continue;const d=rectDist(c+.5,rr+.5,o);if(d>1.05)continue;const sc=d+Math.abs(c+.5-(r.x+r.w/2))*.05;if(!best||sc<best[2])best=[c,rr,sc]}return best?[best[0],best[1]]:room.spawn}
function setRoom(name,force){if(name===roomKey&&!force)return;roomKey=name;room=ROOMS[name]||ROOMS.bedroom;rebuildBlock();for(const k in NPC)delete NPC[k];respawn()}
function respawn(){P.x=room.spawn[0]+.5;P.y=room.spawn[1]+.5;P.dir="up";MV.path=null;MV.dir=null;MV.cb=null}

/* ---- people ---- */
function onStage(sp){const s=S(),id=STAGE[sp];if(!id)return null;if(REM(s,sp))return null;if(id==="mini"&&(s.vbg||s.bg)!=="home")return null;return id}
function joinCast(sp){const s=S(),id=onStage(sp);if(!id)return;s.vcast=s.vcast||[];if(s.vcast.includes(id))return;if(s.vcast.length>=4)s.vcast.shift();s.vcast.push(id);renderActors()}
function anchor(id){let el=world.querySelector(`.actor[data-id="${id}"]`);if(!el){el=document.createElement("div");el.className="actor anchor";el.dataset.id=id;world.appendChild(el)}return el}
function renderActors(){const s=S(),c=s.vcast||[];
 world.querySelectorAll(".actor.anchor:not(#me)").forEach(el=>{if(!c.includes(el.dataset.id)){el.remove();delete NPC[el.dataset.id]}});
 c.forEach((id,i)=>{anchor(id);if(NPC[id])return;const [sc,sr]=room.npc[i%room.npc.length];const [dc,dr]=room.door;
  const n=NPC[id]={x:dc+.5,y:dr+.5,dir:"down",walk:0,path:null,home:[sc,sr],idle:4+Math.random()*5,away:false};const p=bfs(dc,dr,(a,b)=>a===sc&&b===sr,id);
  if(p&&p.length>1){n.path=p.slice(1)}else{n.x=sc+.5;n.y=sr+.5}})}
function setSpeaker(sp){world.querySelectorAll(".actor").forEach(el=>el.classList.toggle("talk",el.dataset.id===STAGE[sp]||(sp==="YOU"&&el.id==="me")))}
function poke(id){if(!canMove())return;emit("npc_talked",{payload:{npc:id,room:roomKey}});const line={zoya:"Zoya: Don't disappear on me.",ari:"Ari: I'm fine. Mostly.",rehan:"Rehan: Have I told you about my contact?",mira:"Mira: Did you read the terms?",mini:"Mini: Did you bring sweets?"}[id];if(line){const [n,t]=line.split(": ");bubbleAt(world.querySelector(`.actor[data-id="${id}"]`),n,t,COL[n.toUpperCase()]);clearTimeout(poke.t);poke.t=setTimeout(hideBubble,2400)}}

/* ---- the room swaps with the story's background ---- */
function renderBg(){const s=S(),vb=s.vbg||s.bg||"bedroom";setRoom(vb);bgKey=vb+"|"+vtod(s);renderIdle()}
function renderIdle(){world.querySelectorAll(".spot.idle").forEach(e=>e.remove());room.o.forEach((o,i)=>{const m=o[5];if(!m||!m.label)return;if(m.id&&curGate()&&curGate().id===m.id)return;
 const b=document.createElement("button");b.type="button";b.className="spot idle";b.dataset.label=m.label;b.dataset.o=i;b.innerHTML=`<i></i><span>${esc(m.label)}</span>`;
 b.onclick=e=>{e.stopPropagation();if(!canMove())return;goTo(standTile(o),()=>useSpot(m))};world.appendChild(b)});placeSpots()}
function curGate(){const s=S();return mode==="gate"?GATEB[s.node]:null}
function placeSpots(){world.querySelectorAll(".spot").forEach(b=>{let x,y;if(b.dataset.actor){const n=NPC[b.dataset.actor];if(!n)return;x=n.x;y=n.y-2.05}else{const o=room.o[+b.dataset.o];if(!o)return;x=o[0]+o[2]/2;y=o[1]+Math.min(o[3],1.2)/2}
 const px=OX+x*T,W=stage.clientWidth;b.style.left=px+"px";b.style.top=(OY+y*T)+"px";b.style.transform=px>W-90?"translate(-88%,-50%)":px<90?"translate(-12%,-50%)":""})}

/* ---- movement: joystick, arrow keys / WASD, or tap where to go ---- */
const MV={dir:null,path:null,cb:null,last:0,stepAt:0,speed:3.4,near:null};
function canMove(){return mode==="gate"&&!busy()&&panel.hidden}
function goTo(tile,cb){const sc=Math.floor(P.x),sr=Math.floor(P.y);const p=bfs(sc,sr,(c,r)=>c===tile[0]&&r===tile[1]);MV.dir=null;if(!p){cb&&Math.hypot(tile[0]+.5-P.x,tile[1]+.5-P.y)<1.6&&cb();return}MV.path=p.slice(1).map(([c,r])=>[c+.5,r+.5]);MV.cb=cb||null;if(!MV.path.length){MV.path=null;cb&&cb()}}
function walkTo(){} // side-scroll API kept for shared code
function tryMove(dx,dy){const rad=.28;const ok=(x,y)=>!solidAt(Math.floor(x-rad),Math.floor(y-rad))&&!solidAt(Math.floor(x+rad),Math.floor(y-rad))&&!solidAt(Math.floor(x-rad),Math.floor(y+rad))&&!solidAt(Math.floor(x+rad),Math.floor(y+rad))&&!Object.values(NPC).some(n=>Math.hypot(n.x-x,n.y-y)<.62);
 let moved=false;if(dx&&ok(P.x+dx,P.y)){P.x+=dx;moved=true}if(dy&&ok(P.x,P.y+dy)){P.y+=dy;moved=true}return moved}
function faceOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down")}
function step(dt){let moving=false;
 if(canMove()){
  if(MV.dir){const [dx,dy]=MV.dir;const m=Math.hypot(dx,dy)||1;const v=MV.speed*dt*Math.min(1,m);P.dir=faceOf(dx,dy);moving=tryMove(dx/m*v,dy/m*v);MV.path=null}
  else if(MV.path){const [tx,ty]=MV.path[0];const dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy),v=MV.speed*dt;P.dir=faceOf(dx,dy);moving=true;
   if(d<=v){P.x=tx;P.y=ty;MV.path.shift();if(!MV.path.length){MV.path=null;const cb=MV.cb;MV.cb=null;cb&&cb()}}else{P.x+=dx/d*v;P.y+=dy/d*v}}}
 else{MV.path=null;MV.cb=null}
 if(moving){run().walk+=MV.speed*dt;P.walk+=dt*9;if(performance.now()>MV.stepAt){SND.sfx("step");MV.stepAt=performance.now()+300}hideBubbleIfMine()}else P.walk=0;P.moving=moving;
 const talker=Object.keys(NPC).find(id=>{const el=world.querySelector(`.actor[data-id="${id}"]`);return el&&el.classList.contains("talk")});
 const gateFor=(world.querySelector(".spot.gate[data-actor]")||{dataset:{}}).dataset.actor;
 for(const id in NPC){const n=NPC[id];if(n.path&&n.path.length){const [c,r]=n.path[0];const tx=c+.5,ty=r+.5,dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy),v=2.4*dt;n.dir=faceOf(dx,dy);n.walk+=dt*9;
   if(Math.hypot(P.x-tx,P.y-ty)<.6){n.wait=(n.wait||0)+dt;if(n.wait>1.2){n.path=null;n.wait=0}continue}n.wait=0;
   if(d<=v){n.x=tx;n.y=ty;n.path.shift()}else{n.x+=dx/d*v;n.y+=dy/d*v}continue}
  n.walk=0;n.path=null;
  // who to look at: whoever is talking, else you if you're close, else the room
  const look=talker&&talker!==id?NPC[talker]:$("#me").classList.contains("talk")||Math.hypot(P.x-n.x,P.y-n.y)<3.4?P:null;
  n.dir=look?faceOf(look.x-n.x,look.y-n.y):"down";
  // on your turn people drift a little and come back; never the person you need to answer
  if(mode==="gate"&&id!==gateFor&&!talker){n.idle-=dt;if(n.idle<=0){n.idle=5+Math.random()*6;const [hc,hr]=n.home;let goal=null;
   if(n.away)goal=[hc,hr];else{const opts=[];for(let r=hr-2;r<=hr+2;r++)for(let c=hc-2;c<=hc+2;c++)if(!solidAt(c,r)&&!npcAt(c,r,id)&&Math.hypot(c+.5-P.x,r+.5-P.y)>1.5)opts.push([c,r]);if(opts.length)goal=opts[Math.floor(Math.random()*opts.length)]}
   if(goal){const p=bfs(Math.floor(n.x),Math.floor(n.y),(a,b)=>a===goal[0]&&b===goal[1],id);if(p&&p.length>1){n.path=p.slice(1);n.away=!n.away}}}}
  else if(mode!=="gate"&&n.away){const [hc,hr]=n.home;const p=bfs(Math.floor(n.x),Math.floor(n.y),(a,b)=>a===hc&&b===hr,id);if(p&&p.length>1)n.path=p.slice(1);n.away=false}}
 if(!P.moving&&!canMove()){const tk=talker&&NPC[talker];if(tk)P.dir=faceOf(tk.x-P.x,tk.y-P.y)}}
function hideBubbleIfMine(){const b=$("#bubble");if(!b.hidden&&mode==="gate")hideBubble()}
function things(){const out=[];const g=world.querySelector(".spot.gate");
 if(g){if(g.dataset.actor){const n=NPC[g.dataset.actor];if(n)out.push({d:Math.hypot(n.x-P.x,n.y-P.y)-.4,label:g.dataset.label,gate:true,el:g})}else{const o=room.o[+g.dataset.o];out.push({d:rectDist(P.x,P.y,o),label:g.dataset.label,gate:true,el:g})}}
 world.querySelectorAll(".spot.idle").forEach(el=>{const o=room.o[+el.dataset.o];out.push({d:rectDist(P.x,P.y,o),label:el.dataset.label,el,sp:o[5]})});
 for(const id in NPC){if(g&&g.dataset.actor===id)continue;const n=NPC[id];out.push({d:Math.hypot(n.x-P.x,n.y-P.y)-.4,label:`Talk to ${A.CH[id].n}`,actor:id,el:world.querySelector(`.actor[data-id="${id}"]`)})}return out}
function updateNear(){const btn=$("#actBtn");let best=null;if(canMove()){const c=things().filter(t=>t.d<1.05);best=c.find(t=>t.gate)||c.sort((a,b)=>a.d-b.d)[0]||null}
 const key=best?best.label:"";if(key===(MV.near&&MV.near.key))return;
 world.querySelectorAll(".near").forEach(e=>e.classList.remove("near"));MV.near=best?{...best,key}:null;
 if(best){best.el&&best.el.classList.add("near");btn.hidden=false;btn.querySelector("span").textContent=best.label;btn.classList.toggle("main",!!best.gate);SND.sfx("tap")}else btn.hidden=true}
function interact(){const t=MV.near;if(!t||!canMove())return;SND.sfx("tap");
 if(t.gate){showPanel(N[S().node]);return}
 if(t.actor){poke(t.actor);return}
 if(t.sp)useSpot(t.sp)}
function useSpot(sp){const s=S();emit("object_inspected",{payload:{object:sp.label,room:roomKey,on_your_turn:mode==="gate"}});if(sp.act==="nb"){openNB();return}const t=typeof sp.say==="function"?sp.say(s):sp.say;(s.f.looked=s.f.looked||{})[sp.label]=1;bubbleAt($("#me"),"You",t,COL.YOU);clearTimeout(poke.t);poke.t=setTimeout(hideBubble,3200)}
function tapAt(px,py){const x=(px-OX)/T,y=(py-OY)/T;
 for(const id in NPC){const n=NPC[id];if(Math.hypot(n.x-x,(n.y-.5)-y)<.75){const g=world.querySelector(`.spot.gate[data-actor="${id}"]`);goTo(adjacent(n),()=>g?showPanel(N[S().node]):poke(id));return}}
 for(let i=room.o.length-1;i>=0;i--){const o=room.o[i],m=o[5];if(!m||!m.label)continue;if(x>=o[0]&&x<=o[0]+o[2]&&y>=o[1]&&y<=o[1]+o[3]){const g=world.querySelector(`.spot.gate[data-o="${i}"]`);goTo(standTile(o),()=>g?showPanel(N[S().node]):useSpot(m));return}}
 const c=Math.floor(x),r=Math.floor(y);if(c<0||c>=C||r<0||r>=R)return;goTo(freeTile(c,r))}
function adjacent(n){const c=Math.floor(n.x),r=Math.floor(n.y);let best=null;for(const [dc,dr] of [[0,1],[1,0],[-1,0],[0,-1]]){const a=c+dc,b=r+dr;if(solidAt(a,b)||npcAt(a,b))continue;const d=Math.hypot(a+.5-P.x,b+.5-P.y);if(!best||d<best[2])best=[a,b,d]}return best?[best[0],best[1]]:[Math.floor(P.x),Math.floor(P.y)]}

/* ---- drawing ---- */
function resize(){const r=stage.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;cv.style.width=r.width+"px";cv.style.height=r.height+"px";cx.setTransform(dpr,0,0,dpr,0,0);
 T=Math.floor(Math.min(r.width/C,(r.height-124)/R));OX=Math.round((r.width-C*T)/2);OY=Math.round(r.height-R*T-4);placeSpots()}
function steam(x,y){const t=performance.now()/1000;for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;cx.fillStyle=`rgba(255,255,255,${.35*(1-k)})`;cx.beginPath();cx.arc(x+Math.sin(t*2+i)*4,y-k*T*.7,T*(.08+k*.1),0,7);cx.fill()}}
const rr=(x,y,w,h,rad,fill)=>{cx.beginPath();cx.roundRect(x,y,w,h,rad);cx.fillStyle=fill;cx.fill()};
function box(o,top,front,rad){const [x,y,w,h]=o;const X=OX+x*T,Y=OY+y*T,W=w*T,H=h*T,f=Math.min(H*.3,T*.35);rr(X+2,Y+H-f*.5,W-4,f*.9,6,"rgba(0,0,0,.18)");rr(X,Y,W,H-f*.3,rad||6,front);rr(X,Y,W,H-f,rad||6,top)}
function drawObj(o){const [x,y,w,h,k]=o;const X=OX+x*T,Y=OY+y*T,W=w*T,H=h*T;cx.save();
 switch(k){
 case"bed":box(o,"#f6efe3","#8a5a3c");rr(X+6,Y+6,W-12,T*.8,8,"#fffaf0");rr(X+4,Y+T*1.2,W-8,H-T*1.7,8,"#c0466b");rr(X+4,Y+T*1.2,W-8,T*.3,4,"#d8668a");break;
 case"sidetable":box(o,"#b07b4f","#7d5233");rr(X+T*.25,Y+T*.25,T*.5,T*.32,4,"#3a2a2a");break;
 case"desk":box(o,"#9b6a43","#6e4628");if(vtod(S())!=="day"){const g=cx.createRadialGradient(X+W*.55,Y+T*.6,4,X+W*.55,Y+T*.6,T*1.6);g.addColorStop(0,"rgba(255,207,110,.35)");g.addColorStop(1,"rgba(255,207,110,0)");cx.fillStyle=g;cx.fillRect(X-T,Y-T,W+2*T,H+2*T)}rr(X+W*.35,Y+T*.25,W*.4,T*.75,5,"#2b2530");rr(X+W*.38,Y+T*.3,W*.34,T*.55,3,"#ffcf6e");rr(X+T*.3,Y+T*.4,T*.5,T*.6,10,"#f6c9a0");break;
 case"chair":rr(X+T*.15,Y+T*.15,T*.7,T*.7,8,"#6e4628");break;
 case"wardrobe":box(o,"#a8744a","#7a4d2c");cx.fillStyle="#5a3520";cx.fillRect(X+W/2-1,Y+6,2,H-14);break;
 case"rug":rr(X,Y,W,H,14,"rgba(192,70,107,.55)");rr(X+8,Y+8,W-16,H-16,10,"rgba(244,178,35,.45)");break;
 case"plant":case"tulsi":rr(X+T*.2,Y+T*.45,T*.6,T*.5,6,k==="tulsi"?"#b5562e":"#9a5b35");cx.fillStyle="#4d8a3a";for(let i=0;i<5;i++){cx.beginPath();cx.ellipse(X+T*(.3+i*.1),Y+T*(.3+(i%2)*.1),T*.18,T*.1,i,0,7);cx.fill()}break;
 case"counter":case"shopcounter":case"cafecounter":box(o,k==="cafecounter"?"#d9b48a":"#e9e2d6",k==="cafecounter"?"#6b3f27":"#9d8e7c");if(k==="cafecounter"){rr(X+T*.4,Y+T*.2,T*.6,T*.6,6,"#3b2a2a");rr(X+W-T*1.4,Y+T*.25,T*.4,T*.5,4,"#e04b3a")}if(k==="shopcounter"){rr(X+W*.6,Y+T*.3,T*.7,T*.45,4,"#3b3b3b")}break;
 case"jar":rr(X+T*.3,Y+T*.15,T*.4,T*.5,6,"rgba(255,255,255,.75)");rr(X+T*.3,Y+T*.1,T*.4,T*.12,3,"#c0466b");break;
 case"stove":rr(X+T*.1,Y+T*.1,T*.8,T*.6,6,"#3a3436");cx.fillStyle="#7d7578";cx.beginPath();cx.arc(X+T*.32,Y+T*.4,T*.13,0,7);cx.arc(X+T*.68,Y+T*.4,T*.13,0,7);cx.fill();rr(X+T*.2,Y+T*.22,T*.26,T*.22,5,"#9a9a9a");steam(X+T*.33,Y+T*.2);break;
 case"fridge":box(o,"#f4f1ec","#c9c3ba");rr(X+W*.55,Y+T*.35,T*.45,T*.35,3,"#ffd86b");break;
 case"table":case"rtable":case"ctable":box(o,k==="rtable"?"#7a3e57":k==="ctable"?"#5c3a28":"#b8865a",k==="rtable"?"#4e2338":k==="ctable"?"#3b2418":"#8a5c36",W/2);if(k==="rtable"){rr(X+W*.3,Y+H*.25,W*.4,H*.28,4,"#fff1df")}break;
 case"sofa":box(o,"#7d2a3c","#5a1c2a",12);rr(X+6,Y+6,W-12,T*.5,8,"#9c3a52");break;
 case"lowtable":box(o,"#6e4628","#4e301b");break;
 case"tv":box(o,"#3a2d2a","#241a18");rr(X+W*.1,Y-T*.05,W*.8,T*.2,3,"#1a1416");break;
 case"tank":box(o,"#d7d2c8","#a8a196",W/2);break;
 case"stool":cx.fillStyle="#6b4a3a";cx.beginPath();cx.arc(X+T/2,Y+T/2,T*.28,0,7);cx.fill();break;
 case"parapet":case"railing":rr(X,Y+T*.35,W,T*.4,3,"#6e6560");cx.fillStyle="#57504c";for(let i=0;i<w*2;i++)cx.fillRect(X+i*T/2+T*.2,Y+T*.1,3,T*.3);break;
 case"void":cx.fillStyle="#2b1d33";cx.fillRect(X,Y,W,H);cx.fillStyle="rgba(255,206,120,.7)";for(let i=0;i<14;i++)cx.fillRect(X+((i*53)%W),Y+T*.3+((i*37)%(H-T*.6)),3,4);break;
 case"line":cx.strokeStyle="#5a4a40";cx.lineWidth=2;cx.beginPath();cx.moveTo(X,Y+T*.2);cx.lineTo(X+W,Y+T*.2);cx.stroke();["#f0a3b3","#a9c2ec","#ffe7a8"].forEach((c,i)=>rr(X+T*(.4+i*1.1),Y+T*.2,T*.4,T*.45,3,c));break;
 case"plants":for(let i=0;i<3;i++){rr(X+T*(.1+i*.6),Y+T*(.9+(i%2)*.4),T*.5,T*.5,5,"#9a5b35");cx.fillStyle=i===2?"#9b8a3a":"#4d8a3a";cx.beginPath();cx.arc(X+T*(.35+i*.6),Y+T*(.8+(i%2)*.4),T*.3,0,7);cx.fill()}break;
 case"stall":box(o,"#c9572e","#8e3a1d");rr(X+6,Y+4,W-12,T*.35,4,"#f4b223");rr(X+T*.4,Y+T*.7,T*.5,T*.5,8,"#9a9a9a");steam(X+T*.65,Y+T*.68);for(let i=0;i<4;i++)rr(X+T*(1.2+i*.35),Y+T*.8,T*.22,T*.28,3,"#fff");break;
 case"atm":box(o,"#b03a3a","#7a2222");rr(X+T*.15,Y+T*.3,T*.7,T*.45,3,"#ffd86b");break;
 case"bench":rr(X,Y+T*.3,W,T*.45,6,"#7a5a3a");break;
 case"road":cx.fillStyle="#4a4440";cx.fillRect(X,Y,W,H);cx.fillStyle="#d8cfc0";for(let i=0;i<5;i++)cx.fillRect(X+i*W/5+T*.3,Y+H/2-2,T*.9,4);{const ax=X+((performance.now()/28)%(W+T*4))-T*2;rr(ax,Y+T*.6,T*1.6,T*1.1,10,"#e2b12a");rr(ax+T*.2,Y+T*.7,T*1.2,T*.5,6,"#2c2a2a");const bx=X+W-((performance.now()/19+W*.4)%(W+T*4))+T*2;rr(bx-T*1.5,Y+T*2.4,T*1.5,T*.9,8,"#b03a3a");rr(bx-T*1.3,Y+T*2.5,T*.6,T*.4,4,"#cfe0e8")}break;
 case"display":box(o,"#efe8dc","#b9ac98");for(let i=0;i<3;i++)rr(X+T*(.4+i*.9),Y+T*.3,T*.35,T*.6,4,"#2d2a33");break;
 case"bookshelf":box(o,"#8a5a36","#5e3a20");["#c0466b","#3f5f93","#e2b12a","#5c7a2e"].forEach((c,i)=>rr(X+T*.15,Y+T*(.15+i*.38),T*.7,T*.26,3,c));break;
 case"sink":rr(X+T*.12,Y+T*.12,T*.76,T*.6,8,"#b9c2c6");rr(X+T*.22,Y+T*.2,T*.56,T*.42,6,"#8e989c");cx.fillStyle="#f6efe3";for(let i=0;i<3;i++){cx.beginPath();cx.arc(X+T*(.35+i*.15),Y+T*.4,T*.07,0,7);cx.fill()}break;
 case"shoes":box(o,"#9c6c44","#6e4628");["#2a1820","#c0466b","#3f5f93","#e9e2d6"].forEach((c,i)=>rr(X+T*(.15+(i%2)*.38),Y+T*(.2+Math.floor(i/2)*.6),T*.3,T*.18,4,c));break;
 case"tip":rr(X+T*.3,Y+T*.2,T*.4,T*.55,6,"rgba(255,255,255,.7)");break;
 case"diyas":for(let i=0;i<7;i++){const f=1+Math.sin(performance.now()/120+i*1.7)*.18;cx.fillStyle="#b5562e";cx.beginPath();cx.ellipse(X+T*(i+.5),Y+T*.6,T*.2,T*.1,0,0,7);cx.fill();const g=cx.createRadialGradient(X+T*(i+.5),Y+T*.4,1,X+T*(i+.5),Y+T*.4,T*.45);g.addColorStop(0,"rgba(255,207,74,.45)");g.addColorStop(1,"rgba(255,207,74,0)");cx.fillStyle=g;cx.beginPath();cx.arc(X+T*(i+.5),Y+T*.4,T*.45,0,7);cx.fill();cx.fillStyle="#ffcf4a";cx.beginPath();cx.ellipse(X+T*(i+.5),Y+T*.42,T*.06*f,T*.12*f,0,0,7);cx.fill()}break;
 case"rangoli":{const g=cx.createRadialGradient(X+W/2,Y+H/2,4,X+W/2,Y+H/2,W/2);g.addColorStop(0,"#f4b223");g.addColorStop(.45,"#e0548a");g.addColorStop(.75,"#f08a3c");g.addColorStop(1,"rgba(240,138,60,0)");cx.fillStyle=g;cx.beginPath();cx.arc(X+W/2,Y+H/2,W/2,0,7);cx.fill();break}
 }
 cx.restore()}
function drawWallItem(o){const [x,y,w,h,k]=o;const X=OX+x*T,Y=OY+y*T,W=w*T,H=h*T;
 switch(k){
 case"window":case"glassdoor":rr(X,Y,W,H,4,"#7a5a3c");rr(X+5,Y+5,W-10,H-10,3,vtod(S())==="night"?"#2b2350":vtod(S())==="eve"?"#f0a06a":"#bfe0f0");cx.fillStyle="#7a5a3c";cx.fillRect(X+W/2-2,Y,4,H);break;
 case"calendar":rr(X,Y,W,H,4,"#fff");rr(X,Y,W,H*.28,4,"#c0392b");cx.fillStyle="#2a1820";cx.font=`700 ${Math.round(T*.42)}px "Baloo 2",sans-serif`;cx.textAlign="center";cx.fillText(String(S().vd||S().d||1),X+W/2,Y+H*.85);break;
 case"shelf":rr(X,Y+H*.75,W,H*.2,3,"#8a5a36");["#e2b12a","#e04b3a","#e9e2d6","#e2b12a"].forEach((c,i)=>rr(X+T*(.2+i*.7),Y+H*.3,T*.45,H*.45,3,c));break;
 case"photos":["#f6d7a7","#c9e0f0","#f0b8c8","#d8e8b8"].forEach((c,i)=>{rr(X+(i%2)*W/2+4,Y+Math.floor(i/2)*H/2+3,W/2-8,H/2-6,3,"#fff");rr(X+(i%2)*W/2+7,Y+Math.floor(i/2)*H/2+6,W/2-14,H/2-14,2,c)});break;
 case"board":rr(X,Y,W,H,4,"#f8f8f5");cx.strokeStyle="#7a5a3c";cx.lineWidth=3;cx.strokeRect(X+1,Y+1,W-2,H-2);cx.fillStyle="#c0392b";cx.fillRect(X+8,Y+H*.3,W*.6,3);cx.fillStyle="#3f5f93";cx.fillRect(X+8,Y+H*.55,W*.45,3);break;
 case"lights":for(let i=0;i<18;i++){const lx=X+(i+.5)*W/18,ly=Y+Math.sin(i*.7)*4+H/2;cx.fillStyle=i%3===1&&Math.floor(performance.now()/400+i)%2?"#6a5a40":"#ffd86b";cx.beginPath();cx.arc(lx,ly,3,0,7);cx.fill()}break;
 case"poster":rr(X,Y,W,H,3,"#f4b223");cx.fillStyle="#c0392b";cx.font=`800 ${Math.round(T*.38)}px "Baloo 2",sans-serif`;cx.textAlign="center";cx.fillText("70% OFF",X+W/2,Y+H*.6);break;
 case"shopwin":rr(X,Y,W,H,4,"#3b2a2a");rr(X+5,Y+5,W-10,H-10,3,"#f6e6c8");for(let i=0;i<4;i++)rr(X+T*(.4+i*.85),Y+H*.35,T*.4,H*.45,3,"#2d2a33");break;
 case"menuboard":rr(X,Y,W,H,4,"#2d2a26");cx.fillStyle="#f6efe3";for(let i=0;i<4;i++)cx.fillRect(X+10,Y+10+i*H*.2,W*(.5+(i%2)*.2),3);break;
 case"shelves":rr(X,Y,W,H,3,"#c9b9a2");for(let i=0;i<6;i++)rr(X+T*(.2+i*.65),Y+H*.25,T*.4,H*.5,3,["#2d2a33","#e04b3a","#3f5f93","#2d2a33","#f4b223","#e0548a"][i]);break;
 case"housedoor":rr(X,Y,W,H,6,"#7a3a22");rr(X+6,Y+6,W/2-9,H-12,3,"#9c4e2e");rr(X+W/2+3,Y+6,W/2-9,H-12,3,"#9c4e2e");cx.fillStyle="#f4b223";for(let i=0;i<8;i++){cx.beginPath();cx.arc(X+i*W/7,Y+4,4,0,7);cx.fill()}break;
 }}
/* ---- top-down cast: same people as the illustrated cards, drawn for a room seen from above ----
   Each look lists hair, outfit colours and one or two signature details so players recognise
   Zoya's hoops, Ari's glasses and hoodie, Rehan's blazer, Mira's bun and dupatta, Mini's pigtails. */
const LOOK={
 zoya:{hair:"#1d1216",style:"long",top:"#e6a52b",topD:"#b97d12",legs:"#3a2a3a",shoe:"#2a1820"},
 ari:{hair:"#1a1013",style:"curly",top:"#a3364f",topD:"#6e1f33",legs:"#2a2a3a",shoe:"#f3dccb"},
 rehan:{hair:"#3a2418",style:"spiky",top:"#3f5f93",topD:"#2a4372",legs:"#2a2f45",shoe:"#4a2e1c"},
 mira:{hair:"#140c0f",style:"bun",top:"#eadcc0",topD:"#c9b48e",legs:"#4f5a2a",shoe:"#6b3f27"},
 you:{hair:"#241418",style:"swoop",top:"#6b4a7a",topD:"#4a3058",legs:"#2a2a3a",shoe:"#1a1013"},
 youF:{hair:"#241418",style:"long",top:"#6b4a7a",topD:"#4a3058",legs:"#3a2a40",shoe:"#1a1013",earrings:true},
 mini:{hair:"#1d1216",style:"pigtails",top:"#e0548a",topD:"#b23466",legs:null,shoe:"#b23466"}};
const OUT="rgba(42,18,30,.55)";
const EXTRA={p1:{skin:"#a8714b",shade:"#7f5234"},p2:{skin:"#c68a5e",shade:"#9c6640"}};
LOOK.p1={hair:"#d9d2c8",style:"swoop",top:"#e9e2d6",topD:"#c9b48e",legs:"#6a5a4a",shoe:"#3a2a2a"};
LOOK.p2={hair:"#1d1216",style:"bun",top:"#5c7a2e",topD:"#3e5420",legs:"#c0466b",shoe:"#6b3f27"};
function pth(f){cx.beginPath();f();cx.closePath()}
function fillStroke(fill){cx.fillStyle=fill;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=1.2;cx.stroke()}
function drawPerson(id,x,y,dir,walk,talk,me,ex){
 const ch=A.CH[id]||EXTRA[id],L=LOOK[id];const sc=T*(ch.small?1.08:1.42);const X=OX+x*T,Y=OY+y*T;
 const side=dir==="left"||dir==="right",sd=dir==="left"?-1:1,back=dir==="up";
 const ph=walk||0,mv=!!walk;const bob=mv?Math.abs(Math.sin(ph))*sc*.035:talk?Math.abs(Math.sin(performance.now()/260))*sc*.02:0;
 // shadow
 cx.fillStyle="rgba(0,0,0,.22)";cx.beginPath();cx.ellipse(X,Y,sc*.26,sc*.09,0,0,7);cx.fill();
 // legs
 const legTop=Y-sc*.3-bob,legH=sc*.28,lw=sc*.11;
 if(side){const sw=mv?Math.sin(ph)*sc*.08:0;[[-sw,.85],[sw,1]].forEach(([o,a])=>{cx.globalAlpha=a;rr(X-lw/2+o,legTop,lw,legH,lw*.4,L.legs||ch.skin);rr(X-lw/2+o+sd*lw*.15,Y-sc*.06,lw*1.25,sc*.06,3,L.shoe);cx.globalAlpha=1})}
 else{const lL=mv?Math.max(0,Math.sin(ph))*sc*.05:0,lR=mv?Math.max(0,-Math.sin(ph))*sc*.05:0;
  rr(X-sc*.13,legTop-lL,lw,legH,lw*.4,L.legs||ch.skin);rr(X+sc*.02,legTop-lR,lw,legH,lw*.4,L.legs||ch.skin);
  rr(X-sc*.14,Y-sc*.06-lL,lw*1.15,sc*.06,3,L.shoe);rr(X+sc*.01,Y-sc*.06-lR,lw*1.15,sc*.06,3,L.shoe)}
 // body
 const tw=side?sc*.34:sc*.46,th=sc*.42,ty=Y-sc*.7-bob,tx=X-tw/2;const dress=id==="mini";
 const armSw=mv?Math.sin(ph)*sc*.05:0;
 const arm=(ax,dy)=>{rr(ax,ty+sc*.04+dy,sc*.1,sc*.3,sc*.05,L.top);cx.fillStyle=ch.skin;cx.beginPath();cx.arc(ax+sc*.05,ty+sc*.34+dy,sc*.045,0,7);cx.fill()};
 if(!side){arm(tx-sc*.07,armSw);arm(tx+tw-sc*.03,-armSw)}else if(dir==="left"||dir==="right"){/* far arm */cx.globalAlpha=.8;arm(X-sc*.05-sd*sc*.04,-armSw);cx.globalAlpha=1}
 pth(()=>{if(dress){cx.moveTo(tx+tw*.15,ty);cx.lineTo(tx+tw*.85,ty);cx.lineTo(tx+tw*1.08,ty+th);cx.lineTo(tx-tw*.08,ty+th)}else cx.roundRect(tx,ty,tw,th,sc*.12)});fillStroke(L.top);
 cx.fillStyle=L.topD;cx.globalAlpha=.55;cx.fillRect(side?(sd>0?tx:tx+tw*.7):tx+tw*.78,ty+sc*.06,tw*.22,th-sc*.12);cx.globalAlpha=1;
 outfit(id,dir,X,tx,ty,tw,th,sc);
 if(side)arm(X-sc*.05+sd*sc*.02,armSw);
 // head
 const r=sc*.27,hy=ty-r*.82;
 if(L.style==="long"&&!side&&!back){rr(X-r*1.12,hy-r*.3,r*.62,r*1.75,r*.3,L.hair);rr(X+r*.5,hy-r*.3,r*.62,r*1.75,r*.3,L.hair)}
 if(L.style==="long"&&side){rr(X-r*.95-sd*r*.15,hy-r*.4,r*1.6,r*1.9,r*.6,L.hair)}
 if(L.style==="bun"){cx.fillStyle=L.hair;cx.beginPath();cx.arc(X-(side?sd*r*.25:0),hy-r*(back?.75:1.02),r*.42,0,7);cx.fill()}
 if(L.style==="pigtails"){for(const s of side?[-sd]:[-1,1]){cx.fillStyle=L.hair;cx.beginPath();cx.arc(X+s*r*1.02,hy+r*.12,r*.38,0,7);cx.fill();cx.fillStyle="#f4b223";cx.beginPath();cx.arc(X+s*r*.86,hy-r*.18,r*.13,0,7);cx.fill()}}
 if(id==="ari"&&back){rr(X-r*.95,ty-r*.15,r*1.9,r*.75,r*.35,L.topD)} // hood
 cx.beginPath();cx.arc(X,hy,r,0,7);fillStroke(ch.skin);
 if(!back&&!side){cx.fillStyle=ch.shade;cx.globalAlpha=.5;cx.beginPath();cx.arc(X-r*.98,hy+r*.12,r*.16,0,7);cx.arc(X+r*.98,hy+r*.12,r*.16,0,7);cx.fill();cx.globalAlpha=1}
 hair(L,X,hy,r,dir,sd);
 if(!back)face(id,X,hy,r,dir,sd,talk,ex);
 if(me){const tw2=sc*.5;rr(X-tw2/2,Y+sc*.05,tw2,sc*.2,sc*.1,"#f4b223");cx.fillStyle="#3a1426";cx.font=`700 ${Math.round(sc*.15)}px "Baloo 2",sans-serif`;cx.textAlign="center";cx.fillText("You",X,Y+sc*.205)}
 return {x:X,top:hy-r*1.25}}
function outfit(id,dir,X,tx,ty,tw,th,sc){const back=dir==="up",side=dir==="left"||dir==="right";
 if(id==="zoya"&&!back&&!side){pth(()=>{cx.moveTo(X-tw*.2,ty);cx.lineTo(X,ty+th*.35);cx.lineTo(X+tw*.2,ty)});cx.fillStyle="#fff2d6";cx.fill()}
 if(id==="ari"){if(!back&&!side){cx.strokeStyle="#f3dccb";cx.lineWidth=2;cx.beginPath();cx.moveTo(X-tw*.12,ty+2);cx.lineTo(X-tw*.12,ty+th*.45);cx.moveTo(X+tw*.12,ty+2);cx.lineTo(X+tw*.12,ty+th*.45);cx.stroke();rr(X-tw*.3,ty+th*.55,tw*.6,th*.25,4,"rgba(0,0,0,.12)")}
  rr(X-tw*.42,ty-sc*.02,tw*.84,sc*.07,sc*.03,"#6e1f33")}
 if(id==="rehan"&&!back){if(!side){pth(()=>{cx.moveTo(X-tw*.16,ty);cx.lineTo(X,ty+th*.75);cx.lineTo(X+tw*.16,ty)});cx.fillStyle="#f6efe4";cx.fill();cx.strokeStyle="#2a4372";cx.lineWidth=2;cx.beginPath();cx.moveTo(X-tw*.17,ty);cx.lineTo(X-tw*.02,ty+th*.75);cx.moveTo(X+tw*.17,ty);cx.lineTo(X+tw*.02,ty+th*.75);cx.stroke();cx.fillStyle="#e1c27a";cx.beginPath();cx.arc(X-tw*.28,ty+th*.75,2,0,7);cx.arc(X+tw*.28,ty+th*.75,2,0,7);cx.fill()}}
 if(id==="mira"){cx.fillStyle="#6b7a3a";if(back){pth(()=>{cx.moveTo(tx,ty+th*.1);cx.lineTo(tx+tw,ty+th*.55);cx.lineTo(tx+tw,ty+th*.8);cx.lineTo(tx,ty+th*.35)});cx.fill()}else if(!side){rr(tx-1,ty+2,tw*.22,th*.95,4,"#6b7a3a");rr(tx+tw*.8+1,ty+2,tw*.22,th*.95,4,"#6b7a3a")}else{rr(X-tw*.1,ty+2,tw*.25,th*.95,4,"#6b7a3a")}}
 if(id==="you"&&!back){if(!side){pth(()=>{cx.moveTo(X-tw*.22,ty);cx.quadraticCurveTo(X,ty+th*.25,X+tw*.22,ty)});cx.fillStyle="#f3e6d6";cx.fill();rr(X-sc*.04,ty+th*.45,sc*.08,sc*.11,2,"#f4b223")}else rr(X+(dir==="left"?-1:1)*tw*.15-sc*.03,ty+th*.45,sc*.06,sc*.1,2,"#f4b223")}
 if(id==="mini"&&!back&&!side){pth(()=>{cx.moveTo(X-tw*.25,ty);cx.quadraticCurveTo(X,ty+th*.3,X+tw*.25,ty)});cx.fillStyle="#fff";cx.fill()}}
function hair(L,X,hy,r,dir,sd){const back=dir==="up",side=dir==="left"||dir==="right";cx.fillStyle=L.hair;
 if(back){cx.beginPath();cx.arc(X,hy,r*1.04,0,7);cx.fill();if(L.style==="long")rr(X-r*1.02,hy,r*2.04,r*1.45,r*.5,L.hair);if(L.style==="curly")curls(X,hy,r,0,7);return}
 if(side){cx.beginPath();cx.arc(X-sd*r*.18,hy-r*.08,r*1.03,Math.PI*1.05,Math.PI*1.95);cx.fill();cx.beginPath();cx.ellipse(X-sd*r*.6,hy-r*.05,r*.45,r*.68,0,0,7);cx.fill();
  if(L.style==="curly")curls(X-sd*r*.2,hy,r,Math.PI*.95,Math.PI*2.05);if(L.style==="spiky")spikes(X-sd*r*.1,hy,r);return}
 // facing you
 if(L.style==="curly"){cx.beginPath();cx.arc(X,hy-r*.1,r*1.02,Math.PI,0);cx.fill();curls(X,hy,r,Math.PI*.92,Math.PI*2.08);return}
 if(L.style==="spiky"){cx.beginPath();cx.arc(X,hy-r*.08,r*1.03,Math.PI*1.02,Math.PI*1.98);cx.fill();spikes(X,hy,r);return}
 cx.beginPath();cx.arc(X,hy-r*.12,r*1.04,Math.PI*1.02,Math.PI*1.98);cx.fill();
 if(L.style==="swoop"){pth(()=>{cx.moveTo(X-r*.95,hy-r*.2);cx.quadraticCurveTo(X-r*.2,hy-r*.05,X+r*.5,hy-r*.45);cx.lineTo(X+r*.95,hy-r*.25);cx.lineTo(X+r*.9,hy-r*.7);cx.lineTo(X-r*.9,hy-r*.7)});cx.fill()}
 else if(L.style==="long"||L.style==="bun"){pth(()=>{cx.moveTo(X-r,hy+r*.1);cx.quadraticCurveTo(X-r*.7,hy-r*.55,X,hy-r*.5);cx.quadraticCurveTo(X+r*.7,hy-r*.55,X+r,hy+r*.1);cx.lineTo(X+r,hy-r*.6);cx.lineTo(X-r,hy-r*.6)});cx.fill()}
 else{pth(()=>{cx.moveTo(X-r*.98,hy);cx.quadraticCurveTo(X-r*.5,hy-r*.4,X,hy-r*.35);cx.quadraticCurveTo(X+r*.5,hy-r*.4,X+r*.98,hy);cx.lineTo(X+r,hy-r*.6);cx.lineTo(X-r,hy-r*.6)});cx.fill()}}
function curls(X,hy,r,a0,a1){for(let a=a0;a<=a1;a+=.32){cx.beginPath();cx.arc(X+Math.cos(a)*r*.98,hy-r*.05+Math.sin(a)*r*.95,r*.3,0,7);cx.fill()}}
function spikes(X,hy,r){pth(()=>{cx.moveTo(X-r,hy-r*.2);for(let i=0;i<=10;i++){const a=Math.PI*(1.02+i*.096);cx.lineTo(X+Math.cos(a)*r*(i%2?1.22:1.0),hy-r*.08+Math.sin(a)*r*(i%2?1.22:1.0))}cx.lineTo(X+r,hy-r*.2)});cx.fill()}
function face(id,X,hy,r,dir,sd,talk,ex){const side=dir==="left"||dir==="right";const ink="#1a1013";ex=ex||"neutral";const L=LOOK[id]||{};
 const open=talk&&Math.floor(performance.now()/140)%2;
 const brow=(bx,inner)=>{const w=r*.26,y0=hy-r*.13;const tilt={worried:-1,annoyed:1}[ex]||0,lift=ex==="surprised"?r*.1:0;const xi=bx+inner*w/2,xo=bx-inner*w/2;
  cx.strokeStyle=L.hair||ink;cx.lineWidth=Math.max(1.4,r*.07);cx.lineCap="round";cx.beginPath();cx.moveTo(xo,y0-lift);
  if(ex==="happy"||ex==="neutral"||ex==="surprised")cx.quadraticCurveTo(bx,y0-lift-r*(ex==="neutral"?.02:.07),xi,y0-lift);else cx.lineTo(xi,y0-lift+tilt*r*.1);cx.stroke()};
 const eye=(ex0)=>{cx.fillStyle=ink;cx.beginPath();if(ex==="annoyed")cx.ellipse(ex0,hy+r*.13,r*.1,r*.07,0,0,7);else if(ex==="surprised")cx.ellipse(ex0,hy+r*.12,r*.12,r*.17,0,0,7);else cx.ellipse(ex0,hy+r*.12,r*.1,r*.14,0,0,7);cx.fill();
  if(ex!=="annoyed"){cx.fillStyle="#fff";cx.beginPath();cx.arc(ex0+r*.03,hy+r*.07,r*.035,0,7);cx.fill()}};
 const mouth=(mx)=>{cx.strokeStyle=ink;cx.lineWidth=1.5;cx.lineCap="round";
  if(open||ex==="surprised"){const w=ex==="happy"?r*.15:ex==="surprised"?r*.09:r*.1,h=ex==="surprised"?r*.12:r*.08;cx.fillStyle="#7a2a32";cx.beginPath();cx.ellipse(mx,hy+r*.5,w,h,0,0,7);cx.fill();return}
  cx.beginPath();if(ex==="happy")cx.arc(mx,hy+r*.36,r*.15,.2*Math.PI,.8*Math.PI);else if(ex==="worried")cx.arc(mx,hy+r*.6,r*.13,1.2*Math.PI,1.8*Math.PI);else if(ex==="annoyed"){cx.moveTo(mx-r*.12,hy+r*.52);cx.lineTo(mx+r*.12,hy+r*.47)}else{cx.moveTo(mx-r*.09,hy+r*.5);cx.lineTo(mx+r*.09,hy+r*.5)}cx.stroke()};
 const blush=ex==="happy"?.34:ex==="annoyed"?.38:.16;
 if(!side){for(const s2 of[-1,1]){eye(X+s2*r*.37);brow(X+s2*r*.37,-s2);cx.fillStyle=`rgba(224,84,138,${blush})`;cx.beginPath();cx.arc(X+s2*r*.6,hy+r*.42,r*.13,0,7);cx.fill()}
  mouth(X);
  if(id==="ari"||L.glasses){cx.strokeStyle="#2a1820";cx.lineWidth=1.6;for(const s2 of[-1,1]){cx.beginPath();cx.roundRect(X+s2*r*.37-r*.21,hy-r*.04,r*.42,r*.32,r*.08);cx.stroke()}cx.beginPath();cx.moveTo(X-r*.16,hy+r*.08);cx.lineTo(X+r*.16,hy+r*.08);cx.stroke()}
  if(id==="mira"){cx.fillStyle="#b3261e";cx.beginPath();cx.arc(X,hy-r*.24,r*.06,0,7);cx.fill()}
  if(id==="zoya"||L.earrings){cx.strokeStyle="#f4b223";cx.lineWidth=2;for(const s2 of[-1,1]){cx.beginPath();cx.arc(X+s2*r*1.0,hy+r*.42,r*.15,0,7);cx.stroke()}}
  return}
 const ex0=X+sd*r*.48;eye(ex0);brow(ex0,sd);
 cx.fillStyle=`rgba(224,84,138,${blush})`;cx.beginPath();cx.arc(ex0-sd*r*.12,hy+r*.42,r*.12,0,7);cx.fill();
 mouth(X+sd*r*.6);
 if(id==="ari"||L.glasses){cx.strokeStyle="#2a1820";cx.lineWidth=1.6;cx.beginPath();cx.roundRect(ex0-r*.2,hy-r*.05,r*.4,r*.3,r*.08);cx.stroke();cx.beginPath();cx.moveTo(ex0-sd*r*.2,hy+r*.05);cx.lineTo(X-sd*r*.4,hy);cx.stroke()}
 if(id==="zoya"||L.earrings){cx.strokeStyle="#f4b223";cx.lineWidth=2;cx.beginPath();cx.arc(X-sd*r*.15,hy+r*.42,r*.15,0,7);cx.stroke()}}

function draw(){const s=S();const W=cv.clientWidth,H=cv.clientHeight;cx.clearRect(0,0,W,H);cx.fillStyle="#1d0b16";cx.fillRect(0,0,W,H);
 const t=vtod(s);
 // floor
 for(let r=2;r<R;r++)for(let c=0;c<C;c++){cx.fillStyle=room.check?room.floor[(r+c)%2]:room.floor[r%2];cx.fillRect(OX+c*T,OY+r*T,T+1,T+1)}
 if(!room.check){cx.strokeStyle="rgba(0,0,0,.06)";for(let r=2;r<R;r++){cx.beginPath();cx.moveTo(OX,OY+r*T);cx.lineTo(OX+C*T,OY+r*T);cx.stroke()}}
 // back wall
 if(room.sky){const g=cx.createLinearGradient(0,OY,0,OY+2*T);g.addColorStop(0,t==="day"?"#8fc6e8":t==="eve"?"#e88a5a":"#1d1838");g.addColorStop(1,t==="day"?"#d7ecf3":t==="eve"?"#f6c48a":"#3b2a4a");cx.fillStyle=g;cx.fillRect(OX,OY,C*T,2*T);if(t!=="night"){cx.fillStyle="rgba(255,255,255,.7)";for(let i=0;i<2;i++){const cxp=OX+((performance.now()/(90+i*40)+i*200)%(C*T+120))-60;cx.beginPath();cx.ellipse(cxp,OY+T*(.4+i*.45),T*.7,T*.18,0,0,7);cx.fill()}}cx.fillStyle=t==="night"?"#120d22":"#6a5a7a";for(let i=0;i<9;i++){const h=T*(.6+((i*7)%5)*.2);cx.fillRect(OX+i*T,OY+2*T-h,T*.85,h)}if(t!=="day"){cx.fillStyle="#ffd86b";for(let i=0;i<20;i++)cx.fillRect(OX+((i*41)%(C*T)),OY+2*T-T*.2-((i*17)%(T*.6)),2,3)}}
 else{cx.fillStyle=room.wall;cx.fillRect(OX,OY,C*T,2*T)}
 cx.fillStyle=room.trim;cx.fillRect(OX,OY+2*T-6,C*T,6);
 const [dc,dr]=room.door;rr(OX+dc*T+4,OY+dr*T+4,T-8,T-8,6,"rgba(122,74,50,.55)");
 // things on the wall and flat on the floor first, then everything else back to front
 const flat=new Set(["rug","road","rangoli","void","line"]);const wall=new Set(["window","glassdoor","calendar","shelf","photos","board","lights","poster","shopwin","menuboard","shelves","housedoor"]);
 room.o.forEach(o=>{if(wall.has(o[4]))drawWallItem(o);else if(flat.has(o[4]))drawObj(o)});
 const list=[];room.o.forEach(o=>{if(!wall.has(o[4])&&!flat.has(o[4]))list.push({y:o[1]+o[3],f:()=>drawObj(o)})});
 const anchors=[];for(const id in NPC){const n=NPC[id];const el=world.querySelector(`.actor[data-id="${id}"]`);list.push({y:n.y,f:()=>{anchors.push([el,drawPerson(id,n.x,n.y,n.dir,n.walk,el&&el.classList.contains("talk"),false,n.ex||"neutral")])}})}
 if(roomKey==="street"){const now=performance.now()/1000;[["p1",.55,0],["p2",.42,4]].forEach(([id,v,o])=>{const span=C+2,u=((now*v+o)%(span*2));const fw=u<span;const x=fw?u-1:span*2-u-1;list.push({y:9.7,f:()=>drawPerson(id,x,9.7,fw?"right":"left",now*9,false)})})}
 list.push({y:P.y,f:()=>anchors.push([$("#me"),drawPerson("you",P.x,P.y,P.dir,P.walk,$("#me").classList.contains("talk"),true,P.ex||"neutral")])});
 list.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
 // highlight what you can use
 if(MV.near&&canMove()){const g=MV.near;let hx,hy;if(g.actor){const n=NPC[g.actor];hx=OX+n.x*T;hy=OY+n.y*T}else{const b=g.el;hx=parseFloat(b.style.left);hy=parseFloat(b.style.top)}cx.strokeStyle="rgba(244,178,35,.9)";cx.lineWidth=3;cx.beginPath();cx.ellipse(hx,hy,T*.55,T*.25,0,0,7);cx.stroke()}
 // time of day
 if(t!=="day"&&!room.sky){cx.fillStyle=t==="night"?"rgba(20,16,60,.38)":"rgba(255,140,60,.10)";cx.fillRect(OX,OY,C*T,R*T)}
 if(t==="night"){const g=cx.createRadialGradient(OX+P.x*T,OY+P.y*T,T*.5,OX+P.x*T,OY+P.y*T,T*4);g.addColorStop(0,"rgba(255,210,140,.16)");g.addColorStop(1,"rgba(255,210,140,0)");cx.fillStyle=g;cx.fillRect(OX,OY,C*T,R*T)}
 for(const [el,p] of anchors){if(!el)continue;el.style.left=(p.x-T/2)+"px";el.style.top=p.top+"px";el.style.width=T+"px";el.style.height=T+"px"}
 placeSpots()}
let paused=false;
function loop(now){if(paused)return;const dt=Math.min(.05,(now-(MV.last||now))/1000);MV.last=now;step(dt);updateNear();draw();requestAnimationFrame(loop)}
new ResizeObserver(resize).observe(stage);

/* ---- joystick ---- */
{const base=$("#joy"),knob=$("#knob");let id=null;const set=e=>{const r=base.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy),max=r.width*.38;if(m>max){dx=dx/m*max;dy=dy/m*max}knob.style.transform=`translate(${dx}px,${dy}px)`;MV.dir=m<10?null:[dx/max,dy/max]};
 base.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();SND.init();if(!canMove())return;id=e.pointerId;base.setPointerCapture(id);MV.path=null;set(e)});
 base.addEventListener("pointermove",e=>{if(e.pointerId===id)set(e)});
 const end=e=>{if(e.pointerId!==id)return;id=null;knob.style.transform="";MV.dir=null};base.addEventListener("pointerup",end);base.addEventListener("pointercancel",end);base.addEventListener("click",e=>e.stopPropagation())}

function setExpr(el,id,ex){if(el&&el.id==="me"){P.ex=ex;return}if(NPC[id])NPC[id].ex=ex}
function relaxAll(){P.ex="neutral";for(const k in NPC)NPC[k].ex="neutral"}
/* ================= speech ================= */
function bubbleAt(el,name,text,color,cls){const b=$("#bubble");b.className="bubble "+(cls||"");b.innerHTML=`${name?`<b style="color:${color||"#6b5a60"}">${esc(name)}</b>`:""}<span>${esc(text)}</span>`;b.hidden=false;
 const sr=stage.getBoundingClientRect();let x=sr.width/2,y=sr.height*0.3;if(el){const r=el.getBoundingClientRect();x=r.left-sr.left+r.width/2;y=r.top-sr.top+r.height*0.02}
 const w=Math.min(sr.width-24,380);b.style.maxWidth=w+"px";const bw=Math.min(b.offsetWidth||w,w);let left=Math.max(12,Math.min(sr.width-bw-12,x-bw/2));b.style.left=left+"px";b.style.top=Math.max(64,y-b.offsetHeight-10)+"px";b.style.setProperty("--tail",Math.max(16,Math.min(bw-16,x-left))+"px");b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}
function hideBubble(){$("#bubble").hidden=true}
function cine(t,cls){const c=$("#cine");c.className="cine "+(cls||"");c.innerHTML=t;c.hidden=false;c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop")}
function hideCine(){$("#cine").hidden=true}
function callw(sp,text,ex){const s=S();SND.sfx($("#callw").hidden?"ring":"bubble");const id=STAGE[sp];const rm=REM(s,sp);const w=$("#callw");w.hidden=false;w.innerHTML=`<div class="ch-h"><div class="cav">${id?A.charSVG(id,false,ex||"neutral"):IC.house}</div><div><small>${IC.call} ${rm==="msg"?"Message":"On a call"}</small><b>${esc(nameOf(sp))}</b></div></div><p class="pop">${esc(text)}</p>`}
function hideCall(){$("#callw").hidden=true}
function dur(t){return Math.max(1900,Math.min(6800,1300+String(t).length*42))}
function show(e){const s=S();s.cur=e;hideBubble();hideCine();
 if(e.k==="msg"){const sp=e.a;const isCall=REM(s,sp)||sp==="HOME"||sp==="GRANDFATHER"||(sp==="MINI"&&(s.vbg||s.bg)!=="home");
  const ex=emotionOf(e.b,e.x);relaxAll();if(isCall){callw(sp,e.b,ex);setSpeaker("")}else{hideCall();joinCast(sp);const el=world.querySelector(`.actor[data-id="${STAGE[sp]}"]`);setSpeaker(sp);setExpr(el,STAGE[sp],ex);const go=()=>{SND.sfx("bubble");bubbleAt(el,nameOf(sp),e.b,COL[sp])};if(el&&camTo(parseFloat(el.style.left)))setTimeout(go,480);else go()}
  return dur(e.b)}
 hideCall();
 if(e.k==="me"){setSpeaker("YOU");relaxAll();P.ex=emotionOf(e.a,e.x);const go=()=>{SND.sfx("bubble");bubbleAt($("#me"),"You",e.a,COL.YOU,"mine")};if(camTo(meX))setTimeout(go,480);else go();return dur(e.a)}
 if(e.k==="scene"){setSpeaker("");cine(esc(e.a));return dur(e.a)}
 if(e.k==="bank"){const me2=moneyEmotion(e.a);if(me2)P.ex=me2;SND.sfx("notif");setSpeaker("");cine(`${IC.bank}<span>${esc(e.a)}</span>`,"phone");return dur(e.a)+400}
 return 1200}

/* ================= flow ================= */
function applySet(e){const s=S();const newDay=e.d!==undefined&&e.d!==s.vd;if(e.bg!==undefined){if(e.bg!==s.vbg)s.vcast=[];s.vbg=e.bg}if(e.clear){s.vcast=[];respawn()}if(e.d!==undefined){s.vd=e.d;s.vm=e.m}s.vnode=e.node;renderBg();renderActors();renderHud();const vb=s.vbg||s.bg;SND.setMood(vb==="home"?"home":vb==="rooftop"?"party":s.ep===4?"tense":vtod(s)==="night"?"night":"day");return newDay}
function splash(day,sub){SND.sfx("flip");const el=$("#splash");el.innerHTML=`<div class="cal"><small>Day</small><b>${day}</b><span>${27-day>0?`${27-day} days to Diwali`:"Diwali"}</span></div>${sub?`<p>${esc(sub)}</p>`:""}`;el.hidden=false;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}
function enter(id,noPlay){
 const s=S(),n=N[id];if(!n){console.error("missing node",id);return}
 s.node=id;
 if(n.ep&&n.ep!==s.ep){s.ep=n.ep;s.chat=[];s.shown=0;G.push("ep",n.ep)}
 let set=null;
 if(BGMAP[id]){const nb=val(BGMAP[id],s);set={bg:nb,node:id};if(nb!==s.bg)s.bg=nb}
 if(n.at||n.head){set=set||{node:id};set.clear=true;if(n.at){set.d=n.at[0];set.m=n.at[1]*60+n.at[2]}}
 G.push("set",set||{node:id});
 if(n.at)G.advance(n.at[0],n.at[1],n.at[2]);
 if(n.head)G.push("hd",n.head);
 if(n.enter)n.enter(s);
 if(n.lines){for(const l of val(n.lines,s)){const [sp,tx]=l;if(sp==="-")G.push("scene",tx);else if(sp==="$")G.push("bank",tx);else if(sp==="*")G.push("sys",tx);else if(sp==="YOU")G.push("me",tx);else G.push("msg",sp,tx);if(l[2])s.chat[s.chat.length-1].x=l[2]}}
 if(SCR.node&&SCR.node!==id){const was=SCR.f,now=s.f,ch={};for(const k of new Set([...Object.keys(was),...Object.keys(now)]))if(JSON.stringify(was[k])!==JSON.stringify(now[k])&&!k.startsWith("p_")&&k!=="looked")ch[k]=now[k]===undefined?null:now[k];emit("screen_completed",{scene_id:SCR.node,payload:{screen:SCR.ui,changed:ch,balance:s.bal}});SCR.node=null}
 emit("scene_entered",{scene_id:id,payload:{episode:s.ep||null,room:s.bg||null,time:G.clock(s.d,s.m),balance:s.bal}});
 G.save();if(!noPlay)play();
}
const SCR={node:null,ui:null,f:{}};
function busy(){return !card.hidden||!sheet.hidden||!$("#nb").hidden}
function play(){
 clearTimeout(timer);$("#splash").hidden=true;const s=S();if(busy())return;if(run().pendingCheck){run().pendingCheck=false;if(morningCheck())return}mode="play";clearGate();
 while(s.shown<s.chat.length){const e=s.chat[s.shown++];
  if(e.k==="set"){const nd=applySet(e.a);if(nd&&e.a.clear){const hd=s.chat[s.shown]&&s.chat[s.shown].k==="hd"?s.chat[s.shown].a.split(" · ").slice(-1)[0]:"";splash(s.vd,hd);run().pendingCheck=true;G.save();timer=setTimeout(play,1500);return}continue}
  if(e.k==="hd"){setCap(e.a);continue}
  if(e.k==="sys"){toast(e.a);continue}
  if(e.k==="me"&&e.c)continue;
  if(e.k==="ep"){emit("episode_started",{payload:{episode:e.a}});G.save();hideBubble();hideCine();hideCall();if(e.a>1)epRecap(e.a);else{run().ep={ep:1,bal:s.bal,n:s.ledger.length};showEpisode(e.a)}return}
  const d=show(e);G.save();if(auto)timer=setTimeout(play,d);else mode="read";return}
 // nothing left to say: what does the player do now?
 const n=N[s.node];
 if(n.choices||n.ui){awaitPlayer(n);G.save();return}
 if(n.next){enter(val(n.next,s));return}
}
function advance(){if(mode==="play"||mode==="read"){run().taps++;clearTimeout(timer);play()}}
function skip(){if(mode!=="play"&&mode!=="read")return;clearTimeout(timer);const s=S();run().skips++;emit("dialogue_skipped",{payload:{lines_left:s.chat.length-s.shown}});for(let i=0;i<400;i++){
  if(s.shown<s.chat.length){const e=s.chat[s.shown];if(e.k==="ep"){play();return}s.shown++;if(e.k==="set")applySet(e.a);else if(e.k==="hd")setCap(e.a);else if(e.k==="sys")toast(e.a);else if(e.k==="msg")joinCast(e.a);continue}
  const n=N[s.node];if(n.choices||n.ui){hideBubble();hideCine();hideCall();awaitPlayer(n);G.save();return}
  if(n.next){enter(val(n.next,s),true);continue}return}}

/* ================= morning phone check and episode recap ================= */
function dueSoon(s){const out=todos(s).slice(0,4);const KN={rentPay:"Scheduled rent payment",rentDue:"Rent deadline",share:"Venue share deadline",inst:"Venue instalment ₹500",renew:"Mixroom renews ₹399",shift:"Crew shift pay arrives",rule:"Your spending-rule check",hoodie:"Hoodie delivery",prints:"Prints arrive"};
 s.q.filter(e=>e.d>=s.vd&&e.d<=s.vd+2&&KN[e.k]&&!(e.k==="rentDue"&&(s.rent.paid||!s.rent.owed))).slice(0,3).forEach(e=>out.push(`${KN[e.k]} · Day ${e.d}, ${G.clock(e.d,e.m)}`));return [...new Set(out)]}
function morningCheck(){const s=S(),r=run();if(!s.ep||r.checked===s.vd)return false;const due=dueSoon(s);if(!due.length)return false;r.checked=s.vd;$("#splash").hidden=true;const t0=performance.now();SND.sfx("notif");
 openSheet(`<div class="mc-h">${IC.bank}<b>Morning check · Day ${s.vd}</b></div><div class="bigamt">${inr(s.bal)}</div><p class="hint">in your account</p><h4 class="mc-t">Coming up</h4><ul class="todo">${due.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="btns"><button class="ghost" data-nb type="button">Open my notebook</button><button class="go" data-ok type="button">Got it</button></div>`,el=>{
  const done=nb=>{emit("morning_check",{payload:{day:s.vd,balance:s.bal,items_due:due.length,opened_notebook:nb,ms_open:Math.round(performance.now()-t0)}});closeSheet();if(nb)openNB();else play()};
  el.querySelector("[data-ok]").onclick=()=>done(false);el.querySelector("[data-nb]").onclick=()=>done(true)});return true}
function epRecap(next){const s=S(),r=run(),st=r.ep||{ep:1,bal:25000,n:0};const led=s.ledger.slice(st.n);const out=led.filter(x=>x.a<0).reduce((a,x)=>a-x.a,0),inn=led.filter(x=>x.a>0).reduce((a,x)=>a+x.a,0);
 const big=led.filter(x=>x.a<0).sort((a,b)=>a.a-b.a)[0];r.ep={ep:next,bal:s.bal,n:s.ledger.length};const t0=performance.now();
 const Q=[["fine","I'd do the same again"],["less","I'd spend less"],["check","I'd check things before paying"],["plan","I'd plan ahead more"]];
 showCard(`<div class="epc"><small>Episode ${next-1} recap</small><h2>${inr(st.bal)} → ${inr(s.bal)}</h2><div class="prev"><ul><li>Spent ${inr(out)}${big?` · biggest: ${esc(big.t)} ${inr(-big.a)}`:""}</li><li>Received ${inr(inn)}</li>${todos(s).length?`<li>Still to do: ${esc(todos(s)[0])}</li>`:""}</ul></div><div class="goal"><b>Looking back at this episode</b><span>Pick the one that fits best. There's no right answer.</span></div><div class="opts rc">${Q.map(([k,t])=>`<button class="op" data-r="${k}" type="button"><span>${esc(t)}</span></button>`).join("")}</div></div>`,c=>{
  c.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{SND.sfx("tap");emit("episode_reflection",{payload:{episode:next-1,answer:b.dataset.r,spent:out,received:inn,balance:s.bal,ms:Math.round(performance.now()-t0)}});showEpisode(next)});c.querySelector("[data-r]").focus()})}

/* ================= the player's turn ================= */
function clearGate(){$("#notif").hidden=true;const had=world.querySelector(".spot.gate");world.querySelectorAll(".spot.gate").forEach(e=>e.remove());panel.hidden=true;ctl.innerHTML="";stage.classList.remove("idle","turn");if(had)renderIdle()}
function awaitPlayer(n){const s=S();clearTimeout(timer);clearGate();hideBubble();setSpeaker("");relaxAll();mode="gate";CP.gateAt=performance.now();CP.walk0=run().walk;stage.classList.add("idle","turn");
 const g=GATEB[s.node],app=APP[s.node];
 if(!n.lines&&!n.at&&!n.head){showPanel(n);return}
 const mk=(label,o,actor)=>{const b=document.createElement("button");b.type="button";b.className="spot gate";b.dataset.label=label;if(actor)b.dataset.actor=actor;else{b.dataset.o=o;const idl=world.querySelector(`.spot.idle[data-o="${o}"]`);idl&&idl.remove()}
  b.innerHTML=`<i></i><span>${esc(label)}</span>`;b.onclick=e=>{e.stopPropagation();if(!canMove())return;SND.sfx("tap");goTo(actor?adjacent(NPC[actor]):standTile(room.o[o]),()=>showPanel(n))};world.appendChild(b);placeSpots();SND.sfx("note");
  let seen=0;try{seen=+localStorage.getItem("gw_hintB")||0;localStorage.setItem("gw_hintB",seen+1)}catch(e){}
  cine(seen<3?`${esc(label)}<small>Walk there: drag the joystick, use the arrow keys, or tap where to go</small>`:esc(label),"hint slim")};
 if(g){const o=room.o.findIndex(x=>x[5]&&x[5].id===g.id);if(o>=0){mk(g.label,o);return}}
 if(!app&&!n.ui){let who=null;for(let i=s.shown-1;i>=0&&!who;i--){const e=s.chat[i];if(e.k==="msg"){const id=onStage(e.a);if(id&&(s.vcast||[]).includes(id))who=id}if(e.k==="set"&&e.a.clear)break}
  if(!who&&(s.vcast||[]).length)who=s.vcast[s.vcast.length-1];
  if(who&&NPC[who]){mk(`Answer ${A.CH[who].n}`,null,who);return}
  showPanel(n);return}
 if(app||n.ui){const q=val(n.q,s);$("#notif").innerHTML=`<div class="nt-h">${IC.bank}<b>${esc(app||"Your phone")}</b><span>now</span></div><p>${esc(q||"Something needs your attention.")}</p><button class="go" type="button" id="ntOpen">Open</button>`;$("#notif").hidden=false;SND.sfx("notif");$("#ntOpen").onclick=e=>{e.stopPropagation();showPanel(n)};return}
 showPanel(n)}
function finishChoice(n,c){const s=S();chose(n,c);if(n.after)n.after(s);const label=val(c.t,s);
 const speak=!APP[s.node]&&!n.ui&&!(c.cost&&val(c.cost,s)>0);if(c.t&&label!=="Continue")G.push("me",label,null,speak?0:1);
 if(c.do)c.do(s);if(c.say){for(const [sp,tx] of c.say){if(sp==="-")G.push("scene",tx);else if(sp==="$")G.push("bank",tx);else G.push("msg",sp,tx)}}
 if(s.f.plan&&s.f.plan.mode==="track"&&c.cost&&val(c.cost,s)>0)G.push("sys",`Spent ${inr(val(c.cost,s))} · balance ${inr(s.bal)}`);
 clearGate();
 if(c.stay){G.save();showPanel(n);renderHud();return}
 enter(val(c.go,s));}
function choose(n,c){const s=S();const cost=c.cost?val(c.cost,s):0;
 if(cost>0){confirmPay(cost,val(c.why,s)||val(c.t,s),()=>{if(!G.pay(cost,val(c.why,s)||val(c.t,s),c.cat,c.fee)){declined(cost,c);return}finishChoice(n,c)})}
 else finishChoice(n,c)}
function declined(cost,c){const s=S();G.push("bank",`Payment declined. You need ${inr(cost)} and have ${inr(s.bal)}.${c&&c.decline?" Pick something you can afford.":""}`);G.save();clearGate();play()}
function render(){renderBg();renderActors();renderHud();const s=S(),n=N[s.node];if(s.shown>=s.chat.length&&(n.choices||n.ui))showPanel(n)}
function hidePanel(){panel.hidden=true;ctl.innerHTML=""}
function panelsHTML(n){const s=S();if(!n.panels)return"";return `<div class="pan">${n.panels.map((p,i)=>`<button class="pn${s.f["p_"+p.id]?" seen":""}" data-p="${i}" type="button">${IC.eye}${esc(p.t)}</button>`).join("")}</div>`}
function showPanel(n){const s=S();const app=APP[s.node];$("#notif").hidden=true;world.querySelectorAll(".spot.gate").forEach(e=>e.remove());hideCine();mode="choose";stage.classList.remove("idle");stage.classList.add("turn");SND.sfx("open");
 panel.hidden=false;panel.className=app||n.ui?"panel phone":"panel think";
 $("#appbar").innerHTML=app||n.ui?`<span>${esc(app||"Your phone")}</span><span>${inr(s.bal)}</span>`:"";
 presentChoices(n);if(n.ui&&SCR.node!==s.node){SCR.node=s.node;SCR.ui=n.ui;SCR.f=JSON.parse(JSON.stringify(s.f))}
 if(n.ui==="plan")return planner(n);
 if(n.ui)return UI[n.ui](n);
 const vis=n.choices.filter(c=>!c.if||c.if(s));const q=val(n.q,s);
 ctl.innerHTML=panelsHTML(n)+(q?`<p class="q">${esc(q)}</p>`:"")+`<div class="opts">${vis.map((c,i)=>{const cost=c.cost?val(c.cost,s):(c.cost0||0);return `<button class="op" data-c="${i}" type="button"><span>${esc(val(c.t,s))}${c.sub?`<small>${esc(c.sub)}</small>`:""}</span>${cost?`<span class="pr">${inr(cost)}</span>`:""}</button>`}).join("")}</div>`;
 ctl.querySelectorAll("[data-p]").forEach(b=>b.onclick=e=>{e.stopPropagation();openPanel(n.panels[+b.dataset.p])});
 ctl.querySelectorAll("[data-c]").forEach(b=>b.onclick=e=>{e.stopPropagation();SND.sfx("tap");choose(n,vis[+b.dataset.c])});
 const f=ctl.querySelector("button");f&&f.focus({preventScroll:true})}

/* ================= envelope planner (mini-game for the month plan) ================= */
function planner(n){const s=S();const sug=s.f.plan.mode==="suggested";const B=[["rent","Rent",sug?7500:0,"#b3261e"],["food","Food",sug?6000:0,"#d98a00"],["travel","Ticket home",sug?3000:0,"#3f5f93"],["fun","Going out",sug?3500:0,"#c0466b"],["save","Savings",sug?5000:0,"#5c7a2e"]];const v=Object.fromEntries(B.map(b=>[b[0],b[2]]));
 const draw=()=>{const used=B.reduce((a,b)=>a+v[b[0]],0),left=25000-used;
  ctl.innerHTML=`<p class="q">${sug?"A suggested split. Move money between envelopes.":"Split your ₹25,000 into envelopes."}</p><div class="pool"><span>Not yet planned</span><b class="${left<0?"neg":""}">${inr(left)}</b></div><div class="env">${B.map(b=>`<div class="en" style="--c:${b[3]}"><div class="fill" style="height:${Math.min(100,v[b[0]]/12000*100)}%"></div><b>${b[1]}</b><span>${inr(v[b[0]])}</span><div class="pm"><button type="button" data-k="${b[0]}" data-d="-500" aria-label="Take ₹500 out of ${b[1]}">−</button><button type="button" data-k="${b[0]}" data-d="500" aria-label="Put ₹500 into ${b[1]}">+</button></div></div>`).join("")}</div><p class="hint">Each tap moves ₹500. Rent is ₹7,500, due Day 4.</p><button class="go" id="psave" type="button" ${left<0?"disabled":""}>${left<0?"Over budget":"Seal the envelopes"}</button>`;
  ctl.querySelectorAll("[data-k]").forEach(b=>b.onclick=e=>{e.stopPropagation();SND.sfx("tap");const k=b.dataset.k,d=+b.dataset.d;v[k]=Math.max(0,v[k]+d);draw()});
  $("#psave").onclick=e=>{e.stopPropagation();if(left<0)return;s.f.plan.alloc={...v};emit("plan_saved",{payload:{mode:s.f.plan.mode,alloc:{...v},unplanned:left}});G.push("me","Sealed the envelopes.",null,1);G.push("sys",`Notebook: plan saved · rent ${inr(v.rent)}, food ${inr(v.food)}, ticket ${inr(v.travel)}, going out ${inr(v.fun)}, savings ${inr(v.save)}`);G.tag("PL.allocation",s.f.plan.mode==="own"?"made your own spending plan":"used the suggested plan");if(v.rent<7500)G.push("scene","Your rent envelope is short of ₹7,500. Something to watch.");clearGate();enter("e1buf")}};
 draw()}
