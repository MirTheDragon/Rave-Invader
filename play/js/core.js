/* On the web the game is a single file. A page that still asks for this file there is an old copy of it: send it to the newest one. */
if(/githack|github\.io/.test(location.host))(()=>{const k='ri-old',n=+(sessionStorage.getItem(k)||0);if(n>2)return;sessionStorage.setItem(k,n+1);location.replace((n?'https://mirthedragon.github.io/Rave-Invader/play/':location.pathname)+'?v=5.6.3'+(n?'.'+n:''))})();
const $=i=>document.getElementById(i),TAU=Math.PI*2,{sin,cos,abs,min,max,floor,random,PI,hypot}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a),pick=a=>a[floor(random()*a.length)];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};

/* ---------- LAYOUT: the arch and its perspective ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');let W=0,H=0,COLW=0,COLX=0,FLAT=false,vx=0,vy=0,ay=0,Ra=0,PW=0,unit=0,T=0;
const SPAN=1.09,WK=SPAN/.86,KU=.66/SPAN; // WK: how much wider the road is than the one its drawing was tuned for
// SPAN: half the field's width in lane units, and the factor that keeps things their own size on a wider field
let SHS=.8; // the ship's size, set in resize()
function resize(){
 const r=$('game').getBoundingClientRect(),d=min(devicePixelRatio||1,1.75);W=max(1,r.width);H=max(1,r.height);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
 bg.width=max(1,W*d*bgScale|0);bg.height=max(1,H*d*bgScale|0);
 // The picture is always composed like a phone held upright: COLW is the width of that column, COLX its left edge. A wider window shows more of
 // the world on both sides of it. Only a phone held sideways, too low for a column, has a layout of its own: FLAT.
 FLAT=W>H*1.05&&H<500;const land=FLAT;COLW=land?W:min(W,max(H*.5625,360));COLX=(W-COLW)/2;$('ui').style.width=COLW+'px';PW=land?min(max(W-420,W*.4),H*1.15):COLW;Ra=PW*(land?.58:.5);SHS=land?.8:.88;vx=W/2;
 const a0=land?H-92:H-256;ay=a0+H*(land?.055:.10);vy=max(82,a0*.3)+H*.10;unit=clamp(PW*.00185,.5,1.15);view(0);if(window.THREE&&typeof resize3=='function')resize3();
}

/* The camera. f slides from the wide view (0) to a low chase view over the ship's shoulder (1).
   d: distance behind the ship, p: pixels per unit at the ship, cx: sideways shift, hc: height over the road. */
const VW={ti:0,spd:0,tilt:0,gv:0,ox:0,f:0,d:12,p:1,vy:0,ay:0,cx:0,hc:7};
// Wreckage and blood shrink as they come close to a fast camera, so that nothing in the air fills the picture. d: world units ahead of the ship.
const nearK=d=>lerp(1,clamp((d+1)/11,.12,1),clamp(VW.spd*1.6));
function view(dt){
 // Playing well pulls the camera in, and so does fast, loud music. A hit or a quiet part lets it drift back out.
 const beatF=clamp((M.bpm-100)/45)*clamp((M.fast-.25)/.35),go=G.mode!='play'?0:clamp(G.flow*.42+beatF*.16+(G.frenzy>0?.2:0));
 // Real speed, 0 to 1. Getting faster pulls the camera in behind the ship and stretches the view. VW.av is what the eye got used to in the
 // last seconds: when the speed stays, the camera goes back out.
 {const s=G.mode!='play'?0:clamp((pace()-.27)/.36+(G.boost>0?.45:0)+warpK()*.6+(G.voy?.25:0));VW.av=lerp(VW.av||0,s,1-Math.exp(-dt/2.6));const k=clamp(s-.72*VW.av);VW.spd=lerp(VW.spd,k,1-Math.exp(-dt*(k>VW.spd?2.2:1.5)))}const q=clamp(VW.spd*1.4)**1.3*(TR[trip].v<.5?.5:1);
 VW.f=lerp(VW.f,go*(TR[trip].v<.5?.5:1),1-Math.exp(-dt*.9));const f=VW.f*VW.f*(3-2*VW.f),P0=Ra/6*(1-(FLAT?.06:.24)*abs(sin(VW.tilt)));
 VW.d=lerp(lerp(12,7.6,f),5.2,q);VW.p=P0*lerp(lerp(1,1.14,f),1.3,q)*(1+.025*q*M.pulse+.014*(HA.r4+HA.r16)*TR[trip].v);{VW.ti=lerp(VW.ti,G.boss?.def?.mini?.35:G.boss?.def||G.fall?.t>2?1:0,1-Math.exp(-dt*1.1));const v=lerp(vy,max(vy,ay*(FLAT?.47:.42)),VW.ti);VW.vy=lerp(v,lerp(v,ay,lerp(.26,.36,q)*(1-.45*VW.ti)),max(f,q))} // a titan needs sky, so the horizon sinks
 VW.ay=ay+16*unit*f;VW.hc=(VW.ay-VW.vy)/VW.p;
 {const e=FLAT?.38:.68;VW.cx=surf(G.u*SPAN,0)[0]*lerp(e,.8,f)+.35*f} // the view slides along with the ship, more on a narrow screen
 // In a steep bank the low side of the road would sink under the buttons, so the view rides up with the ship.
 {const J=slK();VW.vy-=H*(FLAT?.08:.085)*J.dive*(1-J.out)*(TR[trip].v<.5?.4:1);VW.hc=(VW.ay-VW.vy)/VW.p} // looking down in the dive
 const lift=max(0,sin(VW.tilt)*VW.p*(surf(G.u*SPAN,0)[0]-VW.cx))*(FLAT?.95:1);VW.ay-=lift;VW.vy-=lift*.8;VW.hc=(VW.ay-VW.vy)/VW.p;
 // The turn is about a point between the ship and the horizon, and leans after the ship, so that both stay in the picture.
 const S=sin(VW.tilt);VW.ox=-.52*(VW.ay-VW.vy)*S-abs(S)*(FLAT?.2:.62)*VW.p*(surf(G.u*SPAN,0)[0]-VW.cx);
 {const X=arch(G.u)[0],m=COLX+COLW*(FLAT?.10:.20);VW.ox+=max(0,m-X)-max(0,X-W+m)}} // the ship never leaves the picture
