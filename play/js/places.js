/* ---------- PLACES: where the road goes ----------
   Every wave flies somewhere else: low orbit over a planet, through a fleet battle, past flaring stars, open space, a black hole.
   A warp jump joins them: the old place shrinks away in streaks of light and the next one rises out of them. */
const PLACES={
 // clear: how see-through the road is. bg: strength of the far background. path: which stretches of WILD the road may take here. land: the sound landscape below.
 orbit:{name:'Low orbit',warn:['Planet ahead','Entering low orbit'],clear:.8,bg:.12,land:0,path:[0,2,2,4]},
 battle:{name:'Crossfire',warn:['Approaching fleet conflict','Stay on the road'],hot:1,clear:.6,bg:.2,land:0,path:[0,1,4]},
 star:{name:'Flare country',warn:['Stellar hazard','Approaching star'],hot:1,clear:.95,bg:.1,land:0,path:[1,4,4]},
 dyson:{name:'The swarm',warn:['Unknown megastructure','Entering a Dyson swarm'],clear:.7,bg:.08,land:0,path:[0,1,4]},
 unmaker:{name:'The unmaking',warn:['Unknown megastructure','Stellar deconstructor ahead'],hot:1,clear:.7,bg:.05,land:0,path:[0,1,4]},
 ring:{name:'The ring',warn:['Unknown megastructure','Ringworld ahead'],clear:.8,bg:.04,land:0,path:[0,2,2,4]},
 quarry:{name:'The quarry',warn:['Singularity under construction','Black hole harvesters at work'],hot:1,clear:.7,bg:.05,land:0,path:[0,1,4]},
 warworlds:{name:'The war worlds',warn:['Moving planets','They have engines. They have guns'],hot:1,clear:.6,bg:.1,land:0,path:[0,1,4]},
 kerr:{name:'The maelstrom',warn:['Spinning singularity','A star is being torn apart'],hot:1,clear:.75,bg:.04,land:0,path:[0,1,4]},
 relay:{name:'The relay',warn:['Galactic relay ahead','Its guardians are awake'],hot:1,clear:.7,bg:.05,land:0,path:[0,1,4]},
 pulsar:{name:'The lighthouse',warn:['Stellar hazard','Neutron star ahead'],hot:1,clear:.7,bg:.06,land:0,path:[0,1,4]},
 deep:{name:'Open dark',warn:['Leaving charted space','Something large is awake'],clear:0,bg:.6,land:1,path:[0,1,2,3,4,5]},
 hole:{name:'The last horizon',warn:['Singularity approaching','Time shield charging'],hot:1,clear:.55,bg:.1,land:1,path:[0,4]},
 inside:{name:'Inside',warn:['Past the horizon','Nothing leaves'],hot:1,clear:.95,bg:0,land:0,path:[0,4]}};
const WORLDNAMES=['The Ember World','Violet Frost','The Bone Hive','Stormdeep','The Spore Deep','Black Glass','The Engine World','The Broken Crown','The Drowned World'],NW=WORLDNAMES.length;
// One entry per wave: place and planet. Every fourth wave is a boss. Between two black holes (quarry, hole, kerr) lie at least three other places.
const ROUTE=[['orbit',0],['battle'],['quarry'],['ring'],['dyson'],['relay'],['warworlds'],['hole'],['pulsar'],['star'],['unmaker'],['orbit',6],['kerr'],['orbit',7],['orbit',4],['orbit',8],
 ['ring'],['quarry'],['orbit',5],['warworlds'],['star'],['orbit',1],['relay'],['hole'],['battle'],['orbit',2],['unmaker'],['dyson'],['kerr'],['orbit',3],['warworlds'],['deep']],
