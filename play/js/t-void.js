/* ---------- THAT WHICH WAITS: the bat in the black hole ----------
   It lives inside the singularity (js/inside.js) and is fought only there. Its wounds stay from one meeting to the next, and its last form can be killed. It hangs in the light, wakes, and
   unfolds; fire only makes it flinch and close its wings (B.near). It is black, all of it, and it has no eyes: you see it where it
   covers the light, by a thin cold edge, and by its needle teeth. Six insect legs carry it. It hunts by sound: rings go out from its
   mouth on the beat.
   Draw calls: the haze behind the body, the shade on the road, the body with head and teeth, the neck, the legs, the wings (2,
   later 4), the small bats round it, the rings, and in the third form an eye in each of the three mouths. */
const VDS=5.0,VDH=[0,.2,-9]; // how big the hole is, and where it hangs
const VDN=`float vdh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vdn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(vdh(i),vdh(i+vec2(1.,0.)),f.x),mix(vdh(i+vec2(0.,1.)),vdh(i+1.),f.x),f.y);}`;
const VDglass={transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide};
let VDg=null,VDu=null,VDm=null;
// Light: only what comes round it from the disk (uC is the hole's middle). It has no colour of its own.
const VDL=`uniform vec3 uC;uniform float uL,uEv;const vec3 COLD=vec3(.66,.74,.86);
vec3 edge(vec3 n,vec3 v,float w){float rim=pow(1.-max(dot(n,v),0.),w),b=smoothstep(-.35,.7,dot(n,normalize(uC-vP)));return mix(mix(COLD,vec3(.90,.88,1.),b*.5),vec3(1.35,1.3,1.25),uEv*.8)*rim*(.10+.75*b+.35*max(n.y,0.))*(.85+uBeat*.3);}`;

/* A limb (legs and neck): position = (along, round, finger or -1). The four joints and the way the foot points come with each instance:
   aA hip+thickness, aB first joint+size of foot, aC second joint+curl, aD ankle+seed, aE a point the foot reaches for+creep. */
const VDLV=`attribute vec4 aA,aB,aC,aD,aE;uniform float uT,uBeat;varying vec3 vP,vN;varying vec4 vK;
vec3 pol(float t){t=clamp(t,0.,1.)*3.;return t<1.?mix(aA.xyz,aB.xyz,t):t<2.?mix(aB.xyz,aC.xyz,t-1.):mix(aC.xyz,aD.xyz,t-2.);}
vec3 D,N,S;float sp,cu;
vec3 fin(float t,float f){float h=aB.w,L=(1.-.13*abs(f-2.2))*h,c=aC.w,go=sin(aE.w-f*1.9)*step(.001,aE.w),w=.10*sin(uT*2.1+f*1.7+aD.w*9.);t=max(t,0.)*4.;vec3 d=D*cos(sp)+S*sin(sp),p=aD.xyz;
 float a0=-.1,a1=-.55*c-.28*go+w,a2=.55*c+w,a3=1.35*c-.25*go+w;
 p+=(d*cos(a0)-N*sin(a0))*min(t,1.)*L*.75;if(t>1.)p+=(d*cos(a1)-N*sin(a1))*min(t-1.,1.)*L*.95;if(t>2.)p+=(d*cos(a2)-N*sin(a2))*min(t-2.,1.)*L*.8;if(t>3.)p+=(d*cos(a3)-N*sin(a3))*min(t-3.,1.)*L*.75;return p;}
void main(){float t=position.x,a=position.y,f=position.z;vec3 c,T;float r,kn;
 if(f<-.5){c=.5*(pol(t-.03)+pol(t+.03));T=normalize(pol(t+.03)-pol(t-.03)+1e-4);kn=abs(fract(t*3.+.5)-.5);kn=exp(-kn*kn*160.);float m=fract(t*3.);
  r=aA.w*mix(1.,.40,t)*(.50+.55*kn+.32*sin(m*3.14159)*(1.-m)*1.4)*(1.+.13*sin(a*3.+t*9.))*(1.+uBeat*.03);vK=vec4(t,kn,0.,step(.001,aE.w));}
 else{D=normalize(aE.xyz-aD.xyz+1e-4);vec3 u=vec3(0.,.6,.8);N=normalize(u-D*dot(u,D)+1e-4);S=cross(D,N);sp=(f-2.)*.27;if(f<.5)sp=-1.05;
  c=.5*(fin(t-.02,f)+fin(t+.02,f));T=normalize(fin(t+.02,f)-fin(t-.02,f)+1e-4);kn=abs(fract(t*4.+.5)-.5);kn=exp(-kn*kn*60.);r=aB.w*.105*mix(1.25,.5,t)*(.62+.6*kn)*smoothstep(1.,.86,t);vK=vec4(1.+t,kn,1.,step(.001,aE.w));}
 vec3 s=normalize(cross(T,vec3(.13,.31,.94))),b=cross(s,T),n=s*cos(a)+b*sin(a);vec4 e=modelViewMatrix*vec4(c+n*r,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const VDLF=`varying vec3 vP,vN;varying vec4 vK;${GLSL_LIT}${VDL}void main(){vec3 n=normalize(vN),v=normalize(-vP);n=normalize(n+vec3(0.,.16,0.)*sin(vK.x*150.+vK.y*4.)*(1.-vK.z));
 gl_FragColor=vec4(vec3(.004,.004,.005)+edge(n,v,3.2)*(.45+.4*vK.y)*uL+COLD*uHurt*.3*pow(1.-max(dot(n,v),0.),2.),1.);}`;

/* The insect legs: thigh, shin and foot, straight and hard, with sharp knees, spines along the inside and a hook at the end.
   position = (along 0..1, round, 0 tube or 1 spine), aS = a spine's root along the leg, its side, its length, how far out on it.
   aA hip+thickness, aB knee, aC ankle, aD tip+seed. */
const VDIV=`attribute vec4 aA,aB,aC,aD,aS;uniform float uT,uBeat;varying vec3 vP,vN;varying vec3 vK;
vec3 pol(float t){t=clamp(t,0.,1.)*3.;vec3 h=vec3(0.,.10*length(aB.xyz-aA.xyz),0.);return t<1.?mix(aA.xyz,aB.xyz,t)+h*sin(t*3.14159):t<2.?mix(aB.xyz,aC.xyz,t-1.):mix(aC.xyz,aD.xyz,t-2.)-vec3(0.,0.,.4)*sin((t-2.)*3.14159);}
float rad(float t){float s=t*3.,m=fract(s),k=abs(fract(s+.5)-.5);float r=s<1.?.34+.52*pow(sin(3.14159*pow(m,.62)),1.4):s<2.?mix(.36,.17,m)+.10*sin(3.14159*pow(m,.5)):.18*pow(1.-m,.75);return (r+.20*exp(-k*k*420.)*step(.1,s)*step(s,2.6)*(s>1.5?.5:1.))*aA.w;}
void main(){bool sp=position.z>.5;float t=sp?aS.x:position.x,a=sp?aS.y:position.y;vec3 c=.5*(pol(t-.008)+pol(t+.008)),T=normalize(pol(t+.012)-pol(t-.012)+1e-4);
 vec3 u=vec3(0.,0.,1.),s=normalize(cross(T,u)+1e-4),b=cross(s,T),n=s*cos(a)+b*sin(a),p;
 if(sp){vec3 d=normalize(n+T*.75),s2=normalize(cross(d,T)),b2=cross(s2,d);float q=position.y;vec3 m=s2*cos(q)+b2*sin(q);p=c+n*rad(t)*.8+d*aS.z*aS.w*aA.w+m*.085*(1.-aS.w)*aA.w;n=m;}
 else p=c+n*rad(t);
 vK=vec3(t,sp?aS.w:0.,position.z);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const VDIF=`varying vec3 vP,vN;varying vec3 vK;${GLSL_LIT}${VDL}void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float s=vK.x*3.;n=normalize(n+vec3(0.,.10,0.)*sin(s*34.)*(1.-vK.z));
 float g=pow(max(dot(reflect(-normalize(vec3(-.4,.8,.45)),n),v),0.),14.)+.5*pow(max(dot(reflect(-normalize(vec3(.8,.3,.4)),n),v),0.),10.);
 vec3 c=vec3(.004,.004,.006)+edge(n,v,2.4)*.95*uL+COLD*(g*.34+vK.y*vK.y*.30)*uL+COLD*uHurt*.3*pow(1.-max(dot(n,v),0.),2.)+shotL(vP,n)*.02;gl_FragColor=vec4(c,1.);}`;
function VDlegGeo(){const p=[],A=[],I=[],n=66,s=8;for(let i=0;i<=n;i++)for(let j=0;j<s;j++){p.push(i/n,j/s*TAU,0);A.push(0,0,0,0)}
 for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*s+j,c=i*s+(j+1)%s;I.push(a,a+s,c,c,a+s,c+s)}
 const spine=(t,a,l)=>{const b=p.length/3;for(const k of[0,1])for(let j=0;j<4;j++){p.push(t,j/4*TAU,1);A.push(t,a,l,k)}for(let j=0;j<4;j++){const q=b+j,w=b+(j+1)%4;I.push(q,q+4,w)}};
 for(let i=0;i<11;i++)for(const e of[-.4,.4])spine(.36+i*.027,PI*.5*0+(i%2?0:PI)+e,.55+.35*(i%3));for(let i=0;i<5;i++)spine(.12+i*.04,(i%2?0:PI)+.3,.5);for(let i=0;i<4;i++)spine(.70+i*.06,(i%2?0:PI),.35);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);return g}

