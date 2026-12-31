/* ---------- THE RELAY: a galactic booster array, and the way through hyperspace to another galaxy ----------
   Nine relay rings hang in the dark, one behind the other. Guardians hold the road in front of them. When the array fires, the road runs
   through all nine rings and the ship is thrown into hyperspace: the stars draw out into streaks, and things that are nothing but energy live
   there. All the while another galaxy grows ahead, until the ship drops out right under it.
   q is how far the flight has come: until HYT.go the approach, HYT.in the last ring, HYT.out back to normal space. */
const HYT={go:.30,in:.38,out:.90},HY={o:[],k:0,ring:-1,seen:0,fx:0,w:0},HYN=9,HYGAP=17;
// Where the first ring is. It creeps closer, then the whole array rushes past.
const hyBase=q=>q<HYT.go?lerp(165,34,mgS(q/HYT.go)*.55+.45*q/HYT.go):lerp(34,-HYN*HYGAP-8,((q-HYT.go)/(HYT.in-HYT.go))**1.7);
const hyIn=q=>mgS((q-HYT.go-.035)/(HYT.in-HYT.go-.03))*(1-mgS((q-HYT.out)/.05));
function makeHyper(){
 const u=HY.u={uB:{value:200},uK:{value:0},uW:{value:0},uQ:{value:0},uC:{value:0},uG:{value:new THREE.Vector4(0,20,-200,10)},uM:{value:V3(0,0,-1)},uR:{value:0},uN:CO.u.uN},U={...common(),...u};
 const HD=BEND+`uniform float uB,uK,uW,uQ,uC,uR,uT,uBeat,uBass,uChg;uniform vec4 uG;uniform vec3 uM;uniform float uOct[9],uHit[9];uniform sampler2D uN;`,
  BACK=`float dq=clamp(length(vW-cameraPosition)/280.,0.,1.);gl_Position.z=gl_Position.w*mix(.9888,.9996,dq);`,FAR='gl_Position.z=gl_Position.w*.9999;';
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;HY.o.push(o);return o},GL={...MGglow,uniforms:U};
 // the other galaxy: a disk of its own, seen at a slant
 HY.gal=add(new THREE.PlaneGeometry(2,2),mat({...GL,vertexShader:HD+`varying vec2 q;void main(){q=position.xy*1.25;vec3 n=normalize(vec3(.32,.55,.80)),x=normalize(cross(vec3(0.,1.,.2),n)),y=cross(n,x);float c=cos(.35),s=sin(.35);vec3 X=x*c+y*s,Y=y*c-x*s;vec3 w=uG.xyz+(X*position.x+Y*position.y)*uG.w*1.25;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);${FAR}}`,
 fragmentShader:HD+`varying vec2 q;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float grain(vec2 p,float n,float cut){vec2 g=p*n,i=floor(g),f=fract(g)-.5;float h=hh(i),r=hh(i+7.7);vec2 o=(vec2(hh(i+3.1),hh(i+5.3))-.5)*.6;return step(cut,h)*smoothstep(.20,.0,length(f-o))*(.45+.55*sin(uT*(1.+3.*r)+r*40.))*(.4+r);}
 void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.25)discard;float turn=uT*.035;float sp=a*2.-log(r+.05)*5.2-turn*2.;
  vec2 rr=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*q;vec4 n=texture2D(uN,rr*1.3),m=texture2D(uN,rr*3.7+n.rg*.12);
  float arm=pow(.5+.5*cos(sp+(n.g-.5)*2.6),2.4),arm2=pow(.5+.5*cos(sp+1.1+(m.g-.5)*2.),7.),fall=exp(-r*2.5)*smoothstep(1.2,.55,r);
  float dust=smoothstep(.42,.75,m.r)*pow(.5+.5*cos(sp-.75+(n.r-.5)*2.),3.)*smoothstep(.05,.22,r);
  vec3 c=mix(vec3(1.,.72,.42),vec3(.40,.60,1.),smoothstep(.04,.5,r))*arm*fall*(1.0+m.b*1.6)*(1.1+2.*smoothstep(.06,.5,r));
  c+=vec3(1.,.30,.42)*arm2*smoothstep(.55,.85,m.g+.12*n.b)*fall*3.2*(.7+.6*uHit[4]);
  c*=1.-.82*dust;c+=vec3(1.,.84,.62)*(exp(-r*r*240.)*1.6+exp(-r*13.)*.7)*(.9+.2*uBass);
  float gs=grain(rr,46.,.80)+grain(rr,90.,.72)*.8;c+=mix(vec3(1.,.86,.7),vec3(.72,.85,1.),smoothstep(.1,.6,r))*gs*(arm*.9+.18)*smoothstep(1.2,.2,r)*(.5+.4*uQ);
  c*=uG.w>1.?min(1.,uM.x):0.;c=min(c,vec3(1.25));${MGout}}`}),-4.3);
 // hyperspace itself: a throat of drawn-out light, very dark, brighter towards the end of it
 HY.tun=add((()=>{const g=new THREE.CylinderGeometry(1,1,1,56,30,true);g.rotateX(PI/2);g.translate(0,0,-.5);return g})(),mat({...GL,side:THREE.BackSide,vertexShader:HD+`varying vec3 q;void main(){float d=-position.z*215.-8.;float a=atan(position.y,position.x);vec3 b=bendF(max(d,0.));q=vec3(a,d,0.);vec3 w=vec3(b.xy*.8+vec2(0.,6.)+position.xy*mix(62.,24.,smoothstep(0.,215.,d)),-d);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);${FAR}}`,
 fragmentShader:HD+`varying vec3 q;void main(){float a=q.x/6.28318+.5,d=q.y;vec2 p=vec2(a*3.,d*.0035-uT*.55);vec4 n=texture2D(uN,p),m=texture2D(uN,vec2(a*11.,d*.0022-uT*.9));float s=pow(n.g,2.2)*.8+pow(m.r,3.5)*1.4;
  float k=clamp(d/200.,0.,1.);int i=int(clamp(k*8.,0.,8.));vec3 c=mix(vec3(.34,.05,.20),mix(vec3(.10,.10,.52),vec3(.30,.62,1.),k),smoothstep(0.,.55,k+(n.b-.5)*.3))*s*(.30+.9*k)*(.55+.55*uOct[i]);
  // the walls fold into a flower of light with six leaves, and its colour drifts from violet over green to gold on the way
  float fo=abs(fract(a*6.+.12*sin(d*.03-uT))-.5)*2.,w=sin(fo*7.-d*.085+uT*3.2+n.g*3.),pt=pow(max(0.,1.-abs(w)*2.4),2.)*(.35+.65*m.g),hq=.74-.62*smoothstep(.38,.90,uQ)+.10*sin(d*.02-uT*.4);
  c+=clamp(abs(fract(hq+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.)*pt*(.34+.55*k)*(.45+.8*uOct[int(clamp(fo*8.,0.,8.))]);
  c+=vec3(.35,.55,1.)*pow(max(0.,1.-abs(fract(d*.012-uT*.8)-.5)*6.),3.)*.16*(.4+uBeat);c*=uK*smoothstep(-8.,20.,d);${MGout}}`}),-4.45);
 // the stars, drawn out. Blue ahead, red where they fall behind
 const sg=new THREE.PlaneGeometry(1,2,1,1);sg.translate(.5,0,0);
 HY.str=add(instanced(sg,900,i=>[random()*TAU,17+70*random()**1.5,random(),random()],4),mat({...GL,vertexShader:`attribute vec4 aI;varying vec4 q;`+HD+`void main(){float sp=70.+190.*aI.w,d=240.-mod(aI.z*260.+uR*sp,260.),L=(5.+44.*aI.w)*uK+.3,e=d+position.x*L;vec3 b=bendF(max(d,0.));vec3 dir=vec3(cos(aI.x),sin(aI.x),0.);
  vec3 p=vec3(b.xy*.8+vec2(0.,6.),0.)+dir*aI.y;p.z=-e;vec3 t=normalize(cross(vec3(0.,0.,1.),cameraPosition-p)+1e-4);p+=t*position.y*(.035+.0011*d)*(1.+aI.w);q=vec4(position.x,position.y,aI.z,clamp(d/200.,0.,1.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);${FAR}}`,
 fragmentShader:HD+`varying vec4 q;void main(){float e=1.-abs(q.y);int o=int(q.z*8.99);vec3 k=mix(vec3(1.,.34,.22),mix(vec3(1.),vec3(.45,.70,1.),smoothstep(.25,.8,q.w)),smoothstep(.02,.22,q.w));vec3 c=k*e*pow(1.-q.x,1.4)*smoothstep(1.,.86,q.w)*(.35+.9*uOct[o])*(.6+.5*fract(q.z*77.))*1.25*uK;${MGout}}`}),-4.4);
 // the relays: a heavy ring each, eight coils, four long prongs pointing down the road
 const rg=dyKit(a=>{const R=20;a(FL3.tor(R,.75,72),[0,0,0]);a(FL3.tor(R+1.5,.28,72),[0,0,1.3]);a(FL3.tor(R+1.5,.28,72),[0,0,-1.3]);a(FL3.tor(R-1.0,.14,72),[0,0,.55],[0,0,0],[1,1,1],2);
  for(let i=0;i<16;i++){const t=(i+.5)/16*TAU,C=cos(t),S=sin(t);a(FL3.box,[C*(R+.5),S*(R+.5),0],[0,0,t],[2.7,1.5,3.6]);a(FL3.box,[C*(R-.9),S*(R-.9),0],[0,0,t],[.22,.9,2.4],2);
   if(i%2)a(FL3.box,[C*(R+2.6),S*(R+2.6),0],[0,0,t],[2.4,.5,1.2])}
  for(let i=0;i<4;i++){const t=(i+.5)/4*TAU,C=cos(t),S=sin(t);a(FL3.box,[C*(R+3.2),S*(R+3.2),0],[0,0,t],[4.6,3.2,4.4]);a(FL3.spk,[C*(R+4.4),S*(R+4.4),5.6],[PI/2,0,0],[.8,9,.8]);a(FL3.spk,[C*(R+4.4),S*(R+4.4),-5.6],[-PI/2,0,0],[.8,9,.8]);a(FL3.box,[C*(R+7),S*(R+7),0],[0,0,t],[5.4,.24,3.2]);a(FL3.oct,[C*(R+1.5),S*(R+1.5),2.6],[0,0,t],[.5,.5,.9],2)}});
 const ig=instanced(rg,HYN,i=>[i],1);ig.setAttribute('aG',rg.attributes.aG);
 add(ig,mat({side:THREE.DoubleSide,uniforms:U,vertexShader:`attribute float aI;attribute float aG;varying vec3 vN,vW,vO;varying vec2 vg;`+HD+`void main(){float d=uB+aI*${HYGAP}.;vec3 b=bendF(max(d,0.));float a=aI*.39+(aI*.5-2.)*uT*.10,c=cos(a),s=sin(a);vec3 p=position;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);vO=position;vec3 n=normal;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);vN=n;p*=1.+.02*uHit[1]*step(1.5,aG);
  vec3 w=vec3(b.xy+vec2(0.,5.),-d)+p;vW=w;vg=vec2(aG,aI);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);${BACK}if(d<-14.)gl_Position=vec4(0.,0.,2.,1.);}`,
 fragmentShader:HD+`varying vec3 vN,vW,vO;varying vec2 vg;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;float D=length(cameraPosition-vW),a=atan(vO.y,vO.x);
  vec2 g=vec2(a*20.,vO.z*1.6);float pan=smoothstep(.04,.10,abs(fract(g.x*.5)-.5))*smoothstep(.04,.10,abs(fract(g.y*.5)-.5));vec4 t=texture2D(uN,g*.06);
  float key=max(dot(n,normalize(vec3(-.5,.7,.5))),0.),rim=pow(1.-max(dot(n,v),0.),2.5);vec3 c=vec3(.20,.215,.25)*(.25+key*1.25)*(.55+.45*pan)*(.6+.7*t.g)+vec3(.22,.38,.62)*rim*.5;
  // charge runs down the array on the beat, and climbs while the ship comes closer
  float run=pow(max(0.,1.-abs(fract(vg.y/9.-uPh.w*0.-uT*.55)-.5)*2.6),3.),ch=clamp(uC*1.25-vg.y*.03,0.,1.);vec3 L=mix(vec3(1.,.42,.12),vec3(.45,.80,1.),ch);
  if(vg.x>1.5)c=L*(.35+.9*run+.8*ch*(.6+.6*uBeat))+vec3(1.)*run*ch*.5;else c+=L*(.10+.5*ch)*pow(max(0.,1.-abs(length(vO.xy)-19.2)/3.),2.)*(.4+run);
  c=mix(c,vec3(.02,.025,.05),smoothstep(60.,230.,D)*.55);gl_FragColor=vec4(c*uW,uW);}`,transparent:true}),-2.95);
 // the charge: arcs of light around the inside of each ring, never across the middle
 const fg=new THREE.RingGeometry(12,19,96,6);
 add(instanced(fg,HYN,i=>[i],1),mat({...GL,vertexShader:`attribute float aI;varying vec3 q;varying float D;`+HD+`void main(){float d=uB+aI*${HYGAP}.;vec3 b=bendF(max(d,0.));vec3 w=vec3(b.xy+vec2(0.,5.),-d)+position;q=vec3(position.xy,aI);vec3 vW=w;D=length(w-cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);${BACK}if(d<-2.)gl_Position=vec4(0.,0.,2.,1.);}`,
 fragmentShader:HD+`varying vec3 q;varying float D;void main(){float r=length(q.xy),a=atan(q.y,q.x),k=(r-12.)/7.;vec4 n=texture2D(uN,vec2(a*.6366+q.z*.37,k*.35-uT*.25));float s=pow(k,3.),z=pow(max(0.,1.-abs(n.g-.5)*9.),2.);vec3 c=(vec3(.16,.40,1.)*s*.55+vec3(.65,.88,1.)*z*k*k*1.3)*uC*(.5+.7*uHit[2])*uW*smoothstep(3.,14.,D);${MGout}}`}),-2.9);makeWarpSky(add,GL,HD,FAR)}