// Later rounds meet the worlds in another order. G.world: the one picked in the menu.
// A real run draws its own order, new every time: G.mix holds one entry per wave, {r: place, b: boss}, and grows as you fly. Previews use the fixed lists.
// Rules: at least three other places between two black holes, no place twice in a short while, the two you dive into never before wave 5, and bosses that grow with the waves.
HOLE3={quarry:1,hole:1,kerr:1},BOSSRANK={cube:3,hive:4,litany:4,widow1:4,wyrm:6,gate:6,throne:5,mandate:6,uninvited:6,choir:7,scourge:7,concord:7,wreck:8,queen:8,god:9},SMALLB=['ball','ripjaw','brood','hydra','twins','metronome','shell','conductor','echo','sub','leech'],
MIXW={orbit:6,battle:1.4,ring:1,dyson:1,unmaker:1,warworlds:1,quarry:.9,star:1.1,pulsar:1.1,hole:.8,kerr:.8,deep:.6,relay:.3}, // how often: a few more planets than megastructures, the relay is the rarest
mixAt=w=>{const M=G.mix;while(M.length<w){const n=M.length+1,P=M.map(m=>m.r),near=P.slice(-5).map(r=>r[0]),worlds=P.filter(r=>r[0]=='orbit').slice(-6).map(r=>r[1]);
  const ok=k=>k=='orbit'?!(near.at(-1)=='orbit'&&near.at(-2)=='orbit'):!near.includes(k)&&!(HOLE3[k]&&P.slice(-3).some(r=>HOLE3[r[0]]))&&!(n<5&&(k=='hole'||k=='kerr'))&&!(n<6&&k=='relay')&&!(n==1&&(k=='quarry'||k=='deep'));
  const L=Object.keys(MIXW).filter(ok),W=L.map(k=>MIXW[k]/(.6+P.filter(r=>r[0]==k).length/MIXW[k])**1.5);let x=random()*W.reduce((a,b)=>a+b),q=0;while(q<L.length-1&&(x-=W[q])>0)q++;
  const k=L[q],r=k=='orbit'?['orbit',pick(WORLDNAMES.map((_,i)=>i).filter(i=>!worlds.includes(i)))]:[k];
  const used=M.map(m=>m.b);let b='';if(k=='hole')b='void';else if(k=='relay'){const c=b=>used.filter(x=>x==b).length;b=random()<DR.rare&&!used.includes(WPRARE)?WPRARE:WPBIG[c(WPBIG[0])==c(WPBIG[1])?+(random()<.5):+(c(WPBIG[0])>c(WPBIG[1]))]}else if(k=='kerr')b='vesper';else if(n>=EA.from&&random()<EA.rare&&!used.slice(-12).includes('eater'))b='eater';else if(n>1){const big=n>3&&random()<.68&&!(used.at(-1) in BOSSRANK&&used.at(-2) in BOSSRANK),S=big?Object.keys(BOSSRANK).filter(b=>BOSSRANK[b]<=n):SMALLB,c=b=>used.filter(x=>x==b).length,m=min(...S.map(c));b=pick(S.filter(b=>c(b)==m))}
  M.push({r,b})}return M[w-1]},
routeOf=w=>{if(G.mix){const r=mixAt(w).r;return G.world!=null&&r[0]=='orbit'?['orbit',G.world]:r}const r=ROUTE[(w-1)%ROUTE.length];return r[0]!='orbit'?G.world!=null?['orbit',G.world]:r:['orbit',G.world??(r[1]+floor((w-1)/ROUTE.length)*4)%NW]};
const PLC={now:'deep',next:null,n:0,nn:0,warp:0,q:0,w:{orbit:0,battle:0,star:0,dyson:0,pulsar:0,unmaker:0,ring:0,quarry:0,warworlds:0,kerr:0,relay:0,hole:0,inside:0,deep:1},warned:0,wave:0,old:null,bg:.6};
function goTo(name,n=0){if(PLC.warp>0){if(PLC.next){PLC.next=name;PLC.nn=n}return}if(PLC.now==name&&PLC.n==n)return;PLC.next=name;PLC.nn=n;PLC.warp=WARPT;if(PLC.quick){PLC.quick=0;for(const k in PLC.w)PLC.w[k]=min(PLC.w[k],.3);PLC.warp=WARPT*.72}}
/* Every way in and out follows an orbit. A place comes out of the warp small and far off to one side, swings round and slows down in front of the ship.
   When its wave is over the ship flies past it: it swells, slides by on one side and falls behind, and only then come the lines of the jump.
   P.ar: how far it has arrived, P.lv: how far it is on its way out, both 0 to 1. Some just vanish: a fleet jumps away ship by ship, the relay throws the ship out. */
