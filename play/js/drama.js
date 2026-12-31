/* ---------- THE DRAMA ----------
   What the big bosses bring along: overtone singing, low brass, choir, big skins and strings, in the key and at the speed of the song that plays.
   And the bridges between two songs. Like the songs it is all code: each piece is baked once, on a thread of its own, some time before it is needed. */
function dramaDesk(ctx,dest,seed=9){
 const SR=ctx.sampleRate,G=(v=1)=>{const g=ctx.createGain();g.gain.value=v;return g},hz=n=>440*2**((n-69)/12);let sd=seed;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const F=(ty,f,Q=.7,g=0)=>{const x=ctx.createBiquadFilter();x.type=ty;x.frequency.value=f;x.Q.value=Q;x.gain.value=g;return x},P=v=>{const p=ctx.createStereoPanner();p.pan.value=v;return p},cn=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[n.length-1]};
 const O=(ty,f,t,e,det=0)=>{const o=ctx.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;o.start(t);o.stop(e);return o};
 const env=(p,t,a,g,hold,r)=>{p.setValueAtTime(0,t);p.linearRampToValueAtTime(g,t+a);p.setValueAtTime(g,t+a+hold);p.exponentialRampToValueAtTime(.0008,t+a+hold+r);p.linearRampToValueAtTime(0,t+a+hold+r+.01)};
 const nb=ctx.createBuffer(1,SR*3,SR);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}const N=(t,e)=>{const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;s.start(t,R()*2);s.stop(e);return s};
 const crv=k=>{const c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;c[i]=Math.tanh(k*x+.12*k*x*x)/Math.tanh(k)}return c},S=k=>{const w=ctx.createWaveShaper();w.curve=crv(k);w.oversample='2x';return w};
 const dry=G(),wet=G(.55),out=G();cn(dry,F('lowshelf',95,.7,-4.5),F('peaking',1500,.6,3),F('highshelf',4200,.7,6),out);const L=SR*4.2|0,ir=ctx.createBuffer(2,L,SR);for(let k=0;k<2;k++){const K=dramaDesk.ir??=[];if(K[k]?.length!=L){const d=K[k]=new Float32Array(L);let lp=0;for(let i=0;i<L;i++){lp+=((R()*2-1)-lp)*(.75-.62*i/L);d[i]=lp*Math.exp(-4.2*i/L)*Math.min(1,i/400)}}ir.copyToChannel(K[k],k)}
 const rv=ctx.createConvolver();rv.buffer=ir;cn(wet,F('highpass',170),rv,G(.9),out);out.connect(dest);const to=(n,w=.4)=>{n.connect(dry);const g=G(w);n.connect(g);g.connect(wet)};
 const D={out,hz};
 // a wall of low brass: many saws, a mouth that opens, an amplifier that gives up
 D.braam=(t,n,d=3,g=1,fall=0)=>{const e=t+d+1.4,m=G(),f=F('lowpass',160,1.1);f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(2600,t+.16);f.frequency.exponentialRampToValueAtTime(420,t+d);f.frequency.exponentialRampToValueAtTime(120,e);
  for(const[k,v]of[[0,1],[7,.5],[12,.9],[19,.35],[24,.35]])for(const c of[-13,0,12]){const o=O('sawtooth',hz(n+k),t,e,c+4*R());if(fall)o.detune.linearRampToValueAtTime(c-fall*100,e);const h=G(v*.13);cn(o,h,m)}
  const a=G(0);env(a.gain,t,.03,g*.62,d*.55,d*.45+.9);const sh=S(5);cn(m,f,sh,F('highpass',62),F('peaking',900,.8,4),a);to(a,.5);const s=O('sine',hz(n<30?n+12:n),t,e),sg=G(0);env(sg.gain,t,.02,g*.34,d*.4,d*.5);cn(s,sg,dry)};
 // overtone voice: one deep note with 22 partials, and a bright spot that wanders over them, like throat singing
 D.over=(t,n,d,g=1,path=[4,6,9,8,12,10,7,6],gate=0)=>{const e=t+d+.8,m=G(0),f0=hz(n);m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(g*.5,t+Math.min(1.2,d*.2));m.gain.setValueAtTime(g*.5,t+d-.4);m.gain.linearRampToValueAtTime(0,e);
  for(let h=1;h<=22;h++){const o=O('sine',f0*h,t,e,(R()-.5)*5),a=G(0),p=P((h%2?-1:1)*Math.min(.8,h*.05));a.gain.setValueAtTime(.0,t);path.forEach((q,i)=>a.gain.linearRampToValueAtTime(.10/h**.75+.62*Math.exp(-(((h-q)/.85)**2))/(1+.02*h),t+d*(i+.55)/path.length));cn(o,a,p,m)}
  const v=ctx.createOscillator(),vg=G(.12*g);v.frequency.value=5.2;v.start(t);v.stop(e);cn(v,vg);vg.connect(m.gain);const x=S(1.6);cn(m,x);to(x,.6)};
 // choir: saws through the mouth of a vowel, many throats a little out of tune
 const VW={a:[[640,1,60],[1080,.7,80],[2500,.32,130],[3300,.2,180]],o:[[420,1,50],[760,.55,70],[2400,.14,120]],u:[[330,1,45],[640,.28,70],[2300,.05,120]],e:[[480,1,60],[1750,.5,110],[2550,.35,130]]};
 D.choir=(t,ns,d,g=1,v='a',v2,att=.25)=>{const e=t+d+.7,m=G(),a=G(0);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*.42,t+att);a.gain.setValueAtTime(g*.42,t+Math.max(att,d-.15));a.gain.exponentialRampToValueAtTime(.001,e);
  ns.forEach((n,i)=>{for(let k=0;k<5;k++){const o=O('sawtooth',hz(n),t,e,(R()-.5)*30),l=O('sine',4.6+R()*1.4,t,e),lg=G(9+8*R()),p=P((R()-.5)*1.7);cn(l,lg);lg.connect(o.detune);cn(o,G(.085/Math.sqrt(ns.length)),p,m)}});
  const br=N(t,e);cn(br,F('bandpass',2600,.6),G(.012),m);VW[v].forEach(([f,q,bw],i)=>{const b=F('bandpass',f,f/bw*.55),w=VW[v2||v][i]||[f,0];if(v2){b.frequency.setValueAtTime(f,t+att);b.frequency.linearRampToValueAtTime(w[0],t+d)}cn(m,b,G(q*3.2),a)});cn(m,F('lowpass',300),G(.35),a);const x=S(1.5);cn(a,x);to(x,.75)};
 // big skins
 const skinB=G(1);to(cn(skinB,S(2.4)),.42);
 D.taiko=(t,g=1,n=36,p=0)=>{const o=O('sine',hz(n)*1.9,t,t+.9);o.frequency.exponentialRampToValueAtTime(hz(n),t+.07);const a=G(0);env(a.gain,t,.002,g*.75,.03,.62);const k=G(0),ns=N(t,t+.2);env(k.gain,t,.001,g*.5,.004,.09);cn(ns,F('bandpass',900,.7),k);const o2=O('triangle',hz(n)*2.7,t,t+.3),b=G(0);env(b.gain,t,.001,g*.34,.01,.17);cn(o2,b);const m=P(p);cn(o,a,m);k.connect(m);b.connect(m);m.connect(skinB)};
 // strings: short bows for the drive, tremolo for the fear
 D.bow=(t,n,d,g=1,p=0)=>{const e=t+d+.12,m=G();for(const c of[-9,0,8])cn(O('sawtooth',hz(n),t,e,c+3*R()),G(.16),m);const f=F('lowpass',900,1);f.frequency.setValueAtTime(3600,t);f.frequency.exponentialRampToValueAtTime(900,t+d);const a=G(0);env(a.gain,t,.012,g*.34,d*.25,d*.7);const q=P(p);cn(m,f,F('peaking',1300,1,5),a,q);to(q,.35)};
 D.trem=(t,ns,d,g=1,rate=13)=>{const e=t+d+.4,m=G();ns.forEach((n,i)=>{for(const c of[-11,9])cn(O('sawtooth',hz(n),t,e,c),G(.07),P(i%2?.6:-.6),m)});const v=O('triangle',rate,t,e),vg=G(.45),am=G(.55);cn(v,vg);vg.connect(am.gain);const a=G(0);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g*.5,t+d);a.gain.linearRampToValueAtTime(0,e);cn(m,F('highpass',300),F('lowpass',4200),am,a);to(a,.6)};
 D.toll=(t,n,g=1)=>{for(const[r,a,l]of[[.5,.5,5],[1,.8,4],[1.19,.5,3],[1.5,.35,2.6],[2,.5,2.2],[2.74,.3,1.4],[3.76,.2,.9],[5.4,.13,.5]]){const o=O('sine',hz(n)*r,t,t+l+.1),e=G(0);env(e.gain,t,.003,a*g*.22,0,l);cn(o,e);to(e,.6)}};
 D.hit=(t,n=26,g=1)=>{const o=O('sine',150,t,t+3);o.frequency.exponentialRampToValueAtTime(hz(n),t+.18);const a=G(0);env(a.gain,t,.002,g*.95,.25,2.2);const x=S(3);cn(o,a,x,G(.8));to(x,.1);const ns=N(t,t+3),b=G(0),f=F('lowpass',9000);f.frequency.exponentialRampToValueAtTime(200,t+2.2);env(b.gain,t,.001,g*.55,.02,1.9);cn(ns,f,b);to(b,.6)};
 // up: noise and a chord of saws that climb. The snare roll doubles on its way
 D.riser=(t,n,d,g=1,q=.107)=>{const e=t+d,ns=N(t,e),b=G(.0001),f=F('bandpass',300,1.4);f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(8500,e);b.gain.setValueAtTime(.002,t);b.gain.exponentialRampToValueAtTime(g*.5,e-.02);b.gain.linearRampToValueAtTime(0,e);cn(ns,f,b);to(b,.3);
  const m=G(),lf=F('lowpass',400,3),a=G(.0001);for(const[k,c]of[[0,-12],[0,11],[7,-6],[12,8],[12,-9]]){const o=O('sawtooth',hz(n+24+k),t,e,c);o.detune.setValueAtTime(c,t);o.detune.linearRampToValueAtTime(c+1200,e);cn(o,G(.1),m)}lf.frequency.setValueAtTime(300,t);lf.frequency.exponentialRampToValueAtTime(7000,e);a.gain.setValueAtTime(.004,t);a.gain.exponentialRampToValueAtTime(g*.42,e-.03);a.gain.linearRampToValueAtTime(0,e);cn(m,lf,a);to(a,.35);
  const T=d/q;for(let i=0;i<T;i++){const k=i/T,st=k<.5?4:k<.75?2:1;if(i%st)continue;D.snare(t+i*q,g*(.10+.30*k),k);if(k>.875)D.snare(t+(i+.5)*q,g*.3,k)}};
 D.snare=(t,g,k=0)=>{const a=G(0),ns=N(t,t+.2);env(a.gain,t,.001,g,.01,.11);cn(ns,F('highpass',900+2200*k),a);const o=O('triangle',185*(1+k),t,t+.12),b=G(0);env(b.gain,t,.001,g*.8,.004,.07);cn(o,b);to(a,.25);to(b,.2)};
 D.suck=(t,d,g=1)=>{const ns=N(t,t+d),b=G(.0001),f=F('lowpass',300);f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(12000,t+d);b.gain.setValueAtTime(.001,t);b.gain.exponentialRampToValueAtTime(g*.6,t+d-.01);b.gain.linearRampToValueAtTime(0,t+d);cn(ns,f,b);to(b,.1)};
 // horns: they scoop up into the note, open wide and rasp when they are loud
 const hornB=G(1);to(cn(hornB,S(3.2),F('peaking',1250,.9,4),F('highpass',90)),.5);
 D.horn=(t,n,d,g=1)=>{const e=t+d+.16,m=G(),f=F('lowpass',400,1.2);f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(1500+1900*g,t+.07);f.frequency.exponentialRampToValueAtTime(1100+500*g,t+Math.max(.1,d));for(const c of[-9,0,8]){const o=O('sawtooth',hz(n),t,e);o.detune.setValueAtTime(c-90,t);o.detune.linearRampToValueAtTime(c,t+.05);if(d>.4){const l=O('sine',5.1,t,e),lg=G(0);lg.gain.setValueAtTime(0,t+.2);lg.gain.linearRampToValueAtTime(16,t+d);cn(l,lg);lg.connect(o.detune)}cn(o,G(.26),m)}
  const a=G(0);env(a.gain,t,.018,g*.46,Math.max(.01,d*.75),d*.2+.12);cn(m,f,a,hornB)};
 D.stab=(t,ns,d,g=1)=>{for(const n of ns)D.horn(t,n,d,g*.7)};
 // the floor gives way, and something made of iron hits it
 D.slam=(t,n,g=1)=>{D.hit(t,n,g*.75);for(const[f,a,l]of[[211,.5,.5],[347,.45,.9],[523,.35,.6],[811,.3,1.1],[1390,.22,.5],[2230,.16,.35]]){const o=O('square',f,t,t+l+.1,-20),e=G(0);env(e.gain,t,.001,a*g*.16,.005,l);cn(o,F('bandpass',f,6),e);to(e,.7)}D.snare(t,g*.55,0)};
 // it screams
 D.siren=(t,n,d,g=1)=>{const e=t+d,m=G(),a=G(.0001);for(const k of[0,6,12.15]){const o=O('sawtooth',hz(n+k),t,e+.1);o.frequency.exponentialRampToValueAtTime(hz(n+k+12),e);cn(o,G(.12),m)}a.gain.setValueAtTime(.003,t);a.gain.exponentialRampToValueAtTime(g*.4,e-.03);a.gain.linearRampToValueAtTime(0,e);cn(m,F('bandpass',1500,.6),S(5),a);to(a,.6)};
 D.heart=(t,g=1)=>{for(const[o,v]of[[0,1],[.24,.7]])D.taiko(t+o,g*v,26)};
 return D}
