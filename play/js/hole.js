/* ---------- BLACK HOLE: the boss, the fall through the end of time, and the universe after it ----------
   buildHole() is the boss body. makeVoyage() once, drawVoyage(dt,I,t) every frame, BHshield() and BHdim() for the game.
   Everything of the voyage is drawn at the far end of the depth range, behind the road and all solid things. */
let BHclear=0; // how clear the road is outside the voyage, set by the game
let BHsky=0; // how much of the new universe stays in the sky after the voyage, 0..1, set by the game
const BHss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const BHdim=t=>t==null?1:1-BHss(.2,3,t)+BHss(28,34,t);
const BHlast={x:0,y:9,z:-50,s:1.15,v:0,h:.06,st:1}; // where the boss was last seen, so that the fall starts from there
const BHN=`
float bhH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// Smooth noise that repeats after N cells sideways, so that it closes round a circle.
float bhP(vec2 p,float N){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float a=mod(i.x,N),b=mod(i.x+1.,N);return mix(mix(bhH(vec2(a,i.y)),bhH(vec2(b,i.y)),f.x),mix(bhH(vec2(a,i.y+1.)),bhH(vec2(b,i.y+1.)),f.x),f.y);}
vec3 bhHeat(float x){return vec3(1.,.9,.68)*smoothstep(.62,1.,x)*.35+vec3(1.,.62,.24)*smoothstep(.25,.85,x)*.65+vec3(.55,.09,.03)*smoothstep(0.,.45,x)*(1.-.75*smoothstep(.55,1.,x));}
#define SS smoothstep
#define TAU 6.2831853
`;
/* The hole itself, seen from a little above its disk. p is in units of the horizon's radius.
   Each ray runs straight to the plane of the hole and leaves it bent inwards. Where it then meets the disk
   behind the hole gives the arch over the top and the thin second image below. Returns premultiplied colour. */
const BHRB=`// the flashing stars with their rainbow bursts, bent round the hole like everything else
 vec3 rb(vec2 b,float n,float o){vec2 g=b*n,i=floor(g);g=g-i-.5;float h=bhH(i+o),w=exp(-3.*fract(uBp*.5+h*7.))*step(.36,fract(h*91.7+floor(uBp*.125)*.37));vec2 j=(vec2(bhH(i+o+3.7),bhH(i+o+9.1))-.5)*.4;vec2 q=(g-j)/(.17+.17*h);float r=length(q);
  return step(.45,h)*(vec3(2.4)*exp(-r*r*70.)+(clamp(hue2(.8-.8*clamp((r-.34)/.5,0.,1.))*1.2,0.,1.)*exp(-pow((r-.6)*4.,2.))+1.2*exp(-abs(q.x*q.y)*60.)*pow(max(0.,1.-r),1.5)+.5*exp(-r*r*12.))*w*2.4)*smoothstep(1.,.85,r);}`;
const BHOLE=`uniform float uV,uSt,uHot;
vec4 bhDisk(vec2 P,float dopp){float R=length(P),out1=4.1+.14*uSt;if(R<1.55||R>out1+.9)return vec4(0.);
 float a=atan(P.y,P.x)/TAU,k=0.;
 // The inside turns faster than the outside. Two copies take turns, so it never winds itself up.
 for(int i=0;i<2;i++){float f=fract(uV*.11+float(i)*.5),w=1.-abs(f*2.-1.),s=a-(f-.5)*9./(R*sqrt(R));
  k+=w*(bhP(vec2(s*9.+R*.7,R*2.6+float(i)*7.),9.)*.55+bhP(vec2(s*31.+R*2.,R*9.+float(i)*5.),31.)*.45);}
 float rag=k*1.1*(.6+.2*uSt),d=SS(1.6,1.95,R)*(1.-SS(out1-1.6,out1,R+rag*.9));
 float gap=.68+.32*sin(R*9.+k*7.),x=(R-1.6)/(out1-1.6);
 float e=d*(.34+1.6*k*k)*(.75+.5*SS(3.4,1.8,R))*gap*dopp;
 float hot=clamp((1.15-x*.95)*(.55+.5*k)*(.72+.28*dopp)+.05*uSt+uHot*.3,0.,1.);
 vec3 c=mix(bhHeat(hot),vec3(.62,.75,1.)*hot,SS(.75,1.,hot)*clamp((uSt-1.)*.3,0.,.6));
 c=mix(c,(.25+hue2(uHue))*dot(c,vec3(.4)),.05);
 c*=e*(1.4+.12*uSt+uSing*.75+uHot*1.6);return vec4(c/(1.+.38*dot(c,vec3(.33))),clamp(d*(.25+.9*k),0.,.96));}
vec4 bhole(vec2 p){float r=length(p),y=p.y,aa=clamp(fwidth(r),.004,.2);
 float ta=.8/r+.13/max(r*r-1.,.035);vec4 o=vec4(0.);
 // light bent round from behind
 float s=y/(.3+y*ta/r);if(s>0.&&r>1.){vec2 P=vec2(p.x*(1.-s*ta/r),s*1.044);o=bhDisk(P,pow(1.-.42*p.x/r/sqrt(max(1.,r*.6)),1.8));if(y<0.)o*=.55;}
 float sh=1.-SS(1.,1.+aa*1.5,r);o=mix(o,vec4(0.,0.,0.,1.),sh);
 // the thin ring of light that has gone all the way round, and its glow
 float w=max(.016,aa*.8),g=exp(-pow((r-1.035)/w,2.)),q=1.-.55*p.x/r;o.rgb+=vec3(1.,.8,.55)*g*q*(.55+.95*uSing+uHot)*min(1.,.03/w+.25);
 o.rgb+=bhHeat(.55)*exp(-max(r-1.,0.)*3.2)*step(1.,r)*(.13+.34*uSing)*q;o.a=max(o.a,g*.8);
 // the near half of the disk passes in front
 if(y<0.){vec2 P=vec2(p.x,y/.287);vec4 f=bhDisk(P,pow(1.-.42*p.x/max(length(P),1.),1.8));o=f+o*(1.-f.a);}
 return o;}`;