const LVT=5.2,ART=5.2,FADES={battle:1,relay:1,deep:1,hole:1,inside:1},arK=()=>1-(1-(PLC.ar??1))**3;
const orbit=(o,R)=>{const P=PLC,a=arK(),l=P.lv||0,sd=P.sd||1;if(a<1){const k=1-a,c=sin(PI*a)*k;o.x+=sd*(44*k*k+34*c);o.y+=22*k*k+8*c;o.z=lerp(o.z,-200,k*k)}
 if(l>0){const t=l*l*(1.6-.6*l),u=1-t,cx=sd*(R*.75+12),ex=sd*(R*1.12+20);o.x=u*u*o.x+2*u*t*cx+t*t*ex;o.y=u*u*o.y+2*u*t*(o.y*.6+3)+t*t*(R*.12);o.z=u*u*o.z+2*u*t*min(o.z*.4,-R*.6)+t*t*(R+75)}return lerp(.06,1,a**1.3)};
function stepOrbit(dt){const P=PLC,p=P.warp>0?1-P.warp/WARPT:1;let go=!!P.next;if(!go&&G.mode=='play'&&G.rest>0&&P.wave==G.wave){const n=routeOf(G.wave+1),r=routeOf(G.wave);go=n[0]!=r[0]||n[0]=='orbit'}
 if(go){if(!P.lv)P.sd=P.sx?Math.sign(P.sx):flip();P.lv=min(1,(P.lv||0)+dt/(P.now=='ring'?ROT[0]+ROT[1]:LVT))}else P.lv=0;
 if(P.ar==null)P.ar=1;if(P.ar<1&&(p>=.56||p<.3))P.ar=min(1,P.ar+dt/(P.now=='ring'?RINGT:ART))}
const WARPT=6.5,warpK=()=>PLC.warp>0?sin(PI*(1-PLC.warp/WARPT))**2:0; // 0 to 1 and back
function makePlaces(){
 makeCosmos();makeDyson();makePulsar();makeHyper();makeUnmaker();makeMega();makePlanet();makeBattle();makeVoyage();BOSS3D.hole=buildHole;
 PLC.old=[...gates,sun];PLC.stars=S3.children.find(o=>o.renderOrder==-4.5&&o.isPoints);PLC.far=S3.children.find(o=>o.renderOrder==-4.6&&o.isPoints)}
