/* ---------- MUSIC: mic analysis, tempo tracking, and a hand-tapped fallback ---------- */
const NB=32,HOP=.02,NENV=320;
const M={mic:false,kind:'mic',lag:+(store.get('ri-lag')||0),silent:true,bass:0,mid:0,high:0,tone:.5,pulse:0,bpm:128,pos:0,last:0,bands:new Float32Array(NB),conf:0,
 ctx:null,an:null,stream:null,fft:null,prev:null,env:new Float32Array(NENV),envI:0,flux:0,range:[],bandHi:new Float32Array(NB).fill(-60),
 est:0,vote:0,voteBpm:0,fast:0,quiet:0,drop:false,onset:0,taps:[]};
// The context is made inside the tap so that phones let it run.
// A roomy sound buffer. With the smallest one a phone that draws hard runs dry now and then, and every gap is a crackle. The delay is known (outLag), so the picture still fits
const newCtx=AC=>{try{return new AC({latencyHint:.1})}catch{return new AC()}};
const wakeCtx=()=>{const AC=window.AudioContext||window.webkitAudioContext;M.ctx=M.ctx||newCtx(AC);M.ctx.resume();return M.ctx};
async function micOn(){
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('no mic');wakeCtx();
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
 earOn('mic',s,M.ctx.createMediaStreamSource(s))}
// Puts the game's ear on a sound: the mic, the computer's own sound, or a music file. All but the mic go through a delay that lines the
// picture up with a speaker that plays late.
function earOn(kind,stream,src){
 if(M.mic)micOff();M.kind=kind;M.stream=stream;
 const an=M.an=M.ctx.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;
 M.src=src;if(kind=='mic'){src.connect(an);M.an8=harmAn(src)}else{const d=M.late=M.ctx.createDelay(1);src.connect(d);d.connect(an);M.an8=harmAn(d);lagSet()}
 M.fft=new Float32Array(an.frequencyBinCount);M.prev=new Float32Array(an.frequencyBinCount).fill(-100);
 TUNE.stop();M.range=[0,1,2].map(()=>({lo:-60,hi:-48}));M.env.fill(0);M.envI=floor(performance.now()/1000/HOP);M.mic=true;
 const tr=stream?.getAudioTracks()[0];if(tr)tr.onended=()=>{if(M.stream===stream){micOff();TUNE.play()}};
}
function micOff(){M.stream?.getTracks().forEach(t=>t.stop());M.src?.disconnect();if(M.kind=='file')FILES.stop();M.mic=false;M.silent=true;M.stream=null}
function bandDb(lo,hi){const hz=M.ctx.sampleRate/M.an.fftSize,a=max(1,floor(lo/hz)),b=max(a+1,Math.ceil(hi/hz));let s=0;
 for(let i=a;i<b;i++)s+=10**(max(-120,M.fft[i])/10);return 10*Math.log10(s+1e-12)}
