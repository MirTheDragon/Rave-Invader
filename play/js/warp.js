/* ---------- THE WARP BETWEEN GALAXIES ----------
   Inside hyperspace nothing has a body. Everything that lives here is light, lightning or dust: small wisps, arcs strung between two sparks,
   clouds of glowing dust, three mini bosses (one per flight) and two giants (one at the end; the ship falls out of the warp when it is gone).
   Lightning makes the ship three times as fast here, and while it lasts the ship burns straight through dust and wisps. */
const WPK=()=>HY.w>.5&&HY.k>.4,WPSMALL=['knot','lantern','static'],WPBIG=['firstlight','taker'],WPRARE='serpent',WPB=new Set([...WPSMALL,...WPBIG,WPRARE]),burning=()=>G.zip>0&&WPK();

/* One material for all of them. aK.x: the part. 0 body, 1 ribbon (aK.y along it, aK.w its number), 2 wing or curtain (aK.y out, aK.z across),
   3 ring (aK.w which one), 4 jet, 5 fine lightning, 6 lamps and teeth: solid light. */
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
  else if(aK.x<5.5){p+=.10*sin(p.yzx*9.+t*vec3(17.,-21.,19.))*(1.+uBeat);}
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
  else if(vK.x>6.5){c=B*.05+A*(.03+.35*vein*(.4+uBeat));al=.96;}
  else if(vK.x>5.5){c=mix(vK.w>.5?uCb*1.2:A,vec3(1.),.45+.3*rim)*(.85+.45*uBeat*(.5+.5*sin(vK.y*40.-uT*7.)));al=.96;}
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
 // a hunter from the deepest water, drawn in light: a jaw that is wider than the rest of it, needles, and a lamp on a rod in front
 lantern(){const k=VSkit(),mo=s=>{const a=s*TAU,S=sin(a);return[cos(a)*(1.55-.12*S),S<0?S*1.55-.10:S*.72+.02,S<0?.35-.85*S*(1-.25*abs(cos(a))):.35+.10*S]};
  k.grid(34,44,(t,s)=>{const m=mo(s),a=s*TAU,S=sin(a),q=Math.pow(1-t,.72)*(1+.95*sin(min(1,t*2.1)*PI)*(S>0?.75:.10));return[m[0]*q*(1+.05*sin(a*9)*t),m[1]*q+(S>0?.55*sin(min(1,t*1.8)*PI):0)-.12*t,lerp(m[2],-4.0,t**.85),s,0]},0);
  k.grid(12,44,(t,s)=>{const m=mo(s),q=1-t*.8;return[m[0]*q*.95,m[1]*q*.95-.05,m[2]-t*2.4,s,0]},7);k.tube(t=>mo(t),()=>.075,70,6,6,0,0);
  for(let i=0;i<40;i++){const s=(i+.5)/40,m=mo(s),up=m[1]>0,l=(.35+.95*Math.abs(sin(i*2.7))**2)*(up?1.0:1.2)*(1-.55*abs(cos(s*TAU))**3);k.tube(t=>[m[0]*(1.02-.16*t),m[1]+(up?-1:1)*l*t,m[2]+.10+.42*sin(t*2.3)*l],t=>.042*(1-t)+.003,7,4,6,i/40,0)}
  k.tube(t=>[.18*sin(t*4),1.25+1.35*sin(t*2.3),-.3+3.3*t*t+.3*t],t=>.06*(1-.5*t),30,5,0);k.ball(-.13,2.28,3.45,.25,.29,.25,6,0,0,12);for(let i=0;i<9;i++)k.tube(t=>[-.13+cos(i*.7)*(.18+t*.4),2.1-t*.9,3.45+sin(i*.7)*(.18+t*.4)],t=>.020*(1-t)+.003,9,4,5,0,i);
  for(const s of[-1,1]){for(const[x,y,z,r]of[[.98,1.18,.12,.085],[1.22,1.0,-.12,.055],[.74,1.36,.02,.05]])k.ball(s*x,y,z,r,r,r,6,0,1,8);for(let i=0;i<12;i++)k.ball(s*(1.74-.105*i),-.35-.03*i,.05-.30*i,.045,.045,.045,6,i/12,1,5);
   k.grid(16,12,(t,v)=>[s*(1.5+1.35*t),-.45+(v-.5)*(.45+1.1*t)+.15*t,-1.2-.9*t,v,s],0);for(let i=0;i<9;i++)k.tube(t=>[s*(1.5+1.6*t),-.45+(i/8-.5)*(.45+1.35*t)+.15*t,-1.18-1.08*t],t=>.028*(1-t)+.004,7,4,6,i/9,0)}
  for(let i=0;i<13;i++)k.tube(t=>[.1*sin(i*3)*t,1.42-.06*i+t*(1.0-.05*i),-.9-.22*i-.65*t],t=>.032*(1-t)+.004,7,4,6,i/13,0);for(let i=0;i<9;i++)k.tube(t=>[.1*(i-4)*(1+t),.0+(i-4)*.26*t,-3.8-2.1*t],t=>.05*(1-t)+.004,12,4,1,.2,i);
  for(let i=0;i<10;i++)k.tube(t=>[(i-4.5)*.22,-1.62+.03*(i-4.5)**2-t*(.6+.5*(i%3)),1.15-.5*t],t=>.028*(1-t)+.004,14,4,1,.3,i);return k.end()},
 // a cage of needles round nothing
 static(){const k=VSkit();k.ball(0,0,0,.72,.72,.72,0,0,0,16);for(let i=0;i<34;i++){const y=1-(i+.5)/17,r=Math.sqrt(1-y*y),a=i*2.39996,d=[cos(a)*r,y,sin(a)*r];k.tube(t=>{const R=.9+t*1.25,j=t>.02&&t<.98?.14*sin(i*3+floor(t*6)*2.3):0;return[d[0]*R+j,d[1]*R-j,d[2]*R+j]},t=>.085*(1-t)+.008,7,4,5,0,i)}
  for(let i=0;i<3;i++)k.tube(t=>[cos(t*TAU)*1.75,sin(t*TAU)*1.75,0],()=>.04,60,5,3,.1,i);return k.end()},
 // the giant ray: two wings of northern light, a mouth of tendrils, a train of ribbons
 firstlight(){const k=VSkit();k.grid(34,22,(t,s)=>{const a=s*TAU,w=1.25*sin(min(1,t*1.15)*PI*.92+.1)**.8,z=2.6-t*6.6;return[cos(a)*w,sin(a)*w*(sin(a)>0?.75:.5),z,s,0]},0);
  for(const s of[-1,1]){k.grid(40,22,(t,v)=>{const ch=(3.6-2.1*t)*(1-.75*t**5),z=(v-.45)*ch-1.7*t*t;return[s*(.7+t*8.4),.25*(1-t)*sin(v*PI)+.9*sin(t*PI*.8),z,v,s]},2);k.grid(28,18,(t,v)=>{const ch=(2.2-1.2*t);return[s*(.6+t*4.6),-.5-.7*sin(t*PI*.9),(v-.2)*ch-2.4-.8*t,v,s]},2)}
  for(let i=0;i<11;i++){const a=(i-5)/5;k.tube(t=>[a*.75+a*t*2.4,-.15+.35*(1-a*a)-t*.7,-3.6-t*8.5],t=>.13*(1-t)+.006,46,6,1,i/11,i)}
  for(let i=0;i<14;i++){const a=i/14*TAU;k.tube(t=>[cos(a)*(.62+.75*sin(t*2.6)),sin(a)*(.45+.6*sin(t*2.6)),2.3+t*2.1],t=>.09*(1-t)+.006,16,6,1,.3,i*.3)}
  for(let i=0;i<9;i++){const z=1.7-i*.62;k.tube(t=>[cos(t*PI)*(1.15-.06*i),.55+sin(t*PI)*.75,z],()=>.05,22,5,5,0,i)}return k.end()}, // guardian of the relay: a crown jelly of the deep. A bell with a deep groove, a wheel of alarm lights, stiff arms all round and one that is far too long
 crown(){const k=VSkit(),f=a=>1+.045*cos(a*18);k.grid(30,90,(t,s)=>{const a=s*TAU,r=t<.55?1.12*sin(t/.55*1.25):t<.66?lerp(1.06,.98,(t-.55)/.11):lerp(.98,1.75,(t-.66)/.34)*(t>.8?f(a):1),z=t<.55?.95*cos(t/.55*1.25):t<.66?lerp(.30,.02,(t-.55)/.11):.02+.12*sin((t-.66)/.34*PI)-.38*((t-.66)/.34)**2;return[cos(a)*r,sin(a)*r,z,s,0]},0);
  k.grid(8,40,(t,s)=>{const a=s*TAU,r=.62*(1-t);return[cos(a)*r*(1+.22*cos(a*4)),sin(a)*r*(1+.22*cos(a*4)),.98-.35*(r/.62)**2+.03,s,0]},2);
  for(let i=0;i<24;i++){const a=i/24*TAU;k.ball(cos(a)*1.52,sin(a)*1.52,.10,.062,.062,.06,6,i/24,1,6)}for(let i=0;i<6;i++){const a=i/6*TAU+.2;k.ball(cos(a)*.62,sin(a)*.62,.74,.09,.09,.08,6,i/6,0,6)}
  for(let i=0;i<18;i++){const a=(i+.5)/18*TAU,L=1.55+.35*(i%2);k.tube(t=>[cos(a+t*.25)*(1.60+t*L),sin(a+t*.25)*(1.60+t*L),-.28-1.0*t*t+.35*sin(t*3)],t=>.075*(1-t)+.004,20,5,1,.25,i*.35)}k.tube(t=>[cos(4.4+t*.9)*(1.6+t*4.4),sin(4.4+t*.9)*(1.6+t*4.4),-.3-t*1.2],t=>.11*(1-t)+.006,44,6,1,.3,3);return k.end()},
 // what it throws: salps, clear barrels with one orange seed each, holding on to each other in a ring
 salps(){const k=VSkit(),N=11;for(let i=0;i<N;i++){const a=i/N*TAU,c=cos(a),s=sin(a),R=.80;k.grid(12,12,(t,v)=>{const h=(t-.5)*2,w=.165*Math.sqrt(max(0,1-h**4))+.012,b=v*TAU,q=R+w*cos(b);return[c*q-s*h*.215,s*q+c*h*.215,w*1.15*sin(b),v,0]},0);k.ball(c*(R+.02),s*(R+.02),0,.055,.055,.055,6,i/N,1,7);k.tube(t=>[c*(R+.13+.42*t),s*(R+.13+.42*t),-.45*t*t],t=>.020*(1-t)+.003,8,4,1,.3,i)}k.tube(t=>[cos(t*TAU)*.80,sin(t*TAU)*.80,0],()=>.016,60,4,5,0,1);return k.end()}},
 WPC={wisp:[[.7,1,.9],[.1,.5,1],.35],arc:[[.6,.85,1],[.3,.2,1],.1],knot:[[.55,.8,1],[.5,.1,1],.2],lantern:[[.25,.85,1],[.06,.14,.75],.14],crown:[[1,.16,.22],[.20,.75,1],.06],salps:[[.45,.90,1],[1,.50,.12],.08],static:[[.8,1,1],[.1,.6,.9],.1],firstlight:[[.35,1,.75],[.35,.15,1],.55]};
