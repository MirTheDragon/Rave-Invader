/* ---------- THE WARP BETWEEN GALAXIES ----------
   Inside hyperspace nothing has a body. Everything that lives here is light, lightning or dust: small wisps, arcs strung between two sparks,
   clouds of glowing dust, three mini bosses (one per flight) and two giants (one at the end; the ship falls out of the warp when it is gone).
   Lightning makes the ship three times as fast here, and while it lasts the ship burns straight through dust and wisps. */
const WPK=()=>HY.w>.5&&HY.k>.4,WPSMALL=['knot','duet','static'],WPBIG=['firstlight','quasar'],WPB=new Set([...WPSMALL,...WPBIG]),burning=()=>G.zip>0&&WPK();

/* One material for all of them. aK.x: the part. 0 body, 1 ribbon (aK.y along it, aK.w its number), 2 wing or curtain (aK.y out, aK.z across),
   3 ring (aK.w which one), 4 jet, 5 fine lightning. */
function enMat(ca,cb,o={}){const u={uCa:{value:V3(...ca)},uCb:{value:V3(...cb)},uOp:{value:0},uDy:{value:0},uStg:{value:0},uSd:{value:random()*9},uRb:{value:o.rainbow??.25},uAm:{value:o.am??1},uN:CO.u.uN};
 const m=mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:true,uniforms:{...common(),...u},
 vertexShader:`attribute vec4 aK;varying vec3 vP,vN,vO;varying vec4 vK;uniform float uT,uBeat,uBass,uOp,uDy,uSd,uAm;uniform float uHit[9];
  vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
  void main(){vec3 p=position;vK=aK;float t=uT+uSd,y=aK.y;vec3 n=normal;
  if(aK.x<.5){p*=1.+.05*uBeat+.05*sin(p.y*4.+t*3.)*sin(p.x*4.-t*2.);}
  else if(aK.x<1.5){float w=aK.w*2.4;p.x+=uAm*y*y*(1.1*sin(t*1.9-y*5.+w)+.35*sin(t*4.3-y*11.+w*2.));p.y+=uAm*y*y*(.8*sin(t*1.5-y*4.+w*1.7)+.3*uHit[2]*sin(y*14.-t*9.));p.x*=1.+.25*uOp*y;}
  else if(aK.x<2.5){float f=sin(t*1.6-y*2.1),a=y*y;p.y+=a*(1.9*f+.5*uBass)+.22*y*sin(aK.z*19.-t*4.+y*6.);p.z+=a*(.7*cos(t*1.6-y*2.1)-1.4*uOp);}
  else if(aK.x<3.5){float s=aK.w<.5?1.:aK.w<1.5?-1.3:.8,k=t*(.55+uOp*1.5)*s;p=aK.w<.5?rx(p,k):aK.w<1.5?ry(p,k):rx(ry(p,k),k*.7);n=aK.w<.5?rx(n,k):aK.w<1.5?ry(n,k):rx(ry(n,k),k*.7);p*=1.+.05*uHit[1+int(aK.w)];}
  else if(aK.x<4.5){p.xz*=1.+.35*sin(y*22.-t*16.)*y+.9*uOp;p.x+=.5*y*sin(t*2.3-y*3.);}
  else{p+=.10*sin(p.yzx*9.+t*vec3(17.,-21.,19.))*(1.+uBeat);}
  p*=1.+uDy*uDy*1.6;p+=n*uDy*1.2*sin(position.x*11.+position.y*7.+uSd);vO=position;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec3 vP,vN,vO;varying vec4 vK;uniform vec3 uCa,uCb;uniform float uSd,uOp,uDy,uStg,uRb;uniform sampler2D uN;uniform float uOct[9],uBands[32];${GLSL_LIT}
 void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float mu=max(dot(n,v),0.),rim=pow(1.-mu,1.6),y=vK.y;
  vec2 p=vK.x>.5&&vK.x<4.5?vec2(vK.z*1.3+vK.w*.37,y*1.4-uT*.28):vec2(atan(vO.z,vO.x)*.3183,vO.y*.4);vec4 a=texture2D(uN,p*.6+vec2(uSd,-uT*.10)),b=texture2D(uN,p*1.7+a.rg*.4+vec2(0.,uT*.19));
  float vein=pow(max(0.,1.-abs(b.g-.5)*8.),2.)+.6*pow(max(0.,1.-abs(a.g-.5)*11.),2.);if(uDy>0.&&b.r*.6+a.b*.5<uDy*1.15)discard;
  vec3 rb=hue2(uHue+y*.45+vK.z*.18+vK.w*.11-uT*.07),A=mix(uCa,rb,uRb),B=mix(uCb,rb.brg,uRb*.8);vec3 c=mix(B,A,clamp(rim+.3*b.r,0.,1.))*(rim*1.2+.26)+mix(A,vec3(1.),.45)*vein*(.45+.65*uBeat);float al=.62+rim*.3+vein*.2;
  if(vK.x>.5&&vK.x<1.5){c*=1.25-y*.6;c+=A*uBands[int(clamp(y,0.,.97)*31.)]*.7*(1.-y);al*=1.-y*y*.8;}
  else if(vK.x>1.5&&vK.x<2.5){float st=pow(.5+.5*sin(vK.z*46.+a.r*9.+y*5.),3.),e=smoothstep(.10,.0,min(vK.z,1.-vK.z))+smoothstep(.90,1.,y);float bd=uBands[int(clamp(vK.z,0.,.97)*31.)];
   c=B*.30+A*st*(.42+1.1*bd)*(1.2-y*.6)+mix(A,vec3(1.),.3)*e*(.75+.5*uBeat)+vec3(1.)*vein*.30;al=.55+.35*st*(.3+bd)+e*.4;}
  else if(vK.x>2.5&&vK.x<3.5){float d=step(.5,fract(vK.y*18.-uT*.8));c=mix(A,vec3(1.),.35)*(.35+.9*uOct[int(clamp(vK.w*3.,0.,8.))]+.5*uBeat*d)+rim*A*.6;al=.9;}
  else if(vK.x>3.5&&vK.x<4.5){float k=pow(max(0.,sin(y*30.-uT*18.+a.g*6.)),4.);c=mix(vec3(1.),A,min(1.,.35+y*2.6))*(.40+.9*k+1.1*uOp)*(1.-y);al=(.35+.5*k+.4*uOp)*(1.-y*.8);}
  else if(vK.x>4.5){c=mix(A,vec3(1.),.22)*(.55+.75*step(.45,fract(sin(floor(uT*22.)+vK.w*7.3)*43.7)));al=.95;}
  c+=vec3(1.)*uHurt*.6+A*uStg*.05;gl_FragColor=vec4(min(c,vec3(1.35)),clamp(al,0.,.96));}`});m.u=u;return m}

