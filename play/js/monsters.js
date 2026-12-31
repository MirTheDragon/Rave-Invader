/* ---------- MONSTERS: real 3D creatures. Every creature is one merged mesh, moved in the vertex shader, plus one mesh of additive eye glows (2 draw calls). ---------- */
const {FOES,BOSS3D,KIT3}=(()=>{
const {sin,cos,PI,abs,min,max,exp,pow,sqrt,floor}=Math,TAU=PI*2,V3=THREE.Vector3;
/* ---------- shaders ---------- */
// aA = motion (type, phase, weight, side), aP = pivot. Types: 1 leg gait, 2 jaw (hinge on x), 3 tentacle, 4 wing, 5 pump outwards on the beat, 7 mandible (hinge on y),
// 8 teeth closing on the middle, 9 spin on z, 10 tumble on x, 11 orbiting eye, 12 speaker cone, 13 hydra neck, 14 hydra head and jaw, 15 iris blade
const MOVE=`
attribute vec4 aA;attribute vec3 aP;
uniform float uT,uB,uJ,uS,uD,uI;uniform vec4 uU;uniform vec3 uX; // uX = seconds since the blow, stagger, share of parts that fly
float part(float k){return fract(sin(dot(vec3(aA.y*1.7+aA.x*3.1,aP.x*5.3+aP.y*7.7,aA.w*2.3+aP.z*3.9),vec3(12.9898,78.233,37.719))+k)*4375.85);}
vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 neck(float ph,float w){float k=smoothstep(.0,.22,uD-(ph<1.?.62:ph<3.?.95:.3));float st=max(0.,sin(uT*1.9+ph));st*=st;st*=st;
 return w*mix(vec3(sin(uT*1.3+ph)*.38,cos(uT*1.7+ph)*.22+uB*.12,st*.9-.1),vec3(sin(uT*.9+ph)*.1,-1.5,.35),k);}
void mv(inout vec3 p,inout vec3 n){float ty=aA.x,ph=aA.y,w=aA.z,sd=aA.w;vec3 q=p-aP;
 if(ty<.5){}
 else if(ty<1.5){float a=sin(uT*uS+ph)*.32*w,l=sd*max(0.,cos(uT*uS+ph))*.42*w;q=rY(rZ(q,l),a);n=rY(rZ(n,l),a);p=aP+q;}
 else if(ty<2.5){float a=sd*uJ*w;p=aP+rX(q,a);n=rX(n,a);}
 else if(ty<3.5){float k=w*w*(.24+uB*.12)*sd;p+=vec3(sin(uT*3.1+ph-w*4.),cos(uT*2.3+ph*1.7-w*3.)*.5,cos(uT*2.7+ph-w*4.))*k;}
 else if(ty<4.5){float a=sd*(sin(uT*uS-w*1.3)*.5+.12)*(.35+w*.65);p=aP+rZ(q,a);n=rZ(n,a);}
 else if(ty<5.5){p+=normalize(q+vec3(1e-4))*w*(uB*.3+sin(uT*3.+ph)*.05);}
 else if(ty<7.5){float a=sd*uJ*w;p=aP+rY(q,a);n=rY(n,a);}
 else if(ty<8.5){p+=vec3(normalize(q.xy+vec2(1e-4)),0.)*w*(uJ-.45);}
 else if(ty<9.5){float a=uT*sd+ph;p=aP+rZ(q,a);n=rZ(n,a);}
 else if(ty<10.5){float a=uT*sd+ph;p=aP+rX(q,a);n=rX(n,a);}
 else if(ty<11.5){float a=uT*.55+ph,l=1.-smoothstep(.0,.1,uD*1.15-ph/6.2832);p=q*(l*(1.+uB*.25))+vec3(cos(a),sin(a),sin(a*2.+1.)*.35)*w;}
 else if(ty<12.5){p.z+=w*(uB*1.-.15+sin(uT*9.)*.03);}
 else if(ty<13.5){p+=neck(ph,w);}
 else if(ty<14.5){float a=sd*uJ*w;p=aP+rX(q,a)+neck(ph,1.);n=rX(n,a);}
 else{float a=uI*sd;p=aP+rZ(q,a);n=rZ(n,a);}
 p.x+=sin(p.y*uU.y+p.z*uU.z+uT*uU.w)*uU.x;
 float h=part(0.),t=h<uX.z?uX.x-h*uX.y:0.;
 if(t>0.){vec3 r=vec3(part(1.),part(2.),part(3.))-.5,c0=aP*1.15;float s=length(aP)<.05?.45:1.;q=(p-c0)*(1.-smoothstep(.8,1.25,t));
  q=rY(rX(q,t*r.x*22.*s),t*r.y*22.*s);n=rY(rX(n,t*r.x*22.*s),t*r.y*22.*s);
  p=c0+q+(normalize(aP+r*1.4+vec3(0.,.35,.1))*6.5*s+vec3(0.,3.,0.))*t-vec3(0.,7.5,0.)*t*t;}}
`;
const COL=`uniform vec3 uC0,uC1,uC2;vec3 pal(float s){s=mod(s,3.);return s<1.?mix(uC0,uC1,s):s<2.?mix(uC1,uC2,s-1.):mix(uC2,uC0,s-2.);}`;
const VS=MOVE+`attribute vec4 aM;varying vec2 vK;varying vec4 vM;varying vec3 vN,vE,vP;varying float vF;
void main(){vec3 p=position,n=normal;vP=p;mv(p,n);vK=p.xy;vec4 e=modelViewMatrix*vec4(p,1.);vE=e.xyz;vN=normalMatrix*n;vM=aM;vF=clamp((-e.z-7.)/30.,0.,1.);gl_Position=projectionMatrix*e;}`;
// aM = material (0 chitin, 1 eye, 2 tooth or bone, 3 wet throat, 4 wing skin, 5 colossal eye), colour slot, glow strength, coordinate along the part
// uK = a cut through the body: the normal of its plane, which half to keep (0 is whole), and seconds since
const FS=COL+SHOTL+`uniform vec4 uK;varying vec2 vK;uniform float uT,uB,uH,uR,uD;uniform vec3 uL0,uL1,uL2;varying vec4 vM;varying vec3 vN,vE,vP;varying float vF;
vec3 lit(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;float s2=s*s*s;return C*(rim*(d*2.3+.12)+d*d*.08*(1.-vF*.6))+(C*.75+.25)*(s2*1.15+s*.07)*g;}
void main(){float cut=dot(vK,uK.xy)*uK.z;if(uK.z!=0.&&cut<0.)discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(-vE);float k=vM.x+.5,L=vM.w,near=1.-vF;
 vec3 q=vP*17.,g=vec3(cos(q.x)*sin(q.y+q.z),cos(q.y)*sin(q.z+q.x),cos(q.z)*sin(q.x+q.y));
 float band=abs(fract(L)-.5)*2.;
 if(k<1.||k>2.&&k<3.&&abs(L-.8)<.012||k>3.&&k<5.)N=normalize(N+g*.26*near+vec3(0.,(band-.5)*.28,0.));else if(k>=3.&&k<5.)N=normalize(N+g*.2);
 float nv=max(dot(N,V),0.),rim=pow(1.-nv,mix(2.6,1.9,vF));
 vec3 A=lit(uC0,uL0,N,V,rim,1.)+lit(uC1,uL1,N,V,rim,1.)+lit(uC2,uL2,N,V,rim,1.),c,P=pal(vM.y);
 if(k<1.){float line=smoothstep(.8,1.,band);c=vec3(.010,.006,.018)+A*(1.-line*.5);
  c+=pal(vM.y+uT*.35+L*.13)*line*vM.z*(.22+uB*1.1+.35*max(0.,sin(L*1.3-uT*5.)));
  float w=abs(sin(vP.x*3.1+sin(vP.y*4.3)*1.6)+sin(vP.z*3.7+vP.y*2.9+sin(vP.x*5.1)));c+=vec3(1.,.18,.05)*smoothstep(.24,.0,w)*uD*uD*(1.3+uB*2.);}
 else if(k<2.){float sx=abs(N.x-.04*sin(uT*1.7)),r=max(smoothstep(.0,.07,sx-.17*max(0.,1.-L*2.6)),vF*.7),o=(1.-smoothstep(.36,.46,L))*(1.-smoothstep(.34,.46,N.y+sx*.25)*near);vec3 h=mix(P*1.4,vec3(1.,.95,.85),.85*(1.-smoothstep(.1,.42,sx+L*.35)));c=mix(vec3(.006)+A*.4,h*r*(.85+uB*.5)*vM.z,o);c+=pow(max(dot(N,normalize(vec3(-.35,.6,.7))),0.),140.)*.8;}
 else if(k<3.){vec3 bn=mix(vec3(.16,.03,.07),vec3(.80,.76,.70),smoothstep(.0,.55,L));c=bn*(.10+.45*pow(max(dot(N,normalize(vec3(.2,.55,.8))),0.),1.5))*vM.z*(.6+.4*near)+A*(.35+.5*near);if(abs(L-.8)<.012)c*=smoothstep(.0,.16,abs(sin(vP.x*9.+sin(vP.y*15.)*1.5)+sin(vP.y*7.+vP.z*11.)))*.75+.25;}
 else if(k<4.){float rb=.6+.4*sin(L*34.);c=mix(vec3(.045,.0,.02),P*1.5+vec3(.25,.05,.05),L*L*(.35+uB*.8))*rb+A*.55;}
 else if(k<5.){float vn=smoothstep(.72,1.,band)+smoothstep(.93,1.,abs(sin(vP.x*9.+sin(vP.y*13.)*1.3)))*.5;c=vec3(.012,.004,.02)+P*(.05+vn*vM.z*(.35+uB*.8))+A*.8;}
 else if(k<6.){float a=atan(vP.y,vP.x),pu=.075+uB*.05-uR*.03,sl=L*(1.+.55*abs(cos(a))*(1.-uR*.2));
  float fib=.55+.45*sin(a*46.+sin(L*60.+uT)*2.),i=smoothstep(pu,pu+.012,sl)*(1.-smoothstep(.2,.235,L));
  float vein=smoothstep(.9,1.,sin(a*13.+sin(L*21.)*2.2+sin(a*5.)*2.))*smoothstep(.2,.34,L);
  vec3 ir=pal(vM.y+L*9.-uT*.8)*fib*(1.+uB*.8)+vec3(1.,.9,.8)*smoothstep(.035,.0,abs(sl-pu-.02))*1.2;
  c=mix(vec3(.13,.09,.12)*(.3+nv*.7),vec3(0.),step(L,.235))*(1.-uD*.5)+ir*i+vein*vec3(1.,.04,.1)*(.6+uB+uD*1.4)+A*.8;
  c+=pow(max(dot(N,normalize(vec3(-.4,.55,.75))),0.),90.);}
 // machines: plates with seams, and lamps
 else if(k<7.){vec3 o=abs(normalize(cross(dFdx(vP),dFdy(vP))));vec2 p=(o.y>o.x&&o.y>o.z?vP.xz:o.x>o.z?vP.zy:vP.xy)*7.,i=floor(p),f=abs(fract(p)-.5);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),sm=smoothstep(.40,.48,max(f.x,f.y))*near,kd=max(dot(N,normalize(vec3(-.35,.8,.5))),0.);
  c=mix(vec3(.23,.235,.26),vec3(.12,.12,.145),step(.6,h))*(.25+1.7*kd)*(1.-.6*sm)+A*.20+P*vM.z*step(.95,h)*step(max(f.x,f.y),.26)*(.5+uB);}
 else c=mix(P,vec3(1.),.35)*vM.z*(.75+.6*uB);
 c+=vec3(1.,.03,.07)*uR*rim*(.55+.45*sin(uT*9.));
 c+=shotL(vE,N)*(.22+rim*.9);
 c=mix(c,vec3(1.,.92,.95)*(.75+rim),uH*.8);
 if(uK.z!=0.){if(!gl_FrontFacing)c=mix(vec3(.75,1.,.05),vec3(.0,.55,.35),clamp(cut*1.6,0.,1.))*(.55+.45*nv);c+=mix(vec3(1.,1.,.8),vec3(.8,1.,.1),clamp(uK.w*2.,0.,1.))*smoothstep(.09,.0,cut)*1.6;} // wet inside, burning edge
 gl_FragColor=vec4(c,1.);}`;
const GVS=MOVE+COL+`uniform vec4 uK;attribute vec4 aG;varying vec2 vU;varying vec3 vC;
void main(){vec3 p=position,n=vec3(0.,0.,1.);mv(p,n);if(aA.x>10.5&&aA.x<11.5&&uD*1.15-aA.y/6.2832>.08)p*=999.;if(dot(p.xy,uK.xy)*uK.z<0.)p*=999.;vec4 e=modelViewMatrix*vec4(p,1.);float s=length(modelViewMatrix[0].xyz);float f=clamp((-e.z-7.)/30.,0.,1.);
 e.xy+=aG.zw*aG.y*s*(1.+f*.25+uB*.4);e.z+=aG.y*s*.5;vU=aG.zw;vC=pal(aG.x)*(.42+uB*.35)*(1.-f*.35);gl_Position=projectionMatrix*e;}`;
const GFS=`varying vec2 vU;varying vec3 vC;void main(){float d=max(0.,1.-length(vU));gl_FragColor=vec4(vC*(d*d*.9+pow(d,8.)),1.);}`;
let BASE,GLOW;
const uni=()=>{const u={};for(const k of['uT','uB','uJ','uS','uD','uI','uH','uR'])u[k]={value:0};for(const k of['uC0','uC1','uC2','uL0','uL1','uL2'])u[k]={value:new V3};u.uU={value:new THREE.Vector4};u.uX={value:new V3};u.uK={value:new THREE.Vector4};u.uSP=LIT.sp;u.uSC=LIT.sc;return u};
/* ---------- geometry kit ---------- */
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],lerp=(a,b,t)=>a+(b-a)*t;
const bump=(d,x,y,z,s)=>{const n=norm([x,y,z]);return exp((dot(d,n)-1)/s)}; // a soft spot on a unit sphere
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const spline=(P,u)=>{const n=P.length-1,f=min(u*n,n-1e-6),i=floor(f),t=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],r=[0,0,0];
 for(let k=0;k<3;k++)r[k]=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);return r};