function wpBody(kind){const g=WPGEO[kind]??=WPSHAPE[kind](),C=WPC[kind],m=enMat(C[0],C[1],{rainbow:C[2],am:kind=='wisp'?.25:kind=='salps'?.12:1}),o=new THREE.Mesh(g,m),out=new THREE.Group();o.frustumCulled=false;out.add(o);
 return{obj:out,update(t,b,h,hurt,e){m.uniforms.uHurt.value=hurt;m.uniforms.uHue.value=h/360;const x=clamp(e?.vx||0,-1.4,1.4);if(kind=='salps'){o.scale.setScalar(1.45);o.position.y=.55;o.rotation.set(.15,.3*sin(t*2),t*2.2)}else if(kind=='wisp'){o.scale.setScalar(1.35);o.position.y=.5;o.rotation.set(.12,-x*.3,t*2)}else{o.scale.set(2.6*(e?.r||.24)/.27,1.5,1.5);o.position.y=.55;o.rotation.z=.12*sin(t*2)}}}}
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
/* The Lantern: it shows a light and waits for whoever comes to look. Where the lamp hangs, the jaw comes down. */
titan({type:'lantern',warp:1,mini:1,grow:0,name:'The Lantern',line:'Do not follow the light',h:4.8,vz:.55,steady:.4,hw:.5,hp:.95,stages:2,breed:1e9,build:wpBoss('lantern',1.62,(o,t,b,B,op)=>{o.rotation.set(-.10+.08*sin(t*.9)-op*.22,-(B.u||0)*.35+.30*sin(t*.6),.08*sin(t*.7));o.scale.y*=1+.16*op;o.position.set(0,.2*sin(t*1.1),1.6*op)}),move:(B,ph)=>sin(ph*PI/14)*.45,atk:[
 wpAtk('IT BITES THE LIGHT',(B,k)=>{const n=2+(k>.5);for(let i=0;i<n;i++)strike(B,{...EN,u:i?lead(.3):lane(),w:.24,hue:.52,tall:2.4,delay:i*2.7,warn:2.8,hold:.4});return 4+n*2.7}),
 wpAtk('LURE',(B,k)=>{const d=G.u>0?1:-1;strike(B,{...EN,u:d*.92,u1:-d*.10,w:.14,hue:.56,warn:2.8,hold:2.2});if(k>.35)strike(B,{...EN,u:-d*.92,u1:-d*.25,w:.14,hue:.62,delay:3.6,warn:2.6,hold:1.6});return 8}),
 wpAtk('NEEDLES',(B,k)=>{const g=rnd(-.6,.6);strikeWall(B,g,.25,{kind:'beam',hue:.50,tall:1.6,warn:3,hold:.3});strike(B,{...EN,u:g,w:.13,hue:.6,delay:3,warn:2.5});return 7},2)]});