function listen(dt,now){
 M.an.getFloatFrequencyData(M.fft);
 const raw=[bandDb(30,150),bandDb(300,2200),bandDb(4000,12000)];
 // Every band finds its own quiet and loud level, so a bedroom and a warehouse both fill the range.
 const v=raw.map((d,i)=>{const r=M.range[i];r.hi=d>r.hi?lerp(r.hi,d,.4):r.hi-dt*.8;r.lo=d<r.lo?lerp(r.lo,d,.3):r.lo+dt*1.2;
  if(r.hi-r.lo<14)r.lo=r.hi-14;return clamp((d-r.lo)/(r.hi-r.lo))});
 M.silent=max(...raw)<-92;
 const k=1-Math.exp(-dt*22);
 ['bass','mid','high'].forEach((n,i)=>M[n]=v[i]>M[n]?lerp(M[n],v[i],.7):lerp(M[n],v[i],k*.5));
 const syn=!M.mic;
 // Onset strength: rise in the low bins, with a little of the rest.
 const hz=M.ctx.sampleRate/2048;let f=0,cs=0,cw=0;
 for(let i=1;i<400;i++){const d=max(-90,M.fft[i]),r=max(0,d-max(-90,M.prev[i]));f+=r*(i*hz<180?1:.03);M.prev[i]=d;const p=10**(d/20);cs+=p*Math.log2(i*hz);cw+=p}
 M.tone=lerp(M.tone,clamp((cs/cw-6)/5),dt*1.5);
 for(let b=0;b<NB;b++){const a=40*2**(b*8/NB),d=bandDb(a,a*1.19);M.bandHi[b]=max(d,M.bandHi[b]-dt*2,-85);
  const x=clamp((d-M.bandHi[b]+26)/26);M.bands[b]=x>M.bands[b]?lerp(M.bands[b],x,.6):lerp(M.bands[b],x,k*.5)}
 if(syn)return;
 const idx=floor(now/HOP);if(idx-M.envI>NENV)M.envI=idx-NENV;
 M.flux=max(M.flux,f);if(idx>M.envI){while(M.envI<idx)M.env[++M.envI%NENV]=M.flux;M.flux=0}
 let mean=0,sq=0;for(let i=0;i<60;i++){const e=M.env[(M.envI-i+NENV*9)%NENV];mean+=e;sq+=e*e}mean/=60;
 const sd=Math.sqrt(max(0,sq/60-mean*mean));
 if(!M.silent&&f>mean+1.5*sd&&f>12&&now-M.onset>.26){M.onset=now;M.pulse=1}
 if((M.est+=dt)>.5){M.est=0;if(!M.silent)tempo(now)}
}
function tempo(now){
 const e=new Float32Array(NENV);let m=0;for(let i=0;i<NENV;i++)m+=e[i]=M.env[(M.envI+1+i)%NENV];m/=NENV;
 let z=0;for(let i=0;i<NENV;i++){e[i]=max(0,e[i]-m);z+=e[i]*e[i]}if(z<1)return;
 const ac=[];for(let L=0;L<145;L++){let s=0;for(let i=L;i<NENV;i++)s+=e[i]*e[i-L];ac[L]=s/z*NENV/(NENV-L)}
 const at=x=>{const i=floor(x);return lerp(ac[i]||0,ac[i+1]||0,x-i)};
 const comb=b=>{const L=60/b/HOP;return(at(L)+at(2*L)+at(3*L)+at(4*L))/4};let best=0,bb=0;for(let b=90;b<180;b+=.5){const s=comb(b)*Math.exp(-(Math.log2(b/(M.prior||130))**2)*.8);if(s>best){best=s;bb=b}}
 // Fast music also fits two thirds of its tempo. If one and a half times as fast fits as well, that is the beat.
 if(bb<121){let c=0,cs=0;for(let b=bb*1.5-3;b<=bb*1.5+3;b+=.5){const s=comb(b);if(s>cs){cs=s;c=b}}if(cs>comb(bb)*.82){bb=c;best=max(best,cs*.8)}}
 M.conf=lerp(M.conf,best,.3);if(best<.12)return;
 if(abs(bb/M.bpm-1)<.04){M.bpm=lerp(M.bpm,bb,.3);M.vote=0}
 else if(abs(bb/M.voteBpm-1)<.04){if(++M.vote>=2){M.bpm=bb;M.vote=0}}else{M.voteBpm=bb;M.vote=0}
 // Phase: slide a comb over the last seconds and see where the hits line up.
 const L=60/M.bpm/HOP;let bp=0,bs=-1;for(let p=0;p<L;p+=.5){let s=0;for(let k=0;k<9;k++){const x=NENV-1-p-k*L;if(x<1)break;const i=floor(x);s+=lerp(e[i],e[min(NENV-1,i+1)],x-i)}if(s>bs){bs=s;bp=p}}
 let err=bp/L+.05-(M.pos%1);err-=Math.round(err);M.pos+=err*.35;
}
function groove(dt){ // No sound to hear: a make-believe techno track on the tapped tempo.
 const p=M.pos%1,b16=floor(M.pos)%64,brk=b16>=54&&b16<62,k=Math.exp(-p*5)*(brk?.1:1);
 M.bass=lerp(M.bass,k,.5);M.high=lerp(M.high,Math.exp(-((p+.5)%1)*6)*.8+(brk?p*.3:0),.5);M.mid=lerp(M.mid,.4+.35*sin(M.pos*PI/4)+(brk?.2:0),.1);
 M.tone=.5+.4*sin(M.pos*.1);
 for(let i=0;i<NB;i++){const f=i/NB,x=f<.25?k:f<.7?M.mid*(.5+.5*sin(M.pos*2+i*1.7)):M.high*(.6+.4*sin(i*9+floor(M.pos*4)));M.bands[i]=lerp(M.bands[i],clamp(x),.35)}
}
function music(dt,now){
 M.pulse*=Math.exp(-dt*5.5);M.drop=false;
 if(M.mic&&M.an)listen(dt,now);
 const syn=!M.mic&&TUNE.live();
 if(syn){listen(dt,now);M.bpm=TUNE.bpm;const p=TUNE.pos();M.pos=p>M.pos||p<M.pos-1?p:M.pos}else M.pos+=dt*M.bpm/60;
 if(!syn&&(!M.mic||M.silent))groove(dt);
 let beat=false;if(floor(M.pos)>M.last){M.last=floor(M.pos);beat=true;if(!M.mic||M.silent)M.pulse=1;else M.pulse=max(M.pulse,.55)}
 harm(dt);
 // A drop: the bass went away for a while and came back.
 M.fast=lerp(M.fast,M.bass,1-Math.exp(-dt*2.2));
 if(M.fast<.3)M.quiet+=dt;else if(M.fast>.42){if(M.quiet>2.5)M.drop=true;M.quiet=0}
 return beat;
}
const onBeat=()=>{const p=M.pos%1;return p<.2||p>.82};
function tapBeat(){
 const t=performance.now()/1000,a=M.taps;if(a.length&&t-a[a.length-1]>1.6)a.length=0;a.push(t);if(a.length>8)a.shift();
 if(a.length>2){let b=60*(a.length-1)/(t-a[0]);while(b<80)b*=2;while(b>185)b/=2;M.bpm=b}
 M.pos=Math.round(M.pos);M.last=max(M.last,M.pos);M.pulse=1;
}