// Part options: m material, c colour slot, e glow, L(u,v) coordinate, and the motion: mt type, ph phase, w weight (number or u=>), sd side, pv pivot.
class Kit{
 constructor(){this.p=[];this.n=[];this.M=[];this.A=[];this.P=[];this.i=[];this.g=[]}
 grid(f,nu,nv,o={},wrap=1){const b=this.p.length/3,w=wrap?nv:nv+1,pv=o.pv||[0,0,0],W=o.w??1,Lf=o.L||(u=>u);
  for(let i=0;i<=nu;i++)for(let j=0;j<w;j++){const u=i/nu,v=j/nv,q=f(u,v);this.p.push(...q);this.n.push(0,0,0);
   this.M.push(o.m||0,o.c||0,o.e??1,Lf(u,v));this.A.push(o.mt||0,o.ph||0,typeof W=='function'?W(u,v):W,o.sd??1);this.P.push(...pv)}
  const p=this.p,n=this.n,I=(i,j)=>b+i*w+(wrap?j%nv:j);
  const tri=(a,c,d)=>{a*=3;c*=3;d*=3;const x=cross([p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]],[p[d]-p[a],p[d+1]-p[a+1],p[d+2]-p[a+2]]);if(Math.hypot(...x)<1e-9)return;
   for(const k of[a,c,d])for(let m=0;m<3;m++)n[k+m]+=x[m];this.i.push(a/3,c/3,d/3)};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=I(i,j),c=I(i+1,j),d=I(i+1,j+1),e=I(i,j+1);tri(a,c,d);tri(a,d,e)}
  for(let k=b*3;k<n.length;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=l;n[k+1]/=l;n[k+2]/=l}return this}
 // a tube along a smooth path; r is a number, or u=>radius; flat squashes it
 tube(pts,r,n,s,o={}){const R=typeof r=='function'?r:()=>r,C=[],F=[];let up=o.up||[0,0,1];
  for(let i=0;i<=n;i++)C.push(spline(pts,i/n));
  for(let i=0;i<=n;i++){const t=norm(add(C[min(n,i+1)],C[max(0,i-1)],-1));let a=add(up,t,-dot(up,t));if(Math.hypot(...a)<.05)a=add([1,0,0],t,-t[0]);a=norm(a);F.push([a,cross(t,a)]);up=a}
  const fl=o.flat||1;return this.grid((u,v)=>{const i=Math.round(u*n),a=v*TAU,q=R(u)+1e-4;return add(add(C[i],F[i][0],cos(a)*q*fl),F[i][1],sin(a)*q)},n,s,o)}
 // a ball pushed in and out by d(dir)
 blob(c,r,nu,nv,o={},d){return this.grid((u,v)=>{const a=u*PI,b=v*TAU,k=[sin(a)*sin(b),cos(a),sin(a)*cos(b)],m=d?d(k):1;return[c[0]+k[0]*r[0]*m,c[1]+k[1]*r[1]*m,c[2]+k[2]*r[2]*m]},nu,nv,o)}
 tooth(p,d,r,o={},bend=[0,0,0]){return this.tube([p,add(add(p,d,.55),bend),add(p,d)],u=>r*(1-u)*(1+u*.5),2,4,{m:2,...o,L:u=>u})}
 eye(c,r,o={},dir=[0,.28,1],n=5){const z=norm(dir),x=norm(cross([0,1,0],z)),y=cross(z,x);
  this.glow(c,r*2.2,o);const n0=this.p.length;this.grid((u,v)=>{const a=u*PI,b=v*TAU;return add(add(add(c,z,cos(a)*r),x,sin(a)*cos(b)*r),y,sin(a)*sin(b)*r)},n,n+2,{m:1,e:1,...o,L:u=>u});for(let i=n0;i<this.p.length;i++)this.n[i]=(this.p[i]-c[(i-n0)%3])/r;return this}
 // a hard part: any solid from three.js with flat faces
 hard(g,p,r=[0,0,0],s=[1,1,1],o={}){g=g.index?g.toNonIndexed():g.clone();const E=new THREE.Euler(...r),M=new THREE.Matrix4().compose(new V3(...p),new THREE.Quaternion().setFromEuler(E),new V3(...s));g.applyMatrix4(M);g.computeVertexNormals();const a=g.attributes.position,b=g.attributes.normal,n0=this.p.length/3,pv=o.pv||[0,0,0];for(let i=0;i<a.count;i++){this.p.push(a.getX(i),a.getY(i),a.getZ(i));this.n.push(b.getX(i),b.getY(i),b.getZ(i));this.M.push(o.m??6,o.c||0,o.e??1,0);this.A.push(o.mt||0,o.ph||0,o.w??1,o.sd??1);this.P.push(...pv);this.i.push(n0+i)}return this}
 glow(c,s,o={}){this.g.push([c,s,o]);return this}
 // a predator's head: skull, hinged jaw, interlocking teeth and a lit throat. up and lo are the motions of the two halves
 head(c,[w,h,l],o,up,lo,nt=9,tl=.55){
  this.blob(add(c,[0,h*.22,0]),[w,h*.8,l],11,12,{...o,...up,L:(u,v)=>u*5},d=>(d[1]<0?.55:1)*(1+.22*bump(d,.5,.75,.55,.05)+.22*bump(d,-.5,.75,.55,.05)-.3*bump(d,.6,.35,.75,.04)-.3*bump(d,-.6,.35,.75,.04)+.18*bump(d,0,.1,1,.05)));
  this.blob(add(c,[0,-h*.34,-l*.05]),[w*.86,h*.42,l*.92],8,10,{...o,...lo,L:u=>u*3},d=>(d[1]>0?.3:1)*(1+.2*bump(d,0,-.4,1,.08)));
  this.blob(add(c,[0,-h*.08,-l*.12]),[w*.66,h*.3,l*.55],5,8,{m:3,c:(o.c||0)+1,L:()=>.95,...up});this.glow(add(c,[0,-h*.1,l*.5]),w*.9,{c:(o.c||0)+1,...up});
  for(let i=0;i<nt;i++){const a=((i/(nt-1))*2-1)*1.3,k=h*tl*(i%2?.65:1)*(.75+.5*cos(a));
   this.tooth(add(c,[sin(a)*w*.86,-h*.02,cos(a)*l*.92]),[sin(a)*w*.06,-k,l*.1],w*.105,{...up,e:1.1});
   const b=a+1.3/nt;if(i<nt-1)this.tooth(add(c,[sin(b)*w*.74,-h*.3,cos(b)*l*.84]),[0,k*.9,l*.06],w*.09,{...lo,e:1.1})}return this}
 done(){const f=(a,n)=>new THREE.Float32BufferAttribute(a,n),g=new THREE.BufferGeometry,h=new THREE.BufferGeometry,s=new THREE.Sphere(new V3,3.4);
  for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['aM',this.M,4],['aA',this.A,4],['aP',this.P,3]])g.setAttribute(k,f(a,n));g.setIndex(this.i);
  const p=[],A=[],P=[],G=[],I=[];this.g.forEach(([c,r,o],i)=>{for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(...c);A.push(o.mt||0,o.ph||0,typeof o.w=='function'?1:o.w??1,o.sd??1);P.push(...(o.pv||[0,0,0]));G.push(o.c||0,r,x,y)}const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)});
  for(const[k,a,n]of[['position',p,3],['aA',A,4],['aP',P,3],['aG',G,4]])h.setAttribute(k,f(a,n));h.setIndex(I);g.boundingSphere=h.boundingSphere=s;return[g,h]}}