titan({type:'static',warp:1,mini:1,grow:0,name:'Static',line:'It is where you just looked',h:4.6,vz:.5,steady:.4,hw:.4,hp:.9,stages:2,breed:1e9,build:buildStatic,move:B=>B.hop??0,beat(B,b){if(b%4==2){B.hop=clamp((B.hop||0)+flip()*rnd(.5,.9),-.75,.75);if(abs(B.hop-B.u)<.3)B.hop=-B.hop;const[x,y]=place(B.u,B.z);fxRing(x,y-30*unit,70*unit,190,.35,5)}},atk:[
 wpAtk('DISCHARGE',(B,k)=>{const n=3+(k>.3)+(k>.8);for(let i=0;i<n;i++)strike(B,{...EN,u:clamp(lane()+(i%2?flip()*.4:0),-.92,.92),w:.13,hue:.52,delay:i*1.25,warn:2.2,hold:.3});return 4+n*1.25}),
 wpAtk('SHORT CIRCUIT',(B,k)=>{const d=flip();for(let i=0;i<4;i++)strike(B,{...EN,u:d*(-.8+.5*i),w:.14,hue:.5+i*.06,delay:i*1.1,warn:2.4,hold:.35});return 8.5})]});
/* Static is a fault in the picture. Its needles are cut in slices that slip sideways, red and blue come apart, and out of the noise eyes open for a moment, never where the last ones were. */
function buildStatic(){const g=WPGEO.static??=WPSHAPE.static(),out=new THREE.Group(),sp=new THREE.Group(),S={uSl:{value:0},uUp:{value:0},uDy:{value:0}};out.add(sp);
 const GL_=`float gh(float n){return fract(sin(n*12.9898)*43758.5453);}float slip(float y,float k){float q=floor(uT*13.),b=floor(y*(1.6+1.4*gh(q))+q*.37),h=gh(b*7.1+q);return (step(.70-.25*uUp,h)*(gh(h*91.)-.5)*2.6+step(.93,h)*2.2*(gh(h*31.)-.5))*k;}`,
 M=[[[.75,1,1],1,0],[[1,.05,.12],.8,-1],[[.05,.35,1],.8,1]].map(([col,a,s],i)=>{const m=mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:!i,blending:i?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...common(),...S,uC:{value:V3(...col)},uOf:{value:s},uAl:{value:a}},
  vertexShader:`attribute vec4 aK;uniform float uT,uBeat,uUp,uOf,uDy;varying vec3 vP,vN,vO;varying vec4 vK;${GL_}void main(){vec3 p=position;vK=aK;if(aK.x>.5)p+=.16*(vec3(gh(floor(uT*17.)+aK.w*3.+floor(aK.y*6.)),gh(floor(uT*15.)+aK.w*5.),gh(aK.w+floor(uT*12.)))-.5)*(1.+uBeat);else p=floor(p*5.)/5.*.35+p*.65;vO=p;vec4 e=modelViewMatrix*vec4(p*(1.+uDy),1.);vP=e.xyz;vN=normalMatrix*normal;float s=length(modelViewMatrix[0].xyz);e.x+=(slip(e.y/s+uOf*.21,.42+.5*uUp)+uOf*(.055+.10*uBeat+.16*uUp))*s;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP,vN,vO;varying vec4 vK;uniform vec3 uC;uniform float uAl,uDy,uUp,uOf;${GLSL_LIT}float gh(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float rim=pow(1.-max(dot(n,v),0.),1.5),y=gl_FragCoord.y,sc=.72+.28*step(.5,fract(y*.25)),q=floor(uT*18.),bl=gh(floor(vO.x*7.)+floor(vO.y*7.)*13.+floor(vO.z*7.)*37.+q);
   vec3 c;float al;if(vK.x<.5){c=uC*(rim*1.1+.05+.55*step(.80,bl))*sc;al=uOf==0.?.93:0.;}else{c=uC*(.45+.65*step(.4,bl)+.4*uBeat)*sc;al=uOf==0.?.95:0.;}if(bl<uDy*1.2)discard;c+=vec3(1.)*uHurt*.4*step(.5,bl);gl_FragColor=vec4(c*uAl,al);}`}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=i;sp.add(o);return m});
 const eg=instanced(new THREE.PlaneGeometry(2,2),9,i=>[i,random(),random(),random()],4),em=mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:false,depthTest:false,uniforms:{...common(),...S,uLk:{value:0}},
  vertexShader:`attribute vec4 aI;uniform float uT,uBeat,uUp,uDy;varying vec2 q;varying float vS,vA,vQ;${GL_}void main(){float n=floor(uT*(1.6+aI.y*1.5)+aI.x*3.3),h=gh(n+aI.x*17.),t=fract(uT*(1.6+aI.y*1.5)+aI.x*3.3);vS=h;vA=step(.38-.2*uUp,h)*step(t,.85)*(1.-uDy);if(t<.10||t>.76)vA*=step(.45,gh(floor(uT*40.)+aI.x));q=position.xy;
   float sz=aI.x<.5?.95:(.22+.42*gh(h*7.));vec2 c=aI.x<.5?vec2(gh(h*3.)-.5,gh(h*5.)-.5)*.5:(vec2(gh(h*3.),gh(h*5.))-.5)*vec2(3.6,3.0);vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelViewMatrix[0].xyz);vec2 p=position.xy*vec2(1.,.62)*sz;vQ=n;e.xy+=(c+p)*s;e.x+=slip(c.y+p.y,.35)*s;e.z+=1.3*s;gl_Position=projectionMatrix*e;if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 q;varying float vS,vA,vQ;uniform float uT,uBeat,uLk,uUp;float gh(float n){return fract(sin(n*12.9898)*43758.5453);}
   vec3 eye(vec2 p){float lid=.86*(1.-p.x*p.x)*(.75+.25*uUp),in_=smoothstep(.0,.06,lid-abs(p.y));vec2 i=p-vec2(uLk*.30,-.10);float r=length(i*vec2(1.,.80)),a=atan(i.y,i.x);float ir=smoothstep(.50,.45,r),pu=smoothstep(.10,.07,abs(i.x)*(1.+1.2*r))*smoothstep(.44,.40,abs(i.y)*.9);float fi=.5+.5*sin(a*31.+gh(floor(a*9.))*6.);float w=.20+.10*step(.5,fract(p.y*11.+uT*3.));float v=mix(w,.45+.75*fi*(1.-r),ir)*(1.-pu);v+=smoothstep(.07,.0,abs(lid-abs(p.y)))*1.1*step(abs(p.x),.99);return vec3(v,in_,ir);}
   void main(){float n=18.+floor(gh(vQ)*3.)*10.;vec2 p=mix(q,(floor(q*n)+.5)/n,step(.35,gh(vQ+3.)));float sh=.05+.10*step(.7,gh(floor(uT*20.)+floor(q.y*9.)));vec3 R=eye(p+vec2(sh,0.)),G=eye(p),B=eye(p-vec2(sh,0.));vec3 c=vec3(R.x*R.y,G.x*G.y,B.x*B.y);c=mix(c,c*vec3(1.4,.12,.10),step(.72,vS)*G.z);float edge=max(max(R.y,G.y),B.y),a=max(edge*.88,max(c.r,max(c.g,c.b))*.8);c*=.82+.18*step(.5,fract(gl_FragCoord.y*.25));c*=.85+.4*uBeat;gl_FragColor=vec4(c,a)*vA;}`}),eo=new THREE.Mesh(eg,em);eo.frustumCulled=false;eo.renderOrder=3;out.add(eo);
 let op=0,lt=T;return{obj:out,update(t,b,h,hurt,B){const dt=clamp(T-lt,0,.1);lt=T;B??={u:0};const hot=(B.st||[]).some(s=>s.p>.65&&s.p<2.2);op=lerp(op,hot?1:0,1-Math.exp(-dt*6));S.uUp.value=op;S.uDy.value=clamp(B.dying||0);em.uniforms.uLk.value=lerp(em.uniforms.uLk.value,clamp((G.u||0)-(B.u||0),-1,1),.15);for(const m of M)m.uniforms.uHurt.value=hurt;
  const s=1.65*(B.shift>0?1+.1*sin(B.shift*60):1);out.scale.setScalar(s);const j=floor(t*9);sp.rotation.set(j*.23,j*.19,0);sp.position.set(.10*sin(t*61),.10*sin(t*53),0)}}}