function drawPlaces(dt,v,I){
 const P=PLC,t=G.voy?G.voy.s:G.fall?G.fall.s:null,d=BHdim(t);
 // The route follows the wave. In the menu the game shows itself off.
 if(G.mode=='play'&&P.wave!=G.wave&&!(P.warp>0&&!P.next)&&!G.voy&&!G.fall){P.wave=G.wave;warnPlace(G.wave);const r=routeOf(G.wave);if(P.now==r[0]&&P.n==(r[1]||0))P.q=0;goTo(r[0],r[1]||0)}
 if(G.mode=='menu'&&(P.now=='deep'||P.now=='inside')&&!P.next)goTo('orbit',0);
 if(P.warp>0){const was=P.warp;P.warp=max(0,P.warp-dt);
  if(P.next&&was>WARPT*.66&&P.warp<=WARPT*.66){if(P.now!=P.next&&!FADES[P.now])P.w[P.now]=0;P.now=P.next;P.n=P.nn;P.next=null;P.q=0;P.ar=0;P.lv=0;P.sd=flip();P.sx=0;if(G.mode=='play'&&P.now!='hole'&&!G.boss)say(P.now=='orbit'?WORLDNAMES[P.n%NW]:PLACES[P.now].name,`Wave ${G.wave}`)}}
 stepOrbit(dt);const S=PLACES[P.now],go=P.next?0:1;
 for(const k in P.w){const on=P.now==k&&go,f=FADES[k];P.w[k]=clamp(P.w[k]+(on&&!(f&&P.lv)?dt*(f?.3:1.5):P.now==k&&!f?0:-dt*(f?.36:3)))} // the lines of the jump hide the change
 BHclear=lerp(BHclear,S.clear,min(1,dt*.6));P.bg=lerp(P.bg,S.bg,min(1,dt*.6));bg.style.opacity=(P.bg*d).toFixed(2);
 const dv=P.w.deep*d;for(const o of P.old)o.visible=dv>.5;const mg=max(P.w.relay,P.w.ring,P.w.quarry,P.w.warworlds,P.w.kerr)*d;if(P.shards)P.shards.visible=mg<.05&&!G.boss?.def;runSky(dt,d);
 P.land=lerp(P.land??1,S.land*d*go*(G.voy||G.fall?0:1),min(1,dt*1.5));LAND.visible=P.land>.02;LAND.uV.value=P.land;
 // How far into this flight we are, 0 to 1. The star and the swarm move with it.
 if(G.mode=='play'&&!P.next&&P.wave==G.wave)P.q=max(P.q,lerp(P.q,clamp(1-(G.left-1)/G.len),min(1,dt*.8)));
 const near=P.w.dyson>P.w.star;drawCosmos(dt,v,I,max(P.w.star,P.w.dyson)*d,{q:P.q,dyson:near});drawDyson(P.w.dyson*d);drawPulsar(dt,I,P.w.pulsar*d);drawHyper(dt,I,P.w.relay*d);drawUnmaker(dt,v,I,P.w.unmaker*d);drawEscort(dt);drawRing(dt,v,P.w.ring*d);drawQuarry(dt,I,P.w.quarry*d);drawKerr(dt,I,P.w.kerr*d);drawWarworlds(dt,v,I,P.w.warworlds*d);drawPlanet(dt,v,I,P.w.orbit*d,P.n);drawBattle(dt,v,I,P.w.battle*d);
 drawApproach(P.w.hole,P.q);drawVoyage(dt,I,t);runWarn(dt);
 // The shield: on for the whole voyage, and a faint skin while the ship's own shield is charged.
 G.vhit=max(0,(G.vhit||0)-dt*1.6);const on=G.mode=='play',w=G.voy||G.fall?clamp(t*1.5)*clamp((34-t)*1.6):G.tier>=DEF.shd.tier&&G.def.shd<=0?.22:0;
 P.sh=lerp(P.sh||0,on?max(w,G.vhit):0,min(1,dt*6));BHshield(dt,ship.position.x,ship.position.y,ship.position.z,P.sh,G.vhit)}
/* Warnings: a strip across the top, shown before each new place. On the voyage the same strip is the ship's clock. */
const WARN={t:0};
function warn(a,b,hot,sec=4.2){WARN.t=sec;const w=$('warn');w.hidden=false;w.className=hot?'hot':'';$('w0').textContent=hot?'Warning':'Notice';$('w1').textContent=a;$('w2').textContent=b;w.style.animation='none';w.offsetWidth;w.style.animation=''}
function warnPlace(w){if(PLC.warned==w)return;PLC.warned=w;const p=PLACES[routeOf(w)[0]];warn(p.warn[0],p.name=='Low orbit'?`${p.warn[1]}: ${WORLDNAMES[routeOf(w)[1]%NW]}`:p.warn[1],p.hot)}
function runWarn(dt){if(G.mode!='play'){if(G.mode!='pause'&&!$('warn').hidden)$('warn').hidden=true;return}
 if(G.voy){const w=$('warn'),V=G.voy,[a,b]=voyageClock(V);w.hidden=false;w.className='time';shieldBar(V.hp);if($('w1').textContent!=a)$('w1').textContent=a;if($('w2').textContent!=b)$('w2').textContent=b;WARN.t=.1;return}
 if(G.fall){const w=$('warn'),s=G.fall.s;w.hidden=false;w.className='time';shieldBar(100);$('w1').textContent=s<2.3?'Time shield deployed':'Past the horizon';$('w2').textContent=s<2.3?`1 second here is ${Math.round(7*10**(s*1.6))} years outside`:'Something is in here';WARN.t=1.2;return}
 if(G.sling?G.sling.t<2.4:(G.boss?.def?.drive||G.boss?.def?.survive)&&G.boss.t>1.5&&!G.boss.dying){WARN.t=0;return driveBar(G.sling?1:G.boss.drive||0,G.sling?0:G.boss.sips||0)}
 if((WARN.t-=dt)<=0)$('warn').hidden=true}