/* ---------- making and animating one ---------- */
const cache={},PALE=[new V3(.62,.50,.44),new V3(.30,.42,.50),new V3(.55,.16,.20)];
const setHue=(v,h)=>{h=((h%360)+360)%360/60;const f=n=>{const k=(n+h)%6;return max(0,min(1,abs(k-3)-1))};v.set(f(0),f(4),f(2)).multiplyScalar(1).addScalar(.03)};
// o: s gait speed, j [resting, gaping] jaw, u whole-body wave [size, along y, along z, speed], tilt, twitch, extra(grp,u,t,b,rage)
function make(name,o){
 if(!BASE){BASE=new THREE.ShaderMaterial({uniforms:uni(),vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide});
  GLOW=new THREE.ShaderMaterial({uniforms:uni(),vertexShader:GVS,fragmentShader:GFS,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,transparent:true,depthWrite:false})}
 const[g,h]=cache[name]||(cache[name]=(()=>{const k=new Kit;o.geo(k);return k.done()})());
 const mat=BASE.clone(),gm=GLOW.clone(),u=mat.uniforms,obj=new THREE.Group,grp=new THREE.Group;let seed=Math.random()*20;gm.uniforms=u;u.uSP=LIT.sp;u.uSC=LIT.sc;
 grp.add(new THREE.Mesh(g,mat),new THREE.Mesh(h,gm));obj.add(grp);u.uS.value=o.s||6;if(o.u)u.uU.value.set(...o.u);
 const[j0,j1]=o.j||[.1,.6],tl=o.tilt||0,tw=o.twitch??.12,ls=[u.uL0.value,u.uL1.value,u.uL2.value];
 return{obj,uX:u.uX.value,uK:u.uK.value,get seed(){return seed},set seed(v){seed=v},update(t,b,hue,hurt=0,e){
  const dmg=e&&e.max?max(0,min(1,1-e.hp/e.max)):0,rage=e&&e.mad?1:o.boss?dmg*.5:0;
  const T=t+seed*(o.boss?0:1),sp=1+rage*.35;u.uT.value=T*sp;u.uB.value=b;u.uH.value=hurt;u.uD.value=dmg;u.uR.value=rage;
  // jaws creep open, then snap shut as the beat lands
  u.uJ.value=j0+(j1-j0)*(.6+.4*sin(T*2.6))*(1-b)*(1+rage*.25);u.uI.value=.1+.32*sin(T*.9)+b*.4-rage*.15;
  setHue(u.uC0.value,hue);setHue(u.uC1.value,hue+120);setHue(u.uC2.value,hue+240);
  // flesh: the colours pale towards bone, so that only the wet edges still shine in the light of the music
  if(o.pale){u.uC0.value.lerp(PALE[0],o.pale);u.uC1.value.lerp(PALE[1],o.pale);u.uC2.value.lerp(PALE[2],o.pale)}
  for(let i=0;i<3;i++){const a=T*.9+i*TAU/3+b*1.1;ls[i].set(cos(a),sin(a)*.95+.12,.12+.22*sin(T*.7+i*2)).normalize()}
  const k=pow(max(0,sin(T*1.37)),24)*tw;grp.rotation.set(tl+k*sin(T*43),sin(T*.8)*.12+k*sin(T*37),sin(T*1.1)*.07+k*sin(T*51));grp.position.y=sin(T*2.2)*(o.boss?.08:.04);grp.scale.setScalar(1+b*(o.boss?.04:.07));
  if(o.extra)o.extra(grp,u,T,b,rage)}}}
/* ---------- the twelve ---------- */
const S=[-1,1];
// a jointed, thorned leg from the hip out along angle a
const leg=(k,h,s,a,out,up,down,r,ph,o={})=>{const d=[cos(a)*s,0,sin(a)],m={mt:1,ph,sd:s,pv:h,...o},kn=add(add(h,d,out*.52),[0,up,0]),ft=add(add(h,d,out),[0,-down,0]),mid=add(add(h,d,out*.86),[0,up*.35-down*.2,0]);
 k.tube([h,kn,mid,ft],u=>r*(u<.06?.8:1.15-u*.95)*(1+.35*exp(-pow((u-.36)*14,2))),9,5,{...m,L:u=>u*6});
 k.tooth(kn,add([0,r*3.2,0],d,-r*1.2),r*.75,{...m,m:0,e:0});k.tooth(mid,add([0,r*2,0],d,r*1.6),r*.5,{...m,m:0,e:0})};