const wpBrood=B=>{if(G.ents.filter(e=>e.f?.hy).length<4)random()<.6?sendWisps(rnd(-.4,.4)):sendRay(flip())};
titan({type:'firstlight',warp:1,grow:.2,name:'The First Light',line:'It was here before there were eyes',h:8.2,vz:.95,steady:.6,hw:.55,hp:1.45,stages:3,unfold:{at:2,bar:'w'},breed:14,brood:wpBrood,build:wpBoss('firstlight',1.9,(o,t,b,B,op)=>{o.rotation.set(-.62+.14*sin(t*.8)+op*.30,.30*sin(t*.4),-.20*sin(t*.55));o.position.y=1.5+1.0*sin(t*.8)}),move:(B,ph)=>sin(ph*PI/18)*.4,atk:[
 wpAtk('DAWN',(B,k)=>{const d=G.u>0?1:-1;strike(B,{u:d*.95,u1:-d*.1,w:.18,kind:'wave',hue:.42,tall:2.6,warn:3,hold:2.2});if(k>.4)strike(B,{u:-d*.95,u1:d*.1,w:.18,kind:'wave',hue:.8,tall:2.6,delay:4,warn:2.8,hold:2.2});return k>.4?10:7}),
 wpAtk('CURTAINS',(B,k)=>{let g=clamp(G.u,-.6,.6);const n=k>.6?3:2;for(let i=0;i<n;i++){g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7);strikeWall(B,g,.24,{kind:'wave',hue:.38+i*.17,tall:3.2,delay:i*2.8,warn:2.6,hold:.35})}return 5+n*2.8}),
 wpAtk('TENDRILS',(B,k)=>{const n=4+(k>.6);for(let i=0;i<n;i++)strike(B,{...EN,u:i%2?lead(.4):clamp(lane()+flip()*.3,-.9,.9),w:.13,hue:.45+i*.1,delay:i*1.4,warn:2.4});return 4+n*1.4}),
 wpAtk('NOON',(B,k)=>{for(const s of[-1,1])strike(B,{...EN,u:s*.95,u1:s*.42,w:.17,hue:.14,tall:2.2,warn:3,hold:2.4});strike(B,{...EN,u:lane(),w:.15,hue:.0,delay:5.6,warn:2.4});return 11},2)]});
