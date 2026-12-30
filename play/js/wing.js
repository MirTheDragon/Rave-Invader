/* ---------- WINGMEN and the RAILGUN BUTTON ----------
   The last form flies with two fighters. Each carries the twin guns of form 2. They dodge everything and pick their own targets. */
const WG={o:[],s:[],shots:[],on:0};
const PCOST=[0,1,1,1,2,2,2,3],pcost=()=>PCOST[G.tier]||0; // pickups needed to leave each form
function makeWing(){
 for(const sd of[-1,1]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(shapes[3].slice(),3));g.setAttribute('aS',SH.g.attributes.aS);g.setIndex(SH.g.index);
  const o=new THREE.Group(),h=new THREE.Mesh(g,SH.m),fl=new THREE.ConeGeometry(.2,1.6,7);fl.rotateX(PI/2);fl.translate(0,0,1.4);const f=new THREE.Mesh(fl,litMat(`c=mix(vec3(1.),vec3(.35,.8,1.),smoothstep(.7,1.6,vO.z));`));h.frustumCulled=f.frustumCulled=false;o.add(h,f);o.visible=false;S3.add(o);WG.o.push(o);WG.s.push({sd,u:0,v:0,z:.05,roll:0,cd:.2*sd+.3})}}
function stepWing(dt){
 const on=G.tier==MAXT&&G.mode=='play';if(on&&!WG.on)for(const w of WG.s){w.u=G.u+w.sd*1.2;w.z=-.05;w.dead=false}
 if(!on&&WG.on&&G.mode=='play')for(const w of WG.s)if(!w.dead){const[x,y]=place(w.u,w.z);WP.booms.unshift({u:w.u,z:w.z,t:0,r:random()*9});fxSparks(x,y,22,420*unit,200);fxRing(x,y,120*unit,20,.5,8)}
 WG.on=on;if(!on){WG.shots.length=0;return}
 const taken=new Set();
 for(const w of WG.s){if(w.dead)continue;let goal=G.u+w.sd*.38;if(abs(goal)>1.02)goal=G.u+w.sd*(1.02-abs(G.u))*1; // tuck in at the edge of the road
  // look half a second ahead and slide to the nearest gap
  const near=G.ents.filter(e=>!isPick(e)&&!e.dead&&e.z>w.z-.03&&e.z<.3);let best=goal,q=-9;for(let u=-1.05;u<=1.06;u+=.1){let k=.16;for(const e of near)k=min(k,abs(e.u-u)-e.r-.05);k=k*4-abs(u-goal)*.5-abs(u-w.u)*.25;if(k>q){q=k;best=u}}
  w.v=lerp(w.v,clamp((best-w.u)*7,-3.2,3.2),1-Math.exp(-dt*12));w.u+=w.v*dt;w.z=lerp(w.z,.045+.012*sin(T*1.7+w.sd),min(1,dt*3));w.roll=lerp(w.roll,-w.v*.55,min(1,dt*8));
  if((w.cd-=dt)<0){const tg=G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.f?.hard&&e.z>.08&&e.z<.95&&!taken.has(e)).sort((a,b)=>a.z-b.z+(abs(a.u-w.u)-abs(b.u-w.u))*.25)[0]||G.boss;
   if(tg){taken.add(tg);const g=TIERS[2],hot=inGroove();w.cd=g.cool;for(const s of[-1,1])WG.shots.push({u:w.u,z:w.z+.02,u0:w.u+s*.022,z0:w.z+.02,s:s*.022,dmg:g.dmg*(hot?2:1),tg,t:0,h:(w.sd<0?185:310)+s*18+(hot?T*300:0)});flare(w.u,w.z,200,1.3,.12)}else w.cd=.1}}
 for(const s of WG.shots){s.t+=dt/.16;const tg=s.tg;if(tg.dead||tg!==G.boss&&!G.ents.includes(tg)){s.dead=1;continue}s.u=lerp(s.u0,tg.u+s.s,s.t);s.z=lerp(s.z0,tg.z,s.t);
  if(s.t>=1){s.dead=1;const[x,y,q]=place(tg.u,tg.z);if(tg===G.boss)hitBoss(tg,s.dmg,tg.u,s.h);else hitFoe(tg,s.dmg,false,x,y,q)}}
 WG.shots=WG.shots.filter(s=>!s.dead)}
