/* ---------- TUNE: the game's own music, for when it was picked on the start screen ----------
   Five songs (ost.js). They are baked note by note on a thread of their own, a few bars ahead of what is heard, so that playing them costs a phone
   next to nothing. A clock on the audio's own time places every note a little ahead, so it never slips, and hands the game the exact beat. The songs
   run through the same analyser as the mic, so the road, the pillars and the monsters react to what is really heard. In the black hole the drums sink away. */
const TUNE={on:false,run:false,off:false,mute:store.get('ri-mute')=='1',bpm:140,t0:0,p0:0,at:0,timer:0,out:null,cur:store.get('ri-song')||'gravel',said:0};
// What the player listens to, as they said it on the start screen: mic, sys, file or game. Only 'game' lets the track play. Empty: not asked yet.
let SRC=store.get('ri-src')||'';
{const X=TUNE,O=OSTP,ALL=Object.keys(OSTN);let ctx,head;if(!OSTN[X.cur])X.cur=ALL[0];
 X.name=()=>OSTN[X.cur];
 X.build=c=>{ctx=c;const chain=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i])};O.ctx=c;head=c.createGain();X.mask=c.createBiquadFilter();X.mask.type='lowpass';X.mask.frequency.value=19000;X.mask.Q.value=.5;X.out=c.createGain();X.out.gain.value=0;
  X.an=c.createAnalyser();X.an.fftSize=2048;X.an.smoothingTimeConstant=0;X.late=c.createDelay(1);chain(head,X.late,X.an);X.an8=harmAn(X.late);chain(head,X.mask,X.out,c.destination)};
 const wake=()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;M.ctx=M.ctx||new AC();if(ctx!=M.ctx)X.build(M.ctx);return true};
 // Puts a song on the desk. The old one fades out under it.
 X.load=k=>{X.cur=k;X.run=false;X.at=0;const d=O.desk;if(d){const g=d.out.gain;g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.08);setTimeout(()=>{for(const s of d.live)try{s.stop()}catch{}d.out.disconnect()},700)}
  O.load(k,k=='theme'?1+floor(random()*9e4):7);O.write(8);O.desk=O.build(ctx,head,k);X.bpm=OSTS[k].bpm};
 const bake=()=>{if(!O.busy&&O.need.length)O.bake(ctx.sampleRate,4)};
 // While the start screen is up the first bars are made ready, so that the music starts at once.
 X.warm=()=>{if(SRC!='game'||X.on)return;try{if(wake()&&!O.desk)X.load(X.cur);const go=()=>{if(X.on||SRC!='game'||!O.need.length||O.need[0].t>8)return;O.bake(ctx.sampleRate,4).then(()=>setTimeout(go,30))};go()}catch{}};
 X.play=()=>{if(X.off||M.mic||SRC!='game')return;try{if(!wake())return;if(M.ctx.state!='running')M.ctx.resume();if(!O.desk)X.load(X.cur)}catch{return}
  if(X.on)return;X.on=true;M.an=X.an;M.fft=new Float32Array(X.an.frequencyBinCount);M.prev=new Float32Array(X.an.frequencyBinCount).fill(-100);M.range=[0,1,2].map(()=>({lo:-60,hi:-40}));M.bandHi.fill(-60);
  if(X.run||X.at>0)X.load(X.cur);clearInterval(X.timer);X.timer=setInterval(X.pump,45)};
 X.stop=()=>{if(!X.on)return;X.on=X.run=false;clearInterval(X.timer);const g=X.out.gain;g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.06)};
 X.pick=k=>{store.set('ri-song',k);X.clear=true;if(ctx&&O.desk)X.load(k);else X.cur=k;X.play()};
 X.next=(d=1)=>X.pick(ALL[(ALL.indexOf(X.cur)+d+ALL.length)%ALL.length]);
 X.pump=()=>{if(!X.on||ctx.state!='running')return;const t=ctx.currentTime,play=G.mode=='play';bake();
  X.deep=play&&(!!G.fall||!!G.voy&&G.voy.t<18.5);
  X.late.delayTime.value=X.lat();const low=!play&&!X.clear;X.mask.frequency.setTargetAtTime(low?520:19000,t,.12);X.out.gain.setTargetAtTime(X.mute?0:low?.42:.8,t,.08);O.desk.strip.gain.setTargetAtTime(X.deep?.16:1,t,.25);
  // The clock starts on the next whole bar of the game's own beat, once the first two bars are ready.
  if(!X.run){if(!O.ready(32*O.q))return;X.run=true;X.at=0;X.t0=t+.12;X.p0=Math.ceil((M.pos+.01)/4)*4;M.last=X.p0-1}
  if(X.t0+X.at<t)X.t0=t+.05-X.at; // after a long stall it goes on from where it was
  const u=t-X.t0+.24;if(u<=X.at)return;O.write(floor(u/O.q/16)+9);
  if(!O.ready(u)){X.t0+=u-X.at;return} // a sound is not ready yet: the clock waits for it
  O.pump(X.t0,u);X.at=u;if(u>O.bars*16*O.q)X.load(ALL[(ALL.indexOf(X.cur)+1)%ALL.length])};
 X.live=()=>X.on&&X.run&&ctx.state=='running';
 X.lat=()=>outLag(ctx);
 X.pos=()=>X.p0+max(-.2,ctx.currentTime-X.lat()-X.t0)*X.bpm/60;
 X.toggle=()=>{X.mute=!X.mute;store.set('ri-mute',X.mute?'1':'0')}}