const skull=(k,c,r,o={})=>k.blob(c,r,18,24,{m:2,e:.55,L:(u,v)=>{const a=u*PI,b=v*TAU,d=[sin(a)*sin(b),cos(a),sin(a)*cos(b)];return .8*(1-min(1,1.5*max(bump(d,.44,-.02,.9,.05),bump(d,-.44,-.02,.9,.05),bump(d,0,-.42,.9,.02))))},...o},d=>1-.42*bump(d,.44,-.02,.9,.045)-.42*bump(d,-.44,-.02,.9,.045)-.24*bump(d,0,-.42,.9,.014)+.16*bump(d,.45,.36,.85,.03)+.16*bump(d,-.45,.36,.85,.03)+.16*bump(d,.7,-.4,.65,.04)+.16*bump(d,-.7,-.4,.65,.04)-(d[1]<-.45?(-.45-d[1])*.55:0)-.2*bump(d,1,-.2,.1,.08)-.2*bump(d,-1,-.2,.1,.08));
const G={
// a machine that looks like a skull: a pressure hull with two sensor slits and a grille, a fan of radiators, eight arms of steel links
medusa(k){const B=new THREE.BoxGeometry(1,1,1),H=(p,s,r,o)=>k.hard(B,p,r,s,o),D={m:0,e:0};
 k.hard(new THREE.IcosahedronGeometry(1,2),[0,.50,-.24],[.15,0,0],[.54,.50,.78]);H([0,.60,.30],[.52,.16,.24],[.55,0,0]);
 for(const s of S){H([s*.23,.42,.42],[.42,.11,.30],[.25,s*.35,-s*.42]);H([s*.22,.28,.40],[.26,.15,.12],[0,s*.3,-s*.30],D);H([s*.21,.285,.475],[.21,.045,.03],[0,s*.3,-s*.34],{m:7,c:0,e:1.2});k.glow([s*.21,.285,.5],.26,{c:0});
  H([s*.36,.08,.26],[.13,.34,.34],[0,s*.35,s*.22]);H([s*.44,.36,-.10],[.12,.30,.62],[0,0,s*.12],{e:.8});k.hard(new THREE.CylinderGeometry(.10,.13,.34,8),[s*.50,.18,-.30],[PI/2,0,0],[1,1,1],{c:1})}
 H([0,.20,.50],[.07,.16,.08],[-.2,0,0],D);H([0,.02,.34],[.46,.28,.06],[0,0,0],{m:7,c:0,e:.6});for(let i=0;i<9;i++)H([(i-4)*.058,.02-.03*(abs(i-4)<2?1:0),.41-.010*(i-4)**2*.5],[.032,.30,.07],[0,0,0]);
 const j={mt:2,pv:[0,.05,0],sd:.6};H([0,-.20,.36],[.50,.09,.12],[0,0,0],j);for(const s of S)H([s*.27,-.12,.16],[.07,.10,.44],[0,-s*.06,0],j);
 const fin=new THREE.ConeGeometry(.5,1,4);for(let i=0;i<9;i++){const a=(i-4)*.36,x=sin(a),y=cos(a),l=.95-.13*abs(i-4)+.22*(i%2);k.hard(fin,[x*(.36+l/2),.46+y*(.36+l/2),-.50],[-.45,0,-a],[.13,l,.42],{c:i%3,e:.7});k.tube([[x*.42,.46+y*.42,-.34],[x*(.36+l*.95),.46+y*(.36+l*.95),-.62-l*.22]],.014,3,4,{m:7,c:i%3,e:.9})}
 k.hard(new THREE.TorusGeometry(.40,.075,4,8),[0,-.16,-.10],[PI/2,0,0],[1,1,1],{c:1});
 for(let i=0;i<8;i++){const a=i/8*TAU+.39,x=sin(a),z=cos(a),P=[[x*.36,-.18,z*.36-.1],[x*.74,-.30,z*.6-.1],[x*.80,-.66,z*.62-.1],[x*.52,-1.02,z*.42],[x*.60,-1.36,z*.5+.1]],m={mt:3,ph:i*1.7,c:i%3};k.tube(P,.026,14,4,{...m,w:u=>u,L:u=>u*14,e:1.6});
  for(let q=0;q<9;q++){const u=(q+.6)/9.6,p=spline(P,u),n=norm(add(spline(P,min(1,u+.03)),p,-1));const r=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(...n))),w=.115*(1-u*.55);H(p,[w,.105,w],[r.x,r.y,r.z],{...m,w:u})}
  for(const s of[-1,0,1])k.tooth(P[4],[x*.06+s*.08,-.20,.10+z*.05],.026,{...m,w:1})}},
widow(k){
 k.blob([0,.3,-.42],[.44,.4,.5],14,16,{L:(u,v)=>u*7,c:0,e:1.4},d=>1+.1*sin(d[2]*14)-.15*bump(d,0,.2,1,.2));
 for(let i=0;i<9;i++){const a=i/8*PI-PI/2;k.tooth([sin(a)*.3,.3+cos(a)*.34,-.42+.12*(i%2)],[sin(a)*.3,cos(a)*.42,-.12],.07,{m:0,e:0})}
 k.blob([0,.06,.2],[.3,.24,.32],10,12,{L:u=>u*4,c:1},d=>1+.15*bump(d,0,.8,.5,.08));
 const A=[1.05,.42,-.2,-.85];for(const s of S)for(let i=0;i<4;i++)leg(k,[s*.2,.05,.32-.15*i],s,A[i],.98,.55-.04*i,.62,.085,i*PI+(s>0?PI/2:0),{c:i%3});
 for(const s of S){k.tooth([s*.11,-.02,.46],[-s*.03,-.44,.12],.1,{mt:7,sd:-s*.6,pv:[s*.13,0,.4],e:1.2},[s*.09,.04,.12]);leg(k,[s*.16,-.02,.42],s,1.35,.3,.12,.3,.05,s,{c:2});
  k.eye([s*.1,.13,.47],.085,{c:0});k.eye([s*.21,.17,.38],.06,{c:0});k.eye([s*.07,.26,.41],.05,{c:1});k.eye([s*.17,.27,.31],.04,{c:1},undefined,4)}},
harrow(k){for(const s of S){const pv=[s*.1,.2,-.1],m={mt:4,sd:s,pv},top=u=>.22+.62*sin(min(1,u*1.25)*PI*.62)-.25*u*u;
  const X=u=>s*(.08+u*1.02);
  k.grid((u,v)=>{const sc=.72+.28*abs(cos(u*3.5*PI)),l=(1.12-u*.72)*sc;return[X(u)+s*v*.06*u,top(u)-v*l,-.12-u*.12+.13*sin(v*PI)]},21,7,{...m,m:4,c:0,e:1.3,w:u=>u,L:(u)=>u*7},0);
  k.tube([0,.25,.5,.75,1].map(u=>[X(u),top(u),-.1-u*.12]),u=>.075*(1-u*.6),10,5,{...m,c:1,w:u=>u,L:u=>u*8});
  for(let f=1;f<4;f++){const u=f/3.5;k.tube([[X(u*.8),top(u*.8),-.1-u*.12],[X(u),top(u)-.35,-.03-u*.12],[X(u)+s*.04*u,top(u)-(1.12-u*.72)*1.02,-.1-u*.12]],v=>.04*(1-v*.8),5,4,{...m,c:2,w:u,L:v=>v*4})}
  k.tooth([X(.8),top(.8),-.2],[s*.08,.3,.12],.05,{...m,w:.8});
  k.tube([[s*.13,.48,.1],[s*.3,.72,0],[s*.26,.98,.12]],u=>.075*(1-u),6,5,{L:u=>u*6,c:1});
  for(let i=0;i<3;i++)k.eye([s*(.1+.06*i),.45+.05*i,.45-.09*i],.055-.008*i,{c:1});
  k.tube([[s*.1,-.2,0],[s*.24,-.5,.16],[s*.14,-.82,.05]],u=>.07*(1-u*.7),5,4,{mt:3,ph:s,w:u=>u*.6});for(let i=-1;i<2;i++)k.tooth([s*.14,-.76,.05],[i*.09,-.2,.14],.035,{mt:3,ph:s,w:.6})}
 k.tube([[0,.4,.0],[0,.1,.06],[0,-.3,-.05],[0,-.62,-.25],[0,-.95,-.1]],u=>.23*(1-u*.9)*(1+.12*sin(u*50)),12,8,{L:u=>u*9,c:2,e:1.5});
 k.head([0,.36,.2],[.24,.24,.36],{c:0},{mt:2,sd:-.35,pv:[0,.36,0]},{mt:2,sd:.9,pv:[0,.32,0]},9,.75)},
