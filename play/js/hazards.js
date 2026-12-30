/* ---------- HAZARDS: things that can only be flown around ----------
   Micro singularities pull at the ship and swallow shots. Shipwrecks hang round the black hole, locked in time: they stand still,
   lurch forward on the beat, and stand still again. Neither can be shot, cut or crushed.
   Both are fair warning first: the lane is marked and the thing opens far away, and only then does it come. They fly as
   fast as the ship's own pace makes them. HAZ: seconds of warning, what a hit takes from the time shield, and how hard a hole pulls. */
const HAZ={warn:1.4,micro:11,wreck:14,rock:7,pull:.42};
const hazAI=(e,dt,sp)=>{if(e.t0<HAZ.warn&&e.from==null)e.z=min(e.z,1);else e.z-=dt*sp*e.spd*(e.f===WRECK?lockRate():1)};
const MICRO={n:'micro',pts:0,hp:1e9,hard:1,ai:hazAI,sway:()=>0,build:()=>buildMicro()},WRECK={n:'wreck',pts:0,hp:1e9,hard:1,ai:hazAI,sway:()=>0,build:()=>buildWreck()};
const lockRate=()=>{const f=G.ph-floor(G.ph);return f<.3?2.4:.4}; // averages one, so a wreck still arrives when it should
function sendMicro(u,z=1.05,o={}){const e=spawn('foe',clamp(u,-.95,.95),z,MICRO);Object.assign(e,{r:.13,sway:0,spd:.9,sz:rnd(.9,1.1),mk:.15},o);return e}
function sendWreck(u,z=1.05,from){const e=spawn('foe',clamp(u,-.85,.85),z,WRECK);Object.assign(e,{r:.23,sway:0,spd:.8,tilt:rnd(-1,1),mk:.23});if(from!=null)e.from=from;return e}
// A field of holes with a way through that wanders from side to side, two beats at a time.
function microField(n){const V=G.voy;V.gap=clamp((V.gap??3)+pick([-2,-1,1,2]),0,NC-1);const free=COLS.map((_,i)=>i).filter(i=>abs(i-V.gap)>1).sort(()=>random()-.5);
 if(G.ents.filter(e=>e.f===MICRO&&!e.touched).length>2)return; // never more than four in the sky
 const k=V.mic=(V.mic??-1)+1;
 if(k%4==3){const s=flip(),c=clamp(COLS[free[0]],-.7,.7);for(const k of[0,PI])sendMicro(c,1,{sz:.72,r:.10,mk:k?0:.29,path:e=>sin(e.t0*1.3*s+k)*.18})} // a pair that circles itself
 else free.slice(0,k%4==1&&V.t<35?2:1).forEach(i=>sendMicro(COLS[i],1))}
const microPull=dt=>{for(const e of G.ents)if(e.f===MICRO&&e.z>-.03&&e.z<.3&&!e.touched){const d=e.u-G.u,a=abs(d);if(a>.02&&a<.6)G.u+=Math.sign(d)*dt*HAZ.pull*(1-a/.6)*(1-e.z/.3)*e.sz}};
function shieldWear(e){const V=G.voy,w=e?.f===WRECK?HAZ.wreck:e?.f===MICRO?HAZ.micro:HAZ.rock,was=V.hp;V.hp=max(0,V.hp-w);V.calm=0;const[x,y]=arch(G.u,64*unit);
 if(V.hp<=0){V.ice=.001;G.shake=.5;IN.fire=false;fxRing(x,y,260*unit,195,1.2,10);say('Time shield gone','Freezing');try{navigator.vibrate?.([60,40,160])}catch{}}
 else pop(x,y,was>25&&V.hp<=25?'TIME SHIELD FAILING':`TIME SHIELD -${w}%`,V.hp<=25?10:190,.9);hud()}