// A hit on the last form costs a fighter first: the nearest one throws itself in the way. An upgrade brings one back.
function wingSaves(e){if(!WG.on||G.tier!=MAXT)return false;const at=e?.u??G.u,w=WG.s.filter(w=>!w.dead).sort((a,b)=>abs(a.u-at)-abs(b.u-at))[0];if(!w)return false;
 w.dead=true;w.u=lerp(w.u,G.u,.6);const[x,y]=place(w.u,.06);WP.booms.unshift({u:w.u,z:.07,t:0,r:random()*9});fxSparks(x,y,26,460*unit,200);fxRing(x,y,150*unit,20,.6,10);flare(w.u,.06,25,6,.5);
 G.hit=1.35;G.shake=.4;G.stop=.06;G.combo=floor(G.combo/2);pop(x,y,WG.s.some(w=>!w.dead)?'FIGHTER LOST, ONE LEFT':'LAST FIGHTER LOST',20);try{navigator.vibrate?.(40)}catch{}hud();return true}
function wingBack(){const w=WG.on&&WG.s.find(w=>w.dead);if(!w)return false;w.dead=false;w.u=G.u+w.sd*1.2;w.z=-.05;w.v=0;pop(0,0,'FIGHTER BACK',190);fxRing(...arch(G.u,22*unit),110*unit,190,.5,8);return true}
function drawWing3(){WG.o.forEach((o,i)=>{const w=WG.s[i];o.visible=(WG.on&&!w.dead&&(G.mode=='play'||G.mode=='pause'));if(!o.visible)return;at3(o,w.u,22*unit/pxu+.25+sin(T*2.4+i*2)*.08,w.z);o.rotation.set(.1,-w.v*.1,w.u*SPAN*LEAN+w.roll);o.scale.setScalar(.36)})}
function drawWing2(){c.lineCap='round';for(const s of WG.shots){const a=place(s.u,s.z),k=max(0,s.t-.35),b=place(lerp(s.u0,s.tg.u+s.s,k),lerp(s.z0,s.tg.z,k));for(const[w,l,al]of[[9,60,.4],[3.2,88,1]]){P();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.globalAlpha=al;c.lineWidth=max(1,w*unit*(.35+a[2]));c.strokeStyle=hs(s.h,100,l);c.stroke()}}c.globalAlpha=1}

/* The railgun has its own trigger. It is slow to recharge, and nothing in its way survives. */
const RAIL={from:4,rest:[0,0,0,0,18,17,16,15,14],dmg:[0,0,0,0,40,46,52,60,75],w:.13};
function railPull(){if(G.mode!='play'||G.tier<RAIL.from||G.railC>0)return;if(G.railT>0){const[x,y]=arch(G.u,80*unit);if(G.texts.length<2)pop(x,y,`RAILGUN ${Math.ceil(G.railT)}s`,200,.8);return}G.railC=.001;G.railG=0;G.railW=max(.05,railWait());fxRing(...arch(G.u,22*unit),70*unit,190,.35,7);try{navigator.vibrate?.(12)}catch{}}
// Form 7 fires two rails on one charge and form 8 three, so fast that they stand in the air together. Each one after the first hits a little less hard.
const RBURST=[1,1,1,1,1,1,1,2,3],RLESS=.85;
/* Rails land on the slowest steady pulse of the bass. Every beat of a group of four has its own memory of how hard the bass comes in there.
   If one of the four stands out the pulse is a whole bar, if every other one does it is half a bar, otherwise it is the beat. It is never
   faster than SLOW[0] seconds, and never so slow that the trigger feels dead. The first rail waits for it too, and charges up to it. */