function drawHyper(dt,I,w){
 HY.w=w;for(const o of HY.o)o.visible=w>.01;if(w<=.01){HY.k=0;HY.ring=-1;HY.on=0;return}
 {const raw=PLC.q,hold=G.mode=='play'&&G.boss?.def?.warp||G.mode=='play'&&WPB.has(bossOf(G.wave))&&!(G.bossDone&&!G.boss&&G.left<=0)&&!G.lab?.place;HY.q=raw<(HY.q??0)-.2?raw:min(max(HY.q??raw,min(raw,.88)),1);HY.q=hold?min(raw,HYT.out-.015):raw>HYT.out-.02?min(1,max(HY.q,HYT.out-.02)+dt*.05):raw;if(G.lab?.d?.warp){HY.q=.62+.1*sin(T*.05);HY.k=1}}
 const u=HY.u,q=PLC.now=='relay'?HY.q:1,k=mgS(w),play=G.mode=='play'&&PLC.now=='relay';
 if(PLC.now=='relay'){HY.k=lerp(HY.k,hyIn(q),min(1,dt*5));const b=hyBase(q);HY.b=HY.ring==-1?b:lerp(HY.b,b,min(1,dt*6))}
 u.uB.value=HY.b;u.uW.value=k;u.uK.value=HY.k*k;u.uQ.value=q;u.uR.value+=dt*(.02+HY.k*(1+.35*HA.chg));u.uC.value=clamp(q/HYT.go*.8+(q>HYT.go?.35:0))*k;
 for(const o of[HY.tun,HY.str,HY.cub,HY.end])o.visible=HY.k>.01;
 // the other galaxy: a smudge at first, then it fills the sky
 const g=clamp((q-.05)/.85),far=clamp((q-HYT.out)/.10),b=bend(110),s=lerp(10,120,g**1.9)+45*mgS(far),x=b[0]*.5+lerp(10,0,g),y=max(b[1]*.5,-6)+lerp(34,66,g)+30*mgS(far);
 HY.gx=lerp(HY.gx??x,x,min(1,dt*1.5));HY.gy=lerp(HY.gy??y,y,min(1,dt*1.5));u.uG.value.set(HY.gx,HY.gy,-200,s);u.uM.value.x=k*lerp(.5,1,g)*(.92+.1*HA.r4);
 if(!play){return}
 // each ring that goes by gives a kick
 const n=HY.b>0?-1:min(HYN-1,floor(-HY.b/HYGAP));if(HY.ring==-1&&n<0)HY.ring=-.5;if(n>HY.ring&&n>=0){HY.ring=n;G.shake=max(G.shake,.3+.04*n);const[a,c]=arch(G.u,22*unit);fxRing(a,c,(130+16*n)*unit,205,.45,6);flare(G.u,.03,205,4,.25);if(n==0)hyFire()}
 if(q>HYT.go&&q<HYT.out)G.boost=max(G.boost,.5);
 if(q>HYT.out+.02&&!HY.on){HY.on=1;G.shake=.8;const[a,c]=arch(G.u,22*unit);fxRing(a,c,240*unit,-1,.7,9);fxRing(a,c,420*unit,-1,1.1,6);warn('Hyperspace ended','Another galaxy',false,3.6)}}

