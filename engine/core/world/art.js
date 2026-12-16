{
/* ---------- characters: flat illustration, base + shadow plane + light edge ---------- */
/* expressions: the face is drawn for one feeling at a time (CUR_EX), set by charSVG(id, full, ex) */
let CUR_EX="happy";
const FACE=(skin,shade,o={})=>{const ex=CUR_EX,b=o.brow||110,bc=o.browc||'#3a2320';
 const eyes=ex==="surprised"?`<ellipse cx="102" cy="123" rx="5.4" ry="7.4" fill="#2a1820"/><ellipse cx="138" cy="123" rx="5.4" ry="7.4" fill="#2a1820"/><circle cx="103.8" cy="120" r="1.8" fill="#fff"/><circle cx="139.8" cy="120" r="1.8" fill="#fff"/>`
  :`<ellipse cx="102" cy="124" rx="4.6" ry="5.8" fill="#2a1820"/><ellipse cx="138" cy="124" rx="4.6" ry="5.8" fill="#2a1820"/><circle cx="103.6" cy="122" r="1.5" fill="#fff"/><circle cx="139.6" cy="122" r="1.5" fill="#fff"/>`+(ex==="annoyed"?`<path d="M96 120h12M132 120h12" stroke="${skin}" stroke-width="4"/>`:"");
 const brows={worried:`M92 ${b+5} L111 ${b-6}M129 ${b-6} L148 ${b+5}`,surprised:`M93 ${b-5} q9 -6 18 0M129 ${b-5} q9 -6 18 0`,annoyed:`M92 ${b-6} L111 ${b+5}M129 ${b+5} L148 ${b-6}`}[ex]||`M93 ${b} q9 -5 18 0M129 ${b} q9 -5 18 0`;
 const mouth=ex==="surprised"?`<ellipse cx="120" cy="154" rx="5.5" ry="7" fill="#7a2f35"/>`
  :`<path d="M${{happy:o.m||'107 150 Q120 160 133 150',neutral:'109 152 Q120 155 131 152',worried:'107 158 Q120 147 133 158',annoyed:'110 154 L130 151'}[ex]||'109 152 Q120 155 131 152'}" stroke="#7a2f35" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 return `
 <ellipse cx="74" cy="126" rx="9" ry="13" fill="${shade}"/><ellipse cx="166" cy="126" rx="9" ry="13" fill="${shade}"/>
 <ellipse cx="120" cy="120" rx="47" ry="56" fill="${skin}"/>
 <path d="M120 64 C150 66 168 92 167 122 C166 156 146 176 120 176 C136 160 146 140 146 118 C146 92 136 74 120 64Z" fill="${shade}" opacity=".35"/>
 ${eyes}
 <path d="${brows}" stroke="${bc}" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M119 128 q-3 10 3 12" stroke="${shade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
 ${mouth}
 <ellipse cx="94" cy="142" rx="8" ry="4" fill="#e0707a" opacity="${ex==="happy"?.3:ex==="annoyed"?.35:.15}"/><ellipse cx="146" cy="142" rx="8" ry="4" fill="#e0707a" opacity="${ex==="happy"?.3:ex==="annoyed"?.35:.15}"/>`};
const NECK=(skin,shade)=>`<path d="M102 160 h36 v40 h-36z" fill="${skin}"/><path d="M102 168 h36 v10 q-18 8 -36 0z" fill="${shade}" opacity=".45"/>`;
const BODY=(c,s,hi)=>`<path d="M24 420 C26 280 58 206 120 198 C182 206 214 280 216 420Z" fill="${c}"/>
 <path d="M120 198 C182 206 214 280 216 420 L150 420 C160 330 150 250 120 198Z" fill="${s}" opacity=".55"/>
 <path d="M30 400 C34 290 62 216 112 202" stroke="${hi}" stroke-width="3" fill="none" opacity=".35"/>`;

const CH={
 zoya:{n:"Zoya",skin:"#c68a5e",shade:"#9c6640",svg(){const k=this.skin,s=this.shade;return `
  <path d="M64 128 C56 58 98 44 124 46 C168 48 186 84 178 136 L180 186 C166 184 160 168 158 150 L84 150 C82 170 74 184 60 186Z" fill="#1d1216"/>
  ${NECK(k,s)}${BODY("#e6a52b","#b97d12","#ffe7a8")}
  <path d="M96 200 L120 236 L144 200 L132 198 L120 214 L108 198Z" fill="#fff2d6"/>
  ${FACE(k,s,{m:"106 148 Q120 162 134 148"})}
  <path d="M70 116 C72 70 104 56 128 58 C154 60 170 78 172 104 C150 100 126 86 112 70 C104 90 88 104 70 116Z" fill="#2a1a20"/>
  <circle cx="72" cy="146" r="7" fill="none" stroke="#f4b223" stroke-width="2.5"/><circle cx="168" cy="146" r="7" fill="none" stroke="#f4b223" stroke-width="2.5"/>`}},
 ari:{n:"Ari",skin:"#a8714b",shade:"#7f5234",svg(){const k=this.skin,s=this.shade;let curls="";for(let i=0;i<15;i++){const a=Math.PI*(0.95+i*0.075),x=120+Math.cos(a)*48,y=112+Math.sin(a)*54;curls+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${15+(i%3)*2}" fill="#1a1013"/>`}return `
  <path d="M54 230 C70 196 170 196 186 230 L186 250 L54 250Z" fill="#7d2a3c"/>
  ${NECK(k,s)}${BODY("#a3364f","#6e1f33","#f0a3b3")}
  <path d="M110 206 v40M130 206 v40" stroke="#f3dccb" stroke-width="3" stroke-linecap="round"/><circle cx="110" cy="248" r="3.5" fill="#f3dccb"/><circle cx="130" cy="248" r="3.5" fill="#f3dccb"/>
  ${FACE(k,s,{m:"108 151 Q120 157 132 151"})}
  ${curls}<circle cx="96" cy="72" r="18" fill="#1a1013"/><circle cx="122" cy="64" r="20" fill="#1a1013"/><circle cx="148" cy="74" r="18" fill="#1a1013"/>
  <rect x="88" y="113" width="26" height="21" rx="7" fill="#fff" fill-opacity=".12" stroke="#2a1820" stroke-width="3"/><rect x="126" y="113" width="26" height="21" rx="7" fill="#fff" fill-opacity=".12" stroke="#2a1820" stroke-width="3"/><path d="M114 122 h12" stroke="#2a1820" stroke-width="3"/>`}},
 rehan:{n:"Rehan",skin:"#d9a377",shade:"#ad7a52",svg(){const k=this.skin,s=this.shade;return `
  ${NECK(k,s)}${BODY("#3f5f93","#2a4372","#a9c2ec")}
  <path d="M100 200 L120 262 L140 200Z" fill="#f6efe4"/><path d="M96 200 L84 300 L112 252Z M144 200 L156 300 L128 252Z" fill="#35517f"/>
  <circle cx="92" cy="300" r="3" fill="#e1c27a"/><circle cx="148" cy="300" r="3" fill="#e1c27a"/>
  ${FACE(k,s,{m:"104 147 Q122 164 136 146",brow:108})}
  <path d="M72 112 L70 78 L84 86 L88 58 L102 74 L112 46 L124 68 L136 44 L144 70 L160 54 L160 80 L174 74 L170 112 C156 92 140 84 120 84 C100 84 84 94 72 112Z" fill="#3a2418"/>
  <path d="M80 150 Q120 196 160 150" stroke="${s}" stroke-width="7" fill="none" opacity=".35" stroke-dasharray="1 5" stroke-linecap="round"/>`}},
 mira:{n:"Mira",skin:"#8d5a3b",shade:"#6a4029",svg(){const k=this.skin,s=this.shade;return `
  <circle cx="120" cy="54" r="26" fill="#140c0f"/>
  <path d="M68 124 C64 70 96 56 120 56 C150 56 176 72 172 126 L168 150 L72 150Z" fill="#140c0f"/>
  ${NECK(k,s)}${BODY("#eadcc0","#c9b48e","#ffffff")}
  <path d="M24 420 C26 300 52 214 100 202 L108 420Z M216 420 C214 300 188 214 140 202 L132 420Z" fill="#6b7a3a"/><path d="M216 420 C214 300 188 214 140 202 L160 420Z" fill="#4f5a2a" opacity=".6"/>
  ${FACE(k,s,{m:"109 150 Q120 156 131 150"})}
  <path d="M72 112 C76 78 98 66 120 66 C142 66 164 78 168 112 C150 92 132 86 120 86 C108 86 90 92 72 112Z" fill="#1d1216"/>
  <circle cx="120" cy="104" r="3" fill="#b3261e"/>`}},

 you:{n:"You",skin:"#b47a52",shade:"#8a5a3a",svg(){const k=this.skin,s=this.shade;return `
  ${NECK(k,s)}${BODY("#6b4a7a","#4a3058","#c9a9dd")}
  <path d="M98 202 Q120 222 142 202 L136 198 Q120 210 104 198Z" fill="#f3e6d6"/><rect x="110" y="250" width="20" height="30" rx="4" fill="#f4b223"/>
  ${FACE(k,s,{m:"108 149 Q120 158 132 149"})}
  <path d="M72 116 C70 74 96 58 122 58 C150 58 172 76 170 116 C160 96 146 88 136 84 C128 96 108 98 92 92 C84 100 78 106 72 116Z" fill="#241418"/>`}},
 youF:{n:"You",skin:"#b47a52",shade:"#8a5a3a",svg(){const k=this.skin,s=this.shade;return `
  <path d="M64 130 C58 66 96 50 122 50 C152 50 182 70 176 130 L178 156 L62 156Z" fill="#241418"/>
  ${NECK(k,s)}${BODY("#6b4a7a","#4a3058","#c9a9dd")}
  <path d="M98 202 Q120 222 142 202 L136 198 Q120 210 104 198Z" fill="#f3e6d6"/><rect x="110" y="250" width="20" height="30" rx="4" fill="#f4b223"/>
  <g fill="#241418"><ellipse cx="160" cy="206" rx="13" ry="17"/><ellipse cx="164" cy="236" rx="12" ry="16"/><ellipse cx="167" cy="264" rx="11" ry="15"/><ellipse cx="169" cy="290" rx="9" ry="12"/></g><circle cx="170" cy="306" r="6" fill="#f4b223"/>
  ${FACE(k,s,{m:"108 149 Q120 158 132 149"})}
  <path d="M70 122 C68 74 98 58 124 58 C152 58 172 76 170 120 C156 96 136 86 112 86 C98 94 84 106 70 122Z" fill="#241418"/>
  <circle cx="74" cy="148" r="4.5" fill="#f4b223"/><circle cx="166" cy="148" r="4.5" fill="#f4b223"/>`}},
 mini:{n:"Mini",skin:"#c48a60",shade:"#9a6541",small:true,svg(){const k=this.skin,s=this.shade;return `
  <circle cx="64" cy="110" r="22" fill="#1d1216"/><circle cx="176" cy="110" r="22" fill="#1d1216"/>
  <circle cx="70" cy="92" r="6" fill="#f4b223"/><circle cx="170" cy="92" r="6" fill="#f4b223"/>
  ${NECK(k,s)}${BODY("#e0548a","#b23466","#ffc2d8")}
  <path d="M92 204 Q120 230 148 204 L140 198 Q120 214 100 198Z" fill="#fff"/>
  ${FACE(k,s,{m:"104 146 Q120 166 136 146"})}
  <path d="M70 118 C70 70 98 58 120 58 C146 58 172 72 170 118 C160 102 150 96 146 92 C140 104 128 100 120 94 C112 102 100 104 94 92 C86 100 78 106 70 118Z" fill="#1d1216"/>`}}
};
const PANTS={zoya:"#3a2a40",ari:"#2f3550",rehan:"#2a2420",mira:"#5a3a2a",mini:"#c48a60",you:"#2a2430",youF:"#3a2a40"};
const legs=id=>{const p=PANTS[id]||"#2a2430",bare=id==="mini";return `<g class="legs"><rect class="lg l" x="84" y="396" width="32" height="${bare?170:196}" rx="12" fill="${p}"/><rect class="lg r" x="124" y="396" width="32" height="${bare?170:196}" rx="12" fill="${p}"/>${bare?`<rect x="84" y="540" width="32" height="26" fill="#fff"/><rect x="124" y="540" width="32" height="26" fill="#fff"/>`:""}<ellipse cx="96" cy="${bare?572:596}" rx="24" ry="11" fill="#1d1216"/><ellipse cx="144" cy="${bare?572:596}" rx="24" ry="11" fill="#1d1216"/></g>`};
const charSVG=(id,full,ex)=>{const c=CH[id];CUR_EX=ex||"neutral";return full?`<svg viewBox="0 0 240 612" role="img" aria-label="${c.n}">${legs(id)}${c.svg()}</svg>`:`<svg viewBox="0 0 240 420" role="img" aria-label="${c.n}">${c.svg()}</svg>`};

