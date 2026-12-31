/* ---------- THE STAR SERPENT ----------
   The rarest thing in the game: a dragon of pure energy that lives in the warp between galaxies. Only the galactic relay leads there, and only now and then
   is it awake (WPRARE). It has the long body, the antlers, the whiskers and the mane of the old dragons, and a hundred thin tentacles that trail
   behind it. It has no bones: the whole body is one line (C) that the shader coils round the head, and everything else grows out of that line. */
const DR={g:null,rare:.35};
const DRV=`uniform float uT,uBeat,uBass,uOp,uDy,uStg,uIn;uniform float uHit[9],uBands[32];uniform mat4 uM;uniform vec3 uHd;
 // the line of the body, s: 0 behind the head, 1 the tip of the tail. It comes in along the road and winds itself round the head
 vec3 C(float s){float t=uT*.75,a=s*7.2-t+.8,w=smoothstep(0.,.34,s),R=(7.4+7.*s)*w*(1.-.15*uOp);vec3 c=vec3(sin(a)*R*.95,cos(a)*R*.72+w*2.6+s*3.,-1.6-s*30.);
  c+=vec3(sin(s*19.-t*2.6),cos(s*16.-t*2.2),0.)*.55*w;c=mix(vec3(uHd.xy*(1.-w),0.)+c,vec3(sin(s*9.-t*3.)*3.5*s,3.+s*9.,-6.-s*75.),1.-uIn);c.xy*=1.+uDy*uDy*.8;return c;}
 float Rb(float s){return 1.55*(.62+.38*smoothstep(0.,.10,s))*pow(max(0.,1.-s),.55)*(1.+.10*sin(s*40.-uT*5.)*uBass+.10*uBeat*exp(-pow(fract(s*2.-uT*.9)-.5,2.)*30.))*(1.+.06*uStg);}
 void frame(float s,out vec3 T,out vec3 N,out vec3 B){T=normalize(C(s+.006)-C(s-.006));vec3 o=vec3(C(s).xy,0.)-vec3(0.,1.,0.);o=normalize(o+vec3(0.,.02,0.)+T*.001);B=normalize(cross(T,o));N=cross(B,T);}`;
