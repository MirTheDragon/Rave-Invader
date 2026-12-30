/* ---------- HARMONICS: many levels of the music at once ----------
   The spectrum is read as notes: 24 rows to the octave from C1 up, nine octaves, on a decibel scale tilted by 3 dB an octave, and only local
   peaks keep their full height, so that single harmonics stand out (after SpectrumView in Mir's Harmonic Decompiler). A slow, sharp analyser
   (8192 samples) feeds it; the beat keeps its own fast one. From the rows come
   oct   how full each octave is, 0 to 1, every octave with a range of its own.   hit   a pulse for every octave, whenever something strikes there.
   note  the twelve notes, whatever the octave.   root, chg   the root of the chord, and a pulse when it changes.   lead, leadV   the melody.
   r2, r1, r4, r16   pulses on half beats, beats, bars and phrases of four bars.
   Different parts of the world listen to different ones, the mic and the game's own track alike. */
const HN=216,HA={rows:new Float32Array(HN),raw:new Float32Array(HN),hi:-50,oct:new Float32Array(9),hit:new Float32Array(9),note:new Float32Array(12),slow:new Float32Array(12),root:0,want:0,wt:0,rootA:0,chg:0,lead:.5,leadV:0,r2:0,r1:0,r4:0,r16:0,
 o:Array.from({length:9},()=>({f:0,s:0,lo:.1,hi:.35,t:9})),buf:null,n:0};
const HU={uOct:{value:HA.oct},uHit:{value:HA.hit},uNote:{value:HA.note},uRh:{value:new THREE.Vector4()},uChg:{value:0}};
function harmAn(src){const a=M.ctx.createAnalyser();a.fftSize=8192;a.smoothingTimeConstant=0;src.connect(a);return a}
function harmRows(){const an=M.mic?M.an8:TUNE.an8,R=HA.raw;let d=M.fft,size=M.an.fftSize;if(an){size=8192;if(HA.buf?.length!=4096)HA.buf=new Float32Array(4096);an.getFloatFrequencyData(d=HA.buf)}
 const bin=M.ctx.sampleRate/size,E=d.length-2,half=2**(.5/24);let top=-120;
 for(let i=0;i<HN;i++){const hz=32.7032*2**(i/24),lo=hz/half/bin,hi=hz*half/bin;let v=-120;if(hi-lo<1.5){const x=min(E,hz/bin),j=floor(x);v=lerp(max(-120,d[j]),max(-120,d[j+1]),x-j)}else for(let j=Math.ceil(lo);j<=hi&&j<E;j++)v=max(v,d[j]);R[i]=v+3*(i/24-3);top=max(top,R[i])}
 HA.hi=top>HA.hi?lerp(HA.hi,top,.35):max(-100,HA.hi-.09); // the room's own loudest level is the top of the scale
 for(let i=0;i<HN;i++)R[i]=clamp((R[i]-HA.hi+52)/52);}
// Nothing to hear: the make-believe track of the road (specLine), as notes
function harmFake(){const R=HA.raw,ps=M.pos,p=((ps%1)+1)%1,bar=floor(ps/4),root=[0,-3,-5,2][bar&3],st=floor(ps*4),sp=ps*4-st,env=Math.exp(-sp*2.2);R.fill(.04);const add=(m,a)=>{const i=Math.round((m-24)*2);for(let k=0;k<4;k++){const j=i+[0,24,38,48][k];if(j>=0&&j<HN)R[j]=max(R[j],a*(1-.22*k))}};
 add(27,Math.exp(-p*5));add(33+root+[0,0,5,3][st&3],.3+.6*env);for(const n of[0,3,7,10])add(57+root+n,.25+.4*p);add(69+root+[0,7,12,3,10,7,15,12][st&7],.8*env);add(81+root+[12,10,7,15][floor(ps/2)&3],.75);add(108,.8*Math.exp(-(((ps*2+.5)%1+1)%1)*4));add(114,(floor(ps)&1)*.8*Math.exp(-p*7))}