/* Small life */
const WISP={n:'Wisp',pts:35,hp:1,fly:1,hy:1,soft:1,sway:()=>0,ai:wispAI,build:()=>wpBody('wisp')},
 ARC={n:'Arc',pts:110,hp:9,tough:1,fly:1,hy:1,sway:()=>0,ai:arcAI,build:()=>wpBody('arc')},
 DUST={n:'Dust cloud',pts:60,hp:20,tough:1,fly:1,hy:1,soft:1,dust:1,sway:()=>0,ai:dustAI,build:()=>buildDust()};
function sendWisps(u){const n=5+min(3,floor(G.wave/6)),s=flip();for(let i=0;i<n;i++)hySpawn(WISP,u,1.05+i*.055,1,{mid:u,ix:i,sd:s,r:.075})}
const sendArc=u=>hySpawn(ARC,u,1.12,hyHurt(6,3.4),{r:.24,sd:flip()});
// Dust comes as a bank with a way through. Shots thin it out until it blows away.
function sendDust(){const g=clamp(G.u+flip()*rnd(.25,.5),-.6,.6);for(const s of[-1,1]){const a=g+s*.27,b=s*1.02,w=abs(b-a);if(w<.2)continue;const n=w>.75?2:1;for(let i=0;i<n;i++)hySpawn(DUST,lerp(a,b,(i+.5)/n),1.12+.05*i+.03*random(),hyHurt(5,2.6),{r:min(.30,w/n/2),sz:w/n,sd:s})}}
function wispAI(e,dt,sp){e.z-=dt*sp*.95;const g=clamp(e.mid+e.sd*.42*sin(G.ph*PI/4-e.ix*.42),-.93,.93);e.vx=(g-e.u0)*7;if(e.z>.05)e.u0+=clamp(e.vx,-1.6,1.6)*dt}
function arcAI(e,dt,sp){e.z-=dt*sp*.62;e.tk+=bt(dt);const w=.24+.10*sin(G.ph*PI/2);e.r=w;e.vx=e.sd*.35;if(e.z>.12)e.u0=clamp(e.u0+e.sd*.10*dt,-.7,.7)}
function dustAI(e,dt,sp){e.z-=dt*sp*.80;e.thin=lerp(e.thin||0,1-e.hp/e.max,min(1,dt*6))}
const WPGEO={},WPSHAPE={
 wisp(){const k=VSkit();k.ball(0,0,0,.16,.16,.26,0,0,0,9);for(let i=0;i<3;i++)k.tube(t=>[.10*cos(i*2.1)*(1-t),.10*sin(i*2.1)*(1-t),-.1-t*2.0],t=>.05*(1-t)+.004,14,4,1,.3,i);return k.end()},
 arc(){const k=VSkit();for(const s of[-1,1]){k.ball(s*1.35,0,0,.24,.24,.24,0,0,0,10);for(let i=0;i<5;i++)k.tube(t=>[s*1.35+cos(i*1.257)*(.2+t*.38),sin(i*1.257)*(.2+t*.38),0],t=>.035*(1-t)+.004,5,4,5,0,i)}
  for(let j=0;j<3;j++)k.tube(t=>[lerp(-1.3,1.3,t),.16*sin(t*19+j*2.1)*sin(t*PI)+.07*sin(t*47+j),.14*cos(t*23+j*2.1)*sin(t*PI)],()=>.034,46,4,5,0,j);return k.end()},
 // a knot of lightning, tied three times
 knot(){const k=VSkit(),c=(t,q,r)=>{const a=t*TAU,R=1.35+.55*cos(q*a);return[cos(2*a)*R*r,sin(2*a)*R*r,sin(q*a)*.75*r]};k.tube(t=>c(t,3,1),t=>.30+.07*sin(t*TAU*9),150,12,0);k.tube(t=>c(t+.02,3,1.28),()=>.06,150,5,5,0,1);k.tube(t=>c(t+.05,5,.78),()=>.04,170,5,5,0,2);
  for(let i=0;i<9;i++){const a=i/9*TAU;k.tube(t=>[cos(a)*(1.5+t*1.5),sin(a)*(1.5+t*1.5),-.2-t*1.4],t=>.07*(1-t)+.004,16,5,1,.4,i)}return k.end()},
 // two suns on one string
 duet(){const k=VSkit();for(const s of[-1,1]){k.ball(s*2.1,0,0,.62,.62,.62,0,0,0,18);for(let i=0;i<10;i++){const a=i/10*TAU;k.tube(t=>[s*2.1+cos(a)*(.55+t*.9),sin(a)*(.55+t*.9),-t*.7],t=>.09*(1-t)+.004,9,5,1,.5,i)}k.tube(t=>[s*2.1+cos(t*TAU)*1.0,sin(t*TAU)*1.0,.0],()=>.035,40,5,3,.2,s>0?0:1)}
  for(let j=0;j<6;j++)k.tube(t=>{const e=sin(t*PI);return[lerp(-1.7,1.7,t),.55*e*sin(t*PI*(j+1)+j),.55*e*cos(t*PI*(j+1)+j)]},()=>.032,60,4,5,0,j);return k.end()},
 // a cage of needles round nothing
 static(){const k=VSkit();k.ball(0,0,0,.72,.72,.72,0,0,0,16);for(let i=0;i<34;i++){const y=1-(i+.5)/17,r=Math.sqrt(1-y*y),a=i*2.39996,d=[cos(a)*r,y,sin(a)*r];k.tube(t=>{const R=.9+t*1.25,j=t>.02&&t<.98?.14*sin(i*3+floor(t*6)*2.3):0;return[d[0]*R+j,d[1]*R-j,d[2]*R+j]},t=>.085*(1-t)+.008,7,4,5,0,i)}
  for(let i=0;i<3;i++)k.tube(t=>[cos(t*TAU)*1.75,sin(t*TAU)*1.75,0],()=>.04,60,5,3,.1,i);return k.end()},
 // the giant ray: two wings of northern light, a mouth of tendrils, a train of ribbons
 firstlight(){const k=VSkit();k.grid(34,22,(t,s)=>{const a=s*TAU,w=1.25*sin(min(1,t*1.15)*PI*.92+.1)**.8,z=2.6-t*6.6;return[cos(a)*w,sin(a)*w*(sin(a)>0?.75:.5),z,s,0]},0);
  for(const s of[-1,1]){k.grid(40,22,(t,v)=>{const ch=(3.6-2.1*t)*(1-.75*t**5),z=(v-.45)*ch-1.7*t*t;return[s*(.7+t*8.4),.25*(1-t)*sin(v*PI)+.9*sin(t*PI*.8),z,v,s]},2);k.grid(28,18,(t,v)=>{const ch=(2.2-1.2*t);return[s*(.6+t*4.6),-.5-.7*sin(t*PI*.9),(v-.2)*ch-2.4-.8*t,v,s]},2)}
  for(let i=0;i<11;i++){const a=(i-5)/5;k.tube(t=>[a*.75+a*t*2.4,-.15+.35*(1-a*a)-t*.7,-3.6-t*8.5],t=>.13*(1-t)+.006,46,6,1,i/11,i)}
  for(let i=0;i<14;i++){const a=i/14*TAU;k.tube(t=>[cos(a)*(.62+.75*sin(t*2.6)),sin(a)*(.45+.6*sin(t*2.6)),2.3+t*2.1],t=>.09*(1-t)+.006,16,6,1,.3,i*.3)}
  for(let i=0;i<9;i++){const z=1.7-i*.62;k.tube(t=>[cos(t*PI)*(1.15-.06*i),.55+sin(t*PI)*.75,z],()=>.05,22,5,5,0,i)}return k.end()},
 // a star that never was let out: a cage of three rings, and two jets that get through
 quasar(){const k=VSkit();k.ball(0,0,0,1.25,1.25,1.25,0,0,0,30);for(const[r,w,i]of[[2.3,.13,0],[2.9,.11,1],[3.6,.10,2]]){k.tube(t=>[cos(t*TAU)*r,sin(t*TAU)*r,0],()=>w,110,8,3,.5,i);for(let j=0;j<6;j++){const a=j/6*TAU;k.ball(cos(a)*r,sin(a)*r,0,w*2.4,w*2.4,w*2.4,3,0,0,7)}}
  for(const s of[-1,1])k.tube(t=>[0,s*(1.0+t*13),0],t=>.34+t*.75,50,14,4,.5,s);
  k.grid(6,90,(v,s)=>{const r=1.6+v*3.6,a=s*TAU;return[cos(a)*r,.16*sin(a*3)*v,sin(a)*r,v,0]},2);for(let i=0;i<16;i++){const a=i/16*TAU;k.tube(t=>{const r=1.2+t*1.5,b=a+t*1.6;return[cos(b)*r,sin(b*2)*.5,sin(b)*r]},t=>.07*(1-t)+.006,18,5,5,0,i)}return k.end()}},
 WPC={wisp:[[.7,1,.9],[.1,.5,1],.35],arc:[[.6,.85,1],[.3,.2,1],.1],knot:[[.55,.8,1],[.5,.1,1],.2],duet:[[1,.75,.3],[1,.15,.35],.25],static:[[.8,1,1],[.1,.6,.9],.1],firstlight:[[.35,1,.75],[.35,.15,1],.55],quasar:[[1,.62,.22],[1,.12,.42],.14]};