/* The flight. Called on every beat of a relay wave; false until the place has arrived. */
const hyHurt=(a,b)=>Math.round(a+G.tier*b+G.heat*b*2),hyIs=f=>G.ents.some(e=>e.f===f&&!e.dead);
function hyFire(){const L=G.ents.filter(e=>e.f===GUARDIAN&&!e.dead);if(!L.length&&HY.kills){G.score+=750;say('The array is yours','+750')}else warn('Array firing','Hold on',true,2.6);HY.on=0;
 for(const e of G.ents)if(!isPick(e)&&!e.dead&&!e.f?.hard){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.6,8,200)}G.q=[]}
function relayBeat(){
 if(PLC.now=='relay'&&!G.boss&&!G.lab&&routeOf(G.wave)[0]!='relay'){G.q=[];return true} // on the way out nothing new comes

 if(PLC.now!='relay'){if(routeOf(G.wave)[0]!='relay'||G.boss)return false;G.q=[];return true}if(G.boss)return false;if(!(G.left<=HY.left)){HY.n=HY.kills=HY.set=HY.in=HY.on=HY.mid=0;HY.ring=-1}HY.left=G.left;
 const q=PLC.q;const n=HY.n++;G.q=[];if(G.left<5)return true;
 if(q<HYT.go){
  if(!HY.set){HY.set=1;HY.n=1;[-.55,.55].forEach((u,i)=>sendGuardian(u,i));warn('Relay guardians','Destroy them before the array fires',true,3)}
  else if(HY.set==1&&q>.15&&!hyIs(GUARDIAN)||HY.set==1&&q>.20){HY.set=2;const m=G.ents.filter(e=>e.f===GUARDIAN&&!e.dead).length;(m?[0]:G.wave>16?[-.6,0,.6]:[-.4,.4]).forEach((u,i)=>sendGuardian(u,i+2))}
  if(n%8==2&&q<HYT.go-.05)n%16==2?sendWisps(rnd(-.4,.4)):sendRay(flip());
  return true}
 if(q<HYT.in||G.lab?.place&&q>HYT.out-.05)return true;
 // inside: one kind at a time first, then together
 if(G.heat>.3&&n%8==5&&random()<G.heat)sendRay(flip());const m=HY.m=(HY.m||0)+1,live=G.ents.filter(e=>e.f?.hy&&!e.dead).length;if(!HY.in){HY.in=1;HY.m=0;spawn('bolt',clamp(G.u+rnd(-.2,.2),-.7,.7));warn('Between galaxies','Nothing here has a body',false,3);return true}
 if(!HY.mid&&q>.62&&!G.lab?.foe){if(live>1&&q<.70)return true;HY.mid=1;titanStart(titanOf(G.lab?.wm||pick(WPSMALL)));G.boss.mid=1;return true}
 if(m%8==6&&!hyIs(DUST)){sendDust();return true}
 if(live<5&&m%4==1&&m%12==5){random()<.5?sendWisps(rnd(-.4,.4)):sendArc(rnd(-.45,.45))}else if(live<5&&m%4==1){const i=floor(m/4)%4;if(i==0){sendRay(-1);sendRay(1)}else if(i==1){sendLash(rnd(-.4,.4));if(G.tier>4)sendRay(flip())}else if(i==2){sendNova(clamp(G.u+rnd(-.2,.2),-.7,.7));sendNova(clamp(-G.u+rnd(-.2,.2),-.8,.8))}else{sendLash(-.35);sendNova(.5*flip())}}
 return true}

