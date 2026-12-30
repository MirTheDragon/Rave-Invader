/* ---------- TUNE: the game's own music, for when no mic is on ----------
   A psychedelic techno track that is written while it plays. A clock on the audio's own time places every note a little ahead, so it never
   slips. It runs through the same analyser as the mic, so the road, the pillars and the monsters react to what is really heard, and it hands
   the game the exact beat. The track listens back: a boss keeps it at full force, the black hole takes the drums away. */
const TUNE={on:false,run:false,off:false,mute:store.get('ri-mute')=='1',bpm:140,t0:0,p0:0,step:0,timer:0,out:null,bus:null,duck:null,lead:[],lead2:[],bar0:0,key:0,seen:'',
 SC:[[0,1,4,5,7,8,10],[0,1,3,5,7,8,10],[0,2,3,5,7,8,11],[0,1,3,6,7,8,10]],sc:0};
// What the player listens to, as they said it on the start screen: mic, sys, file or game. Only 'game' lets the track play. Empty: not asked yet.
let SRC=store.get('ri-src')||'';
{const X=TUNE,hz=n=>440*2**((n-69)/12);let ctx,noise;
 const env=(t,a,d,g=1)=>{const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0001,t+a+d);return v};
 const osc=(type,f,t,d)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+d+.03);return o};
 const filt=(type,f,q)=>{const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q||.7;return x};
 const chain=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[0]};
 const hiss=(t,d)=>{const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.start(t,random()*1.5);s.stop(t+d+.03);return s};
 const pan=x=>{if(!ctx.createStereoPanner)return ctx.createGain();const p=ctx.createStereoPanner();p.pan.value=x;return p};
 X.build=c=>{ctx=c;noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
  const comp=c.createDynamicsCompressor();comp.threshold.value=-13;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.14;
  X.bus=c.createGain();X.bus.gain.value=.62;X.duck=c.createGain();X.duck.connect(X.bus);X.mask=filt('lowpass',19000,.5);X.out=c.createGain();X.out.gain.value=0;
  X.an=c.createAnalyser();X.an.fftSize=2048;X.an.smoothingTimeConstant=0;X.late=c.createDelay(1);chain(X.bus,comp,X.late,X.an);X.an8=harmAn(X.late);chain(comp,X.mask,X.out,c.destination);
  // a room, and an echo of three sixteenths that wanders from ear to ear
  const L=c.sampleRate*2.6|0,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<L;i++){lp+=((random()*2-1)-lp)*(.55-.4*i/L);d[i]=lp*(1-i/L)**2.6}}
  X.rev=c.createConvolver();X.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.55;chain(X.rev,rg,X.duck);
  X.echo=c.createGain();const s=60/X.bpm/4,a=c.createDelay(1),b=c.createDelay(1),fb=c.createGain(),lp=filt('bandpass',1500,.5);a.delayTime.value=b.delayTime.value=s*3;fb.gain.value=.5;chain(X.echo,lp,a,b,fb,a);chain(a,pan(-.7),X.duck);chain(b,pan(.7),X.duck);a.connect(X.rev)};
 const V={
  kick(t,g=1){const o=osc('sine',210,t,.3);o.frequency.exponentialRampToValueAtTime(52,t+.065);o.frequency.exponentialRampToValueAtTime(43,t+.28);chain(o,env(t,.001,.27,1.05*g),X.bus);chain(hiss(t,.012),filt('highpass',2500),env(t,.0005,.011,.32*g),X.bus);
   const d=X.duck.gain;d.setValueAtTime(.28,t);d.linearRampToValueAtTime(1,t+.2)},
  bass(t,n,acc,open){const d=.085,f=filt('lowpass',160,7);f.frequency.setValueAtTime(260+open*1500+acc*500,t);f.frequency.exponentialRampToValueAtTime(110+open*120,t+d);const v=env(t,.002,d+.025,.62+acc*.12);osc('sawtooth',hz(n),t,d+.03).connect(f);const s=osc('sine',hz(n),t,d+.03),sg=ctx.createGain();sg.gain.value=.55;chain(s,sg,v);chain(f,v,X.duck)},
  hat(t,op,g){chain(hiss(t,op?.13:.035),filt('highpass',op?7200:9000),env(t,.001,op?.11:.03,g),pan(op?0:rnd(-.4,.4)),X.duck)},
  clap(t,g=1){for(const o of[0,.011,.023])chain(hiss(t+o,.02),filt('bandpass',1500,1.1),env(t+o,.001,.02,.42*g),X.bus);const b=hiss(t+.03,.16),v=env(t+.03,.001,.15,.30*g);chain(b,filt('bandpass',1900,.9),v,X.bus);v.connect(X.rev)},
  acid(t,n,acc,cut,slide,d){const o=osc(X.sq?'square':'sawtooth',hz(slide||n),t,d);if(slide)o.frequency.exponentialRampToValueAtTime(hz(n),t+.05);const f=filt('lowpass',cut,13+acc*5);f.frequency.setValueAtTime(min(9000,cut*(1.6+acc*2.2)),t);f.frequency.exponentialRampToValueAtTime(max(120,cut*.55),t+d);const v=env(t,.003,d,.25+acc*.11);chain(o,f,v,X.duck);v.connect(X.echo)},
  pluck(t,n,g,p){const m=osc('sine',hz(n)*3.01,t,.2),mg=ctx.createGain();mg.gain.setValueAtTime(hz(n)*2.4,t);mg.gain.exponentialRampToValueAtTime(1,t+.12);const o=osc('sine',hz(n),t,.26);m.connect(mg);mg.connect(o.frequency);const v=env(t,.002,.22,g),q=pan(p);chain(o,v,q,X.duck);q.connect(X.echo);q.connect(X.rev)},
  pad(t,ns,d,g,dark){const f=filt('lowpass',300,2.2);f.frequency.setValueAtTime(dark?240:380,t);f.frequency.linearRampToValueAtTime(dark?700:1900,t+d*.6);f.frequency.linearRampToValueAtTime(320,t+d);const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+d*.3);v.gain.linearRampToValueAtTime(.0001,t+d*1.05);
   for(const n of ns)for(const c of[-9,8]){const o=osc('sawtooth',hz(n),t,d*1.05);o.detune.value=c;o.connect(f)}chain(f,v,X.duck);v.connect(X.rev)},
  rise(t,d){const f=filt('bandpass',400,2.5);f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(8500,t+d);const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.26,t+d*.97);v.gain.linearRampToValueAtTime(0,t+d);chain(hiss(t,d),f,v,X.bus);v.connect(X.rev);
   const o=osc('sawtooth',110,t,d);o.frequency.exponentialRampToValueAtTime(880,t+d);const w=ctx.createGain();w.gain.setValueAtTime(.0001,t);w.gain.exponentialRampToValueAtTime(.06,t+d*.97);w.gain.linearRampToValueAtTime(0,t+d);chain(o,filt('highpass',500),w,X.rev)},
  boom(t){const o=osc('sine',95,t,1.6);o.frequency.exponentialRampToValueAtTime(29,t+1.2);chain(o,env(t,.003,1.5,.75),X.bus);const v=env(t,.002,1.3,.26);chain(hiss(t,1.4),filt('highpass',3500),v,X.bus);v.connect(X.rev)},
  zap(t){const o=osc('sawtooth',rnd(1500,4200),t,.32);o.frequency.exponentialRampToValueAtTime(rnd(60,300),t+.28);const l=osc('sine',rnd(12,45),t,.32),g=ctx.createGain();g.gain.value=rnd(200,900);chain(l,g,o.frequency);const v=env(t,.002,.3,.16),p=pan(rnd(-.8,.8));chain(o,filt('bandpass',rnd(800,2600),4),v,p,X.duck);p.connect(X.echo)},
  growl(t,n,d){const o=osc('sawtooth',hz(n),t,d),o2=osc('square',hz(n)*1.007,t,d),f=filt('bandpass',400,5);const l=osc('sine',X.bpm/60*pick([2,3,4]),t,d),lg=ctx.createGain();lg.gain.value=520;chain(l,lg,f.frequency);f.frequency.value=720;const v=env(t,.01,d,.30);o.connect(f);o2.connect(f);chain(f,v,X.duck);v.connect(X.rev)}};
 // The lines are drawn by chance within the scale, then change a few notes at a time, so that they can be followed.
 const deg=(k,o=0)=>{const S=X.SC[X.sc],n=S.length;return 42+X.key+12*(o+floor(k/n))+S[((k%n)+n)%n]};
 const write=()=>{X.lead=Array.from({length:16},(_,i)=>random()<(i%4==0?.55:.72)?{d:pick([0,0,0,1,2,4,5,7]),o:pick([0,0,1]),a:random()<.3?1:0,s:random()<.25}:null);X.lead2=Array.from({length:pick([5,6,7])},()=>pick([0,2,4,5,7,9]));X.cut=rnd(.2,.8);X.sq=random()<.4;X.roll=pick([[0,1,1,1],[0,1,1,1],[0,1,0,1],[0,0,1,1]])};
 const bend1=()=>{for(let i=0;i<4;i++){const k=floor(random()*16);X.lead[k]=random()<.7?{d:pick([0,1,2,4,5,7,8]),o:pick([0,0,1]),a:random()<.35?1:0,s:random()<.25}:null}if(random()<.4)X.lead2[floor(random()*X.lead2.length)]=pick([0,2,4,5,7,9,11])};
 // One sixteenth. What plays depends on where in the 64 bar form it is, and on the game.
 X.tick=(i,t)=>{const s=i%16,bar=floor(i/16)-X.bar0,f=((bar%64)+64)%64,boss=X.boss,deep=X.deep,q=60/X.bpm/4,last=f%8==7;
  if(i%128==0){const now=G.mode=='play'?(G.boss?'b':G.voy||G.fall?'v':'p'+G.wave):'m';if(now!=X.seen){X.seen=now;X.key=pick([-2,0,0,1,3]);X.sc=now=='b'?3:floor(random()*3);write()}}
  else if(i%64==0)bend1();
  const brk=!boss&&(deep||f>=24&&f<32||f>=56&&f<60),drums=!brk,full=boss||f>=8&&f<24||f>=32;
  if(s==0&&(f==32||f==0&&bar>0||f==60)&&!deep){V.boom(t)}
  if(drums&&s%4==0&&!(last&&s==12&&!boss))V.kick(t);
  if(drums&&X.roll[s%4])V.bass(t,30+X.key+(f%16>13&&s>7?X.SC[X.sc][1]:0)+(boss&&s%8==7?12:0),s%4==2?1:0,full?.25+.35*max(0,sin(f*.4)):.08);
  if(drums&&s%4==2)V.hat(t,1,.34);if(drums&&full)V.hat(t,0,(s%2?.09:.15)*(.8+.4*random()));
  if(drums&&full&&(s==4||s==12))V.clap(t,.8);if(drums&&last&&s>11&&random()<.6)V.clap(t,.45);
  if((full||brk&&f%8>3)&&f%16!=15){const n=X.lead[s];if(n){const w=X.cut*.5+.5*(.5-.5*cos(bar*.39+s*.02)),p=X.lead[(s+15)%16];V.acid(t,deg(n.d,n.o+(brk?1:0)),n.a,260+2600*w*w,n.s&&p?deg(p.d,p.o):0,q*(n.s?1.5:.95))}}
  if((brk||f>=16&&f<24||f>=40)&&(s%3==0||brk&&s%2==0)){const k=X.lead2[(i/ (brk?2:3)|0)%X.lead2.length];V.pluck(t,deg(k,2+(i%5==0?1:0)),brk?.2:.12,sin(i*1.3)*.7)}
  if(i%64==0&&(brk||f%16>7||f<4||deep)){const r=pick([0,0,3,5]);V.pad(t,[deg(r),deg(r+2),deg(r+4),deg(r,-1)],q*64,brk?.12:.045,boss||deep)}
  if(boss&&s==0&&bar%2==1)V.growl(t,30+X.key+pick([0,1,6]),q*rnd(6,12));
  if(!deep&&!boss&&(f==28||f==58)&&s==0)V.rise(t,q*(f==28?64:32));
  if(!boss&&!deep&&(f==31||f==59)&&(s%(s<8?2:1)==0))V.clap(t,.3+.045*s);
  if(random()<(brk?.035:.016))V.zap(t)};
 X.play=()=>{if(X.off||M.mic||SRC!='game')return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{M.ctx=M.ctx||new AC();if(M.ctx.state!='running')M.ctx.resume();if(ctx!=M.ctx)X.build(M.ctx)}catch{return}
  if(X.on)return;X.on=true;X.run=false;M.an=X.an;M.fft=new Float32Array(X.an.frequencyBinCount);M.prev=new Float32Array(X.an.frequencyBinCount).fill(-100);M.range=[0,1,2].map(()=>({lo:-60,hi:-40}));M.bandHi.fill(-60);if(!X.lead.length)write();
  clearInterval(X.timer);X.timer=setInterval(X.pump,45)};
 X.stop=()=>{if(!X.on)return;X.on=X.run=false;clearInterval(X.timer);const g=X.out.gain;g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.06)};
 // Starts the clock once the sound really runs, on the next whole bar of the game's own beat.
 X.pump=()=>{if(!X.on||ctx.state!='running')return;const t=ctx.currentTime,q=60/X.bpm/4;
  if(!X.run){X.run=true;X.t0=t+.12;X.p0=Math.ceil((M.pos+.01)/4)*4;X.step=X.p0*4;X.bar0=X.p0/4-6;M.last=X.p0-1;X.seen='';if(X.step%128)write()}
  X.boss=G.mode=='play'&&!!G.boss;X.deep=G.mode=='play'&&(!!G.fall||!!G.voy&&G.voy.t<18.5);
  X.late.delayTime.value=X.lat();const low=G.mode!='play';X.mask.frequency.setTargetAtTime(low?520:19000,t,.12);X.out.gain.setTargetAtTime(X.mute?0:low?.42:.8,t,.08);
  // After a long stall, skip what is past instead of playing it all at once.
  let at=X.t0+(X.step-X.p0*4)*q;if(at<t-.25){X.step=X.p0*4+Math.ceil((t+.05-X.t0)/q);at=X.t0+(X.step-X.p0*4)*q}
  while(at<t+.22){X.tick(X.step,max(t,at));X.step++;at+=q}};
 X.live=()=>X.on&&X.run&&ctx.state=='running';
 X.lat=()=>outLag(ctx);
 X.pos=()=>X.p0+max(-.2,ctx.currentTime-X.lat()-X.t0)*X.bpm/60;
 X.toggle=()=>{X.mute=!X.mute;store.set('ri-mute',X.mute?'1':'0')}}