maw(k){const T=[0,0,.1];k.blob([0,0,-.25],[.74,.7,.62],15,18,{L:u=>u*6,c:0},d=>(d[2]>.55?.9:1)*(1+.1*sin(d[0]*11)*sin(d[1]*9)));
 k.grid((u,v)=>{const a=u*TAU,b=v*TAU,r=.66+.17*cos(b)+.035*sin(a*11);return[sin(a)*r,cos(a)*r,.26+.2*sin(b)]},36,7,{c:1,L:u=>u*18,e:1.2,mt:8,w:.18,pv:T});
 k.grid((u,v)=>{const a=v*TAU,r=lerp(.62,.06,pow(u,.7));return[sin(a)*r,cos(a)*r,.32+.02-u*.18]},7,20,{m:3,c:2,L:u=>.25+u*.75});k.glow([0,0,.4],.62,{c:2});
 for(let i=0;i<16;i++){const a=i/16*TAU+.1,x=sin(a),y=cos(a),l=i%3?.3:.44;k.tooth([x*.63,y*.63,.36],[-x*l,-y*l,.2],.085,{mt:8,w:.45,pv:T,e:1.25},[0,0,.09])}
 for(let i=0;i<12;i++){const a=i/12*TAU,x=sin(a),y=cos(a);k.tooth([x*.42,y*.42,.27],[-x*.2,-y*.2,.12],.05,{mt:8,w:.25,pv:T,e:.8})}
 const E=[[-.46,.6,.13],[-.17,.76,.1],[.12,.75,.15],[.42,.62,.1],[-.7,.3,.09],[.68,.36,.12],[-.74,.02,.07],[.76,.06,.06],[.6,-.42,.08],[-.62,-.36,.1]];for(const[x,y,r]of E)k.eye([x,y,.4],r,{c:0},[x*.4,.2,1],7);for(let i=0;i<7;i++){const a=(i/6*2-1)*1.1;k.tooth([sin(a)*.72,cos(a)*.7,0],[sin(a)*.3,cos(a)*.36,-.12],.1,{m:0,e:0,c:i%3})}
 for(let i=0;i<7;i++){const a=PI*.62+i/6*PI*.76,x=sin(a),y=cos(a);k.tube([[x*.6,y*.6,-.1],[x*.85,y*.85,-.05],[x*1.0,y*1.08,.12]],u=>.09*(1-u*.9),6,4,{mt:3,ph:i*2,w:u=>u*.8,c:i%3,L:u=>u*6})}},
wretch(k){const P=[[0,.72,.42],[0,.52,.2],[0,.12,.12],[0,-.32,.14],[0,-.72,-.05],[0,-.78,-.5],[0,-.5,-.95]],R=u=>.23*(1-u*.55)*(.78+.34*(1-(u*13)%1));
 k.tube(P,R,39,9,{flat:.62,L:u=>u*13,c:0,e:1.7});
 for(let i=0;i<11;i++){const u=.06+i*.078,p=spline(P,u),l=.62*(1-i*.045);for(const s of S){const m={mt:1,ph:i*.85+(s>0?PI:0),sd:s,pv:p,c:i%3};k.tube([p,[p[0]+s*l*.6,p[1]+.16,p[2]+.1],[p[0]+s*l*1.12,p[1]-.14,p[2]+.26]],u=>.062*(1-u*.88),5,4,{...m,L:u=>u*4,e:1})}}
 k.blob([0,.76,.46],[.29,.2,.28],10,12,{L:u=>u*3,c:1},d=>1+.2*bump(d,.7,.5,.5,.05)+.2*bump(d,-.7,.5,.5,.05));
 k.blob([0,.68,.62],[.12,.1,.1],4,7,{m:3,c:1,L:()=>1});
 for(const s of S){k.tube([[s*.2,.66,.55],[s*.42,.58,.78],[s*.2,.42,1.0],[s*.02,.4,.98]],u=>.085*(1-u*.9),8,5,{mt:7,sd:s*.7,pv:[s*.18,.68,.5],m:2,L:u=>.3+u,e:1});
  k.tube([[s*.12,.9,.5],[s*.42,1.12,.55],[s*.78,.98,.8]],u=>.034*(1-u*.8),7,4,{mt:3,ph:s,w:u=>u,c:2,L:u=>u*7});
  k.eye([s*.15,.82,.68],.085,{c:0});k.eye([s*.25,.86,.56],.055,{c:0});k.eye([s*.06,.92,.62],.045,{c:0},undefined,4);k.tooth([s*.07,.64,.68],[0,-.18,.06],.04)}},
thorn(k){const r=rng(77);k.blob([0,0,-.05],[.5,.5,.46],14,18,{L:u=>u*5,c:0,e:1.3},d=>1+.09*sin(d[0]*13)*sin(d[1]*13)-.12*bump(d,0,0,1,.12));
 const N=54;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996,q=sqrt(1-y*y),d=[cos(a)*q,y,sin(a)*q];if(d[2]>.72)continue;const l=.4+.28*(i%3==0)+r()*.1,b=add([0,0,0],d,.4);
  k.tube([b,add(b,d,l*.5),add(add(b,d,l),[0,0,.06])],u=>.082*(1-u)*(1+.2*sin(u*20)),4,4,{mt:5,ph:r()*6,w:u=>u,L:u=>u*4,c:i%3,e:1.6})}
 k.eye([0,.02,.3],.3,{c:1},[0,.1,1],10);
 for(let i=0;i<16;i++){const a=i/16*TAU,x=sin(a),y=cos(a);k.tooth([x*.36,y*.36,.36],[-x*.2,-y*.2,.22],.058,{mt:8,w:.2,pv:[0,0,.3],e:1.2},[x*.03,y*.03,.06])}},
hammer(k){
 k.blob([0,.0,.42],[.98,.17,.3],12,26,{L:(u,v)=>u*4,c:0,e:1.3},d=>{const x=abs(d[0]);return 1+.0*x+.25*bump(d,0,0,1,.3)});
 k.tube([[-.9,.02,.5],[-.45,.1,.66],[0,.12,.72],[.45,.1,.66],[.9,.02,.5]],.05,14,5,{c:1,L:u=>u*14,e:1.5});
 const P=[[0,.02,.4],[0,.06,0],[.3,.25,-.32],[.2,.55,-.55],[-.25,.78,-.55],[-.3,1.02,-.3],[0,1.16,-.1]];
 k.tube(P,u=>.27*(1-u*.88)*(1+.06*sin(u*90)),26,9,{L:u=>u*16,c:2,e:1.5});
 for(let i=1;i<10;i++){const u=i/10.5,p=spline(P,u);k.tooth(p,[.1*(i%2?1:-1),.5*(1-u*.6),-.1],.09*(1-u*.4),{m:4,c:i%3,e:1})}
 const pv=[0,-.02,.25];for(const s of S){k.eye([s*.93,.03,.5],.14,{c:0},[s*.4,.2,1],7);k.eye([s*.72,.12,.6],.05,{c:1},undefined,4);k.eye([s*.55,.13,.65],.045,{c:1},undefined,4);
  k.tube([[s*.2,-.1,.1],[s*.5,-.4,.1],[s*.75,-.55,.3]],u=>.1*(1-u*.9),6,5,{mt:3,ph:s,w:u=>u,c:1,flat:.5})}
 k.blob([0,-.14,.5],[.4,.1,.26],5,12,{m:3,c:1,L:()=>1});k.glow([0,-.2,.8],.4,{c:1});
 k.blob([0,-.24,.42],[.42,.14,.36],8,12,{mt:2,sd:1,pv,c:0,L:u=>u*3},d=>d[1]>0?.35:1);
 for(let i=0;i<11;i++){const a=(i/10*2-1)*1.25,x=sin(a),z=cos(a);k.tooth([x*.44,-.1,.44+z*.28],[0,-.24-.1*(i%2),.05],.055,{e:1.2});if(i<10)k.tooth([sin(a+.12)*.36,-.22,.42+cos(a+.12)*.3],[0,.22,.05],.048,{mt:2,sd:1,pv,e:1.2})}},