const SLOW=[.62,2.1],SP={e:new Float32Array(4),n:0,up:0,was:0,p:2,o:0,t:0};
function slowPulse(dt){const q=SP,n=floor(M.pos+.25);q.up+=max(0,M.bass-q.was)+M.bass*dt*2;q.was=M.bass;if(n==q.n)return;
 {const i=((q.n%4)+4)%4;if(n==q.n+1)q.e[i]=lerp(q.e[i],q.up,.22);q.up=0;q.n=n}
 const e=q.e,b=60/M.bpm,m=(e[0]+e[1]+e[2]+e[3])/4+1e-4,top=e.indexOf(max(...e)),rest=(m*4-e[top])/3,h=e[0]+e[2]>e[1]+e[3]?0:1,hi=max(e[0]+e[2],e[1]+e[3]),lo=min(e[0]+e[2],e[1]+e[3]);
 let p=e[top]>rest*1.45&&e[top]>e[(top+2)%4]*1.35?4:hi>lo*1.18?2:1;while(b*p<SLOW[0]&&p<4)p*=2;while(b*p>SLOW[1]&&p>1)p/=2;
 // stay with a pulse once it is found: a new one has to hold for eight beats
 const o=p==4?(e[top]>e[q.o%4]*1.15||q.p!=4?top:q.o%4):p==2?(hi>lo*1.12?h:q.o%2):0;if(p!=q.p||o!=q.o){if(++q.t>=8&&!(G.railC>0||G.railN>0)){q.p=p;q.o=o;q.t=0}}else q.t=0}
const railBeat=()=>(M.pos-SP.o)/SP.p; // counts the pulses
// Time for the next rail? The last way out is for a beat that is lost while it waits.
function railDue(dt,lo){const n=floor(railBeat()+.02),beat=n>(G.rail8??n);G.rail8=n;if(!(G.railC>0||G.railN>0))return false;G.railG+=dt;return G.railG>=lo&&beat||G.railG>=SLOW[1]*1.25}
const railWait=()=>1-(railBeat()+.02)%1; // how much of the pulse is still to go
function railShot(){const t=G.tier;G.railC=0;G.railT=RAIL.rest[t];G.railN=RBURST[t]-1;G.railG=0;railOne(0)}
function railOne(i){const t=G.tier,dmg=RAIL.dmg[t]*RLESS**i,u=clamp(G.u+[0,-.045,.045][i],-1,1),hue=[190,310,45][i];(G.rail??=[]).push({u,t:0,i});G.shake=max(G.shake,1-.15*i);IN.cock=1;G.stop=i?.03:.07;G.boost=max(G.boost||0,.8+.2*i);try{navigator.vibrate?.(i?[45]:[30,30,90])}catch{}
 for(let k=0;k<5;k++)flare(u,.05+k*.17,hue+k*30,8,.6);if(RBURST[t]>1){const[x,y]=place(u,.05,GUNY);fxRing(x,y,(150+45*i)*unit,hue,.4,11);fxSparks(x,y,12,560*unit,hue)}
 for(const e of G.ents)if(!e.dead&&!isPick(e)&&e.z>.01&&abs(e.u-u)<e.r+RAIL.w){const[x,y,q]=place(e.u,e.z);
  if(e.f?.hard){e.dead=1;e.hp=0;G.score+=150;burst(x,y,q*1.4,26,200);fxRing(x,y,150*unit*(.4+q),200,.6,12);boom(e.u,e.z);pop(x,y-30*unit,'SHATTERED +150',190,1)}else hitFoe(e,dmg,true,x,y,q)}
 for(const b of G.bars)if(abs(b.u-u)<BARW+.06){const[x,y,q]=place(b.u,b.z);burst(x,y,q,14,210);b.z=-1}
 const B=G.boss;if(B&&bossD(B,u)<bossW(B,B.type=='hole'?.6:.42)){railStun(B,i);hitBoss(B,dmg*.75,u,190)}}
