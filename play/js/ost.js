/* ---------- THE SONGS ----------
   Five songs, written and played in code, so they weigh a few kilobytes. Every sound is made on the device: ostDesk() holds the instruments,
   makeOst() writes the notes. In the game each different note is baked once into a small sound (OSTP below), so a phone only has to mix. */
// sw, swp: swing, how late every second sixteenth comes (swp for straight psytrance parts). wide: how far apart the two bass amplifiers stand.
// eq: 42 Hz, 115 Hz, 2.8 kHz, 8 kHz. lv: kick, bass, drums, music, acid. b3: bottom, middle and bite of the bass. kick: hold and fall of its body
const OSTS={
 theme:{sw:0.10,swp:0.10,wide:.55,bpm:140,eq:[-6,6.3,1.5,3.5],lv:[1.16,1.0,1.95,1.7,2.15],b3:[.62,.82,.45],dirt:0.66,knock:.85,lead:.15,arp:2.2,kick:[.052,.042],lo:.05,dk:.115,out:.76},
 nitro:{sw:0.13,swp:0.13,wide:.55,bpm:168,eq:[-6,6.8,1.5,3],lv:[1.25,.92,1.6,1.2,2.2],b3:[.62,.82,.45],dirt:0.69,knock:.85,lead:.19,arp:1.7,kick:[.036,.032],lo:.04,dk:.095,out:.74},
 gravity:{sw:0.20,swp:0.08,wide:.55,bpm:144,eq:[-8.5,7.5,1.5,1],lv:[1.16,.98,1.75,1.7,1.6],b3:[.62,.82,.45],dirt:0.69,knock:.85,lead:.16,arp:2.6,kick:[.070,.062],lo:.18,dk:.12,out:.76},
 gravel:{sw:0.24,swp:0.24,wide:.55,bpm:132,eq:[-6,6.3,1.5,2.5],lv:[1.21,1.02,1.9,1.35,1.5],b3:[.62,.82,.45],dirt:0.62,knock:.85,lead:.16,arp:2,kick:[.060,.060],lo:.16,dk:.13,out:.76},
 night:{sw:0.18,swp:0.18,wide:.55,bpm:138,eq:[-6,6.3,1.5,2.5],lv:[1.21,1.02,1.7,1.3,1.5],b3:[.62,.82,.45],dirt:0.69,knock:.85,lead:.16,arp:2.2,kick:[.060,.050],lo:.06,dk:.13,out:.76}};