function wpBody(kind){const g=WPGEO[kind]??=WPSHAPE[kind](),C=WPC[kind],m=enMat(C[0],C[1],{rainbow:C[2],am:kind=='wisp'?.25:1}),o=new THREE.Mesh(g,m),out=new THREE.Group();o.frustumCulled=false;out.add(o);
 return{obj:out,update(t,b,h,hurt,e){m.uniforms.uHurt.value=hurt;m.uniforms.uHue.value=h/360;const x=clamp(e?.vx||0,-1.4,1.4);if(kind=='wisp'){o.scale.setScalar(1.35);o.position.y=.5;o.rotation.set(.12,-x*.3,t*2)}else{o.scale.set(2.6*(e?.r||.24)/.27,1.5,1.5);o.position.y=.55;o.rotation.z=.12*sin(t*2)}}}}
/* Dust: soft puffs that face the camera, lit from inside when lightning runs through. Every cloud is one mesh of 15 puffs. */
let DUSTG=null;
function buildDust(){DUSTG??=instanced(new THREE.PlaneGeometry(1,1),15,i=>[rnd(-1,1),rnd(-.55,.75),rnd(-1,1),random()],4);const u={uTh:{value:0},uSd:{value:random()*9},uC:{value:V3(1,.5,.2)},uN:CO.u.uN,uWd:{value:2}},
 m=mat({transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`attribute vec4 aI;varying vec2 q;varying float vS,vZ;uniform float uT,uWd,uSd,uBass;void main(){q=position.xy*2.;vS=aI.w+uSd;float s=(2.0+1.5*aI.w)*(1.+.08*uBass)*length(modelViewMatrix[0].xyz),a=uT*(.15+.2*aI.w)*(aI.w>.5?1.:-1.)+vS*6.;vec3 c=vec3(aI.x*uWd,.55+aI.y*1.1+.12*sin(uT*1.2+vS*9.),aI.z*1.3);vec4 e=modelViewMatrix*vec4(c,1.);vec2 p=position.xy;e.xy+=vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a))*s*2.;vZ=-e.z;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec2 q;varying float vS,vZ;uniform float uTh;uniform vec3 uC;uniform sampler2D uN;uniform float uHit[9];${GLSL_LIT}void main(){float r=length(q);if(r>1.)discard;vec4 a=texture2D(uN,q*.16+vS,3.),b=texture2D(uN,q*.30+vS*1.7+a.rg*.25+uT*.02,2.2);float d=(1.-r*r)*smoothstep(.34,.66,a.g*.65+b.g*.5-uTh*.55)*(1.-uTh*.6);
   float fl=step(.86,fract(sin(floor(uT*7.)+floor(vS*13.))*431.7)),v=pow(max(0.,1.-abs(b.r-.5)*10.),2.);vec3 c=uC*(.16+.55*b.b)*(.6+.5*uHit[1])+mix(uC,vec3(1.),.5)*(v*(.25+1.3*fl)+fl*.25*(1.-r));c+=vec3(1.)*uHurt*.35;float al=d*smoothstep(1.5,7.,vZ);gl_FragColor=vec4(c*al*1.35,al*.85);}`}),o=new THREE.Mesh(DUSTG,m),out=new THREE.Group();o.frustumCulled=false;o.renderOrder=.5;out.add(o);
 return{obj:out,update(t,b,h,hurt,e){m.uniforms.uHurt.value=hurt;u.uTh.value=e?.thin||0;u.uWd.value=max(.5,(e?.sz||.5)*4.2);const k=hslV((.72+.36*((h%360)/360))%1);u.uC.value.set(k[0],k[1],k[2])}}}