/* ---------- backgrounds 1600x900, drawn per time of day ---------- */
let uid=0;
const SKY={day:["#a9d8ee","#fdf0d5"],eve:["#e98b5a","#6d3460"],night:["#120d2e","#3a1f4d"]};
const sky=(t,x,y,w,h)=>{const id="sk"+(uid++),[a,b]=SKY[t];let st="";if(t==="night")for(let i=0;i<24;i++)st+=`<circle cx="${x+((i*97)%w)}" cy="${y+((i*53)%(h*0.6))}" r="${i%3?1.4:2.2}" fill="#fff" opacity=".8"/>`;return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t==="day"?a:b}"/><stop offset="1" stop-color="${t==="day"?b:a}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>${st}`};
const skyline=(t,x,y,w,h,n)=>{let s="";for(let i=0;i<n;i++){const bw=w/n,bh=h*(0.45+((i*37)%50)/100),bx=x+i*bw;s+=`<rect x="${bx}" y="${y+h-bh}" width="${bw-4}" height="${bh}" fill="${t==="night"?"#241634":t==="eve"?"#5a2a4a":"#8fa9b8"}"/>`;if(t!=="day")for(let j=0;j<6;j++)s+=`<rect x="${bx+8+(j%2)*(bw/2-6)}" y="${y+h-bh+12+Math.floor(j/2)*22}" width="8" height="10" fill="#ffd56a" opacity="${(i+j)%3?0.85:0.15}"/>`}return s};
const lights=(x1,x2,y,sag,n,deadEvery)=>{let p=`M${x1} ${y}`,b="";const step=(x2-x1)/n;for(let i=1;i<=n;i++)p+=` Q${x1+step*(i-0.5)} ${y+sag} ${x1+step*i} ${y}`;for(let i=0;i<n*2;i++){const t=(i+0.5)/(n*2),x=x1+(x2-x1)*t,ph=(t*n)%1,yy=y+sag*0.75*Math.sin(Math.PI*ph)+8;const dead=deadEvery&&i%deadEvery===deadEvery-1;const c=["#f4b223","#e8622c","#ffd56a"][i%3];b+=`${dead?"":`<circle cx="${x}" cy="${yy}" r="22" fill="${c}" opacity=".16"/>`}<ellipse cx="${x}" cy="${yy}" rx="6" ry="9" fill="${dead?"#5a3a46":c}"/>`}return `<path d="${p}" stroke="#3a2a30" stroke-width="3" fill="none"/>${b}`};
const WALL={day:"#f2dcc0",eve:"#e6b38c",night:"#3d2b48"},FLOOR={day:"#c79a6e",eve:"#a8724f",night:"#2a1d33"};
const BG={
 bedroom(t){return `<rect width="1600" height="900" fill="${WALL[t]}"/><rect y="760" width="1600" height="140" fill="${FLOOR[t]}"/>
  <rect x="1000" y="150" width="380" height="340" rx="8" fill="#5a3a2a"/>${sky(t,1016,166,348,308)}${skyline(t,1016,330,348,144,6)}
  <path d="M1000 150 h380 M1190 160 v320 M1016 320 h348" stroke="#5a3a2a" stroke-width="12"/>
  <path d="M960 130 q30 200 0 380 h60 q-20-190 0-380z M1420 130 q-30 200 0 380 h-60 q20-190 0-380z" fill="#b3261e" opacity=".85"/>
  <rect x="600" y="0" width="8" height="90" fill="#3a2a30"/><ellipse cx="604" cy="96" rx="26" ry="10" fill="#3a2a30"/><path d="M604 96 l-170 18 l0 10 l170 -14z M604 96 l170 18 l0 10 l-170 -14z" fill="#4a3a40"/>
  ${lights(140,900,40,60,5,4)}
  <rect x="300" y="250" width="160" height="210" fill="#f4b223" opacity=".9"/><rect x="316" y="266" width="128" height="150" fill="#e8622c"/><circle cx="380" cy="330" r="34" fill="#fff3e2"/>
  <rect x="0" y="600" width="640" height="240" rx="18" fill="#7d2a3c"/><rect x="0" y="600" width="640" height="60" rx="18" fill="#9c3a52"/><rect x="40" y="560" width="200" height="70" rx="30" fill="#fff3e2"/><path d="M0 700 h640" stroke="#6e1f33" stroke-width="6"/>
  <rect x="1180" y="580" width="380" height="24" fill="#6b4a32"/><rect x="1200" y="604" width="16" height="170" fill="#5a3a2a"/><rect x="1530" y="604" width="16" height="170" fill="#5a3a2a"/>
  <path d="M1290 580 l20 -80 h110 l20 80z" fill="#3a3a44"/><rect x="1300" y="508" width="110" height="64" fill="${t==="night"?"#9fd0ff":"#cfe4ef"}" opacity=".85"/><path d="M1480 580 v-70 l-30 -40" stroke="#2a1820" stroke-width="6" fill="none"/><path d="M1430 470 l40 -10 l-6 40z" fill="#f4b223"/>`},
 kitchen(t){let tiles="";for(let y=380;y<600;y+=40)for(let x=0;x<1600;x+=60)tiles+=`<rect x="${x+((y/40)%2)*30}" y="${y}" width="56" height="36" fill="${t==="night"?"#4a3a55":"#f7ead8"}" stroke="${t==="night"?"#3a2a45":"#e3cdb0"}"/>`;return `<rect width="1600" height="900" fill="${WALL[t]}"/>${tiles}
  <rect x="120" y="90" width="360" height="250" rx="8" fill="#5a3a2a"/>${sky(t,134,104,332,222)}<path d="M300 100 v236 M134 214 h332" stroke="#5a3a2a" stroke-width="10"/>
  <rect x="620" y="140" width="420" height="16" fill="#8a5a3c"/>${[0,1,2,3,4].map(i=>`<rect x="${640+i*78}" y="${84+(i%2)*10}" width="50" height="${56-(i%2)*10}" rx="6" fill="${["#e8622c","#f4b223","#5c7a2e","#c0466b","#6a4fb3"][i]}"/>`).join("")}
  <rect y="600" width="1600" height="300" fill="#7a4e34"/><rect y="590" width="1600" height="26" fill="#9c6a48"/>
  <rect x="560" y="560" width="220" height="40" rx="6" fill="#2a2a30"/><ellipse cx="670" cy="556" rx="80" ry="14" fill="#3a3a44"/><path d="M750 556 h120" stroke="#3a3a44" stroke-width="12" stroke-linecap="round"/>
  ${[0,1,2,3].map(i=>`<circle cx="${650+i*18}" cy="${500-i*46}" r="${22+i*8}" fill="#9a9aa6" opacity="${0.45-i*0.08}"/>`).join("")}
  <rect x="1300" y="200" width="240" height="560" rx="16" fill="#e9e4dc"/><path d="M1300 440 h240" stroke="#c9c2b6" stroke-width="6"/><rect x="1500" y="260" width="10" height="120" rx="5" fill="#a9a29a"/><rect x="1340" y="270" width="110" height="80" fill="#ffe7a8" transform="rotate(-4 1395 310)"/><text x="1395" y="318" text-anchor="middle" font-family="Hind,sans-serif" font-weight="700" font-size="20" fill="#b3261e" transform="rotate(-4 1395 310)">DO NOT TOUCH</text>`},
 living(t){return `<rect width="1600" height="900" fill="${WALL[t]}"/><rect y="740" width="1600" height="160" fill="${FLOOR[t]}"/>
  ${lights(80,1520,60,70,7,5)}
  ${[[520,180,150,110],[690,170,110,140],[820,190,160,100],[600,320,120,90],[740,330,180,120],[940,300,110,130]].map(([x,y,w,h],i)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff8ec" transform="rotate(${(i%3-1)*3} ${x+w/2} ${y+h/2})"/><rect x="${x+8}" y="${y+8}" width="${w-16}" height="${h-28}" fill="${["#e8622c","#6a4fb3","#5c7a2e","#c0466b","#d98a00","#3f5f93"][i]}" opacity=".75" transform="rotate(${(i%3-1)*3} ${x+w/2} ${y+h/2})"/>`).join("")}
  <rect x="80" y="420" width="300" height="190" rx="10" fill="#1d1a22"/><rect x="94" y="434" width="272" height="160" fill="${t==="night"?"#3b4f8a":"#5b6f9a"}"/><rect x="140" y="610" width="200" height="130" fill="#6b4a32"/>
  <path d="M560 600 q0 -80 80 -80 h500 q80 0 80 80 v160 h-660z" fill="#c0466b"/><rect x="520" y="640" width="740" height="120" rx="30" fill="#a3364f"/><rect x="610" y="600" width="250" height="70" rx="20" fill="#d4607c"/><rect x="900" y="600" width="250" height="70" rx="20" fill="#d4607c"/>
  <path d="M1400 760 v-160" stroke="#5c7a2e" stroke-width="10"/><ellipse cx="1400" cy="560" rx="70" ry="90" fill="#5c7a2e"/><ellipse cx="1430" cy="600" rx="40" ry="60" fill="#6f9338"/><rect x="1350" y="740" width="100" height="70" rx="10" fill="#b3612c"/>`},
 rooftop(t){t=t==="day"?"eve":t;return `${sky(t,0,0,1600,900)}<circle cx="1320" cy="150" r="56" fill="#fff3d0" opacity=".9"/>${skyline(t,0,360,1600,280,14)}
  <rect y="620" width="1600" height="280" fill="#4a2a3c"/><rect y="610" width="1600" height="26" fill="#6b3b52"/>
  ${lights(0,1600,120,110,6,4)}${lights(0,1600,260,80,8,6)}
  ${[260,760,1260].map(x=>`<ellipse cx="${x}" cy="780" rx="120" ry="26" fill="#2a1a22"/><rect x="${x-110}" y="720" width="220" height="16" rx="8" fill="#f3dccb"/><rect x="${x-8}" y="736" width="16" height="50" fill="#2a1a22"/><circle cx="${x-40}" cy="712" r="10" fill="#f4b223"/><circle cx="${x+30}" cy="710" r="8" fill="#e8622c" opacity=".8"/>`).join("")}`},
 balcony(t){let rail="";for(let x=0;x<1600;x+=44)rail+=`<rect x="${x}" y="600" width="12" height="300" fill="#2a1a22"/>`;return `${sky(t,0,0,1600,900)}${skyline(t,0,300,1600,420,18)}
  <rect y="720" width="1600" height="180" fill="${t==="night"?"#1d1220":"#6b4a3a"}"/>${rail}<rect y="586" width="1600" height="22" rx="6" fill="#3a2430"/>
  <path d="M120 120 L1500 160" stroke="#3a2430" stroke-width="3"/>${[300,520,900].map((x,i)=>`<rect x="${x}" y="${128+i*6}" width="${90+i*20}" height="120" fill="${["#e0548a","#f4b223","#5c7a2e"][i]}" opacity=".85"/>`).join("")}
  <rect x="1320" y="520" width="120" height="90" rx="12" fill="#b3612c"/><ellipse cx="1380" cy="490" rx="90" ry="60" fill="#5c7a2e"/>`},
 street(t){return `${sky(t,0,0,1600,900)}
  <rect x="0" y="120" width="420" height="600" fill="${t==="night"?"#2a1a30":"#c98e6a"}"/>${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${40+c*130}" y="${180+r*150}" width="80" height="100" fill="${t==="day"?"#8fa9b8":"#ffd56a"}" opacity="${t==="day"?1:(r+c)%2?0.85:0.25}"/>`).join("")).join("")}
  <rect x="1180" y="60" width="420" height="660" fill="${t==="night"?"#301c38":"#b9876a"}"/>${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${1230+c*190}" y="${110+r*150}" width="120" height="100" fill="${t==="day"?"#8fa9b8":"#ffd56a"}" opacity="${t==="day"?1:(r+c)%2?0.25:0.85}"/>`).join("")).join("")}
  <rect y="720" width="1600" height="180" fill="${t==="night"?"#2a2530":"#6a6470"}"/><path d="M0 810 h1600" stroke="#f3dccb" stroke-width="6" stroke-dasharray="60 50" opacity=".6"/>
  <rect x="980" y="200" width="12" height="520" fill="#2a1a22"/><path d="M986 210 h80" stroke="#2a1a22" stroke-width="10"/><ellipse cx="1066" cy="224" rx="26" ry="12" fill="#ffd56a"/>${t!=="day"?`<path d="M1066 230 L960 720 L1180 720Z" fill="#ffd56a" opacity=".12"/>`:""}
  <rect x="560" y="520" width="340" height="200" rx="12" fill="#8a3a2a"/><rect x="574" y="400" width="10" height="120" fill="#5a2a1a"/><rect x="876" y="400" width="10" height="120" fill="#5a2a1a"/><rect x="540" y="330" width="380" height="80" rx="10" fill="#e8622c"/><text x="730" y="388" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="54" fill="#fff3e2">CHAI</text>
  <ellipse cx="660" cy="518" rx="40" ry="16" fill="#9a9aa6"/><rect x="630" y="470" width="60" height="48" rx="10" fill="#b8b8c4"/>${[0,1,2].map(i=>`<circle cx="${640-i*10}" cy="${450-i*30}" r="${12+i*6}" fill="#fff" opacity="${0.3-i*0.08}"/>`).join("")}
  <circle cx="210" cy="790" r="36" fill="#1d1a22"/><circle cx="380" cy="790" r="36" fill="#1d1a22"/><path d="M200 760 h120 l40 -60 h-60 l-20 60" fill="#b3261e"/><rect x="230" y="720" width="100" height="40" rx="18" fill="#b3261e"/>`},
 cafe(t){return `<rect width="1600" height="900" fill="${t==="night"?"#3d2a2e":"#e9c9a3"}"/><rect y="700" width="1600" height="200" fill="#7a4e34"/>
  <rect x="160" y="140" width="420" height="300" rx="10" fill="#2f3a34"/><rect x="170" y="150" width="400" height="280" fill="none" stroke="#8a5a3c" stroke-width="10"/>${["Cold coffee   180","Masala chai    40","Samosa         30","Maggi          60"].map((s,i)=>`<text x="200" y="${210+i*56}" font-family="Hind,sans-serif" font-size="30" fill="#f3efe6">${s}</text>`).join("")}
  ${[760,1060,1360].map(x=>`<path d="M${x} 0 v120" stroke="#2a1a22" stroke-width="4"/><path d="M${x-50} 160 q50 -60 100 0z" fill="#d98a00"/><ellipse cx="${x}" cy="168" rx="22" ry="10" fill="#ffe7a8"/><path d="M${x} 170 L${x-160} 700 L${x+160} 700Z" fill="#ffd56a" opacity=".08"/>`).join("")}
  <rect x="700" y="480" width="860" height="40" fill="#5a3a2a"/><rect x="740" y="520" width="780" height="180" fill="#6b4a32"/>
  <rect x="80" y="760" width="1440" height="30" rx="10" fill="#9c6a48"/>${[0,1,2,3].map(i=>`<rect x="${560+i*90}" y="${700-i*4}" width="110" height="74" fill="#fffaf0" transform="rotate(${i*7-10} ${610+i*90} 740)"/>`).join("")}<circle cx="1000" cy="736" r="26" fill="#f3dccb"/><circle cx="1000" cy="732" r="18" fill="#a0522d"/>`},
 shop(t){let ph="";for(let r=0;r<3;r++)for(let c=0;c<9;c++)ph+=`<rect x="${180+c*140}" y="${190+r*150}" width="64" height="112" rx="10" fill="#1d1a22"/><rect x="186" y="${198+r*150}" width="52" height="88" rx="4" fill="${["#6a4fb3","#e8622c","#5c7a2e","#c0466b"][(r+c)%4]}" opacity=".85" transform="translate(${c*140} 0)"/>`;return `<rect width="1600" height="900" fill="${t==="night"?"#2a2238":"#efe6dc"}"/>
  <rect x="140" y="40" width="1320" height="100" rx="12" fill="#b3261e"/><text x="800" y="112" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="64" fill="#fff3e2">SHREE MOBILE</text>
  ${[0,1,2].map(r=>`<rect x="150" y="${300+r*150}" width="1300" height="12" fill="#8a5a3c"/>`).join("")}${ph}
  <rect y="660" width="1600" height="240" fill="#6b4a32"/><rect y="640" width="1600" height="30" fill="#9c6a48"/><rect x="200" y="600" width="1200" height="50" rx="8" fill="#cfe4ef" opacity=".6"/>`},
 home(t){t=t==="day"?"eve":t;let toran="",rang="",diyas="";for(let i=0;i<14;i++)toran+=`<circle cx="${560+i*36}" cy="${300+Math.sin(i/13*Math.PI)*34}" r="14" fill="${i%2?"#f4b223":"#e8622c"}"/><path d="M${560+i*36} ${314+Math.sin(i/13*Math.PI)*34} l-6 18 h12z" fill="#5c7a2e"/>`;for(let k=0;k<12;k++){const a=k/12*Math.PI*2;rang+=`<ellipse cx="${800+Math.cos(a)*90}" cy="${800+Math.sin(a)*34}" rx="30" ry="12" fill="${["#e0548a","#f4b223","#6a4fb3"][k%3]}" transform="rotate(${a*57.3} ${800+Math.cos(a)*90} ${800+Math.sin(a)*34})"/>`}for(let i=0;i<9;i++){const x=180+i*150+(i>4?300:0);if(x>1500)continue;diyas+=`<path d="M${x-22} 730 q22 26 44 0z" fill="#b3612c"/><ellipse cx="${x}" cy="716" rx="6" ry="12" fill="#ffd56a"/><circle cx="${x}" cy="716" r="26" fill="#ffb03b" opacity=".2"/>`}return `${sky(t,0,0,1600,900)}
  <rect x="200" y="200" width="1200" height="540" fill="#e8c9a0"/><path d="M160 220 L800 60 L1440 220Z" fill="#8a3a2a"/>${lights(180,1420,220,50,7,5)}
  <rect x="640" y="300" width="320" height="440" rx="8" fill="#6b3a24"/><rect x="660" y="320" width="130" height="400" fill="#8a4a2c"/><rect x="810" y="320" width="130" height="400" fill="#8a4a2c"/><circle cx="785" cy="540" r="8" fill="#f4b223"/><circle cx="815" cy="540" r="8" fill="#f4b223"/>${toran}
  ${[300,1100].map(x=>`<rect x="${x}" y="340" width="200" height="200" fill="#ffd56a" opacity=".9"/><path d="M${x+100} 340 v200 M${x} 440 h200" stroke="#6b3a24" stroke-width="10"/>`).join("")}
  <rect y="740" width="1600" height="160" fill="#b38a64"/>${rang}<circle cx="800" cy="800" r="26" fill="#fff3e2"/>${diyas}`}
};
const bgSVG=(name,t)=>`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(BG[name]||BG.bedroom)(t)}</svg>`;
window.ART={charSVG,bgSVG,CH};
}
