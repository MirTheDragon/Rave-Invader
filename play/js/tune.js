/* ---------- TUNE: the game's own music, for when it was picked on the start screen ----------
   Five songs (ost.js). They are baked note by note on a thread of their own, a few bars ahead of what is heard, so that playing them costs a phone
   next to nothing. A clock on the audio's own time places every note a little ahead, so it never slips, and hands the game the exact beat. The songs
   run through the same analyser as the mic, so the road, the pillars and the monsters react to what is really heard. In the black hole the drums sink away. */
const TUNE={on:false,run:false,off:false,mute:false,bpm:140,t0:0,p0:0,at:0,timer:0,out:null,cur:store.get('ri-song')||'gravel',said:0,DROP:8};
// What the player listens to: game, mic, sys or file. Only 'game' lets the track play. It starts as 'game' every time. Only when allowing the mic made
// the browser load the page anew does it stay with the mic.
let SRC=Date.now()-(+store.get('ri-mic')||0)<20000?'mic':'game';
{const X=TUNE,ALL=Object.keys(OSTN),nextOf=(k,d=1)=>ALL[(ALL.indexOf(k)+d+ALL.length)%ALL.length];let ctx,head,O=null,N=null,tr=null,lay=null,was={},jump=0;if(!OSTN[X.cur])X.cur=ALL[0];
 /* Two decks. O plays, N stands ready with the next song at its first drop. tr: a bridge is on its way, {T: when it lands, to: the deck that takes over}.
    Bridges: the climb, on a jump between two places. The jump cut, when a song is skipped. The power cut, when a big boss arrives or gets up again: then the same song
    comes back at its drop. lay: the drama over the song in a big fight, one loop for each stage, always on the song's own bars. */
 X.name=()=>OSTN[X.cur];X.ctx=()=>ctx;Object.defineProperty(X,'deck',{get:()=>O});X.look=()=>({O,N,tr,lay});
 X.build=c=>{ctx=c;const chain=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i])};head=c.createGain();X.mask=c.createBiquadFilter();X.mask.type='lowpass';X.mask.frequency.value=19000;X.mask.Q.value=.5;X.out=c.createGain();X.out.gain.value=0;
  const K=c.createDynamicsCompressor(),W=c.createWaveShaper(),cv=new Float32Array(2049),top=c.createGain();for(let i=0;i<2049;i++)cv[i]=Math.tanh((i/1024-1)*1.1);W.curve=cv;K.threshold.value=-4;K.ratio.value=4;K.knee.value=5;K.attack.value=.004;K.release.value=.12;chain(head,K,W,top);
  X.an=c.createAnalyser();X.an.fftSize=2048;X.an.smoothingTimeConstant=0;X.late=c.createDelay(1);chain(top,X.late,X.an);X.an8=harmAn(X.late);chain(top,X.mask,X.out,c.destination)};
 const wake=()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;M.ctx=M.ctx||new AC();if(ctx!=M.ctx)X.build(M.ctx);return true};
 const bar=d=>d.q*16,at=(d,b)=>d.t0+b*bar(d),bars=(d,t)=>Math.ceil((t-d.t0)/bar(d)-1e-4),posAt=(d,t)=>d.p0+(t-d.t0)*d.song.bpm/60;
 const deck=(k,from=0,old)=>{const d=OSTD();d.ctx=ctx;d.k=k;d.from=from;d.t0=d.p0=d.u=0;d.end=1/0;d.on=false;if(old&&old.k==k){d.bank=new Map([...old.bank].filter(e=>e[1]));d.name=k}
  d.load(k,k=='theme'?1+floor(random()*9e4):7);d.write(from+8);if(from)d.skip(from);d.u=from*bar(d);d.desk=d.build(ctx,head,k);return d};
 const drop=(d,s=0)=>{if(!d?.desk)return;const g=d.desk.vol.gain,D=d.desk;if(!s){g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.08)}d.need=[];setTimeout(()=>{for(const x of D.live)try{x.stop()}catch{}D.vol.disconnect();D.td.disconnect()},700+s*1000)};
 // one piece of the drama, at time t
 const clip=(k,t,g=1,off=0,a=O.k,b)=>{const c=DRAMA.get(k,a,b);if(!c)return;const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=c.b;v.gain.value=g;s.connect(v);v.connect(head);s.onended=()=>v.disconnect();s.start(max(t,ctx.currentTime),max(0,off));return{s,v}};
 const mute=(t=ctx.currentTime)=>{if(!lay)return;const L=lay;lay=null;L.v.gain.setTargetAtTime(0,t,.03);L.s.stop(t+.4)},LG=[0,.80,.84,.88],SG=[1,.50,.58,.70];
 const layer=(d,st,b)=>{const c=DRAMA.get('s'+st,d.k);if(!c)return false;const t=at(d,b);mute(t);const L=clip('s'+st,t,LG[st],((b-d.from)%8)*bar(d),d.k);L.s.loop=true;L.s.loopEnd=c.L;lay={...L,st,d,t0:d.t0};d.desk.vol.gain.setTargetAtTime(SG[st],t,.02);return true};
 // the deck that takes over starts at T, on a whole bar of the old one, so the beat never breaks
 const land=(to,T)=>{to.t0=T-to.from*bar(to);to.p0=Math.round(posAt(O,T)/4)*4-to.from*4;to.on=true;tr={T,to}};
 const climb=()=>{const t=ctx.currentTime,b=bars(O,t+.12),S=at(O,b),T=at(O,b+4),D=O.desk;jump=0;clip('climb',S,1,0,O.k,N.k);
  D.hp.frequency.setValueAtTime(20,S);D.hp.frequency.exponentialRampToValueAtTime(1500,T-.45);D.thr.gain.setValueAtTime(0,T-.9);D.thr.gain.linearRampToValueAtTime(.8,T-.5);D.thr.gain.setValueAtTime(0,T-.44);D.vol.gain.setValueAtTime(1,T-.46);D.vol.gain.linearRampToValueAtTime(0,T-.44);O.end=T-.46;mute(S);land(N,T);N=null};
 const cut=()=>{const t=ctx.currentTime,b=bars(O,t+.12),S=at(O,b),T=at(O,b+2),q=O.q;let x=S,i=0;clip('cut',S,1,0,O.k,N.k);O.end=S;O.write(b+1);O.desk.hp.frequency.setValueAtTime(20,S);
  for(const[n,l]of[[3,4],[4,2],[4,1],[8,.5]])for(let k=0;k<n;k++){O.desk.hp.frequency.setValueAtTime(40*2**(i*.27),x);O.slice(x,(b*16-16)*q,l*q,1+.012*i*(i>6?1.6:1));x+=l*q;i++}mute(S);land(N,T);N=null};
 // the record runs down, L bars of drama in the dark, then the same song hits again
 const power=(k,L,st)=>{const t=ctx.currentTime,q=O.q,B=bar(O),bt=Math.ceil((t+.12-O.t0)/(4*q)),S=O.t0+bt*4*q,T=at(O,bars(O,S+(L-.5)*B)),off=S-(T-L*B),D=O.desk;let x=S;O.end=S;O.write(floor(bt/4)+2);
  for(let i=0;i<9;i++){const v=1-i*.095;O.slice(x,(bt*4+i)*q,q,v);x+=q/v}D.lp.frequency.setValueAtTime(20000,S);D.lp.frequency.exponentialRampToValueAtTime(260,x);D.vol.gain.setValueAtTime(D.vol.gain.value,x-.4);D.vol.gain.linearRampToValueAtTime(0,x);
  mute(S);clip('hit',S,.8);clip(k,off>0?S:T-L*B,1,off);const to=deck(O.k,X.DROP,O);land(to,T);clip('hit',T,1);layer(to,st,to.from)};
 // Puts a song on the desk, straight away. The old one fades out under it.
 X.load=k=>{X.cur=k;mute();for(const d of[O,N,tr?.to])drop(d);N=tr=null;O=deck(k);X.bpm=OSTS[k].bpm;DRAMA.keep(k)};
 // What to bake next: first what is heard next, then the next song, then the drama of the coming boss
 const big=B=>!!B&&!!B.def&&!B.def.mini,bake=play=>{const sr=ctx.sampleRate,L=[tr?.to,N?.req?N:O,N?.req?O:N].filter(Boolean);if(L.some(d=>d.busy))return;const n=L.find(d=>d.need.length);if(n)return n.bake(sr,4);if(DRAMA.busy)return;
   const w=[],k=(tr?.to||O).k,ty=play?G.boss?big(G.boss)&&G.boss.type:bossOf(G.wave):'',d=ty&&titanOf(ty);if(N)w.push([N.req?'cut':'climb',O.k,N.k]);if(d&&!d.mini&&!(G.lab?.place)){for(const p of['hit','in','s1','turn','s2','end'])w.push([p,k]);if((d.stages||3)>2||ASC.of[ty])w.push(['s3',k]);if(ASC.of[ty])w.push(['rise',k])}
   const m=w.find(x=>!DRAMA.bank.has(DRAMA.key(...x)));if(m)DRAMA.make(...m)};
 // While the start screen is up the first bars are made ready, so that the music starts at once.
 X.warm=()=>{if(SRC!='game'||X.on)return;try{if(wake()&&!O)X.load(X.cur);const go=()=>{if(X.on||SRC!='game'||!O.need.length||O.need[0].t>8)return;O.bake(ctx.sampleRate,4).then(()=>setTimeout(go,30))};go()}catch{}};
 X.play=()=>{if(X.off||M.mic||SRC!='game')return;try{if(!wake())return;if(M.ctx.state!='running')M.ctx.resume();if(!O)X.load(X.cur)}catch{return}
  if(X.on)return;X.on=true;M.an=X.an;M.fft=new Float32Array(X.an.frequencyBinCount);M.prev=new Float32Array(X.an.frequencyBinCount).fill(-100);M.range=[0,1,2].map(()=>({lo:-60,hi:-40}));M.bandHi.fill(-60);
  if(O.on)X.load(X.cur);clearInterval(X.timer);X.timer=setInterval(X.pump,45)};
 X.stop=()=>{if(!X.on)return;X.on=X.run=false;mute();clearInterval(X.timer);const g=X.out.gain;g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.06)};
 X.pick=k=>{store.set('ri-song',k);X.clear=true;if(!ctx||!O)X.cur=k;else if(!X.live())X.load(k);else if((tr?.to||O).k!=k||N?.req){X.cur=k;drop(N);N=null;if((tr?.to||O).k!=k){N=deck(k,X.DROP);N.req=1}}X.play()};
 X.next=(d=1)=>X.pick(nextOf(X.cur,d));
 X.pump=()=>{if(!X.on||ctx.state!='running')return;const t=ctx.currentTime,play=G.mode=='play';bake(play||G.mode=='pause');
  X.deep=play&&(!!G.fall||!!G.voy&&G.voy.t<18.5);
  X.late.delayTime.value=X.lat();const low=!play&&G.mode!='launch'&&!X.clear;X.mask.frequency.setTargetAtTime(low?1500:19000,t,.12);X.out.gain.setTargetAtTime(X.mute?0:low?.42:.8,t,.08);O.desk.strip.gain.setTargetAtTime(X.deep?.16:1,t,.25);
  // The clock starts on the next whole bar of the game's own beat, once the first two bars are ready.
  if(!O.on){if(!O.ready((O.from+2)*bar(O)))return;O.on=X.run=true;O.t0=t+.12-O.from*bar(O);O.p0=(Math.ceil((M.pos+.01)/4)-O.from)*4;O.s0=t;M.last=O.p0+O.from*4-1}
  if(tr&&t-X.lat()>=tr.T){drop(O,3);const s0=tr.to.k==O.k?O.s0:t;O=tr.to;O.s0=s0;tr=null;X.cur=N?.req?N.k:O.k;X.bpm=O.song.bpm;DRAMA.keep(O.k,...N?[N.k]:[])}
  if(!tr){if(O.t0+O.u<t)O.t0=t+.05-O.u; // after a long stall it goes on from where it was
   director(t,play)}
  for(const d of[O,tr?.to]){if(!d)continue;const u=min(t-d.t0+.24,d.end-d.t0);if(u<=d.u)continue;d.write(floor(u/d.q/16)+9);
   if(!d.ready(u)&&!tr){d.t0+=u-d.u;continue} // a sound is not ready yet: the clock waits for it
   d.pump(d.t0,u);d.u=u}
  if(!tr&&O.u>O.bars*bar(O))X.load(nextOf(O.k))};
 // Which bridge, which layer
 const director=(t,play)=>{const B=play?G.boss:G.mode=='pause'?was.B:null,b=big(B),r=play&&G.rest>0,age=t-O.s0,ready=N&&N.ready((N.from+2)*bar(N));if(r&&!was.r)jump=t+1.5;
  const come=b&&was.B!==B,two=b&&B.two&&was.B===B&&!was.two,gone=was.b&&!B;was={B,b,r,two:!!B?.two};
  if(lay&&(lay.d!==O||lay.t0!=O.t0))mute();
  if(!N&&age>35)N=deck(nextOf(O.k),X.DROP);
  if(gone){mute(t);O.desk.vol.gain.setTargetAtTime(1,t,.1);if(play&&G.lives>0)clip('end',t+.02)}
  if(N?.req){if(ready&&DRAMA.get('cut',O.k,N.k))cut();return}
  if(b){const st=B.two?3:clamp(B.stage||1,1,3);if(come&&DRAMA.get('in',O.k)&&DRAMA.get('s1',O.k)&&B.t<2)return power('in',4,1);if(two&&DRAMA.get('rise',O.k)&&DRAMA.get('s3',O.k))return power('rise',2,3);
   if(lay&&lay.st<st&&!two&&DRAMA.get('turn',O.k)&&DRAMA.get('s'+st,O.k))return power('turn',1,st);
   if((lay?.st||0)!=st&&!(lay&&t<lay.from)){const k=bars(O,t+.1),old=lay;if(layer(O,st,k)){lay.from=at(O,k);if(old)clip('hit',at(O,k),.8)}}return}
  if(ready&&DRAMA.get('climb',O.k,N.k)&&(jump>t&&age>60||O.u>(O.bars-5)*bar(O)))climb()};
 X.live=()=>X.on&&!!O?.on&&ctx.state=='running';
 X.lat=()=>outLag(ctx);
 X.pos=()=>O.p0+max(O.from*4-.2,(ctx.currentTime-X.lat()-O.t0)*O.song.bpm/60);
 X.toggle=()=>{X.mute=!X.mute}}