const hslV=h=>[0,.6667,.3333].map(o=>.25+.75*clamp(Math.abs(((h+o)%1)*6-3)-1));

/* The bosses */
function wpBoss(kind,K,turn){return()=>{const g=WPGEO[kind]??=WPSHAPE[kind](),C=WPC[kind],m=enMat(C[0],C[1],{rainbow:C[2]}),o=new THREE.Mesh(g,m),out=new THREE.Group();o.frustumCulled=false;out.add(o);let op=0,lt=T;
 return{obj:out,update(t,b,h,hurt,B){const dt=clamp(T-lt,0,.1),u=m.u;lt=T;const hot=(B?.st||[]).some(s=>s.p>.65&&s.p<2.2);op=lerp(op,hot?1:0,1-Math.exp(-dt*(hot?5:2.2)));u.uOp.value=op;u.uDy.value=clamp(B?.dying||0);u.uStg.value=B?.stage||1;m.uniforms.uHurt.value=hurt;m.uniforms.uHue.value=(h/360+T*.03)%1;
  const s=K*(B?.shift>0?1+.07*sin(B.shift*44):1);o.scale.setScalar(s);turn(o,t,b,B||{u:0},op)}}}}
const wpAtk=(n,run,from)=>({n,run,from}),EN={kind:'beam',tall:1.7};
titan({type:'knot',warp:1,mini:1,grow:0,name:'The Knot',line:'It is trying to untie itself',h:4.8,vz:.55,steady:.4,hw:.42,hp:.95,stages:2,breed:1e9,build:wpBoss('knot',1.75,(o,t,b,B,op)=>o.rotation.set(t*.5,t*.7,t*(.4+op*2))),move:(B,ph)=>sin(ph*PI/12)*.45,atk:[
 wpAtk('LOOP',(B,k)=>{const u=rnd(.35,.8)*flip();strike(B,{...EN,u,u1:u*.05,w:.14,hue:.6,warn:2.8,hold:1.8});if(k>.3)strike(B,{...EN,u:-u,u1:-u*.35,w:.13,hue:.75,delay:3.2,warn:2.6,hold:1.6});return 7}),
 wpAtk('PULL TIGHT',(B,k)=>{let g=clamp(G.u+flip()*.35,-.6,.6);for(let i=0;i<2;i++){strikeWall(B,g,.25,{kind:'wave',hue:.62+i*.12,tall:1.8,delay:i*2.8,warn:2.6});g=clamp(-g*.7+rnd(-.2,.2),-.6,.6)}return 8})]});
