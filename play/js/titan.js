/* ---------- TITANS: the giant bosses ----------
   A titan stands far down the road and far above it. Its attacks travel down lanes: first the lane is marked, then the blow comes
   down it from the boss to the ship. Standing in a marked lane when the blow arrives hurts. Titans also breed small monsters.
   Each one lives in its own file, js/t-*.js, and registers itself with titan({...}). See the notes at titan(). */
const TITANS=[],TI={mesh:[],heads:[],pool:new Map()};
/* titan(d): d =
   type      short id. name, line: what the banner says.
   build()   returns {obj, update(t,beat,hue,hurt,B)} like every monster. obj is built around its own origin in world units, looking at +z.
   h, vz     where it stands: height of the origin over the road in world units, and depth (1 is 50 units ahead, 2 is 100). Default 6 and 1.
   steady    0..1, how far it ignores the bends of the road, so that a giant stays in view. Default .6.
   hw        half width in lanes that shots can hit. Default .5.
   hp        times the usual boss health. Default 1.
   stages    default 3.  move(B,ph) returns the lane u it wants to stand in (ph: beats). Default a slow drift.
   atk       list of {n:'NAME', from:stage (1), run(B,k)}: run places strikes and returns how many beats the attack takes. k is the difficulty, 0..1.5.
   beat(B,b) optional, called on every beat. breed: beats between broods, default 10, and brood(B) to choose them.
   survive   1 for the one in the dark. It stays until the player escapes or it dies. Hits push it back (B.near, 0..1), and when it gets to 1 it takes a bite. Its health is in health.js. */
function titan(d){d={h:6,vz:1,steady:.6,hw:.5,hp:1,stages:3,breed:10,move:(B,ph)=>sin(ph*PI/16)*.35,...d};TITANS.push(d);BOSS3D[d.type]=d.build;return d}
const titanOf=t=>TITANS.find(d=>d.type==t);
const bossW=(B,w)=>B.def?B.born&&B.def.hw2||B.def.hw:w,bossK=B=>clamp((B.two?.35:0)+(G.wave-4)/24+(B.stage-1)*.18+G.heat*.3+(B.wild?.2:0),0,1.2);
/* strike(B,o): one blow down one lane. Times are in beats.
   u, u1     lane at the start, and at the end for a sweep (default the same). w: half width in lane units (default .16; the ship is .04).
   warn      how long the lane is marked, default 3. Never less than about a second. delay: beats before the marking starts.
   fly       beats from the boss to the ship, default 1. hold: how long the lane stays deadly after that, default .35. A sweep moves during hold.
   kind      'beam' (a column of plasma), 'wave' (a rolling wall of shock), 'claw' (something solid, needs head), 'none' (marking only, draw it yourself).
   hue       0..1. head: ()=>{obj,update(k,st,beat)} a model that travels at the front of the blow, looking at +z, k 0..1 along the road then 1..2 while it holds and leaves.
             Give the same function every time, so bodies are reused. tall: height of a beam or wave in units, default 1.6. */
function strike(B,o){const s={u:0,w:.16,warn:3,delay:0,fly:1,hold:.35,kind:'beam',hue:.02,tall:1.6,b:G.ph,...o};s.u=clamp(s.u,-1,1);s.u1=s.u1==null?s.u:clamp(s.u1,-1,1);
 s.warn=max(s.warn*(1-.12*min(1,bossK(B))),1.2*M.bpm/60);if(B.ev>1){s.warn*=.87;s.fly*=.85;s.delay*=.9}if(B.uni){s.warn*=.86;s.fly*=.88;s.delay*=.85}if(B.born&&B.type=='widow1')s.warn*=1.2;s.from=B.u;s.raw=1;if(B.wild)s.hue=random();(B.st??=[]).push(s);return s}
/* The referee. Every new blow passes here before it is shown. What is marked on the road at one time always leaves a clear stretch to stand in, and
   there are never more than three blows to read (a wall with a gap counts as one), and only two, with more room, while fighters or mines are about. What comes too soon has to wait for a
   later beat, or is left out if that would take too long. extra: a blow that may simply be left out. */