function dragonGeo(){const k=VSkit();
 // kinds: 0 body, 1 mane, 2 tentacle, 3 whisker, 4 head, 5 lower jaw, 6 antler, 7 eye, 8 claw. q: what the shader builds the shape from
 const put=(nu,nv,f,kd)=>k.grid(nu,nv,f,kd);
 put(170,14,(t,a)=>[t,a*TAU,0,t,a],0);
 put(150,3,(t,v)=>[t*.96+.01,v,0,v,0],1);put(120,2,(t,v)=>[t*.9+.03,v,1,v,1],1);
 for(let i=0;i<74;i++){const s=.05+.90*(i/74),a=i*2.39996;put(22,3,(t,v)=>[t,v*TAU,i,s,a],2)}
 // the head, looking at +z, about 3 long
 const line=(P,t)=>{const x=clamp(t,0,.9999)*(P.length-1),i=floor(x),f=x-i,s=f*f*(3-2*f);return P[i].map((v,j)=>lerp(v,P[i+1][j],s))};
 const U=[[-1.7,.62,.62,.10],[-1.2,.86,.80,.18],[-.6,1.0,.86,.22],[0,.92,.72,.16],[.5,.66,.46,.02],[1.0,.54,.36,-.02],[1.5,.52,.34,.02],[1.85,.50,.34,.08],[2.05,.34,.24,.08],[2.12,.04,.04,.06]];
 put(44,26,(t,s)=>{const[z,w,h,y]=line(U,t),a=s*TAU,c=cos(a),S=sin(a),br=.26*exp2((z-.10)/.30)*max(0,c)**2*abs(S)*2.2,no=.20*exp2((z-1.75)/.18)*exp2((abs(S)-.6)/.25)*max(0,c);return[S*w*(1+br*.5),y+(c>0?c*h*(1+br)+no:c*h*.30),z,t,s]},4);
 const J=[[-1.0,.60,.30,-.30],[-.3,.62,.34,-.34],[.4,.46,.24,-.36],[1.0,.38,.20,-.34],[1.55,.34,.20,-.28],[1.8,.22,.12,-.24],[1.86,.02,.02,-.24]];
 put(26,18,(t,s)=>{const[z,w,h,y]=line(J,t),a=s*TAU,c=cos(a);return[sin(a)*w,y+(c<0?c*h:c*h*.25),z,t,s]},5);
 for(const e of[-1,1]){for(let i=0;i<7;i++){const z=.35+i*.235;k.tube(t=>[e*(.47-.03*i+.02*t),.02-.44*t*(i%3==1?1.45:.8)*(1-.04*i),z+.05*t],t=>.075*(1-t)+.004,5,5,4,1.2,i);if(i<6)k.tube(t=>[e*(.36-.03*i),-.28+.34*t*(i%3==0?1.35:.8),z+.10],t=>.06*(1-t)+.004,5,5,5,1.2,i)}
  k.ball(e*.62,.44,.42,.17,.11,.22,7,0,0,10);
  // antlers: one long beam and three points on it
  const beam=t=>[e*(.34+.95*t+.55*sin(t*2.6)),.72+2.5*t-.35*t*t,-.35-2.0*t+.9*t*t];k.tube(beam,t=>.15*(1-t*.72)*(1+.12*sin(t*40)),26,7,6,0,0);for(const[u,l,x,z]of[[.22,.9,.15,.7],[.48,.85,.75,.35],[.72,.6,-.45,.35]]){const b=beam(u);k.tube(t=>[b[0]+e*x*l*t,b[1]+l*t*(1.05-.2*t),b[2]+z*l*t],t=>.095*(1-t*.85),9,6,6,u,1)}
  // ears, cheek flames, beard
  for(let i=0;i<9;i++){const a=.35+i*.30;k.tube(t=>[e*(sin(a)*(.70+1.5*t+.25*t*t)),cos(a)*(.70+1.35*t)+.10,-1.0-1.9*t-.2*i%2],t=>.17*(1-t)**.8*(1+.8*sin(t*PI))+.004,12,5,4,2.2,i/9)}
  for(let i=0;i<3;i++)k.tube(t=>[e*(.12+.10*i),-.55-1.0*t-.2*i*t,1.2-.35*i-.5*t],t=>.07*(1-t)+.004,9,5,5,2.2,i/3);
  // whiskers: longer than the head, they float
  for(const[y,l]of[[.18,9],[.02,6.5]])put(44,4,(t,v)=>[t,v*TAU,l,e,y],3)}
 // four short legs, each with claws of lightning
 for(const s of[.16,.44])for(const e of[-1,1]){for(let i=0;i<4;i++)put(12,4,(t,v)=>[t,v*TAU,i,s,e],8)}
 return k.end()}