titan({type:'duet',warp:1,mini:1,grow:0,name:'The Interval',line:'Two notes that never meet',h:4.6,vz:.55,steady:.4,hw:.55,hp:.95,stages:2,breed:1e9,build:wpBoss('duet',1.6,(o,t,b,B,op)=>o.rotation.set(.25*sin(t*.7),.4*sin(t*.5),t*(.35+op*.8))),move:(B,ph)=>sin(ph*PI/16)*.3,atk:[
 wpAtk('FIFTHS',(B,k)=>{[.72,.36,.9].slice(0,k>.4?3:2).forEach((u,i)=>{for(const s of[-1,1])strike(B,{...EN,u:s*u,w:.13,hue:s>0?.08:.94,delay:i*2.1,warn:2.4,hold:.4})});return 8}),
 wpAtk('ONE NOTE',(B,k)=>{const n=3+(k>.4);for(let i=0;i<n;i++)strike(B,{...EN,u:i%2?lead(.35):lane(),w:.15,hue:.10,delay:i*1.5,warn:2.3});return 4+n*1.5})]});
titan({type:'static',warp:1,mini:1,grow:0,name:'Static',line:'It is where you just looked',h:4.6,vz:.5,steady:.4,hw:.4,hp:.9,stages:2,breed:1e9,build:wpBoss('static',1.65,(o,t,b,B,op)=>{o.rotation.set(t*2.1,t*1.7,0);o.position.set(.12*sin(t*61),.12*sin(t*53),0)}),move:B=>B.hop??0,beat(B,b){if(b%4==2){B.hop=clamp((B.hop||0)+flip()*rnd(.5,.9),-.75,.75);if(abs(B.hop-B.u)<.3)B.hop=-B.hop;const[x,y]=place(B.u,B.z);fxRing(x,y-30*unit,70*unit,190,.35,5)}},atk:[
 wpAtk('DISCHARGE',(B,k)=>{const n=3+(k>.3)+(k>.8);for(let i=0;i<n;i++)strike(B,{...EN,u:clamp(lane()+(i%2?flip()*.4:0),-.92,.92),w:.13,hue:.52,delay:i*1.25,warn:2.2,hold:.3});return 4+n*1.25}),
 wpAtk('SHORT CIRCUIT',(B,k)=>{const d=flip();for(let i=0;i<4;i++)strike(B,{...EN,u:d*(-.8+.5*i),w:.14,hue:.5+i*.06,delay:i*1.1,warn:2.4,hold:.35});return 8.5})]});