const CLEAR0=.36,CLEAR1=.50,craft=()=>G.ents.some(isDF),visEnd=s=>s.b+s.delay+s.warn+s.fly+s.hold;let WID=0;
function clearing(L){const I=L.map(s=>[min(s.u,s.u1)-s.w-.045,max(s.u,s.u1)+s.w+.045]).sort((a,b)=>a[0]-b[0]);let x=-1.03,m=0;for(const[a,b]of I){m=max(m,min(a,1.03)-x);x=max(x,b)}return max(m,1.03-x)}
function referee(B){const N=B.st.filter(s=>s.raw);if(!N.length)return;const old=[...B.st.filter(s=>!s.raw&&!s.dead),...G.gaps.filter(g=>g.z>-g.l&&!g.heal).map(gapBlow)],few=craft(),cap=few?2:3,CLEAR=few?CLEAR1:CLEAR0,at=s=>s.b+s.delay,count=L=>new Set(L.map(s=>s.wid||s)).size;
 N.sort((a,b)=>at(a)-at(b));const G2=[];for(const s of N){const g=G2[G2.length-1];if(g&&at(s)-at(g[0])<.15)g.push(s);else G2.push([s])}
 let push=0;for(let g of G2){
  // on its own it must leave room: the longest sweep is cut short, and then blows are taken out
  for(let i=0;i<14&&clearing(g)<CLEAR;i++){const s=g.reduce((a,b)=>abs(b.u1-b.u)>abs(a.u1-a.u)?b:a);if(abs(s.u1-s.u)>.15)s.u1=lerp(s.u1,s.u,.15);else if(g.length>1&&!s.wid){let best=0,q=-1;g.forEach((_,j)=>{const c=clearing(g.filter((_,k)=>k!=j));if(c>q){q=c;best=j}});g[best].dead=1;g=g.filter((_,j)=>j!=best)}else break}
  while(count(g)>cap){const s=g.splice(1+floor(random()*(g.length-1)),1)[0];s.dead=1}
  let k=0;const ok=q=>{const t0=at(g[0])+q,t1=max(...g.map(visEnd))+q,L=old.filter(s=>at(s)<t1&&visEnd(s)>t0);if(!L.length)return true;
   // each moment at which something new shows up is looked at
   return[t0,...L.map(at).filter(t=>t>t0)].every(t=>{const S=[...L.filter(s=>at(s)<=t&&visEnd(s)>t),...g];return count(S)<=cap&&clearing(S)>=CLEAR})};
  const most=g[0].extra?0:16;k=push;while(!ok(k)&&k-push<=most)k++;if(k-push>most){for(const s of g)s.dead=1;continue}
  for(const s of g){s.delay+=k;s.raw=0;old.push(s)}push=k}
 for(const s of N)s.raw=0;B.st=B.st.filter(s=>!s.dead);if(push)B.busy=max(B.busy,Math.ceil(max(...old.map(visEnd))-G.ph)-2)}
// Everything but one gap. gap: lane, gw: half width of the way through.
function strikeWall(B,gap,gw,o){gap=clamp(gap,-.8,.8);gw=max(gw,.2);o={...o,wid:++WID};const a=-1.1,b=gap-gw,c=gap+gw,d=1.1;if(b-a>.12)strike(B,{...o,u:clamp((a+b)/2),u:(a+b)/2,w:(b-a)/2});if(d-c>.12)strike(B,{...o,u:(c+d)/2,w:(d-c)/2})}
// Small monsters that come out of the titan and hunt. n: how many. o.f: a kind from FOES by its n, o.u: lanes.
function brood(B,n,o={}){const room=(G.boss?.def?5:9)-G.ents.filter(e=>e.kind=='foe').length;n=min(n,room);if(n<1)return;const c=COLS.slice().sort(()=>random()-.5);
 const f=o.f&&FOES.find(f=>f.n==o.f);sendRow(Array.from({length:n},(_,i)=>['foe',o.u?o.u[i%o.u.length]:c[i%NC],{sway:.5,spd:.8,...f?{f}:{}}]),min(.95,B.z),B.u)}
const lane=()=>clamp(G.u+rnd(-.05,.05),-1,1),lead=(k=.35)=>clamp(G.u+G.v*k,-1,1);