const BHQV=`varying vec2 vU;varying vec3 vP;void main(){vU=position.xy;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`;
const BHglass={transparent:true,premultipliedAlpha:true,depthWrite:false};

/* The boss: the hole on one card, and a swarm of rock and hull shards that spiral in and burn. */
let BHg1,BHg2;
function buildHole(){
 if(!BHg1){BHg1=new THREE.PlaneGeometry(11.4,11.4);BHg2=instanced(new THREE.OctahedronGeometry(1,0),46,()=>[random(),random(),random(),random()],4)}
 const u={uV:{value:0},uSt:{value:1},uHot:{value:0}},m=mat({...BHglass,uniforms:{...common(),...u},vertexShader:BHQV,fragmentShader:`varying vec2 vU;varying vec3 vP;${GLSL_LIT}${BHN}${BHOLE}
 void main(){vec2 p=vU/1.06;float r=length(p),ed=1.-SS(4.6,5.3,r);if(ed<=0.)discard;vec4 c=bhole(p);
  // jets along the axis
  float ay=abs(p.y),w=.07+ay*.055,j=exp(-pow(p.x/w,2.))*SS(1.05,1.7,ay)*(1.-SS(2.2,5.2,ay))*(.45+.55*sin(ay*7.-uV*7.+sin(p.x*20.)))*(.10+.07*uSt+uBeat*.12);
  c.rgb+=(vec3(.4,.55,1.)*.8+hue2(uHue)*.1)*j*.35;
  // streaks of gas falling in from outside
  float a=atan(p.y*2.2,p.x)/TAU,l=log(max(r,.1)),n=bhP(vec2(a*22.+l*9.,l*2.6+uV*.9),22.),k=pow(n,5.)*SS(1.5,2.6,r)*(.2+.13*uSt);c.rgb+=bhHeat(.5+.2*uSt*.3)*k*(1.-c.a);
  gl_FragColor=vec4(c.rgb,clamp(max(c.a,max(c.r,max(c.g,c.b))*.8),0.,1.))*ed;}`});
 const dm=mat({uniforms:{...common(),uV:u.uV,uSt:u.uSt},vertexShader:`attribute vec4 aI;uniform float uV,uSt;varying vec3 vP,vO;varying float vR;
 void main(){float f=fract(aI.x+uV*(.05+.05*aI.y)),R=mix(6.2,1.15,f*f*(1.6-.6*f)),a=aI.z*6.2832+aI.w+9.*f*f+uV*.25;vR=1.-SSx(1.3,4.2,R);
  float s=(.05+.13*aI.w*aI.w)*(1.+.2*uSt)*min(1.,f*8.)*min(1.,(1.-f)*7.),C=cos(aI.y*9.+uV*(1.+aI.y)),S=sin(aI.y*9.+uV*(1.+aI.y));
  vec3 p=position*vec3(1.+2.6*vR,.8,.8*(1.-.5*vR))*s;p.yz=mat2(C,-S,S,C)*p.yz;vec2 t=vec2(-sin(a),cos(a));vec3 q=vec3(t.x*p.x+t.y*p.z,p.y,t.y*p.x-t.x*p.z);
  q+=vec3(cos(a)*R,(aI.y-.5)*.5*(R*.35),sin(a)*R);q.yz=mat2(.958,-.287,.287,.958)*q.yz;vO=position;vec4 m=modelViewMatrix*vec4(q,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`.replace('void main','float SSx(float a,float b,float x){return smoothstep(a,b,x);}\n void main'),
 fragmentShader:`varying vec3 vP,vO;varying float vR;${GLSL_LIT}${BHN}void main(){${FACE}vec3 c=rgbLit(n,v,uHue,vec3(.05))*(.55-.35*vR);c=mix(vec3(dot(c,vec3(.33))),c,.4)+bhHeat(vR)*vR*(.8+.5*abs(vO.y))+uHurt*.5;gl_FragColor=vec4(c,1.);}`});
 const obj=new THREE.Group(),q=new THREE.Mesh(BHg1,m),d=new THREE.Mesh(BHg2,dm);d.frustumCulled=false;q.renderOrder=1;obj.add(q,d);
 return{obj,update(t,b,h,hurt,e){const g=h/360,st=e?.stage||1;u.uV.value=t%900;u.uHot.value=clamp(hurt||0);u.uSt.value=lerp(u.uSt.value,min(st,4),.06);m.uniforms.uHue.value=dm.uniforms.uHue.value=g;dm.uniforms.uHurt.value=(hurt||0);
  const z=.17*sin(t*.23)-.2;q.rotation.z=d.rotation.z=z;q.position.y=d.position.y=1.8; // clear of the trough's sides
  
  BHlast.x=obj.position.x;BHlast.y=obj.position.y+1.8*obj.scale.x;BHlast.z=obj.position.z;BHlast.s=obj.scale.x;BHlast.v=u.uV.value;BHlast.h=g;BHlast.st=u.uSt.value;BHlast.r=obj.rotation.z+z}}}