const wpBrood=B=>{if(G.ents.filter(e=>e.f?.hy).length<4)random()<.6?sendWisps(rnd(-.4,.4)):sendRay(flip())};
titan({type:'firstlight',warp:1,grow:.2,name:'The First Light',line:'It was here before there were eyes',h:8.2,vz:.95,steady:.6,hw:.55,hp:2.1,stages:3,breed:14,brood:wpBrood,build:wpBoss('firstlight',1.9,(o,t,b,B,op)=>{o.rotation.set(-.62+.14*sin(t*.8)+op*.30,.30*sin(t*.4),-.20*sin(t*.55));o.position.y=1.5+1.0*sin(t*.8)}),move:(B,ph)=>sin(ph*PI/18)*.4,atk:[
 wpAtk('DAWN',(B,k)=>{const d=G.u>0?1:-1;strike(B,{u:d*.95,u1:-d*.1,w:.18,kind:'wave',hue:.42,tall:2.6,warn:3,hold:2.2});if(k>.4)strike(B,{u:-d*.95,u1:d*.1,w:.18,kind:'wave',hue:.8,tall:2.6,delay:4,warn:2.8,hold:2.2});return k>.4?10:7}),
 wpAtk('CURTAINS',(B,k)=>{let g=clamp(G.u,-.6,.6);const n=k>.6?3:2;for(let i=0;i<n;i++){g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7);strikeWall(B,g,.24,{kind:'wave',hue:.38+i*.17,tall:3.2,delay:i*2.8,warn:2.6,hold:.35})}return 5+n*2.8}),
 wpAtk('TENDRILS',(B,k)=>{const n=4+(k>.6);for(let i=0;i<n;i++)strike(B,{...EN,u:i%2?lead(.4):clamp(lane()+flip()*.3,-.9,.9),w:.13,hue:.45+i*.1,delay:i*1.4,warn:2.4});return 4+n*1.4}),
 wpAtk('NOON',(B,k)=>{for(const s of[-1,1])strike(B,{...EN,u:s*.95,u1:s*.42,w:.17,hue:.14,tall:2.2,warn:3,hold:2.4});strike(B,{...EN,u:lane(),w:.15,hue:.0,delay:5.6,warn:2.4});return 11},2)]});