function titanStart(d,trial){const wild=G.wave>16&&!trial?1:0;G.boss={wild,type:d.type,def:d,name:d.name+(wild?' Unchained':''),u:0,u0:0,z:min(.95,d.vz),t:0,flash:0,mad:false,stage:1,stages:d.survive?3:d.stages,shift:0,tell:null,beat:0,q:[],i:0,st:[],busy:4,near:0,dying:0,last:-1,left:d.survive||0};
 const B=G.boss,hp=segSum(B);B.hp=B.max=d.survive||hp;G.q=[];G.bossDone=true;G.trial=trial?d.type:null;for(const e of G.ents)if(isMother(e))e.gone=1;say(d.name,d.line);if(d.survive)voidStart(B)}
function titanBeat(B){if(B.stun>0||B.flee)return;const d=B.def,b=B.beat++;if(B.dying||B.shift>0)return;
 d.beat?.(B,b);
 if(d.survive&&b%(B.ev?B.drive>=1?26:17:21)==9)spawn(boltOK()&&random()<.35?'bolt':'power',rnd(-.7,.7),B.z);
 if(d.survive&&!B.ev){const st=min(3,1+floor(3*(B.drive||0)));if(st>B.stage){B.stage=st;B.mad=true;G.shake=.6;if(st<3||B.drive<.9)say(B.name,['','','It is closer','The time drive is almost full'][st])}}
 if(b>3&&(!B.two||B.born)&&b%d.breed==d.breed-2)(d.brood||(B=>brood(B,1+B.stage)))(B);
 if(!d.survive&&b%26==25)treat(rnd(-.6,.6),B.z);
 // Unchained: it throws one more blow at the ship between its attacks, as long as a way out stays open.
 if((B.wild||B.pack||B.two&&B.born)&&b%8==2&&!craft()&&!B.st.some(s=>s.w>.3)&&B.st.length<5){const u=lead(.2),w=.12,L=[...B.st,{u,u1:u,w}],free=u=>!L.some(s=>u>min(s.u,s.u1)-s.w-.06&&u<max(s.u,s.u1)+s.w+.06);let n=0,m=0;for(let x=-.95;x<=.95;x+=.05){n=free(x)?n+1:0;m=max(m,n)}if(m>=5)strike(B,{u,w,warn:2.5,hold:.3,extra:1})}
 if(--B.busy<=0){const L=atksOf(B).filter(a=>(a.from||1)<=B.stage&&(a.ev||0)<=(B.ev||0)),i=L.length>1?(()=>{let i;do i=floor(random()*L.length);while(L[i]===B.last);return i})():0,a=L[i];B.last=a;const k=bossK(B);B.busy=max(2,((a.run(B,k)||5)+(k>.8?0:1))*(B.uni?.72:B.pack?.82:1));const[x,y]=arch(G.u,104*unit);pop(x,y,a.n,8,1)}
 if(!d.survive&&!d.escape&&!B.pack&&b>150){B.hp-=B.max/40;if(b==151)say('It is bleeding out','Finish it')}}