/* The score over a song: one bar at a time. st 1: it has seen you. st 2: it is angry. st 3: nothing is held back. n: root of the song in the octave 26 to 38.
   Everybody plays one theme, four bars long, answered by four more. It starts in the horns alone and ends with all of them. */
const TH=[[0,6,0],[6,2,7],[8,8,8],[16,6,8],[22,2,5],[24,4,3],[28,4,1],[32,6,0],[38,2,7],[40,8,12],[48,6,11],[54,2,12],[56,4,14],[60,4,11],[64,6,12],[70,2,7],[72,8,15],[80,6,13],[86,2,12],[88,4,8],[92,4,5],[96,4,7],[100,4,8],[104,4,12],[108,4,15],[112,8,13],[120,4,11],[124,4,8]],
 HM=[[0,3,7],[1,5,8],[0,3,8],[-1,2,7],[0,3,7],[1,5,8],[0,3,8],[1,5,11]];
function bossBar(D,t,q,b,st,n){const B=q*16,k=b%8,r=n+12,H=HM[k],ph=TH.filter(e=>e[0]>=k*16&&e[0]<k*16+16);
 // the theme
 for(const[s,l,p]of ph){const T=t+(s-k*16)*q,d=l*q*.94;D.horn(T,r+p,d,st>2?1:.95);D.horn(T,r+p-12,d,.8);if(st>1)D.choir(T,[r+12+p],d,.62,'a',l>5?'o':'a',.03);if(st>2)D.horn(T,r+12+p,d,.55)}
 // the ground
 if(k%4==0||st>1&&k%2==0||st>2){D.slam(t,n,st>2?.9:1);D.braam(t,n+(k%4==1?1:k%4==3?-1:0),B*(st>2?.8:1.5),st>2?.7:.9)}
 if(st>1&&k%2){D.braam(t+B*.5,n+H[0]+(k==7?6:0),B*.45,.75);D.slam(t+B*.5,n,.6)}
 D.choir(t,H.map(x=>r+12+x),B*.98,st==1?.42:.6,st==1?'u':'o',st==1?'o':'a',st==1?.3:.06);if(st>2)D.choir(t,H.map(x=>r+24+x),B*.98,.45,'a','a',.05);
 if(st==1&&k%4==0)D.over(t,r,B*4,.7,k?[6,9,8,12,11,9,7,4]:[4,6,9,8,10,12,9,6]);
 // the skins: a slow march, a fast one, a stampede
 const T=st==1?[[0,1],[7,.45],[8,.8],[14,.5],[15,.6]]:st==2?[[0,1],[3,.6],[4,.8],[6,.7],[8,1],[11,.6],[12,.85],[14,.75],[15,.6]]:[[0,1],[1,.5],[2,.7],[3,.6],[4,1],[6,.8],[7,.6],[8,1],[9,.5],[10,.75],[11,.6],[12,1],[13,.65],[14,.85],[15,.8]];
 for(const[s,g]of T)D.taiko(t+s*q,g*(st==1?.95:.85),s%8?r-3-(s%3):r-7,((s*5)%7-3)*.13);if(k%4==3)for(let i=0;i<8;i++)D.taiko(t+(12+i*.5)*q,.4+.08*i,r+(i>>1),(i%2?.6:-.6));
 // the strings saw at it
 if(st>1)for(let s=0;s<16;s++){const o=H[[0,0,1,0,2,0,1,0,0,2,0,1,2,1,2,1][s]]+(s%8>5?12:0);D.bow(t+s*q,r+12+o,q*.8,(s%4?.7:1)*(st>2?1.15:.95),s%2?.5:-.5)}
 if(st>2)for(const s of[3,6,11,14])D.stab(t+s*q,H.map(x=>r+x),q*1.4,.9);
 if(st>2&&k%2==0)D.toll(t,r+24,1);if(k==3||k==7){D.trem(t,[r+24+H[0],r+24+H[1],r+25+H[2]],B,.55+.2*st);if(st>1)D.siren(t+B*.25,r+12,B*.74,.5+.1*st)}}