// Without the shield, time stops for the ship: everything slows to a standstill, frost closes in, and then it is over.
function freeze(dt){const V=G.voy;V.ice+=dt;IN.fire=false;G.v=0;if(V.ice>2.9){over('Your time shield ran out and you froze in time.');G.voy=null;return null}return dt*max(0,1-V.ice*1.5)**2}
const iceK=()=>G.voy?.ice?clamp(G.voy.ice/1.6):0;
const ICE=Array.from({length:46},(_,i)=>({a:i*2.39996,l:.10+random()*.26,b:Array.from({length:4},()=>[.25+random()*.65,(random()<.5?-1:1)*(.5+random()*.5),.2+random()*.3])}));
function drawIce(){const k=iceK(),R=hypot(W,H)/2,x=W/2,y=H/2,g=c.createRadialGradient(x,y,R*(1-.62*k),x,y,R);g.addColorStop(0,'rgba(150,215,255,0)');g.addColorStop(1,`rgba(190,232,255,${.62*k})`);c.fillStyle=g;c.fillRect(-20,-20,W+40,H+40);
 c.lineCap='round';c.strokeStyle='#e9f8ff';for(const q of ICE){const C=cos(q.a),S=sin(q.a),e=min(W/2/max(.01,abs(C)),H/2/max(.01,abs(S))),L=q.l*R*k*1.5;c.globalAlpha=.75*k;c.lineWidth=2.2;P();c.moveTo(x+C*e,y+S*e);c.lineTo(x+C*(e-L),y+S*(e-L));c.stroke();c.lineWidth=1.2;
  for(const[p,t,l]of q.b){const r=e-L*p,a=q.a+PI+t,m=L*l;P();c.moveTo(x+C*r,y+S*r);c.lineTo(x+C*r+cos(a)*m,y+S*r+sin(a)*m);c.stroke()}}c.globalAlpha=1}