function titanStep(B,dt){if(B.stun>0&&!B.dying){B.stun-=dt;B.flash=max(0,B.flash-dt*6);if(B.hp>B.max*(1-B.stage/B.stages)+.02)return;B.stun=0}const d=B.def,ph=G.ph;B.t+=dt;B.flash=max(0,B.flash-dt*6);B.shift=max(0,B.shift-dt);B.ping=max(0,(B.ping||0)-dt*5);d.step?.(B,dt,B.t*M.bpm/60);if(B.flee)return fleeStep(B,dt);if(d.escape&&!B.dying){B.drive=min(1,(B.drive||0)+(B.t>4?dt*M.bpm/60/d.escape:0));driveReady(B)}ascStep(B,dt);
 B.u=lerp(B.u,clamp(d.move(B,B.t*M.bpm/60),-1,1),1-Math.exp(-dt*(B.born&&B.def.hw2?7:3)));
 if(B.dying){const was=B.dying;B.dying+=dt/(G.sling?3.2:2.6);if(floor(was*9)!=floor(B.dying*9)){const u=B.u+rnd(-.6,.6);boom(clamp(u,-1,1),B.z-.05);const[x,y]=place(clamp(u,-1,1),B.z,rnd(0,d.h));burst(x,y,.8,14,rnd(0,360));flare(u,B.z,rnd(0,360),7,.5);G.shake=max(G.shake,.5)}
  if(B.dying>=1){const w=d.survive;bossDown(B);if(G.trial&&!G.sling)titanDone(B.won)}return}
 if(d.survive){voidStep(B,dt);if(!(B.shift>0))B.near=clamp(B.near+dt*(.05+.025*B.stage)*(B.ev>1?1.3:B.ev?1.2:1)*(G.tier<6?.65:1));if(B.near>=1){B.near=.3;B.bite=1;G.shake=1;hurt({});say('It touched you','Keep firing to hold it back')}B.bite=max(0,(B.bite||0)-dt)}
 else{const n=B.stages,cut=B.max*(1-B.stage/n);if(B.stage<n&&B.hp<=cut+.01){B.hp=cut;B.stage++;B.mad=true;B.shift=1.5;B.st=[];B.busy=3;G.shake=.8;for(const e of G.ents)if(!isPick(e)&&!e.f?.hard){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,e.hue)}flare(B.u,B.z,B.stage*90,7,.9);say(B.name,`Stage ${B.stage} of ${n}`);treat(B.u,B.z);gapEdges(B);if(d.unfold?.at==B.stage){B.unf=1;B.hp=B.max=segSum(B)}}
  else if(B.hp<=0){if(!B.two&&ascOf(B))return ascend(B);return void(B.dying=.001,B.st=[],G.stop=.12)}}
 if(G.mode!='play')return;
 referee(B);for(const s of B.st){const t=ph-s.b-s.delay;s.p=t<0?-1:t<s.warn?t/s.warn:1+(t-s.warn)/s.fly; // -1 waiting, 0..1 marked, 1..2 on its way, 2.. at the ship
  if(s.p<1)continue;const h=(t-s.warn-s.fly)/s.hold;s.k=clamp(h);const e=s.k*s.k*(3-2*s.k);s.x=lerp(s.u,s.u1,s.u1==s.u?0:e);
  if(!s.fired){s.fired=1;G.shake=max(G.shake,.25);flare(s.u,.8,s.hue*360,5,.4)}
  if(h>=0&&!s.landed){s.landed=1;G.shake=max(G.shake,.45);flare(s.x,.03,s.hue*360,6,.4);const[x,y]=arch(s.x,8);fxSparks(x,y,16,420*unit,s.hue*360);s.onland?.(B,s);gapFrom(B,s)}
  if(h>=0&&h<=1&&G.hit<=0&&G.inv<=0&&abs(G.u-s.x)<s.w+HITW*.6){hurt({});if(G.mode!='play')return}
  if(h>1.8)s.dead=1}
 B.st=B.st.filter(s=>!s.dead)}
// The fight against a boss that is being tried out ends in the menu.
function titanDone(won){const t=G.trial,n=t&&titanOf(t)?.name;setTimeout(()=>{if(G.mode!='play'||G.trial!=t||G.boss)return;if(G.lab)return labEnd(titanOf(t)?.survive&&!won?`You survived it`:`${n} is beaten`);G.mode='over';G.trial=null;IN.fire=false;IN.x=IN.l=IN.r=0;G.boss=null;menu(titanOf(t)?.survive&&!won?`You survived ${n}`:`${n} is beaten`,'Try another one below, or meet them all in the game.','Play the game')},1500)}
function tryTitan(i,wave=TITANS[i]?.wave||[4,4,12,16,20,8][i]||12){const d=TITANS[i];if(!d)return;PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;begin({wave,tier:d.mini?4:6,lives:5,left:0});G.ents=[];PLC.warned=wave;WARN.t=0;if(d.type=='void'){PLC.wave=wave;PLC.now='hole';for(const k in PLC.w)PLC.w[k]=0;return startFall(1)}if(d.drive){PLC.wave=wave;PLC.now='kerr';for(const k in PLC.w)PLC.w[k]=k=='kerr'?1:0;PLC.q=1;PLC.ar=1;PLC.lv=0;PLC.land=0;PLC.bg=PLACES.kerr.bg;BHclear=PLACES.kerr.clear}if(d.warp){PLC.wave=wave;PLC.now='relay';for(const k in PLC.w)PLC.w[k]=+(k=='relay');PLC.q=HY.q=.7;HY.k=1;HY.ring=HYN-1;PLC.ar=1;PLC.lv=0;PLC.land=0;PLC.bg=PLACES.relay.bg;BHclear=PLACES.relay.clear}titanStart(d,1)}