// The time shield has its own bar. Empty means the ship freezes in time, and that is the end of the run.
function shieldBar(hp){const k=clamp(hp/100),t=`Time shield ${Math.ceil(hp)}%`,b=$('ts');if($('tsl').textContent!=t){$('tsl').textContent=t;b.style.setProperty('--k',k.toFixed(3));b.className=k<=.25?'bad':k<=.5?'mid':''}}

/* The voyage: when the black hole dies the ship deploys its time shield and falls through, past the end of time and into the next
   universe, which then grows up around it. t is real seconds. s is the time of the pictures in hole.js, which run slower than that. */
const VMAP=[[0,0],[5.5,3],[16,13],[24,19],[34,23.5],[60,34]],VEND=60;
const vTime=t=>{for(let i=1;i<VMAP.length;i++){const[a,b]=VMAP[i-1],[c,d]=VMAP[i];if(t<c)return b+(d-b)*(t-a)/(c-a)}return 34};
const VOYAGE=[[.2,'Time shield deployed'],[5.5,'Falling through time'],[9,'The last stars go out'],[14,'The end of time'],[17,'Nothing'],[18.9,'Big bang'],[21.5,'The first light'],[25,'The cosmic web forms'],[30,'The first stars ignite'],[36,'Gas falls into spirals'],[43,'Galaxies mature'],[52,'The first worlds'],[56,'A grown universe']];
const VAGE=[[15,1e-3],[17,3.8e5],[19,5e7],[22,4e8],[24.5,1.2e9],[28,5e9],[31,9e9],[34,13.8e9]];
const years=y=>y<1e3?'First moments':y<1e6?`${floor(y/1e3)*1e3|0} years old`.replace(/(\d)(?=(\d{3})+ )/,'$1,'):y<1e9?`${Math.round(y/1e6)} million years old`:`${(y/1e9).toFixed(1)} billion years old`;
function voyageClock(V){let a='';for(const[t,n]of VOYAGE)if(V.t>=t)a=n;const s=V.s;let b;
 if(s<3)b=`1 second here is ${Math.round(7*10**(s*1.6))} years outside`;else if(s<13)b=`10^${Math.round(lerp(10,100,(s-3)/10))} years have passed`;else if(s<15)b='No time at all';
 else{let y=VAGE.at(-1)[1];for(let i=1;i<VAGE.length;i++){const[p,q]=VAGE[i-1],[r,u]=VAGE[i];if(s<r){y=q*(u/q)**((s-p)/(r-p));break}}b=years(y)}return[a,b]}
function startVoyage(t=0){G.voy={t,s:vTime(t),hp:100,calm:0,ice:0};PLC.now='hole';for(const k in PLC.w)PLC.w[k]=0;G.q=[];G.bars=[];G.left=0;G.shake=.8;const[x,y]=arch(G.u,22*unit);fxRing(x,y,150*unit,200,.7,9);fxRing(x,y,240*unit,265,1.1,6);flare(G.u,.02,205,5,1)}
function stepVoyage(dt){const V=G.voy;V.t+=dt;if(!V.ice&&(V.calm+=dt)>4)V.hp=min(100,V.hp+dt*3); // fly clean for a while and it charges again
 V.s=vTime(V.t);
 if(V.s>15&&!V.bang){V.bang=1;G.shake=.9;G.vhit=1}
 if(V.t>=VEND){G.voy0=Math.round(V.hp);G.voy=null;BHsky=1;G.universe++;G.bossDone=true;G.score+=2000+G.voy0*20;G.lives=min(MAXL,G.lives+1);nextWave()}}
function voyageBeat(n){const t=G.voy.t;if(t>1&&t<13&&n%6==1){sendWreck(rnd(-.8,.8));if(t>7&&n%12==1)sendWreck(clamp(G.u+rnd(-.12,.12),-.8,.8))}
 if(t>16.8&&t<34&&n%6==0)microField(n);
 if(t>40&&t<52&&n%12==0)microField(n);
 if(t>6&&t<14.5&&n%4==3)sendRow([['rock',clamp(G.u+rnd(-.3,.3),-1,1),{sz:rnd(.7,1.3),r:.14,hp:1}],['rock',rnd(-.95,.95),{sz:rnd(.6,1.2),r:.13,hp:1}]]);
 if(t>32&&t<54&&n%4==0)sendRow([[random()<.5?'foe':'rock',rnd(-.8,.8),{sz:1,r:.14,hp:1}]])}