/* Relay guardians. st 0 flying in, 1 waiting, 2 marking a lane, 3 letting go of a hoop of lightning. */
const GUARDIAN={n:'guardian',pts:300,hp:30,tough:1,fly:1,sway:()=>0,ai:guardianAI,down:()=>{HY.kills=(HY.kills||0)+1},build:buildGuardian},
 HOOP={n:'hoop',pts:15,hp:2,fly:1,tough:0,sway:()=>0,build:()=>hyBody('hoop')},
 RAY={n:'ray',pts:90,hp:8,tough:1,fly:1,hy:1,sway:()=>0,ai:rayAI,build:()=>hyBody('ray')},
 LASH={n:'lash',pts:120,hp:12,tough:1,fly:1,hy:1,sway:()=>0,ai:lashAI,build:()=>hyBody('lash')},
 NOVA={n:'nova',pts:140,hp:14,tough:1,fly:1,hy:1,sway:()=>0,ai:novaAI,down:novaDown,build:()=>hyBody('nova')};
function hySpawn(f,u,z,hp,o){const e=spawn('foe',clamp(u,-.95,.95),z,f);e.max=e.hp=hp;e.sway=0;e.spd=1;e.vx=0;e.st=0;e.tk=0;return Object.assign(e,o)}
const sendGuardian=(u,i)=>hySpawn(GUARDIAN,u,1.15+.06*i,hyHurt(16,10),{home:u,ix:i,zz:.40+.05*(i%2),r:.17,tk:0}),
 sendRay=s=>hySpawn(RAY,s*.8,1.1,hyHurt(5,3),{sd:s,r:.15}),sendLash=u=>hySpawn(LASH,u,1.1,hyHurt(7,4),{mid:u,sd:flip(),r:.12}),sendNova=u=>hySpawn(NOVA,u,1.1,hyHurt(7,4.5),{r:.12,gr:.7,h0:null});