/* Where a titan stands. */
function poseTitan(o,B){const d=B.def;const h=d.h*titanS(d);const vz=B.vz??d.vz;at3(o,B.u,h,vz);const D=DEPTH*vz;o.position.x=lerp(o.position.x,surf(B.u*SPAN,0)[0]*1.6,d.steady);o.position.y=lerp(o.position.y,h,d.steady);o.position.y-=(1-min(1,B.t*.55))**2*h*2.2;if(B.flee){const q=mgS(min(1,B.flee));o.position.z+=DEPTH*vz*1.25*q*q;o.position.y+=h*1.1*q;o.position.x+=(B.u>0?1:-1)*22*q}o.rotation.set(0,0,rollAt(D)*(1-d.steady));if(B.stun>0){const k=min(1,B.stun*2);o.position.x+=sin(T*61)*.10*k;o.position.y+=(sin(T*53)*.08-.5)*k;o.rotation.z+=.14*k+.03*sin(T*47)*k}}
const titanS=d=>1+(d?.grow??.45)*VW.ti; // d.grow: how much bigger it gets as the horizon sinks. Lane-reaching parts must divide by obj.scale

/* The marks and the blows. One tube of light and one flat mark for each strike. */
const NST=14;
function makeStrikes(){const V=`uniform vec4 uL,uS;uniform float uT,uBeat;varying vec2 q;varying float vz;${BEND}`;
 const gm=new THREE.PlaneGeometry(2,1,6,70);gm.translate(0,.5,0);const gb=new THREE.PlaneGeometry(1,1,18,60);gb.translate(.5,.5,0);
 for(let i=0;i<NST;i++){const u={uL:{value:new THREE.Vector4()},uS:{value:new THREE.Vector4()},uM:{value:new THREE.Vector4()},uN:{value:new THREE.Vector4()},uH:{value:0}},o={transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...common(),...u}};
  // uL: lane, half width, near z, far z. uS: progress, strength, height, kind
  const mk=add3(gm,mat({...o,vertexShader:V.replace('uL,uS','uM,uN')+`void main(){q=vec2(position.x,position.y);float z=mix(uM.z,uM.w,pow(position.y,1.5)),a=(uM.x+position.x*uM.y)*${SPAN};vz=z;vec3 B=bendF(z);vec3 S=surf(a+B.z,.12);gl_Position=projectionMatrix*modelViewMatrix*vec4(roadP(S.xy,z),-z,1.);}`,
   fragmentShader:`varying vec2 q;varying float vz;uniform vec4 uM,uN;uniform float uT,uBeat;void main(){float x=abs(q.x),p=uN.x;float ed=smoothstep(.78,.9,x)*smoothstep(1.,.96,x);
   float ch=smoothstep(.42,.5,abs(fract(vz*.16+x*.45+uT*(1.5+4.*p))-.5)*1.);float bl=.55+.45*step(.5,fract(p*p*9.));
   float fill=smoothstep(.0,.04,p-x);vec3 c=mix(vec3(1.,.42,.06),vec3(1.,.06,.05),p);float a=(ed*1.+ch*.55*(1.-x*.4)+fill*.16+.10)*bl*smoothstep(0.,.12,p)*uN.y*smoothstep(75.,45.,vz);gl_FragColor=vec4(mix(c,vec3(1.),ed*p*.35),a*.85);}`}));
  const bm=add3(gb,mat({...o,blending:THREE.AdditiveBlending,vertexShader:V+`void main(){q=position.xy;float k=position.y,z=mix(uL.z,uL.w,k),th=position.x*3.1416,hz=1.+.18*sin(z*.9-uT*30.)+.12*uBeat;vz=z;
    float a=uL.x*${SPAN}+cos(th)*uL.y*${SPAN}*hz,h=.1+sin(th)*uS.z*hz;if(uS.w>.5)h*=smoothstep(0.,.35,k)*smoothstep(1.,.35,k);vec3 B=bendF(max(0.,z));vec3 S=surf(a+B.z,h);gl_Position=projectionMatrix*modelViewMatrix*vec4(roadP(S.xy,max(0.,z)),-z,1.);}`,
   fragmentShader:`varying vec2 q;varying float vz;uniform vec4 uL,uS;uniform float uT,uBeat,uH;vec3 hh(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}
   float n2(vec2 p){return .5+.25*sin(p.x*3.1+sin(p.y*2.3)*1.7)+.25*sin(p.y*4.7+sin(p.x*5.1));}
   void main(){float s=sin(q.x*3.1416),n=n2(vec2(q.x*9.,vz*.55+uT*22.)),m=n2(vec2(q.x*17.-uT*6.,vz*1.3+uT*37.));float core=pow(s,3.)*(.5+.6*n),v=pow(max(0.,n*m*2.2-.35),1.5)*1.6;
   vec3 c=hh(uH+.05*n)*(.28+v+core*.7)+vec3(1.)*pow(core,2.2)*(uS.w>.5?.35:.8);float e=smoothstep(0.,.05,q.y)*smoothstep(1.,.8,q.y);gl_FragColor=vec4(c*uS.y*e,1.);}`}));
  mk.visible=bm.visible=false;mk.renderOrder=1;bm.renderOrder=3;TI.mesh.push({mk,bm,u})}}