/* The voyage: one card over the whole view with three pictures in turn, a cloud of points and the galaxies' own light. */
let BH=null;
const BHCV=`varying vec2 vQ;uniform vec2 uC;void main(){vec2 k=position.xy;vec3 d=vec3((k.x+projectionMatrix[2][0])/projectionMatrix[0][0],(k.y+projectionMatrix[2][1])/projectionMatrix[1][1],-1.);
 vQ=(d*mat3(viewMatrix)).xy-uC;gl_Position=vec4(k,.9998,1.);}`;
// Where a galaxy is now, and how its plane lies. The points and the cards both use this.
const BHGAL=`uniform float uS,uGo,uSp,uW;
vec3 bhC(vec4 G){return vec3(G.xy,mod(G.z+uGo,360.)-330.);}
vec3 bhTilt(vec3 p,vec4 N){float C=cos(N.x),S=sin(N.x);p.yz=mat2(C,S,-S,C)*p.yz;C=cos(N.y);S=sin(N.y);p.xy=mat2(C,S,-S,C)*p.xy;return p;}
float bhWind(vec4 N){return smoothstep(0.,1.,(uS-23.2-N.w*2.5)/4.5);}
float bhFar(float z){return smoothstep(-330.,-250.,z);}`;
function makeVoyage(){
 if(!R3||BH)return;
 const card=new THREE.PlaneGeometry(2,2),u={uS:{value:0},uF:{value:0},uGo:{value:0},uSp:{value:0},uW:{value:0},uA:{value:0},uC:{value:new THREE.Vector2()},uR:{value:.03},uRo:{value:0},uV:{value:0},uSt:{value:1},uHot:{value:0},uTr:{value:1},uK:{value:1},uIn:{value:0}},hu={value:.06};
 const sky=f=>mat({...BHglass,uniforms:{...common(),...u,uHue:hu,uBp:U3.uBp},vertexShader:BHCV,fragmentShader:`varying vec2 vQ;uniform float uS,uF,uA,uR,uRo,uTr,uBp;${GLSL_LIT}${BHN}${f}`});
 // 1. Falling in. The stars behind the hole follow the lens equation, which draws them out into arcs round its edge.
 const fall=sky(`${BHOLE}${BHRB}
 float st(vec2 b,float n,float o){vec2 g=b*n,i=floor(g);g=g-i-.5;float h=bhH(i+o);vec2 j=vec2(bhH(i+o+3.7),bhH(i+o+9.1))-.5;return step(.6,h)*exp(-dot(g-j*.6,g-j*.6)*mix(420.,160.,h*h))*(h-.35)*2.4;}
 void main(){float C=cos(uRo),S=sin(uRo);vec2 p=mat2(C,-S,S,C)*vQ/uR;float r=length(p);vec2 b=p*(1.-1./max(r*r,1.))*uR;
  vec4 h=bhole(p);vec3 c=(vec3(.62,.72,1.)*st(b,17.,0.)+vec3(1.,.8,.6)*st(b,9.,31.)*.9)*step(1.,r)*uA+(rb(b,7.,5.)+rb(b,4.,57.)*.8)*step(1.,r)*SS(0.,.5,uF);
  float l=log(max(r,.2)),n=bhP(vec2(atan(p.y,p.x)/TAU*24.+l*8.,l*3.+uT*1.1),24.);c+=bhHeat(.45)*pow(n,4.)*.35*SS(1.2,2.4,r)*(1.-SS(3.,9.,r));
  float fd=1.-SS(2.3,3.,uF),a=max(uA,h.a*fd);
  c=(h.rgb+c*(1.-h.a))*fd;gl_FragColor=vec4(c,max(a,min(1.,max(c.r,max(c.g,c.b)))));}`);
 // 2. The end of time. Long light on the walls of a dark throat turns from blue to red, thins out and stops.
 const tun=sky(`void main(){float s=uS,age=clamp((s-3.)/9.5,0.,1.),in1=SS(2.9,4.2,s);vec2 q=vQ;float r=length(q)+.002,a=atan(q.y,q.x)/TAU,d=.42/r;
  a+=.035*uTr*sin(d*.35+uT*.25);vec3 k=mix(mix(vec3(.55,.68,1.),vec3(1.,.56,.24),SS(0.,.42,age)),vec3(.8,.09,.03),SS(.35,.85,age)),c=vec3(0.);
  float go=uT*1.1;
  // walls: threads of old light, drawn out more and more
  float str=mix(.9,.16,age),w=bhP(vec2(a*20.+d*.2,(d+go)*str),20.)*.6+bhP(vec2(a*64.-d*.3,(d+go)*str*1.7+4.),64.)*.4;
  float ribs=.7+.3*sin((d+go)*2.4+w*3.);c+=k*pow(w,3.)*1.7*ribs*SS(.04,.4,r)*(1.-SS(.62,1.,age))*(.8+.35*uBeat);
  // the stars, streaming outwards; each one has its own hour to die
  for(int i=0;i<3;i++){float f=float(i),N=34.+f*26.,x=a*N+f*.37,id=mod(floor(x),N),h=bhH(vec2(id,f*17.+3.)),v=.34/r+go*(.35+.4*h)+h*17.,sg=floor(v),t=v-sg,h2=bhH(vec2(id+f*71.,sg));
   float on=step(.42+.1*f,h2)*(1.-SS(0.,.5,s-3.8-8.2*bhH(vec2(h2*91.,id)))),L=mix(.25,.95,age);
   float dx=(fract(x)-.5)*TAU/N*r,wd=(.0012+.0045*min(r,1.))*(1.-.6*t/L)*(1.-.4*age);
   c+=(k*.75+.2*(1.-age))*on*(1.-SS(wd*.35,wd+.0012,abs(dx)))*(1.-SS(L*.3,L,t))*SS(0.,.03,t)*SS(.03,.16,r)*(1.-.35*age);}
  // far stars in the mouth of the throat go out one by one with a last red flicker
  for(int i=0;i<2;i++){float f=float(i);vec2 g=q*(9.+f*8.),I2=floor(g);g=g-I2-.5;float h=bhH(I2+f*40.),dl=s-4.-8.*bhH(I2+f*40.+5.);vec2 j=vec2(bhH(I2+f+1.3),bhH(I2+f+7.9))-.5;
   float e=dot(g-j*.7,g-j*.7);c+=mix(k,vec3(1.,.2,.06),SS(-.9,0.,dl))*step(.62,h)*(exp(-e*700.)*1.3+.22*exp(-e*70.))*(1.-SS(0.,.6,dl))*(.6+.9*exp(-dl*dl*7.));}
  // embers
  {vec2 g=vec2(a*16.,log(r)*3.-uT*.3),I2=floor(g);float h=bhH(vec2(mod(I2.x,16.),I2.y));g=g-I2-.5+vec2(sin(uT*.8+h*40.),cos(uT*.6+h*20.))*.22;float dl=s-8.-4.6*bhH(vec2(h*50.,3.));
   c+=vec3(1.,.27,.06)*step(.55,h)*exp(-dot(g,g)*mix(200.,90.,h))*(.55+.45*sin(uT*3.+h*60.))*SS(5.,8.,s)*(1.-SS(0.,.9,dl))*SS(.02,.1,r);}
  c*=in1*(1.-SS(12.1,12.9,s));gl_FragColor=vec4(min(c,vec3(.95)),uA);}`);
 // 3. One point, the burst, and the plasma that cools around you afterwards.
 const bang=sky(`void main(){float s=uS;vec2 q=vQ;float r=length(q)+.0005,a=atan(q.y,q.x)/TAU;vec3 c=vec3(0.);
  if(s<17.){float b=SS(13.2,14.6,s)*(1.-SS(15.6,16.6,s)),pw=.7+.3*sin(s*5.);c+=(vec3(1.,.95,.85)*exp(-r*r*90000.)+vec3(.9,.62,.3)*(.0035/(r+.004))*pw*exp(-r*9.)*.7)*b;}
  if(s>14.9&&s<25.){float x=s-15.,Rb=.02+.10*x+.42*x*x,z=r/Rb,cool=clamp((s-15.)/8.5,0.,1.);
   // a ball of plasma seen from outside, later from within: noise runs outwards and closes round
   float bl=z<1.?asin(min(z,.999))/1.5708:1.,l=log(r+.03),nz=bhP(vec2(a*14.+sin(l*3.)*.6,l*3.-x*1.5),14.)*.5+bhP(vec2(a*37.,l*7.-x*2.3),37.)*.3+bhP(vec2(a*80.,l*13.-x*3.1),80.)*.2;
   nz=mix(.42,nz,SS(.02,.22,r+max(0.,1.-x)));float ridge=1.-abs(nz*2.-1.);ridge*=ridge;ridge*=ridge;
   float in0=1.-SS(.86,1.04,z+nz*.12),heat=(1.-cool)*(.38+.62*nz)+.3*ridge*(1.-cool);
   float lum=in0*(.10+.6*nz*nz+.95*ridge+.34*pow(bl,5.)*SS(5.5,2.5,x))*(1.-SS(3.2,9.2,x)*.985)*SS(9.9,7.,x);
   c+=bhHeat(clamp(heat*1.4,0.,1.))*lum*mix(.92,.5,SS(1.6,4.5,x));
   c+=vec3(1.,.84,.55)*exp(-r*r/(.004+.05*x*x))*SS(0.,.4,x)*(1.-SS(1.4,3.6,x))*.55;
   // shock rings, each a thin hot line with a soft wake
   for(int i=0;i<4;i++){float f=float(i),R2=Rb*(1.25+f*.42)-f*.05,w=.006+R2*.022,e=(r-R2*(1.+.03*(nz-.5)))/w;
    c+=mix(vec3(1.,.74,.36),vec3(.5,.62,1.),f*.28)*(exp(-e*e)+.22*exp(-max(-e,0.)*.25)*step(e,0.))*(.55-.1*f)*step(0.,R2)*(1.-SS(1.6+f*.2,3.2,x))*SS(.1,.6,x);}
  }
  // what is left: a faint, slow, dark haze
  if(s>19.){float n=bhP(q*2.3+vec2(uT*.02,3.),999.)*.6+bhP(q*5.1-uT*.03+20.,999.)*.4;c+=mix(vec3(.10,.03,.05),vec3(.03,.045,.10),SS(22.,28.,s))*n*n*SS(19.,23.,s);}
  c=c/(1.+.22*c);gl_FragColor=vec4(c,uA);}`);
 const ins=sky(INSIDE);
 const o=new THREE.Mesh(card,fall);o.frustumCulled=false;o.renderOrder=-5;

 /* Galaxies: placed round the way ahead, never on it. */
 const NG=24,G=[],N=[];for(let i=0;i<NG;i++){const a=i*2.399+.5,f=(i*7%NG)/NG,R=33+46*f+rnd(0,8);G.push([cos(a)*R*1.15,sin(a)*R*.8-2,i/NG*360,17+random()*8+f*12]);N.push([rnd(.55,1.4)*(i%2?1:-1),rnd(-1,1),(i%3?1:-1)*rnd(.8,1.4),random()])}
 const quad=instanced(card,NG,i=>G[i],4),n4=new Float32Array(NG*4);N.forEach((v,i)=>n4.set(v,i*4));quad.setAttribute('aN',new THREE.InstancedBufferAttribute(n4,4));
 const gm=mat({...BHglass,side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`attribute vec4 aI,aN;varying vec2 vU;varying float vB,vM,vH;${BHGAL}
  void main(){vec3 g=bhC(aI);vU=position.xy;vM=bhWind(aN);vH=aN.w;vec4 p=viewMatrix*vec4(g+bhTilt(vec3(position.x,0.,position.y)*aI.w*1.15,aN),1.);vB=uW*vM*bhFar(g.z)*smoothstep(6.,26.,-p.z);
   float C=cos(uSp*aN.z),S=sin(uSp*aN.z);vU=mat2(C,-S,S,C)*vU;gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.9997;if(vB<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 vU;varying float vB,vM,vH;${GLSL_LIT}${BHN}void main(){float r=length(vU);if(r>=1.)discard;float a=atan(vU.y,vU.x),h=a+3.1*vM*log(r+.09),t=h/TAU;
   float n=bhP(vec2(t*14.,r*7.+vH*9.),14.)*.6+bhP(vec2(t*40.,r*19.),40.)*.4,ph=2.*h+(n-.5)*2.2,arm=.5+.5*cos(ph);arm*=arm;
   float lane=pow(.5+.5*cos(ph+1.25),5.)*SS(.06,.2,r)*(1.-SS(.6,.95,r))*SS(.25,.6,n),ds=exp(-r*3.)*(.10+1.05*arm*(.4+n))*SS(1.,.6,r);
   vec3 warm=vec3(1.,.70,.40),c=mix(warm,mix(vec3(.42,.58,1.),vec3(.66,.6,.95),vH),SS(.05,.42,r))*ds;
   c+=vec3(.95,.25,.4)*SS(.66,.8,n)*arm*ds*1.1;c*=1.-.93*lane;c+=warm*(.85*exp(-r*r*170.)+.36*exp(-r*10.))*(1.-.5*lane);
   c*=vB*(.95+.2*uBeat);gl_FragColor=vec4(c,clamp((ds*.6+lane*.5*exp(-r*2.)+exp(-r*r*90.)*.8)*vB,0.,1.));}`});
 const gal=new THREE.Mesh(quad,gm);gal.frustumCulled=false;gal.renderOrder=-4;

 /* The matter of the universe. Every point has three homes: in the burst, on a filament between two galaxies, in a spiral arm. */
 const NP=7000,A={position:[],aE:[],aG:[],aN:[],aR:[]},gs=()=>(random()+random()+random()-1.5)/1.5;
 const near=G.map((g,i)=>G.map((q,j)=>{const z=((q[2]-g[2]+540)%360)-180;return[hypot(q[0]-g[0],q[1]-g[1],z*.9),j,z]}).filter(q=>q[1]!=i).sort((a,b)=>a[0]-b[0]).slice(0,3));
 for(let i=0;i<NP;i++){const k=i%NG,g=G[k],b=near[k][floor(random()*3)],q=G[b[1]],gas=random()<.24?1:0;
  {const z=rnd(-1,1),a=random()*TAU,s=Math.sqrt(1-z*z),R=.25+.75*random()**.4;A.position.push(cos(a)*s*R,sin(a)*s*R,z*R)}
  // filaments sag, fray into two or three strands, and thicken towards the knots
  {const t=random()**1.25*.55,sd=(floor(random()*3)-1)*sin(t*PI)*3.4,w=(.8+2.8*(1-t)**7)*(gas?1.3:1),wx=sin(t*7+k)*4*sin(t*PI),wy=cos(t*6+k*2)*4*sin(t*PI)-6*sin(t*PI);
   A.aE.push((q[0]-g[0])*t+wx+sd+gs()*w,(q[1]-g[1])*t+wy+sd*.6+gs()*w,b[2]*t+gs()*w*1.6)}
  A.aG.push(...g);A.aN.push(...N[k]);
  const core=random()<.2,r=core?random()**1.6*.2:.08+random()**.8*.98;A.aR.push(r,floor(random()*2)*PI+gs()*(core?3:.5),gs()*(core?.12*(1-r*4):.025),gas+random()*.999)}
 const pg=new THREE.BufferGeometry();for(const k in A)pg.setAttribute(k,new THREE.Float32BufferAttribute(A[k],k=='position'||k=='aE'?3:4));
 const pm=mat({...BHglass,blending:THREE.AdditiveBlending,uniforms:{...common(),...u,uPx:U3.uPx},vertexShader:`attribute vec3 aE;attribute vec4 aG,aN,aR;uniform float uPx,uBeat,uT;varying vec3 vC;varying float vS;${BHGAL}${BHN}
  void main(){float h=fract(aR.w),gas=floor(aR.w),t=uS,wd=bhWind(aN),m=SS(17.2+h*1.4,22.+h*1.4,t);vec3 g=bhC(aG);
   float x=max(0.,t-15.),R=.02+.10*x+.42*x*x;R=155.*R/(1.+R*.3);vec3 b=vec3(0.,9.,-150.)+position*R;b.xy+=vec2(sin(position.z*9.+x),cos(position.x*9.+x))*x*1.5;
   // The arms start out straight and wind themselves up while the filaments fall in.
   float an=aR.y-3.1*wd*log(aR.x+.09)+uSp*aN.z,k=aR.x*aG.w*1.15;vec3 sp=bhTilt(vec3(cos(an)*k,aR.z*aG.w,sin(an)*k),aN);
   float C=cos((1.-wd)*2.*wd*aN.z*2.),S=sin((1.-wd)*2.*wd*aN.z*2.);vec3 e=aE;e.xz=mat2(C,-S,S,C)*e.xz;
   vec3 p=mix(b,g+mix(e,sp,wd),m);vec4 v=viewMatrix*vec4(p,1.);float D=max(-v.z,.1);
   float hot=1.-SS(15.4,23.+h*1.5,t),ig=20.6+h*7.,on=SS(ig,ig+.5,t),fl=exp(-pow((t-ig-.4)*2.6,2.));
   vec3 star=mix(vec3(.5,.68,1.),mix(vec3(1.,.72,.42),h<.12?vec3(1.,.4,.45):vec3(.62,.74,1.),SS(.08,.35,aR.x)),wd);
   vec3 gc=mix(vec3(.50,.15,.17),mix(vec3(.6,.4,.28),h<.3?vec3(.6,.16,.3):vec3(.24,.32,.62),SS(.1,.4,aR.x)),wd)*mix(.42,.17,wd)*SS(18.5,22.,t);
   vC=bhHeat(hot*(.75+.4*h))*(.85-.55*gas)*SS(15.,15.5,t)*mix(.3,1.,SS(15.4,17.,t))+(gas>.5?gc:star*(on*(.38+.6*h*h)+fl*1.1)+gc*.55*(1.-on));
   float s=gas>.5?mix(7.,9.,h):(.75+1.2*h*h*h+fl*1.2+hot*.7)*mix(1.,.62,wd);
   gl_PointSize=clamp(uPx*s*62./D,1.2,gas>.5?46.:mix(8.,5.,wd));vS=gas;vC*=(1.+uBeat*.2)*uW*mix(1.,bhFar(g.z),m)*smoothstep(4.,16.,D)*(gas>.5?min(1.,D/60.):1.);
   gl_Position=projectionMatrix*v;gl_Position.z=gl_Position.w*.9996;if(v.z>-1.||t<15.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 vC;varying float vS;void main(){float r=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-r);k=vS>.5?k*k*.55:min(1.,k*k*2.2);vec3 c=vC*k;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`});
 const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=-3;

 /* The shield: a ball of glass cells. Every corner of the ball's triangles is the middle of one six-sided cell. */
 const sg=new THREE.IcosahedronGeometry(1,4),sp=sg.attributes.position,ab=[],ah=[],q3=(i)=>{const v=sin(sp.getX(i)*127.1+sp.getY(i)*311.7+sp.getZ(i)*74.7)*4375.85;return abs(v-floor(v+.0001))};
 for(let i=0;i<sp.count;i+=3){const h=[q3(i),q3(i+1),q3(i+2)];for(let j=0;j<3;j++){ab.push(j==0?1:0,j==1?1:0,j==2?1:0);ah.push(...h)}}
 sg.setAttribute('aB',new THREE.Float32BufferAttribute(ab,3));sg.setAttribute('aH',new THREE.Float32BufferAttribute(ah,3));
 const su={uK:{value:0},uHit:{value:0},uD:{value:V3(0,.5,-1).normalize()}},sm=mat({...BHglass,blending:THREE.AdditiveBlending,uniforms:{...common(),...su},
 vertexShader:`attribute vec3 aB,aH;uniform float uT,uHit;uniform vec3 uD;varying vec3 vB,vH,vN,vO,vP;void main(){vB=aB;vH=aH;vO=normalize(position);float a=acos(clamp(dot(vO,uD),-1.,1.));
  vec3 q=vO*(1.+.012*sin(uT*2.+vO.y*5.)+uHit*.05*sin(a*9.-(1.-uHit)*14.)*exp(-a*.7));vN=normalMatrix*vO;vec4 p=modelViewMatrix*vec4(q,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vB,vH,vN,vO,vP;uniform float uK,uHit;uniform vec3 uD;${GLSL_LIT}void main(){vec3 n=normalize(vN),v=normalize(-vP);float f=1.-abs(dot(n,v)),rim=f*f*f;
  // the nearest corner owns this spot; the border is where two are equally near
  float m1=max(vB.x,max(vB.y,vB.z)),m0=min(vB.x,min(vB.y,vB.z)),e=m1-(1.-m1-m0),w=fwidth(e),h=vB.x==m1?vH.x:vB.y==m1?vH.y:vH.z;
  float ln=1.-smoothstep(.03,.05+w*1.5,e),gl=1.-smoothstep(0.,.45,e),a=acos(clamp(dot(normalize(vO),uD),-1.,1.));
  float wv=exp(-pow((a-(1.-uHit)*3.)*3.2,2.))*uHit,sp=exp(-a*a*5.)*uHit*uHit,tw=pow(.5+.5*sin(uT*(.8+h)+h*40.),12.);
  vec3 k=mix(vec3(.30,.58,.95),vec3(.62,.42,1.),.5+.5*sin(vO.y*2.5+uT*.6+f*3.));
  vec3 c=k*(rim*.75+ln*(.05+.5*f*f)+gl*.10*f+tw*.09*(.2+f)+uBeat*rim*.25);
  c+=vec3(1.,.72,.42)*(wv*(ln*.9+gl*.25+.10+h*.15)+sp*(ln*.6+.25));
  c+=vec3(.8,.9,1.)*pow(max(dot(reflect(-normalize(vec3(-.4,.8,.5)),n),v),0.),40.)*.55;c*=uK;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`});
 const shd=new THREE.Mesh(sg,sm);shd.renderOrder=3;shd.visible=false;
 for(const x of[o,gal,pts,shd]){x.visible=false;S3.add(x)}
 BH={u,hu,o,fall,tun,bang,ins,gal,pts,shd,su,h0:0,go:0,sp:0,road:S3.children.find(x=>x.renderOrder==-2)};
 // Build every shader now, so that nothing stutters in the fight.
 const g=new THREE.Group(),w=buildHole();g.add(w.obj);for(const m of[tun,bang,ins])g.add(new THREE.Mesh(card,m));R3.compile(g,cam,S3)}