crown(k){k.blob([0,-.42,0],[.5,.42,.46],12,16,{L:u=>u*6,c:0,e:1.4},d=>1+.08*sin(d[0]*16)+.1*bump(d,0,-1,0,.2));
 for(let i=0;i<12;i++){const a=i/12*TAU+.13,x=sin(a),z=cos(a),h=z>.3?.35:.98,o=z>.3?.95:.62+.1*(i%2);
  k.tube([[x*.34,-.3,z*.3],[x*.72,-.12,z*.55],[x*o*1.12,h*.45,z*.6],[x*o,h*.85,z*.42],[x*o*.72,h,z*.5]],u=>.105*(1-u*.86)*(1+.12*sin(u*55)),13,5,{mt:3,ph:i*1.3,w:u=>u*.85,c:i%3,L:u=>u*11,e:1.5});
  k.tooth([x*o*.72,h,z*.5],[-x*.2,-.1,.12],.05,{mt:3,ph:i*1.3,w:.85})}
 for(let i=0;i<9;i++){const a=(i/8*2-1)*1.2;k.eye([sin(a)*.46,-.3+.05*(i%2),cos(a)*.42],.06+.025*(i%2),{c:1},[sin(a)*.6,.25,1])}
 const pv=[0,-.5,.25];k.blob([0,-.52,.36],[.2,.14,.14],5,10,{m:3,c:2,L:()=>1});k.glow([0,-.52,.6],.42,{c:2});
 for(const y of S)for(const s of S)k.tube([[s*.2,-.52+y*.14,.3],[s*.2,-.52+y*.2,.58],[s*.05,-.52+y*.05,.78]],u=>.13*(1-u*.92),6,5,{mt:7,sd:s*.6,pv:[s*.2,-.52,.3],m:2,L:u=>.2+u,e:1});
 for(let i=0;i<8;i++){const a=i/8*TAU;k.tooth([sin(a)*.25,-.52+cos(a)*.2,.42],[-sin(a)*.12,-cos(a)*.1,.14],.05,{mt:8,w:.12,pv})}},
reaper(k){
 k.tube([[0,.52,.22],[0,.3,.12],[0,.0,-.02],[0,-.25,-.2],[0,-.3,-.6],[0,-.1,-.95]],u=>u<.42?.1+.05*sin(u*7):.1+.17*sin((u-.42)*5.2),18,8,{L:u=>u*12,c:0,e:1.5});
 k.grid((u,v)=>{const a=v*TAU,w=lerp(.34,.035,pow(u,.8)),y=lerp(.86,.4,u);return[sin(a)*w,y-.08*abs(sin(a))*(1-u)*-1,.3+cos(a)*w*.42+u*.14]},7,12,{c:1,L:u=>u*4});k.blob([0,.84,.28],[.31,.07,.14],5,12,{c:1,L:u=>u});
 for(const s of S){k.eye([s*.27,.82,.37],.14,{c:0},[s*.35,.15,1],8);k.eye([s*.07,.83,.42],.04,{c:2},undefined,4);
  k.tube([[s*.1,.9,.3],[s*.28,1.12,.2],[s*.6,1.16,.3]],u=>.03*(1-u*.8),6,4,{mt:3,ph:s,w:u=>u*.7});
  k.tube([[s*.03,.42,.44],[s*.13,.32,.52],[s*.02,.22,.52]],u=>.045*(1-u*.8),4,4,{m:2,mt:7,sd:s,pv:[s*.05,.42,.4],L:u=>.3+u});
  const pv=[s*.12,.3,.12],m={mt:2,sd:-.7,pv};
  k.tube([pv,[s*.42,.12,.25],[s*.72,.5,.2],[s*.82,.86,.2]],u=>.085*(1+.3*sin(u*9)),8,6,{...m,c:2,L:u=>u*5});
  k.tube([[s*.8,.88,.2],[s*1.02,.62,.4],[s*.92,.1,.62],[s*.58,-.38,.72]],u=>.15*(1-u*.97),11,6,{...m,flat:.3,up:[-s,0,.4],m:0,c:0,L:u=>u*9,e:1.8});
  for(let i=0;i<7;i++){const p=spline([[s*.8,.88,.2],[s*1.02,.62,.4],[s*.92,.1,.62],[s*.58,-.38,.72]],.15+i*.11);k.tooth(add(p,[-s*.05,0,0]),[-s*.17,-.08,.04],.04,{...m,e:1.2})}
  leg(k,[s*.08,-.12,-.1],s,.5,.75,.3,.75,.055,s>0?0:PI,{c:1});leg(k,[s*.08,-.2,-.35],s,-.35,.8,.35,.65,.055,s>0?PI:0,{c:2});
  k.grid((u,v)=>[s*(.06+v*.34*sin(u*2.6)),.25+u*.35-v*.1,-.15-u*.75],8,3,{m:4,c:0,mt:4,sd:s*.4,pv:[s*.06,.25,-.15],w:(u,v)=>v,L:(u,v)=>u*6},0)}},
ossuary(k){const bone={m:2,e:.7,L:()=>.75};
 k.tube([[0,.42,-.08],[0,.1,-.2],[0,-.3,-.16],[0,-.62,-.02],[0,-.95,-.25]],u=>.085*(1-u*.5)*(1+.35*sin(u*60)),24,6,bone);
 for(const s of S){for(let i=0;i<7;i++){const y=.34-i*.135,w=.42+.13*sin(i*.6)-(i>4?.09*(i-4):0),pv=[0,y,-.16];
   k.tube([pv,[s*w*.75,y+.06,-.12],[s*w*1.05,y-.05,.2],[s*w*.55,y-.13,.5],[s*.04,y-.16,.6]],u=>.052*(1.15-u*.75),9,4,{...bone,mt:7,sd:s*.75,pv})}
  leg(k,[s*.3,.36,-.02],s,.35,.98,.4,.95,.085,s>0?0:PI,{c:1});leg(k,[s*.2,-.5,-.1],s,-.15,.85,.42,.42,.065,s>0?PI:0,{c:2});
  for(let i=-1;i<2;i++)k.tooth([s*1.17,-.52,.32],[s*.05+i*.1,-.2,.2],.04,{mt:1,ph:s>0?0:PI,sd:s,pv:[s*.3,.36,-.02]});
  k.eye([s*.1,.68,.3],.055,{c:0});k.tooth([s*.16,.82,.0],[s*.28,.3,-.1],.07,{m:0,e:0},[s*.1,-.02,0])}
 skull(k,[0,.66,.1],[.25,.29,.27]);for(let i=0;i<7;i++)k.tooth([(i-3)*.045,.5,.31-abs(i-3)*.02],[0,-.15,.03],.026,{e:1.2});
 k.blob([0,-.04,.1],[.23,.28,.2],10,12,{m:3,c:0,mt:5,pv:[0,-.04,.1],w:.3,L:()=>.95},d=>1+.18*sin(d[1]*7+d[0]*5));k.glow([0,-.04,.3],.75,{c:0});
 for(let i=0;i<3;i++)k.eye([[-.09,.1,.02][i],[.02,.06,-.16][i],.3],.06,{c:1})},
stag(k){const c=[0,.22,.3];
 for(const s of S){k.blob([s*.045,.13,.63],[.03,.085,.09],5,6,{m:3,c:1,L:()=>.25},d=>1);k.tooth([s*.1,.46,.26],[s*.24,-.02,.1],.07,{m:0,e:0})}k.blob([0,.34,.05],[.27,.27,.3],11,14,{m:2,e:.55,L:()=>.8},d=>1-.4*bump(d,.62,.05,.75,.05)-.4*bump(d,-.62,.05,.75,.05)+.15*bump(d,.5,.5,.6,.04)+.15*bump(d,-.5,.5,.6,.04));
 k.tube([[0,.36,.14],[0,.26,.42],[0,.06,.68],[0,-.05,.74]],u=>.23*(1-u*.62)*(1+.3*exp(-pow((u-.22)*6,2))),10,9,{m:2,e:.55,L:u=>u>.86?.1:.7-u*.2,flat:.62});
 const pv=[0,.12,.1];k.tube([[0,.12,.14],[0,-.02,.38],[0,-.16,.62]],u=>.15*(1-u*.55),6,7,{m:2,e:.6,L:()=>.8,flat:.5,mt:2,sd:1,pv});k.blob([0,.1,.36],[.11,.07,.22],5,7,{m:3,c:1,L:()=>1});k.glow([0,.02,.55],.3,{c:1});
 for(const s of S){k.eye([s*.17,.35,.31],.1,{c:0},[s*.25,.15,1],7);
  for(let i=0;i<6;i++){const z=.36+i*.065,y=.2-i*.045;k.tooth([s*(.16-i*.014),y,z],[s*.03,-.21,.03],.036,{e:1.2});k.tooth([s*(.1-i*.008),y-.2,z-.02],[0,.14,.02],.028,{mt:2,sd:1,pv,e:1.2})}
  const M=[[s*.13,.5,.02],[s*.42,.62,-.08],[s*.66,.86,-.02],[s*.6,1.2,.08]];k.tube(M,u=>.075*(1-u*.82),12,5,{c:0,L:u=>u*9,e:1.8});
  for(const[u,x,y,z]of[[.25,-.02,.42,.12],[.42,.36,.02,.18],[.55,-.22,.42,.05],[.72,.34,.2,.1]])k.tube([spline(M,u),add(spline(M,u),[s*x*.6,y*.4,z*.6]),add(spline(M,u),[s*x,y,z])],v=>.055*(1-v*.9),5,4,{c:1,L:v=>v*4,e:1.6});
  const h={mt:3,ph:s*2,c:2};k.tube([[s*.25,-.1,0],[s*.62,-.2,.2],[s*.6,-.5,.45]],u=>.07*(1-u*.45),7,5,{...h,w:u=>u*.7,L:u=>u*6});for(let i=0;i<4;i++)k.tooth([s*.6,-.48,.45],[(i-1.5)*.13,-.3+.04*abs(i-1.5),.16],.036,{...h,w:.7},[(i-1.5)*.05,.05,.06])}
 k.grid((u,v)=>{const a=v*TAU,rag=1+.22*sin(a*7)*u*u,r=.13+.52*pow(u,1.2)+.05*cos(a*11)*u;return[sin(a)*r,.18-u*1.1*rag,cos(a)*r*.6-.14]},10,33,{m:4,c:2,e:.9,mt:3,ph:1,w:u=>u*.6,L:(u,v)=>v*11})},