/* Motherships hold their distance and launch drones. Both take a lot of fire, so pick one and stay on it. */
const MOTHER={n:'mothership',pts:400,hp:100,tough:1,mother:1,sway:()=>0,build:()=>buildMother()},DRONE={n:'drone',pts:60,hp:10,tough:1,sway:()=>0,build:()=>buildDrone()};
const isMother=e=>!!e.f?.mother&&!e.dead;
function sendMother(){const e=spawn('foe',0,1.25,MOTHER),s=flip(),n=G.ents.filter(isMother).length;
 e.max=e.hp=Math.round(55+G.tier*20+G.wave*6+G.heat*60);e.r=.36;e.u0=s*(n>1?.45:.15);e.path=()=>sin(G.ph*PI/16*s+n*2)*.42;e.beat=0;e.launch=0;e.sway=0;warn('Mothership inbound','Focus your fire',true,2.6)}
function motherBeat(e){if(e.z>.75)return;const b=e.beat++,every=G.tier==MAXT?4:6;
 if(b>44)e.gone=1;if(e.gone||b%every!=every-1&&b%every!=every-2)return;
 if(b%every==every-2)return e.open=1;e.open=0;if(G.ents.filter(x=>x.f==DRONE).length<6)sendDrone(e.u,e.z-.03)}
function sendDrone(u,z){const e=spawn('foe',u,z,DRONE);e.max=e.hp=Math.round(5+G.tier*2.3+G.heat*8);e.r=.15;e.sway=0;e.spd=.62;e.hunt=1;e.t0=.4;return e}
// A thin ring shows how much a tough one has left.
function drawTough(){for(const e of G.ents){if(!e.f?.tough||e.dead||e.z<0||e.hp>=e.max)continue;const[x,y,q]=place(e.u,e.z,e.f.mother?2.6:.2),r=(e.f.mother?150:46)*unit*q+4,k=e.hp/e.max;
  c.lineCap='butt';P();c.arc(x,y,r,-PI/2,-PI/2+TAU*k);c.lineWidth=5;c.strokeStyle='#05010caa';c.stroke();c.lineWidth=2.5;c.strokeStyle=k>.5?'#dfe9ff':k>.25?'#ffb14a':'#ff3a4a';c.stroke()}}

/* Automatic defences of the bigger ships. Each saves the ship once, then has to recharge. */
const DEF={shd:{tier:4,rest:26,c:'#7ff0ff',say:'Shield: takes one hit'},pdc:{tier:5,rest:18,c:'#ffb14a',say:'Point defence: shoots down what gets close'},warp:{tier:6,rest:30,c:'#c88bff',say:'Warp jump: escapes to a free path'}};
const ready=k=>G.tier>=DEF[k].tier&&G.def[k]<=0,TRACE=[];
function defences(dt){
 for(const k in DEF)G.def[k]=max(0,G.def[k]-dt);if(G.voy||G.hit>0||G.inv>0)return;
 const sp=pace(),hits=G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.under&&!e.touched&&!e.hold&&e.z>-.02&&abs(e.u-G.u)<e.r+HITW+.02&&e.z/(sp*e.spd)<.42);if(!hits.length)return;
 if(ready('pdc')&&hits.some(e=>!e.f?.hard)){G.def.pdc=DEF.pdc.rest; // the guns take the three nearest threats
  G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.hold&&e.z>0&&e.z<.3&&abs(e.u-G.u)<.45).sort((a,b)=>a.z-b.z).slice(0,3).forEach(e=>{const[x,y,q]=place(e.u,e.z);TRACE.push({x,y,t:0});hitFoe(e,e.f?.tough?14:9,false,x,y,q)});
  const[a,b]=arch(G.u,60*unit);pop(a,b,'POINT DEFENCE',38,.9);G.hit=max(G.hit,.12);return}
 if(ready('warp')&&hits.some(e=>e.z/(sp*e.spd)<.2)){G.def.warp=DEF.warp.rest;let best=G.u,q=-9; // the widest gap, nearer ones first
  for(let u=-.95;u<=.96;u+=.1){let g=.5;for(const e of G.ents)if(!isPick(e)&&!e.dead&&!e.hold&&e.z>-.05&&e.z<.4)g=min(g,abs(e.u-u)-e.r);g-=abs(u-G.u)*.12;if(g>q&&abs(u-G.u)>.15){q=g;best=u}}
  const[x,y]=arch(G.u,22*unit),[x2,y2]=arch(best,22*unit);fxRing(x,y,90*unit,275,.45,8);fxRing(x2,y2,110*unit,275,.5,8);TRACE.push({x,y,x2,y2,t:0});G.u=best;G.v=0;G.dash=0;G.hit=max(G.hit,.3);pop(x2,y2-46*unit,'WARPED',275,1)}}