titan({type:'quasar',warp:1,grow:.2,name:'The Captive Quasar',line:'Someone built a cage for this',h:8.0,vz:.95,steady:.6,hw:.5,hp:2.2,stages:3,breed:14,brood:wpBrood,build:wpBoss('quasar',1.55,(o,t,b,B,op)=>{const a=B.jet??.35;B.jet=lerp(a,op>.4?1.25:.35+.2*sin(t*.5),.04);o.rotation.set(B.jet,0,.35*sin(t*.37));o.position.y=.6*sin(t*.7)}),move:(B,ph)=>sin(ph*PI/22)*.3,atk:[
 wpAtk('JET',(B,k)=>{const d=G.u>0?1:-1;strike(B,{...EN,u:d*.9,u1:-d*.25,w:.17,hue:.09,tall:3,warn:3.2,hold:2.6});if(k>.5)strike(B,{...EN,u:-d*.9,u1:d*.05,w:.16,hue:.95,tall:3,delay:4.4,warn:2.8,hold:2});return k>.5?11:7.5}),
 wpAtk('PULSE TRAIN',(B,k)=>{const n=5+(k>.7);let u=clamp(-G.u,-.7,.7);for(let i=0;i<n;i++){strike(B,{...EN,u,w:.14,hue:.08+.05*i,delay:i*1.15,warn:2.3,hold:.3});u=i%2?lead(.3):lane()}return 4+n*1.15}),
 wpAtk('SHOCKWAVE',(B,k)=>{let g=clamp(G.u+flip()*.4,-.65,.65);for(let i=0;i<(k>.5?3:2);i++){strikeWall(B,g,.24,{kind:'wave',hue:.93+.05*i,tall:2.4,delay:i*2.6,warn:2.5});g=clamp(g+(g>0?-1:1)*rnd(.4,.65),-.7,.7)}return k>.5?13:10}),
 wpAtk('THE CAGE OPENS',(B,k)=>{const d=flip();for(let i=0;i<4;i++)strike(B,{...EN,u:d*(-.84+.56*i),w:.16,hue:.6+.08*i,tall:2.4,delay:i*1.3,warn:2.6,hold:.5});sendWisps(-d*.5);return 9.5},2)]});

