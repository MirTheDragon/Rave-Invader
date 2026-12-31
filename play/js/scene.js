/* ---------- 3D SCENE ----------
   World units: the arch is a road, the top of a long cylinder of radius RR that runs away from the player.
   The camera is set up so that place(u,z) in core.js and this scene agree to the pixel, which lets the
   2D overlay (beams, sparks, words) sit on top of 3D things. */
const RR=6,CD=12,DEPTH=CD*4.2;
const glc=$('gl3');let R3=null,S3,cam,U3,res3=1.5,pxu=1;
const scroll3={road:0,gate:0};
const BEND=`vec3 surf(float a,float h){float p=a*.375;return vec3(sin(p)*(16.-h),16.-cos(p)*(16.-h),p);}uniform vec4 uPh,uAmp;vec3 bendF(float d){d=max(0.,d);float w=d*d/(d*d+900.);return vec3(w*uAmp.x*(sin(uPh.x+d*.042)-sin(uPh.x)*.5),w*(uAmp.y*(sin(uPh.y+d*.055)-sin(uPh.y)*.5)),w*uAmp.z*sin(uPh.z+d*.03));}
vec2 roadP(vec2 s,float d){d=max(0.,d);float r=d*d/(d*d+900.)*uAmp.w*(sin(uPh.w+d*.04)-sin(uPh.w)*.5),C=cos(r),S=sin(r);s.y-=3.5;return vec2(s.x*C-s.y*S,s.x*S+s.y*C+3.5)+bendF(d).xy;}`;
/* WINDOWS. Rows upon rows of tiny lights, so small that the hull behind them looks huge and far away. Every window listens to one octave of the music
   and every deck to another beat, so the lights of a ship play the tune. Smaller than a pixel they melt into a glow that still pulses. p: place on the hull. */
const GLWIN=`uniform float uOct[9],uHit[9];float wh(vec2 p){return fract(sin(dot(p,vec2(269.5,183.3)))*43758.5453);}
vec3 windows(vec2 p,float sd,vec3 la,float bt){vec3 s=vec3(0.);for(int j=0;j<2;j++){float fj=float(j);vec2 g=p*(j==0?vec2(4.6,7.4):vec2(11.,17.)),i=floor(g),f=abs(fract(g)-.5);float px=max(fwidth(g.x),fwidth(g.y)),dk=wh(vec2(i.y,floor(i.x/11.)+sd+fj*7.)),h=wh(i+sd*31.+fj*5.),h2=fract(h*57.3);int o=int(clamp(h2*9.,0.,8.));
 float lv=.16+.85*uOct[o]*uOct[o]+.9*uHit[o]+.45*bt*step(.5,dk),on=step(.40,dk)*step(j==0?.60:.68,h),sh=smoothstep(.40,.24,f.x)*smoothstep(.32,.16,f.y),av=.30*(.16+.85*uOct[3]*uOct[3]+.6*uHit[2]+.45*bt)*step(.40,dk);
 vec3 c=mix(vec3(1.,.72,.38),mix(la,vec3(.75,.9,1.),.4),step(.55,fract(h*91.)));s+=c*mix(on*sh*lv,av*.34,smoothstep(.45,1.2,px))*(j==0?1.:.8);}return s;}`;
const GLSL_LIT=SHOTL+GOO+`
uniform float uSing,uT,uBeat,uHue,uHurt,uBass;
vec3 hue2(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}
// a rainbow that leans on its warm end: red, orange, gold, only a thread of green and blue, then violet and magenta
vec3 warm(float k){k=clamp(k,0.,1.);float h=.14*smoothstep(0.,.50,k)+.30*smoothstep(.50,.60,k)+.30*smoothstep(.60,.70,k)+.23*smoothstep(.70,1.,k);return hue2(h)*(1.-.5*smoothstep(.48,.56,k)*(1.-smoothstep(.68,.78,k)));}
vec3 gP=vec3(0.,0.,-999.);vec3 rgbLit(vec3 n,vec3 v,float h,vec3 base){float a=uT*.7;vec3 c=base*(.35+.65*max(0.,n.y));
 for(int i=0;i<3;i++){float f=float(i)*2.0944+a;vec3 l=normalize(vec3(cos(f)*1.3,sin(f)*.9+.35,.55));vec3 k=hue2(h+float(i)/3.);
  c+=k*(pow(max(dot(n,l),0.),2.)*.55+pow(max(dot(reflect(-l,n),v),0.),24.)*1.1);}
 float r=pow(1.-max(dot(n,v),0.),2.5);return c+shotL(gP,n)*.5+hue2(h+n.x*.3+n.y*.2)*r*(.8+uBeat*.8);}`;
