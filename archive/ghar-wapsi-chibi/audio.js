{
/* All sound is synthesised with Web Audio: no files, nothing to download. */
let ctx=null,master,musicBus,sfxBus,delay,started=false,schedT=null;
let pref="all";try{pref=localStorage.getItem("gw_sound")||"all"}catch(e){}
const MUSIC_VOL=0.07,SFX_VOL=0.32;
const hz=m=>440*Math.pow(2,(m-69)/12);
/* moods: chord roots (midi) + chord quality, melody density, percussion, tempo */
const MOODS={
 day:{prog:[[62,"M"],[59,"m"],[55,"M"],[57,"M"]],dens:.32,perc:.55,bpm:84,oct:74},
 night:{prog:[[62,"M"],[55,"M"],[59,"m"],[57,"M"]],dens:.2,perc:.25,bpm:72,oct:74},
 party:{prog:[[62,"M"],[57,"M"],[59,"m"],[55,"M"]],dens:.45,perc:.9,bpm:96,oct:76},
 tense:{prog:[[62,"m"],[58,"M"],[55,"m"],[57,"M"]],dens:.18,perc:.35,bpm:70,oct:72},
 home:{prog:[[62,"M"],[55,"M"],[57,"M"],[62,"M"]],dens:.42,perc:.8,bpm:92,oct:76}};
let mood="day",beat=0,nextT=0;
const PENTA={M:[0,2,4,7,9],m:[0,3,5,7,10]};
function init(){if(ctx){if(ctx.state==="suspended")ctx.resume().catch(()=>{});return}
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC()}catch(e){return}
 master=ctx.createGain();master.gain.value=1;master.connect(ctx.destination);
 musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);
 sfxBus=ctx.createGain();sfxBus.gain.value=SFX_VOL;sfxBus.connect(master);
 delay=ctx.createDelay(1);delay.delayTime.value=.36;const fb=ctx.createGain();fb.gain.value=.32;const dl=ctx.createBiquadFilter();dl.type="lowpass";dl.frequency.value=2200;delay.connect(dl);dl.connect(fb);fb.connect(delay);dl.connect(musicBus);
 drone();apply()}
function apply(){if(!ctx)return;const t=ctx.currentTime;
 musicBus.gain.cancelScheduledValues(t);musicBus.gain.setTargetAtTime(pref==="all"?MUSIC_VOL:0,t,.8);
 sfxBus.gain.setTargetAtTime(pref==="off"?0:SFX_VOL,t,.05);
 if(pref==="all"&&!started){started=true;nextT=ctx.currentTime+.1;schedT=setInterval(sched,90)}}
/* tanpura-like drone: Sa and Pa, softly breathing */
let droneG=null;
function drone(){droneG=ctx.createGain();droneG.gain.value=.22;const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=600;lp.Q.value=.7;droneG.connect(lp);lp.connect(musicBus);
 [[38,0],[45,3],[50,-4]].forEach(([m,d])=>{const o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=hz(m);o.detune.value=d;const g=ctx.createGain();g.gain.value=m===50?.18:.32;o.connect(g);g.connect(droneG);o.start()});
 const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.11;lg.gain.value=220;lfo.connect(lg);lg.connect(lp.frequency);lfo.start()}
