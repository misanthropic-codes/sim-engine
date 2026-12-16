/* ================= chibi cast: the top-down character design, drawn standing in the side-scroll rooms =================
   Each person is a small canvas redrawn every frame: facing you while standing, in profile while walking,
   bobbing when they talk, with the expression of the moment. */
let cx=null,T=40,OX=0,OY=0;
const rr=(x,y,w,h,rad,fill)=>{cx.beginPath();cx.roundRect(x,y,w,h,rad);cx.fillStyle=fill;cx.fill()};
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


const CHIBI_CACHE={};
function chibiURL(id,ex,full){const k=id+"|"+ex+"|"+(full?1:0);if(CHIBI_CACHE[k])return CHIBI_CACHE[k];const W=240,H=full?400:300;const c=document.createElement("canvas");c.width=W;c.height=H;
 const keep=[cx,T,OX,OY];cx=c.getContext("2d");T=full?H/2.05:H/1.35;OX=0;OY=0;const small=(A.CH[id]||{}).small;if(small)T=T*1.25;
 drawPerson(id,(W/2)/T,(full?H*.97:H*1.18)/T,"down",0,false,false,ex||"happy");const u=c.toDataURL();[cx,T,OX,OY]=keep;return CHIBI_CACHE[k]=u}
{const orig=A.charSVG;A.charSVG=(id,full,ex)=>`<img class="chibi-img${full?" full":""}" src="${chibiURL(id,ex||"happy",full)}" alt="${(A.CH[id]||{}).n||""}">`}
function drawActorCanvas(el,now){const cv=el.querySelector("canvas");if(!cv)return;const r=el.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(r.width*dpr)||cv.height!==Math.round(r.height*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
 cx=cv.getContext("2d");cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,r.width,r.height);
 const id=el.id==="me"?meId():el.dataset.id;const walking=el.classList.contains("walk");const dir=walking?(el.classList.contains("flip")?"left":"right"):"down";
 const small=(A.CH[id]||{}).small;T=r.height/(small?1.45:1.95);OX=0;OY=0;
 drawPerson(id,(r.width/2)/T,(r.height*.965)/T,dir,walking?now/1000*9:0,el.classList.contains("talk"),false,el.dataset.ex||"neutral")}
function drawActors(now){world.querySelectorAll(".actor").forEach(el=>drawActorCanvas(el,now))}