/* A wing: eight rays of four points each, in uP. 0..3 are the long fingers from the wrist, 4 the skin's edge from the elbow, 5 the one along
   the body, 6 the hooked thumb, 7 the arm. Skin is stretched between rays 0 to 5. aK: ray, along, across (or round), 0 skin 1 bone. */
const VDWV=`attribute vec4 aK;uniform vec3 uP[32];uniform vec4 uW;uniform float uT,uBeat;varying vec3 vP,vN;varying vec4 vK;varying float vS;
vec3 pt(int r,float t){t=clamp(t,0.,1.)*3.;int k=int(min(floor(t),2.));return mix(uP[r*4+k],uP[r*4+k+1],t-float(k));}
vec3 ray(int r,float t){return .5*(pt(r,t-.04)+pt(r,t+.04));}
void main(){int r=int(aK.x+.1);float t=aK.y;vec3 p;vK=aK;vS=0.;
 if(aK.w<.5){float s=aK.z,q=sin(s*3.14159),c=pow(q,.75)*(.24+.05*sin(aK.x*2.7));t*=1.-c;vec3 a=ray(r,t),b=ray(r+1,t);p=mix(a,b,s);vec3 T=ray(r,t+.05)-ray(r,t-.05),n=normalize(cross(b-a+1e-4,T+1e-4));
  float wd=length(b-a);p+=n*q*aK.y*wd*(uW.y+.030*sin(uT*3.+aK.y*7.+aK.x*2.+s*5.));vS=q;vN=normalMatrix*n;}
 else{vec3 c=ray(r,t),T=normalize(ray(r,t+.05)-ray(r,t-.05)+1e-4);float k=abs(fract(t*3.+.5)-.5);k=exp(-k*k*130.);float R=r==7?mix(.62,.34,t)*smoothstep(-.06,.14,t)*(1.+.35*sin(min(fract(t*3.)*1.2,1.)*3.14159)):r==6?.42*pow(1.-t,.8)+.012:mix(.19,.035,t);R*=uW.x*(1.+.75*k*step(float(r),5.5)+.35*k*step(6.5,float(r)));
  vec3 s=normalize(cross(T,vec3(.13,.31,.94))),b=cross(s,T),n=s*cos(aK.z)+b*sin(aK.z);p=c+n*R;vN=normalMatrix*n;}
 vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`;
// uW: thickness of the bones, billow, how torn, how strong the edge
const VDWF=`varying vec3 vP,vN;varying vec4 vK;varying float vS;uniform vec4 uW;uniform float uSd;${GLSL_LIT}${VDN}${VDL}
void main(){vec3 v=normalize(-vP);if(vK.w>.5){vec3 n=normalize(vN);float g=sin(vK.y*90.);n=normalize(n+vec3(0.,.12,0.)*g);
  gl_FragColor=vec4(vec3(.003,.003,.004)+edge(n,v,2.8)*(vK.x>5.5&&vK.x<6.5?1.15:.62)*uW.w*uL+COLD*uHurt*.25*pow(1.-max(dot(n,v),0.),2.),1.);return;}
 vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;float s=vK.z,t=vK.y,x=vK.x+s+uSd*7.;
 // the torn edge, and the holes
 float r1=vdn(vec2(x*8.,t*1.5+uSd)),r2=vdn(vec2(x*27.,t*3.));float e=1.-uW.z*vS*(.10+.62*pow(r1,2.2)+.10*r2)-t;
 vec2 q=vec2(x*5.5,t*6.5);float m=vdn(q)*.7+vdn(q*2.7+4.)*.3;float h=(.93-.24*uW.z*smoothstep(.25,.7,t))-m;h=mix(1.,h,smoothstep(.1,.4,vS));float d=min(e*2.2,h);if(d<0.)discard;
 float w=fwidth(d)+.004,ln=smoothstep(w*2.2,w*.6,d);
 // veins: they branch from the bones to the edge
 float vn=abs(vdn(vec2(x*13.+t*2.,t*3.5))-.5),vv=smoothstep(.05,.0,vn)*vS,fold=vdn(vec2(x*30.,t*2.));
 float thin=smoothstep(.15,.9,vS)*smoothstep(.12,.75,t)*(.45+.55*fold)*(1.-vv*.8);
 float gr=1.-max(dot(n,v),0.);vec3 c=vec3(.003,.003,.004)+COLD*(ln*(h<e*2.2?.13:.34)*uW.w+gr*gr*gr*.10+vv*.012)*(.7+.3*uBeat)*uL+COLD*pow(fold,4.)*.045*max(n.y+.3,0.)*uL;
 c+=shotL(vP,n)*.008+COLD*uHurt*.07*(1.-thin);gl_FragColor=vec4(c,1.-.20*thin);}`;
function VDwingGeo(){const p=[],K=[],I=[],n=26,m=12;for(let r=0;r<5;r++){const b=K.length/4;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)K.push(r,i/n,j/m,0);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j,c=a+m+1;I.push(a,c,a+1,a+1,c,c+1)}}
 for(const r of[0,1,2,3,6,7]){const b=K.length/4,N=24,S=7;for(let i=0;i<=N;i++)for(let j=0;j<S;j++)K.push(r,i/N,j/S*TAU,1);for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=b+i*S+j,c=b+i*S+(j+1)%S;I.push(a,a+S,c,c,a+S,c+S)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(K.length/4*3),3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,4));g.setIndex(I);return g}
function VDwing(sd,o=.5){const P=Array.from({length:32},()=>V3(0,0,0)),W4=new THREE.Vector4(1,.1,.5,1),m=mat({transparent:true,premultipliedAlpha:true,side:THREE.DoubleSide,uniforms:{...common(),...VDu,uP:{value:P},uW:{value:W4},uSd:{value:sd}},vertexShader:VDWV,fragmentShader:VDWF}),obj=VDmesh(VDg.wing,m,o);return{obj,P,w:W4,m}}

/* Body and head in one piece. Body in its own units; the head is modelled about 1 high and put in place by uM.
   aM: jaw, inside of the mouth, kind (0 trunk, 1 its fur, 2 head, 3 ear, 4 leaf on the nose, 5 fur of the head, 6 tooth), along or side. */
const VDBV=`attribute vec4 aM;uniform mat4 uM;uniform vec4 uJ,uE;uniform float uT,uBeat;varying vec3 vP,vN,vO;varying vec4 vM;
void main(){vec3 p=position,n=normal;vO=p;vM=aM;float o=uJ.x;
 if(aM.z>1.5){
  if(aM.z>2.5&&aM.z<3.5){float sd=sign(aM.w),a=(sd>0.?uE.x:uE.y),y=(sd>0.?uE.w:uE.w);vec3 c=vec3(sd*.30,.34,-.05);p-=c;p.y*=uE.z;p.xz*=.4+.6*uE.z;float A=a*sd,C=cos(A),S=sin(A);p.xy=mat2(C,-S,S,C)*p.xy;n.xy=mat2(C,-S,S,C)*n.xy;C=cos(y);S=sin(y);p.yz=mat2(C,S,-S,C)*p.yz;n.yz=mat2(C,S,-S,C)*n.yz;p+=c;}
  else{p.y-=o*.78*aM.x;p.z-=o*(.16*aM.x+.55*aM.y);p.y+=o*.07*smoothstep(-.3,-.1,position.y)*smoothstep(.3,.7,position.z)*(1.-aM.x);p.x*=1.-o*.10*aM.x;if(aM.z>4.5&&aM.z<5.5)p+=vec3(sin(uT*2.+position.x*9.),0.,cos(uT*1.7+position.y*9.))*.015*aM.w;p*=uJ.y;}
  p=(uM*vec4(p,1.)).xyz;n=mat3(uM)*n;}
 else{float b=1.+.018*sin(uT*1.6)+uBeat*.012;p.xz*=b;if(aM.z>.5)p+=vec3(sin(uT*1.9+position.y*3.),0.,cos(uT*1.6+position.x*4.))*.07*aM.w;p=mix(p,vec3(0.,uJ.w,-7.),uJ.z);}
 vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const VDBF=`varying vec3 vP,vN,vO;varying vec4 vM;uniform vec4 uJ;${GLSL_LIT}${VDN}${VDL}