function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function pad(root,q,t,len){const tri=q==="M"?[0,4,7]:[0,3,7];tri.forEach((iv,i)=>{[0,7].forEach(dt=>{const o=ctx.createOscillator();o.type="triangle";o.frequency.value=hz(root+iv);o.detune.value=dt-3;const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.9);g.gain.setValueAtTime(.05,t+len-.6);g.gain.exponentialRampToValueAtTime(0.0001,t+len+.4);const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=1100;o.connect(f);f.connect(g);g.connect(musicBus);o.start(t);o.stop(t+len+.5)})})}
function pluck(m,t,v){const o=ctx.createOscillator();o.type="triangle";o.frequency.value=hz(m);const o2=ctx.createOscillator();o2.type="sine";o2.frequency.value=hz(m+12);const g=ctx.createGain();env(g,t,.008,v,.55);const g2=ctx.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(musicBus);g.connect(delay);o.start(t);o2.start(t);o.stop(t+.7);o2.stop(t+.7)}
function tabla(t,low,v){const o=ctx.createOscillator();o.type="sine";const g=ctx.createGain();if(low){o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(58,t+.25);env(g,t,.005,v,.3)}else{o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(380,t+.08);env(g,t,.003,v*.6,.12)}o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+.4)}
function noise(t,len,v,f,type){const b=ctx.createBuffer(1,Math.max(1,ctx.sampleRate*len|0),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ctx.createBufferSource();s.buffer=b;const fl=ctx.createBiquadFilter();fl.type=type||"highpass";fl.frequency.value=f||6000;const g=ctx.createGain();env(g,t,.002,v,len);s.connect(fl);fl.connect(g);return {s,g}}
function sched(){if(!ctx||pref!=="all")return;const M=MOODS[mood];const step=60/M.bpm/2;
 while(nextT<ctx.currentTime+.35){const t=nextT,bar=Math.floor(beat/8)%4,b8=beat%8;const [root,q]=M.prog[bar];
  if(b8===0)pad(root-12,q,t,step*8);
  const P=PENTA[q];if(Math.random()<M.dens&&b8!==7){const n=root+(M.oct-root>10?12:0)+P[Math.floor(Math.random()*P.length)]+(Math.random()<.2?12:0);pluck(n,t,.07)}
  if(Math.random()<M.perc){if(b8===0||b8===5)tabla(t,true,.18);else if(b8===3||b8===7)tabla(t,false,.12)}
  if(M.perc>.5&&b8%2===1){const {s,g}=noise(t,.04,.02,7000);g.connect(musicBus);s.start(t)}
  beat++;nextT+=step}}
function setMood(m){if(!MOODS[m]||m===mood)return;mood=m;if(droneG&&ctx)droneG.gain.setTargetAtTime(m==="tense"?.3:m==="party"||m==="home"?.14:.22,ctx.currentTime,1)}
/* ---------- interaction sounds ---------- */
function tone(f,t,len,v,type,slideTo){const o=ctx.createOscillator();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+len);const g=ctx.createGain();env(g,t,.005,v,len);o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+len+.05)}
const FX={
 tap:t=>tone(700,t,.05,.18),
 bubble:t=>tone(620,t,.09,.12,"sine",980),
 ring:t=>{for(let r=0;r<2;r++)for(let i=0;i<6;i++){tone(480,t+r*.55+i*.05,.045,.09,"triangle");tone(620,t+r*.55+i*.05,.045,.07,"triangle")}},
 notif:t=>{tone(hz(88),t,.25,.2,"triangle");tone(hz(95),t+.12,.4,.18,"triangle")},
 open:t=>{tone(hz(74),t,.12,.15,"triangle");tone(hz(81),t+.07,.18,.13,"triangle")},
 pay:t=>{tone(hz(91),t,.12,.2,"triangle");tone(hz(96),t+.08,.35,.22,"triangle");const {s,g}=noise(t,.12,.08,5000);g.connect(sfxBus);s.start(t)},
 credit:t=>{[84,88,91,96].forEach((m,i)=>tone(hz(m),t+i*.06,.25,.16,"triangle"))},
 decline:t=>{tone(150,t,.22,.18,"sawtooth",110);tone(140,t+.25,.22,.16,"sawtooth",100)},
 step:t=>{const {s,g}=noise(t,.05,.06,900,"lowpass");g.connect(sfxBus);s.start(t)},
 flip:t=>{const {s,g}=noise(t,.35,.12,1800,"bandpass");g.connect(sfxBus);s.start(t);tone(hz(86),t+.25,.3,.08,"triangle")},
 episode:t=>{[62,66,69,74,78].forEach((m,i)=>tone(hz(m+12),t+i*.11,.6,.13,"triangle"))},
 note:t=>tone(hz(93),t,.18,.09,"triangle"),
 festive:t=>{[74,78,81,86,90,93,98].forEach((m,i)=>tone(hz(m),t+i*.09,.7,.13,"triangle"))}
};
function sfx(name){if(!ctx||pref==="off"||!FX[name])return;try{if(ctx.state==="suspended")ctx.resume();FX[name](ctx.currentTime+.01)}catch(e){}}
let stepT=null;function steps(ms){clearInterval(stepT);if(!ctx||pref==="off")return;let n=0;const k=Math.max(1,Math.round(ms/260));sfx("step");stepT=setInterval(()=>{if(++n>=k){clearInterval(stepT);return}sfx("step")},260)}
function cycle(){pref=pref==="all"?"sfx":pref==="sfx"?"off":"all";try{localStorage.setItem("gw_sound",pref)}catch(e){}init();apply();return pref}
window.SND={init:()=>{init();apply()},sfx,steps,setMood,cycle,pref:()=>pref};
}
