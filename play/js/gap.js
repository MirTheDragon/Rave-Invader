/* ---------- THE ROAD BREAKS ----------
   The heaviest giants smash the road where they strike it: a piece falls out, the bars on it drop into the dark, and the hole comes towards the ship.
   Flying over it hurts, a roll carries the ship across. The referee in titan.js counts holes as blows, so there is always a clear stretch to stand in.
   G.gaps: {u, w, z, l (half length), t, k (0..1 open), heal, seed}. Holes close again when they are old or the giant is dead. */
const NGAP=4,GP={v:.19,last:-99,u:null,sh:null,m:[]},BREAKS={widow1:1,wyrm:1,gate:1,god:1,scourge:1};
const gapBeats=z=>max(0,z)/GP.v*M.bpm/60,gapBlow=g=>({u:g.u,u1:g.u,w:g.w,b:G.ph,delay:0,warn:gapBeats(g.z+g.l),fly:0,hold:.2,raw:0});
function gapAdd(u,w,z,l){if(G.gaps.length>=NGAP)G.gaps.shift();G.gaps.push({u,w,z,l,t:0,k:0,heal:0,seed:random()*9});const[x,y,q]=place(u,z);boom(u,z);fxRing(x,y,190*unit*(.4+q),20,.6,12);fxSparks(x,y,26,520*unit,24);G.shake=max(G.shake,.7);flare(u,z,20,7,.5)}
// A blow has landed. Does the road give way under it?
function gapFrom(B,s){if(!BREAKS[B.type]||s.wid||abs(s.u1-s.u)>.15||B.dying||G.ph-GP.last<6||G.gaps.filter(g=>g.z>0).length>1||craft())return;
 const g={u:clamp(s.u,-.86,.86),w:clamp(s.w,.15,.26),z:.47,l:.095},b=gapBlow(g);if(clearing([b,...G.gaps.filter(q=>q.z>0),...B.st.filter(q=>q!==s&&!q.dead&&(q.p??-1)<2.5&&q.b+q.delay<b.b+b.warn)].map(q=>({u:q.u,u1:q.u1??q.u,w:q.w})))<CLEAR0)return;
 GP.last=G.ph;gapAdd(g.u,g.w,g.z,g.l);if(!B.broke){B.broke=1;pop(0,0,'IT BREAKS THE ROAD',20,1.2)}}
// A new stage: it tears both edges off the road. The middle holds.
function gapEdges(B){if(!BREAKS[B.type])return;GP.last=G.ph;for(const e of[-1,1])gapAdd(e*.86,.2,.74,.13)}
function stepGaps(dt){const L=G.gaps;if(!L.length)return;const B=G.boss,over=!B||B.dying;for(const g of L){g.t+=dt;g.z-=dt*GP.v;if(over||g.t>7)g.heal+=dt/.9;g.k=min(1,g.t/.22)*(1-mgS(g.heal));
  if(g.k>.8&&!g.done&&abs(g.z)<g.l*.9&&abs(G.u-g.u)<g.w-HITW*.4&&G.hit<=0&&G.inv<=0){g.done=1;pop(0,0,'THE ROAD IS GONE HERE',12);hurt({u:g.u});if(G.mode!='play')return}}
 G.gaps=L.filter(g=>g.heal<1&&g.z>-.3)}