function harm(dt){const live=(M.mic||TUNE.live())&&M.an&&M.fft&&!M.silent;if(!live)harmFake();else if(HA.n++%2==0||dt>.03)harmRows();
 const R=HA.raw,L=HA.rows,up=1-Math.exp(-dt*45),dn=1-Math.exp(-dt*9),C=HA.c??=new Float32Array(12),O=HA.out??=new Float32Array(HN),S=HA.sum??=new Float32Array(HN+1);C.fill(0);let bl=0,bi=0;
 for(let i=0;i<HN;i++)S[i+1]=S[i]+R[i];
 for(let i=0;i<HN;i++){let v=R[i];if(v<(R[i-1]??0)||v<(R[i+1]??0))v*=.55;L[i]+=(v-L[i])*(v>L[i]?up:dn);const a=max(0,i-9),b=min(HN,i+10),o=clamp((R[i]-(S[b]-S[a])/(b-a))*4.2)*(v==R[i]);O[i]+=(o-O[i])*(o>O[i]?up:dn); // how far it stands out of its surroundings
  if(i>=24&&i<180)C[((i+1)>>1)%12]+=O[i]*L[i];if(i>=72&&i<156){const w=O[i]*L[i]*(1-abs(i-110)/200);if(w>bl){bl=w;bi=i}}}
 for(let k=0;k<9;k++){const q=HA.o[k];let s=0;for(let i=k*24;i<k*24+24;i++)s+=L[i]*L[i];const e=Math.sqrt(s/24);q.f=lerp(q.f,e,1-Math.exp(-dt*40));q.s=lerp(q.s,e,1-Math.exp(-dt*5));q.hi=e>q.hi?lerp(q.hi,e,.3):q.hi-dt*.02;q.lo=e<q.lo?lerp(q.lo,e,.2):q.lo+dt*.025;if(q.hi-q.lo<.09)q.hi=q.lo+.09;
  HA.oct[k]=clamp((q.f-q.lo)/(q.hi-q.lo));q.t+=dt;HA.hit[k]*=Math.exp(-dt*(3.4+k*.5));if(q.t>.13&&q.f-q.s>(q.hi-q.lo)*.20){q.t=0;HA.hit[k]=max(HA.hit[k],clamp(.55+(q.f-q.s)/(q.hi-q.lo)))}}
 let m=.02;for(let i=0;i<12;i++)m=max(m,C[i]);for(let i=0;i<12;i++){const v=(C[i]/m)**1.3*clamp(m*3);HA.note[i]+=(v-HA.note[i])*(v>HA.note[i]?up:dn);HA.slow[i]=lerp(HA.slow[i],C[i]/m,1-Math.exp(-dt*1.6))}
 let b=-1,r=0;for(let i=0;i<12;i++){const S=n=>HA.slow[(i+n)%12],v=S(0)+.7*S(7)+.45*max(S(3),S(4));if(v>b){b=v;r=i}}
 HA.chg*=Math.exp(-dt*2.2);if(r!=HA.root){if(r!=HA.want){HA.want=r;HA.wt=0}else if((HA.wt+=dt)>.3){HA.root=r;HA.chg=1}}else HA.want=r;
 {let d=(HA.root*7%12/12-HA.rootA)%1;d-=Math.round(d);HA.rootA=(HA.rootA+d*(1-Math.exp(-dt*2))+1)%1} // turned the short way round the circle of fifths
 HA.lead=lerp(HA.lead,clamp((bi-72)/84),1-Math.exp(-dt*12));HA.leadV=lerp(HA.leadV,bl,1-Math.exp(-dt*14));
 const f=n=>{const x=M.pos/n;return x-floor(x)},e=(n,k)=>Math.exp(-f(n)*k);HA.r2=e(.5,3.5)*(.35+.65*HA.oct[6]);HA.r1=M.pulse;HA.r4=e(4,9)*(.4+.6*HA.oct[1]);HA.r16=e(16,16);
 HU.uRh.value.set(HA.r2,HA.r1,HA.r4,HA.r16);HU.uChg.value=HA.chg;}