function guardianAI(e,dt,sp){e.tk+=bt(dt);e.kick=max(0,(e.kick||0)-dt*3);if(PLC.q>HYT.go+.03){e.dead=1;return}
 if(!e.st){e.z=lerp(e.z,e.zz,1-Math.exp(-dt*1.7));if(e.z<e.zz+.05){e.st=1;e.tk=-e.ix*1.7}return}e.hold=1;
 if(e.st==1){hkGo(e,clamp(e.home+.22*sin(e.t*.8+e.ix),-.9,.9),dt,.5);if(e.tk>3){const u=clamp(lerp(G.u,e.u0,.15)+rnd(-.06,.06),-.9,.9);if(dfFree(u)){e.aim=u;e.st=2;e.tk=0}else e.tk=2}}
 else if(e.st==2){hkGo(e,e.aim,dt,1.2);if(e.tk>AIM){e.st=3;e.tk=0;e.kick=1;for(let i=0;i<2;i++){const h=spawn('foe',e.aim,e.z-.03+i*.09,HOOP);h.hp=2;h.sway=0;h.r=.10;h.spd=clamp(.62/sp,1.3,2.4);h.t0=.5}flare(e.u,e.z,205,4,.25)}}
 else{e.aim=null;if(e.tk>1.2){e.st=1;e.tk=rnd(-1.5,0)}}}
