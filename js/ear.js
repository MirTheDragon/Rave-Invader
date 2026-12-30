/* ---------- EAR: the music writes the waves, and each session teaches the next ----------
   HEAR.beats holds the last 16 beats: how loud, how much bass, how bright, and where the melody sat.
   What stays on the phone between sessions is a handful of averages under ri-ear. Sound is never kept. */
const HEAR={beats:[],a:null,live:false,on:false,save:0,s:null,past:null};
const blank=()=>({n:0,secs:0,bpm:{},lo:null,hi:null,e:.45,sd:.18});
function readEar(){try{const o=JSON.parse(store.get('ri-ear'));if(o&&o.bpm&&o.n>0)return{...blank(),...o}}catch{}return blank()}
HEAR.past=readEar();
const topBpm=o=>{let b=0,w=0;for(const k in o.bpm)if(o.bpm[k]>w){w=o.bpm[k];b=+k}return b};
function tuneFromPast(){ // start from the room and the tempo that past sessions heard
 const p=HEAR.past;if(!p.n)return;const b=topBpm(p);if(b){M.prior=b;M.bpm=b}
 if(M.range.length&&p.lo&&p.hi)M.range.forEach((r,i)=>{if(isFinite(p.lo[i])&&isFinite(p.hi[i])){r.lo=p.lo[i];r.hi=max(p.hi[i]-6,r.lo+14)}})}
function hear(dt,beat){
 if(M.mic&&!HEAR.on){HEAR.on=true;HEAR.past=readEar();HEAR.s=blank();HEAR.beats=[];tuneFromPast()}
 if(!M.mic){if(HEAR.on)remember();HEAR.on=false}
 HEAR.live=!M.silent&&(M.mic||TUNE.live());
 const a=HEAR.a||(HEAR.a={n:0,b:0,m:0,h:0,mel:0});let top=0,ti=0;for(let i=9;i<28;i++)if(M.bands[i]>top){top=M.bands[i];ti=i}
 a.n++;a.b=max(a.b,M.bass);a.m+=M.mid;a.h+=M.high;a.mel+=ti;
 if(beat){const e={b:a.b,m:a.m/a.n,h:a.h/a.n,mel:a.mel/a.n};e.e=e.b*.5+e.m*.3+e.h*.2;HEAR.beats.push(e);if(HEAR.beats.length>16)HEAR.beats.shift();HEAR.a=null;
  const s=HEAR.s;if(M.mic&&HEAR.live&&s){s.e=lerp(s.e,e.e,.03);s.sd=lerp(s.sd,abs(e.e-s.e),.03);if(M.conf>.3){const k=Math.round(M.bpm/2)*2;s.bpm[k]=(s.bpm[k]||0)+1}}}
 if(M.mic&&HEAR.live&&HEAR.s){HEAR.s.secs+=dt;if((HEAR.save+=dt)>10){HEAR.save=0;remember()}}}
function remember(){
 const s=HEAR.s,p=HEAR.past;if(!s||s.secs<20)return;const mix=(a,b)=>p.n?a*.6+b*.4:b,o=blank();
 o.n=p.n+1;o.secs=Math.round(p.secs+s.secs);o.e=mix(p.e,s.e);o.sd=max(.05,mix(p.sd,s.sd));
 const sum=x=>Object.values(x).reduce((q,v)=>q+v,0)||1,ps=sum(p.bpm),ss=sum(s.bpm);
 for(const k in p.bpm)o.bpm[k]=p.bpm[k]/ps*.6;for(const k in s.bpm)o.bpm[k]=(o.bpm[k]||0)+s.bpm[k]/ss*(p.n?.4:1);
 for(const k in o.bpm){o.bpm[k]=+o.bpm[k].toFixed(3);if(o.bpm[k]<.02)delete o.bpm[k]}
 o.lo=M.range.map((r,i)=>+(p.lo?mix(p.lo[i],r.lo):r.lo).toFixed(1));o.hi=M.range.map((r,i)=>+(p.hi?mix(p.hi[i],r.hi):r.hi).toFixed(1));
 store.set('ri-ear',JSON.stringify(o));earNote()}
function earNote(){const p=readEar(),b=topBpm(p);$('ear').textContent=p.n?`Tuned by ${p.n} session${p.n>1?'s':''}${b?`, mostly ${b} BPM`:''}. Tap to forget.`:'';$('ear').hidden=!p.n}
$('ear').onclick=()=>{store.set('ri-ear','');HEAR.past=blank();HEAR.s=HEAR.on?blank():null;M.prior=0;earNote()};earNote();

/* Turns the last eight beats into eight rows. The melody picks the lane, loud beats send something,
   bass sends monsters, bright hats send rocks. One thing per lane row, so there is always a way out. */
function echoRows(){
 const b=HEAR.beats.slice(-8);if(!HEAR.live||b.length<8)return null;
 const p=HEAR.past.n?HEAR.past:HEAR.s||blank(),lo=min(...b.map(x=>x.mel)),hi=max(...b.map(x=>x.mel)),es=b.map(x=>x.e).sort((x,y)=>x-y);
 const heat=clamp(.5+(es[4]-p.e)/(p.sd*3+.05),.1,1),send=min(7,Math.round(2+heat*(2.5+hard()*2.5))),cut=es[8-send];HEAR.heat=heat;
 const hm=b.reduce((q,x)=>q+x.h,0)/8,bm=b.reduce((q,x)=>q+x.b,0)/8,lead=pickFoe();let sent=0;
 return b.map((x,i)=>{if(x.e<cut||sent>=send||i==7)return[];sent++;
  const u=clamp(hi-lo<.8?LANES[(i*(HEAR.beats.length%2?1:3))%5]:((x.mel-lo)/(hi-lo)*2-1)*.85+rnd(-.08,.08),-.9,.9);
  const rock=x.h-hm>x.b-bm+.02,row=[rock?['rock',u,{sz:.95,r:.14,hp:1}]:['foe',u,{f:lead,sway:.25}]];
  if(heat>.8&&random()<hard())row.push([rock?'foe':'rock',u>0?u-1:u+1,rock?{f:lead,sway:.2}:{sz:.9,r:.13,hp:1}]);return row})}
