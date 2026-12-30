/* ---------- BOSS HEALTH ----------
   One bar at the top, in layers. The colour on top has to go before the one under it: creatures have one, warships an orange hull over a red
   core, The Sum a green shield over both. That Which Waits has a purple bar, so deep that a whole fight hardly shows.
   It keeps its wounds from one meeting to the next, also between games, and never runs out. After enough meetings it stops hiding: from then
   on it carries a white bar over the purple one, and that goes down slower still. */
const SHIPS=new Set(['cube','hive','litany','throne','concord','mandate','uninvited','queen','wreck','scourge']);
const HB={red:['#ff5a5f','#e0102c','#5a0614'],orange:['#ffc06a','#ff7a10','#6a2c00'],green:['#a8ffc0','#16d860','#04491f'],purple:['#d9a6ff','#9a2cff','#33085e'],white:['#ffffff','#dfe6f5','#5d6478']};
const layersOf=B=>B.def?.survive?B.ev?['purple','white']:['purple']:B.type=='cube'?['red','orange','green']:SHIPS.has(B.type)?['red','orange']:['red'];

/* That Which Waits, as the player left it. p: purple, w: white, n: meetings survived, ev: it has changed. */
const VOID=(()=>{let v;try{v=JSON.parse(store.get('ri-void')||'null')}catch{}const f=x=>clamp(+(x??1)||1,.01,1);return{p:f(v?.p),w:f(v?.w),n:+v?.n||0,ev:!!v?.ev}})();
const VOIDNEXT={n:4,p:.62},VOIDPOOL=[4.6e4,1.12e5]; // when it changes; how much damage the purple bar holds, and the white one
function voidStart(B){const real=!G.lab;if(real&&!VOID.ev&&(VOID.n>=VOIDNEXT.n||VOID.p<=VOIDNEXT.p)){VOID.ev=true;voidSave()}
 B.ev=VOID.ev||!!G.lab&&LAB.wild;B.vp=VOID.p;B.vw=VOID.w;B.len=B.left=B.ev?92:B.def.survive;B.max=1;B.hp=B.ev?B.vw:B.vp;
 if(B.ev){B.wild=1;B.stage=2;B.name='What It Was Hiding';say(B.name,G.lab||VOID.met?'It is done waiting':'It has only been pretending until now');if(real&&!VOID.met){VOID.met=1;voidSave()}}}
const voidSave=()=>store.set('ri-void',JSON.stringify(VOID));
// Every hit counts, but the pool is so deep that a ship at its last form, hitting it without a pause from the first beat to the last, gets about a
// tenth of the purple bar off. Weaker ships get less. The white bar is deeper still. What can't die keeps its last hundredth.
function voidHit(B,dmg){const x=max(.01,(B.ev?B.vw:B.vp)-dmg/VOIDPOOL[B.ev?1:0]);B.hp=x;if(B.ev)B.vw=x;else B.vp=x;B.took=(B.took||0)+dmg;if(!G.lab){VOID.p=B.vp;VOID.w=B.vw;if(T-(B.saved||0)>2){B.saved=T;voidSave()}}}
const voidDone=()=>{if(!G.lab){VOID.n++;voidSave()}};