/* THE TAKER: a machine as big as a city, shaped like a hand that reaches out of the dark. Its forearm is a long armoured mantle that lies behind it, six jointed
   fingers stand round the palm, and in the palm sits a red eye. What moves it is the energy of the warp: it burns in every joint. The eye is its main gun.
   Before the big shot the fingers spread wide, the iris opens and the lane is marked; only then it fires. */
const TKF=[[2.62,.86],[1.98,1.06],[1.46,1.12],[.94,1.02],[-.10,.90],[-2.36,.72]], // the fingers: direction from the palm, length. Four on top, a thumb, and one below that no hand should have
 TKbone=(L,w,last,k)=>a=>{const{box,cyl,sph,cone,tor}=FL3,up=(P,h,kd,x=0,ry=0,z=0,b=.08)=>{const g=FLplate(P.map(([x,y])=>[x,-y]),-h,h,b);g.rotateX(PI/2);if(ry)g.rotateY(ry);a(g,[x,0,z],AR0,AR1,kd)};
  // the joint: two discs with the light of the warp between them
  a(cyl,[0,0,0],[0,0,PI/2],[w*.78,w*1.5,w*.78],1);a(cyl,[0,0,0],[0,0,PI/2],[w*.60,w*1.75,w*.60],2);for(const s of[-1,1]){a(cyl,[s*w*.95,0,0],[0,0,PI/2],[w*.88,w*.22,w*.88],0);a(cyl,[s*w*1.08,0,0],[0,0,PI/2],[w*.34,w*.12,w*.34],2)}
  if(!last){up([[-w*.55,w*.4],[-w*.95,L*.30],[-w*.72,L*.92],[w*.72,L*.92],[w*.95,L*.30],[w*.55,w*.4]],w*.42,1);
   // armour in three scales down the back of it, each with a barb
   for(let i=0;i<3;i++){const y=L*(.14+.27*i),q=1.12-.13*i;up([[-w*q,y],[-w*q*.82,y+L*.30],[0,y+L*.40],[w*q*.82,y+L*.30],[w*q,y],[0,y+L*.06]],w*.20,0,0,0,-w*(.62-.05*i),.05);up([[-w*1.5,y+L*.34],[-w*.60,y+L*.02],[-w*.55,y+L*.24]],w*.10,0,0,-PI/2,0,.03)}
   for(const s of[-1,1]){a(FLtube([[s*w*.42,w*.5,w*.42],[s*w*.62,L*.5,w*.55],[s*w*.36,L*.95,w*.42]],()=>w*.13,14,5),AR0,AR0,AR1,4);a(box,[s*w*.86,L*.55,0],[0,0,s*.10],[w*.10,L*.42,w*.12],2)}for(let i=0;i<5;i++)a(box,[0,L*(.24+.14*i),w*.46],AR0,[w*(1.0-.06*i),w*.12,w*.16],i%2?2:4)}
  else{ // the last part: a long claw that bends inwards
   const S=u=>[0,u*L,w*(.1+1.9*u*u)];for(const[r,z,kd]of[[1,0,1]])a(FLtube([0,.25,.5,.75,1].map(S),u=>w*.80*(1-u*.96)+.01,20,5),[0,0,z],AR0,[1,1,1],kd);
   for(let i=0;i<4;i++){const u=.06+.19*i,q=S(u),f=1-u*.85;up([[-w*.86*f,q[1]],[-w*.60*f,q[1]+L*.24],[0,q[1]+L*.34],[w*.60*f,q[1]+L*.24],[w*.86*f,q[1]],[0,q[1]+L*.05]],w*.16*f,0,0,0,q[2]-w*.50*f,.04)}
   a(FLtube([.08,.3,.6,.9].map(u=>{const q=S(u);return[0,q[1],q[2]+w*.80*(1-u*.93)]}),u=>w*.12*(1-u*.7),16,4),AR0,AR0,AR1,2);for(let i=0;i<5;i++){const u=.12+.15*i,q=S(u);for(const s of[-1,1])a(cone,[s*w*.72*(1-u),q[1],q[2]+w*.25],[.7,0,-s*1.2],[w*.10,w*.75*(1-u*.7),w*.10],4)}}};