// A ray of light: comes from the edge, sweeps across to the other side and back
function rayAI(e,dt,sp){e.z-=dt*sp*.78;const k=clamp((1.05-e.z)/.95);if(e.z>.10){const g=e.sd*.78*cos(k*PI*1.5);e.vx=(g-e.u0)*5;e.u0=clamp(e.u0+clamp(e.vx,-1.3,1.3)*dt,-.95,.95)}else e.vx*=.9}
// A lash winds its way down the road in time with the music
function lashAI(e,dt,sp){e.z-=dt*sp*.80;const g=clamp(e.mid+e.sd*.34*sin(G.ph*PI/3),-.92,.92);e.vx=(g-e.u0)*6;if(e.z>.06)e.u0+=clamp(e.vx,-1.4,1.4)*dt}
// A nova swells the closer it gets. Every hit pushes it back in. Left alone it is nearly two lanes wide
function novaAI(e,dt,sp){e.z-=dt*sp*.56;if(e.h0!=null&&e.hp<e.h0)e.gr=max(.55,e.gr-(e.h0-e.hp)/e.max*1.1);e.h0=e.hp;e.gr=min(1.9,e.gr+dt*(e.z<.75?.30:.08));e.r=.055+.095*e.gr}
function novaDown(m){const[x,y]=place(m.u,m.z);fxRing(x,y,150*unit*m.gr,35,.5,8);flare(m.u,m.z,30,6,.35);for(const e of G.ents)if(e!==m&&!e.dead&&!isPick(e)&&!e.f?.hard&&hypot((e.u-m.u)/.42,(e.z-m.z)/.14)<1){const[a,b,q]=place(e.u,e.z);hitFoe(e,12+G.tier*4,false,a,b,q)}}