function makeGaps(){
 const U=GP.u={uGap:{value:Array.from({length:NGAP},()=>new THREE.Vector4(0,0,0,1))},uGt:{value:new THREE.Vector4()}},pl=new THREE.PlaneGeometry(2.8,2.8,18,18);
 for(let i=0;i<NGAP;i++){const u={uG:{value:U.uGap.value[i]},uSd:{value:0},uHl:{value:0}},m=add3(pl,mat({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`uniform vec4 uG;varying vec2 q;${BEND}void main(){q=position.xy;float a=uG.x+q.x*uG.y,z=uG.z+q.y*uG.w;vec3 B=bendF(max(0.,z));vec3 S=surf(a+B.z,.07);gl_Position=projectionMatrix*modelViewMatrix*vec4(roadP(S.xy,max(0.,z)),-z,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec4 uG;uniform float uSd,uHl,uT,uBeat;float h1(float n){return fract(sin(n*91.7+uSd*13.1)*4375.5);}
  float tri(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f);}
  // the torn outline: a rounded block with splinters
  float rim(vec2 p){vec2 e=p*p;float r=pow(e.x*e.x+e.y*e.y,.25),a=atan(p.y,p.x)/6.28318+.5;float j=.20*tri(mod(a*13.,13.))+.13*tri(mod(a*31.,31.)+40.);return r-(1.04-j);}
  void main(){float d=rim(q),d2=rim(q+vec2(0.,-.16)),w=fwidth(d);float in1=smoothstep(w,-w,d),wall=in1*smoothstep(-w,w,d2);
   float a=atan(q.y,q.x)/6.28318+.5,ca=a*11.+.35*sin(length(q)*9.+uSd),ci=floor(ca),cr=smoothstep(.10,.02,abs(fract(ca)-.5)*length(q))*smoothstep(.10+.32*h1(ci+7.),.0,d)*step(0.,d);
   vec3 hot=mix(vec3(1.,.30,.05),vec3(1.,.85,.55),exp(-abs(d)*30.));hot=mix(hot,vec3(.75,.95,1.),uHl);
   // down there: nothing, and the loose threads of the warp road waving in it
   float th=pow(max(0.,sin(q.x*17.+sin(q.y*3.+uT*4.+q.x*5.)*1.6)),18.)*smoothstep(0.,-.55,d2);vec3 c=vec3(.004,.002,.012)+mix(vec3(.25,.35,1.),vec3(1.,.25,.6),.5+.5*sin(q.x*4.+uT))*th*(.35+.35*uBeat);
   c+=vec3(1.,.34,.07)*wall*(.30+.45*step(.5,fract(q.x*9.)))*.9;
   float ed=exp(-abs(d)*22.)*(.85+.4*sin(uT*31.+a*40.))+exp(-abs(d)*6.)*.28;c=c*in1+hot*(ed+cr*1.1);
   float al=max(in1*.96,min(1.,ed+cr));gl_FragColor=vec4(c,al*smoothstep(1.4,1.25,max(abs(q.x),abs(q.y)))*smoothstep(75.,50.,uG.z));}`}));m.renderOrder=-1.6;m.visible=false;GP.m.push({m,u})}
 const t=GP.sh=add3(instanced(new THREE.TetrahedronGeometry(1,0),NGAP*20,i=>[floor(i/20),random(),random(),random()],4),mat({side:THREE.DoubleSide,uniforms:{...common(),...U},vertexShader:`attribute vec4 aI;uniform vec4 uGap[${NGAP}],uGt;varying vec3 vP,vO;varying float vH;${BEND}void main(){int i=int(aI.x+.5);vec4 g=uGap[i];float t=i==0?uGt.x:i==1?uGt.y:i==2?uGt.z:uGt.w;float s=.10+.34*aI.w*aI.w,A=t*(3.+7.*aI.y)+aI.z*6.,C=cos(A),S1=sin(A);vec3 p=position*s*vec3(1.6,.6,1.3);p.xy=mat2(C,S1,-S1,C)*p.xy;p.yz=mat2(C,S1,-S1,C)*p.yz;
   float z=g.z+(aI.y*2.-1.)*g.w*(1.+.5*t),a=g.x+(aI.z*2.-1.)*g.y*(1.+.7*t),h=.2+t*(1.5+6.*aI.w)-t*t*7.;vec3 B=bendF(max(0.,z));vec3 S=surf(a+B.z,h);vec4 m=modelViewMatrix*vec4(vec3(roadP(S.xy,max(0.,z)),-z)+p,1.);vP=m.xyz;vO=position;vH=exp(-t*1.6);gl_Position=projectionMatrix*m;if(t>2.||g.y<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 vP,vO;varying float vH;${GLSL_LIT}void main(){${FACE}if(!gl_FrontFacing)n=-n;vec3 c=vec3(.07,.075,.12)*(.4+max(0.,n.y))+vec3(1.,.36,.08)*(pow(1.-abs(dot(n,v)),2.)*.8+.35)*vH+shotL(vP,n)*.4;gl_FragColor=vec4(c,1.);}`}));t.visible=false;t.frustumCulled=false}
function drawGaps(){const on=G.mode=='play'||G.mode=='pause',A=GP.u.uGap.value,ts=[9,9,9,9];let any=false;for(let i=0;i<NGAP;i++){const g=on?G.gaps[i]:null,{m,u}=GP.m[i];m.visible=!!g;if(!g){A[i].set(0,0,0,1);continue}any=true;const k=max(.02,1-(1-g.k)**2);A[i].set(g.u*SPAN,g.w*SPAN*k,g.z*DEPTH,g.l*DEPTH*(.5+.5*k));u.uSd.value=g.seed;u.uHl.value=clamp(g.heal*3);ts[i]=g.t}GP.u.uGt.value.set(...ts);GP.sh.visible=any}