let HZm;function buildMicro(){
 HZm??=new THREE.PlaneGeometry(2,2);
 const m=mat({...BHglass,uniforms:common(),vertexShader:BHQV,fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uT,uBeat;
 void main(){vec2 p=vU*2.7;float r=length(p);if(r>2.7)discard;float aa=fwidth(r)*1.4;vec3 cold=vec3(.55,.78,1.),vio=vec3(.62,.36,1.);
  float dark=smoothstep(2.6,1.05,r);vec3 c=vec3(0.);float a=dark*dark*.86;
  // light dragged round it, and the arc over the top
  float an=atan(p.y,p.x),sw=.5+.5*sin(an*3.+9./max(r,.6)+uT*5.);c+=vio*pow(sw,3.)*dark*(1.-smoothstep(1.,2.5,r))*.55;
  float arc=exp(-pow((r-1.34)/.13,2.))*smoothstep(-.3,.5,p.y);c+=mix(cold,vec3(1.),.4)*arc*.8;
  float hole=1.-smoothstep(1.-aa,1.+aa,r);c*=1.-hole;a=max(a,hole);
  c+=mix(cold,vec3(1.),.6)*exp(-pow((r-1.05)/max(.045,aa),2.))*(1.+.5*uBeat);
  // the near side of its disk
  vec2 q=vec2(p.x,p.y/.24+.25);float R=length(q),d=smoothstep(1.15,1.45,R)*(1.-smoothstep(1.85,2.45,R));
  if(p.y<.02||r>1.){float s=.55+.45*sin(atan(q.y,q.x)*4.+R*9.-uT*8.);c=mix(c,mix(vio,vec3(.9,.96,1.),1.-smoothstep(1.2,2.2,R))*(.5+.6*s),d*.9);a=max(a,d);}
  gl_FragColor=vec4(min(c,vec3(1.)),clamp(a,0.,1.));}`}),obj=new THREE.Mesh(HZm,m);obj.renderOrder=2;const g=new THREE.Group();g.add(obj);
 return{obj:g,update(t,b,h,hurt,e){obj.scale.setScalar(2.05*(e?.sz||1)*(1+.06*b)*(e?.f===MICRO?.3+.7*mgS(e.t0/HAZ.warn):1));obj.rotation.z=.25*sin(t*.7);obj.position.y=.25}}}

/* A wreck: a hull broken in two, bare ribs between the halves, and an explosion that stopped halfway. aG: 0 hull, 1 fire. */
let HZw;function wreckGeo(){
 const P=[],A=[],M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion();
 const add=(g,x,y,z,rx=0,ry=0,rz=0,s=[1,1,1],f=0)=>{const k=g.index?g.toNonIndexed():g;M.compose(V3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V3(...s));const q=k.clone().applyMatrix4(M).attributes.position;for(let i=0;i<q.count;i++){P.push(q.getX(i),q.getY(i),q.getZ(i));A.push(f)}};
 const H=(a,b,l)=>{const g=new THREE.CylinderGeometry(a,b,l,8,3,true);g.rotateX(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(abs(p.getZ(i))>l*.45){const j=sin(p.getX(i)*31+p.getY(i)*17)*.28;p.setZ(i,p.getZ(i)+j)}return g},box=new THREE.BoxGeometry(1,1,1),rib=new THREE.TorusGeometry(.62,.045,4,10),sh=new THREE.TetrahedronGeometry(1,0),ic=new THREE.IcosahedronGeometry(1,1);
 add(H(.34,.68,1.7),-.12,.1,-1.35,.1,.12,.2);add(H(.66,.5,1.5),.16,-.06,1.3,-.14,-.2,-.35);
 add(new THREE.ConeGeometry(.36,.9,8),-.2,.2,-2.55,-PI/2+.1,0,0);
 for(let i=0;i<4;i++)add(rib,.02*i-.03,.03*i,-.42+i*.3,.06*i,.1-.05*i,i*.5,[1-.05*i,1-.05*i,1]);
 add(box,0,-.5,.1,.05,.05,0,[.1,.1,2.4]);add(box,.95,.15,-1.1,0,-.35,.35,[1.2,.06,.7]);add(box,-1.,-.1,1.4,.1,.4,-.5,[1.1,.06,.6]);add(box,.2,.85,1.5,-.3,0,.1,[.07,.8,.7]);add(box,.35,.6,-1.2,0,0,-.4,[.35,.3,.6]);
 for(const x of[-.28,.28])add(new THREE.CylinderGeometry(.2,.26,.5,7,1,true),x+.16,-.06,2.2,PI/2);
 for(let i=0;i<26;i++){const a=i*2.4,r=.5+(i%7)*.2,s=.05+.13*((i*37%11)/11);add(sh,cos(a)*r,sin(a)*r*.8,-.1+sin(i*5.1)*.8,i,i*2,i*3,[s*1.6,s,s])}
 for(let i=0;i<7;i++){const a=i*2.4,s=.16+.05*(i%3);add(ic,cos(a)*.32,sin(a)*.28,sin(i*2)*.4,i,0,i,[s,s*1.2,s],1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(A,1));return g}
function buildWreck(){
 HZw??=wreckGeo();const u={uL:{value:0},uSd:{value:random()*9}},vs=`attribute float aG;uniform float uL,uSd,uT;varying vec3 vP,vO;varying float vG;
 void main(){vO=position;vG=aG;vec3 p=position;float k=floor((p.z+3.)*2.5);p.x+=uL*.22*sin(k*12.9+uSd+floor(uT*18.)*3.);vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`;
 const m=mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:vs,fragmentShader:`varying vec3 vP,vO;varying float vG;uniform float uL,uSd;${GLSL_LIT}void main(){${FACE}if(!gl_FrontFacing)n=-n;
  float d=max(dot(n,normalize(vec3(-.3,.8,.5))),0.),pl=step(.06,abs(fract(vO.z*2.2)-.5))*step(.06,abs(fract(atan(vO.y,vO.x)*1.9)-.5));
  vec3 c=vec3(.20,.24,.31)*(.25+.95*d)*(.45+.55*pl);c+=vec3(1.,.42,.12)*exp(-abs(vO.z-.05)*1.9)*(.35+.3*max(0.,-n.z));
  // the skin of stopped time: a cold rim and bands that stand still until the next beat
  float bd=smoothstep(.9,1.,sin(vO.z*5.+vO.y*3.+floor(uT*2.)*1.7));c+=vec3(.35,.75,1.)*(pow(1.-abs(dot(n,v)),2.5)*(.7+.6*uBeat)+bd*.35+uL*.35);
  if(vG>.5)c=mix(vec3(1.,.35,.06),vec3(1.,.9,.6),max(dot(n,v),0.))*1.05;c+=shotL(vP,n)*.3;gl_FragColor=vec4(c,1.);}`});
 const gm=mat({...BHglass,blending:THREE.AdditiveBlending,uniforms:{...common(),...u},vertexShader:vs,fragmentShader:`varying vec3 vP,vO;varying float vG;uniform float uL;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float f=pow(1.-abs(dot(n,normalize(-vP))),1.5);gl_FragColor=vec4(vec3(.22,.5,.95)*(f*.5+.05)*(.35+uL),0.);}`});
 const g=new THREE.Group(),b=new THREE.Mesh(HZw,m),G1=new THREE.Mesh(HZw,gm),G2=new THREE.Mesh(HZw,gm);g.add(b,G1,G2);
 return{obj:g,update(t,bt,h,hurt,e){const f=G.ph-floor(G.ph),L=f<.3?1-f/.3:0,k=e?.tilt||0;u.uL.value=L*TR[trip].v;for(const o of g.children){o.rotation.set(.18*k,.75*k,.5*k);o.position.y=.15}G1.position.z=-1.1-L*1.6;G2.position.z=-2.2-L*3.2;G1.position.x=.12*k;G2.position.x=.3*k;g.scale.multiplyScalar(1.12)}}}