function shieldTakes(){if(!ready('shd'))return false;G.def.shd=DEF.shd.rest;G.hit=.9;G.vhit=1;G.shake=.3;const[x,y]=arch(G.u,60*unit);pop(x,y,'SHIELD HELD',190,1);return true}
function drawDefences(dt){
 const[sx,sy]=arch(G.u,22*unit);c.lineCap='round';
 for(const p of TRACE){p.t+=dt;const k=p.t/(p.x2==null?.22:.4);if(k>=1)continue;c.globalAlpha=1-k;
  if(p.x2!=null){P();c.moveTo(p.x,p.y);c.lineTo(p.x2,p.y2);c.lineWidth=26*unit*(1-k);c.strokeStyle='#8a4dff';c.stroke();c.lineWidth=7*unit*(1-k);c.strokeStyle='#f3e8ff';c.stroke();continue}
  for(let i=0;i<5;i++){const a=(k*1.6+i*.2)%1,b=min(1,a+.14);P();c.moveTo(lerp(sx,p.x,a),lerp(sy,p.y,a));c.lineTo(lerp(sx,p.x,b),lerp(sy,p.y,b));c.lineWidth=3.5*unit;c.strokeStyle='#ffc56b';c.stroke()}}
 c.globalAlpha=1;for(let i=TRACE.length;i--;)if(TRACE[i].t>.4)TRACE.splice(i,1);
 // One short bar for each defence the ship has, above the dodge bar.
 const x0=COLX+min(COLW*.28,150)-81,w=50;Object.keys(DEF).forEach((k,i)=>{const D=DEF[k];if(G.tier<D.tier)return;const q=1-G.def[k]/D.rest,x=x0+i*(w+6),y=H-152-(KEYS.on?22:0);rr(x-2,y-2,w+4,8,4);c.fillStyle=INK;c.fill();rr(x,y,max(4,w*q),4,2);c.globalAlpha=q<1?.5:1;c.fillStyle=D.c;c.fill();c.globalAlpha=1})}

/* Shortcuts for testing: a row of places in the menu, and keys 1 to 9 and 0 on a computer. */
const JUMP=[['Planet',1],['Fleet battle',2],['Star',10],['Mothership',2,21],['Dyson swarm',5],['Black hole',8,9],['New universe',8,0],['Big bang',8,0],['Galactic relay',6],['Neutron star',9],['Stellar deconstructor',11],['Ringworld',4],['Black hole quarry',3],['War worlds',7],['Spinning black hole',13],['Open dark',32],...WORLDNAMES.slice(1).map((n,i)=>[n,1,null,i+1])];
function jump(i){const j=JUMP[i];if(!j)return;PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;const w=j[1];begin({wave:w,tier:w==8?6:5,...j[2]==null?{}:{left:j[2]},...j[3]?{world:j[3]}:{}});if(w==8)G.wait=24;if(i==6||i==7){G.wait=0;PLC.wave=8;PLC.warned=8;PLC.now='hole';for(const k in PLC.w)PLC.w[k]=0;startVoyage();if(i==7)G.voy.t=15.5}}
addEventListener('keydown',e=>{const n=+e.key;if(n>=1&&n<=9&&G.mode!='play'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)labPlay(LABS[0][1][n-1])});