/* The pieces. L: how many bars until it lands (or how long the loop is), then its tail. q: a sixteenth, n: the root of the song, m: the root of the next one. */
const loop=st=>({L:8,loop:1,tail:4.8,f:(D,q,n,m,b)=>{for(let i=0;i<2;i++)bossBar(D,i*q*16,q,b+i,st,n)}}),DRROOT={gravel:28,night:33,gravity:29,nitro:28,theme:30},DRAMA={bank:new Map(),busy:0,
 P:{
  // a big boss arrives. The song has just lost its power: a heart in the dark, then three steps, each one closer, and a breath of nothing
  in:{L:4,tail:0,f(D,q,n){const B=q*16,o=D.out.gain,r=n+12;o.setValueAtTime(.9,0);o.linearRampToValueAtTime(.38,B*.45);o.setValueAtTime(.42,B-q*.3);o.linearRampToValueAtTime(.8,B-q*.1);o.setValueAtTime(.8,B*1.9);o.linearRampToValueAtTime(1.05,B*3);o.setValueAtTime(1.05,B*4-q*2);o.linearRampToValueAtTime(0,B*4-q*1.6);
   D.over(q*4,r,B*2.6,.75,[3,4,6,9,8,12,10,16]);D.heart(q*8,.8);D.heart(q*14,.6);D.slam(B,n,.9);D.braam(B,n,B*.8,.8);D.heart(B+q*10,.9);D.slam(B*2,n,1);D.braam(B*2,n+1,B*.8,1);D.choir(B*2,[r+12,r+13,r+19],B*.95,.6,'u','a',.5);D.taiko(B*2+q*8,.9);D.taiko(B*2+q*11,.8);D.taiko(B*2+q*14,.9);
   D.slam(B*3,n,1.1);D.braam(B*3,n+6,B*.85,1.15);D.choir(B*3,[r+18,r+19,r+24,r+25],q*13,.9,'o','a',.1);D.siren(B*3,r+12,q*14,1);D.trem(B*2,[r+24,r+25,r+30],B*1.85,.9,15);for(let i=0;i<28;i++)D.taiko(B*3+i*q*.5,.35+.02*i,r-5+(i%3),i%2?.5:-.5)}},
  // the next stage: a stop, a scream, and on
  turn:{L:1,tail:0,f(D,q,n){const B=q*16,o=D.out.gain,r=n+12;o.setValueAtTime(1,0);o.setValueAtTime(1,B-q*1.6);o.linearRampToValueAtTime(0,B-q*1.2);D.slam(0,n,1.1);D.braam(0,n+1,B*.7,1);D.choir(0,[r+13,r+18,r+24,r+25],B*.85,.9,'o','a',.08);D.siren(q*2,r+12,B-q*4,1);for(let i=0;i<24;i++)D.taiko(q*(4+i*.42),.3+.03*i,r-4+(i%4),i%2?.6:-.6)}},
  // it gets up again
  rise:{L:2,tail:0,f(D,q,n){const B=q*16,o=D.out.gain,r=n+12;o.setValueAtTime(.5,0);o.linearRampToValueAtTime(.75,B*1.95);D.over(0,r,B*2,.8,[3,3,4,6,8,11,14,18]);D.heart(q*8,.7);D.heart(B+q*2,.9);D.choir(B*.4,[r+12,r+13,r+19],B*1.45,.65,'u','a',1.6);D.trem(B*.4,[r+24,r+25,r+30],B*1.5,.8,15);D.riser(B,n,B*.97,.5,q)}},
  s1:loop(1),s2:loop(2),s3:loop(3),
  hit:{L:0,tail:3.6,f(D,q,n){D.out.gain.value=.8;D.hit(0,n,.9)}},
  end:{L:0,tail:6,f(D,q,n){D.out.gain.value=.85;const r=n+12;D.slam(0,n,1.2);D.braam(0,n,3.4,1,1);D.choir(0,[r+12,r+16,r+19,r+24],3,.8,'a','o',.02);D.toll(0,r+12,1);D.slam(.9,n,.5)}},
  // the warp: everything climbs for four bars, half a beat of nothing, and the next song lands on its drop
  climb:{L:4,tail:4,f(D,q,n,m){const r=q*64,o=D.out.gain;o.setValueAtTime(.5,0);o.setValueAtTime(.8,r-.02);D.riser(0,m-1,r-.44,.62,q);D.over(0,m+12,r,.5,[4,6,8,10,12,14,16,18]);D.choir(r/2,[m+24,m+27,m+31],r/2-.5,.5,'u','a',1.5);D.suck(r-.44,.42,.6);D.hit(r,m,.8);D.braam(r,m,1.8,.42)}},
  // the jump cut, when a song is skipped
  cut:{L:2,tail:4,f(D,q,n,m){const r=q*32;D.out.gain.value=.58;D.riser(0,m,q*28,.42,q);D.suck(q*24,q*8,.5);D.toll(q*28,m+24,.6);D.hit(r,m,.9);D.braam(r,m,2.4,.5,1)}}},
 key:(k,a,b)=>k+':'+a+(b?'>'+b:''),get:(k,a,b)=>DRAMA.bank.get(DRAMA.key(k,a,b)),
 async make(k,a,b){const X=DRAMA,id=X.key(k,a,b);if(X.busy||X.bank.has(id))return;X.busy=1;X.bank.set(id,null);const p=X.P[k],q=60/OSTS[a].bpm/4,L=p.L*16*q,sr=p.loop?24000:32000;
  try{let r;const render=(len,b)=>{const c=new OfflineAudioContext(2,Math.ceil((len+p.tail)*sr),sr),D=dramaDesk(c,c.destination);p.f(D,q,DRROOT[a],DRROOT[b0||a],b);return c.startRendering()},b0=b;
   // a loop is made two bars at a time, which is far less work. What rings on past its end is laid under its beginning
   if(p.loop){const n=Math.round(L*sr);r=TUNE.ctx().createBuffer(2,n,sr);for(let k=0;k<8;k+=2){const x=await render(L/4,k),o=Math.round(k/8*L*sr);for(let ch=0;ch<2;ch++){const d=x.getChannelData(ch),y=r.getChannelData(ch);for(let i=0;i<d.length;i++)y[(o+i)%n]+=d[i]}if(!X.bank.has(id))break}}else r=await render(L,0);
   X.bank.set(id,{b:r,L})}catch(e){X.err=e.message}X.busy=0},
 // only what belongs to these songs stays
 keep(...s){for(const id of DRAMA.bank.keys())if(!s.includes(id.split(':')[1].split('>')[0]))DRAMA.bank.delete(id)}};