/* Shapes with one direction too many: cubes of four dimensions, turning, that drift past outside the road. Every edge is a thin strip that faces the camera. */
function makeWarpSky(add,GL,HD,FAR){const P=[],A=[],S=[],Ix=[];let n=0;for(let a=0;a<16;a++)for(let d=0;d<4;d++)if(!(a>>d&1)){const q=v=>[0,1,2,3].map(i=>(v>>i&1)*2-1),x=q(a),y=q(a|1<<d);for(const[e,s]of[[0,-1],[0,1],[1,-1],[1,1]]){P.push(...x);A.push(...y);S.push(e,s,0)}Ix.push(n,n+1,n+2,n+2,n+1,n+3);n+=4}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(S,3));g.setAttribute('a0',new THREE.Float32BufferAttribute(P,4));g.setAttribute('a1',new THREE.Float32BufferAttribute(A,4));g.setIndex(Ix);const N=9;g.instanceCount=N;g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(Array.from({length:N},(_,i)=>[i/N,(i*2.399)%TAU,random(),random()]).flat()),4));
 HY.cub=add(g,mat({...GL,vertexShader:`attribute vec4 a0,a1,aI;varying vec3 q;`+HD+`vec3 f4(vec4 p){float a=uT*(.35+.3*aI.z)+aI.w*9.,b=uT*.27+aI.z*7.;p.xw=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xw;p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;p.yw=mat2(cos(a*.6),sin(a*.6),-sin(a*.6),cos(a*.6))*p.yw;return p.xyz*(2.2/(3.1-p.w));}
  void main(){float d=230.-mod(aI.x*250.+uR*46.,250.),R=5.+6.*aI.z+3.*uHit[2];vec3 b=bendF(max(d,0.)),c=vec3(b.xy*.8+vec2(cos(aI.y),abs(sin(aI.y))*.9+.12)*(34.+16.*aI.w),-d);vec4 A=viewMatrix*vec4(c+f4(a0)*R,1.),B=viewMatrix*vec4(c+f4(a1)*R,1.);vec4 p=mix(A,B,position.x);vec2 t=normalize(B.xy/max(1.,-B.z)-A.xy/max(1.,-A.z)+1e-5);p.xy+=vec2(-t.y,t.x)*position.y*(.09+.0019*d);q=vec3(position.y,aI.x,clamp(d/230.,0.,1.));gl_Position=projectionMatrix*p;${FAR}}`,
  fragmentShader:HD+`varying vec3 q;vec3 hh(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}void main(){float e=1.-abs(q.x);vec3 c=mix(hh(q.y*3.+uT*.06),vec3(1.),.25+.5*pow(e,3.))*e*(.30+1.0*uOct[int(q.y*8.99)])*smoothstep(1.,.75,q.z)*smoothstep(.02,.12,q.z)*uK;${MGout}}`}),-4.35);
 // the far end of the throat: a flower of light that opens and closes with the music, never a dark hole
 HY.end=add(new THREE.PlaneGeometry(2,2),mat({...GL,vertexShader:HD+`varying vec2 q;void main(){vec3 b=bendF(218.);q=position.xy*1.7;gl_Position=projectionMatrix*viewMatrix*vec4(b.xy*.8+vec2(0.,6.)+q*25.,-218.,1.);${FAR}}`,
  fragmentShader:HD+`varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x)/6.28318;vec4 n=texture2D(uN,vec2(a*2.,r*.25-uT*.35));vec3 c=vec3(0.);for(int i=0;i<4;i++){float f=float(i),pe=.40+.17*f+.10*cos(a*6.28318*(6.+2.*f)+uT*(.5+.2*f)*(i==1||i==3?-1.:1.))+.10*uOct[i*2];float e=pow(max(0.,1.-abs(r-pe)*9.),2.);
   c+=clamp(abs(fract(vec3(0.,.6667,.3333)+.62+f*.13+.08*uT)*6.-3.)-1.,0.,1.)*e*(.35+.8*uOct[i*2]);}
   c+=mix(vec3(.45,.25,1.),vec3(.5,.9,1.),n.g)*(.20+.55*n.r)*smoothstep(1.7,.2,r)+vec3(1.,.95,.9)*.5*exp(-r*r*16.)*(1.+uBass);c*=uK*smoothstep(1.7,1.05,r);${MGout}}`}),-4.46)}