/* The road turns from black glass to clear glass on the voyage, so that the sky shows through it while its lines stay. k 0..1. */
function BHroad(k){const m=BH.road?.material;if(!m||BH.k===k)return;BH.k=k;
 if(k>0){m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusConstantAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;m.blendAlpha=lerp(.97,.32,k)}
 else m.blending=THREE.NormalBlending}
function drawVoyage(dt,I,t){
 if(!BH)return;if(t==null&&PLC.w.inside>.01)return drawInside(dt,PLC.w.inside);const u=BH.u,on=t!=null&&t<34;
 if(!on&&BHsky<=0){BH.o.visible=BH.gal.visible=BH.pts.visible=false;return BHroad(BHclear)}
 const age=!on?40:t<3&&BHsky>0?40:t;
 if(on&&t>=15){BH.go=(t-15)*7.5+max(0,t-23)**2*1.3;BH.sp=t*.16}else{BH.go=(BH.go+dt*1.3)%360;BH.sp=(BH.sp+dt*.05)%(TAU*50)}
 u.uS.value=age;u.uGo.value=BH.go;u.uSp.value=BH.sp;u.uTr.value=I;
 u.uW.value=!on?.4*BHsky:t<3?.4*BHsky*(1-BHss(0,2,t)):t<15?0:lerp(1,.4,BHss(31,34,t));
 BH.gal.visible=u.uW.value>0&&age>23;BH.pts.visible=u.uW.value>0&&age>=15;
 BH.o.visible=on;BHroad(max(BHclear,on?BHss(1.8,3.2,t)*(1-BHss(31,34,t)):0));
 if(!on)return;
 u.uA.value=1-BHdim(t);BH.o.material=t<3?BH.fall:t<13.1?BH.tun:BH.bang;u.uF.value=t;
 const L=BHlast,D=cam.position.z-L.z,s=BHss(0,2.6,t),sw=BHss(2.5,5,t)*(1-BHss(11,13,t))*I;
 u.uC.value.set(lerp((L.x-cam.position.x)/D,sin(T*.31)*.05*sw,s),lerp((L.y-cam.position.y)/D,.045+cos(T*.23)*.025*sw,s));
 if(t<3){const r0=max(.012,L.s*1.06/D),k=t/3;u.uR.value=r0*(4.2/r0)**(k*k*(1.6-.6*k));u.uV.value=L.v+t*1.2;u.uSt.value=L.st;u.uHot.value=.5*(1-BHss(0,1,t));u.uRo.value=(L.r||0)-t*.08*I;BH.hu.value=L.h}
}
/* A bubble of radius about 2 round (x,y,z). hit 1 is the moment of a blow; let it fall to 0 and the ripple runs round. */
function BHshield(dt,x,y,z,w,hit){
 if(!BH)return;const o=BH.shd,s=BH.su;o.visible=w>.01;if(!o.visible)return;
 hit=clamp(hit||0);if(hit>BH.h0+.2)s.uD.value.set(rnd(-.8,.8),rnd(.2,.9),rnd(-1,.2)).normalize();BH.h0=hit;
 s.uK.value=clamp(w);s.uHit.value=hit;o.position.set(x,y,z);o.rotation.y=T*.12;o.scale.setScalar(2*(.6+.4*BHss(0,1,w))*(1+M.pulse*.02))}