function ostDesk(ctx,dest,C,R,solo){
 const q=60/C.bpm/4,hz=n=>440*2**((n-69)/12),rn=(a,b)=>a+(b-a)*R(),pk=a=>a[Math.floor(R()*a.length)];
 const G=(v=1)=>{const g=ctx.createGain();g.gain.value=v;return g},cn=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[n.length-1]};
 const F=(type,f,Q=.7,g=0)=>{const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=Q;x.gain.value=g;return x};
 const Sh=(k,o='4x')=>{const w=ctx.createWaveShaper(),c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}w.curve=c;w.oversample=o;return w};
 const P=x=>{const p=ctx.createStereoPanner();p.pan.value=x;return p};
 const O=(type,f,t,d,det=0)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.start(t);o.stop(t+d+.05);return o};
 const E=(t,a,d,g)=>{const v=ctx.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(g*.001,t+a+d);v.gain.linearRampToValueAtTime(0,t+a+d+.02);return v};
 // a held note: up, stay, down
 const H=(t,a,d,r,g)=>{const v=ctx.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.setValueAtTime(g,Math.max(t+a,t+d-r));v.gain.linearRampToValueAtTime(0,t+d);return v};
 const nb=ostDesk.nb&&ostDesk.nb.sampleRate==ctx.sampleRate?ostDesk.nb:ostDesk.nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);if(!nb.ok){nb.ok=1;const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
 const N=(t,d)=>{const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;s.start(t,R()*1.5);s.stop(t+d+.05);return s};
 // the desk
 const bake=solo=='bake',LV=C.lv,bus={},duckL=G(),duck=G(),dyn=G();for(const k of['kick','low','drum','mus','acid'])bus[k]=G(1);
 const mg=bake&&ctx.createChannelMerger(5),two=(n,c)=>{const p=ctx.createChannelSplitter(2);n.channelCount=2;n.channelCountMode='explicit';n.connect(p);p.connect(mg,0,c);p.connect(mg,1,c+1)};
 if(bake){mg.connect(dest);two(bus.low,0);const o=G();two(o,2);for(const k of['kick','drum','mus','acid'])bus[k].connect(o)}
 const lowD=cn(G(1.1),Sh(2.2),F('lowpass',5200),bus.low),lowIn=G(1),B3=C.b3,body=F('highpass',62,.8);
 cn(lowIn,F('lowpass',105,.7),Sh(1.6),G(B3[0]),bus.low);cn(lowIn,body,Sh(5),F('peaking',150,.8,4),F('lowpass',1300,.7),G(B3[1]),bus.low);cn(lowIn,Sh(2.4),F('highpass',300),F('lowpass',6000),G(B3[2]),bus.low);
 const crush=(k,st)=>{const w=ctx.createWaveShaper(),c=new Float32Array(4097);for(let i=0;i<4097;i++){const x=i/2048-1,y=Math.tanh(k*(x+.06))-Math.tanh(k*.06);c[i]=.72*y+.28*Math.round(y*st)/st}w.curve=c;w.oversample='4x';return w};
 const duckD=G(),yoy=[],dirt=[-1,1].map(e=>{const i=G(1),y=F('peaking',900,1.6,9);yoy.push(y);cn(i,F('highpass',85,.8),F('peaking',e<0?210:260,.9,5),crush(C.grit||13,e<0?11:9),y,F('peaking',e<0?430:580,.9,6.5),F('peaking',e<0?2100:2900,1.1,4),F('lowpass',e<0?4600:5400,.8),F('highpass',150,.7),G(C.dirt),P((C.wide||.8)*e),duckD);return i});cn(duckD,bus.low);
 // a second, broken amplifier behind both: it folds the wave back on itself. Closed most of the time
 const fold=(()=>{const w=ctx.createWaveShaper(),c=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*2.6;c[i]=.6*Math.sin(x*Math.PI)+.4*Math.sign(x)*Math.min(1,Math.abs(x)*1.4)}w.curve=c;w.oversample='4x';return w})(),grindG=G(0);cn(duckD,G(1.5),fold,F('highpass',170,.7),F('peaking',1300,.8,4),F('lowpass',5200,.8),grindG,bus.low);
 const acidIn=G(1.5);cn(acidIn,Sh(4),F('highpass',170),G(.42),bus.acid);
 const gtrIn=G(1);cn(gtrIn,F('highpass',95),Sh(14),F('peaking',1700,.9,5),F('lowpass',5600,.8),F('highpass',110),G(.30),bus.mus);
 const leadIn=G(1);const leadOut=cn(leadIn,F('lowpass',8200),F('highpass',420),F('highshelf',3600,.7,7),G(C.lead));leadOut.connect(bus.mus);
 const growlIn=G(1);cn(growlIn,Sh(7),F('peaking',170,.8,5),F('lowpass',7600),F('highpass',75),G(.46),bus.low);
 const echo=G(1),rev=G(1);if(bake){echo.channelCount=1;echo.channelCountMode='explicit';echo.connect(mg,0,4)}
 const send=(n,e,r)=>{if(e)cn(n,G(e),echo);if(r)cn(n,G(r),rev)};
 const AR=C.arp,CH=.62;
 const [KH,KD]=C.kick,LO=C.lo;
 // the amplifiers' share of a bass note. pw: with the fifth, like a down-tuned guitar. The honk in the middle falls or rises with every note
 const rip=(t,n,d,g,pw,up)=>{while(n>45)n-=12;for(let e=0;e<2;e++){const v=H(t,.0015,d,.010,g*.42);for(const[o,c,k]of pw?[[0,8,1],[7,5,.8],[12,-7,.8],[0,-15,.6]]:[[0,9,1],[12,-6,.9],[12,16,.5]])cn(O('sawtooth',hz(n+o),t,d,e?c:-c),G(k),v);cn(N(t,d),F('bandpass',1400,.8),G(.16),v);v.connect(dirt[e]);
  const f=yoy[e].frequency,a=e?1.18:1;f.setValueAtTime((up?420:2300)*a,t);f.exponentialRampToValueAtTime((up?2500:480)*a,t+Math.min(d,.22))}};
 return{
  grind(t,h){grindG.gain.setValueAtTime(h*1.45,t)},
  conga(t,f,g,mute,p){const o=O('sine',f*1.35,t,.3);o.frequency.setTargetAtTime(f,t,.012);const y=P(p);cn(o,E(t,.001,mute?.07:.20,g),y);cn(O('triangle',f*2.3,t,.1),E(t,.001,.05,g*.5),y);cn(N(t,.02),F('bandpass',2300,1),E(t,.0005,.016,g*.9),y);y.connect(bus.drum);send(y,0,.12)},
  rim(t,g){const y=P(-.35);cn(O('triangle',1720,t,.05),E(t,.0005,.035,g),y);cn(O('square',860,t,.05),F('highpass',700),E(t,.0005,.022,g*.5),y);y.connect(bus.drum);send(y,.12,.2)},
  shake(t,g,p){cn(N(t,.07),F('bandpass',7200,1.1),H(t,.014,.055,.035,g),P(p),bus.drum)},
  kick(t,g=1,root=46){const o=O('sine',1400,t,.3);o.frequency.setTargetAtTime(root,t,.0105);
   {const v=G(0);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(1.45*g,t+.0008);v.gain.setValueAtTime(1.45*g,t+KH);v.gain.setTargetAtTime(0,t+KH,KD);cn(o,v,Sh(2.1,'2x'),G(.80),bus.kick);const u=O('triangle',330,t,.14);u.frequency.setTargetAtTime(root*2.05,t,.016);cn(u,E(t,.001,Math.min(.12,KH+KD*1.4),1.25*g),Sh(2.4,'2x'),F('highpass',70),G(.70),bus.kick);const k=O('triangle',2600,t,.09);k.frequency.setTargetAtTime(430,t,.0105);cn(k,E(t,.0004,.075,1.9*g),Sh(3,'2x'),F('highpass',260),G(C.knock),bus.kick)};cn(N(t,.01),F('highpass',3200),E(t,.0004,.009,.5*g),bus.kick);
   },
  bass(t,n,acc=0,open=.2,d=.085,g=1){const f=F('lowpass',300,5);f.frequency.setValueAtTime(420+open*3000+acc*900,t);f.frequency.exponentialRampToValueAtTime(230+open*300,t+d);const v=E(t,.0015,d+.015,(.62+acc*.12)*g);O('sawtooth',hz(n),t,d+.05).connect(f);const s=O('square',hz(n),t,d+.05,6);cn(s,G(.35),f);cn(f,v);cn(O('sine',hz(n),t,d+.05),G(.85),v);v.connect(lowIn);rip(t,n,d*1.02,.82*g+.2*open,0,acc)},
  sub(t,n,d,g=.8,from=0){const o=O('sine',hz(n+from),t,d);if(from)o.frequency.exponentialRampToValueAtTime(hz(n),t+.09);cn(o,H(t,.004,d,.05,g*.8),lowD);cn(o,H(t,.004,d,.05,g*.22),bus.low)},
  reese(t,n,d,g=.5,c0=500,c1=1800){const f=F('lowpass',c0,3);f.frequency.setValueAtTime(c0,t);f.frequency.exponentialRampToValueAtTime(c1,t+d*.6);f.frequency.exponentialRampToValueAtTime(c0,t+d);for(const c of[-17,0,15])O('sawtooth',hz(n),t,d,c).connect(f);cn(O('sine',hz(n),t,d),G(1.1),f);cn(f,H(t,.004,d,.02,g*.55),lowIn);rip(t,n,d,g*1.15,d>q*1.2,R()<.4)},
  // a held, fat bass note for riffs: two saws and a square, the filter bites and lets go
  fat(t,n,d,g=.6,c0=1400,c1=260,Q=5,from=0){const f=F('lowpass',c0,Q);f.frequency.setValueAtTime(c0,t);f.frequency.exponentialRampToValueAtTime(c1,t+Math.min(d,.26));const v=H(t,.002,d,.012,g*.72);for(const[ty,c,k]of[['sawtooth',-6,.7],['sawtooth',7,.7],['square',0,.45]]){const o=O(ty,hz((from||n)),t,d,c);if(from)o.frequency.exponentialRampToValueAtTime(hz(n),t+.05);cn(o,G(k),f)}cn(f,v);cn(O('sine',hz(n),t,d),G(.8),v);v.connect(lowIn);rip(t,n,d,g*1.05,d>q*1.2,from||R()<.25)},
  // rave stab: a whole chord struck as one sound
  stab(t,ns,d,g,c0=4200,p=0){const f=F('lowpass',c0,2.5);f.frequency.setValueAtTime(c0,t);f.frequency.exponentialRampToValueAtTime(c0*.18,t+d+.08);const v=E(t,.0015,d+.06,g);for(const n of ns){for(const c of[-11,9])O('sawtooth',hz(n),t,d+.12,c).connect(f);cn(O('square',hz(n+12),t,d+.12,4),G(.35),f)}const x=cn(f,F('highpass',260),v,P(p));x.connect(bus.mus);send(x,.32,.22)},
  organ(t,ns,d,g){const v=H(t,.003,d,.03,g);for(const n of ns)for(const[k,a]of[[1,1],[2,.6],[3,.42],[4,.18],[6,.12]])cn(O('sine',hz(n)*k,t,d),G(a),v);cn(N(t,.008),F('highpass',2500),E(t,.0005,.007,g*.8),bus.mus);const x=cn(v,Sh(1.8,'2x'),F('highpass',220),G(.8));x.connect(bus.mus);send(x,.18,.2)},
  // hoover: a saw choir that swoops into its note
  hoov(t,n,d,g){const v=H(t,.01,d,.05,g*.3),f=F('lowpass',3600,1.5);for(const[c,o]of[[-24,0],[-8,0],[11,0],[26,0],[0,-12],[14,12]]){const w=O(o==-12?'square':'sawtooth',hz(n+o-5),t,d,c);w.frequency.exponentialRampToValueAtTime(hz(n+o),t+.09);w.connect(f)}const x=cn(f,F('highpass',240),v);x.connect(leadIn);send(x,.2,.3)},
  // a talking bass: two throats that move from one vowel to the next
  growl(t,n,d,g,rate,vs){const VO={a:[820,1250],o:[430,780],e:[430,1950],i:[290,2500],u:[320,620]},v=H(t,.004,d,.025,g),x=G(.5);O('sawtooth',hz(n),t,d,-5).connect(x);O('square',hz(n),t,d,6).connect(x);cn(O('sawtooth',hz(n+12),t,d,3),G(.5),x);
   const f1=F('bandpass',600,4.5),f2=F('bandpass',1200,5.5),st=rate;let k=0;for(let u=0;u<d;u+=st,k++){const w=VO[vs[k%vs.length]];f1.frequency.setTargetAtTime(w[0],t+u,st*.22);f2.frequency.setTargetAtTime(w[1],t+u,st*.22)}
   cn(x,f1,G(1.6),v);cn(x,f2,G(1.5),v);cn(x,F('lowpass',240),G(.5),v);v.connect(growlIn);rip(t,n,d,g*.8,d>q*1.5,1);cn(O('sine',hz(n),t,d),H(t,.004,d,.03,g*.42),bus.low)},
  acid(t,n,acc,cut,from,d,g=1,sq){const o=O(sq?'square':'sawtooth',hz(from||n),t,d);if(from)o.frequency.exponentialRampToValueAtTime(hz(n),t+.045);const f=F('lowpass',cut,15+acc*5),f2=F('lowpass',cut*2.2,1);f.frequency.setValueAtTime(Math.min(9500,cut*(1.9+acc*2.4)),t);f.frequency.exponentialRampToValueAtTime(Math.max(180,cut*.5),t+d);f2.frequency.value=Math.min(12000,cut*5);const v=E(t,.002,d,(.24+acc*.13)*g);cn(o,f,f2,v,acidIn);send(v,.28,.05)},
  arp(t,n,g,p,cut,d=.1){const f=F('lowpass',cut,6);f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*.22,t+d);O('sawtooth',hz(n),t,d+.05,-6).connect(f);cn(O('square',hz(n),t,d+.05,7),G(.6),f);const x=cn(f,E(t,.0015,d+.03,g*AR),F('highpass',380),P(p));x.connect(bus.mus);send(x,.42,.12)},
  bell(t,n,g,p){const m=O('sine',hz(n)*3.01,t,.2),mg=G(0);mg.gain.setValueAtTime(hz(n)*3,t);mg.gain.exponentialRampToValueAtTime(1,t+.13);const o=O('sine',hz(n),t,.3);m.connect(mg);mg.connect(o.frequency);const x=cn(o,E(t,.0015,.24,g),P(p));x.connect(bus.mus);send(x,.5,.25)},
  // the main synth. dv: how hard it is driven. 0 a dry pluck, 1 warm, 2 growling with a fifth under it, 3 torn apart. The mouth moves another way each time
  lead(t,n,d,g=1,from=0,dv=1){const v=H(t,.004,d,.022,.34*g),[k,a,b,pk0,lv]=[[1.5,3400,900,1300,1.25],[4,900,3600,1700,.92],[10,4600,800,950,.74],[17,520,5600,2300,.60]][dv],T=Math.min(d,dv==3?.20:.13),f=F('lowpass',a,dv?5:3);f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+T);
   const L=[['sawtooth',-9,0,1],['sawtooth',10,0,1],['square',0,-12,.45]];if(dv>1)L.push(['sawtooth',4,-5,.55],['sawtooth',-14,12,.4]);for(const[ty,dt,oc,w]of L){const o=O(ty,hz((from||n)+oc),t,d,dt);if(from)o.frequency.exponentialRampToValueAtTime(hz(n+oc),t+.05);if(d>.24){const l=O('sine',5.8,t,d),lg=G(0);lg.gain.setValueAtTime(0,t+.12);lg.gain.linearRampToValueAtTime(20,t+d);l.connect(lg);lg.connect(o.detune)}cn(o,G(w*.8),v)}
   const w=ctx.createWaveShaper(),c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,y=Math.tanh(k*(x+.07*dv))-Math.tanh(k*.07*dv);c[i]=dv==3?.55*y+.45*Math.sin(x*7.5)*Math.min(1,Math.abs(x)*5):y}w.curve=c;w.oversample='4x';const x=cn(v,f,w,F('peaking',pk0,1.5,6+dv),G(lv*.82));x.connect(leadIn);send(x,.16,.11)},
  chord(t,ns,d,g,c0,c1,r=.03){const f=F('lowpass',c0,1.2);f.frequency.setValueAtTime(c0,t);f.frequency.exponentialRampToValueAtTime(c1,t+d);const v=H(t,Math.min(.01,d*.2),d,Math.min(r,d*.5),g*CH);for(const n of ns)for(const[c,p]of[[-13,-.7],[0,0],[12,.7]])cn(O('sawtooth',hz(n),t,d,c),P(p),f);const x=cn(f,F('highpass',210),v);x.connect(bus.mus);send(x,.15,.35)},
  gtr(t,n,d,g=1){const v=H(t,.002,d,.012,.36*g);for(const k of[0,7,12])for(const c of[-7,6])O('sawtooth',hz(n+k),t,d,c).connect(v);cn(N(t,.012),F('bandpass',2500,1),E(t,.001,.01,.35*g),gtrIn);v.connect(gtrIn);send(v,0,.04)},
  vox(t,n,d,w,g=.5,p=0){const VO={ah:[760,1200,2700],oh:[460,820,2600],ey:[430,2050,2800],hu:[330,900,2400]}[w],v=H(t,.008,d,.04,g),o=O('sawtooth',hz(n-3),t,d),o2=O('sawtooth',hz(n-3),t,d,14);for(const x of[o,o2])x.frequency.exponentialRampToValueAtTime(hz(n),t+.05);const y=P(p);VO.forEach((f,i)=>{const b=F('bandpass',f,[7,9,9][i]);o.connect(b);o2.connect(b);cn(b,G([1.6,1.3,.7][i]),v)});cn(N(t,.03),F('highpass',2600),E(t,.001,.028,.25*g),y);cn(v,y);y.connect(bus.mus);send(y,.35,.25)},
  hat(t,g,p=0,d=.026){cn(N(t,d),F('peaking',6000,1,5),F('highpass',5600,.9),F('lowpass',12500),E(t,.0006,d,g*1.25),P(p),bus.drum)},
  open(t,g,d=.095){cn(N(t,d),F('highpass',5400,1),F('peaking',7800,1.2,4),F('lowpass',13500),E(t,.001,d,g*1.15),bus.drum)},
  ride(t,g){cn(N(t,.2),F('bandpass',6800,2.2),E(t,.001,.16,g),P(.35),bus.drum);cn(O('square',5230,t,.12),F('highpass',5000),E(t,.001,.09,g*.06),bus.drum)},
  clap(t,g=1){if(C.sw)t+=.006;for(const o of[0,.010,.021])cn(N(t+o,.02),F('bandpass',1700,1),E(t+o,.0008,.018,.75*g),bus.drum);const v=cn(N(t+.028,.15),F('bandpass',2100,.8),E(t+.028,.001,.13,.6*g));v.connect(bus.drum);send(v,0,.35)},
  snare(t,g=1){if(C.sw&&g>.8)t+=.009;const o=O('triangle',330,t,.16);o.frequency.exponentialRampToValueAtTime(185,t+.03);const m=G(1);cn(o,E(t,.0008,.13,.85*g),m);cn(N(t,.2),F('highpass',1500),F('peaking',4200,.9,4),E(t,.0008,.16,.62*g),m);const x=cn(m,Sh(2.6,'2x'),G(.62));x.connect(bus.drum);send(x,0,.3)},
  crash(t,g=.4,d=1.9){for(const p of[-.6,.6])cn(N(t,d),F('highpass',4200),F('peaking',8200,1,4),E(t,.001,d,g*.5),P(p),bus.drum)},
  boom(t,root){const o=O('sine',root*2.6,t,1.5);o.frequency.exponentialRampToValueAtTime(root*.72,t+1.1);cn(o,E(t,.003,1.35,.6),bus.low)},
  rise(t,d,g=.3){const f=F('bandpass',400,2.2);f.frequency.setValueAtTime(320,t);f.frequency.exponentialRampToValueAtTime(9500,t+d);const v=G(0);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+d*.98);v.gain.linearRampToValueAtTime(0,t+d);cn(N(t,d),f,v,bus.mus);send(v,0,.4);
   const o=O('sawtooth',hz(42),t,d),w=G(0);o.frequency.exponentialRampToValueAtTime(hz(78),t+d);w.gain.setValueAtTime(.0001,t);w.gain.exponentialRampToValueAtTime(g*.45,t+d*.98);w.gain.linearRampToValueAtTime(0,t+d);cn(o,F('highpass',500),w,bus.mus)},
  zap(t,up){const o=O('sawtooth',up?300:rn(4200,7500),t,.26);up?o.frequency.exponentialRampToValueAtTime(rn(4000,7000),t+.22):o.frequency.setTargetAtTime(rn(140,320),t,.026);const x=cn(o,F('bandpass',rn(1200,3800),3.5),E(t,.001,.22,.42),P(rn(-.85,.85)));x.connect(bus.mus);send(x,.55,.2)},
  frac(t,n,cf,g,p){const x=cn(O('sawtooth',hz(n),t,.075),F('bandpass',cf,9),E(t,.001,.07,g*2.4),P(p));x.connect(bus.mus);send(x,.35,.06)},
  // the wet squeak of psytrance: a sine shaken by its own overtone
  squelch(t,n,d,g=.3,p=0){const o=O('sine',hz(n),t,d),m=O('sine',hz(n)*.5,t,d),mg=G(0);mg.gain.setValueAtTime(hz(n)*5,t);mg.gain.exponentialRampToValueAtTime(hz(n)*.2,t+d);o.frequency.exponentialRampToValueAtTime(hz(n+pk([7,12,-12])),t+d);m.connect(mg);mg.connect(o.frequency);const x=cn(o,F('highpass',500),E(t,.002,d,g),P(p));x.connect(bus.mus);send(x,.6,.2)}};
}
function makeOst(ctx,dest,name,solo,seed=7,rec){
 const C=OSTS[name],{bpm}=C,q=60/bpm/4,hz=n=>440*2**((n-69)/12);let sd=seed;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rn=(a,b)=>a+(b-a)*R(),pk=a=>a[Math.floor(R()*a.length)];
 const V=rec||ostDesk(ctx,dest,C,R,solo);
 const sc={phd:[0,1,4,5,7,8,10],min:[0,2,3,5,7,8,10],har:[0,2,3,5,7,8,11],phr:[0,1,3,5,7,8,10]};
 const D=(S,root)=>(k,o=0)=>{const n=S.length;return root+12*(o+Math.floor(k/n))+S[((k%n)+n)%n]};
 const pat=s=>[...s.replace(/\s/g,'')];// one sign per sixteenth
 const T={},BARS={};
 /* A song is a row of sections: [name, bars, what is in it]. The player hands the writer where it stands: s sixteenth, z sixteenth of the beat,
    b bar in the whole, sb bar in the section, p way through the section 0..1, fill last bar of eight, hole the empty half bar before a change. */
 const song=(nm,rows,root,fn)=>{const st=[];let n=0;for(const[k,l,o]of rows){for(let i=0;i<l;i++)st.push({k,sb:i,n:l,o:o||{},at:n});n+=l}BARS[nm]=n;
  T[nm]=(i,t)=>{const s=i%16,b=Math.floor(i/16),S=st[b];if(!S)return;const t0=t;if(s%2)t+=q*((S.k=='psy'?C.swp:C.sw)||0);const x={i,t,t0,s,z:i%4,b,k:S.k,sb:S.sb,n:S.n,o:S.o,p:(S.sb*16+s)/(S.n*16),fill:S.sb%8==7,last:S.sb==S.n-1,j:i%32,j4:i%64,u:S.sb*16+s,ks:S.o.ks||0};
   x.hole=!!S.o.hole&&x.last&&s>=8;
   // breaks step back and grow, so that the drop has somewhere to land
   if(x.u==0){const[a,z]={brk:[.52,.80],in:[.62,.90],out:[1,.8]}[S.k]||[1,1],T1=t+S.n*16*q;V.dyn(t,a,z,T1)}
   if(S.k=='end'){if(S.sb==0&&s==0){V.kick(t,1,46);V.boom(t,46);V.crash(t,.5,2.6)}}
   else{if(x.u==0&&b>0&&S.o.hit!==0){V.crash(t,.5);V.boom(t,46)}if(S.o.rise&&S.sb==S.n-2&&s==0)V.rise(t,q*(S.o.hole?24:32),.28);
    // a roll in quarters, eighths, sixteenths
    if(S.o.roll&&S.sb>=S.n-4&&!x.hole){const l=S.n-S.sb;if(l==4||l==3?x.z==0:l==2?s%2==0:1)V.snare(t,.16+.5*(1-(l*16-s)/64))}}
   // where the bass amplifiers are pushed over the edge: the last half bar of every four, whole stripped sections, and wherever a song says so
   if(C.sw&&s%8==0){const h=S.k=='strip'?.85:S.o.rot&&s==8&&S.sb%2?.9:s==8&&S.sb%4==3?1:s==0&&S.sb%8==0&&S.k!='in'&&S.k!="brk"?.7:.03;V.grind(t,h)}
   if(C.sw&&!x.hole&&(S.k!='brk'||S.o.le!=null&&S.sb>3)&&S.k!='end'&&!(S.k=='in'&&S.sb<4))groove(nm,x);
   fn(x);if(R()<(S.o.zap||.014))V.zap(t,R()<.35)}};
 const seq=(le,j)=>{const k=le.findIndex(e=>e[1]==j);return k<0?null:{d:le[k][0],l:le[k][2],p:le[(k+le.length-1)%le.length][0]}};
 /* How the main synth plays a line. Every long note becomes a little figure round the beat: a hit, a dead note, a push into the next. No two hits are
    driven alike, and the figures take turns. Cell: [sixteenth, length, loudness, drive, steps away]. */
 const CELL={1:[[[0,.75,1,1]]],2:[[[0,1.25,1,2]],[[0,.7,1,1],[1,.7,.6,0]]],3:[[[0,1.45,1,2],[2,.5,.5,0]],[[0,.7,.9,1],[1,1.5,1,3]]],4:[[[0,1.5,1,2],[2,.45,.42,0],[3,.8,.85,1]],[[0,.8,1,1],[1,.45,.4,0],[2,1.5,1,3]]],
  6:[[[0,1.6,1,3],[2,.45,.4,0],[3,1.3,.9,1],[5,.65,.6,2]],[[0,.8,1,1],[2,.8,.7,0],[3,2.4,1,3]]],8:[[[0,2.3,1,2],[3,.8,.8,1],[4,.45,.4,0],[6,1.5,.95,3]],[[0,.8,1,1],[2,.45,.45,0],[3,1.6,.95,3],[5,.45,.4,0],[6,.8,.8,2],[7,.6,.6,1]]]};
 let turn=0;const sing=(t,s,n,l,g,from=0)=>{if(l==5)l=4;let o=0;while(l>0){const k=CELL[l]?l:l>8?8:l>6?6:4,C2=CELL[k],c=C2[turn++%5%C2.length];c.forEach(([p,d,a,dv],i)=>{const u=s+o+p,sw=q*((u%2)-(s%2))*(C.sw||0);V.lead(t+(o+p)*q+sw,n,q*d,g*a,i==0&&o==0?from:p&&a>.8&&dv==3?n-2:0,dv)});o+=k;l-=k}};
 // a line that keeps its shape but rewrites a few of its notes every eight bars
 const live=(a,pool)=>{let l=a.slice(),at=-1;return(i,k)=>{const w=Math.floor(i/128);if(w!=at){at=w;if(w)for(let n=0;n<l.length*.22;n++)l[Math.floor(R()*l.length)]=R()<.24?'.':pk(pool)}return l[k%l.length]}};
 const roll32=(x,D,f,o=1)=>{for(const h of[0,.5])V.acid(x.t+h*q,D(f[x.s-8],o+(h?1:0))+x.ks,x.s%2,900+560*(x.s-8),0,q*.48,.6+.06*(x.s-8),1)};
// hand drums, a shaker and a rim that play around the beat: l low, h high, m muted palm, r rim
 const GR={theme:pat('..m. h..m ..rm ..h. ..m. h.lm ..r. m.hl'),nitro:pat('..m. .h.m ..r. .m.h ..m. .h.r .m.h .r.l'),gravity:pat('...m ..h. .l.m ..hh ...m .rh. .l.m .h.l'),gravel:pat('..m. h.mr .l.h ..lm ..m. h.mr .lh. hml.'),night:pat('..m. .mh. .r.m .hl. ..m. .mh. .r.h .hll')};
 const groove=(nm,x)=>{const h=GR[nm][x.j],s=x.s,g=.86+.28*R();if(h=='r')V.rim(x.t,.30*g);else if(h!='.')V.conga(x.t+rn(0,.005),{l:176,h:262,m:248}[h],(h=='m'?.20:.36)*g,h=='m',h=='l'?-.45:.45);V.shake(x.t,[.10,.055,.17,.075][x.z]*g,s%8<4?-.3:-.15)};
 const gallop=['.111.111.111.111','.111.111.111.118','.111.11..111.118','.1.1.111.11..111'];

 /* RAVE INVADER, 140. The game's first track grown up. Its acid line, its bell line and its scale are drawn by chance and change a few notes at a time, so it is never the same twice. */
 {const SC=[sc.phd,sc.phr,sc.har,[0,1,3,6,7,8,10]],root=30,deg=()=>R()<.55?0:pk([1,2,4,5,7]),mk=i=>R()<(i%4?.74:.55)?{d:deg(),o:pk([0,0,1]),a:R()<.3?1:0,s:R()<.25}:null;
  let S0=sc.phd,A=[],B=[],cut=.5,sq=0;const d=(k,o=0)=>D(S0,root)(k,o),write=()=>{A=Array.from({length:16},(_,i)=>mk(i));B=Array.from({length:pk([5,6,7])},(_,i)=>i==1?-1:pk([0,2,4,5,7,9]));cut=.25+.6*R();sq=R()<.4},bend=()=>{for(let i=0;i<4;i++){const k=Math.floor(R()*16);A[k]=mk(k)}if(R()<.5)B[2+Math.floor(R()*(B.length-2))]=pk([0,2,4,5,7,9,11])};
  const gb=pat('.o11 .111 .o11 .118 .o11 .1.8 .111 .18o'),pr=[0,0,3,1],A1=[[4,0,6],[3,6,2],[4,8,8],[7,16,6],[5,22,2],[4,24,8],[4,32,6],[3,38,2],[4,40,4],[8,44,4],[7,48,6],[5,54,2],[4,56,8]];
  song('theme',[['in',8,{rise:1}],['full',16,{hole:1}],['brk',8,{roll:1,hole:1}],['full',16,{bl:1,ride:1,hole:1}],['strip',8,{hole:1}],['full',8,{bl:1,gr:1,rot:1,hole:1}],['brk',16,{le:0,roll:1,rise:1,hole:1}],['full',16,{bl:1,le:0,ride:1,rot:1,hole:1}],['full',8,{bl:1,gr:1,ride:1,rot:1}],['out',6,{}],['end',2,{}]],30,x=>{
   const{i,t,s,z,b,sb,k,o,p,fill,hole}=x,full=k=='full',brk=k=='brk',strip=k=='strip',inn=k=='in',sw=.5-.5*Math.cos(b*.39+s*.02);
   if(i==0||x.u==0&&(brk||strip))S0=i?pk(SC):sc.phd;if(i==0||x.u==0&&(full||brk))write();else if(i%64==0)bend();
   if(k=='end'){if(x.u==0){V.chord(t,[d(0,2),d(4,2),d(7,2)],2.6,.13,5000,300,2);V.fat(t,root,1.6,.8,1300,120)}return}
   if(hole)return roll32(x,d,[0,1,3,4,7,8,9,11]);
   const r=sb%8>5&&!brk?1:0,rt=root+S0[r];
   if(!brk&&z==0)V.kick(t,1,46);
   if(!brk&&!(inn&&sb<2)){const e=gb[x.j];if(e!='.')V.bass(t,rt+(e=='8'?12:0)+(sb%8==3&&s>7?s>11?3:1:0),e=='8'?1:0,inn?.08+.3*p:strip?.8:.28+.4*sw,q*(e=='8'?.7:.92),e=='o'?.6:1)}
   if(strip&&(s==3||s==6||s==11||s==14))V.fat(t,rt+(s==14?1:0),q*2.3,.6,2600,240,9);
   if(brk&&s==0)V.sub(t,d(pr[sb%4],0),q*15,.36);
   if(!brk){if(z==2)V.open(t,.36);V.hat(t,(s%2?.17:.11)*(.85+.3*R()),s%2?.35:-.35);if(o.ride&&z!=2)V.ride(t,.13);if(!inn&&(s==4||s==12))V.clap(t,.75);if(fill&&s>10&&!inn)V.snare(t,.3+.1*(s-11))}
   if(!(brk&&sb<x.n/2-2)){const n=A[s],pv=A[(s+15)%16];if(n){const c=cut*.4+.6*sw;V.acid(t,d(n.d+r,n.o+1),n.a,(inn?250+1500*p:brk?260+2600*p:330+2900*c*c),n.s&&pv?d(pv.d+r,pv.o+1):0,q*(n.s?1.5:.95),strip?1.1:.95,sq)}}
   if((brk||o.bl)&&(i%3==0||brk&&s%2==0)){const n=B[Math.floor(i/(brk?2:3))%B.length];V.bell(t,d(n+r,2+(i%5==0?1:0)),brk?.17:.125,Math.sin(i*1.3)*.7)}
   if((brk||o.bl)&&s==0&&sb%2==0){const c=brk?pr[sb%4]:r;V.chord(t,[d(c,2),d(c+2,2),d(c+4,2)],q*(brk?31.5:31),brk?.10:.05,500,brk?1400+3500*p:2600,.2)}
   if(full&&!o.bl&&sb>7||brk){const n=[0,-1,4,7,4,9,7,4,1,0,5,8,5,7,4,2][i%16];V.arp(t,d(n+r,2+(i%5==0?1:0)),brk?.11:.105,Math.sin(i*1.9)*.65,900+(brk?4500*p:3400*sw),.09)}
   if(o.gr&&s==0&&sb%2==1)V.growl(t,rt+pk([0,1,6]),q*pk([6,8,11]),.75,q*pk([.5,.667,1]),['aoeu','oaie','uaoa'][sb%3]);
   if(o.le!=null&&!(brk&&sb<4)){const m=seq(A1,x.j4);if(m)sing(t,s,d(m.d,2),m.l,brk?.8:.95,m.l<4?d(m.p,2):0)}
   if(full&&(sb%4==3&&s==14))V.squelch(t,d(pk([4,7,9]),3),q*3,.20,rn(-.7,.7))})}

 /* NITRO HALO, 168. The race. Broken drums, a gallop, a stretch at half speed through a tunnel, and a last lap a minor third up. */
 {const root=28;let ks=0,hv=0;const d0=D(sc.har,root),m0=D(sc.min,root),m=(k,o)=>(hv?d0:m0)(k,o)+ks,pr=[0,0,-2,-1,0,0,-2,4],pr2=[0,-2,2,-1,-4,-2,-1,4],K=pat('x..x ..x. ..x. ....'),K2=pat('x..x ..x. .xx. ..x.'),S=pat('.... x... .g.. x..g'),
   rf=pat('0.00 7.03 0.00 5.30 0.00 7.08 7.53 2.1.'),st=pat('x..x ..x. x..x ..x. x..x ..x. x.x. xxx.'),
   A1=[[7,0,6],[6,6,4],[7,10,2],[11,12,4],[9,16,6],[8,22,2],[7,24,8],[4,32,6],[3,38,4],[4,42,2],[7,44,4],[9,48,6],[11,54,2],[13,56,8]],B1=[[14,0,12],[13,12,4],[11,16,12],[9,28,4],[11,32,8],[12,40,8],[13,48,6],[11,54,4],[9,58,6]],hk=[0,-1,4,7,9,7,4,2,0,-1,7,11,9,7,4,2],gb=pat('.o11 .1.8 .o1. 11o8 .o11 .1.8 .1o1 .18o'),
   fr=Array.from({length:32},()=>[pk([0,0,0,2,4,7,7,9]),rn(700,5200),R()<.72]);
  song('nitro',[['in',8,{rise:1}],['brok',16,{hole:1}],['race',16,{hole:1}],['brk',8,{roll:1,le:0,hole:1}],['brok',8,{stab:1,rise:1,hole:1}],['race',16,{le:0,frac:1,stab:1,hole:1}],['tun',16,{rot:1,rise:1,hole:1}],['race',16,{frac:1,hole:1,pr:1}],['brk',16,{le:1,pr:1,roll:1,rise:1,hole:1}],['race',16,{le:1,pr:1,stab:1,ride:1,hole:1}],['race',16,{le:0,frac:1,stab:1,ride:1,ks:3,hole:1}],['out',6,{ks:3}],['end',2,{ks:3}]],28,x=>{
   const{i,t,s,z,sb,k,o,p,fill,hole,b}=x;ks=x.ks;const c=(o.pr?pr2:pr)[(sb>>1)%8],sw=.5-.5*Math.cos(b*.5),brk=k=='brk',race=k=='race',brok=k=='brok',tun=k=='tun',out=k=='out';hv=c==4;
   const low=a=>{let n=m(a,0);return n<27?n+12:n},r0=low(c);
   if(k=='end'){if(x.u==0){V.gtr(t,root+12+ks,2,.9);V.lead(t,m(7,2),1.8,.6);V.fat(t,root+12+ks,1.6,.7,1500,120)}return}
   if(hole){roll32(x,(a,o2)=>m0(a+c,o2),[0,2,4,7,9,7,11,14]);if(s>11)for(const h of[0,.5])V.snare(t+h*q,.2+.05*(s-11));if(s==14)V.vox(t,root+36+ks,q*1.8,'ah',.6);return}
   if(race||out){if(z==0)V.kick(t,1,41);if(s==4||s==12)V.snare(t,.85);if(s==7||s==9&&sb%2||s==15)V.snare(t,.22);if(s==10&&sb%4==3)V.kick(t,.8,41)}
   else if(tun){if(s==0||s==10||sb%2&&s==3)V.kick(t,1,41);if(s==8)V.snare(t,1.15)}
   else if(brok||k=='in'&&sb>3){if((b%2?K2:K)[s]=='x')V.kick(t,s?.9:1,41);if(S[s]=='x')V.snare(t,.95);else if(S[s]=='g')V.snare(t,.25)}
   else if(brk&&sb<x.n-4&&(s==0||s==10))V.kick(t,.8,41);
   if(!brk){V.hat(t,[.20,.09,.14,.18][z],s%2?.4:-.4);if(z==2)V.open(t,race?.36:.24);if(fill&&s>11&&k!='in')V.snare(t,.35+.1*(s-11))}if(o.ride&&s%2==0)V.ride(t,.15);
   if(race||out){const e=gb[x.j];if(e!='.')V.bass(t,r0+(e=='8'?12:0)+(sb%8==6&&s>7?s>11?3:1:0),e=='8'?1:0,(o.le!=null?.60:.48)+.3*sw,q*(e=='8'?.7:.95),e=='o'?.6:1)}
   if(k=='in'&&sb>1||brok||race){const n=rf[x.j],nx=rf[(x.j+1)%32];if(n!='.'&&(!race||z))V.reese(t,race?r0+12+(+n==7?12:+n==5?7:+n==3?3:0):low(+n)+(k=='in'?0:r0-low(0)),q*(nx=='.'?1.8:.92),race?.26:.85,k=='in'?260+60*sb:600,k=='in'?700+260*sb:2800+2200*sw)}
   if(tun){const g=[[0,3,0,1],[3,1,12,1],[4,4,0,.667],[10,2,0,.5],[12,2,3,1],[14,2,12,.5],[16,4,0,.5],[20,2,7,1],[22,2,0,.5],[26,2,0,.667],[28,4,1,.5]];for(const[at,ln,n,rt]of g)if(at==x.j)V.growl(t,r0+n,q*ln*.94,.9,q*rt*1.3,['aoeu','ieao'][sb>>1&1]);if(s==0)V.sub(t,r0,q*6,.6,7);
    if(sb>=8&&i%3==0)V.bell(t,m(hk[(i/3|0)%16]+c,3),.10,Math.sin(i)*.8);if(s==0&&sb%4==0)V.chord(t,[m(c,2),m(c+4,2)],q*64,.06,500,3000*(.3+p),.3)}
   if(brk&&s==0)V.sub(t,r0,q*15,.36);
   if((brok||race)&&st[x.j]=='x')V.gtr(t,m(c,1)<36?m(c,1)+12:m(c,1),q*(st[(x.j+1)%32]=='x'?.8:1.55),o.le!=null?.7:.9);
   if(k=='in'&&sb>=4&&s%8==0)V.gtr(t,root+12,q*(sb>=6?3.4:1.4),.5);
   if(brok&&sb>=4||brk||race){const a=hk[(i+(b%2?5:0))%16];V.arp(t,m(c+a,2+(s%8==7?1:0)),brk?.16:.12,s%2?.6:-.6,brk?700+5600*p:3000+3000*sw,.07)}
   if((o.frac||race&&sb>7)){const[a,f,y]=fr[(i+(o.pr?7:0))%32];if(y)V.frac(t,m(c+a,1),f*(.8+.5*sw),.20,Math.sin(i*2.3)*.7)}
   if(o.le!=null){const y=seq(o.le?B1:A1,x.j4);if(y&&!(brk&&x.n<9&&sb<4))sing(t,s,m(y.d,2),y.l,brk?.85:1.1,y.l<5?m(y.p,2):0)}
   if(brk&&s==0&&sb%2==0)V.chord(t,[m(c,2),m(c+2,2),m(c+4,2)],q*(sb==x.n-2?24:32.2),.09,500,1500+3500*p,.1);
   if(o.stab&&[0,3,6,10,13].includes(s))V.chord(t,[m(c,2),m(c+2,2),m(c+4,2)],q*1.3,.12,6500,2000);
   if((brok||race)&&sb%4==3){if(s==4)V.vox(t,root+31+ks,q*1.6,'ey',.55,-.3);if(s==7)V.vox(t,root+31+ks,q*1.6,'oh',.5,.3)}
   if((brok||race)&&sb%8==1&&(s==6||s==7||s==8))V.vox(t,root+28+ks+(s-6)*3,q*.8,'hu',.45,(s-7)*.6)})}

 /* GRAVITY WELL, 144. Slow drops with a talking bass, full gallop in between, and both at once at the end. */
 {const root=29,d=D(sc.phr,root),VW=['aoeu','oaie','uaoa','ieao'],
   gs=[[[0,3,0,1],[3,1,12,1],[4,3,0,.5],[10,2,0,1],[12,1,1,1],[13,1,0,1],[14,2,12,.5],[16,4,0,2],[20,2,3,.5],[26,2,0,.667],[28,4,1,.5]],[[0,2,0,.5],[2,1,12,1],[3,3,0,.667],[10,1,0,1],[11,1,0,1],[12,4,3,.5],[16,2,0,1],[18,2,12,.5],[20,3,0,.333],[26,1,1,1],[27,1,0,1],[28,2,6,.5],[30,2,5,.5]],
    [[0,6,0,.333],[6,1,12,1],[7,1,0,1],[10,3,0,.5],[13,3,-2,.5],[16,3,0,.667],[19,1,12,1],[20,1,15,1],[21,1,12,1],[22,2,0,.5],[26,2,3,.333],[28,2,1,.333],[30,2,0,.333]]],
   ar=[0,-1,4,7,4,9,7,4,1,0,4,8,7,11,9,7],gb=pat('.o11 .1.8 .o1. 11.8 .o11 .1o8 .1.1 .o18'),A1=[[4,0,6],[3,6,6],[4,12,4],[7,16,6],[5,22,2],[4,24,8],[4,32,6],[3,38,6],[4,44,4],[8,48,6],[7,54,2],[4,56,8]],B1=[[7,0,6],[6,6,6],[7,12,4],[8,16,8],[4,24,8],[5,32,6],[4,38,6],[5,44,4],[3,48,8],[1,56,8]],pr=[0,1,5,3,0,1,3,1],ac=live(pat('0007 4010 0870 4310'),['0','0','1','3','4','7','8']);
  song('gravity',[['in',8,{rise:1}],['half',16,{g:0,hole:1}],['psy',16,{hole:1}],['brk',8,{le:0,roll:1}],['half',16,{rot:1,g:1,rise:1,hole:1}],['psy',16,{le:0,ride:1,hole:1}],['strip',8,{}],['brk',8,{le:1,roll:1,rise:1}],['half',16,{rot:1,g:2,pad:1,hole:1}],['psy',16,{le:1,ride:1,gr:1,hole:1}],['half',4,{g:2,pad:1,hit:1}],['end',2,{}]],29,x=>{
   const{i,t,s,z,b,sb,k,o,p,fill,hole,j}=x,sw=.5-.5*Math.cos(b*.6+s*.04),half=k=='half',psy=k=='psy',brk=k=='brk',strip=k=='strip';
   if(k=='end'){if(x.u==0)V.sub(t,root,2.2,.8,12),V.growl(t,root,1.6,.7,q*3,'ao');return}
   if(k=='in'){if(sb>=4&&z==0&&!(sb==7&&s>7))V.kick(t,.9,44);if(sb%2==0&&s==0)V.sub(t,root,q*22,.6,5);V.hat(t,.07+.012*sb,s%2?.4:-.4);if(s==0)V.chord(t,[d(0,2),d(4,2),d(sb%4>1?8:7,2)],q*16.3,.07,350+80*sb,700+350*sb,.1);
    if(sb>=2&&i%3==0)V.squelch(t,d(ar[(i/3|0)%16],2),q*1.6,.12+.012*sb,Math.sin(i)*.7);if(sb==7&&s>7)V.snare(t,.2+.08*(s-8));return}
   if(hole)return roll32(x,d,[0,1,3,4,7,8,10,11]);
   if(half||strip){const G1=gs[o.g??1],tr=sb%8>5?1:0;if(s==0||s==10&&sb%2==0||o.g==2&&s==7||sb%2&&s==3)V.kick(t,s?.9:1,44);if(s==8){V.snare(t,1.2);V.clap(t,.6)}if(s==3&&!(sb%2)||s==11||s==14&&sb%2)V.snare(t,.20);if(fill&&s>11)V.snare(t,.35+.1*(s-12));
    if(!strip||sb>3){for(const[at,ln,n,rt]of G1)if(at==j)V.growl(t,root+n+tr,q*ln*.94,.95,q*rt,VW[(b+at)%4])}else if([0,3,6,10,13].includes(s))V.fat(t,root+(s==13?1:s==10?3:0),q*2.4,.9,3000,200,8);
    if(s==0)V.sub(t,root+tr,q*5.5,.7,j==0?7:0);
    V.hat(t,s%2?.15:.10,s%2?.4:-.4);if(s%8==6||s==12)V.open(t,.26);if(s>12||sb%4==2&&s<3)V.hat(t+q/2,.14,.5);
    if((sb%2==1||o.g==2)&&!strip&&s%3==0&&s<15)[0,2/3,4/3].forEach((h,u)=>V.arp(x.t0+h*q*1.5,d(ar[(i+u*3)%16],3),.105,u-1,2400+4200*sw,.06));
    if(s==14&&sb%2||s==5&&sb%4==2)V.squelch(t,d(pk([7,9,11]),2),q*2.5,.26,rn(-.7,.7));
    if(o.pad&&s==0&&sb%2==0)V.chord(t,[d(tr,2),d(4+tr,2),d(7+tr,2)],q*31,.07,900,3800,.2)}
   if(psy){if(z==0)V.kick(t,1,44);{const e=gb[j];if(e!='.')V.bass(t,root+(sb%8==6?1:0)+(sb%8==3&&s>7?s>11?3:1:0)+(e=='8'?12:0),e=='8'?1:0,.36+.4*sw,q*(e=='8'?.7:.92),e=='o'?.6:1)}if(z==2)V.open(t,.38);V.hat(t,s%2?.18:.12,s%2?.35:-.35);if(o.ride&&z!=2)V.ride(t,.13);if(s==4||s==12)V.clap(t,.7);if(fill&&s>9)V.snare(t,.3+.08*(s-9));
    const r=sb%8==6?1:0,c=ar[(i+(sb%2?3:0))%16];V.arp(t,d(c+r,2+(i%5==0?1:0)),.115,Math.sin(i*2.1)*.7,1500+4200*sw,.08);const a=ac(i,s);if(a!='.'&&(i%2==0||R()<.6))V.acid(t,d(+a+r,1+(s%8==6?1:0)),z==2?1:0,500+3000*sw,0,q*1.05,.85,1);
    if(o.gr&&s%4==2&&sb%2)V.growl(t,root+12+r,q*1.7,.42,q*.6,VW[sb%4])}
   if(brk){const c=pr[sb%8];if(s==0){V.chord(t,[d(c,2),d(c+2,2),d(c+4,2)],q*16.3,.095,500,1500+4000*p,.1);V.sub(t,d(c,0),q*15,.34)}V.arp(t,d(ar[s]+(c==1?1:0),2),.15,Math.sin(i*2.1)*.7,600+5600*p,.09)}
   if(o.le!=null){const m=seq(o.le?B1:A1,x.j4);if(m)sing(t,s,d(m.d,psy?3:2),m.l,psy?.85:.75)}})}

 /* LOOSE GRAVEL, 132. Big break, fat funk bass, rave stabs and an organ. */
 {const root=28,d=D([0,2,3,5,7,9,10],root),K=pat('x..x ..x. ..x. .x..'),K2=pat('x..x ..x. ..xx ....'),S=pat('.... x..g .g.. x..g'),S2=pat('.... x..g .g.. x.gg'),
   // degree in sixteenths, two bars; . rest, _ hold
   r1=pat('0_.0 ..7. .607 .3.2 0_.0 ..7. .60_ 4_.6'),r2=pat('0_0. .07. ..0_ 3.4. 0_0. .07. 9_7. .64_'),
   st=pat('x..x ..x. .... ..x. x..x ..x. ..x. .x..'),A1=[[4,0,3],[3,3,3],[4,6,2],[7,8,5],[6,13,3],[4,16,3],[3,19,3],[2,22,2],[4,24,8],[4,32,3],[3,35,3],[4,38,2],[9,40,5],[7,45,3],[6,48,3],[4,51,3],[3,54,4],[0,58,6]],B1=[[7,0,4],[6,4,2],[7,6,4],[11,10,4],[9,14,2],[7,16,4],[6,20,4],[7,24,8],[7,32,4],[6,36,2],[9,38,4],[13,42,6],[11,48,6],[9,54,4],[7,58,6]],pr=[0,0,3,3,0,0,5,6],ap=[0,-1,4,7,9,7,4,2];
  song('gravel',[['in',8,{rise:1}],['grv',8,{}],['grv',8,{st:1,hole:1}],['main',16,{st:1,or:1,le:0,hole:1}],['strip',8,{r:1,rise:1}],['brk',8,{roll:1,le:1}],['main',16,{rot:1,r:1,st:1,ar:1,le:1,ride:1,hole:1}],['half',8,{rot:1}],['four',16,{st:1,or:1,ac:1,ride:1,hole:1}],['main',8,{st:1,or:1,ar:1,le:0,ks:2,ride:1}],['main',8,{r:1,st:1,ar:1,le:1,ks:2,ride:1}],['out',6,{ks:2}],['end',2,{ks:2}]],28,x=>{
   const{i,t,s,z,b,sb,k,o,p,fill,hole,j,ks}=x,sw=.5-.5*Math.cos(b*.45+s*.03),four=k=='four',brk=k=='brk',half=k=='half',strip=k=='strip',inn=k=='in',c=brk||k=='main'||four?pr[(sb>>(brk?0:0))%8]:0,tt=t,D2=(a,oc)=>d(a,oc)+ks;
   if(k=='end'){if(x.u==0){V.stab(t,[D2(0,2),D2(2,2),D2(4,2),D2(6,2)],.9,.22,5000);V.fat(t,root+ks,1.6,.9,1600,120)}return}
   if(hole)return roll32(x,d,[0,2,3,4,7,9,11,14]);
   if(!brk&&!(inn&&sb<2)){if(four){if(z==0)V.kick(t,1,41);if(s==4||s==12)V.snare(t,.9)}else if(half){if(s==0||s==7||s==10)V.kick(tt,1,41);if(s==8)V.snare(t,1.15)}
     else{if((sb%2?K2:K)[s]=='x')V.kick(tt,s?.92:1,41);const g=(sb%4==3?S2:S)[s];if(g=='x')V.snare(t,1.05);else if(g=='g')V.snare(tt,.30)}if(fill&&s>10)V.snare(tt,.35+.12*(s-11))}
   if(!brk){V.hat(tt,[.20,.08,.17,.11][z],s%2?.3:-.3);if(z==2&&(s==6||s==14||four))V.open(t,.30);if(s%4==3)V.ride(tt,.05)}if(o.ride&&z==0)V.ride(t,.17);
   if(!brk&&!(inn&&sb<4)){const rr=o.r?r2:r1,n=rr[j];if(n!='.'&&n!='_'){let l=1;while(rr[(j+l)%32]=='_')l++;let nt=d(+n,0)+ks+(c?d(c,0)-root:0);while(nt>root+17)nt-=12;V.fat(tt,nt,q*(l+(rr[(j+l)%32]=='.'?.7:-.06)),strip?1:.9,inn?500+250*(sb-4):1500+1900*sw+(strip?900:0),300,strip?9:6,strip&&j%8==6?nt-12:0)}}
   if(brk&&s==0)V.sub(t,d(c,0)+ks,q*15,.36);
   if(o.st&&st[j]=='x')V.stab(tt,[D2(c,2),D2(c+2,2),D2(c+4,2),D2(c+6,2)],.10,.20,2600+3400*sw,j%8==0?-.25:.25);
   if(o.or&&sb%2==1&&[2,5,8,11].includes(s))V.organ(tt,[D2(c,3),D2(c+2,3),D2(c+4,3)],q*1.2,.07);
   if(brk){if(s==0)V.chord(t,[D2(c,2),D2(c+2,2),D2(c+4,2),D2(c+6,2)],q*16.3,.10,500,1500+4000*p,.1);if([0,3,6,10,12].includes(s))V.organ(t,[D2(c,2),D2(c+2,2),D2(c+4,2)],q*1.6,.08)}
   if(o.ar||brk||half&&sb>3)V.arp(tt,D2(c+ap[(i+(s>7?3:0))%8],2+(s%6==5?1:0)),.12,s%2?.6:-.6,1200+(brk?4500*p:3600*sw),.09);
   if(o.ac){const n='0.70 0.37 0.07 6.40'.replace(/ /g,'')[s];if(n!='.')V.acid(t,D2(c+ +n,1),z==3?1:0,500+3400*(sb*16+s)/256,0,q*.95,.95)}
   if(half){if(s==0&&sb%2==0)V.hoov(t,D2(sb%4?3:0,2),q*14,.55);if(s==0)V.reese(t,D2(sb%4>1?3:0,0),q*6.6,.8,300,2200);if(s==10)V.reese(t,D2(0,0)+(sb%2?3:0),q*5.6,.8,300,3000)}
   if(o.le!=null){const m=seq(o.le?B1:A1,x.j4);if(m&&!(k=='main'&&x.n>8&&sb<4))sing(t,s,D2(m.d,2),m.l,1,m.l<4?D2(m.p,2):0)}
   if(!brk&&!inn&&sb%8==3&&(s==10||s==12))V.vox(t,root+31+ks,q*1.6,s==10?'ey':'ah',.5,s==10?-.4:.4)})}

 /* NIGHT STAGE, 138. European house by headlight: straight kick, jumping octave bass, bright chords and a tune you can sing. */
 {const root=33,d=D(sc.min,root),pr=[0,5,2,6],pr2=[5,6,0,2],A1=[[4,0,3],[3,3,3],[4,6,2],[7,8,6],[6,14,2],[4,16,3],[3,19,3],[4,22,2],[2,24,8],[4,32,3],[3,35,3],[4,38,2],[9,40,4],[8,44,2],[7,46,2],[6,48,4],[4,52,4],[5,56,4],[6,60,4]],
   B1=[[7,0,6],[6,6,2],[7,8,4],[9,12,4],[6,16,6],[5,22,2],[8,24,8],[9,32,6],[8,38,2],[11,40,4],[8,44,4],[7,48,4],[6,52,4],[4,56,8]],pl=[0,-1,4,7,9,7,4,2,0,-1,7,11,9,7,4,2],oc=pat('..1. .o8. ..1o .18. ..1. .o8. .51. .78.'),ol=pat('.o18 .o.1 .8o1 .187 .o18 .o.1 .8o1 .578');
  song('night',[['in',8,{}],['in2',8,{rise:1,hole:1}],['main',16,{pl:1,hole:1}],['brk',8,{le:0,roll:1,hole:1}],['main',16,{pl:1,le:0,sw:1,hole:1}],['strip',8,{rise:1}],['main',8,{b2:1,ac:1,pl:1,hole:1}],['brk',16,{le:1,roll:1,rise:1,hole:1,pr:1}],['main',16,{rot:1,b2:1,le:1,sw:1,pl:1,ride:1,pr:1,hole:1}],['main',8,{b2:1,le:0,sw:1,ac:1,ride:1,ks:2}],['out',6,{ks:2}],['end',2,{ks:2}]],33,x=>{
   const{i,t,s,z,b,sb,k,o,p,fill,hole,ks}=x,sw=.5-.5*Math.cos(b*.5+s*.03),main=k=='main',brk=k=='brk',strip=k=='strip',i2=k=='in2',inn=k=='in',c=strip||inn?0:(o.pr?pr2:pr)[sb%4],m=(a,n)=>d(a,n)+ks;let r0=d(c,0)+ks;while(r0>39)r0-=12;while(r0<28)r0+=12;
   if(k=='end'){if(x.u==0){V.chord(t,[m(0,2),m(2,2),m(4,2),m(7,2)],2.6,.16,6000,500,2);V.fat(t,root+ks,1.6,.9,1400,120)}return}
   if(hole)return roll32(x,(a,n)=>d(a,n),[0,2,4,7,9,7,11,14]);
   if(!brk){if(z==0)V.kick(t,1,root==33?55*.84:46);if((main||strip||i2)&&(s==4||s==12))V.clap(t,.8);if(z==2)V.open(t,inn?.18:.40);V.hat(t,[.10,.15,.10,.17][z],s%2?.35:-.35);if(o.ride&&z!=2)V.ride(t,.13);if(fill&&s>11&&!inn)V.snare(t,.35+.1*(s-12))}
   else if(sb<x.n-4&&x.n>8&&z==0&&sb>7)V.kick(t,.75,46);
   // the bass jumps in the gaps of the kick
   if(main||strip||i2||k=='out'){const e=(o.b2||strip?ol:oc)[x.j];if(e!='.')V.fat(t,r0+(e=='8'?12:e=='5'?d(c+4,0)-d(c,0):e=='7'?d(c+6,0)-d(c,0):0),q*(e=='o'?.6:e=='8'?.8:o.b2||strip?.95:1.5),(e=='o'?.55:1)*.95,i2?500+1200*p:1300+1900*sw+(strip?1200:0),300,strip?9:6)}
   if(brk&&s==0)V.sub(t,r0,q*15,.36);
   if((main||i2&&sb>3)&&[0,3,6,11,14].includes(s))V.chord(t,[m(c,2),m(c+2,2),m(c+4,2),m(c+7,2)],q*1.5,o.sw?.15:.12,5200,1500);
   if(brk&&s==0)V.chord(t,[m(c,2),m(c+2,2),m(c+4,2),m(c+7,2)],q*16.3,.11,600,1500+4500*p,.1);
   if(o.pl||brk||inn){const n=pl[(i+(sb%2?4:0))%16];V.arp(t,m(c+n,2),(inn?.10:.13),Math.sin(i*1.7)*.65,inn?500+1500*p:brk?700+5000*p:2200+3200*sw,.10);if(main&&s%4==2)V.bell(t,m(c+pl[s],3),.10,s>8?.7:-.7)}
   if(o.ac||strip){const n='0070 0307 0700 4030'.replace(/ /g,'')[s];if(strip||z)V.acid(t,m(c+ +n,1),z==2?1:0,500+3600*(strip?p:sw),0,q*.95,.9)}
   if(o.le!=null){const y=seq(o.le?B1:A1,x.j4);if(y&&!(brk&&x.n<9&&sb<4))sing(t,s,m(y.d,2),y.l,brk?.85:1.05,y.l<3?m(y.p,2):0)}
   if(main&&sb%8==5&&(s==4||s==10))V.vox(t,root+24+ks,q*2,s==4?'oh':'ah',.42,s==4?-.4:.4)})}

 return{tick:T[name],bpm,bars:BARS[name]};
}
/* The player. The song is written eight bars ahead as a list of notes. Notes that differ only in loudness or place share one baked sound. */
const OSTN={gravel:'Loose Gravel',night:'Night Stage',gravity:'Gravity Well',nitro:'Nitro Halo',theme:'Rave Invader'},OSTD=()=>{
 const lg=(x,s)=>Math.exp(Math.round(Math.log(x)/s)*s),rd=(x,s)=>Math.round(x/s)*s,LOW=[],alt={};
 const vr=(k,n)=>alt[k]=((alt[k]||0)+1)%n;
 // for each instrument: a the notes to bake with, d how long it rings, g loudness and p place at playing time, e and r its share in echo and room, b its bus
 const S={
  kick:(g=1,n=46)=>({a:[g,n],d:.42,b:'kick'}),
  bass:(n,c=0,o=.2,d=.085,g=1)=>({a:[n,c,rd(o,.1),d,g],d:d+.10,b:'low'}),
  sub:(n,d,g=.8,f=0)=>({a:[n,d,g,f],d:d+.10,b:'low'}),
  reese:(n,d,g=.5,a=500,b=1800)=>({a:[n,d,g,lg(a,.2),lg(b,.2)],d:d+.08,b:'low'}),
  fat:(n,d,g=.6,a=1400,b=260,Q=5,f=0)=>({a:[n,d,g,lg(a,.13),b,Q,f],d:d+.08,b:'low'}),
  growl:(n,d,g,rt,v)=>({a:[n,d,g,rt,v],d:d+.10,b:'low'}),
  boom:n=>({a:[n],d:1.4,b:'low'}),
  acid:(n,c,cut,f,d,g=1,sq)=>({a:[n,c,lg(cut,.14),f,d,rd(g,.1),sq],d:d+.06,b:'acid',m:1,s:[1,.18]}),
  arp:(n,g,p,cut,d=.1)=>({a:[n,.13,0,lg(cut,.16),d],d:d+.09,g:g/.13*1.414,p,e:.42,r:.12,b:'mus',m:1}),
  bell:(n,g,p)=>({a:[n,.1,0],d:.30,g:g/.1*1.414,p,e:.5,r:.25,b:'mus',m:1}),
  lead:(n,d,g=1,f=0,dv=1)=>({a:[n,d,1,f,dv],g,d:d+.08,b:'mus',m:1,s:[g,.55*g]}),
  chord:(ns,d,g,a,b,r=.03)=>({a:[ns,d,.1,a,lg(b,.2),r],d:d+.05,g:g/.1,e:.15,r:.35,b:'mus'}),
  stab:(ns,d,g,c=4200,p=0)=>({a:[ns,d,.2,lg(c,.14),0],d:d+.18,g:g/.2*1.414,p,e:.32,r:.22,b:'mus',m:1}),
  organ:(ns,d,g)=>({a:[ns,d,g],d:d+.05,e:.18,r:.2,b:'mus',m:1}),
  hoov:(n,d,g)=>({a:[n,d,g],d:d+.08,b:'mus',m:1,s:[1,1.5]}),
  gtr:(n,d,g=1)=>({a:[n,d,g],d:d+.05,r:.05,b:'mus',m:1}),
  vox:(n,d,w,g=.5,p=0)=>({a:[n,d,w,.5,0],d:d+.08,g:g/.5*1.414,p,e:.35,r:.25,b:'mus',m:1}),
  hat:(g,p=0,d=.026)=>({a:[.2,0,d,vr('h',5)],d:d+.04,g:g/.2*1.414,p,b:'drum',m:1}),
  open:(g,d=.095)=>({a:[.3,d,vr('o',4)],d:d+.04,g:g/.3,b:'drum',m:1}),
  ride:g=>({a:[.13,vr('r',2)],d:.2,g:g/.13,b:'drum'}),
  clap:(g=1)=>({a:[.8,vr('c',2)],d:.24,g:g/.8,r:.3,b:'drum',m:1}),
  snare:(g=1)=>({a:[Math.max(.1,rd(g,.15)),vr('s',2)],d:.24,r:.3,b:'drum',m:1}),
  crash:(g=.4,d=1.9)=>({a:[.5,d],d:d+.05,g:g/.5,b:'drum'}),
  conga:(f,g,m,p)=>({a:[f,.36,m,0],d:m?.16:.32,g:g/.36*1.414,p,r:.12,b:'drum',m:1}),
  rim:g=>({a:[.3],d:.06,g:g/.3,e:.12,r:.2,b:'drum'}),
  shake:(g,p)=>({a:[.1,0,vr('k',4)],d:.09,g:g/.1*1.414,p,b:'drum',m:1}),
  rise:(d,g=.3)=>({a:[d,g],d:d+.05,r:.4,b:'mus',m:1}),
  zap:u=>({a:[u?1:0,vr('z',9)],d:.27,e:.55,r:.2,b:'mus'}),
  frac:(n,cf,g,p)=>({a:[n,lg(cf,.2),.2,0],d:.1,g:g/.2*1.414,p,e:.35,r:.06,b:'mus',m:1}),
  squelch:(n,d,g=.3,p=0)=>({a:[n,d,.3,0,vr('q',3)],d:d+.05,g:g/.3*1.414,p,e:.6,r:.2,b:'mus',m:1})};
 const X={name:'',seed:7,ev:[],at:0,wr:0,h:.03,bank:new Map(),need:[],busy:false,miss:0,baked:0,secs:0,ctx:null,desk:null,run:0};
 // The mixing desk of the song. Everything that does not change from note to note lives here.
 X.build=(ctx,dest,name)=>{const C=OSTS[name],q=60/C.bpm/4,G=(v=1)=>{const g=ctx.createGain();g.gain.value=v;return g},cn=(...n)=>{for(let i=1;i<n.length;i++)n[i-1].connect(n[i]);return n[n.length-1]},
   F=(ty,f,Q=.7,g=0)=>{const x=ctx.createBiquadFilter();x.type=ty;x.frequency.value=f;x.Q.value=Q;x.gain.value=g;return x},P=v=>{if(!ctx.createStereoPanner)return G();const p=ctx.createStereoPanner();p.pan.value=v;return p},
   K=(a,b,c,d,e)=>{const x=ctx.createDynamicsCompressor();x.threshold.value=a;x.ratio.value=b;x.knee.value=c;x.attack.value=d;x.release.value=e;return x};
  const sh=ctx.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++)cv[i]=Math.tanh(1.35*(i/1024-1))/Math.tanh(1.35);sh.curve=cv;sh.oversample='2x';
  const mix=G(.46),dyn=G(),out=G(),hp=F('highpass',10),lp=F('lowpass',21000),vol=G(),thr=G(0),td=ctx.createDelay(1),EQ=C.eq,B={},duckL=G(),duck=G(),strip=G();
  cn(mix,F('highpass',26,.7),F('peaking',42,1,EQ[0]),F('peaking',115,.6,EQ[1]),F('peaking',3600,.7,EQ[2]+1.5),F('highshelf',8000,.7,EQ[3]),K(-16,1.8,8,.03,.16),G(1.05),K(-5,18,2,.001,.06),G(.98),sh,G(C.out),dyn,out,hp,lp,vol,dest);cn(lp,thr,td,dest);cn(td,G(.6),td);
  ['kick','low','drum','mus','acid'].forEach((k,i)=>B[k]=G(C.lv[i]));cn(B.kick,strip,mix);cn(B.drum,strip);cn(B.low,duckL,strip);cn(B.mus,F('highpass',230,.6),F('peaking',480,.8,-2.5),duck,mix);cn(B.acid,duck);
  let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647,L=ctx.sampleRate*2.4|0,ir=ctx.createBuffer(2,L,ctx.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<L;i++){lp+=((R()*2-1)-lp)*(.7-.5*i/L);d[i]=lp*(1-i/L)**3}}
  const rev=ctx.createConvolver();rev.buffer=ir;cn(rev,F('highpass',240),G(.42),B.mus);const echo=G(),a=ctx.createDelay(1),b=ctx.createDelay(1),fb=G(.42);a.delayTime.value=b.delayTime.value=q*3;cn(echo,F('highpass',400),F('lowpass',5500),a,b,fb,a);cn(a,P(-.75),G(.55),B.mus);cn(b,P(.75),G(.55),B.mus);cn(a,G(.25),rev);
  // sends are shared: one gain for every share that occurs
  const sn={},send=(n,to,v)=>{const k=(to==echo?'e':'r')+v.toFixed(2);if(!sn[k]){sn[k]=G(v);sn[k].connect(to)}n.connect(sn[k])};
  td.delayTime.value=q*3;return{C,q,B,G,P,dyn,out,hp,lp,vol,thr,td,strip,duckL,duck,echo,rev,send,live:new Set()}};
 // A new song, or the same one written anew
 X.load=(name,seed)=>{if(name!=X.name)X.bank.clear();X.run++;X.name=name;X.seed=seed;X.ev=[];X.wr=X.at=0;X.h=.03;X.need=[];for(const k in alt)alt[k]=0;const rec={};
  for(const k in S)rec[k]=(t,...a)=>{const n=S[k](...a);if(n.b=='low'&&k!='sub'&&k!='boom')n.h=X.h;n.v=k;n.t=t;n.k=k+JSON.stringify(n.a,(q,v)=>typeof v=='number'?+v.toFixed(4):v)+(n.h||'');X.ev.push(n);if(!X.bank.has(n.k)){X.bank.set(n.k,null);X.need.push(n)}};
  rec.dyn=(t,a,z,u)=>X.ev.push({v:'dyn',t,a,z,u});rec.grind=(t,h)=>X.h=h;X.song=makeOst(null,null,name,'',seed,rec);X.bars=X.song.bars;X.q=60/X.song.bpm/4};
 X.write=bars=>{const n=Math.min(X.bars,bars)*16;while(X.wr<n)X.song.tick(X.wr,X.wr++*X.q)};
 // Starts at a later bar: what comes before it is never baked
 X.skip=bars=>{const c=bars*16*X.q-1e-4,K=X.ev.filter(n=>n.t>=c),k=new Set(K.map(n=>n.k));X.need=X.need.filter(n=>k.has(n.k));for(const[a,b]of X.bank)if(!b&&!k.has(a))X.bank.delete(a);X.ev=K;X.at=0};
 // A note is cut out of the tape a hair before it starts (EDGE samples), and both ends are faded: a cut in the middle of a hi-hat would click.
 const EDGE=56;
 // Bakes a handful of notes in one go, on a thread of its own. The low notes and the others lie side by side.
 X.bake=async(sr,max=5)=>{if(X.busy||!X.need.length)return;X.busy=true;const run=X.run,lane=[[],[]],at=[.02,.02];
  while(X.need.length&&lane[0].length+lane[1].length<90){const n=X.need[0],l=n.b=='low'?0:1;if(at[l]>.02&&at[l]+n.d>max)break;X.need.shift();n.o=at[l];lane[l].push(n);at[l]+=n.d+.05}
  try{const len=Math.max(...at),c=new OfflineAudioContext(5,Math.ceil(len*sr),sr);let sd=run*31+X.baked+3;const D=ostDesk(c,c.destination,OSTS[X.name],()=>(sd=sd*16807%2147483647)/2147483647,'bake');
   for(const n of lane.flat()){if(n.h)D.grind(n.o-.01,n.h);D[n.v](n.o,...n.a)}
   const r=await c.startRendering();if(run==X.run||X.bank.has(lane.flat()[0]?.k))for(const n of lane.flat()){
    const f=n.b=='low'?0:2,a=Math.round(n.o*sr)-EDGE,N=Math.min(r.length-a,Math.ceil((n.d+.04)*sr)),get=ch=>r.getChannelData(ch).subarray(a,a+N),chs=n.m?[get(f)]:[get(f),get(f+1)];
    let e=N-1;for(;e>200;e--)if(chs.some(x=>Math.abs(x[e])>2e-4))break;e=Math.min(N,e+64);const mk=cs=>{const b=X.ctx.createBuffer(cs.length,e,sr);cs.forEach((x,i)=>{const d=b.getChannelData(i);d.set(x.subarray(0,e));for(let j=0;j<EDGE;j++)d[j]*=j/EDGE;for(let j=0;j<96&&j<e;j++)d[e-1-j]*=j/96});return b};
    const o={b:mk(chs)};if(n.s)o.s=mk([get(4)]);X.bank.set(n.k,o);X.baked++;X.secs+=e/sr*(chs.length+(n.s?1:0))}}
  catch(e){X.err=e.message;if(run==X.run)for(const n of lane.flat())X.bank.delete(n.k)}X.busy=false};
  // One slice of the song again, at time t: what starts between a and a+l. v: how fast the record turns
 X.slice=(t,a,l,v=1)=>{const D=X.desk;for(const n of X.ev){if(n.t<a-1e-4||n.t>=a+l-1e-4||!n.k||n.b=='low'&&n.d>1)continue;const o=X.bank.get(n.k);if(!o)continue;const s=play(D,o.b,t+(n.t-a)/v),g=D.G(n.g||1);s.playbackRate.value=v;g.gain.setTargetAtTime(0,t+l/v*.94,.004);s.connect(g);g.connect(D.B[n.b])}};
 X.ready=t=>!X.need.some(n=>n.t<t)&&!(X.busy&&X.ev.some(n=>n.t<t&&n.k&&!X.bank.get(n.k)));
 const play=(D,b,t)=>{const s=X.ctx.createBufferSource();s.buffer=b;s.start(t);D.live.add(s);s.onended=()=>{s.disconnect();D.live.delete(s)};return s};
 // Plays the notes up to song time u. Song time 0 is at t0.
 X.pump=(t0,u)=>{const D=X.desk;while(X.at<X.ev.length&&(X.ev[X.at].t<u||X.ev[X.at].v=='dyn'&&X.ev[X.at].t<u)){const n=X.ev[X.at++],t=Math.max(X.ctx.currentTime,t0+n.t);
   // Loudness never jumps, it slides within a few thousandths of a second. Jumps are heard as clicks in every held note, like bad radio reception
   if(n.v=='dyn'){const g=D.dyn.gain;g.setValueAtTime(D.dy??1,t);g.linearRampToValueAtTime(n.a,t+.008);g.linearRampToValueAtTime(D.dy=n.z,Math.max(t+.01,t0+n.u-.02));continue}
   // The kick pushes the others down, and they come back up, unless the next kick is there first. That one goes on from wherever they are
   if(n.v=='kick'){let e=1/0;for(let j=X.at;j<X.ev.length&&X.ev[j].t<n.t+.6;j++)if(X.ev[j].v=='kick'){e=t0+X.ev[j].t;break}
    [[D.duckL.gain,D.C.lo*.6,D.C.dk*1.1],[D.duck.gain,.42,.17]].forEach(([g,lo,r],i)=>{const b=t+r*.35,v=D.dv??=[1,1];g.setValueAtTime(v[i],t);g.linearRampToValueAtTime(lo,t+.005);if(e<=b){v[i]=lo;g.setValueAtTime(lo,Math.max(t+.006,e-.001));return}g.setValueAtTime(lo,b);const z=Math.min(t+r,e-.001);v[i]=lo+(1-lo)*Math.min(1,(z-b)/(r*.65));g.linearRampToValueAtTime(v[i],z)})}
   const o=X.bank.get(n.k);if(!o){X.miss++;continue}
   let x=play(D,o.b,t),src=x;if(n.g){const g=D.G(n.g);x.connect(g);x=g}if(n.p!=null){const p=D.P(n.p);x.connect(p);x=p}x.connect(D.B[n.b]);
   if(n.s){const s=play(D,o.s,t);s.connect(D.echo);D.send(s,D.rev,n.s[1])}else{if(n.e)D.send(x,D.echo,n.e);if(n.r)D.send(x,D.rev,n.r)}}
  if(X.at>4000){X.ev.splice(0,X.at-400);X.at=400}};
 return X};