const HBAR={k:1,B:null,top:0,hit:0,t:0};
// It has a small canvas of its own, so that it stands still when the picture banks and shakes.
function drawBossBar(B){const el=$('bb'),W0=min(260,W-250)+8,r=min(2,devicePixelRatio||1);$('game').classList.toggle('boss',!!B&&G.mode=='play');if(!B||G.mode!='play')return;if(HBAR.w!=W0*r){HBAR.w=W0*r;el.width=W0*r;el.height=30*r;el.style.width=W0+'px';HBAR.c=el.getContext('2d')}const c=HBAR.c;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W0,30);if(B.pack)return drawPackBars(B,c,W0);
 const L=layersOf(B),N=L.length,surv=B.def?.survive,f=clamp(B.hp/B.max),dt=clamp(T-HBAR.t,0,.05);HBAR.t=T;
 const pos=surv?N-1+f:f*N,i=clamp(Math.ceil(pos-1e-6)-1,0,N-1),k=f<=0&&!surv?0:pos-i;
 if(HBAR.B!==B){HBAR.B=B;HBAR.k=k;HBAR.top=i;HBAR.hit=0}
 if(i<HBAR.top){HBAR.top=i;HBAR.k=1;HBAR.hit=1;const[x,y]=place(B.u,min(.95,B.vz??B.z),1.5);fxRing(x,y,260*unit,i?145:28,.8,12);fxRing(x,y,170*unit,0,.6,8);G.shake=max(G.shake,.6);pop(x,y,i==N-2&&N==3?'ITS SHIELD IS DOWN':'ITS ARMOR IS GONE',i?145:28)}
 HBAR.k=k>HBAR.k?k:max(k,HBAR.k-dt*(.12+(HBAR.k-k)*1.6));HBAR.hit=max(0,HBAR.hit-dt*2);
 const w=W0-8,x=4,y=4,h=13,rr=(a,b,q,p,o)=>{c.beginPath();c.roundRect(a,b,q,p,o)},C=HB[L[i]],bar=(c0,a,b)=>{if(b<=a)return;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c0[0]);g.addColorStop(.35,c0[1]);g.addColorStop(1,c0[1]);c.fillStyle=g;c.fillRect(x+w*a,y,w*(b-a),h)};
 c.save();rr(x-2,y-2,w+4,h+4,4);c.fillStyle='#05010ce6';c.fill();rr(x,y,w,h,2);c.clip();c.fillStyle=HB[L[max(0,i-1)]][2];c.globalAlpha=.55;c.fillRect(x,y,w,h);c.globalAlpha=1;
 if(i>0)bar(HB[L[i-1]],0,surv?B.vp:1);if(i>0){c.fillStyle='#05010c73';c.fillRect(x,y,w,h)} // the next colour waits underneath, darker
 c.fillStyle='#fff';c.globalAlpha=.8;c.fillRect(x+w*k,y,w*max(0,HBAR.k-k),h);c.globalAlpha=1;bar(C,0,k);
 if(surv){c.globalAlpha=.35;c.fillStyle=B.ev?'#8b95b8':'#e9c8ff';for(let j=0;j<7;j++){const q=((T*.05+j/7)%1)*w;c.fillRect(x+min(q,w*k),y,min(14,max(0,w*k-q)),h)}c.globalAlpha=1}
 if(B.shift>0&&sin(T*40)>0||HBAR.hit>.5){c.globalAlpha=.7;c.fillStyle='#fff';c.fillRect(x,y,w,h);c.globalAlpha=1}
 // where the health is going, the edge flashes white with every hit. That Which Waits loses it too slowly to see otherwise
 {const f2=HBAR.f=max((HBAR.f||0)-dt*7,B.flash>.6&&!(B.shift>0)?1:0),on=f2*(sin(T*62)>-.35?1:.35);if(on>.02&&k>0){const e=x+w*k,g=c.createLinearGradient(e-34,0,e,0);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');c.globalAlpha=on*.85;c.fillStyle=g;c.fillRect(e-34,y,34,h);c.globalAlpha=on;c.fillStyle='#fff';c.fillRect(e-3,y,5,h);c.globalAlpha=1;HBAR.e=[e,on]}else HBAR.e=null}
 const n=B.stages||1;if(!surv)for(let j=1;j<n;j++){const t=j/n*N-i;if(t>.02&&t<.98){c.fillStyle='#05010cb0';c.fillRect(x+w*t-1,y,2,h)}}
 c.restore();
 if(HBAR.e){const[e,on]=HBAR.e;c.save();c.globalAlpha=on;c.shadowColor='#fff';c.shadowBlur=9;c.fillStyle='#fff';c.fillRect(e-1.5,y-3,3,h+6);c.restore()}
 if(N>1)for(let j=0;j<N;j++){const q=x+w/2+(j-(N-1)/2)*15;c.globalAlpha=j<=i?1:.22;c.fillStyle=HB[L[j]][1];c.fillRect(q-5.5,y+h+4,11,3)}c.globalAlpha=1}