void main(){vec3 n=normalize(vN),v=normalize(-vP);float in2=step(1.5,vM.z)*step(vM.z,2.5)*(gl_FrontFacing?0.:1.);if(dot(n,v)<0.)n=-n;float far=1.-smoothstep(.02,.08,fwidth(vO.y)),K=vM.z,hg=0.,key=0.,rw=3.4,rk=.5;
 if(K>5.5){float g=pow(max(dot(reflect(-normalize(vec3(-.4,.7,.55)),n),v),0.),12.);gl_FragColor=vec4((COLD*(.10+1.05*smoothstep(0.,.5,vM.w))*(.55+.45*max(dot(n,normalize(vec3(-.4,.5,.75))),0.))+vec3(.9)*g*.5)*uL,1.);return;}
 if(K<.5){hg=(vdn(vO.xy*vec2(7.,1.6))-.5)*.5+sin(vO.y*5.+abs(vO.x)*2.4)*.10;key=.028;rk=.30;}
 else if(K<1.5||K>4.5){rk=.30*vM.w+.05;rw=1.8;key=.02*vM.w;}
 else if(K<2.5){vec2 q=vO.xy;vec2 m=vec2(q.x,q.y+.25);float am=atan(m.x,m.y),r=length(m*vec2(1.,1.3));
  hg=(sin(r*46.+vdn(q*6.)*4.)*.16*smoothstep(.85,.3,r)+sin(am*22.+vdn(q*8.)*5.)*.34*smoothstep(.75,.25,r)+(vdn(q*vec2(34.,15.))-.5)*.5);key=.27;rk=.85;}
 else if(K<3.5){hg=sin(vO.y*34.+abs(vO.x)*9.)*.6;key=.11;rk=1.05;rw=2.6;}
 else{hg=sin(abs(vO.x)*60.)*.2;key=.25;rk=.95;}
 n=normalize(n+vec3(dFdx(hg),dFdy(hg),0.)*1.3*far);
 float a=pow(max(dot(n,normalize(vec3(-.45,.72,.50))),0.),2.),b=pow(max(dot(n,normalize(vec3(.75,.15,.25))),0.),3.);
 vec3 c=vec3(.003,.003,.004)+COLD*key*(a+.5*b)*uL+edge(n,v,rw)*rk*uL+shotL(vP,n)*.010+COLD*uHurt*.2*pow(1.-max(dot(n,v),0.),2.);
 c*=(1.-vM.y)*(1.-in2);c*=mix(1.,.55,step(4.5,K));
 // changed: the skin has torn, and the light it swallowed shows through
 if(uEv>.01&&K<5.){vec2 q=K<1.5?vO.xy*vec2(.9,.7):vO.xy*vec2(5.,4.);float a2=abs(vdn(q*1.7+3.)-.5)+.35*abs(vdn(q*4.6)-.5),cr=1.-smoothstep(.0,.085,a2),gl=1.-smoothstep(.0,.26,a2);c+=uEv*(vec3(1.,.97,.92)*cr*(.8+.8*uBeat)+vec3(.55,.45,.85)*gl*gl*.30)*(.35+.65*max(dot(n,v),0.));c+=uEv*vec3(1.,.95,.9)*(vM.y*.35+in2*.25)*(.6+.6*uBeat)*(1.-.88*smoothstep(.75,1.1,uJ.x));}
 gl_FragColor=vec4(c,1.);}`;
// the head: a point of the skull for an azimuth and a height, with what the mouth does to it
const VDG=(x,y,a,b,c,d)=>Math.exp(-(((x-a)/c)**2)-((y-b)/d)**2);
function VDskull(a,l){const c=cos(l),f=max(0,cos(a)),X=sin(a)*c,y0=sin(l);let x=X*.50,y=y0*.50,z=cos(a)*c*(f>0?.52:.60);const ax=abs(x),F=f*c;
 x*=1+.16*VDG(0,y,0,-.14,1,.2);z+=F*(.42*VDG(x,y,0,-.17,.21,.17)+.08*VDG(ax,y,.15,.02,.09,.08)-.09*VDG(x,y,0,.17,.05,.14)+.05*VDG(ax,y,.13,-.13,.07,.07)+.10*VDG(x,y,0,-.40,.17,.08)-.07*VDG(ax,y,.33,.02,.08,.16));
 const ym=-.235+1.1*ax*ax,d=y-ym,fr=F>.25&&ax<.40?1:0,wd=Math.sqrt(max(0,1-(ax/.41)**2)),J=clamp((.022-d)/.044),side=clamp((.60-ax)/.3)*(f>0?min(1,F*2.4):0);
 return{p:[x,y,z],j:J*max(fr*wd**.6,side*(1-wd)*.35)*(J>0?1:0),i:fr*clamp((.020-d)/.006)*clamp((d+.030)/.006)*clamp(wd*4)}}
function VDbodyGeo(){const p=[],M=[],I=[],grid=(nu,nv,f)=>{const b=p.length/3;for(let j=0;j<=nu;j++)for(let i=0;i<=nv;i++){const q=f(j/nu,i/nv);p.push(...q[0]);M.push(...q[1])}for(let j=0;j<nu;j++)for(let i=0;i<nv;i++){const a=b+j*(nv+1)+i,c=a+nv+1;I.push(a,c,a+1,a+1,c,c+1)}};
 let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R();
 // the trunk: a hump with the shoulders in it, a deep keeled chest, a small belly
 const T=[[1.5,.02],[1.3,1.0],[.8,2.1],[.1,2.8],[-.8,2.85],[-1.8,2.55],[-3,2.1],[-4.2,1.55],[-5.4,1.1],[-6.4,.7],[-6.9,.02]],trunk=(t,a)=>{const k=clamp(t,0,.9999)*10,i=floor(k),f=k-i,s=f*f*(3-2*f),y=lerp(T[i][0],T[i+1][0],f),w=lerp(T[i][1],T[i+1][1],i==0?Math.sqrt(f):i==9?1-(1-Math.sqrt(1-f)):s),z=cos(a);return[sin(a)*w,y,z*w*(z>0?.72+.14*abs(cos(a))**6:.6)-.5]};
 grid(40,36,(t,s)=>[trunk(t,s*TAU-PI),[0,0,0,0]]);
 grid(104,48,(t,s)=>{const k=s*2-1,l=t<.3?lerp(PI/2,.0,t/.3):t<.85?lerp(0,-.68,(t-.3)/.55):lerp(-.68,-PI/2,(t-.85)/.15),q=VDskull(Math.sign(k)*abs(k)**1.35*PI,l);return[q.p,[q.j,q.i,2,0]]});
 // the ears: tall, cupped, ribbed, with a torn edge
 for(const e of[-1,1]){grid(26,14,(v,s)=>{const u=s*2-1,o=u*e>0?1:0,w=.40*Math.pow(v+.05,.36)*Math.pow(1-v,.80)*1.85*(1-(o?.16*max(0,sin(v*19))*v:0)),x=u*w,y=v*1.30,z=-(1-u*u)*w*.75-v*v*.22+.10;const C=cos(e*.44),S=sin(e*.44),Y=e*.40,x1=x*cos(Y)+z*sin(Y),z1=-x*sin(Y)+z*cos(Y);return[[e*.29+x1*C+y*S,.32-x1*S+y*C,-.02+z1],[0,0,3,e*(.1+v)]]});
  grid(6,3,(v,s)=>{const u=s*2-1,w=.05*(1-v)+.004;return[[e*(.33+v*.14)+u*w,.36+v*.46,.10+v*.04-abs(u)*w*.6],[0,0,3,e*(.1+v)]]})}
 // the leaf on its nose: a horseshoe, and a spear that stands up over the face
 grid(22,12,(v,s)=>{const u=s*2-1,w=.165*VDG(v,0,.16,0,.19,1)+.095*Math.pow(max(0,1-v),.8)*BHss(.2,.5,v)+.002,y=-.20+v*.62;return[[u*w,y,.99-.62*v*v*1.0+.10*u*u*(1-v)-.035*(1-abs(u))+(v>.3?.05:0)],[0,0,4,v]]});
 // teeth: needles, far too long for the mouth. The lower ones go down with the jaw; closed, they stand outside the lips like a cage
 const tooth=(x,up,l,w,inn)=>{const ax=abs(x),wd=Math.sqrt(max(0,1-(ax/.41)**2)),ym=-.235+1.1*ax*ax,q=VDskull(Math.asin(clamp(x/.47,-1,1)),Math.asin(clamp((ym+(up?.03:-.03))*2,-1,1))).p,b=p.length/3,j=up?0:wd**.6,d=up?-1:1,sx=rr(-.05,.05)+x*(up?.10:.35);
  for(let k=0;k<=4;k++){const t=k/4,R=w*(1-t)**.8;for(let i=0;i<5;i++){const a=i/5*TAU;p.push(x+sx*t+cos(a)*R,ym+(up?.028:-.028)+d*l*t,q[2]-inn+.012+(up?.05:.085)*sin(t*2.2)+sin(a)*R);M.push(j,0,6,t)}}
  for(let k=0;k<4;k++)for(let i=0;i<5;i++){const a=b+k*5+i,c=b+k*5+(i+1)%5;I.push(a,a+5,c,c,a+5,c+5)}};
 for(let i=0;i<19;i++){const x=(i-9)/9*.375,m=1-(abs(x)/.41)**2;tooth(x+rr(-.006,.006),1,(.17+.27*m)*(i%2?1:.62)*(abs(i-9)==3?1.5:1),.020,0)}
 for(let i=0;i<18;i++){const x=(i-8.5)/8.5*.355,m=1-(abs(x)/.41)**2;tooth(x+rr(-.006,.006),0,(.17+.25*m)*(i%2?1:.6)*(abs(i-8.5)==4.5?1.55:1),.020,0)}
 for(let i=0;i<13;i++){const x=(i-6)/6*.29;tooth(x+rr(-.01,.01),1,rr(.13,.25),.014,.09);tooth(x+rr(-.01,.01),0,rr(.13,.25),.014,.09)}
 // fur: one dark blade each. On the hump and shoulders it stands up, below it hangs
 const blade=(q,d,l,w,k,j)=>{const b=p.length/3,s=V3(d[1],-d[0],0).normalize().multiplyScalar(w);p.push(q[0]-s.x,q[1]-s.y,q[2],q[0]+s.x,q[1]+s.y,q[2],q[0]+d[0]*l,q[1]+d[1]*l,q[2]+d[2]*l);for(let i=0;i<3;i++)M.push(j,0,k,i>1?1:.12);I.push(b,b+1,b+2)};
 for(let i=0;i<2600;i++){const t=.03+.93*R()**1.15,a=rr(-PI,PI),q=trunk(t,a),up=BHss(.38,.0,t),n=V3(sin(a),0,cos(a)*.8);blade(q,[n.x*.62+rr(-.2,.2),lerp(-.85,.75,up)+rr(-.2,.2),n.z*.5+.1],rr(.35,.95)*(1+.5*up),rr(.03,.07),1,0)}
 for(let i=0;i<1500;i++){const top=i%3==0,a=top?rr(-1.3,1.3):Math.sign(rr(-1,1))*rr(.75,PI),l=top?rr(.62,1.35):rr(-1.1,.8),q=VDskull(a,l),n=V3(q.p[0]*1.3,q.p[1],q.p[2]*.6).normalize();blade(q.p,[n.x*.8+rr(-.2,.2),(top?.55:-.55)+rr(-.25,.25),n.z*.3+(top?0:-.25)],rr(.08,.24)*(top?.8:1.35),rr(.008,.018),5,q.j)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,4));g.setIndex(I);g.computeVertexNormals();
 {const N=g.attributes.normal,P=g.attributes.position;for(let i=0;i<P.count;i++){const k=M[i*4+2];if(k==1||k==5){const v=V3(P.getX(i),k==1?0:P.getY(i),P.getZ(i)+(k==1?.5:0)).normalize();N.setXYZ(i,v.x,v.y,v.z)}}}return g}

/* The small ones. x is out along the wing. One shape, many of them: round the big one, and down the lanes. aB: phase, size, -, - */
function VDbatGeo(){const p=[],I=[],q=(...a)=>{const b=p.length/3;p.push(...a.flat());for(let i=2;i<a.length;i++)I.push(b,b+i-1,b+i)};
 for(const e of[-1,1]){const S=[e*.08,.06,-.02],L=[e*.12,-.12,.32],A=[e*.52,.13,-.20],t1=[e*1.18,.0,.06],t2=[e*.92,-.03,.40],t3=[e*.52,-.04,.46],m1=[e*.90,.02,.17],m2=[e*.66,.01,.27],m3=[e*.32,-.02,.26];
  q(A,t1,m1);q(A,m1,t2);q(A,t2,m2);q(A,m2,t3);q(A,t3,m3);q(S,A,m3);q(S,m3,L);
  q([e*.03,.12,-.20],[e*.11,.12,-.17],[e*.12,.36,-.14]);q([0,.17,-.10],[e*.12,.04,-.10],[0,-.02,-.36]);q([0,.17,-.10],[e*.12,.02,-.08],[0,.03,.42]);q([0,-.11,-.06],[e*.12,.03,-.09],[0,.03,.42]);q([0,-.11,-.06],[0,-.02,-.36],[e*.12,.04,-.10])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);return g}
const VDflap=`vec3 flap(vec3 p,float a){float x=abs(p.x),s=sin(a),w=max(x-.08,0.),o=max(x-.52,0.);p.y+=w*s*.95-o*cos(a)*.7;p.x*=1.-.28*abs(s)*smoothstep(.1,1.,x);return p;}`;
// fast: a handful that dashes down a lane, all in one draw. Black, but every one has a hard cold edge, for they must be seen.
function VDswarm(){VDmake();const n=9,g=instanced(VDg.bat,n,i=>[random(),i?rnd(-1,1):0,i?rnd(0,1):0,random()],4),m=mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu,uK:{value:0},uw:{value:.44}},vertexShader:`attribute vec4 aI;uniform float uT,uK,uw;varying vec3 vP;varying float vx;${VDflap}void main(){float l=aI.z,sz=l<.001?1.25:.55+.4*aI.w;vx=abs(position.x);vec3 p=flap(position,uT*(17.+aI.w*7.)+aI.x*6.28);p.z=-p.z;p*=sz;
   float j=sin(uT*9.+aI.x*30.);p+=vec3(aI.y*uw*(.7+.5*j)*step(.001,l),1.0+(l<.001?.12*j:-.45+1.2*aI.w+.3*sin(uT*7.+aI.x*20.)),-l*7.-step(.001,l)*.8);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP;varying float vx;${GLSL_LIT}${VDL}void main(){${FACE}float f=1.-abs(dot(n,v));gl_FragColor=vec4(vec3(.004)+COLD*(f*f*.6+.14*max(n.y,0.)+.75*smoothstep(.55,1.1,vx)),1.);}`}),obj=VDmesh(g,m,2);
 return{obj,update(k,s){m.uniforms.uw.value=s.w*5.2}}}

/* What comes down the lanes: a wing that walks on its hooked thumb, folded, and drags its skin behind it. */
function VDclaw(){VDmake();const w=VDwing(random()<.5?-1:1,2),e=random()<.5?-1:1,P=w.P,set=(i,x,y,z)=>P[i].set(x*e,y,z);w.w.set(.85,.06,.75,1.7);
 const G6=VDinst(VDg.leg,6,['aA','aB','aC','aD']),lm=mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu,uL:{value:1.7}},vertexShader:VDIV,fragmentShader:VDIF}),lo=VDmesh(G6.g,lm,2),grp=new THREE.Group();grp.add(w.obj,lo);
 return{obj:grp,update(k){const c=k*15,l=max(0,sin(c)),q=.22*cos(c),wy=1.75+l*.8,wz=-1.1+l*.5,R=(r,...a)=>a.forEach((v,j)=>set(r*4+j,...v)),W3=[q*.4,wy,wz];
  R(7,[2.6,3.6+l*.3,-17],[2.2,5.4,-11],[1.5,5.7-l*.7,-6.2],W3);R(6,W3,[q*.3,wy+.55,wz+.85],[0,wy-.35,wz+1.75],[0,.03+l*.5,wz+1.15]);
  for(let i=0;i<4;i++)R(i,W3,[.55-i*.42,wy+1.5-i*.45,wz-2.4],[.9-i*.45,wy+2.2-i*.85,wz-5.6],[1.2-i*.55+.1*sin(c+i),wy+1.8-i*.85,wz-9.5+i*.7]);
  R(4,[1.5,5.7-l*.7,-6.2],[1,3.9,-7],[.6,2.4,-8],[.2,1.0,-9]);R(5,[2.6,3.6+l*.3,-17],[2,2.8,-16],[1.4,2,-15],[1,1,-14]);
  // under it run six legs
  for(let i=0;i<6;i++){const s=i%2?1:-1,r=i>>1,a=c*2.2+(i%2^r%2?PI:0),st=cos(a)*1.3,u=max(0,sin(a))*.9,z=-1.6-r*2.6;VDset(G6,i,'aA',s*.25,1.7,z,.42);VDset(G6,i,'aB',s*1.25,3.1+u*.6-r*.2,z+.5+st*.4,0);VDset(G6,i,'aC',s*1.75,1.0+u,z+1+st*.8,0);VDset(G6,i,'aD',s*1.5,.05+u,z+1.6+st,0)}VDup(G6)}}}

/* The dark, coming down the road: two wings' worth of skin with bones in it and a cold edge, so that you see exactly where it is. */
let VDcg=null;function VDcurtain(){VDcg??=(()=>{const g=new THREE.PlaneGeometry(2,1,48,12);g.translate(0,.5,0);return g})();
 const uW={value:new THREE.Vector4()},m=mat({...VDglass,uniforms:{...common(),uW},vertexShader:`uniform vec4 uW;uniform float uT,uBeat;varying vec2 q;varying float vX;${BEND}
  void main(){float a=(uW.x+position.x*uW.y)*${SPAN},k=position.y,z=max(uW.z-k*k*2.2+.5*sin(position.x*5.+uT*4.)*k,-9.);q=vec2(a,k);vX=(1.-abs(position.x))*uW.y;vec3 B=bendF(z);vec3 S=surf(a+B.z,.05+k*(3.5+uBeat*.3));gl_Position=projectionMatrix*viewMatrix*vec4(roadP(S.xy,max(z,0.)),-z,1.);}`,
  fragmentShader:`varying vec2 q;varying float vX;uniform vec4 uW;uniform float uT,uBeat;${VDN}void main(){float x=q.x*4.6+q.y*.35,f=abs(fract(x)-.5)*2.,n=vdn(vec2(q.x*15.,q.y*2.)),g=vdn(vec2(q.x*40.,q.y*6.));
   float top=.50+.46*pow(f,1.7)-(n*.10+g*.05)-q.y,w=fwidth(top)+.004,k=smoothstep(0.,w,top),e=smoothstep(w*3.5,w,top)*k,side=smoothstep(.035,.012,vX),foot=smoothstep(.055,.0,q.y),bone=smoothstep(.93,.99,f);
   float hl=vdn(vec2(q.x*13.,q.y*7.+3.)),ho=smoothstep(.80,.84,hl)*smoothstep(.2,.4,q.y);vec3 c=vec3(.70,.79,.93)*(e*.55+side*1.1+foot*.95+bone*.07+smoothstep(.74,.80,hl)*(1.-ho)*.18*smoothstep(.2,.4,q.y))*(.8+uBeat*.35);float o=uW.w;gl_FragColor=vec4(c*k*o,k*(.93-.8*ho)*o);}`}),obj=VDmesh(VDcg,m,3);
 return{obj,update(k,s){const go=k<1?DEPTH*(1-k):-(k-1)*16;uW.value.set(s.u,s.w,go,BHss(0,.08,k)*(1-BHss(1.5,2,k)))}}}

/* The shriek: a tunnel of black air with a hard cold edge, and rings that run down it. */
let VDsg=null;function VDshriek(){VDsg??=(()=>{const g=new THREE.PlaneGeometry(1,1,24,64);g.translate(.5,.5,0);return g})();
 const uL2={value:new THREE.Vector4()},uO={value:1},m=mat({...VDglass,uniforms:{...common(),uV:uL2,uO},vertexShader:`uniform vec4 uV;uniform float uT,uBeat;varying vec3 q;${BEND}
  void main(){float k=position.y,z=mix(uV.z,uV.w,k),th=position.x*3.14159,j=1.+.07*sin(z*2.6+uT*34.)+.05*sin(z*.9+uT*21.);q=vec3(position.xy,z);float a=uV.x*${SPAN}+cos(th)*uV.y*${SPAN}*j,h=.08+sin(th)*2.2*j;vec3 B=bendF(max(0.,z));vec3 S=surf(a+B.z,h);gl_Position=projectionMatrix*viewMatrix*vec4(roadP(S.xy,max(0.,z)),-z,1.);}`,
  fragmentShader:`varying vec3 q;uniform float uT,uBeat,uO;${VDN}void main(){float s=abs(q.x*2.-1.),n=vdn(vec2(q.x*7.,q.z*.8+uT*16.));float e=smoothstep(.86,.98,s),r=pow(.5+.5*sin(q.z*1.5+uT*30.+n*1.2),26.),r2=pow(.5+.5*sin(q.z*4.1+uT*41.+n*2.),30.);
   float f=smoothstep(.0,.025,q.y),fr=f*smoothstep(.07,.02,q.y),end=smoothstep(1.,.75,q.y);float a=mix(.45,.90,smoothstep(1.,12.,q.z))*(.9+.1*n);vec3 c=vec3(.72,.81,.95)*(e*1.0+r*.42+r2*.10+fr*.6)*(.8+.3*uBeat);gl_FragColor=vec4(c*f*end*uO,a*f*end*uO);}`}),obj=VDmesh(VDsg,m,3);
 return{obj,update(k,s){const gone=clamp((k-1)*2-1);uL2.value.set(s.x??s.u,s.w*(1-gone*.8),k<1?DEPTH*(1-k):-6,DEPTH);uO.value=1-gone}}}

// A copy of a geometry with its own set of instances that can move. d[name] holds four numbers for each.
function VDinst(src,n,names){const g=new THREE.InstancedBufferGeometry(),d={};g.index=src.index;for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);for(const k of names){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);d[k]=a}g.instanceCount=n;return{g,d,n}}
const VDset=(I,i,k,x,y,z,w)=>{const a=I.d[k].array;i*=4;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=w},VDup=I=>{for(const k in I.d)I.d[k].needsUpdate=true};
const VDmesh=(g,m,o=0)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.renderOrder=o;return x};
function VDmake(){if(VDg)return;
 const p=[],I=[],tub=(n,s,f)=>{const b=p.length/3;for(let i=0;i<=n;i++)for(let j=0;j<s;j++)p.push(i/n,j/s*TAU,f);for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=b+i*s+j,c=b+i*s+(j+1)%s;I.push(a,a+s,c,c,a+s,c+s)}};
 tub(30,7,-1);for(let f=0;f<5;f++)tub(10,5,f);const limb=new THREE.BufferGeometry();limb.setAttribute('position',new THREE.Float32BufferAttribute(p,3));limb.setIndex(I);
 VDg={limb,leg:VDlegGeo(),wing:VDwingGeo(),body:VDbodyGeo(),bat:VDbatGeo()};VDu={uC:{value:V3(0,0,-60)},uL:{value:1},uEv:{value:0}}}

/* The shape of one wing. A: where the points are when it is open, F: folded round the body like a cloak, C: closing over the road.
   Every line is a ray of uP: base, two joints, tip. The body's right side; the left is the mirror. */
const VDpose=(()=>{const S=[1.6,.2,-.6],mk=(E,W,tips,er,br,th,bow)=>{const o=[],L=(a,b,k,c)=>a.map((v,i)=>lerp(v,b[i],k)+c[i]);
  tips.forEach((t,i)=>o.push(W,L(W,t,.36,bow[i]),L(W,t,.72,bow[i].map(v=>v*.75)),t));o.push(E,L(E,er,.35,[.35,0,0]),L(E,er,.7,[.25,0,0]),er);o.push(S,L(S,br,.35,[.9,0,0]),L(S,br,.7,[.5,0,0]),br);
  o.push(W,...th.map(q=>q.map((v,i)=>v+W[i])));o.push(S,L(S,E,.5,[0,.25,0]),E,W);return o};
 const hook=[[-.3,1.1,.8],[-1.0,1.5,1.7],[-1.5,.7,2.1]];
 return{A:mk([6.6,-1.5,-1],[9.4,4.4,-.2],[[17.5,6.3,.2],[24,1.6,1.4],[18,-5.0,.8],[11.8,-7.0,.2]],[6.6,-6.2,-.6],[1.7,-6.2,-.4],hook,[[.2,1.0,0],[1.2,2.0,0],[1.5,.9,.4],[1.1,.2,.4]]),
  F:mk([4.3,-3.4,.4],[3.0,2.6,2.6],[[1.2,-6.0,4.2],[-.3,-7.4,4.0],[1.9,-6.8,3.8],[3.0,-6.2,2.8]],[3.2,-5.8,1.2],[1.5,-6.0,-.4],hook,[[.9,.3,.8],[1.2,.3,.9],[1.3,0,.9],[1.2,0,.6]]),
  C:mk([8,.8,3],[11.5,6.4,7],[[13.5,6,13],[15.5,1.5,17],[14.5,-3.6,14],[12.5,-5.6,9]],[9,-5.6,4],[1.9,-6.2,0],hook,[[1,1.5,0],[2.4,1.6,0],[2.2,.8,0],[1.5,.2,0]])}})();

/* What looks back: a few red points of light, deep in a mouth and at no regular place, other ones in every head. They burn brighter before they fire. */
const VDdots=[[[-.52,.30,.20],[.16,.46,.12],[.44,-.06,.26],[-.12,-.34,.10],[.02,.10,.08]],[[.40,.34,.24],[-.30,.12,.13],[-.46,-.30,.18],[.24,-.40,.09]],[[-.20,.44,.16],[-.50,-.04,.11],[.30,.14,.27],[.10,-.36,.15],[.56,-.30,.08]]];
function VDeye(uM,uJ,i){const D=VDdots[i],u={uM,uJ,uK:{value:0},uFi:{value:0},uLk:{value:new THREE.Vector4()}};const m=VDmesh(new THREE.PlaneGeometry(2,2),mat({...VDglass,uniforms:{...common(),...u},vertexShader:`uniform mat4 uM;uniform vec4 uJ;uniform float uK;varying vec2 q;void main(){q=position.xy*1.5;float o=clamp(uJ.x,.2,1.8);vec4 e=modelViewMatrix*(uM*vec4(q.x*(.40+.06*o),-.24-.44*o+q.y*(.10+.40*o),.62-.05*o,1.));e.z+=.35;gl_Position=projectionMatrix*e;if(uK*uJ.y<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec2 q;uniform vec4 uLk;uniform float uK,uFi,uT,uBeat;void main(){vec3 c=vec3(0.);float A=0.;${D.map(([x,y,s],k)=>`{vec2 e=(q-vec2(${x.toFixed(2)},${y.toFixed(2)})-uLk.xy*${(.05+s*.2).toFixed(3)});float r=length(e)/${(s*.66).toFixed(3)},b=step(.05,fract(uT*${(.13+.05*k).toFixed(2)}+${(k*.37).toFixed(2)}))*(.8+.25*uBeat+1.2*uFi);float d=1.-smoothstep(.62,1.,r);c+=(vec3(1.,.02,.01)*d*1.4+vec3(1.,.55,.40)*(1.-smoothstep(.0,.55,r))*(.55+.6*uFi)+vec3(1.,.02,.01)*exp(-r*.95)*.9)*b;A=max(A,d*min(1.,b));}`).join('')}
  float f=(1.-smoothstep(1.,1.5,length(q)))*min(1.,uK);gl_FragColor=vec4(min(c,vec3(1.4))*f,min(1.,A)*f*.6);}`}),2.6);m.u=u;return m}
function buildVoid(){VDmake();
 const obj=new THREE.Group(),body=new THREE.Group(),hole={obj:new THREE.Group()},hu={uN:{value:0},uD:{value:0},uSt:{value:1}},card=new THREE.PlaneGeometry(2,2),cv2=`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 hole.obj.position.set(VDH[0],VDH[1]-1.8*VDS,VDH[2]);hole.obj.scale.setScalar(VDS);
 // the haze: dust before the hole that the disk lights up. The beast stands black against it, wings and all, and throws its shadow through it
 const haze=VDmesh(card,mat({...VDglass,uniforms:{...common(),...hu},vertexShader:cv2,
  fragmentShader:`varying vec2 q;uniform float uN,uD,uT,uBeat,uBass,uSt;${VDN}void main(){vec2 p=q*vec2(44.,24.);float r=length(p*vec2(.62,1.)),a=atan(p.y,p.x);float n=vdn(p*.16+vec2(uT*.10,-uT*.06))*.6+vdn(p*.42-vec2(uT*.12,0.))*.4;
   float ry=vdn(vec2(cos(a),sin(a))*5.+uT*.08)*vdn(vec2(cos(a),sin(a))*13.-uT*.05);float g=exp(-r*r*.012)*.34+exp(-r*.085)*.40*(.55+.9*n)*(.6+1.3*ry)+smoothstep(1.,.2,length(q))*.13*(.4+n);g*=1.+.12*uBeat+.12*uBass;
   float e=smoothstep(1.,.55,length(q));vec3 c=mix(vec3(.26,.22,.36),vec3(.72,.78,.98),exp(-r*.10))*g*e*(1.-uD*uD)*(.92+.08*uSt);float A=min(1.,g*.55)*e*(1.-uD);gl_FragColor=vec4(c,A*.7);}`}),-.5);haze.scale.set(44,24,1);haze.position.set(0,0,-6.5);
 // the shade: the road's own light goes out, from the far end, and outside the gap when the wings close (uG: lane, half width, how much)
 const rg=new THREE.PlaneGeometry(2.72*WK,1,42,60);rg.translate(0,.5,0);const uG={value:V3(0,1,0)},shade=VDmesh(rg,mat({...VDglass,uniforms:{...common(),...hu,uG},vertexShader:`varying vec2 q;${BEND}void main(){float a=position.x,z=-6.+pow(position.y,1.5)*88.;q=vec2(a/${SPAN},z);vec3 B=bendF(z);vec3 S=surf(a+B.z,.10);gl_Position=projectionMatrix*viewMatrix*vec4(roadP(S.xy,z),-z,1.);}`,
  fragmentShader:`varying vec2 q;uniform float uN,uD,uT;uniform vec3 uG;${VDN}void main(){float n=vdn(vec2(q.x*3.,q.y*.3-uT*1.2))*.6+vdn(vec2(q.x*9.,q.y*.9-uT*2.))*.4;
   float f=smoothstep(52.-26.*uN,66.-24.*uN,q.y+(n-.5)*22.)*(1.-uD);float g=smoothstep(uG.y-.03,uG.y+.10,abs(q.x-uG.x)+(n-.5)*.10)*uG.z;
   float ed=exp(-pow((abs(q.x-uG.x)-uG.y)*16.,2.))*uG.z;float e=1.-smoothstep(1.05,1.5,abs(q.x));float k=max(f*.8,g*.9)*e;gl_FragColor=vec4(vec3(.62,.70,.84)*ed*.30*e,k);}`}),.2);
 // the small ones that live round it
 const sg=instanced(VDg.bat,90,()=>[random(),random(),random(),random()],4),sl=VDmesh(sg,mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu,...hu},vertexShader:`attribute vec4 aI;uniform float uT,uD,uN;varying vec3 vP;varying float vx;${VDflap}void main(){float a=aI.x*6.2832+uT*(.22+.30*aI.y),R=(8.+17.*aI.z)*(1.-uD*uD),s=(.45+.75*aI.w*aI.w)*(1.-uD);vx=abs(position.x);vec3 p=flap(position,uT*(9.+6.*aI.w)+aI.x*40.)*s;
   float b=-a+.3*sin(uT+aI.y*20.);p.xy=mat2(cos(.5),sin(.5),-sin(.5),cos(.5))*p.xy;p.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xz;p+=vec3(cos(a)*R,(aI.y-.35)*13.+sin(a*2.+uT*.7+aI.w*9.)*1.8,sin(a)*R*.42-1.);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec3 vP;varying float vx;${GLSL_LIT}${VDL}void main(){${FACE}gl_FragColor=vec4(vec3(.003)+edge(n,v,2.)*.30,1.);}`}));
 // what it hunts with: rings, thin and without colour, each with a dark line inside, as if the air were bent
 const uQ={value:new THREE.Vector4()},rings=VDmesh(card,mat({...VDglass,uniforms:{...common(),uQ},vertexShader:cv2,fragmentShader:`varying vec2 q;uniform vec4 uQ;uniform float uT;${VDN}void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),n=vdn(vec2(cos(a),sin(a))*2.5+uT*.6)-.5;float x=r+n*.035,l=0.,d=0.;
   for(int i=0;i<4;i++){float f=(uQ.x+float(i))/4.,w=.0022+.0026*f,y=x-pow(f,.8)*.96,k=(1.-f)*smoothstep(0.,.08,f);l+=exp(-y*y/(w*w))*k;y+=.013;d+=exp(-y*y/(w*w*5.))*k;}float ce=smoothstep(.16,.30,r);l*=ce;d*=ce;gl_FragColor=vec4(vec3(.70,.78,.90)*l*.42*uQ.y,min(1.,d*.55+l*.4)*uQ.y);}`}),2.4);
 const LN=['aA','aB','aC','aD','aE'],L=VDinst(VDg.limb,3,LN),lm=VDmesh(L.g,mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu},vertexShader:VDLV,fragmentShader:VDLF})),LG=VDinst(VDg.leg,6,LN.slice(0,4)),lg=VDmesh(LG.g,mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu},vertexShader:VDIV,fragmentShader:VDIF}),1.2),step6=new Float32Array(6);
 const uM={value:new THREE.Matrix4()},uJ={value:new THREE.Vector4(0,1,0,0)},uE={value:new THREE.Vector4(0,0,1,0)},bm=VDmesh(VDg.body,mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu,uM,uJ,uE},vertexShader:VDBV,fragmentShader:VDBF}));
 const wings=[1,-1,1,-1].map((e,i)=>{const w=VDwing(e*(.31+i*.17),i>1?.3:.5);w.e=e;w.b=i>1;w.g=0;w.t=V3(9*e,4,0);w.dl=0;body.add(w.obj);return w});
 // changed, it has three heads. The two others have a neck and a will of their own
 const more=[1,-1].map((e,i)=>{const u={uM:{value:new THREE.Matrix4()},uJ:{value:new THREE.Vector4(0,1,1,0)},uE:{value:new THREE.Vector4(0,0,1,0)}},m=VDmesh(VDg.body,mat({side:THREE.DoubleSide,uniforms:{...common(),...VDu,...u},vertexShader:VDBV,fragmentShader:VDBF}));body.add(m);return{e,i,u,m,rx:0,ry:0,rz:0,tz:0,ty:0,o:0,x:0,y:0,z:0}});
 const eyes=[VDeye(uM,uJ,0),...more.map((H,i)=>VDeye(H.u.uM,H.u.uJ,i+1))];let eyeK=0,big3=0;body.add(...eyes);
 body.add(lm,lg,bm,sl,rings);obj.add(haze,shade,body);
 const h={x:0,y:-1,z:3.4,rx:0,ry:0,rz:0,tx:0,ty:0,tz:0,o:0,er:0,el:0,ar:0,al:0},Q=new THREE.Quaternion(),Eu=new THREE.Euler(),p1=V3(0,0,0),s1=V3(1,1,1),W3=V3(0,0,0);
 let was=-1,lt=T,near=0,rec=0,st=1,gap=0,cry=0,lunge=0,call=0,ringK=0,sore=0,calm=0,fl0=0;
 return{obj,update(t,b,hue,hurt,B){B??={near:0,st:[],stage:1,dying:0,shift:0,t:9};const dt=clamp(T-lt,0,.1),ph=G.ph||T*2,n=floor(ph),f=ph-n,dy=clamp(B.dying||0),ST=B.st||[];lt=T;const ez=k=>1-Math.exp(-dt*k),port=!FLAT,ev=!!B.ev,e3=B.ev>1;VDu.uEv.value=ev?1:0;big3=lerp(big3,e3?1:0,ez(e3?1.1:9));eyeK=lerp(eyeK,e3?1-BHss(.3,.6,dy):0,ez(3));
  if(B.t<.2){near=0;st=1;for(const w of wings)w.dl=w.g=0}
  st=lerp(st,B.stage||1,min(1,dt*1.5));if(B.flash>.3){sore+=dt;if(sore>1.1&&T>calm){sore=0;calm=T+3.2;fl0=T+.55}}else sore=max(0,sore-dt*.4);if(calm>T+9)calm=0;rec=lerp(rec,fl0>T&&fl0<T+1?1:B.flash>.3?.10:0,ez(fl0>T?11:2.4)); // fire makes it flinch: now and then it shuts its wings and turns its face away
  near=lerp(near,1-(1-(B.near||0))*(1-.38*clamp(1-(B.left??72)/72)),min(1,dt*6)); // fire holds it back, but every beat it has come a little closer
  const big=(port?1.3:1)*titanS();obj.scale.setScalar(big);
  // the entrance: the hole opens, and something hangs in it, head down, shut in its wings. It drops, turns over, and opens them.
  const B0=B.t??9;obj.position.y+=(1-min(1,B0*.55))**2*B.def?.h*2.2||0;const wake=BHss(1.5,2.7,B0),open0=BHss(2.0,3.9,B0),born=BHss(0,.9,B0),hang=1-wake;
  const bite=clamp(B.bite||0),nk=near*near*(3-2*near),pull=BHss(.10,.80,dy),sh=B.shift>0?sin(B.shift*41)*.25:0;
  hu.uN.value=nk;hu.uD.value=max(dy,1-born);hu.uSt.value=st;VDu.uL.value=(1+.12*(st-1))*(1-dy*.3);
  const hk=(dy>.88?max(.02,1-((dy-.88)/.12)**2):1+dy*.12)*max(.02,born),hs=VDS*hk*(1+.05*nk);hole.obj.scale.setScalar(hs);hole.obj.position.y=VDH[1]-1.8*hs;
  const bs=(ev?1.16+.26*big3:1)*(1+.10*nk+.05*(st-1))*(1+M.bass*.012);body.position.set(sin(ph*PI/16)*.6+sh,.3-1.0*nk+hang*1.6+sin(ph*PI/4)*.25*(1-dy),nk*15*(1-pull)-rec*1.6);body.rotation.z=hang*PI+sin(ph*PI/16)*.03;body.scale.setScalar(bs);
  VDu.uC.value.copy(hole.obj.position).multiplyScalar(big).add(obj.position);VDu.uC.value.y+=1.8*hs*big;BHin.x=VDu.uC.value.x;BHin.y=VDu.uC.value.y;BHin.z=VDu.uC.value.z;BHin.r=10.5*big*hk*(1+.05*nk);BHin.k=1-BHss(.55,1,dy);VDu.uC.value.applyMatrix4(cam.matrixWorldInverse);
  for(const w of wings)w.m.uniforms.uHurt.value=hurt*.4;bm.material.uniforms.uHurt.value=lm.material.uniforms.uHurt.value=lg.material.uniforms.uHurt.value=hurt*.4;
  // what it is doing
  const claws=ST.filter(s=>s.hand&&s.p>=0&&s.p<2.2),scr=ST.find(s=>s.cry&&s.p>=0&&!s.dead),wall=ST.find(s=>s.wall&&s.p>=0&&s.p<2.3),wh=ST.some(s=>s.ghost&&s.p>=0&&s.p<2);
  gap=lerp(gap,wall?1:0,ez(wall?3:5));if(wall)uG.value.set(wall.wall[0],wall.wall[1],0);uG.value.z=gap;cry=lerp(cry,scr?scr.p<1?.45*BHss(0,.8,scr.p):1.15:0,ez(scr&&scr.p>=1?16:4));lunge=lerp(lunge,bite>.35?1:0,ez(14));
  // wings. They beat once in four beats, heavily; the tips come after the arms.
  const beatA=ph*PI/2,fa=clamp(.5*rec+(1-open0)+.22*(B.stage<2?1:0)*(1-gap),0,1);
  for(const w of wings){const e=w.e,A=VDpose.A,F=VDpose.F,C=VDpose.C,on=w.b?B.stage>2||ev?1:0:1;w.dl=lerp(w.dl,on,min(1,dt*1.3));w.obj.visible=w.dl>.02&&born>.05;if(!w.obj.visible)continue;
   const s=w.b?null:claws.find((s,i)=>i%2==(e>0?0:1));let g=0,up=0;
   if(s){const q=road(s.u*SPAN,0,DEPTH*.86);W3.set(q[0],q[1],-DEPTH*.86).sub(obj.position).divideScalar(big).sub(body.position).divideScalar(bs);up=s.p<1?BHss(0,.45,s.p):1-BHss(1,1.18,s.p);g=BHss(0,.35,s.p)*(1-BHss(1.7,2.2,s.p));w.t.lerp(W3,ez(16))}
   w.g=lerp(w.g,g,ez(18));w.up=lerp(w.up||0,up,ez(18));g=w.g;const fo=w.b?max(fa*.8,1-w.dl):fa,m=w.b?0:gap*(1-g),wide=(.86+.07*st)*(w.b?.92:1);
   const fl=sin(beatA+(w.b?PI*.75:0)),fl2=sin(beatA-.75+(w.b?PI*.75:0)),fl3=sin(beatA-1.5+(w.b?PI*.75:0));
   for(let i=0;i<32;i++){const r=i>>2,c=i&3,a=A[i],q=F[i],cc=C[i];let x=a[0],y=a[1],z=a[2];const X=x/24,base=r==5||r==7&&c==0||r==4&&c>1;
    // open: the beat, wave by wave out to the tips
    const o=clamp((x-2)/22),wv=lerp(fl,o<.5?fl2:fl3,o<.5?o*2:o*2-1);if(!base){y+=wv*o*(4.6+M.bass*1.2);x*=wide*(1-.10*abs(wv)*o);z+=o*cos(beatA-1)*2.2+o*nk*1.5;if(r<6&&c>0)y+=.12*sin(ph*TAU*.5+i)}
    if(port&&!w.b){const v=clamp((x-2)/22);x=lerp(x,2+(x-2)*.62,1);y+=v*3.4}
    if(w.b){const v=max(0,x-2);x=2+v*(port?.52:.86);y=y*.8-1.5+v*(port?.95:.34);z-=2.6}
    if(m>.01){const k=m*(base?.3:1);x=lerp(x,cc[0]*(port?.72:1)+.5*sin(ph*PI/2+r),k);y=lerp(y,cc[1]+.4*sin(ph*PI/2+r*.6),k);z=lerp(z,cc[2]*(1-nk*.75),k)}
    if(fo>.001){const k=clamp(fo*1.15-(r<4?0:.08));x=lerp(x,q[0],k);y=lerp(y,q[1],k);z=lerp(z,q[2],k)}
    x*=e;
    // a blow: the wrist rears up over the lane, the fingers fold back, the hooked thumb comes down
    if(g>.002&&!base){const tx=w.t.x,ty=w.t.y+1.2+w.up*(6.2+sin(ph*TAU*4)*.12),tz=w.t.z+1;let bx,by,bz;if(r<4){const l=c/3,j=l*(8.5-r*.6);bx=tx+e*j*(.45+.2*r);by=ty+j*(.92-r*.42);bz=tz-j*.5}else if(r==6){const hk=[[0,0,0],[0,.9,1.3],[0,.3,2.7],[0,-1.3,2.6]][c];bx=tx-e*hk[0];by=ty+hk[1];bz=tz+hk[2]}else if(r==7){const k=[0,.3,.6,1][c];bx=lerp(1.6*e,tx,k)+e*(c==2?2.6:c==1?1.2:0);by=lerp(.2,ty,k)+(c==2?2.6:c==1?1.6:0);bz=lerp(-.8,tz,k)-(c==2?.5:0)}else{bx=lerp(1.6*e,tx,.6)+e*2.6;by=lerp(.2,ty,.6)+2.6-c*2.6;bz=lerp(-.8,tz,.6)-.5}x=lerp(x,bx,g);y=lerp(y,by,g);z=lerp(z,bz,g)}
    // dying: the hole takes the wings first, by the tips, and folds them
    if(pull>0||dy>0){const far=r<4?c/3:r==7?c/3*.3:c/3*.5,k=BHss(.0+(1-far)*.26,.24+(1-far)*.30,dy),ty=VDH[1]-body.position.y;x=lerp(x,e*(.8+.5*c)*(1-dy),k);y=lerp(y,ty+1.5*sin(r*2.+dy*9)*(1-dy),k);z=lerp(z,-7.5,k)}
    if(rec>.01&&r<4)y+=sin(ph*TAU*3+i)*.10*rec;
    w.P[i].set(x,y,z)}
   w.w.set((w.b?.8:1.05)*(1-BHss(.45,.65,dy)),.10+.05*fl2,clamp(.25+.24*(st-1)+(w.b?.2:0),0,1.),.9)}
  // the head listens: it holds still, then on a beat it snaps round to another angle, and its ears go their own ways
  if(n!=was){was=n;const c=n%4;if(c==0||c==3&&B.stage>1){h.tz=rnd(-1,1)*(.38+.08*st);h.tx=rnd(-.12,.22);h.ty=rnd(-.42,.42)}if(c%2==1||B.stage>2){h.ar=rnd(-.28,.34);h.al=rnd(-.28,.34)}call=1}
  call=max(0,call-dt*2.6);const fk=max(clamp(cry),lunge),e2=ez(13),hx=lerp(clamp(G.u,-1,1)*.45,0,dy);
  h.rx=lerp(h.rx,(h.tx-.05)*(1-fk)+cry*-.10+rec*.35+lunge*.15,e2);h.ry=lerp(h.ry,(h.ty*.6+hx)*(1-fk*.7)+rec*.55*(n%4<2?1:-1),e2);h.rz=lerp(h.rz,h.tz*(1-fk*.8)+rec*.2,e2);
  h.x=lerp(h.x,sin(h.rz)*-1.1+rec*-.4,e2);h.y=lerp(h.y,(port?1.5:.8)-.7*nk-lunge*1.2-rec*.9+hang*.6,e2);h.z=lerp(h.z,3.5+cry*2.0+lunge*5-rec*1.3,e2);
  h.o=lerp(h.o,clamp((B.stage-1)*.09+call*.22+(wh?.30:0)+cry*.92+lunge+rec*.4+B.shift*.5+(e3?1.05+.18*sin(ph*PI*.5):0),0,e3?1.75:1.2),ez(15));h.er=lerp(h.er,h.ar-rec*.5-cry*.18,ez(17));h.el=lerp(h.el,h.al-rec*.5-cry*.18,ez(17));
  // dying: the trunk goes, then the head backwards into the hole with its mouth open, and the ears last
  const go=BHss(.42,.76,dy),sk=1-BHss(.62,.84,dy),er=1-BHss(.86,.97,dy);const ty=VDH[1]-body.position.y;
  p1.set(lerp(h.x,0,go)+sin(dy*70)*.18*(dy>0?1-go:0),lerp(h.y,ty-.6,go),lerp(h.z,-3.2,go));Eu.set(h.rx-go*.3,h.ry*(1-go),h.rz+sin(dy*31)*.25*(dy>0?1-go:0));uM.value.compose(p1,Q.setFromEuler(Eu),s1.setScalar(3.25*(1+.05*lunge)*(1+.22*big3)));
  uJ.value.set(dy?lerp(h.o,1.15,BHss(.05,.3,dy)):h.o,max(.001,sk),0,0);uE.value.set(h.er,h.el,max(.001,er),-.10+rec*-.55-cry*.12);
  // the trunk is drawn in after the wings: only its own mesh knows how, so the legs and the neck go with it
  const tk=1-BHss(.36,.62,dy);uJ.value.z=1-tk;uJ.value.w=ty;
  // six legs, three to a side. They take turns, three at a time, one step on every beat, and never quite stand still. Shut in its wings it folds them
  {const k=tk,fold=clamp((1-open0)+rec*.45),nar=port?.66:1,uTw=i=>ph*PI*.5+i*2.3;
   for(let i=0;i<6;i++){const e=i%2?1:-1,r=i>>1,g=(i%2)^(r%2),lift=(n%2==g?sin(f*PI)*(1-fold):0)*(1-dy),tw=.12*sin(uTw(i)),fl=fold*fold*(3-2*fold);step6[i]=lerp(step6[i],lift,ez(20));const up=step6[i],
     hp=[[1.35,-.6,1.0],[1.5,-1.9,1.1],[1.1,-3.5,.9]][r],kn=[[5.0*nar,5.4,3.2],[7.9*nar,2.6,3.6],[6.3*nar,-1.1,4.4]][r],an=[[7.6*nar,-1.4,6.6],[11.2*nar,-4.2,5.0],[8.0*nar,-6.0,6.4]][r],tp=[[5.4*nar,-7.4+1.2*nk,9.2],[12.6*nar,-8.2+1.2*nk,6.6],[6.6*nar,-8.6+1.2*nk,8.6]][r],
     fk=[[3.4,1.6-r*2.2,3.6],[2.2,-3.2-r*1.3,4.6],[.5+r*.5,-1.4-r*2.2,5.2]],P=(b,q,uy,ux)=>[lerp(b[0]+ux,q[0],fl),lerp(b[1]+uy,q[1],fl),lerp(b[2],q[2],fl)],put=(nm,q,w)=>VDset(LG,i,nm,e*q[0]*k,lerp(ty,q[1],k),lerp(-7,q[2],k),w);
    put('aA',hp,(port?1.15:1)*(1.05-r*.06)*k);put('aB',P(kn,fk[0],tw*2+up*1.5+M.bass*.25,tw),0);put('aC',P(an,fk[1],up*2.2+tw,-tw),0);put('aD',P(tp,fk[2],up*2.6,tw*2),i*.17)}VDup(LG)}
  {const k=tk;VDset(L,0,'aA',0,lerp(ty,-1.2,k),lerp(-6,.2,k),1.7*k);VDset(L,0,'aB',p1.x*.3,lerp(p1.y,.5,.6),lerp(p1.z,1,.6),0);VDset(L,0,'aC',p1.x*.7,p1.y+.1,p1.z-1.2,0);VDset(L,0,'aD',p1.x,p1.y,p1.z-.5,.5);VDset(L,0,'aE',p1.x,p1.y,p1.z,0);
   for(const H of more){H.m.visible=ev&&born>.05;const j=H.i+1;if(!H.m.visible){VDset(L,j,'aA',0,ty,-7,0);for(const q of['aB','aC','aD','aE'])VDset(L,j,q,0,ty,-7,0);continue}
    const e=H.e,turn=n%2==H.i;if(H.was!=n){H.was=n;if(turn){H.tz=rnd(-.75,.75);H.ty=rnd(-.5,.5);H.snap=1}}H.snap=max(0,(H.snap||0)-dt*2.2);
    const sw=sin(ph*PI/8+H.i*2.4),rch=.5+.5*sin(ph*PI/4+H.i*PI),near2=1-hang*.7;
    H.x=e*((port?4.6:7.6)+sw*.9)*near2-rec*e*1.5;H.y=3.6+cos(ph*PI/8+H.i)*1.1-.7*nk-hang*3-rec*1.4;H.z=2.4+rch*2.6+clamp(cry)*2+lunge*3;
    H.rx=lerp(H.rx,.12-clamp(cry)*.15+rec*.4,ez(9));H.ry=lerp(H.ry,-e*.38+H.ty*.6+hx*.8,ez(12));H.rz=lerp(H.rz,H.tz*(1-clamp(cry))-e*.18,ez(14));H.o=lerp(H.o,clamp(.22+(turn?sin(f*PI)*.75:0)+cry*.8+lunge*.6+rec*.4+(e3?1.0:0),0,e3?1.75:1.2),ez(15));
    const X=lerp(H.x,0,go),Y=lerp(H.y,ty-.6,go),Z=lerp(H.z,-3.2,go);p1.set(X,Y,Z);Eu.set(H.rx,H.ry*(1-go),H.rz+sin(dy*31+j)*.25*(dy>0?1-go:0));H.u.uM.value.compose(p1,Q.setFromEuler(Eu),s1.setScalar(2.55*(1+.30*big3)));
    H.u.uJ.value.set(H.o,max(.001,sk),1,ty);H.u.uE.value.set(sin(ph*1.3+j)*.25,-sin(ph*1.7+j)*.25,max(.001,er),-.10-cry*.12);
    VDset(L,j,'aA',e*.9*k,lerp(ty,.2,k),lerp(-6,-.2,k),1.25*k);VDset(L,j,'aB',X*.42,lerp(Y,2.6,.45)+1.4,Z*.25,0);VDset(L,j,'aC',X*.86,Y+1.5,Z-2.4,0);VDset(L,j,'aD',X,Y,Z-.4,.3*j);VDset(L,j,'aE',X,Y,Z,0)}
   p1.set(uM.value.elements[12],uM.value.elements[13],uM.value.elements[14])}VDup(L);
  eyes.forEach((e,i)=>{e.visible=eyeK>.02;const L=e.u.uLk.value,x=i?more[i-1].x:h.x;e.u.uK.value=eyeK;L.x=lerp(L.x,clamp(G.u*1.3-x*.07,-1,1),ez(7));L.y=lerp(L.y,-.55+.12*sin(ph*PI*.25+i),ez(5));L.z=b||0;const s=ST.find(s=>s.dot===i&&s.p>=0&&s.p<2.2);e.u.uFi.value=lerp(e.u.uFi.value,s?s.p<1?s.p:1.4:0,ez(12))});
  // it calls on every beat, and louder when it hunts by sound
  ringK=lerp(ringK,dy?0:(.38+.10*st+(wh?.35:0)+clamp(cry)*.8)*wake,ez(6));rings.position.set(p1.x+sin(h.ry)*2.6,p1.y-.9-h.o*.6,p1.z+3.0);rings.rotation.set(h.rx*.5,h.ry*.5,0);rings.scale.setScalar(17+5*clamp(cry));uQ.value.set(f,ringK,0,0);rings.visible=ringK>.02;
 }}}