wheel(k){const ring=(R,w,mt,sd,c)=>{k.grid((u,v)=>{const a=u*TAU,b=v*TAU,r=R+w*cos(b);return[sin(a)*r,cos(a)*r,sin(b)*w*.8]},36,5,{mt,sd,c,L:u=>u*24,e:1.6})};
 ring(.86,.085,9,.7,0);ring(.6,.07,10,1.1,1);
 for(let i=0;i<10;i++){const a=i/10*TAU,x=sin(a),y=cos(a);k.eye([x*.86,y*.86,.07],i%2?.1:.135,{mt:9,sd:.7,c:i%2},[0,0,1]);const b=a+PI/10;k.tooth([sin(b)*.9,cos(b)*.9,0],[sin(b)*.27,cos(b)*.27,.05],.075,{mt:9,sd:.7,m:0,e:0})}
 for(let i=0;i<6;i++){const a=i/6*TAU;k.eye([sin(a)*.6,cos(a)*.6,.06],.075,{mt:10,sd:1.1,c:2},[0,0,1],4);k.eye([sin(a+.5)*.6,cos(a+.5)*.6,-.06],.06,{mt:10,sd:1.1,c:2},[0,.01,-1],4)}
 k.blob([0,0,0],[.36,.36,.32],10,14,{c:2,L:u=>u*4},d=>1-.2*bump(d,0,0,1,.12));k.grid((u,v)=>{const a=v*TAU,r=.27*(1-u);return[sin(a)*r,cos(a)*r,.32-u*.1]},4,14,{m:3,c:0,L:u=>.3+u*.7});k.glow([0,0,.35],.55,{c:0});
 for(let i=0;i<14;i++){const a=i/14*TAU,x=sin(a),y=cos(a);k.tooth([x*.28,y*.28,.27],[-x*.2,-y*.2,.16],.05,{mt:8,w:.2,pv:[0,0,.2],e:1.2},[0,0,.05])}},
/* ---------- the three bosses ---------- */
ball(k){
 k.grid((u,v)=>{const a=u*PI,b=v*TAU,r=1.62*(1+.05*exp(-pow(a/.6,4)));return[sin(a)*cos(b)*r,sin(a)*sin(b)*r,cos(a)*r]},26,40,{m:5,c:0,L:u=>u});k.glow([0,0,1.7],1.5,{c:0});
 for(let i=0;i<11;i++){const a=i/11*TAU,x=cos(a),y=sin(a),pv=[x*1.12,y*1.12,1.34],tx=-y,ty=x; // iris blades sweep inwards from their hinges
  k.grid((u,v)=>{const w=(.34*(1-u)+.02)*(v*2-1),l=u*.95,ix=-x*(l*.62+w*.7)+tx*(l*.72-w*.7),iy=-y*(l*.62+w*.7)+ty*(l*.72-w*.7),X=pv[0]+ix,Y=pv[1]+iy;return[X,Y,sqrt(max(.1,3.35-X*X-Y*Y))+.05+.04*(1-abs(v*2-1))+i*.004]},7,3,{mt:15,sd:-1,pv,c:i%3,L:u=>u*4,e:1.6},0)}
 for(const s of S){ // eyelids: ridged shells that gape and slam, with thorn lashes
  k.grid((u,v)=>{const a=(.34+u*1.45)*s,b=(v*2-1)*1.42,r=1.84+.09*sin(u*24)+.1*(1-u),c=cos(b);return[sin(b)*r,sin(a)*c*r,cos(a)*c*r]},16,26,{mt:2,sd:-s*.55,c:s>0?0:1,L:u=>u*6,e:1.6},0);
  for(let i=0;i<13;i++){const b=(i/12*2-1)*1.25,a=.34*s,c=cos(b),d=[sin(b),sin(a)*c,cos(a)*c],l=.42+.22*cos(b);k.tooth(add([0,0,0],d,1.85),[d[0]*l*.7,-s*.18+s*.1,d[2]*l],.11,{mt:2,sd:-s*.55,e:1},[0,s*.12,0])}
  for(let i=0;i<9;i++){const b=(i/8*2-1)*1.15,a=1.1*s,c=cos(b),d=[sin(b),sin(a)*c,cos(a)*c];k.tooth(add([0,0,0],d,1.8),add([0,0,0],d,.62+.35*cos(b)),.17,{mt:2,sd:-s*.55,m:0,c:i%3,e:1})}}
 for(let i=0;i<9;i++){const a=i/9*TAU+.3,x=cos(a),y=sin(a);k.tube([[x*.7,y*.7,-1.3],[x*1.7,y*1.6,-1.2],[x*2.2,y*1.9,-.5],[x*2.7,y*2.4,-.1]],u=>.25*(1-u*.9)*(1+.1*sin(u*60)),16,6,{mt:3,ph:i*1.4,w:u=>u*1.6,c:i%3,L:u=>u*14,e:1.5})}
 for(let i=0;i<8;i++){const o={mt:11,ph:i/8*TAU+.05,w:2.42,c:1+i%2};k.eye([0,0,0],i%2?.24:.33,o,[0,.15,1],8);for(let j=0;j<5;j++){const a=j/5*TAU;k.tooth([sin(a)*.2,cos(a)*.2,-.05],[sin(a)*.32,cos(a)*.32,-.12],.07,{...o,m:0,e:0})}}},