flagship({type:'taker',warp:1,beat:null,grow:.12,name:'The Taker',line:'When the palm opens, leave its line',h:9.4,vz:.95,steady:.6,hw:.6,hp:1.5,stages:3,unfold:{at:2,bar:'w'},breed:14,brood:wpBrood,glow:[[3.1,[0,0,.9],.9]],
 col:{a:[.125,.125,.165],b:[.055,.055,.078],l:[.42,.36,1],e:[1,.05,.02],t:[.17,.17,.22],sc:.9,win:0,lw:0,seam:.55},
 parts:[a=>{const{box,cyl,sph,cone,tor}=FL3;
   // the mantle behind the palm, scale over scale, with a crest
   a(FLskin((u,v)=>{const t=v*TAU,r=2.95*Math.pow(1-u,.55)*(1+.10*sin(u*22)*(1-u))+.05;return[cos(t)*r*1.02,sin(t)*r+u*u*6.5,-.8-u*15]},34,22),AR0,AR0,AR1,1);
   for(let i=0;i<8;i++){const u=i/8.6,r=3.12*Math.pow(1-u,.55);for(let j=0;j<7;j++){const t=PI*(-.08+j/6*1.16);a(FLskin((p,q)=>{const g=t+(q-.5)*.60*(1-.55*p*p),d=u+p*.19,R=(3.12*Math.pow(max(.01,1-d),.55))*(1+.12*p)+.05;return[cos(g)*R,sin(g)*R+d*d*6.5,-.8-d*15]},5,5),AR0,AR0,AR1,(i+j)%3?0:1)}a(cone,[0,r+u*u*6.5+.6,-1.4-u*15],[-1.05,0,0],[.20,2.6-1.5*u,.42],0);for(const s of[-1,1])a(cone,[s*r*.80,r*.62+u*u*6.5+.3,-1.4-u*15],[-1.0,0,-s*.75],[.13,1.8-1.0*u,.26],1)}
   for(const s of[-1,1])for(let i=0;i<3;i++)a(FLtube([0,.25,.5,.8].map(u=>{const r=3.2*Math.pow(1-u,.55),t=s>0?.15+.32*i:PI-.15-.32*i;return[cos(t)*r,sin(t)*r+u*u*6.5,-.8-u*15]}),()=>.055,20,4),AR0,AR0,AR1,2);
   // the palm: a dark iris of twelve blades round the eye
   a(tor(2.75,.42,12),[0,0,-.45],[0,0,PI/12],[1,1,1.1],0);a(cyl,[0,0,-.85],[PI/2,0,0],[2.6,.5,2.4],1);for(let i=0;i<12;i++){const t=i/12*TAU,g=FLplate([[1.32,-.34],[2.62,-.52],[2.74,.44],[1.52,.36]].map(([x,z])=>[x,z]),-.07,.07,.03);g.rotateX(PI/2);g.rotateX(.0);g.rotateZ(t);a(g,[0,0,-.12+.05*(i%2)],AR0,AR1,i%2);a(box,[cos(t+.26)*2.05,sin(t+.26)*2.05,.02],[0,0,t+.26],[1.0,.045,.06],2)}
   a(tor(1.36,.10,40),[0,0,.05],AR0,AR1,4);
   // feelers round the palm
   for(let i=0;i<14;i++){const t=i/14*TAU+.2,l=1.6+1.2*Math.abs(sin(i*2.7));a(FLtube([[cos(t)*2.6,sin(t)*2.6,.0],[cos(t)*3.1,sin(t)*3.1,l*.5],[cos(t+.2)*2.7,sin(t+.2)*2.7,l*1.1]],u=>.10*(1-u*.9),10,4),AR0,AR0,AR1,i%3?1:4)}},
  // the eye
  a=>{const{sph,tor,box}=FL3;a(sph,[0,0,0],AR0,[.62,.62,.34],3);a(tor(1.0,.045,40),[0,0,-.05],AR0,AR1,3);for(let i=0;i<9;i++){const t=i/9*TAU;a(box,[cos(t)*.92,sin(t)*.92,.02],[0,0,t],[.34,.045,.05],3)}},
  ...TKF.flatMap(([,L],i)=>[TKbone(3.5*L,.74,0,i),TKbone(3.2*L,.62,0,i),TKbone(4.3*L,.52,1,i)])],
 pose(g,P,t,b,B,dt,L){const S=(B.st||[]).filter(s=>!s.dead&&s.p>=0&&s.p<2.4),ey=S.find(s=>s.eye),hd=S.find(s=>s.grab),ez=k=>1-Math.exp(-dt*k),st=B.stage||1;
  if(!g.rig){g.rig=1;for(let i=0;i<6;i++){const a=P[2+i*3],b1=P[3+i*3],c=P[4+i*3],q=TKF[i][0],l=TKF[i][1];a.position.set(cos(q)*2.75,sin(q)*2.75,-.35);a.rotation.order=b1.rotation.order=c.rotation.order='ZXY';a.rotation.z=q-PI/2;a.add(b1);b1.position.y=3.5*l;b1.add(c);c.position.y=3.2*l}L[0].material.uniforms.uL1={value:V3(1,.05,.02)};g.op=0;g.cl=1.06;g.lu=0}
  // At rest it is a fist without any light. op: how far it has unfolded to fire. lu: the light in the palm, which comes on only when the hand is open. cl: how far the fingers are closed
  g.op=lerp(g.op,ey?mgS(min(1,ey.p*2.1)):0,ez(ey?8:2.2));g.lu=lerp(g.lu,ey&&ey.p>.42?1:0,ez(ey?5:7));const cl=hd?hd.p<1?1.10-.95*mgS(hd.p):hd.p<1.7?1.25:1.1:1.06+.04*sin(t*.55)+.03*b;g.cl=lerp(g.cl,cl*(1-min(1,g.op)*.97),ez(hd&&hd.p>=1?11:4));const jab=S.filter(s=>s.fin!=null);
  for(let i=0;i<6;i++){const j=jab.find(s=>s.fin==i),k=j?j.p<1?-.95*mgS(j.p):.15*max(0,1-abs(j.p-1.35)*2):0,w=.03*sin(t*1.1+i*1.7),c=g.cl+k+w+.10*sin(i*2.6)*(1-g.op),u=P[2+i*3];u.rotation.x=.42+c*.62-.30*g.op;P[3+i*3].rotation.x=.34+c*.95;P[4+i*3].rotation.x=.26+c*.90;u.rotation.z=TKF[i][0]-PI/2+.05*sin(t*.7+i*2.1)+(i<4?(i-1.5)*-.07*g.op:0)}
  const e=(.35+1.15*g.lu+.12*b)*(g.lu>.02?1:0);P[1].visible=g.lu>.02;P[1].position.z=.12+.25*g.op;P[1].scale.setScalar(max(.01,e));P[1].rotation.z=t*(.5+3*g.op);L[0].material.uniforms.uk.value=g.lu*(1.3+.5*b);L[0].scale.setScalar(.5+3.6*g.lu);L[0].visible=g.lu>.02&&!B.dying;
  g.scale.setScalar(!FLAT?1.12:1.25);g.rotation.set(.13+.05*sin(t*.4),.16*sin(t*.33)-(B.u||0)*.25+((ey?.u??G.u??0)-(B.u||0))*.18,.06*sin(t*.5));g.position.set(0,.3*sin(t*.6)-1.4,1.0*g.op)},
 move:(B,ph)=>sin(ph*PI/22)*.3,atk:[
 // the main gun. The hand unfolds, then the light comes on in the palm, then red lasers follow each other quickly, every one with its own mark on the road
 wpAtk('THE HAND OPENS',(B,k)=>{const n=5+Math.round(k*3);let u=clamp(G.u,-.8,.8),d=u>0?-1:1;for(let i=0;i<n;i++){strike(B,{eye:1,kind:'beam',u,w:.11,hue:0,tall:3.2,delay:i*.85,warn:i?2.6:3.4,fly:.3,hold:.22});if(abs(u+d*.34)>.86)d*=-1;u+=d*(.30+.06*random())}return 6+n*.85}),
 // later the same eye also fires one very wide beam that sweeps a part of the road
 wpAtk('IT BURNS THE ROAD',(B,k)=>{const d=G.u>0?1:-1;strike(B,{eye:1,kind:'beam',u:d*.90,u1:-d*.12,w:.22,hue:0,tall:3.6,warn:4.2,fly:.6,hold:2.4});return 9},2),
 wpAtk('FINGER BY FINGER',(B,k)=>{const n=5+(k>.6);for(let i=0;i<n;i++)strike(B,{...EN,fin:[0,3,1,4,2,5][i],u:i%2?lead(.35):clamp(lane()+flip()*.25,-.9,.9),w:.13,hue:.68+.02*i,delay:i*1.3,warn:2.7,hold:.35});return 4+n*1.3}),
 wpAtk('IT CLOSES ITS HAND',(B,k)=>{let g=clamp(G.u+flip()*.4,-.6,.6);const n=k>.5?3:2;for(let i=0;i<n;i++){strikeWall(B,g,.25,{grab:1,kind:'wave',hue:.70+.05*i,tall:2.8,delay:i*3,warn:3.1});g=clamp(g+(g>0?-1:1)*rnd(.4,.65),-.7,.7)}return 5+n*3}),
 wpAtk('HELD, THEN BURNT',(B,k)=>{for(const s of[-1,1])strike(B,{...EN,grab:1,u:s*.96,u1:s*.62,w:.15,hue:.72,tall:2.4,warn:3,hold:2.2});const u=clamp(G.u,-.25,.25);strike(B,{eye:1,kind:'beam',u,w:.20,hue:0,tall:3.6,delay:5.2,warn:3.8,fly:.5,hold:1.2});return 13},2)]});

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
