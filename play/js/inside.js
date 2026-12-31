/* ---------- INSIDE: the singularity ----------
   The wave before it flies towards the hole (drawApproach). Then the ship falls through the horizon (startFall, stepFall) and comes out
   in here, where all the light that ever fell in is wound round one torn, blinding point. That Which Waits lives here and nowhere else.
   When it lets go, the voyage goes on from here to the end of time. */
const FALLT=5.2; // seconds of falling before the fight
const BHin={x:0,y:9,z:-60,r:11,k:1,on:0,X:0,Y:.05,R:.17}; // where the light is and how big, set by the bat; k 1..0: how much of it is left
const INSIDE=`uniform float uK,uIn;void main(){vec2 q=vQ;float r=length(q)+.002,a=atan(q.y,q.x)/TAU,l=log(r),R0=uR*(1.+.075*uSing);vec3 c=vec3(0.);
  vec3 cold=vec3(.66,.74,1.),old=vec3(.80,.13,.10),k=mix(cold,mix(vec3(.46,.24,.62),old,SS(.5,1.15,r)),SS(.18,.62,r));float x=r-R0,go=uT*.55;
  // the walls: light drawn out into threads and wound up tighter towards the middle
  float b=a+.21*uTr*l+.012*sin(l*7.-uT*.7),w=bhP(vec2(b*22.,l*2.3-go*.55),22.)*.55+bhP(vec2(b*70.,l*4.-go*1.1+5.),70.)*.45;
  float fold=.5+.5*sin(l*9.-go*1.6+w*4.);c+=k*pow(w,3.2)*(.55+.9*fold)*(1.05*exp(-max(x,0.)*3.4)+.13)*SS(0.,.10,x);
  // whole skies that fell in, each one flattened to a thin torn hoop
  for(int i=0;i<5;i++){float f=float(i),p=fract(f/5.+uT*.022),R=R0*1.15+(.03+1.15*p*p),e=(r*(1.+.05*sin(a*TAU*(2.+f)+uT*.5+f*2.))-R)/(.0022+.010*p),h=bhP(vec2(a*(34.+f*9.)+f*3.,f*5.+uT*.15),34.+f*9.);
   c+=k*(exp(-e*e)*.95+.20*exp(-abs(e)*.22))*SS(.30,.78,h)*SS(0.,.12,p)*(1.-SS(.7,1.,p))*(.75+.5*uBeat);}
  // stars pulled long, on their way past
  for(int i=0;i<2;i++){float f=float(i),N=40.+f*34.,y=b*N+f*.4,id=mod(floor(y),N),h=bhH(vec2(id,f*13.+3.)),v=.30/r+go*(.3+.4*h)+h*13.,sg=floor(v),t=v-sg;
   float dx=(fract(y)-.5)*TAU/N*r,wd=.0012+.0036*min(r,1.);c+=mix(k,vec3(.9),.35)*step(.62,bhH(vec2(id+f*57.,sg)))*(1.-SS(wd*.3,wd+.0012,abs(dx)))*(1.-SS(.1,.62,t))*SS(0.,.03,t)*SS(.02,.2,x)*.8;}
  // the point itself: torn open, white, with dark hairs of matter running into it
  float n=bhP(vec2(a*17.+uT*.12,l*3.+uT*.8),17.)*.5+bhP(vec2(a*53.-uT*.2,l*6.+uT*1.7),53.)*.5,s=r*(1.+.62*(n-.5)),dk=1.-SS(R0*.80,R0*1.04,s);
  float hair=pow(bhP(vec2(b*96.,l*2.+uT*1.3),96.),3.);vec3 co=mix(vec3(.93,.95,1.),vec3(.70,.76,.95),SS(.25,1.,r/R0))*(1.-.55*hair*SS(.15,.8,r/R0));
  c+=cold*(exp(-max(x,0.)*13.)*.42+exp(-max(x,0.)*4.)*.09)*(.7+.6*n)*(.55+1.1*uSing)+cold*pow(bhP(vec2(a*44.+uT*.10,3.),44.),5.)*exp(-max(x,0.)*4.4)*1.1;
  c=mix(c,co,dk);c*=uK*uIn*(1.-.45*SS(.7,1.6,r));gl_FragColor=vec4(min(c,vec3(.95)),uA);}`;

function drawInside(dt,w){const u=BH.u,D=cam.position.z-BHin.z,e=1-Math.exp(-dt*5);
 BH.gal.visible=BH.pts.visible=false;BH.o.visible=true;BH.o.material=BH.ins;BHroad(BHclear);
 if(!G.boss?.def?.survive){BHin.k=lerp(BHin.k,1,1-Math.exp(-dt*.8));BHin.r=11;BHin.x=0;BHin.y=9;BHin.z=-60}
 BHin.X=lerp(BHin.X,(BHin.x-cam.position.x)/D,e);BHin.Y=lerp(BHin.Y,(BHin.y-cam.position.y)/D,e);BHin.R=lerp(BHin.R,BHin.r/D,e);BHin.on=min(1,BHin.on+dt*.55);
 u.uC.value.set(BHin.X,BHin.Y);u.uR.value=max(.004,BHin.R);u.uK.value=BHin.k;u.uIn.value=BHin.on*BHin.on;u.uTr.value=.35+.65*TR[trip].v;u.uA.value=w>.95?1:w}

/* The way there: the hole hangs over the end of the road and grows. */
let APP=null;
function drawApproach(w,q){const on=w>.02&&!G.voy&&!G.fall&&!G.bossDone&&routeOf(G.wave)[0]=='hole';if(!on){if(APP)APP.obj.visible=false;return}
 if(!APP){APP=buildHole();S3.add(APP.obj)}poseApproach(w,q)}
function poseApproach(w,q){const s=(1.2+2.6*q*q)*BHss(0,.8,w)*lerp(.06,1,arK()**1.3),z=-lerp(92,56,q);APP.obj.visible=true;APP.obj.scale.setScalar(max(.01,s));APP.obj.position.set(surf(0,0)[0],lerp(9,11,q)-1.8*s,z);APP.update(T,M.pulse,14,0,{stage:2})}

function startFall(trial){G.fall={t:0,s:0,trial:!!trial};G.q=[];G.bars=[];G.left=0;G.bossDone=true;G.rest=G.wait=0;G.shake=.8;for(const e of G.ents)if(!isPick(e)&&e.z>.25)e.dead=1;
 const P=PLC;P.wave=P.warned=G.wave;if(P.now!='hole'||P.next){P.now='hole';P.next=null;P.warp=0;trial=1}
 if(trial){if(!APP){APP=buildHole();S3.add(APP.obj)}poseApproach(1,.8);APP.obj.visible=false}
 const[x,y]=arch(G.u,22*unit);fxRing(x,y,150*unit,200,.7,9);fxRing(x,y,240*unit,265,1.1,6)}
function stepFall(dt){const F=G.fall;F.t+=dt;F.s=min(3,F.t/FALLT*3);if(F.t<FALLT)return;
 G.fall=null;const P=PLC;P.now='inside';P.next=null;P.warp=0;P.q=0;for(const k in P.w)P.w[k]=k=='inside'?1:0;P.land=0;BHclear=PLACES.inside.clear;P.bg=0;BHsky=0;BHin.on=0;BHin.k=1;G.shake=.7;titanStart(titanOf('void'),F.trial)}
// Wrecks, stopped in time, hang on the edge.
function fallBeat(n){const t=G.fall.t;if(t>.4&&t<2.6&&n%3==0)sendWreck(clamp(G.u+rnd(-.5,.5),-.8,.8))}