// a thing from under the ice of some moon: one great ribbed bladder, five wet lips that pump, one inside the other, and thin legs that feel their way round them
sub(k){const r=rng(31),at=Math.atan2;
 k.grid((u,v)=>{const h=lerp(1.02,PI,u),a=v*TAU,s=sin(h),q=(1+.085*pow(abs(sin(a*7)),.6)*s-.06*sin(cos(h)*17)*s+.12*exp(-pow((a-3.6)*2,2)-pow((h-1.7)*2.4,2))+.10*exp(-pow((a-5.2)*2.6,2)-pow((h-1.5)*3,2)))*s;return[sin(a)*q*1.66,cos(a)*q*1.5+.10,-1.0+cos(h)*1.55]},26,46,{c:0,L:u=>u*6,e:.35});
 k.grid((u,v)=>{const a=v*TAU,q=1.36*pow(1-u,.62)+.10,h=1+.05*sin(a*9+u*5);return[sin(a)*q*h,cos(a)*q*.94*h+.05,.25-u*2.0]},16,30,{m:3,c:1,L:u=>.12+.35*u,mt:12,w:u=>.1+.3*u});
 for(let j=0;j<5;j++){const R=1.42-.27*j,z=.42-.34*j,w=.15-.012*j,ph=j*1.7;k.grid((u,v)=>{const a=u*TAU,b=v*TAU,q=R*(1+.055*sin(a*3+ph)+.03*sin(a*7+ph*2)),t=w*(1+.28*sin(a*(13-j)+ph));return[sin(a)*(q+t*cos(b)),cos(a)*(q*.93+t*cos(b))+.05,z+t*1.25*sin(b)]},72,8,{m:j%2?3:0,c:j%3,L:u=>j%2?.35+.2*sin(u*60):u*16,e:.8,mt:12,w:.10+.09*j});
  const n=30-j*4;for(let i=0;i<n;i++){const a=(i+r()*.6)/n*TAU,x=sin(a),y=cos(a),l=(.22+.36*r()*r())*(1-.1*j);k.tooth([x*R*.93,y*R*.87+.05,z+.10],[-x*l*.9,-y*l*.9,l*.55],.028+.016*r(),{mt:12,w:.10+.09*j,e:.95},[x*.03,y*.03,l*.28])}}
 k.grid((u,v)=>{const a=v*TAU,q=.42*(1-u*.8);return[sin(a)*q,cos(a)*q+.05,-.95-u*.9]},8,18,{m:3,c:1,L:u=>.5+.5*u,mt:12,w:.4});k.glow([0,.05,-.7],.75,{c:1});
 for(const s of S){for(let i=0;i<5;i++){const y=.85-i*.36,x=1.36-.10*abs(i-2);k.tube([[s*(x-.12),y+.16,-.10],[s*(x+.16),y+.02,-.42],[s*(x+.10),y-.14,-.86]],u=>.055*sin(PI*min(1,u+.08))+.012,8,5,{m:3,c:1,L:()=>.9,mt:5,pv:[0,0,-1],w:.12})}
  for(let i=0;i<7;i++){const a=.55+i*.36,x=sin(a),y=cos(a),L=1+.25*((i*3)%4)/3,ph=i*1.3+(s>0?0:PI),m={mt:3,ph,c:i%3},P=[[s*x*1.35,y*1.25,-.55],[s*x*2.15*L,y*1.75*L+.45,-.35],[s*x*2.75*L+s*.2,y*1.95*L-.35,.35],[s*x*2.65*L+s*.15,y*1.75*L-1.35,1.15]];
   k.tube(P,u=>.085*(1-u*.8)*(1+.7*exp(-pow((u-.33)*16,2))+.6*exp(-pow((u-.68)*18,2))),20,6,{...m,w:u=>u*u*.8,L:u=>u*9,e:.5});k.tooth(P[3],[-s*.05,-.34,.12],.035,{...m,w:.8,m:0,e:0})}}
 for(let i=0;i<15;i++){const x=(i-7)*.17+.05*sin(i*5),l=1.3+1.5*r();k.tube([[x,-1.05,-.9-.3*r()],[x*1.25,-1.6,-.8],[x*1.1+.2*sin(i*3),-1.2-l*.6,-.5],[x*1.5,-1.2-l,-.25]],u=>.045*(1-u*.85),14,4,{mt:3,ph:i*1.9,w:u=>u*1.3,c:i%3,L:u=>u*14,e:.9})}
 // a clump of eyes, all on one side, no two alike
 for(const[a,q,R]of[[-.75,1.72,.17],[-.52,1.70,.085],[-.95,1.70,.10],[-.66,1.95,.10],[-.86,1.96,.065],[-.44,1.92,.05],[-1.12,1.74,.055],[.9,1.72,.06]])k.eye([sin(a)*q,cos(a)*q*.92,.12-(q-1.7)*1.1],R,{c:2,e:.8},[sin(a)*.5,.25,1],R>.12?9:6)},
hydra(k){
 k.blob([0,-1.75,-.5],[1.4,.68,1],14,22,{c:0,L:u=>u*9,e:1.4},d=>1+.1*sin(d[0]*9)*sin(d[2]*8)+.14*bump(d,0,.6,.8,.1));
 k.blob([0,-1.55,.5],[.62,.34,.24],7,12,{m:3,c:1,L:()=>.95,mt:5,pv:[0,-1.55,.5],w:.2});k.glow([0,-1.5,.8],1,{c:1});for(let i=0;i<11;i++){const a=i/11*TAU;k.tooth([sin(a)*.66,-1.55+cos(a)*.36,.58],[-sin(a)*.3,-cos(a)*.26,.24],.1,{mt:8,w:.3,pv:[0,-1.55,.5],e:1.2})}
 const H=[[-1.55,.3,1,0],[0,1.35,.45,2.1],[1.55,.5,.9,4.2]];
 H.forEach(([x,y,z,ph],n)=>{const P=[[x*.4,-1.4,-.5],[x*1.05,-.75,-.75],[x*1.25,y-.75,-.6],[x*1.05,y-.05,-.15],[x,y,z-.35]],nk={mt:13,ph,w:u=>u*u,c:n};
  k.tube(P,u=>.5*(1-u*.42)*(1+.07*sin(u*80)),24,9,{...nk,L:u=>u*17,e:1.7});
  for(let i=1;i<9;i++){const u=i/9.5,p=spline(P,u);k.tooth(add(p,[0,.12,-.12]),[x*.05,.36,-.32],.12,{...nk,w:u*u,m:0,e:0})}
  const c=[x,y,z],pv=[x,y,z-.4],up={mt:14,ph,sd:-.4,pv},lo={mt:14,ph,sd:.85,pv};k.head(c,[.6,.6,.95],{c:n,e:1.5},up,lo,13,.62);
  for(const s of S){k.eye([x+s*.3,y+.4,z+.56],.15,{...up,c:n+1},[s*.3,.2,1],7);k.eye([x+s*.46,y+.33,z+.32],.1,{...up,c:n+1},[s*.5,.3,1]);k.eye([x+s*.15,y+.55,z+.4],.07,{...up,c:n+2});k.eye([x+s*.5,y+.12,z+.36],.06,{...up,c:n+1},[s*.5,.1,1]);
   k.tube([[x+s*.1,y+.46,z+.62],[x+s*.36,y+.62,z+.5],[x+s*.72,y+.85,z-.05]],u=>.1*(1.1-u),6,5,{...up,c:n,e:0});
   for(let i=0;i<3;i++)k.tube([[x+s*.4,y+.4-i*.25,z-.25],[x+s*(.85-i*.05),y+.55-i*.36,z-.4],[x+s*(1.05-i*.12),y+.95-i*.6,z-.7]],u=>.15*(1-u*.96),6,5,{...(i<2?up:lo),c:n+i,L:u=>u*6,e:1.5})}});
 for(const s of S){leg(k,[s*1.1,-1.9,.1],s,.75,1.3,.35,.55,.2,s>0?0:PI,{c:1});for(let i=0;i<4;i++)k.tooth([s*(.5+i*.3),-1.15-i*.12,-.7],[s*.2,.65-i*.08,-.2],.17,{m:0,c:i%3,e:1})}}};
const foe=(id,n,pts,hp,sway,o={})=>{o.geo=G[id];return{n,pts,hp,sway,build:()=>make(id,o)}};
const FOES=[
 foe('medusa','Skull Medusa',20,1,t=>sin(t*1.6)*.28,{j:[0,.55]}),
 foe('widow','Razor Widow',20,1,t=>sin(t*3.1)*.1+sin(t*.9)*.24,{s:9,j:[0,.7]}),
 foe('harrow','Night Harrow',25,1,t=>sin(t*1.3)*.36,{s:7,j:[.02,.6]}),
 foe('maw','Abyss Maw',25,2,t=>sin(t*.9)*.2,{j:[.05,.8],tilt:-.18}),
 foe('wretch','Spinewretch',30,1,t=>sin(t*2.2)*.3,{s:9,j:[-.25,.7],u:[.09,4,-2,5]}),
 foe('thorn','Thornheart',30,1,t=>sin(t*1.9)*.22+sin(t*4.3)*.06,{j:[.05,.7]}),
 foe('hammer','Dread Hammer',35,1,t=>sin(t*1.7)*.38,{j:[0,.75],u:[.07,3,-3,5]}),
 foe('crown','Crown of Hunger',35,2,t=>sin(t*1.1)*.26,{j:[-.1,.8]}),
 foe('reaper','Glass Reaper',40,1,t=>sin(t*2.6)*.2+sin(t*.7)*.18,{s:7,j:[-.2,.55]}),
 foe('ossuary','Ossuary',40,2,t=>sin(t*2)*.18,{s:7,j:[0,.8]}),
 foe('stag','Gallows Stag',45,2,t=>sin(t*.8)*.34,{j:[.02,.5],twitch:.2}),
 foe('wheel','Wheel of Ruin',50,2,t=>sin(t*1.2)*.4,{j:[.1,.8]})];
const shake=(g,u,t,b,r)=>{g.position.x=sin(t*31)*.05*r;g.rotation.z+=sin(t*27)*.025*r};
const boss=(id,o)=>(o={boss:1,twitch:.03,extra:shake,...o,geo:G[id]},()=>make(id,o));
return{FOES,KIT3:{make:(id,geo,o)=>()=>make(id,{boss:1,twitch:.03,extra:shake,...o,geo}),leg,skull,bump,rng,spline,S},BOSS3D:{ball:boss('ball',{j:[-.42,.5]}),sub:boss('sub',{s:3,j:[.1,.8],pale:.62}),hydra:boss('hydra',{s:3,j:[-.12,.75]})}}})();
