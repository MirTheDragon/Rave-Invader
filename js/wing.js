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
function railPull(){if(G.mode!='play'||G.tier<RAIL.from||G.railC>0)return;if(G.railT>0){const[x,y]=arch(G.u,80*unit);if(G.texts.length<2)pop(x,y,`RAILGUN ${Math.ceil(G.railT)}s`,200,.8);return}G.railC=.001}
function railShot(){const t=G.tier;G.railC=0;G.railT=RAIL.rest[t];G.rail={u:G.u,t:0};G.shake=1;IN.cock=1;G.stop=.07;G.boost=max(G.boost||0,.8);try{navigator.vibrate?.([30,30,90])}catch{}
 for(let i=0;i<5;i++)flare(G.u,.05+i*.17,190+i*30,8,.6);
 for(const e of G.ents)if(!e.dead&&!isPick(e)&&e.z>.01&&abs(e.u-G.u)<e.r+RAIL.w){const[x,y,q]=place(e.u,e.z);
  if(e.f?.hard){e.dead=1;e.hp=0;G.score+=150;burst(x,y,q*1.4,26,200);fxRing(x,y,150*unit*(.4+q),200,.6,12);boom(e.u,e.z);pop(x,y-30*unit,'SHATTERED +150',190,1)}else hitFoe(e,RAIL.dmg[t],true,x,y,q)}
 for(const b of G.bars)if(abs(b.u-G.u)<BARW+.06){const[x,y,q]=place(b.u,b.z);burst(x,y,q,14,210);b.z=-1}
 if(G.boss&&abs(G.boss.u-G.u)<bossW(G.boss,G.boss.type=='hole'?.6:.42))hitBoss(G.boss,RAIL.dmg[t]*.75,G.u,190)}
function stepRail(dt){if(G.tier<RAIL.from){G.railC=0;return}
 if(G.railC>0){G.railC+=dt;if(G.railC>=ARMS.charge)railShot()}else if(G.railT>0&&(G.railT-=dt)<=0){G.railT=0;const[x,y]=arch(G.u,84*unit);pop(x,y,'RAILGUN READY',190,1);fxRing(...arch(G.u,22*unit),90*unit,190,.5,7)}}
function railHud(){const b=$('rail'),on=G.tier>=RAIL.from;if(b.hidden==on)b.hidden=!on;if(!on)return;const k=1-clamp(G.railT/RAIL.rest[G.tier]),s=G.railT>0?`${Math.ceil(G.railT)}`:'Rail';b.style.setProperty('--k',k.toFixed(2));b.classList.toggle('ready',G.railT<=0);if($('rl').textContent!=s)$('rl').textContent=s}
$('rail').addEventListener('pointerdown',e=>{e.preventDefault();railPull()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((k=='w'||k=='arrowup'||k=='e'||k=='f')&&!e.repeat&&G.mode=='play'){railPull();e.preventDefault()}});

const BLUR=matchMedia('(pointer:fine)').matches;