function buildDragon(){const g=DR.g??=dragonGeo(),u={uOp:{value:0},uDy:{value:0},uStg:{value:1},uIn:{value:0},uJw:{value:.2},uM:{value:new THREE.Matrix4()},uHd:{value:V3(0,0,0)},uN:CO.u.uN},obj=new THREE.Group();
 const m=mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:true,uniforms:{...common(),...u},vertexShader:DRV+`attribute vec4 aK;uniform float uJw;varying vec3 vP,vN;varying vec4 vK,vQ;
  void main(){float K=aK.x;vec3 q=position,p,n=normal,T,N,B;vK=aK;vQ=vec4(q,0.);
  if(K<.5){float s=q.x,a=q.y;frame(s,T,N,B);vec3 d=N*cos(a)+B*sin(a);p=C(s)+d*Rb(s);n=d;vQ.w=s;}
  else if(K<1.5){float s=q.x,v=q.y;frame(s,T,N,B);float fl=.55+.45*sin(s*70.-uT*7.+sin(s*23.)*2.),h=(q.z<.5?2.6:1.4)*(.35+.65*fl)*pow(sin(min(1.,s*1.05+.03)*3.1416),.5)*(1.+.35*uHit[2]+.12*uStg);vec3 d=q.z<.5?N:-N*.8+B*.5;p=C(s)+d*(Rb(s)*.8+v*h)+T*v*v*1.5+B*sin(s*30.-uT*6.+v*2.)*v*.35;n=B;vQ.w=s;}
  else if(K<2.5){float t=q.x,s0=aK.z,a=aK.w+uT*.10,id=q.z;frame(s0,T,N,B);vec3 d=N*cos(a)+B*sin(a);float L=(.20+.24*fract(id*.618))*(1.+.22*uStg),s=s0+t*L,o=Rb(s0)*.9+t*(2.6+4.6*fract(id*.37))*(1.+.8*uOp);vec3 w=(N*sin(t*7.-uT*3.+id)+B*cos(t*6.-uT*2.6+id*1.7))*t*1.3;p=mix(C(s0),C(min(s,1.15)),.9)+T*t*1.2+d*o+w;vec3 e=normalize(cross(T,d)+.01);float r=.11*(1.-t*.8)*(1.+.8*uHit[int(mod(id,6.))+2]);p+=(d*cos(q.y)+e*sin(q.y))*r;n=d*cos(q.y)+e*sin(q.y);vQ.w=s;}
  else if(K>2.5&&K<3.5){float t=q.x,L=q.z,e=aK.z;vec3 b=vec3(e*(.46+t*L*.42*(1.-.35*t)),aK.w+sin(t*2.2)*1.1-t*t*1.5+.55*t*sin(uT*1.7-t*5.+e),1.75+.55*sin(t*3.1)-t*L*.55);b+=vec3(.5*sin(uT*2.1-t*7.),.6*cos(uT*1.6-t*6.+e),0.)*t;float r=.075*(1.-t*.9);n=vec3(cos(q.y),sin(q.y),0.);p=(uM*vec4(b+n*r,1.)).xyz;n=mat3(uM)*n;vQ.w=t;}
  else if(K>7.5){float t=q.x,s=aK.z,e=aK.w,i=q.z;frame(s,T,N,B);float f=(i-1.5)*.34;vec3 sd=B*e,dn=-N;vec3 b=C(s)+sd*(Rb(s)*.8+t*1.5)+dn*(sin(t*2.4)*1.5)+T*(-t*.5+f*t*2.2)+dn*.25*sin(uT*2.+s*20.+e)*t;float r=.20*(1.-t)*(1.-.4*t)+.012;p=b+(N*cos(q.y)+T*sin(q.y))*r;n=N*cos(q.y)+T*sin(q.y);vQ.w=s;}
  else{if(K>4.5&&K<5.5){float a=uJw;vec3 h=vec3(0.,-.1,-.9);q-=h;q=vec3(q.x,q.y*cos(a)-q.z*sin(a),q.y*sin(a)+q.z*cos(a));q+=h;}
   if(aK.z>2.){float t=aK.y;q+=vec3(sin(uT*3.-t*4.+aK.w*20.),cos(uT*2.6-t*4.+aK.w*17.),0.)*.34*t*t;q.z-=t*t*(.5+.5*uHit[3]);}p=(uM*vec4(q,1.)).xyz;n=mat3(uM)*n;}
  p+=n*uDy*sin(p.x*3.+p.y*4.)*.8;vec4 e4=modelViewMatrix*vec4(p,1.);vP=e4.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e4;}`,
 fragmentShader:`varying vec3 vP,vN;varying vec4 vK,vQ;uniform float uOp,uDy,uStg;uniform sampler2D uN;uniform float uOct[9],uBands[32],uHit[9];${GLSL_LIT}
  vec3 pal(float s){return mix(mix(vec3(.30,1.,.90),vec3(.25,.45,1.),smoothstep(0.,.35,s)),mix(vec3(.75,.22,1.),vec3(1.,.35,.55),smoothstep(.65,1.,s)),smoothstep(.3,.7,s));}
  void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float K=vK.x,mu=max(dot(n,v),0.),rim=pow(1.-mu,1.7),s=vQ.w;if(K>3.5&&K<7.5)s=0.;vec3 A=mix(pal(s),hue2(uHue+s*.8-uT*.05),.18),W=mix(A,vec3(1.),.6),G=vec3(1.,.80,.42);A=mix(A,G,.10*uStg*(1.-s));vec3 c;float al;
  float pul=pow(max(0.,1.-abs(fract(s*1.5-uT*.55)-.5)*4.),2.);
  if(K<.5){vec2 g=vec2(vQ.y*2.546,s*120.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-vec2(.5,0.);float sc=smoothstep(.10,.0,abs(length(f*vec2(1.,.85))-.62)),b=texture2D(uN,vec2(vQ.y*.32,s*5.-uT*.12)).g,vein=pow(max(0.,1.-abs(b-.5)*9.),2.),bel=smoothstep(.3,-.8,cos(vQ.y));
   c=A*(.20+rim*1.25)+W*sc*(.34+.9*uBands[int(clamp(s,0.,.97)*31.)]+.5*pul)+vec3(1.)*vein*(.20+.35*uBeat)+G*bel*step(.45,fract(s*60.))*.45+W*pul*(.25+.6*uBeat);al=.82+rim*.15;al*=smoothstep(1.,.93,s);}
  else if(K<1.5){float v1=vQ.y,f=pow(.5+.5*sin(s*160.+v1*5.-uT*5.),2.);c=mix(W,A,v1)*(1.15-v1*.8)*(.35+.8*f+.7*uBeat*f);al=(.62-.5*v1)*(.4+.6*f);}
  else if(K<2.5){float t=vQ.x;c=mix(W,A,.35+.65*t)*(1.1-.8*t)*(.55+.6*pow(.5+.5*sin(t*18.-uT*7.+vQ.z),4.))+W*smoothstep(.93,1.,t)*(.8+uBeat);al=.75-.45*t;}
  else if(K<3.5){float t=s;c=mix(G,A,t)*(1.2-.6*t)*(.7+.6*pow(.5+.5*sin(t*24.-uT*9.),6.));al=.85-.4*t;}
  else if(K>7.5){c=mix(A,vec3(1.),.35+.6*vQ.x)*(.45+rim*.9+.5*uBeat*vQ.x);al=.9;}
  else if(K>6.5){c=mix(vec3(1.,.16,.05),vec3(1.,.85,.55),pow(mu,5.))*(1.2+.6*uBeat);al=1.;}
  else if(K>5.5){c=mix(G,vec3(1.),rim*.4)*(.38+.6*rim+.5*uHit[int(vK.y*5.)+1]);al=.95;}
  else{float tooth=step(1.,vK.z)*step(vK.z,1.5),fl=step(2.,vK.z);if(tooth>.5){c=vec3(.95,1.,1.)*(.55+.7*mu+.3*uBeat);al=1.;}else if(fl>.5){float t=vK.y;c=mix(W,mix(A,vec3(.35,.45,1.),t),.3+.7*t)*(.30+.8*rim+.9*uOct[int(vK.w*6.)+1]*(1.-t)+.5*pow(.5+.5*sin(t*14.-uT*8.+vK.w*9.),4.));al=.72-.62*t;}
   else{vec4 b=texture2D(uN,vec2(vK.w*2.,vK.y*1.7));float w=vK.w*26.,sc=smoothstep(.12,.0,abs(length(fract(vec2(w+.5*mod(floor(vK.y*17.),2.),vK.y*17.))-vec2(.5,0.))-.6));vec3 L=normalize(vec3(-.4,.7,.6));float d=max(dot(n,L),0.);
    float so=smoothstep(1.4,2.1,vQ.z);c=A*(.05+rim*1.25+.26*d)*(1.-.35*so)+vec3(.10,.06,.35)*(1.-rim)*.5+W*sc*(.16+.30*d+.30*uBeat)*(1.-.8*so)+G*smoothstep(.25,.0,length(vec2(abs(vQ.x)-.20,vQ.z-2.0)))*.0+vec3(1.)*pow(max(dot(reflect(-L,n),v),0.),18.)*.7+vec3(1.)*pow(max(0.,1.-abs(b.g-.5)*9.),2.)*.28;if(!gl_FrontFacing)c+=vec3(1.,.9,.7)*uOp*.35;al=.96;}}
  if(uDy>0.){vec4 b=texture2D(uN,vec2(s*3.+vQ.y*.3,vQ.x*.5+vK.z));if(b.g*.6+b.b*.5<uDy*1.15)discard;}
  c+=vec3(1.)*uHurt*.45;gl_FragColor=vec4(min(c,vec3(1.4)),clamp(al,0.,1.));}`}),o=new THREE.Mesh(g,m);o.frustumCulled=false;obj.add(o);
 // the light in its mouth, and the pearl it plays with
 const pm=mat({...MGglow,uniforms:{...common(),uK:{value:0},uC:{value:V3(1,.85,.55)}},vertexShader:`varying vec2 q;void main(){q=position.xy;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xy+=q*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec2 q;uniform float uK,uT,uBeat;uniform vec3 uC;void main(){float r=length(q),a=atan(q.y,q.x);vec3 c=(mix(uC,vec3(1.),smoothstep(.35,.1,r))*smoothstep(.30,.22,r)+uC*exp(-r*5.)*(.8+.5*uBeat)+uC*pow(max(0.,sin(a*5.+uT)),8.)*exp(-r*4.)*.5)*smoothstep(1.,.6,r)*uK;${MGout}}`}),glow=()=>{const x=new THREE.Mesh(new THREE.PlaneGeometry(2,2),pm.clone());Object.assign(x.material.uniforms,{uT:U3.uT,uBeat:U3.uBeat});x.frustumCulled=false;x.renderOrder=2;obj.add(x);return x},pearl=glow(),mouth=glow();
 // the sky behind it goes dark, so that its light can be seen
 const dk=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:{uK:{value:0}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;uniform float uK;void main(){float r=length(q);gl_FragColor=vec4(0.,0.,.012*uK,.90*uK*smoothstep(1.,.35,r));}`}));dk.frustumCulled=false;dk.renderOrder=-1.7;dk.position.set(0,2,-34);dk.scale.set(46,34,1);obj.add(dk);
 let op=0,jw=.2,lt=T,was=0;const hd=V3(0,0,0),E=new THREE.Euler(),Q=new THREE.Quaternion(),S1=V3(1,1,1);
 return{obj,update(t,b,h,hurt,B){B??={t:9,stage:1,st:[],u:0};const dt=clamp(T-lt,0,.1),ez=k=>1-Math.exp(-dt*k),dy=clamp(B.dying||0),st=B.st||[];lt=T;const hot=st.some(s=>s.maw&&s.p>.4&&s.p<2.3),warn=st.some(s=>s.p>.5&&s.p<1.2);
  op=lerp(op,hot?1:0,ez(hot?6:2.5));jw=lerp(jw,hot?.62:warn?.36:.12+.12*b+(B.shift>0?.45:0),ez(9));const inn=mgS((B.t-.3)/3.4);u.uIn.value=inn;dk.material.uniforms.uK.value=inn*(1-dy);u.uOp.value=op;u.uDy.value=dy;u.uStg.value=lerp(u.uStg.value,B.stage||1,ez(1.5));u.uJw.value=jw;m.uniforms.uHurt.value=hurt;m.uniforms.uHue.value=h/360;
  const s=(!FLAT?1.45:1.75)*(1+.05*((B.stage||1)-1))*(B.shift>0?1+.04*sin(B.shift*46):1);obj.scale.multiplyScalar(s);
  hd.set(1.5*sin(t*.62)+(G.u||0)*1.2,-2.6+.9*sin(t*.93)-op*.7,7.2+1.1*sin(t*.5)+op*2.2-(1-inn)*30);u.uHd.value.copy(hd);E.set(-.02+.14*sin(t*.93+.6)-op*.08,.30*sin(t*.62+.7)-(G.u||0)*-.25,.16*sin(t*.5)+(B.shift>0?.2*sin(B.shift*30):0));u.uM.value.compose(hd,Q.setFromEuler(E),S1.setScalar(2.9*(1-dy*.3)));
  mouth.position.set(0,-.25,1.1).applyMatrix4(u.uM.value);mouth.scale.setScalar(1.2+2.6*op);mouth.material.uniforms.uK.value=(.12+.9*op)*(1-dy);
  const pt=t*.9;pearl.position.set(hd.x+4.4*sin(pt),hd.y+2.6*cos(pt*1.3)+.5,hd.z+2+1.6*cos(pt));pearl.scale.setScalar(1.7+.5*b);pearl.material.uniforms.uK.value=inn*(1-dy)}}}
const drB=(B,o)=>strike(B,{kind:'beam',tall:1.8,w:.13,warn:2.5,hold:.35,hue:.5,...o});
titan({type:'serpent',warp:1,rare:1,name:'The Star Serpent',line:'Older than any galaxy. It was only passing through',h:12,vz:1.1,steady:.7,hw:.5,hp:2.1,stages:4,unfold:{at:3,bar:'w'},breed:15,grow:.2,brood:B=>wpBrood(B),build:buildDragon,move:(B,ph)=>sin(ph*PI/20)*.34,
 step(B){if(B.stage>1&&B.said!=B.stage&&!(B.shift>0)){B.said=B.stage;say(B.name,['','','You have its attention','It stops playing','Now it burns'][B.stage])}},
 atk:[
 {n:'DRAGON BREATH',run(B,k){const d=G.u>0?1:-1;strike(B,{maw:1,kind:'beam',tall:3.4,hue:.48,u:d*.9,u1:-d*.15,w:.20,warn:3.2,hold:2.5});if(B.stage>2)drB(B,{u:-d*.82,delay:4.4,hue:.8});return 8.5}},
 {n:'THE PEARL',run(B,k){const n=4+(k>.5)+(B.stage>2);for(let i=0;i<n;i++)drB(B,{u:i%2?lead(.35):clamp(lane()+flip()*.35,-.92,.92),hue:.12,delay:i*1.3});return 4+n*1.3}},
 {n:'WHISKERS',run(B,k){const N=B.stage>2?3:2;for(let i=0;i<N;i++)for(const s of[-1,1])drB(B,{u:s*[.8,.35,.62][i],u1:s*[.55,.6,.28][i],w:.11,hue:.55+.1*i,delay:i*2.6,warn:2.7,hold:1.1});return 5+N*2.6}},
 {n:'THE COIL TURNS',run(B,k){let g=clamp(G.u+flip()*.4,-.65,.65);const n=k>.5?3:2;for(let i=0;i<n;i++){strikeWall(B,g,.25,{kind:'wave',hue:.45+.16*i,tall:2.8,delay:i*2.7,warn:2.6});g=clamp(g+(g>0?-1:1)*rnd(.4,.65),-.7,.7)}return 5+n*2.7}},
 {n:'A HUNDRED THREADS',from:2,run(B,k){const d=flip(),n=6;for(let i=0;i<n;i++)drB(B,{u:d*(-.9+.36*i),w:.10,hue:.4+.09*i,delay:i*.95,warn:2.5});return 4+n}},
 {n:'TWO TIDES',from:3,run(B,k){const d=flip();strike(B,{kind:'wave',u:d*.95,u1:d*.2,w:.19,hue:.75,tall:2.8,warn:3,hold:2});strike(B,{kind:'wave',u:-d*.95,u1:-d*.2,w:.19,hue:.5,tall:2.8,delay:4.2,warn:2.8,hold:2});sendWisps(d*.4);return 10.5}},
 {n:'SUNRISE',from:4,run(B,k){const d=G.u>0?1:-1;strike(B,{maw:1,kind:'beam',tall:3.8,hue:.12,u:d*.92,u1:-d*.30,w:.21,warn:3.2,hold:3});for(let i=0;i<4;i++)drB(B,{u:i%2?lead(.3):lane(),hue:.10,delay:5.6+i*1.15});return 13}},
 ]});