function buildGuardian(){const g=HY.gg??=dyKit(a=>{a(FL3.tor(1.05,.13,36),[0,0,0]);a(FL3.tor(.80,.05,36),[0,0,.12],[0,0,0],[1,1,1],2);a(FL3.oct,[0,0,0],[0,0,0],[.40,.40,1.05]);a(FL3.oct,[0,0,.55],[0,0,0],[.17,.17,.62],2);
  for(let i=0;i<3;i++){const t=i/3*TAU+PI/2,C=cos(t),S=sin(t);a(FL3.box,[C*.62,S*.62,0],[0,0,t],[.7,.12,.22]);
   for(let j=0;j<5;j++){const w=t+j*.17,R=1.25+j*.27;a(FL3.box,[cos(w)*R,sin(w)*R,.10*j*j*.5],[0,-.25*j*.4,w+.5],[.46-.05*j,.36-.05*j,.20-.025*j])}
   a(FL3.spk,[cos(t+.95)*2.55,sin(t+.95)*2.55,.95],[PI/2-.5,0,t+.6],[.12,1.1,.12]);a(FL3.oct,[C*1.18,S*1.18,.22],[0,0,t],[.13,.13,.2],2)}}),
  [m,u]=flMat({a:[.17,.18,.21],b:[.05,.055,.07],l:[1,.42,.12],sc:2.2,win:.05,seam:.5}),o=new THREE.Mesh(g,m),out=new THREE.Group();out.add(o);let r=0,l=T;
 return{obj:out,update(t,b,h,hurt,e){const d=clamp(T-l,0,.1);l=T;const c=e?.st==2?clamp(e.tk/AIM):e?.st==3?1:0;r+=d*(1.1+c*9);o.rotation.set(.12*sin(t*1.1),.35*clamp(e?.vx||0,-1,1),r);o.scale.setScalar(1.6*(1+.05*HA.hit[2]+.18*(e?.kick||0)));o.position.y=1.0+.12*sin(t*1.7);u.uFl.value=hurt*.45+.10;const f=.8+.6*b+c*1.4;u.uL1.value.set(lerp(1,.45,c)*f,lerp(.42,.8,c)*f,lerp(.12,1,c)*f)}}}

/* Things made of energy only. One material: light at the rim, veins inside, darkness in the middle. aK.x: the part, aK.y: along it. */
const HYG={
 ray(){const k=VSkit();for(const s of[-1,1])k.grid(26,14,(t,v)=>{const c=1.15*(1-t)**.75+.05,z=(v-.5)*c*1.3-.55*t;return[s*t*2.1,.12*(1-t)*sin(v*PI),-z-.3*sin(t*3),v]},0);k.ball(0,.02,.15,.34,.24,.72,1);k.tube(t=>[0,.05,-.4-t*3.0],t=>.09*(1-t)+.004,24,6,2);
  for(const s of[-1,1])k.tube(t=>[s*(.22+.30*sin(t*2.6)),-.05-.12*t,.55+t*.9],t=>.08*(1-t)+.004,10,5,1);return k.end()},
 lash(){const k=VSkit();k.tube(t=>[0,0,.25-t*7.2],t=>(.30*sin(min(1,t*7)*PI/2)*(1-t)**.8+.004)*(1+.22*sin(t*60)),90,10,2);k.ball(0,0,.30,.36,.32,.52,1);
  for(let i=0;i<6;i++){const a=i/6*TAU;k.tube(t=>{const r=.20+.42*sin(t*2.5);return[cos(a)*r,sin(a)*r,.45+t*1.05]},t=>.10*(1-t)+.004,12,5,1)}
  for(let i=0;i<9;i++)for(const s of[-1,1])k.tube(t=>[s*(.18+t*(.95-.07*i)),.12*t,-.5-i*.62-t*.7],t=>.06*(1-t)+.004,6,4,3);return k.end()},
 nova(){const k=VSkit();k.ball(0,0,0,.78,.78,.78,1,0,0,30);for(let i=0;i<22;i++){const y=1-(i+.5)/11,r=Math.sqrt(1-y*y),a=i*2.39996,d=[cos(a)*r,y,sin(a)*r];k.tube(t=>d.map((v,j)=>v*(.6+t*1.0)+.16*sin(t*4+i+j)*t),t=>.17*(1-t)+.004,10,5,3)}return k.end()},
 hoop(){const k=VSkit();for(const[r,w]of[[.80,.10],[.60,.05]])k.grid(48,8,(t,v)=>{const a=t*TAU,b=v*TAU,R=r+w*cos(b);return[cos(a)*R,sin(a)*R,w*sin(b)]},3);return k.end()}},
 HYC={ray:[[.10,.75,1],[.55,.20,1],0],lash:[[1,.16,.55],[.45,.10,1],1],nova:[[1,.55,.10],[1,.10,.20],2],hoop:[[.45,.80,1],[.95,.97,1],3]},HYGEO={};