const VS_LIT=`varying vec3 vP;varying vec3 vO;void main(){vO=position;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`;
const FACE=`gP=vP;vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));vec3 v=normalize(-vP);`;
const mats=[];
function mat(o){const m=new THREE.ShaderMaterial(o);
 // light adds to the picture without making this canvas opaque, so the world on the canvas behind stays visible
 if(o.blending==THREE.AdditiveBlending&&!o.premultipliedAlpha)Object.assign(m,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
 mats.push(m);return m}
const common=()=>({uSing:U3.uSing,uT:U3.uT,uBeat:U3.uBeat,uBass:U3.uBass,uBands:U3.uBands,uPh:U3.uPh,uAmp:U3.uAmp,uSP:LIT.sp,uSC:LIT.sc,uGo:U3.uGo,...HU,uHue:{value:0},uHurt:{value:0}});
function litMat(body,extra={},opt={}){return mat({uniforms:{...common(),...extra},vertexShader:VS_LIT,fragmentShader:`varying vec3 vP;varying vec3 vO;${GLSL_LIT}
${Object.entries(extra).map(([k,u])=>`uniform ${typeof u.value=='number'?'float':'vec3'} ${k};`).join('')}
void main(){${FACE}vec3 c;${body}c+=uHurt*.7;gl_FragColor=vec4(c,1.);}`,...opt})}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

function init3(){
 try{R3=new THREE.WebGLRenderer({canvas:glc,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){R3=null;$('msg').textContent='This browser can’t draw 3D. Try Chrome with hardware acceleration on.';return}
 R3.setClearColor(0,0);makeFluid();R3.outputColorSpace=THREE.LinearSRGBColorSpace;S3=new THREE.Scene();cam=new THREE.PerspectiveCamera(60,1,.3,220);
 U3={uSing:{value:0},uT:{value:0},uBeat:{value:0},uBass:{value:0},uMid:{value:0},uHigh:{value:0},uBands:{value:M.bands},uRoad:{value:0},uGate:{value:0},uDrop:{value:0},uBn:{value:0},uBp:{value:0},uRun:{value:0},uPh:{value:new THREE.Vector4()},uAmp:{value:new THREE.Vector4(9,5,.35,0)},uI:{value:1},uPx:{value:4},uPxS:{value:4},uGo:{value:Array.from({length:5},()=>new THREE.Vector4(0,-999,0,0))}};
 makeHist();makeRoad();makeTowers();makeGaps();makeCells();makeBars();makeShards();makeGates();makeStars();makeSun();makeShip();makeWeapons();makeBooms();makeClouds();makeStageFx();makeGore();makePlaces();makeSling();makeWing();makeAlly();makeArcs();makeStrikes();inFront(ship);WG.o.forEach(inFront);inFront(AL.o);resize3()}
function resize3(){if(!R3)return;
 R3.setPixelRatio(min(devicePixelRatio||1,res3));R3.setSize(W,H,false);
 pxu=Ra/RR;U3.uPx.value=min(devicePixelRatio||1,res3)*pxu*.13;U3.uPxS.value=U3.uPx.value*lerp(1,.6,VW.spd);aim3()}
// The road changes its temper every 16 beats, and a drop always throws it into a corkscrew. Side swing, hills, sway, roll.
const CALM=[7,3,.2,.3],ORBIT=[17,3,.12,0];/* round the ring: one long curve that never ends */const WILD=[[11,5,.35,.8],[21,4,.2,1.1],[8,10,.3,.7],[7,4,.15,3.7],[17,7,.4,-1.9],[8,5,.15,-3.7]],TURN={n:-1,i:0};
function stretch(){const n=floor(M.pos/16);if(n!=TURN.n){const was=TURN.i;if(TURN.n>=0)do TURN.i=floor(random()*WILD.length);while(TURN.i==was);TURN.n=n}if(VIBE.w>.5&&abs(WILD[TURN.i][3])<3)TURN.i=random()<.5?3:5;if(G.sling)return slPath();if(G.boss?.def?.drive)return ORBIT;if(G.boss?.def)return CALM;const P=PLACES[PLC.now].path;return WILD[VIBE.w>.5?TURN.i:P[TURN.i%P.length]]}
function aim3(){cam.fov=2*Math.atan(H/2/(VW.p*VW.d))*180/PI;cam.aspect=W/H;cam.position.set(VW.cx,VW.hc,VW.d);{const h=VW.ay-VW.vy;cam.rotation.z=VW.tilt;cam.setViewOffset(W,H,-h*sin(VW.tilt)-VW.ox,H/2-VW.vy-h*(1-cos(VW.tilt)),W,H)}cam.updateMatrixWorld()}
const at3=(o,u,h,z)=>{const q=road(u*SPAN,h,DEPTH*z);o.position.set(q[0],q[1],-DEPTH*z)};

/* The road: black glass with rainbow light in it. Its skin ripples with the spectrum. */
function makeRoad(){
 const NA=72,NZ=100,pos=[],idx=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NA;i++)pos.push((i/NA*2-1)*1.36*WK,j/NZ,0);
 for(let j=0;j<NZ;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+NA+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 const m=mat({transparent:true,side:THREE.DoubleSide,uniforms:{...common(),uRoad:U3.uRoad,uDrop:U3.uDrop,uRun:U3.uRun,uHigh:U3.uHigh,uFl:FL.tex,...HIST.u},
 vertexShader:`uniform float uBands[32];uniform float uRoad,uT,uBass;varying vec2 q;varying float h;varying vec3 vE;${BEND}${HGLSL}
 void main(){float a=position.x,z=9.-pow(position.y,1.7)*125.;float w=abs(a)*${(1/WK).toFixed(4)};
  float b=uBands[int(clamp(-z*.33,0.,31.))];
  h=-smoothstep(1.04,1.36,w)*(1.1+b)+spec(9.-z,fold(a))*mix(.10,.34,smoothstep(.6,1.1,w))*smoothstep(4.,-14.,z)*(1.-smoothstep(1.,1.2,w));
  q=vec2(a,z);vec3 B=bendF(-z);vec3 S=surf(a+B.z,h);vE=(modelViewMatrix*vec4(roadP(S.xy,-z),z,1.)).xyz;gl_Position=projectionMatrix*vec4(vE,1.);}`,
 fragmentShader:`varying vec2 q;varying float h;varying vec3 vE;uniform sampler2D uFl;uniform float uRoad,uDrop,uRun,uHigh;${GLSL_LIT}${HGLSL}
 float line(float x,float w){float f=abs(fract(x-.5)-.5),d=fwidth(x);return 1.-smoothstep(w,w+d*1.6,f);}
 void main(){float z=q.y-uRoad;float lane=q.x*5.5;
  vec3 ac=hue2(uT*.02),k=mix(vec3(.4,.5,.78),ac,.12);
  float g=max(line(lane,.035),line(z*.25,.02));
  float stripe=.5+.5*sin(q.x*17.+sin(z*.22+uT)*1.2);
  vec3 c=k*(.03+.05*stripe+.05*uBass)+k*g*(.26+.25*uBeat);
  float pulse=exp(-pow((-q.y-uRun*100.+6.)*.16,2.));c+=k*pulse*.5*(1.-uRun);
  float gl=line(z*.25+.5,.16)*step(.5,fract(sin(floor(lane+.5)*91.7+floor(z*.25)*37.3)*4373.5));c+=k*gl*(uHigh*.3+uDrop*.35)*.7;
  // the spectrogram
  {float v=spec(9.-q.y,fold(q.x)),e=1.-smoothstep(1.16,1.22,abs(q.x)*${(1/WK).toFixed(4)});vec3 s=mix(vec3(.05,.03,.20),vec3(.42,.08,.52),smoothstep(.04,.3,v));s=mix(s,vec3(.96,.30,.20),smoothstep(.34,.62,v));s=mix(s,vec3(1.,.74,.26),smoothstep(.58,.82,v));s=mix(s,vec3(1.,.97,.82),smoothstep(.82,1.,v));
   c=c*(1.-.45*e)+s*smoothstep(.01,.14,v)*(.10+.13*v)*e*smoothstep(13.,2.,q.y);}
  vec3 nr=vec3(-sin(q.x*.375),cos(q.x*.375),0.);
  // The fluid: a wet, lit skin. Thin edges burn blue, the body green, the deep middle yellow.
  vec2 fu=vec2(q.x/2.8+.5,(9.-q.y)/90.);if(fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){float d=texture2D(uFl,fu).r;if(d>.004){
   vec2 e=vec2(texture2D(uFl,fu+vec2(.0075,0.)).r-d,texture2D(uFl,fu+vec2(0.,.0032)).r-d);vec3 fn=normalize(vec3(-e.x*5.,1.,e.y*5.));
   float fw=fwidth(d)*.8+.004,m=smoothstep(.115-fw,.115+fw,d),rim=smoothstep(.10-fw,.10+fw,d)*(1.-smoothstep(.13,.24,d));vec3 b=goo(d*.95+.12*sin(q.x*8.+z*.7+uT));
   float sp=pow(max(dot(fn,normalize(vec3(-.35,.8,.45))),0.),26.)+.6*pow(max(dot(fn,normalize(vec3(.6,.6,-.3))),0.),18.);
   vec3 w=b*(.50+.32*fn.y+.22*uBeat)+vec3(.9,1.,.95)*sp*.5+goo(.12+d)*rim*.7;
   c=mix(c,w,m*(.42+.3*min(1.,d*1.6)))+b*min(d,.5)*(.16+.20*uBeat)*m;c+=shotL(vE,normalize(nr+vec3(fn.x,0.,fn.z)*.7))*m*.45;}}
  c+=shotL(vE,nr)*(.16+g*.55);c*=1.-.72*smoothstep(1.5,8.,q.y);
  float a=smoothstep(-112.,-34.,q.y)*(1.-smoothstep(.98,1.36,abs(q.x)*${(1/WK).toFixed(4)}));gl_FragColor=vec4(c,a*.76);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-2;S3.add(o);makeEdges()}
/* The edges of the road: a ribbon of rainbow light on each side, outside the bars. The colours lie side by side, sway, and flow along with the road.
   Both ribbons are the live waveform of the music: they swing sideways and rise along it like the line of an oscilloscope, small at the ship and
   wider further out. The bass makes the ribbon wider, every beat makes it swell and sends a bright stretch down it.
   The ribbon itself is only a soft glow. On it lie the pixels: blocks like those of the music bars, six strips of them. Every strip flows at a
   speed of its own, so they slip past each other, each block sits on its own step of the wave, and each one fades in and out by itself and with
   the note of its strip. Further out they let go of the ribbon and float up. */
const EPX={L:2.1,N:50,S:6},PXU={value:0};// PXU: 0 in the picture itself, above that in the sharp pass over the blur
const WAVE={n:128,data:new Uint8Array(128).fill(128),y:new Float32Array(128),buf:new Float32Array(8192),pk:.05,tex:null,amp:{value:0}};
function runWave(dt){const W=WAVE,n=W.n,live=(M.mic||TUNE.live())&&M.an&&!M.silent,k=1-Math.exp(-dt*26);let top=0;
 if(live){const b=W.buf;const an=(M.mic?M.an8:TUNE.an8)||M.an,L=min(8192,an.fftSize),st=L>4000?34:8,lo=L-n*st-st-60;an.getFloatTimeDomainData(b);/* starts where the wave crosses zero on its way up, so that the line stands and dances instead of flickering */let s=0,q=0;for(let i=60;i<lo;i+=3){let a=0,z=0;for(let j=0;j<60;j+=6){a+=b[i-j];z+=b[i+j]}if(a<0&&z>0&&z-a>q){q=z-a;s=i}}
  let dc=0;for(let i=0;i<n;i++)dc+=b[s+i*st]/n;for(let i=0;i<n;i++){let v=0;for(let j=0;j<st+8;j+=2)v+=b[min(L-1,s+i*st+j)];v=v/(st/2+4)-dc;top=max(top,abs(v));W.y[i]=lerp(W.y[i],v/W.pk,k)}W.pk=max(.004,top>W.pk?lerp(W.pk,top,.5):W.pk*Math.exp(-dt*.5))}
 else{const p=((M.pos%1)+1)%1,e=Math.exp(-p*3.2);for(let i=0;i<n;i++){const x=i/n;W.y[i]=lerp(W.y[i],(.45+.85*e)*(.75*sin(x*(24+10*e)-M.pos*PI)+.5*sin(x*61+M.pos*PI*2)*M.mid+.25*sin(x*113-M.pos*9)*M.high),k)}}
 for(let i=0;i<n;i++)W.data[i]=clamp(128+W.y[i]*118,0,255);W.tex.needsUpdate=true;W.amp.value=lerp(W.amp.value,.45+.75*M.bass+.5*M.pulse,1-Math.exp(-dt*16))}
function makeEdges(){const wt=WAVE.tex=new THREE.DataTexture(WAVE.data,WAVE.n,1,THREE.RedFormat);wt.magFilter=wt.minFilter=THREE.LinearFilter;wt.unpackAlignment=1;const g=new THREE.PlaneGeometry(1,1,6,200),o=add3(instanced(g,2,i=>[i?1:-1],1),mat({...MGglow,uniforms:{...common(),uRoad:U3.uRoad,uBp:U3.uBp,uW:{value:wt},uWa:WAVE.amp,...HIST.u},
 vertexShader:`attribute float aI;uniform float uRoad,uBass,uBeat,uWa;uniform sampler2D uW;varying vec3 q;varying float vW;${BEND}void main(){float x=position.x+.5,z=6.-pow(position.y+.5,1.6)*112.,wd=.20+.05*uBass+.05*uBeat,d=max(0.,-z),wv=(texture2D(uW,vec2(clamp(d/64.,.004,.996),.5)).r*2.-1.)*uWa*(.35+.65*smoothstep(2.,22.,d))*smoothstep(-3.,2.,d);vW=wv;float a=aI*(1.262+x*wd+wv*.10)*${WK.toFixed(4)};vec3 B=bendF(-z),S=surf(a+B.z,.10+.55*x*x+max(0.,.9*uWa*smoothstep(0.,12.,d)+wv*1.7));q=vec3(x,z,aI);gl_Position=projectionMatrix*modelViewMatrix*vec4(roadP(S.xy,-z),z,1.);}`,
 fragmentShader:`varying vec3 q;varying float vW;uniform float uRoad,uBp,uHit[9],uOct[9],uChg;${GLSL_LIT}${HGLSL}void main(){float x=q.x,z=q.y-uRoad,d=9.-q.y,id=floor(x*9.),n=spec(d*.8,.06+id*.10),w=fract(uBp*.5-d*.012),run=exp(-w*5.);
  float k=clamp(x*1.12+.07*sin(z*.16+uT)+.04*sin(z*.41),0.,1.);float oc=uOct[int(clamp(id,0.,8.))],hh=uHit[int(clamp(id,0.,8.))];vec3 r=pow(warm(k),vec3(.8)),c=r*(.16+.10*uBeat+.70*n+.45*run+.30*oc+.75*hh*(.5+.5*sin(q.y*.35+id*1.7))+.35*uChg);
  float lf=abs(fract(x*9.)-.5)*2.,ln=mix(.30+.95*exp(-lf*lf*3.5),.8,clamp(fwidth(x)*9.,0.,1.)),ds=.8+.2*smoothstep(.2,.6,.5+.5*sin(z*1.3+id*2.));c*=ln*ds;c+=vec3(1.)*exp(-pow((x-.07)*22.,2.))*(.25+.5*run+.8*abs(vW));c*=.80+.55*uBeat+.35*abs(vW);
  c*=.40*(.45+.55*sin(z*.11+uT*.7)*sin(z*.047-uT*.4)+.25*run);c*=smoothstep(0.,.05,x)*pow(1.-smoothstep(.55,1.,x),1.4)*smoothstep(-106.,-50.,q.y)*smoothstep(8.,1.,q.y);gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`}));o.renderOrder=-1.7;U3.edge=o;
 const {L,N,S}=EPX,px=new THREE.Mesh(instanced(new THREE.PlaneGeometry(1,1),N*S*2,i=>{const k=i%(S*2);return[k%2?1:-1,k>>1,N-1-floor(i/(S*2))]},3),mat({...MGglow,uniforms:{...o.material.uniforms,uPx:PXU},
 vertexShader:`attribute vec3 aI;uniform float uPx,uRoad,uBass,uBeat,uWa,uT,uBp;uniform float uOct[9],uHit[9];uniform sampler2D uW;varying vec2 q;varying vec4 k;${BEND}${HGLSL}float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){q=position.xy;float s=aI.y,x=(s+.5)/${S}.,F=(uRoad+uT*(1.+5.*fract(s*.382+.1)))/${L.toFixed(2)},id=aI.z+floor(F),d=(aI.z+1.-fract(F))*${L.toFixed(2)}-6.;
  float h=h1(vec2(mod(id,997.),s+aI.x*3.)),h2=fract(h*37.7),wd=.40+.06*uBass+.06*uBeat;int o=int(min(s,8.));
  float n=spec(max(0.,d)*.8,.06+s*.15),run=exp(-5.*fract(uBp*.5-max(0.,d)*.012));
  float wv=(texture2D(uW,vec2(clamp(d/64.,.004,.996),.5)).r*2.-1.)*uWa*(.35+.65*smoothstep(2.,22.,d))*smoothstep(-3.,2.,d);
  // see-through by its own slow breath, by clumps that drift down the strip, and by the note it listens to
  float br=.5+.5*sin(uT*(.7+2.4*h2)+h*40.),cl=.5+.5*sin(id*.31+s*.9-uT*1.7)*sin(id*.083-uT*.6+s*.35),al=mix(.10,1.,br*br)*mix(.25,1.,cl)*(.40+.55*n+.45*uOct[o]+.6*uHit[o])+.55*run*h;
  float go=step(.62,h2)*x*x,lift=go*(.25+1.5*h*(.4+uOct[o]))*(.6+.5*br);al*=1.-.55*x*x;
  float a=aI.x*(1.262+(x+go*.10)*wd+wv*.10+position.x*aI.x*wd/${S}.*(.80+.22*uHit[o]))*${WK.toFixed(4)},z=d+position.y*${L.toFixed(2)}*mix(.62,.86,h);
  vec3 B=bendF(z),S=surf(a+B.z,.12+.55*x*x+max(0.,.9*uWa*smoothstep(0.,12.,d)+wv*1.7)+lift);
  k=vec4(clamp(x*1.05+.10*sin(id*.13+uT*.5)+.10*(h-.5),0.,1.),al*smoothstep(-6.,-1.,d)*smoothstep(${(L*N-6).toFixed(1)},${(L*N*.55).toFixed(1)},d),run,h);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(roadP(S.xy,z),-z,1.);if(uPx>0.)k.y*=uPx*smoothstep(3.,11.,d);if(k.y<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec2 q;varying vec4 k;${GLSL_LIT}void main(){vec2 e=.5-abs(q),w=max(fwidth(q),1e-4);float rim=1.-smoothstep(1.,2.4,min(e.x/w.x,e.y/w.y));vec3 c=pow(warm(k.x),vec3(.8))*(.62+.38*uBeat+.5*rim)+vec3(1.)*(rim*.20+.35*k.z*step(.8,k.w));c*=min(1.5,k.y*1.5);gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`}));px.frustumCulled=false;px.renderOrder=-1.65;U3.px=px;o.add(px)}
const instanced=(geo,n,fill,size)=>{const g=new THREE.InstancedBufferGeometry();g.index=geo.index;g.setAttribute('position',geo.attributes.position);if(geo.attributes.normal)g.setAttribute('normal',geo.attributes.normal);if(geo.attributes.uv)g.setAttribute('uv',geo.attributes.uv);
 const a=new Float32Array(n*size);for(let i=0;i<n;i++)fill(i).forEach((v,k)=>a[i*size+k]=v);g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,size));g.instanceCount=n;return g};
const add3=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;S3.add(o);return o};

/* Broken crystals drifting overhead. */
function makeShards(){
 const g=instanced(new THREE.OctahedronGeometry(1,0),54,i=>[rnd(-1.45,1.45),random(),rnd(11,25),random()],4);
 PLC.shards=add3(g,mat({uniforms:{...common(),uRoad:U3.uRoad},vertexShader:`attribute vec4 aI;uniform float uNote[12],uHit[9];uniform float uRoad,uT;varying vec3 vP;varying float vF;${BEND}
 mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 void main(){float L=130.,z=mod(aI.y*L+uRoad*(.6+aI.w*.5),L)-L+8.;float b=.7*uNote[int(aI.w*11.99)]+.5*uHit[int(aI.w*47.)%6+2];float s=smoothstep(-122.,-90.,z)*(.35+aI.w*.75+b*1.3);
  vec3 p=position*vec3(.55,1.7,.55)*s;p.xy*=r2(uT*(.5+aI.w)+aI.x*9.);p.yz*=r2(uT*(.9-aI.w)+aI.y*20.);
  float a=aI.x+sin(uT*.3+aI.w*6.)*.15;p+=vec3(sin(a)*aI.z,cos(a)*aI.z-1.,z)+vec3(bendF(-z).xy,0.);vF=aI.w;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying vec3 vP;varying float vF;${GLSL_LIT}void main(){${FACE}vec3 c=rgbLit(n,v,vF+uT*.05,vec3(.03));gl_FragColor=vec4(mix(vec3(dot(c,vec3(.33))),c,.15)*.55,1.);}`}))}

/* Gates that turn and fly past, one shape after another. */
const gates=[];
function makeGates(){for(let i=0;i<7;i++){const g=new THREE.TorusGeometry(12.5,.42,4,[3,6,4,5,8,4,6][i]);
 const m=litMat(`float k=.5+.5*sin(atan(vO.y,vO.x)*6.+uT*5.);vec3 q=rgbLit(n,v,uHue,vec3(.02));c=mix(vec3(.35,.44,.7),hue2(uT*.02),.15)*(.14+.35*k*k+uBeat*.3)+vec3(dot(q,vec3(.33)))*.3;`);
 const o=add3(g,m);o.i=i;gates.push(o)}}

/* Stars: a hard white point in a soft coloured aura. How big one looks, and its burst, comes only from how far away it is. All of them
   hang far behind everything: none ever comes past the ship, and none is drawn over anything. Their bursts run through the sky in patterns on the beat, and the pattern changes every eight beats. */
const SKY={vis:{value:1},rb:{value:.4},j:{value:0},in:{value:0},fl:{value:0},s:0,p:0};
function makeStars(){const list=[];
 for(const far of[0,1]){const g=new THREE.BufferGeometry(),p=[],a=[];for(let i=0;i<(far?430:90);i++){p.push(rnd(-1.75,1.75),random(),far?10+150*random()**.8:rnd(16,62));a.push(random(),floor(random()*32),random()**2)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aI',new THREE.Float32BufferAttribute(a,3));
 const o=new THREE.Points(g,mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...common(),uRoad:U3.uRoad,uPx:U3.uPxS,uBp:U3.uBp,uFar:{value:far},uVis:SKY.vis,uRb:SKY.rb,uJ:SKY.j},
 vertexShader:`attribute vec3 aI;uniform float uBands[32],uNote[12],uHit[9];uniform float uRoad,uBeat,uPx,uBp,uFar,uRb,uJ;varying float vF,vB,vS;
 float hit(float x){return exp(-5.*fract(x));}
 void main(){float L=mix(150.,110.,uFar),z=mod(position.y*L+uRoad*mix(.45,.06,uFar),L)-L-uFar*95.+4.,s=uFar>.5?smoothstep(-201.,-180.,z)*(1.-smoothstep(-108.,-94.,z)):smoothstep(-146.,-120.,z)*(1.-smoothstep(-84.,-60.,z));vB=max(uBands[int(aI.y)]*.6,uNote[int(aI.x*11.99)]);vF=aI.x;
  vec4 m=modelViewMatrix*vec4(sin(position.x)*position.z,cos(position.x)*position.z,z,1.);gl_Position=projectionMatrix*m;gl_Position.z=gl_Position.w*.99995;float R=max(9.,length(m.xyz)),k=R/200.,a=abs(position.x)/1.75,side=step(0.,position.x),bar=floor(uBp/8.),kind=mod(bar,5.);
  float w=kind<.5?hit(uBp*.5-k*1.6)                               // rings run away into the distance
   :kind<1.5?hit(uBp*.5-a*.9)                                     // from the top of the sky down both sides
   :kind<2.5?hit(uBp)*step(abs(side-mod(floor(uBp),2.)),.5)       // left, right, left, right
   :kind<3.5?hit(uBp)*step(.5,mod(floor(a*4.)+floor(k*7.)+floor(uBp),2.)) // checkers
   :smoothstep(.45,.95,vB);                                       // every star its own note
  w=max(w,.9*uHit[int(aI.y)%5+3]*step(.6,fract(aI.x*37.3)));vS=w*(1.-uJ)*smoothstep(mix(.45,.22,uRb),mix(.62,.40,uRb),fract(sin(aI.x*91.7+bar*7.31)*4375.5));
  gl_PointSize=clamp(uPx*s*(2.4+aI.z*4.)*(1.+vB*.4+w*.35+vS*3.)*60./R,2.*s,150.);}`,
 fragmentShader:`varying float vF,vB,vS;uniform float uVis;${GLSL_LIT}void main(){float r=length(gl_PointCoord-.5)*2.;float h=pow(max(0.,1.-r),2.2);
  vec3 t=vF<.3?mix(vec3(1.,.45,.22),vec3(1.,.66,.38),vF/.3):vF<.62?mix(vec3(1.,.80,.55),vec3(1.,.95,.86),(vF-.3)/.32):mix(vec3(.92,.95,1.),vec3(.58,.74,1.),(vF-.62)/.38);
  vec2 p=(gl_PointCoord-.5)*2.;float sp=exp(-abs(p.x*p.y)*90.)*pow(max(0.,1.-r),1.5);vec3 c=t*(h*h*(.55+vB*.4)+sp*(.25+.5*vS))+mix(t,vec3(1.),.7)*smoothstep(.13,.05,r);
  // the burst: starlight split into its colours, violet inside and red outside
  c+=clamp(hue2(.8-.8*clamp((r-.34)/.5,0.,1.))*1.2,0.,1.)*vS*(exp(-pow((r-.6)*4.,2.))*(.45+.55*pow(abs(sin(atan(p.y,p.x)*8.)),3.))*.8+sp*.9)*smoothstep(1.,.85,r);c*=uVis;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`}));o.frustumCulled=false;o.renderOrder=far?-4.6:-4.5;S3.add(o);for(let i=0;i<p.length;i+=3)if(!far||i%2==0)list.push([p[i],p[i+1],p[i+2],a[i]+2*far])}
 // The jump. Every star is drawn out towards the ship until it is a line, light runs down the lines while the ship is between two places,
 // and on arrival the lines shrink back into the stars of the new sky. aI: angle, place along the road, distance, colour (+2 for the far ones).
 const n=list.length,N=n+170,o=add3(instanced(new THREE.PlaneGeometry(1,1,1,10),N,i=>i<n?list[i]:[rnd(-PI,PI),random(),12+90*random()**1.4,4+random()],4),mat({...MGglow,uniforms:{...common(),uRoad:U3.uRoad,uJ:SKY.j,uIn:SKY.in,uFl:SKY.fl,uVis:SKY.vis},
 vertexShader:`attribute vec4 aI;uniform float uRoad,uJ,uIn;varying vec4 q;varying float vD;
 void main(){float kd=floor(aI.w*.5),far=step(.5,kd),L=mix(150.,110.,far),z=mod(aI.y*L+uRoad*mix(.45,.06,far),L)-L-far*95.+4.,s=far>.5?smoothstep(-201.,-180.,z)*(1.-smoothstep(-108.,-94.,z)):smoothstep(-146.,-120.,z)*(1.-smoothstep(-84.,-60.,z));
  float h=fract(aI.w*51.7),v=position.y+.5,g=clamp(uJ*(1.25-.25*h)),e=z+v*g*(cameraPosition.z+6.-z);
  vec3 p=vec3(sin(aI.x)*aI.z,cos(aI.x)*aI.z,e);vec3 t=normalize(cross(vec3(0.,0.,1.),cameraPosition-p)+1e-5);float d=length(cameraPosition-p);
  p+=t*position.x*d*(.0045+.0055*h);vD=e;q=vec4(position.x*2.,v,aI.w-2.*kd,(kd>1.5?uIn:s)*smoothstep(0.,.05,uJ));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.9999;}`.replace('clamp(uJ*(1.25-.25*h))','clamp(uJ*(1.25-.25*h),0.,1.)'),
 fragmentShader:`varying vec4 q;varying float vD;uniform float uJ,uIn,uFl,uVis;${GLSL_LIT}void main(){float x=q.x,e=max(0.,1.-abs(x)),h=fract(q.z*51.7);
  vec3 t=mix(vec3(.62,.78,1.),vec3(.95,.97,1.),h);float core=pow(e,3.);
  // white in the middle, the rainbow of the star's burst along both sides
  vec3 c=t*core*1.1+mix(vec3(1.,.24,.16),vec3(.42,.26,1.),smoothstep(-.35,.35,x))*e*(.34+.35*uBeat);
  float run=.35+.9*pow(.5+.5*sin(vD*(.10+.09*h)-uFl*(1.+h)+h*40.),3.);c*=mix(1.,run,uIn)*mix(1.,.45,q.y)*q.w*uVis*(.55+.45*uJ);gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`}));
 o.renderOrder=-4.4;SKY.o=o}
/* How the jump runs. k: length of the lines, 0 to 1. It gathers slowly, leaps, holds while the place changes, and snaps back. */
function runSky(dt,d){const P=PLC,I=TR[trip].v,p=P.warp>0?1-P.warp/WARPT:0,S=(a,b,x)=>mgS((x-a)/(b-a));let k=p<=0?0:p<.34?.10*S(0,.2,p)+.90*clamp((p-.14)/.20)**2.6:1-S(.60,.70,p)**.6;
 if(G.voy||G.fall)k=0;SKY.s=k>SKY.s?min(k,SKY.s+dt*1.6):max(k,SKY.s-dt*3.2);if(SKY.s<.002)SKY.s=0;const s=SKY.s;
 const hot=s>.93;if(G.mode=='play'&&hot!=!!SKY.hot){G.shake=max(G.shake,hot?.55:.4);if(hot)G.boost=max(G.boost,.5)}SKY.hot=hot;
 SKY.j.value=s*(I<.5?.55:1);SKY.in.value=S(.55,.98,s);SKY.fl.value=(SKY.fl.value+dt*(I<.5?5:19))%(TAU*100);SKY.o.visible=s>0;
 // Rainbow stars hang under every dark sky. Only behind a horizon, in hyperspace and at the end of time there are none.
 const q=P.q,hole=P.w.kerr>.02&&!(KR.sl>.55)?1-S(.57,.64,q)*clamp(P.w.kerr*3):1,t=G.voy?G.voy.s:G.fall?G.fall.s:null,dk=t==null?d:max(1-clamp(t/.4),S(24,29,t)),v=min(dk,1-clamp(P.w.inside*2),1-(P.w.relay>.02?S(.05,.5,HY.k):0),hole);
 SKY.vis.value=v;SKY.rb.value=lerp(SKY.rb.value,max(P.w.hole,P.w.quarry,P.w.kerr)>.3?1:.45,min(1,dt));P.stars.visible=P.far.visible=v>.01&&s<.995}

/* The thing at the end of the road. */
let sun;function makeSun(){
 const m=mat({uniforms:{...common()},vertexShader:`uniform float uBands[32];uniform float uT,uBass,uBeat;varying vec3 vP;varying float vD;
 void main(){vec3 n=normalize(position);float w=sin(n.x*5.+uT*.9)*sin(n.y*6.-uT*1.1)*sin(n.z*5.+uT*.7);float s=pow(abs(sin(n.x*9.+uT*.4)*sin(n.y*9.)*sin(n.z*9.-uT*.3)),3.);
  float b=uBands[int(abs(n.y)*20.+3.)];vD=w*.5+s*(1.5+b*4.);vec4 p=modelViewMatrix*vec4(n*(1.+w*.22+s*(.7+b*2.2)+uBass*.12),1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vP;varying float vD;${GLSL_LIT}void main(){${FACE}vec3 c=rgbLit(n,v,uT*.06,vec3(.015));c=mix(vec3(dot(c,vec3(.33))),c,.25)*.6;c+=hue2(uT*.02)*smoothstep(.5,1.8,vD)*(.25+uBeat*.5);gl_FragColor=vec4(c,1.);}`});
 sun=add3(new THREE.IcosahedronGeometry(1,14),m);sun.position.set(0,9,-118)}

/* Rocks and pickups. */
const rockGeos=[];function buildRock(){
 if(!rockGeos.length)for(let k=0;k<4;k++){const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const id=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!m.has(id))m.set(id,rnd(.68,1.2));const s=m.get(id);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}rockGeos.push(g)}
 const m=litMat(`float k=sin(vO.x*5.+sin(vO.y*4.)*1.5)+sin(vO.y*6.+vO.z*5.);c=rgbLit(n,v,uHue,vec3(.09));c+=hue2(uHue+.1*k)*smoothstep(.22,.0,abs(k))*(.75+uBeat*.6);`);
 const obj=new THREE.Mesh(pick(rockGeos),m),ax=V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();
 return{obj,update(t,b,h,hurt,e){m.uniforms.uHue.value=h/360;m.uniforms.uHurt.value=hurt;obj.quaternion.setFromAxisAngle(ax,t*(e?.spin||1))}}}
const PICKS={power:{h:.14,n:'GUNS UP'},bolt:{h:.13,n:'LIGHTNING'}};
function buildPick(kind){
 const o=new THREE.Group(),p=PICKS[kind]||PICKS.power,m=litMat(`c=hue2(${p.h.toFixed(2)})*(.55+uBeat*.3)+rgbLit(n,v,${p.h.toFixed(2)},vec3(.1))*.6+pow(max(n.y,0.),3.)*.4;`),wm=litMat(`c=vec3(1.);`);let g;
 if(kind=='bolt'){const s=new THREE.Shape();[[.30,1.0],[-.52,-.12],[-.06,-.12],[-.30,-1.0],[.52,.16],[.06,.16]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));g=new THREE.ExtrudeGeometry(s,{depth:.26,bevelSize:.05,bevelThickness:.06,bevelSegments:1});g.translate(0,0,-.13)}
 
 else{const s=new THREE.Shape();[[0,.8],[.72,.05],[.3,.05],[.3,-.7],[-.3,-.7],[-.3,.05],[-.72,.05]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));g=new THREE.ExtrudeGeometry(s,{depth:.28,bevelSize:.05,bevelThickness:.05,bevelSegments:1});g.translate(0,0,-.14)}
 const core=new THREE.Mesh(g,m),ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,4,28),wm);o.add(core,ring);
 return{obj:o,update(t,b){core.rotation.y=sin(t*2.2)*.8;ring.scale.setScalar(1+b*.12)}}}

/* Entities borrow a body from a pool and give it back when they are gone. */
const pool=new Map(),live=new Map();
function bodyFor(e,key,build){let b=live.get(e);if(b)return b;const p=pool.get(key)||pool.set(key,[]).get(key);b=p.pop();if(!b){b=build();inFront(b.obj)}b.key=key;S3.add(b.obj);live.set(e,b);return b}
let run3=9;
const drop3=b=>{S3.remove(b.obj);if(b.uX)b.uX.set(0,0,0);if(b.uK)b.uK.set(0,0,0,0);pool.get(b.key).push(b)};
const corpses=[]; // the dead stay on stage for a moment while they come apart
const SPL=Array.from({length:5},()=>new THREE.Vector4(0,-999,0,0));let spl=0;
const splat=(u,z,s=1)=>SPL[spl=(spl+1)%5].set(u*SPAN,DEPTH*max(z,0),random(),1.6*s)&&(pour(u*SPAN,DEPTH*max(z,0),.44*s,1.1,7),pour(u*SPAN+rnd(-.16,.16)*s,DEPTH*max(z,0)+rnd(-1.6,1.6)*s,.20*s,.95,5));
const _c=new THREE.Color();
function lights3(dt){ // the four strongest lights win
 const L=[];for(const f of LIT.extra){f.t+=dt;L.push([f.u,f.z,f.h,f.i*max(0,1-f.t/f.l)])}LIT.extra=LIT.extra.filter(f=>f.t<f.l);
 let lz=9;for(let i=G.shots.length-1;i>=0;i--){const s=G.shots[i];if(abs(s.z-lz)<.05)continue;lz=s.z;L.push([s.u,s.z,s.h+T*500,(s.hot?2.1:1.5)*(1+(s.tier||1)*.12)])}
 L.sort((a,b)=>b[3]-a[3]);const o=lights3.o||(lights3.o=new THREE.Object3D());
 for(let i=0;i<NL;i++){const p=LIT.sp.value[i],l=L[i];if(!l){p.w=0;continue}at3(o,l[0],.75,l[1]);p.set(o.position.x-cam.position.x,o.position.y-cam.position.y,o.position.z-cam.position.z,l[3]);_c.setHSL((l[2]%360)/360,1,.58);LIT.sc.value[i].set(_c.r,_c.g,_c.b)}}
function draw3(dt){
 if(!R3)return;const I=TR[trip].v,B=G.boss;aim3();
 U3.uT.value=T*(.45+.55*I);U3.uBeat.value=M.pulse*(.4+.6*I);{const s=.45*M.pulse+.30*HA.oct[1]+.35*HA.hit[3]+.30*HA.hit[5]+.25*min(1,HA.leadV);U3.uSing.value=lerp(U3.uSing.value,s,1-Math.exp(-dt*(s>U3.uSing.value?30:7)))}U3.uBass.value=M.bass;U3.uHigh.value=M.high;U3.uDrop.value=lerp(U3.uDrop.value,G.frenzy>0?1:0,.08);
 const v=(G.mode=='pause'?0:1)*(1-iceK())*(1+warpK()*2.2+(G.voy?1:0)+VW.spd*.5)*(8+M.bass*7*I+(G.frenzy>0?5:0))*(G.mode=='play'?.8+.35*G.flow:1);if(dt>0)GP.v=lerp(GP.v,clamp(v/DEPTH,.14,.42),.1);U3.uRoad.value=(U3.uRoad.value+dt*v)%(119*130*20);
 PATH.a=stretch()===ORBIT?PATH.a+((.35-PATH.a+PI*5)%TAU-PI)*min(1,dt*.9):(PATH.a+dt*v*.042)%TAU;{const t=G.sling?.t,g=t==null?null:t>SLT.dive-.6&&t<SLT.run?PI:t>SLT.out-.3?0:null;PATH.b=g==null?(PATH.b+dt*v*.055)%TAU:PATH.b+((g-PATH.b+PI*5)%TAU-PI)*min(1,dt*3)}PATH.c=(PATH.c+dt*v*.03)%TAU;PATH.r=(PATH.r+dt*v*.04)%TAU;
 {const k=min(1,dt*(G.sling?1.8:.7))*(G.mode=='pause'?0:1),W4=stretch();PATH.x=lerp(PATH.x,(W4[0]+M.fast*5)*(.4+.6*I),k);PATH.y=lerp(PATH.y,(W4[1]*.7+M.mid*2)*(.4+.6*I),k);PATH.t=lerp(PATH.t,(W4[2]+M.tone*.3)*(.4+.6*I),k);PATH.o=lerp(PATH.o,W4[3]*min(1,.25+.75*I),k);
  const tl=G.mode=='play'?clamp(rollAt(26)*.25-(bend(26)[0]*.045+bend(48)[0]*.022),-PI/4,PI/4)*(.35+.65*I):0,h=G.mode=='pause'?0:min(dt,.04); // a sprung, slightly loose head: it leans in late and overshoots a touch
  VW.gv+=((tl-VW.tilt)*7-VW.gv*4.1)*h;VW.tilt=clamp(VW.tilt+VW.gv*h,-PI/4,PI/4)}
 U3.uPh.value.set(PATH.a,PATH.b,PATH.c,PATH.r);U3.uAmp.value.set(PATH.x,PATH.y,PATH.t,PATH.o);
 U3.uBp.value=((M.pos%4000)+4000)%4000;if(floor(M.pos)!=run3){run3=floor(M.pos);U3.uBn.value=run3%512;U3.uRun.value=0}U3.uRun.value=min(1,U3.uRun.value+dt*1.7);
 scroll3.gate=(scroll3.gate+dt*v*.8)%119;
 for(const o of gates){const z=(o.i*17+scroll3.gate)%119;const bb=bend(108-z);o.position.set(bb[0],3.5+bb[1],z-108);o.rotation.z=T*(.25+.1*o.i)*(o.i%2?-1:1)*I+M.pos*.08;const s=(B?.def?.001:1)*clamp(z/28)*(1+M.pulse*.09*I+M.bands[(o.i*4+1)%NB]*.14);o.scale.set(s,s,s*(1+M.mid*2));o.material.uniforms.uHue.value=o.i*.14+T*.05}
 sun.scale.setScalar(9+M.fast*3);sun.rotation.y=T*.12;const sb=bend(118);sun.position.set(sb[0]*.8,cam.position.y-1+sb[1]*.6,-118);
 // ship
 const on=G.mode=='play'||G.mode=='pause';ship.visible=on&&!(G.hit>0&&floor(G.hit*5)%2);
 if(on){at3(ship,G.u,22*unit/pxu+sin(T*3)*.05-(G.inv>0?.22*sin(PI*G.inv/DODGE.inv):0),0);IN.cock=max(0,(IN.cock||0)-dt*5);ship.position.z+=IN.cock*.45+(FXV.flash.length?.12:0);ship.rotation.set(.12+M.pulse*.04,-G.v*.12,G.u*SPAN*LEAN-(G.inv>0?0:G.v*.26)-(G.inv>0?G.dir*TAU*(1-(G.inv/DODGE.inv)**2):0));ship.scale.setScalar(.98*SHS*(1+M.pulse*.06*I));drawShip3(dt,I)}drawSling(G.mode=='pause'?0:dt);drawWeapons3();drawWing3();drawAlly3(dt);drawBooms3(dt);drawClouds3();
 lights3(dt);if(G.mode!='pause'){runHist(dt);runWave(dt)}drawBars();
 for(const s of SPL){s.y-=v*dt;s.w=max(0,s.w-dt*.16)}U3.uGo.value.forEach((q,i)=>q.copy(SPL[i]));
 // foes, rocks, pickups, boss
 const all=B?[...G.ents,B]:G.ents;if(B?.def)sun.scale.setScalar(.001);
 for(const e of all){
  const boss=e===B,key=boss?'boss-'+(e.type||'ball'):e.kind=='foe'?e.f.n:e.kind,b=bodyFor(e,key,()=>boss?(BOSS3D[e.type]||BOSS3D.ball)():e.kind=='foe'?e.f.build():e.kind=='rock'?buildRock():buildPick(e.kind));
  const pz=boss?max(M.pulse*.55,HA.hit[1]*.9,HA.r4):e.kind=='foe'?lerp(M.pulse,HA.hit[e.hb??=1+floor(random()*6)],.7):e.kind=='rock'?HA.hit[2]:HA.r1;
  if(e.under)e.lift=lerp(e.lift||0,1,1-Math.exp(-dt*16));at3(b.obj,e.u,(boss?e.type=='hole'?4:1.7:e.f?.mother?3.2:22*unit/pxu+.1)+(e.lift||0)*2.1,e.z);b.obj.rotation.z=e.u*SPAN*LEAN*(boss?.5:1)+rollAt(DEPTH*e.z);b.obj.rotation.x=boss?0:-.12;
  b.obj.scale.setScalar((boss?(e.type=='hole'?2.5:1.15)*(1+.13*((e.stage||1)-1+(e.shift>0?sin(e.shift*30)*.35:0))):e.kind=='rock'?.72*e.sz:e.kind=='foe'?e.f.hard?1:e.f.mother?1.5:e.f.tough?1.1:1.35:.85)*(1+pz*.10*I)*min(1,(e.t0??e.t)*2.5));
  if(e.f?.mother)e.launch=lerp(e.launch,e.open?1:0,min(1,dt*5));if(e.def){poseTitan(b.obj,e);b.obj.scale.setScalar(titanS(e.def)*(e.wild&&e.def.grow!==0?1.18+.05*pz:1)*ascScale(e))}const mon=boss?e.type!='hole'&&!e.def:e.kind=='foe'&&!e.f.mother&&!e.f.hard&&!e.f.fly;let vt=e.t;
  if(mon){ // Time itself moves in beats: a hard lurch on the beat, then a hang. They hop, land, squash and lean the other way.
   const hr=boss?1:e.hr??=pick([.5,1,1,2]),p=G.ph*hr,n=floor(p),f=p-n,q=1-(1-f)**3,sd=n%2?1:-1;vt=(e.seed??=random()*9)+(n+q)*.62/hr;
   const sq=pz*(.1+.12*I),k=b.obj.scale;b.obj.position.y+=4*f*(1-f)*(boss?.3:.42)/hr**.5*(.5+.5*I);k.set(k.x*(1+sq*.7),k.y*(1-sq),k.z*(1+sq*.7));b.obj.rotation.z+=sd*(2*q-1)*(boss?.09:.2)*(.4+.6*I)}
  b.seen=true;b.vt=vt;if(b.uX&&e.hp>0){if(boss){const g=(1-e.hp/e.max)*8;b.uX.set(lerp(b.uX.x,g,min(1,dt*3)),14,2)}else if(!e.f?.tough&&!e.f?.hard&&e.f.hp>1&&e.hp<e.f.hp)b.uX.set(b.uX.x+dt,.2,.4);else b.uX.set(0,0,0)}
  b.update(vt,pz,(e.hue||0)*.35+(e.stage||0)*95+T*22*I*(e.stage||1)*(e.wild?9:1),boss&&e.shift>0?max(e.flash,.5+.5*sin(e.shift*26)):e.flash||0,e);if(e.def&&e.two)ascDraw(b.obj,e,pz,(e.hue||0)*.35+285+T*22*I,e.flash||0)}
 drawStrikes();drawGaps();stageFx(B?.def?null:B,dt);
 for(const[e,b]of live){if(!b.seen){live.delete(e);if(b.uK&&e.cut){ // cut in half: a twin body in the same pose shows the other half
  const w=pool.get(b.key).pop()||e.f.build();inFront(w.obj);w.key=b.key;w.seed=b.seed;S3.add(w.obj);b.uX.set(0,0,0);const a=e.cut*.38;b.uK.set(-sin(a),cos(a),1,0);w.uK.set(-sin(a),cos(a),-1,0);corpses.push({b,w,e,t:0,vt:b.vt||0,rz:b.obj.rotation.z,s:b.obj.scale.x})}
 else if(b.uX&&e.hp<=0){b.uX.set(0,.12,2);corpses.push({b,e,t:0,vt:b.vt||0})}else drop3(b)}b.seen=false}
 for(const k of corpses)if(k.w){k.t+=dt;k.e.z-=v*dt*.12/DEPTH;const t=k.t,d=k.e.cut,g=min(1,t*9)*.12;
  for(const[b,s]of[[k.b,1],[k.w,-1]]){at3(b.obj,k.e.u,22*unit/pxu+.1,k.e.z);b.obj.position.x+=s*d*(g+t*(s>0?2.6:1.3));b.obj.position.y+=s>0?g+3.4*t-3.6*t*t:-.5*t-1.2*t*t;b.obj.rotation.set(-.12+s*t*.8,0,k.rz-s*d*t*(s>0?2.2:1.1));b.obj.scale.setScalar(k.s*nearK(-b.obj.position.z));b.uK.w=t;
   b.update(k.vt+t*.15,M.pulse,(k.e.hue||0)*.35+T*22*I,max(0,.6-t*6),undefined)}
  if(t>1.2){drop3(k.b);drop3(k.w);k.gone=1}}else{k.t+=dt;k.e.z-=v*dt*.25/DEPTH;at3(k.b.obj,k.e.u,k.e.max?1.7:22*unit/pxu+.1,k.e.z);k.b.uX.x=k.t;k.b.update(k.vt+k.t*.3,M.pulse,(k.e.hue||0)*.35+T*22*I,max(0,.8-k.t*5),undefined);if(k.t>1.35){drop3(k.b);k.gone=1}}
 if(corpses.some(k=>k.gone)){const q=corpses.filter(k=>!k.gone);corpses.length=0;corpses.push(...q)}
 drawGore(G.mode=='pause'?0:dt,v);flowFluid(G.mode=='pause'?0:dt,v);drawPlaces(G.mode=='pause'?0:dt,v,I);render3()}
glc.addEventListener('webglcontextlost',e=>e.preventDefault());

/* Boss stages. Stage 1 wears a ring of armour, stage 2 has lost it, stage 3 and up burns inside a crown of blades. */
let SFX;function makeStageFx(){
 const plate=new THREE.OctahedronGeometry(1,0);plate.scale(.42,.75,.16);const m=litMat(`c=rgbLit(n,v,uHue,vec3(.05))+hue2(uHue)*smoothstep(.1,.0,abs(vO.y))*.8;`);
 const bl=new THREE.ConeGeometry(.16,1.7,4);bl.translate(0,.85,0);const bm=litMat(`c=hue2(uHue+vO.y*.12)*(.35+vO.y*.45+uBeat*.6)+rgbLit(n,v,uHue,vec3(.0))*.4;`);
 SFX={g:new THREE.Group(),arm:[],cr:[],off:9,crown:0};for(let i=0;i<11;i++){const o=new THREE.Mesh(plate,m);SFX.g.add(o);SFX.arm.push(o)}for(let i=0;i<14;i++){const o=new THREE.Mesh(bl,bm);SFX.g.add(o);SFX.cr.push(o)}SFX.m=[m,bm];S3.add(SFX.g)}
function stageFx(B,dt){
 SFX.g.visible=!!B&&B.type!='hole';if(!SFX.g.visible){SFX.off=0;SFX.crown=0;return}
 const st=B.stage||1,k=1+.13*(st-1);at3(SFX.g,B.u,1.7,B.z);SFX.off=st>1?SFX.off+dt:0;SFX.crown=lerp(SFX.crown,st>2?1:0,1-Math.exp(-dt*4));for(const m of SFX.m)m.uniforms.uHue.value=T*.05+st*.27;
 SFX.arm.forEach((o,i)=>{o.visible=SFX.off<1.3;const a=i/11*TAU+M.pos*.35,r=3.1+M.pulse*.25+SFX.off*13;o.position.set(cos(a)*r,sin(a)*r*.8+SFX.off*3-SFX.off**2*8,sin(a*2+T)*.5+SFX.off*5);o.rotation.set(SFX.off*9*(i%3),SFX.off*7,a-PI/2);o.scale.setScalar(1)});
 SFX.cr.forEach((o,i)=>{o.visible=SFX.crown>.02;const a=i/14*TAU-M.pos*.5;o.position.set(cos(a)*2.5*k,sin(a)*2.5*k,-.7);o.rotation.set(0,0,a-PI/2);const s=SFX.crown*(st>3?1.35:1);o.scale.set(s,s*(.65+M.pulse*.6+(i%2)*.35),s)})}

/* Speed you can see: the rim of the picture always trails a little, and at high speed the picture smears outwards from the vanishing point, more the further out. The road ahead and the ship stay sharp.
   In the menu and when motion is turned down the scene goes straight to the screen, so it costs nothing. */
const MB={k:0};
function render3(){const I=TR[trip].v,k=G.mode=='play'?clamp((VW.spd-.22)/.5)*(I<.5?0:.55+.45*I)*(1-iceK()):0,ke=G.mode=='play'&&I>=.5?(.5+.5*I)*(1-iceK()):0;MB.k=k;const wm=G.al&&AL.o.visible,wl=q=>{if(wm)AL.o.traverse(o=>o.layers.set(q))};if(k<.03&&ke<.03){wl(0);R3.render(S3,cam);return}
 const s=R3.getDrawingBufferSize(MB.v||(MB.v=new THREE.Vector2()));
 if(!MB.t){MB.t=new THREE.WebGLRenderTarget(s.x,s.y,{samples:BLUR?4:2});MB.u={uTx:{value:MB.t.texture},uK:{value:0},uE:{value:0},uC:{value:new THREE.Vector2()},uP:{value:new THREE.Vector2()},uA:{value:1},uSz:{value:.1}};MB.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);MB.s=new THREE.Scene();
  const m=new THREE.ShaderMaterial({uniforms:MB.u,depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D uTx;uniform vec2 uC,uP;uniform float uK,uE,uA,uSz;void main(){vec2 d=v-uC,e=d*vec2(uA,1.),s=(v-uP)*vec2(uA,1.)/uSz;float r=length(e);
    float k=max(uK*smoothstep(.13,.85,r),uE*smoothstep(.30,1.,r))*smoothstep(.85,1.7,length(s*vec2(1.,1.25)));if(k<.004){gl_FragColor=texture2D(uTx,v);return;}
    float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),w=0.;vec4 c=vec4(0.);for(int i=0;i<${BLUR?14:9};i++){float t=(float(i)+j)/${BLUR?'14.':'9.'},g=1.-.55*t;c+=texture2D(uTx,v-d*k*t)*g;w+=g;}gl_FragColor=c/w;}`});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);o.frustumCulled=false;MB.s.add(o)}
 if(MB.t.width!=s.x||MB.t.height!=s.y)MB.t.setSize(s.x,s.y);
 const h=VW.ay-VW.vy,x=vx+VW.ox+h*sin(VW.tilt),y=VW.ay-h*cos(VW.tilt),[sx,sy]=arch(G.u,22*unit);MB.u.uC.value.set(x/W,1-y/H);MB.u.uP.value.set(sx/W,1-sy/H);MB.u.uA.value=W/H;MB.u.uSz.value=VW.p*1.15/H;MB.u.uK.value=k*(.30+.06*M.pulse);MB.u.uE.value=ke*(.26+.07*M.pulse);
 wl(1);R3.setRenderTarget(MB.t);R3.clear();R3.render(S3,cam);R3.setRenderTarget(null);R3.render(MB.s,MB.cam);
 // The pixels of the road's edge once more, sharp over their own streaks: the blur would melt them into lines.
 // The wingman flies beside the ship, so it stays sharp as well.
 const p=U3.px;if(wm||p&&p.parent.visible&&U3.edge.parent==S3){const ac=R3.autoClear;R3.autoClear=false;p?.layers.enable(1);cam.layers.set(1);PXU.value=clamp(max(k,ke*.8)*1.6);R3.render(S3,cam);cam.layers.set(0);PXU.value=0;R3.autoClear=ac}}
