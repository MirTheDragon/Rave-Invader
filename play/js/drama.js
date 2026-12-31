/* ---------- THE DRAMA ----------
   The bridges between two songs, and the choir that stands behind the song when a big boss is there, in the key and at the speed of the song that plays. Like the songs it is all code: each piece is baked once, on a thread of its own, some time before it is needed. */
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
 D.toll=(t,n,g=1)=>{for(const[r,a,l]of[[.5,.5,5],[1,.8,4],[1.19,.5,3],[1.5,.35,2.6],[2,.5,2.2],[2.74,.3,1.4],[3.76,.2,.9],[5.4,.13,.5]]){const o=O('sine',hz(n)*r,t,t+l+.1),e=G(0);env(e.gain,t,.003,a*g*.22,0,l);cn(o,e);to(e,.6)}};
 D.hit=(t,n=26,g=1)=>{const o=O('sine',150,t,t+3);o.frequency.exponentialRampToValueAtTime(hz(n),t+.18);const a=G(0);env(a.gain,t,.002,g*.95,.25,2.2);const x=S(3);cn(o,a,x,G(.8));to(x,.1);const ns=N(t,t+3),b=G(0),f=F('lowpass',9000);f.frequency.exponentialRampToValueAtTime(200,t+2.2);env(b.gain,t,.001,g*.55,.02,1.9);cn(ns,f,b);to(b,.6)};
 // up: noise and a chord of saws that climb. The snare roll doubles on its way
 D.riser=(t,n,d,g=1,q=.107)=>{const e=t+d,ns=N(t,e),b=G(.0001),f=F('bandpass',300,1.4);f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(8500,e);b.gain.setValueAtTime(.002,t);b.gain.exponentialRampToValueAtTime(g*.5,e-.02);b.gain.linearRampToValueAtTime(0,e);cn(ns,f,b);to(b,.3);
  const m=G(),lf=F('lowpass',400,3),a=G(.0001);for(const[k,c]of[[0,-12],[0,11],[7,-6],[12,8],[12,-9]]){const o=O('sawtooth',hz(n+24+k),t,e,c);o.detune.setValueAtTime(c,t);o.detune.linearRampToValueAtTime(c+1200,e);cn(o,G(.1),m)}lf.frequency.setValueAtTime(300,t);lf.frequency.exponentialRampToValueAtTime(7000,e);a.gain.setValueAtTime(.004,t);a.gain.exponentialRampToValueAtTime(g*.42,e-.03);a.gain.linearRampToValueAtTime(0,e);cn(m,lf,a);to(a,.35);
  const T=d/q;for(let i=0;i<T;i++){const k=i/T,st=k<.5?4:k<.75?2:1;if(i%st)continue;D.snare(t+i*q,g*(.10+.30*k),k);if(k>.875)D.snare(t+(i+.5)*q,g*.3,k)}};
 D.snare=(t,g,k=0)=>{const a=G(0),ns=N(t,t+.2);env(a.gain,t,.001,g,.01,.11);cn(ns,F('highpass',900+2200*k),a);const o=O('triangle',185*(1+k),t,t+.12),b=G(0);env(b.gain,t,.001,g*.8,.004,.07);cn(o,b);to(a,.25);to(b,.2)};
 D.suck=(t,d,g=1)=>{const ns=N(t,t+d),b=G(.0001),f=F('lowpass',300);f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(12000,t+d);b.gain.setValueAtTime(.001,t);b.gain.exponentialRampToValueAtTime(g*.6,t+d-.01);b.gain.linearRampToValueAtTime(0,t+d);cn(ns,f,b);to(b,.1)};
 return D}
/* The pieces. L: how many bars until it lands (or how long the loop is), then its tail. q: a sixteenth, n: the root of the song, m: the root of the next one. */
const DRROOT={gravel:28,night:33,gravity:29,nitro:28,theme:30},DRAMA={bank:new Map(),busy:0,
 P:{
  // a big boss: the song goes on as it is, and far behind it a choir holds its breath. Only root, fifth and octave, so that it fits whatever the song does
  choir:{L:8,loop:1,tail:4.8,f(D,q,n,m,b){const B=q*16,r=n+24;for(let i=0;i<2;i++){const k=(b+i)%8;if(k%2==0){const V=[[0,7,12],[0,7,14],[0,7,12],[-5,7,12]][k>>1];D.choir(i*B,V.map(x=>r+x),B*1.96,.62,'u',k%4?'a':'o',B*.55)}if(k==7)D.choir(i*B,[r+19,r+24],B*.9,.30,'o','a',B*.4)}}},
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