function hyBody(kind){const g=HYGEO[kind]??=HYG[kind](),C=HYC[kind],u={uCa:{value:V3(...C[0])},uCb:{value:V3(...C[1])},uKd:{value:C[2]},uLean:{value:0},uSd:{value:random()*9},uN:CO.u.uN},
 m=mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:true,uniforms:{...common(),...u},
 vertexShader:`attribute vec4 aK;varying vec3 vP,vN,vO;varying vec4 vK;uniform float uT,uBeat,uKd,uLean,uSd;uniform float uHit[9];void main(){vec3 p=position;vK=aK;float t=uT+uSd;
  if(uKd<.5){float f=abs(p.x);p.y+=f*f*.22*sin(t*3.4-f*1.1)+.06*f*sin(t*9.+p.z*5.);if(aK.x>1.5)p.x+=aK.y*aK.y*1.1*sin(t*3.-aK.y*5.)-uLean*aK.y*1.2;}
  else if(uKd<1.5){float b=max(0.,-p.z)/7.2;p.x+=(sin(t*4.2-b*8.)-sin(t*4.2))*.75*b*1.6-uLean*b*2.2;p.y+=.45*b*sin(t*3.1-b*7.);p.xy*=1.+.12*uHit[3]*(1.-b);}
  else if(uKd<2.5){float s=sin(p.x*5.+t*4.)*sin(p.y*5.-t*3.)*sin(p.z*5.+t*2.);p*=1.+.10*s+.07*uBeat;}
  else{float a=atan(p.y,p.x);p*=1.+.10*sin(a*7.+t*14.)+.06*sin(a*13.-t*21.);}
  vO=position;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec3 vP,vN,vO;varying vec4 vK;uniform vec3 uCa,uCb;uniform float uKd,uSd;uniform sampler2D uN;uniform float uOct[9];${GLSL_LIT}
 void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float mu=max(dot(n,v),0.),rim=pow(1.-mu,1.7);vec2 p=uKd<.5?vec2(vO.x*.5,vO.z*.45):uKd<1.5?vec2(atan(vO.y,vO.x)*.3183,vO.z*.35):vec2(atan(vO.z,vO.x)*.3183,vO.y*.6);
  vec4 a=texture2D(uN,p*.55+vec2(uSd,-uT*.13)),b=texture2D(uN,p*1.5+a.rg*.35+vec2(0.,uT*.21));float vein=pow(max(0.,1.-abs(b.g-.5)*8.),2.)+.6*pow(max(0.,1.-abs(a.g-.5)*11.),2.);
  vec3 c=mix(uCb,uCa,clamp(rim+.3*b.r,0.,1.))*(rim*1.25+.10)+mix(uCa,vec3(1.),.55)*vein*(.55+.6*uBeat);
  if(uKd<.5&&vK.x<.5){float ed=smoothstep(.12,.0,min(vK.z,1.-vK.z));c+=uCa*ed*.9+uCb*pow(.5+.5*sin(vO.x*17.-uT*9.),6.)*.55;}
  if(uKd>1.5&&uKd<2.5&&vK.x<1.5)c+=vec3(1.,.75,.35)*smoothstep(.55,.8,a.b)*.8;
  if(vK.x>2.5)c+=uCa*(1.-vK.y)*.6+vec3(.5)*(1.-vK.y)*(1.-vK.y);if(uKd>2.5)c=mix(uCa,vec3(1.),vein*.6+.25)*(.8+.5*uBeat);
  c+=vec3(1.)*uHurt*.7;float al=clamp(.62+rim*.3+vein*.2,0.,.94);gl_FragColor=vec4(min(c,vec3(1.3)),al);}`}),
 o=new THREE.Mesh(g,m),out=new THREE.Group();o.frustumCulled=false;out.add(o);const S={ray:1.9,lash:1.9,nova:1.6,hoop:1.45}[kind];
 return{obj:out,update(t,b,h,hurt,e){m.uniforms.uHurt.value=hurt;const x=clamp(e?.vx||0,-1.4,1.4);u.uLean.value=lerp(u.uLean.value,x,.15);
  if(kind=='ray'){o.rotation.set(.30,x*.3,-x*.55);o.position.y=.55}else if(kind=='lash'){o.rotation.set(.10,-x*.35,0);o.position.y=.6}else if(kind=='nova'){o.rotation.set(t*.5,t*.7,0);o.position.y=.55}else{o.rotation.z=t*5;o.position.y=.55}
  o.scale.setScalar(S*(kind=='nova'?(e?.gr||1)*.92:1))}}}