// The road is a shallow trough. a is the lane coordinate (6 a = distance along the surface), h the height above it.
// RK is the radius of the curve: bigger is flatter. surf in scene.js is the same sum.
const RK=16,LEAN=6/RK;
const surf=(a,h)=>{const p=a*LEAN;return[sin(p)*(RK-h),RK-cos(p)*(RK-h)]};
const arch=(u,h=0)=>{const[x,y]=surf(u*SPAN,h*6/Ra);return tilted(vx+VW.p*(x-VW.cx),VW.ay-VW.p*y)};
// The picture tips with the road, around the point of the road under the middle of the screen. aim3 in scene.js tips the 3D camera the same way.
const tilted=(x,y,k)=>{const C=cos(VW.tilt),S=sin(VW.tilt),dx=x-vx,dy=y-VW.ay;return[vx+VW.ox+dx*C-dy*S,VW.ay+dx*S+dy*C,k]};
const persp=z=>VW.d/(VW.d+50.4*max(z,-.0143*VW.d));
// The road bends: sideways, over hills, and with a twist. Nothing moves at the ship, so aiming stays honest.
// d is the distance ahead in world units. PATH.a..c are phases that roll as the road scrolls. bendF in scene.js is the same sum.
const PATH={a:0,b:1,c:2,r:0,x:9,y:5,t:.35,o:0};
function bend(d){d=max(0,d);const w=d*d/(d*d+900);return[w*PATH.x*(sin(PATH.a+d*.042)-sin(PATH.a)*.5),w*(PATH.y*(sin(PATH.b+d*.055)-sin(PATH.b)*.5)),w*PATH.t*sin(PATH.c+d*.03)]}
// The road also rolls around a line PIV above its floor, all the way over in a corkscrew. o is how far, r the phase.
const PIV=3.5,rollAt=d=>{d=max(0,d);return d*d/(d*d+900)*PATH.o*(sin(PATH.r+d*.04)-sin(PATH.r)*.5)};
const road=(a,h,d)=>{const b=bend(d),q=surf(a+b[2],h),r=rollAt(d),C=cos(r),S=sin(r),y=q[1]-PIV;return[q[0]*C-y*S+b[0],q[0]*S+y*C+PIV+b[1]]};
function place(u,z,dh=0){const s=persp(z),q=road(u*SPAN,22*unit*6/Ra+dh,50.4*z);
 return tilted(vx+VW.p*s*(q[0]-VW.cx),VW.vy+VW.p*s*(VW.hc-q[1]),s)}
/* Four moving lights shared by every material: shots, muzzle flashes and kills. Positions are in camera space. */
const NL=4,LIT={sp:{value:Array.from({length:NL},()=>new THREE.Vector4(0,0,-999,0))},sc:{value:Array.from({length:NL},()=>new THREE.Vector3())},extra:[]};
const SHOTL=`uniform vec4 uSP[4];uniform vec3 uSC[4];
vec3 shotL(vec3 p,vec3 n){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 d=uSP[i].xyz-p;float q=dot(d,d);c+=uSC[i]*(uSP[i].w/(1.+q*.2))*(.3+.7*max(dot(n,d)*inversesqrt(q+.01),0.));}return c;}`;
const flare=(u,z,h,i,l=.3)=>{LIT.extra.push({u,z,h,i,l,t:0});if(LIT.extra.length>6)LIT.extra.shift()};