// Holes and wrecks have no boss, but their lanes are marked the same way, from the moment they open until they are past.
const hazMarks=()=>{const L=[];for(const e of G.ents)if(e.mk&&!e.dead&&!e.touched&&e.z>.02&&e.f?.ai===hazAI&&L.length<NST)L.push({haz:e,w:e.mk,u:e.path?e.u0:e.u,p:clamp(.25+.2*min(1,e.t0/HAZ.warn)+.55*(1-e.z),0,1)});return L};
function drawStrikes(){const B=G.boss,L=B?.def?B.st:B?[]:hazMarks();const used=new Set();
 TI.mesh.forEach((m,i)=>{const s=L[i];if(!s||s.p==null||s.p<0){m.mk.visible=m.bm.visible=false;return}if(s.haz){m.bm.visible=false;m.mk.visible=true;m.u.uM.value.set(s.u,s.w,-4,max(1,DEPTH*s.haz.z));m.u.uN.value.set(s.p,1.5*clamp(s.haz.t0*3),0,0);return}const u=m.u,far=DEPTH*B.def.vz,p=s.p,go=p-1,front=far*(1-clamp(go)),gone=p>=2?clamp((s.k||0)>=1?((G.ph-s.b-s.delay-s.warn-s.fly)/s.hold-1)/.8:0):0;
  u.uH.value=s.hue;m.mk.visible=p<2;m.bm.visible=p>1&&(s.kind=='beam'||s.kind=='wave');
  {const c=(s.u+s.u1)/2,w=abs(s.u1-s.u)/2+s.w;u.uM.value.set(c,w,-4,far);u.uN.value.set(min(1,p),p>1?.55:1,0,0)}
  if(m.bm.visible){if(s.kind=='beam')u.uL.value.set(s.x??s.u,s.w*(1-gone),p<2?front:-6,far);else{const z=p<2?front:-(p-2)*far*s.fly;u.uL.value.set(s.x??s.u,s.w,z-2,z+9)}u.uS.value.set(1,1-gone,s.tall,s.kind=='wave'?1:0);}
  if(s.head&&p>1&&!(gone>=1)){let l=TI.pool.get(s.head);if(!l)TI.pool.set(s.head,l=[]);let h=l.find(x=>!used.has(x)&&(x.s===s||!x.s||x.s.dead||!L.includes(x.s)));if(!h){h=s.head();inFront(h.obj);S3.add(h.obj);l.push(h);TI.heads.push(h)}h.s=s;used.add(h);const z=front/DEPTH;at3(h.obj,s.x??s.u,0,z);h.obj.rotation.set(0,0,(s.x??s.u)*SPAN*LEAN+rollAt(front));h.obj.visible=true;h.update(p<2?go:1+((s.k||0)+gone)/2,s,M.pulse)}});
 for(const h of TI.heads)if(!used.has(h))h.obj.visible=false}