const VDhue=.60,VDdark=(o,k)=>strikeWall(o.B,o.g,o.w,{kind:'none',head:VDcurtain,hue:VDhue,warn:4,fly:1.3,hold:.3,delay:o.d||0,wall:[clamp(o.g,-.8,.8),o.w]});
titan({type:'void',name:'That Which Waits',line:'Keep firing to hold it back. Its wounds stay',build:buildVoid,h:6.6,vz:1,steady:.8,hw:.6,survive:72,breed:12,
 move:(B,ph)=>{for(const s of B.st)if(s.ghost&&(s.p??-1)<0)s.u=s.u1=lead(s.ghost-1);return sin(ph*PI/24)*.12},
 brood(B){brood(B,1+B.stage)},
 atk:[
 {n:'CLAWS',run(B,k){const n=3+Math.round(k*1.6),c=G.u>0?1:-1;for(let i=0;i<n;i++)strike(B,{hand:1,kind:'claw',head:VDclaw,u:i==0?lane():clamp(c*(i%2?-1:1)*rnd(.15,.8),-.9,.9),w:.17,delay:i*(1.35-k*.3),warn:3,fly:1.8,hold:.5,hue:.6});return 5.5+n*1.3}},
 {n:'THE LIGHT GOES OUT',run(B,k){const g=clamp(G.u+(G.u>0?-1:1)*rnd(.35,.7),-.7,.7),w=.27-k*.05;VDdark({B,g,w});if(k>.45||B.stage>1){VDdark({B,g:clamp(g+(g>0?-1:1)*rnd(.5,.8),-.7,.7),w,d:4.4});return 11}return 7}},
 {n:'THE SMALL ONES',run(B,k){const n=5+Math.round(k*3);for(let i=0;i<n;i++)strike(B,{ghost:1+(i%2)*.3,kind:'claw',head:VDswarm,u:lane(),w:.085,delay:i*(1.05-k*.2),warn:2.4,fly:.9,hold:.35,hue:.6});return 4+n}},
 {n:'IT HEARS YOU',from:2,run(B,k){const u=clamp(G.u,-.55,.55),d=u>0?-1:1;strike(B,{cry:1,kind:'none',head:VDshriek,u,u1:clamp(u+d*(.15+k*.2),-.6,.6),w:.32,warn:3.6,fly:.5,hold:1.5,hue:.6});if(k>.4)for(const i of[0,1])strike(B,{hand:1,kind:'claw',head:VDclaw,u:u-d*.62,w:.15,delay:4.5+i*3,warn:2.5,fly:1.6,hold:.4,hue:.6});return 8}},
 // only once it has eyes: thin red beams, one after the other, from the dots in its three mouths
 {n:'IT LOOKS AT YOU',ev:2,run(B,k){const n=6+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{dot:i%3,kind:'beam',tall:.8,hue:0,u:i%3==0?lane():clamp((i%3==1?1:-1)*rnd(.25,.85),-.92,.92),w:.07,delay:i*1.0,warn:2.8,fly:.5,hold:.3});const c=G.u>0?1:-1;strike(B,{dot:0,kind:'beam',tall:.9,hue:0,u:c*.95,u1:-c*.10,w:.08,delay:n+1.2,warn:3.2,fly:.5,hold:2.2});return n+6}},
 {n:'IT COMES FOR YOU',from:3,run(B,k){for(const u of[-.86,-.5,.5,.86])strike(B,{hand:1,kind:'claw',head:VDclaw,u,w:.16,warn:3.2,fly:1.6,hold:.4,hue:.6});strike(B,{cry:1,kind:'none',head:VDshriek,u:0,w:.34,delay:3.4,warn:3.2,fly:.6,hold:.7,hue:.6});for(let i=0;i<2+k*2;i++)strike(B,{ghost:1,kind:'claw',head:VDswarm,u:lane(),w:.085,delay:7.2+i*1.1,warn:2.4,fly:.9,hold:.3,hue:.6});return 13}},
 ]});