/* A rail stuns the weaker bosses (the mini bosses) for a moment and wipes out every blow they have marked. The giants only shrug. It holds once in a while, never for good. */
const STUN={t:1.5,more:.3,rest:6.5};
const railBreak=(B,L)=>{for(const s of L){for(const z of[.12,.35,.6]){const[x,y,q]=place(s.x??s.u,z);fxSparks(x,y,6,300*unit*(.4+q),195)}s.dead=1}B.st=B.st.filter(s=>!s.dead)};
// A big warship keeps going, but every charge of the railgun knocks out half of the blows it has marked: those nearest to the ship.
function railStun(B,i){if(B.dying||B.shift>0||!B.def)return;if(SHIPS.has(B.type)){if(i)return;const L=B.st.filter(s=>!s.dead&&s.p>=0&&s.p<2).sort((a,b)=>abs(a.u1-G.u)-abs(b.u1-G.u)),n=Math.ceil(L.length/2);if(!n)return;railBreak(B,L.slice(0,n));fxRing(...place(B.u,B.z,3).slice(0,2),200*unit,195,.6,11);pop(0,0,L.length>1?'HALF ITS ATTACK IS BROKEN':'ATTACK BROKEN',190,1.2);return}
 if(!B.def.mini){if(!B.shrug&&!B.def.survive){B.shrug=1;pop(0,0,'TOO BIG TO STUN',210)}return}
 if(B.stun>0){B.stun=min(B.stun+STUN.more,STUN.t+.6);return}if(T<(B.stunF||0))return;B.stun=STUN.t;B.stunF=T+STUN.t+STUN.rest;let n=0;
 {const L=B.st.filter(s=>!s.dead&&s.p>=0);n=L.length;railBreak(B,L)}B.st=[];B.q=[];B.lwC=null;B.busy=max(B.busy,2);
 const[x,y,q]=place(B.u,B.vz??B.z,2);fxRing(x,y,230*unit*(.4+q),195,.6,12);flare(B.u,B.z,195,7,.6);pop(0,0,n?'ATTACK BROKEN':'STUNNED',190,1.2)}
// Lightning crawls over a stunned boss.
function drawStun(){const B=G.boss;if(!B||!(B.stun>0))return;const[x,y,q]=place(B.u,B.vz??B.z,2.2),R=(150+240*q)*unit*.55,k=min(1,B.stun*3);c.lineCap=c.lineJoin='round';for(let i=0;i<6;i++){const s=floor(T*16)+i*7.3,h=n=>{const v=sin((s+n)*127.1)*43758.5;return v-floor(v)};let a=h(1)*TAU,r=R*(.5+.5*h(2));P();for(let j=0;j<6;j++){const X=x+cos(a)*r,Y=y+sin(a)*r*.8;j?c.lineTo(X,Y):c.moveTo(X,Y);a+=.32+.2*h(j+3);r=clamp(r+R*(h(j+9)-.5)*.7,R*.3,R*1.15)}c.globalAlpha=k*.5;c.lineWidth=6*unit;c.strokeStyle='#38b6ff';c.stroke();c.globalAlpha=k;c.lineWidth=1.8*unit;c.strokeStyle='#f0fbff';c.stroke()}c.globalAlpha=1}
function stepRail(dt){slowPulse(dt);if(G.tier<RAIL.from){G.railC=G.railN=0;return}
 const due=railDue(dt,G.railN>0?.3:.1);if(G.railN>0&&due){G.railG=0;railOne(RBURST[G.tier]-G.railN>0?RBURST[G.tier]-G.railN:1);G.railN--}
 if(G.railC>0){G.railC+=dt;if(due)railShot()}else if(G.railT>0&&(G.railT-=dt)<=0){G.railT=0;const[x,y]=arch(G.u,84*unit);pop(x,y,'RAILGUN READY',190,1);fxRing(...arch(G.u,22*unit),90*unit,190,.5,7)}}
function railHud(){const b=$('rail'),on=G.tier>=RAIL.from;if(b.hidden==on)b.hidden=!on;if(!on)return;const k=1-clamp(G.railT/RAIL.rest[G.tier]),s=G.railC>0?'Armed':G.railN>0?`${G.railN} more`:G.railT>0?`${Math.ceil(G.railT)}`:RBURST[G.tier]>1?`Rail x${RBURST[G.tier]}`:'Rail';b.style.setProperty('--k',k.toFixed(2));b.classList.toggle('ready',G.railT<=0||G.railN>0);if($('rl').textContent!=s)$('rl').textContent=s}
$('rail').addEventListener('pointerdown',e=>{e.preventDefault();railPull()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((k=='w'||k=='arrowup'||k=='e'||k=='f')&&!e.repeat&&G.mode=='play'){railPull();e.preventDefault()}});

const BLUR=matchMedia('(pointer:fine)').matches;
