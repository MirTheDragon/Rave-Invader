/* ---------- GRAVEMOTHER: the first titan. A brood spider that stands over the road with her young asleep on her back. ----------
   Eight long legs hold on to the edges of the road. When she strikes it is one of these very legs that comes all the way down the lane.
   A limb is four pieces between five joints. The joints are worked out here on every frame and the vertex shader hangs the pieces on them,
   so one instanced mesh holds the eight legs and the four reaping arms that unfold beside her jaws in stage 3. */
const GM=(()=>{
/* ---------- geometry: a small bag of tubes, balls and spikes ---------- */
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const bag=()=>({p:[],n:[],M:[],A:[],P:[],i:[]});
// o: m material, s seed or colour, L(u,v) coordinate, e strength, A motion (four numbers), P pivot
function grid(k,f,nu,nv,o={}){const b=k.p.length/3;
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;k.p.push(...f(u,v));k.n.push(0,0,0);k.M.push(o.m||0,o.L?o.L(u,v):u,o.s||0,o.e??1);k.A.push(...(o.A||[0,0,0,0]));k.P.push(...(o.P||[0,0,0]))}
 const at=i=>k.p.slice(i*3,i*3+3),w=nv+1,tri=(a,c,d)=>{const A=at(a),x=crs(add(at(c),A,-1),add(at(d),A,-1));if(hypot(...x)<1e-9)return;for(const q of[a,c,d])for(let m=0;m<3;m++)k.n[q*3+m]+=x[m];k.i.push(a,c,d)};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*w+j;tri(a,a+w,a+w+1);tri(a,a+w+1,a+1)}
 for(let i=0;i<=nu;i++){const a=(b+i*w)*3,c=a+nv*3,s=[0,1,2].map(m=>k.n[a+m]+k.n[c+m]);s.forEach((v,m)=>k.n[a+m]=k.n[c+m]=v)} // close the seam
 for(let q=b*3;q<k.n.length;q+=3){const n=nrm(k.n.slice(q,q+3));for(let m=0;m<3;m++)k.n[q+m]=n[m]}}
function tube(k,pts,r,n,s,o={}){const cv=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'catmullrom',.5),C=[],F=[];let up=o.up||[0,0,1];for(let i=0;i<=n;i++)C.push(cv.getPoint(i/n).toArray());
 for(let i=0;i<=n;i++){const t=nrm(add(C[min(n,i+1)],C[max(0,i-1)],-1));let a=add(up,t,-dot(up,t));if(hypot(...a)<.05)a=add([1,0,0],t,-t[0]);a=nrm(a);F.push([a,crs(t,a)]);up=a}
 grid(k,(u,v)=>{const i=Math.round(u*n),a=v*TAU,q=r(u,a)+1e-3;return add(add(C[i],F[i][0],cos(a)*q*(o.fl||1)),F[i][1],sin(a)*q)},n,s,o)}
const ball=(k,c,r,nu,nv,o={})=>grid(k,(u,v)=>{const a=u*PI,b=v*TAU;return[c[0]+sin(a)*cos(b)*r[0],c[1]+sin(a)*sin(b)*r[1],c[2]+cos(a)*r[2]]},nu,nv,o);
const spike=(k,a,d,r,o={},bend=[0,0,0],n=4)=>tube(k,[a,add(add(a,d,.5),bend),add(a,d)],u=>r*(1-u)**.8,n,3,{m:2,...o});
function geo(k,G=new THREE.BufferGeometry()){for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['aM',k.M,4],['aA',k.A,4],['aP',k.P,3]])G.setAttribute(n,new THREE.Float32BufferAttribute(a,s));G.setIndex(k.i);return G}
const many=(g,n,fill,size)=>{const G=new THREE.InstancedBufferGeometry();G.index=g.index;for(const a in g.attributes)G.setAttribute(a,g.attributes[a]);const a=[];for(let i=0;i<n;i++)a.push(...fill(i));G.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(a),size));G.instanceCount=n;return G};
const saw=q=>{q-=floor(q);return q<.82?q/.82:(1-q)/.18};

/* One limb. x is across, y is the outer side of the bend, z is the length along the piece (its nominal length is LN). aA.x says which piece. */
const LN=[7,6,3.2,6];
function limbGeo(){const k=bag();
 const piece=(i,n,r,sx,o={})=>{const l=LN[i];grid(k,(u,v)=>{const a=v*TAU,q=r(u),c=cos(a),s=sin(a);return[c*q*sx*(1-.25*abs(s)),s*q*(s>0?1.25:.9)*(1+.12*cos(a*6)),u*l]},n,8,{m:0,A:[i,0,0,0],L:u=>u*(o.n||7),e:.3+i*.2,...o})};
 const knob=(i,r)=>{for(const x of[-1,1])ball(k,[x*r*.55,0,0],[r*.6,r,r*.85],4,6,{m:0,A:[i,0,0,0],L:u=>u*2});spike(k,[0,r*.7,0],[0,r*1.7,-r*.7],r*.5,{A:[i,0,0,0]},[0,0,r*.4])};
 piece(0,21,u=>(.34+.5*sin(min(1,u*1.05+.1)*PI)**.7)*(.86+.24*saw(u*7)),.9);piece(1,21,u=>(.3+.4*(1-u)**.6*min(1,u*8+.4))*(.84+.26*saw(u*7)),.85);piece(2,10,u=>(.24+.2*sin(u*PI))*(.85+.25*saw(u*4)),.85,{n:4});
 knob(0,.62);knob(1,.66);knob(2,.46);knob(3,.42);
 // the last piece is a blade: broad, hollow ground, with a saw edge
 grid(k,(u,v)=>{const q=[[0,1.15],[.5,.35],[.3,-.35],[0,-1],[-.3,-.35],[-.5,.35],[0,1.15]][Math.round(v*6)],w=(.24+.62*sin(min(1,u*1.5+.05)*PI*.62)**1.4)*(1-u**2.6)+.01,t=q[1]<-.9?1+.28*saw(u*9):1;return[q[0]*w*1.05,q[1]*w*t+.5*sin(u*PI)-.1,u*LN[3]]},27,6,{m:4,A:[3,0,0,0],L:u=>u});
 for(let j=0;j<8;j++){const u=.06+j*.095;for(const x of[-1,1])spike(k,[x*.34*(1-u*.6),.25,u*LN[3]],[x*(.5-.3*u),.35,1.0],.12*(1-u*.5),{A:[3,0,0,0],m:4,L:()=>.3},[x*.12,0,-.1],3)}
 for(const x of[-1,1])tube(k,[0,.3,.6,.93].map(u=>[x*.44*(1-u*u),.42*sin(u*PI)+.18,u*LN[3]]),u=>.11*(1-u*.7)*(.7+.5*saw(u*8)),16,4,{A:[3,0,0,0],m:4,L:u=>u,up:[0,1,0]});
 // thorns and stiff hairs
 for(let i=0;i<3;i++)for(let j=0;j<(i==2?4:9);j++){const u=(j+.7)/(i==2?4.6:9.6),x=j%2?1:-1;spike(k,[x*.22,.42,u*LN[i]],[x*.28,.6+.55*sin(j*2.3)**2,.75],.13,{A:[i,0,0,0]},[0,.05,-.12],3);spike(k,[x*.3,-.25,u*LN[i]],[x*.45,-.55,.45],.055,{A:[i,0,0,0],e:.4},[0,0,0],2)}
 return many(geo(k),12,i=>[i,i<8?1:.62,i*.37%1,i%2],4)}

/* The skull. It is worked out from a direction: sockets, brow, cheekbones and nose are dents and bumps on an egg. */
const HR=[2.6,3.75,3.1];
function skin(d,k=1){const x=abs(d[0]),y=d[1],f=clamp((d[2]+.1)/.4),g=(a,b,c,e)=>Math.exp(-(((x-a)/c)**2)-((y-b)/e)**2);
 const Y=y-.55*(x-.34),b=(Y-.02)/.12;let m=1-.42*Math.exp(-(((x-.35)/.19)**2)-b*b)+.24*Math.exp(-(((x-.36)/.26)**2)-((Y-.21)/.055)**2)-.12*g(0,.16,.07,.12)-.17*g(.19,.55,.09,.08)-.17*g(.5,.5,.09,.08)-.15*g(.70,.2,.08,.09)-.34*g(.05,-.24,.065,.13)+.05*g(0,-.05,.07,.12)+.26*g(.66,-.18,.13,.08)-.36*g(.5,-.5,.17,.19)+.15*g(.12,-.56,.2,.1);
 m=1+(m-1)*f+.02*sin(d[0]*19+d[1]*7)*sin(d[1]*17);const n=y<-.2?1+.72*(y+.2):1-.16*y*y;return[d[0]*HR[0]*m*n*k,d[1]*HR[1]*m*k,d[2]*HR[2]*m*k]}
const face=(x,y,k)=>skin([x,y,Math.sqrt(max(.01,1-x*x-y*y))],k);
function headGeo(){const k=bag(),L=[];
 grid(k,(u,v)=>{const a=u**1.15*PI*.86,b=v*TAU;return skin([sin(a)*cos(b),sin(a)*sin(b),cos(a)])},42,56,{m:5,L:(u,v)=>v});
 const eye=(x,y,r,s,q=1)=>{const p=face(x,y,q);ball(k,p,[r,r,r],r>.2?8:5,r>.2?12:8,{m:1,s});for(let i=0;i<3;i++){const a=.5+i*1.05;tube(k,[-1,0,1].map(t=>[p[0]+cos(a+t*.42)*r*1.12,p[1]+sin(a+t*.42)*r*1.12,p[2]+r*(.3+.25*(1-t*t))]),u=>r*.26*sin(clamp(u,.06,.94)*PI)**.5,4,3,{m:6})}L.push([p[0],p[1],p[2]+r*.6,r*2.7,s])};
 eye(.35,.03,.46,0,1.10);eye(-.35,.03,.46,0,1.10);eye(.19,.55,.3,2,1.04);eye(-.19,.55,.3,1,1.04);eye(.5,.5,.28,1,1.04);eye(-.5,.5,.28,2,1.04);eye(.70,.2,.25,2,1.03);eye(-.70,.2,.25,1,1.03);
 [[.06,.36,.11],[-.05,.72,.15],[.33,.72,.12],[-.34,.71,.14],[.62,.02,.1],[-.63,.03,.12],[.76,-.02,.09],[-.13,.4,.08],[.36,.36,.08],[-.66,.42,.12],[.68,.44,.1],[0,.87,.12]].forEach(([x,y,r],i)=>eye(x,y,r,i%3,1.0));
 // a crown of horns swept back, longest in the middle
 for(const x of[-1,1])for(let i=0;i<5;i++){const a=.32+i*.3,p=skin(nrm([x*sin(a)*.9,cos(a),.15-.1*i])),l=3.3-.42*i;tube(k,[p,add(p,[x*(.25+.35*i),l*.55,-.2]),add(p,[x*(.95+.55*i),l*(.95-.13*i),-1.3])],u=>.36*(1-.08*i)*(1-u)**.75*(.85+.2*saw(u*6)),12,6,{m:2})}
 for(let i=0;i<7;i++){const p=face(0,.45+i*.07);spike(k,p,[(i%2-.5)*.15,.4,.35],.12,{},[0,0,0],2)}
 // needle teeth, the pit behind them, and flesh that hangs from the cheeks
 for(let i=0;i<15;i++){const x=(i-7)/7,p=face(x*.36,-.66-.03*(1-x*x));spike(k,add(p,[0,.15,-.1]),[x*.1,-(.65+.55*sin(i*2.1)**2),.1],.115,{e:1.2},[0,0,.12],3)}
 ball(k,[0,-2.3,.7],[1.15,1.15,1.1],9,14,{m:3,L:u=>1-u});
 for(const x of[-1,1]){
  // jaws: two heavy hooks that swing apart
  const P=[x*1.05,-1.75,1.5],A=[1,x,0,0];tube(k,[P,add(P,[x*.6,-.7,.55]),add(P,[x*.62,-1.7,.7])],u=>(.62-.16*u)*(.88+.2*saw(u*4)),12,9,{m:0,A,P,L:u=>u*4,e:.6});
  const q=add(P,[x*.62,-1.65,.7]);tube(k,[q,add(q,[x*.28,-.75,.35]),add(q,[-x*.1,-1.6,.35]),add(q,[-x*.75,-2.15,-.05])],u=>.36*(1-u)**.65,12,7,{m:4,A,P,L:u=>u});
  for(let i=0;i<5;i++)spike(k,add(P,[x*(.2+.06*i),-.45-i*.28,.75]),[-x*.35,-.18,.35],.1,{A,P},[0,0,0],2);
  for(let i=0;i<6;i++){const p=face(x*(.5+.05*i),-.42+.06*i);tube(k,[p,add(p,[x*.12,-.7,.12]),add(p,[x*.05,-1.2-.5*sin(i*3)**2,.0])],u=>.07*(1-u*.6),6,3,{m:6,A:[2,i+x,0,0],P:p})}
  // feelers
  const F=[x*1.75,-1.6,1.1];tube(k,[F,add(F,[x*1.5,.35,1.2]),add(F,[x*1.75,-1.5,2]),add(F,[x*.95,-2.9,2.3])],u=>.3*(1-u*.75)*(.8+.35*saw(u*8)),20,6,{m:0,A:[3,x,0,0],P:F,L:u=>u*8,e:.9})}
 return[geo(k),L]}

/* The trunk: a keeled breastplate, overlapping back plates, thorns, and the stalk that carries the sac. */
function bodyGeo(){const k=bag();
 grid(k,(u,v)=>{const a=u*PI,b=v*TAU,r=1+.09*saw(u*8)+.06*cos(b*8);return[sin(a)*cos(b)*3.1*r,sin(a)*sin(b)*2.2*r+.2,cos(a)*3.5]},40,24,{L:u=>u*8,e:.6});
 for(const x of[-1,1])for(let i=0;i<4;i++){const c=[x*2.1,.5,2.2-i*1.35];ball(k,c,[1.15,1.05,.85],8,10,{L:u=>u*3,e:.8});for(let j=0;j<4;j++)spike(k,add(c,[x*.5,.5,(j-1.5)*.35]),[x*(.8+.4*j%1),1.5+.5*sin(i*2+j*3),-.5],.17,{},[x*-.1,.2,.1])}
 for(let i=0;i<6;i++)spike(k,[0,2.1,2-i*.8],[0,1.9+.4*sin(i),-1.1],.24,{},[0,.25,.2]);
 tube(k,[[0,.6,-2.6],[0,1.2,-3.4],[0,2.2,-4.2]],u=>1.1-.3*sin(u*PI),8,10,{m:6});return geo(k)}

/* The sac: a stretched skin, a clutch of eggs inside it, and what already hatched. */
const SC=[0,4.1,-5.2],SR=[5.7,4.6,4.6];
function sacGeo(){const k=bag();grid(k,(u,v)=>{const a=u*PI,b=v*TAU,d=[sin(a)*cos(b),sin(a)*sin(b),cos(a)],r=1+.05*sin(d[0]*7+d[1]*4)*sin(d[1]*8-d[2]*5)+.035*sin(d[0]*15)*sin(d[1]*13);return[d[0]*SR[0]*r*(1+.1*d[1]),d[1]*SR[1]*r,d[2]*SR[2]*r]},36,48,{});return geo(k)}
const eggGeo=()=>many(new THREE.IcosahedronGeometry(1,1),100,i=>{const y=1-2*(i+.5)/100,a=i*2.39996,r=Math.sqrt(1-y*y),q=i%4?.86:.6;let z=sin(a)*r;if(z<-.3)z=-z;return[cos(a)*r*q,y*q,z*q,random()]},4);
function youngGeo(){const p=[],t=(...a)=>p.push(...a.flat()),oc=(c,r)=>{const X=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]].map(d=>add(c,[d[0]*r[0],d[1]*r[1],0]));for(let i=0;i<4;i++){t(X[i],X[(i+1)%4],add(c,[0,0,r[2]]))}};oc([0,-.45,.1],[.42,.55,.4]);oc([0,.25,.1],[.27,.32,.25]);
 for(const x of[-1,1])for(let i=0;i<4;i++){const a=(i-1.4)*.5,k=[x*.75,sin(a)*.7+.25,.4],f=[x*1.35,sin(a)*1.9+.1,-.05];t([x*.15,.1+i*.08,.1],[x*.15,.2+i*.08,.1],k);t(k,add(k,[0,.1,-.05]),f)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return many(g,64,i=>[random(),random(),random(),i%5<3?0:1],4)}

/* ---------- shaders ---------- */
// uS stage 0..2, uX dying 0..1, uO jaws
const OWN=`uniform float uS,uX,uO,uLay;`,ROT=`vec3 rot(vec3 p,vec3 k,float a){float c=cos(a);return p*c+cross(k,p)*sin(a)+k*dot(k,p)*(1.-c);}`;
const OUT=`vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;vM=aM;gl_Position=projectionMatrix*e;}`;
const VB=`uniform float uT,uBeat;${OWN}attribute vec4 aM,aA;attribute vec3 aP;varying vec4 vM;varying vec3 vN,vP,vO;varying float vH;${ROT}
void main(){vec3 p=position,n=normal;vO=p;vH=0.;float t=aA.x;
 if(t>.5&&t<1.5){vec3 k=vec3(0.,0.,1.);float a=aA.y*(.05+uBeat*.05+uO*.62+.03*sin(uT*1.7));p=aP+rot(p-aP,k,a);n=rot(n,k,a);}
 else if(t>1.5&&t<2.5){float w=aP.y-p.y;p.x+=sin(uT*1.6+aA.y*2.+w*2.)*.12*w;p.z+=cos(uT*1.2+aA.y)*.1*w;}
 else if(t>2.5){vec3 k=vec3(1.,0.,0.);float a=sin(uT*1.1+aA.y)*.16-uBeat*.08-uO*.35;p=aP+rot(p-aP,k,a);n=rot(n,k,a);}
 // the skull tears open down the middle in the last stage
 if(aM.x>4.5&&aM.x<5.5){float w=exp(-pow((p.x-.13*sin(p.y*4.))*3.4,2.))*smoothstep(-.2,.9,p.y)*max(0.,uS-1.);p.z-=w*1.3;p.x+=sign(p.x)*w*.25;}
 ${OUT}`;
const VL=`uniform float uT,uBeat;${OWN}uniform vec4 uJ[60];attribute vec4 aM,aA,aI;varying vec4 vM;varying vec3 vN,vP,vO;varying float vH;
void main(){int b=int(aI.x+.5)*5,i=b+int(aA.x+.5);vec4 A=uJ[i];vec3 B=uJ[i+1].xyz,D=B-A.xyz;float l=length(D)+.001;D/=l;vec3 S=normalize(cross(uJ[b+4].xyz-uJ[b].xyz,vec3(0.,1.,0.))+vec3(0.,0.,.001)),U=normalize(cross(S,D)+vec3(0.,.0001,0.));
 float s=aI.y*uJ[b+1].w,L=aA.x<.5?${LN[0]}.:aA.x<1.5?${LN[1]}.:aA.x<2.5?${LN[2]}:${LN[3]}.;vec3 q=position*vec3(s,s,l/L);vO=position+aI.z*9.;vH=uJ[b].w;
 vec3 p=A.xyz+S*q.x+U*q.y+D*q.z,n=S*normal.x+U*normal.y+D*normal.z;${OUT}`;
const VAR=`varying vec4 vM;varying vec3 vN,vP,vO;varying float vH;`;
const HAZE=`c=mix(c,vec3(1.,.9,.95),uHurt*.16);`;
const LAMP=`vec3 pal(float s){return clamp(hue2(s/3.+uHue)*1.05,0.,1.);}
vec3 lamp(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){L=normalize(L);float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*(rim*(d*1.9+.04)+d*d*.05)+(C*.6+.25)*s*g;}
float n3(vec3 p){return sin(p.x+sin(p.y*1.7+p.z)*1.3)*sin(p.y*1.3+sin(p.z*1.9-p.x)*1.2)*sin(p.z*1.1+sin(p.x*1.6)*1.1);}`;
// aM.x: 0 chitin, 1 eye, 2 thorn or horn, 3 the pit, 4 blade, 5 skull, 6 raw flesh
const FS=`${VAR}${OWN}${GLSL_LIT}${LAMP}
void main(){float k=vM.x+.5,L=vM.y;vec3 q=vO,V=normalize(-vP),F=normalize(cross(dFdx(vP),dFdy(vP))),N=normalize(vN);if(dot(N,F)<0.)N=-N;
 float w=n3(q*2.1),w2=n3(q*5.3+3.);if(uX>0.){float r=.5+.32*w+.18*w2-(uX*1.7-.65);if(r<0.)discard;}
 if(k<1.||k>5.)N=normalize(N+.30*vec3(n3(q*4.),n3(q*4.+7.),n3(q*4.+13.)));else if(k>4.&&k<5.)N=normalize(mix(N,F,.8));
 float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.6),a=sin(uT*.3)*.3;
 vec3 A=lamp(pal(0.),vec3(-1.2,.35+a,-.1),N,V,rim,.5)+lamp(pal(2.),vec3(1.2,.3-a,-.1),N,V,rim,.45)+lamp(pal(1.),vec3(a,1.2,-.5),N,V,rim,.5),c;
 float key=pow(max(dot(N,normalize(vec3(.1,.8,.55))),0.),1.6),w3=n3(q*.8+vec3(5.,uS*.2,0.)),cr=smoothstep(.015+.02*uS,0.,abs(w3+.12*w2))*smoothstep(0.,.8,uS)*smoothstep(-.1,.35,n3(q*.45+9.)+.22*uS);
 vec3 hot=mix(vec3(1.,.12,.03),vec3(1.,.72,.3),cr*cr)*(.8+uBeat*.8+.4*uS);
 if(k<1.){float b=fract(L),line=smoothstep(.80,.94,b);c=vec3(.012,.013,.019)*(1.+w)+vec3(.15,.16,.21)*key*key*(.35+.65*b)*(1.-line*.9)+A*(1.-line*.7);
  c+=pal(L*.35+uT*.2+vO.x*.02)*line*vM.w*(.10+uBeat*.35+vH*1.1);c+=hot*cr*.8;}
 else if(k<2.){float d=max(dot(N,V),0.),s=abs(N.x-.12*sin(uT*.9+vM.z*2.)),p=smoothstep(.05,.11,s+max(0.,L-.2)*.35);vec3 P=pal(vM.z);float bl=smoothstep(.0,.02,abs(fract(uT*.11+vM.z*.37+floor(vO.x*3.)*.13)-.5)-.012);
  c=vec3(.004)+(P*(.9+uBeat*.7+uS*.15)*(smoothstep(.0,.2,L)*.65+.35)*(1.-smoothstep(.24,.36,L))*(.75+.25*sin(L*90.)))*p*bl+P*pow(1.-d,3.)*.35+A*.5;c+=pow(max(dot(N,normalize(vec3(-.35,.65,.65))),0.),70.)*.9+pow(max(dot(N,normalize(vec3(.5,-.3,.8))),0.),60.)*P*.6;}
 else if(k<3.){c=mix(vec3(.02),vec3(.34,.31,.30),L*.55)*(.05+key*.9)*(.75+.25*sin(L*40.))+A*.85;}
 else if(k<4.){float r=.5+.5*sin(L*26.+uT*(3.+uO*8.));vec3 P=pal(L*1.3-uT*.15);c=vec3(.03,.0,.008)+(vec3(1.,.1,.06)*.7+P*.4)*L*L*(.35+uBeat*.4+uO*1.7)*(.3+.7*r)+A*.2;}
 else if(k<5.){float ed=smoothstep(.35,1.,L);float rg=.5+.5*sin(L*95.+abs(vO.x-vO.y*.3)*16.+w*2.),gr=smoothstep(.055,.0,abs(w+.3*w2));N=normalize(N+vec3(0.,.35,.2)*cos(L*95.+w*2.));c=vec3(.010,.011,.017)+vec3(.22,.24,.31)*key*rg*(1.-gr)+A*(.35+.65*rg)*(1.-.7*gr);c+=pal(L*.8-uT*.3)*(ed*(.10+uBeat*.2)+rim*.12)+vec3(1.,.10,.04)*gr*(.12+vH*.9)+mix(vec3(1.,.08,.04),vec3(1.,.5,.3),ed)*vH*(.05+ed*ed*.6);}
 else if(k<6.){float pit=smoothstep(1.02,.80,length(vO/vec3(${HR})));float su=smoothstep(.05,.0,abs(w*.8+.2*sin(vO.y*5.)))*.55;vec3 b=mix(vec3(.05,.045,.055),vec3(.50,.47,.45),smoothstep(-.3,1.3,w+.7*w2+key*.9-.35*smoothstep(.5,3.,vO.y)));
  c=b*(.035+key*.62)*(1.-pit*.93)*(1.-su)+A*.8*(1.-pit*.7);c+=vec3(.5,.02,.03)*pit*(.05+.12*uBeat);c+=hot*cr*.7;float t=exp(-pow((vO.x-.13*sin(vO.y*4.))*4.6,2.))*smoothstep(-.1,.9,vO.y)*max(0.,uS-1.);c=mix(c,mix(vec3(.9,.05,.04),vec3(1.,.8,.5),t*t)*(.5+.5*w2+uBeat*.6),t);}
 else{c=vec3(.05,.008,.012)*(1.+w)+A*.8+vec3(.6,.05,.06)*rim*(.4+uBeat*.5);}
 c+=shotL(vP,N)*(.12+rim*.5);if(uX>0.){float r=.5+.32*w+.18*w2-(uX*1.7-.65);c+=mix(vec3(1.,.12,.03),vec3(1.,.7,.4),smoothstep(.03,0.,r))*smoothstep(.07,0.,r)*1.1;}
 ${HAZE}gl_FragColor=vec4(c,1.);}`;
// The skin of the sac. It thins where it faces you, so that the clutch shows through, and tears with every stage.
const VK=`uniform float uT,uBeat;${OWN}varying vec3 vN,vP,vO;void main(){vec3 p=position,d=normalize(p);vO=d;float b=sin(d.x*6.+uT*1.3)*sin(d.y*7.-uT*1.1)*sin(d.z*5.+uT*.9);p*=1.+.045*b*(1.+uLay*2.)+.03*uBeat+uLay*.08*sin(d.y*9.-uT*14.)+uX*1.2;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*normalize(d/vec3(1.3,1.,1.));gl_Position=projectionMatrix*e;}`;
const FK=`varying vec3 vN,vP,vO;${OWN}${GLSL_LIT}${LAMP}void main(){vec3 V=normalize(-vP),N=normalize(vN+.22*vec3(n3(vO*13.),n3(vO*13.+5.),0.));float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.2);vec3 q=vO*4.;
 float w=n3(q*1.5+2.)+.35*n3(q*4.),tear=.62-.36*uS*(.8+.2*uBeat)-uX*2.2,r=tear-w*1.5-.35*vO.z;if(uS>.05&&r<0.)discard;
 float ve=smoothstep(.10,.0,abs(n3(q*1.2+vec3(0.,uT*.05,0.))+.3*n3(q*3.1)))+.6*smoothstep(.07,.0,abs(n3(q*3.3+9.)));
 vec3 A=lamp(pal(0.),vec3(-1.2,.3,-.1),N,V,rim,.55)+lamp(pal(2.),vec3(1.2,.3,-.1),N,V,rim,.55)+lamp(pal(1.),vec3(0.,1.2,-.3),N,V,rim,.6);
 vec3 c=vec3(.022,.012,.03)+A*1.1+vec3(.34,.02,.07)*min(1.,ve)*(.35+.65*uBeat);float ed=uS>.05?smoothstep(.13,0.,r):0.;c+=mix(vec3(.9,.08,.04),vec3(1.,.7,.35),ed*ed)*ed*(.7+uBeat*.6);
 c+=shotL(vP,N)*.2;${HAZE}gl_FragColor=vec4(c,clamp(.30+.62*rim+.55*min(1.,ve)+ed,0.,1.));}`;
const VE=`attribute vec4 aI;uniform float uT,uBeat;${OWN}varying vec3 vN,vP;varying vec2 vI;void main(){vec3 c=aI.xyz*vec3(${SR.map(v=>v.toFixed(1))})+.16*vec3(sin(uT*1.3+aI.w*40.),sin(uT*1.1+aI.w*70.),0.);float s=(.42+.42*aI.w)*(1.+.10*uBeat+uLay*.2*sin(uT*17.+aI.w*50.));s*=step(aI.w,1.-.12*uS)*(1.-smoothstep(.6,1.,uX));
 c+=normalize(aI.xyz+vec3(0.,.25,.25))*uX*(9.+16.*aI.w)+vec3(0.,-22.*uX*uX,0.);vN=normalMatrix*position;vI=vec2(aI.w,floor(aI.w*37.));vec4 e=modelViewMatrix*vec4(c+position*s,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`;
const FE=`varying vec3 vN,vP;varying vec2 vI;${OWN}${GLSL_LIT}${LAMP}void main(){vec3 N=normalize(vN),V=normalize(-vP);float nv=max(dot(N,V),0.);float t=uT*(.5+vI.x)+vI.y;float ro=vI.y+.5*sin(t);vec2 q=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*(N.xy+.13*vec2(sin(t*1.7),cos(t*1.3)));float r=length(q),a=atan(q.y,abs(q.x));
 float body=max(smoothstep(.34,.14,length((q+vec2(0.,.16))*vec2(1.1,.85))),smoothstep(.21,.08,length(q-vec2(0.,.17)))),leg=.8*smoothstep(.3,.95,sin(a*7.+1.2+2.6*r*r+.5*sin(t*3.+r*5.)))*smoothstep(.86,.45,r)*smoothstep(.05,.2,abs(q.x)),em=max(body,leg*.9);vec3 P=mix(mix(vec3(1.,.10,.05),vec3(1.,.42,.08),fract(vI.y*.618)),pal(vI.y),.15);float g=n3(N*4.+vI.y),ve=smoothstep(.09,.0,abs(g));
 vec3 c=P*(.03+(.42*nv*nv*nv+uBeat*.20+uLay*.3+.06*uS)*(.75+.4*g))*(1.-em*.95)*(1.-ve*.6)+vec3(1.,.7,.45)*pow(max(dot(N,normalize(vec3(-.3,.6,.7))),0.),40.)*.5+pal(vI.y)*pow(1.-nv,3.)*.55;c+=P*smoothstep(.07,.03,length(abs(q-vec2(0.,.2))-vec2(.07,0.)))*.9;${HAZE}gl_FragColor=vec4(c,1.);}`;
// Her web hangs behind her and lights her from the back. Each beat runs out along the threads.
const VW2=`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*17.,position.y*15.,-1.6*dot(q,q),1.);}`;
const FW=`varying vec2 q;uniform float uPu;${OWN}${GLSL_LIT}float ln(float x,float w){float d=fwidth(x);return smoothstep(w+d*1.3,w,x)*min(1.,.05/d*.6+.35);}
 void main(){float r=length(q),a=atan(q.y,q.x)+uT*.004,s=a/6.28318*22.+.30*sin(a*5.),f=fract(s)-.5,rr=r*(1.-.10*cos(f*3.1416))+.012*sin(floor(s)*7.);float n=sin(q.x*5.+sin(q.y*4.)*2.)*sin(q.y*6.+1.);
  float hole=smoothstep(-.12,.0,n+1.05-.42*uS-uX*3.);float A=ln(.5-abs(f),.02)*smoothstep(1.,.75,r),B=ln(abs(fract(rr*13.)-.5),.045)*smoothstep(.95,.7,r);
  float pu=exp(-pow((r-uPu*1.15)*9.,2.))*(1.-uPu);vec3 h=hue2(uHue+r*.7+a*.159-uT*.03);vec3 c=(mix(h,vec3(.8,.85,1.),.35)*(A*.40+B*.26)*(.45+pu*2.+uBeat*.2))*hole;
  c+=(h*.26+vec3(.10,.0,.03))*pow(max(0.,1.-r),2.)*(.5+uBeat*.5);c*=1.-uX;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
// The young: some walk the web, some walk the sac.
const VY=`attribute vec4 aI;uniform float uT,uBeat;${OWN}varying vec3 vP;varying float vF;void main(){float t=uT*(.05+.10*aI.z)*(aI.y>.5?1.:-1.),a=aI.x*6.28318+t+.4*sin(uT*.6+aI.y*30.),da=a+(aI.y>.5?0.:3.14159);vec3 c,X,Y,Z;float s=.42+.34*aI.z;vec3 p=position;p.y+=abs(p.x)*.12*sin(uT*22.+p.y*9.+aI.x*40.)*step(.5,abs(p.x));
 if(aI.w<.5){float r=.42+.5*fract(aI.y*7.+.03*uT*aI.z);c=vec3(cos(a)*r*17.,sin(a)*r*15.+2.5,-9.5-1.6*r*r+.4);Y=vec3(-sin(da),cos(da),0.);Z=vec3(0.,0.,1.);}
 else{float h=aI.y*1.5-.5;float b=sin(a*.9)*1.45;vec3 d=vec3(cos(h)*sin(b),sin(h),cos(h)*cos(b));c=vec3(${SC})+d*vec3(${SR})*1.05;Z=d;Y=normalize(cross(vec3(0.,1.,0.),d)*(cos(a*.9)>0.?1.:-1.));}
 X=cross(Y,Z);c+=vec3(cos(a),sin(a)+.6,.6)*uX*(14.+10.*aI.z)+vec3(0.,-18.*uX*uX,0.);p=c+(X*p.x+Y*p.y+Z*p.z)*s;vF=aI.x;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`;
const FY=`varying vec3 vP;varying float vF;${OWN}${GLSL_LIT}void main(){${FACE}if(dot(n,v)<0.)n=-n;vec3 c=vec3(.01)+rgbLit(n,v,uHue+vF,vec3(.01))*.55;gl_FragColor=vec4(c,1.);}`;
const VG=`attribute vec3 aG;attribute float aS;uniform float uBeat;${OWN}varying vec2 q;varying float vS;void main(){vec4 e=modelViewMatrix*vec4(position,1.);e.xy+=aG.xy*aG.z*(1.+uBeat*.35);e.z+=.3;q=aG.xy;vS=aS;gl_Position=projectionMatrix*e;}`;
const FG=`varying vec2 q;varying float vS;${OWN}${GLSL_LIT}void main(){float d=max(0.,1.-length(q));vec3 h=vS>8.?mix(vec3(1.,.08,.04),vec3(1.,.5,.2),d)*(.12+uO*1.1):hue2(uHue+vS/3.)*(.34+uBeat*.3+uS*.1);h*=d*d*(1.-uX);gl_FragColor=vec4(h,min(1.,max(h.r,max(h.g,h.b))));}`;

/* ---------- the net that is thrown down the road ---------- */
let NET;const net=()=>{NET??=(()=>{const g=new THREE.PlaneGeometry(2,1,24,8);g.translate(0,.5,0);return g})();
 const u={...common(),uW:{value:1},uK:{value:0}},m=mat({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,premultipliedAlpha:true,vertexShader:`uniform float uW,uT,uK;varying vec2 q;void main(){float x=position.x*uW;q=vec2(x,position.y*3.);float s=1.-position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(x,x*x*.031+position.y*3.*(1.-.12*sin(x*2.+uT*9.)),-1.5*sin(position.y*3.14)+.25*sin(x*3.+uT*12.),1.);}`,
  fragmentShader:`varying vec2 q;uniform float uW,uK;${GLSL_LIT}float ln(float x){return smoothstep(fwidth(x)*1.6+.03,.02,x);}void main(){float s=q.x*.9,f=fract(s)-.5,y=q.y*1.5+.55*f*f*4.*.5+.2*sin(floor(s)*3.);float a=ln(.5-abs(f)),b=ln(abs(fract(y)-.5)),d=smoothstep(.16,.05,length(vec2(.5-abs(f),(fract(y)-.5)*.7)));float e=smoothstep(.35,.0,uW-abs(q.x));vec3 h=hue2(uHue+q.x*.12+uT*.1);h=(mix(h,vec3(1.),.55)*(a*.6+b*.48+d*.8)+h*(.12+.10*uBeat)+mix(h,vec3(1.),.5)*e*.7)*(1.-uK)*smoothstep(3.,2.3,q.y);gl_FragColor=vec4(h,min(1.,max(h.r,max(h.g,h.b))));}`}),o=new THREE.Mesh(NET,m),obj=new THREE.Group();o.frustumCulled=false;o.renderOrder=4;obj.add(o);
 return{obj,update(k,s){u.uW.value=s.w*SPAN*6;u.uK.value=clamp(k-1);u.uHue.value=s.hue;obj.position.z+=k>1?(k-1)*9:0}}};
/* ---------- an egg that rolls down a lane and breaks open ---------- */
let EGG;const egg=()=>{EGG??=new THREE.IcosahedronGeometry(1,7);
 const u={...common(),uBk:{value:0},uSpin:{value:0}},m=mat({uniforms:u,vertexShader:`uniform float uT,uBeat,uBk;varying vec3 vN,vP,vO;void main(){vec3 d=normalize(position);vO=d;float b=sin(d.x*7.+uT*3.)*sin(d.y*6.-uT*4.)*sin(d.z*5.+uT*3.);vec4 e=modelViewMatrix*vec4(d*(1.+.10*b+.05*uBeat),1.);vP=e.xyz;vN=normalMatrix*d;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vN,vP,vO;uniform float uBk,uSpin;${GLSL_LIT}${LAMP}void main(){vec3 O=vO;{float c=cos(uSpin),s=sin(uSpin);O.yz=mat2(c,-s,s,c)*O.yz;}float w=n3(O*7.+3.),g=n3(O*17.);vec3 V=normalize(-vP),N=normalize(vN+.18*vec3(w,g,0.));float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.2),t=uT*2.;if(w+.6+.3*g<uBk*1.8)discard;
   vec2 q=vN.xy*1.05+.08*vec2(sin(t),cos(t*1.3));float r=length(q),a=atan(q.y,abs(q.x));float body=max(smoothstep(.34,.14,length((q+vec2(0.,.16))*vec2(1.1,.85))),smoothstep(.21,.08,length(q-vec2(0.,.17)))),leg=.8*smoothstep(.3,.95,sin(a*7.+1.2+2.6*r*r+.5*sin(uT*14.+r*5.)))*smoothstep(.86,.45,r)*smoothstep(.05,.2,abs(q.x));float em=max(body,leg)*smoothstep(.95,.7,r);
   float ve=smoothstep(.07,.0,abs(w))+.5*smoothstep(.06,.0,abs(g));vec3 A=lamp(pal(0.),vec3(-1.2,.3,-.1),N,V,rim,.7)+lamp(pal(2.),vec3(1.2,.3,-.1),N,V,rim,.7)+lamp(pal(1.),vec3(0.,1.2,-.3),N,V,rim,.7);
   vec3 c=mix(vec3(.75,.06,.03),vec3(1.,.42,.08),nv*nv)*(.18+.5*nv+.25*uBeat)*(1.-em*.95)*(.8+.2*g)+A*1.2;c=mix(c,vec3(.13,.0,.02),min(1.,ve)*.75);c+=vec3(1.,.5,.2)*smoothstep(.10,.0,w+.6+.3*g-uBk*1.8)*step(.01,uBk);c+=vec3(1.,.1,.05)*smoothstep(.05,.02,length(abs(q-vec2(0.,.2))-vec2(.07,0.)))*1.5;gl_FragColor=vec4(c,1.);}`}),o=new THREE.Mesh(EGG,m),obj=new THREE.Group();obj.add(o);
 return{obj,update(k,s){const b=clamp((k-1)*1.6);u.uBk.value=b;u.uSpin.value=k*9;u.uHue.value=s.hue;o.position.y=.9+abs(sin(k*PI*3))*1.2*(1-min(1,k));o.scale.set(.86+b*.3,.86-b*.3,.95+b*.3);obj.visible=b<.95}}};
/* ---------- making and moving her ---------- */
let GEO,MAT;
const HIP=[0,1,2,3].flatMap(i=>[-1,1].map(x=>[x*2.5,.7,2.3-i*1.35])),FOOT=[[7.6,-3.6,10],[12.2,-3.4,5],[15.5,-2.2,-2],[14,-1,-9]]; // where each pair of feet stands
function build(){GEO??=(()=>{const[h,L]=headGeo(),g=new THREE.BufferGeometry(),p=[],G=[],S=[],I=[];L.push([0,-2.3,1.9,2.4,9]);L.forEach(([x,y,z,r,s],i)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);G.push(a,b,r);S.push(s)}const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)});g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(G,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,1));g.setIndex(I);
  return{h,g,b:bodyGeo(),l:limbGeo(),s:sacGeo(),e:eggGeo(),y:youngGeo(),w:new THREE.PlaneGeometry(2,2,16,16)}})();
 const u={...common(),uS:{value:0},uX:{value:0},uO:{value:0},uLay:{value:0},uPu:{value:0},uJ:{value:Array.from({length:60},()=>new THREE.Vector4(0,0,0,1))}},M=(v,f,o={})=>mat({uniforms:u,vertexShader:v,fragmentShader:f,side:THREE.DoubleSide,...o}),glowy={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,premultipliedAlpha:true};
 const obj=new THREE.Group(),trunk=new THREE.Group(),head=new THREE.Group(),sac=new THREE.Group(),put=(p,g,m,r=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=r;p.add(o);return o},solid=M(VB,FS);
 put(trunk,GEO.b,solid);put(head,GEO.h,solid);put(head,GEO.g,M(VG,FG,glowy),2);put(sac,GEO.e,M(VE,FE));put(sac,GEO.s,M(VK,FK,{transparent:true,depthWrite:false,side:THREE.FrontSide}),1);
 put(obj,GEO.l,M(VL,FS));put(obj,GEO.y,M(VY,FY));const web=put(obj,GEO.w,M(VW2,FW,glowy),-1);web.position.set(0,2.5,-9.5);trunk.add(head,sac);obj.add(trunk);
 const J=u.uJ.value,foot=HIP.map(()=>[0,0,0]),st={B:null,s:0,o:0,arm:0,rear:0,look:0};let last=0;
 const world=(x,y,z)=>{const c=cos(obj.rotation.z),s=sin(obj.rotation.z),a=x-obj.position.x,b=y-obj.position.y;const q=1/obj.scale.x;return[(a*c+b*s)*q,(-a*s+b*c)*q,(z-obj.position.z)*q]},onRoad=(l,h,d)=>{const q=road(l*SPAN,h,d);return world(q[0],q[1],-d)};
 // five joints from hip to foot. K: how high the knees stand
 const limb=(i,H,F,K,heat,size,W=0)=>{const D=add(F,H,-1),l=hypot(...D)||1,bl=min(6.4,l*.46),j=i*5,s=(q,p,w)=>J[j+q].set(p[0],p[1],p[2],w);s(0,H,heat);s(1,add(add(H,D,.30),[W,K,0]),size);s(2,add(add(H,D,.68),[W,K*.86,0]),1);s(3,add(add(F,D,-bl*.5/l),[0,bl*.86,0]),1);s(4,F,1)};
 return{obj,update(t,beat,hue,hurt,B){const dt=clamp(T-last,0,.05),fresh=T-last>.5||B&&B!==st.B;last=T;st.B=B;const ph=G.ph,x=clamp(B?.dying||0),stage=(B?.stage||1)-1,L=B?.st||[],e=(r)=>1-Math.exp(-dt*r);
  st.s=fresh?stage:lerp(st.s,stage,e(1.6));st.arm=fresh?(stage>1?1:0):lerp(st.arm,stage>1?1:0,e(1.1));
  let spit=0,rear=0;for(const s of L)if(s.p>=0&&s.p<2.01&&!s.head&&s.leg==null||s.p>=0&&s.p<2&&s.head)spit=max(spit,s.p<1?s.p*.55:1),rear=max(rear,s.p<1?s.p:.0);
  const cry=clamp((B?.shift||0)/1.2);st.o=lerp(st.o,max(spit,cry,x*1.2,.12*beat),e(7));st.rear=lerp(st.rear,max(rear,cry),e(4));if(B)B.lay=max(0,(B.lay||0)-dt*.7);
  u.uS.value=st.s;u.uX.value=x;u.uO.value=clamp(st.o);u.uLay.value=max(B?.lay||0,cry*.8);u.uHue.value=T*.012;u.uHurt.value=clamp(hurt)*.6;u.uPu.value=ph-floor(ph);
  // slow weight: she sinks on the beat, breathes, and leans over the road when she screams
  const bob=sin(ph*PI/4)*.28-beat*.20+st.rear*1.3-x*x*6,sway=sin(ph*PI/8)*.05;trunk.position.set(sway*6+cry*rnd(-.12,.12),bob,st.rear*-1+x*2);trunk.rotation.set(-st.rear*.16+x*.7,sway*1.2,sway*.7+x*.5*sin(x*3));
  st.look=lerp(st.look,clamp((G.u||0)-(B?.u||0),-1,1),e(1.8));head.position.set(0,1.0-st.o*.15,4.4+beat*.18);head.rotation.set(.10-st.rear*.10+sin(ph*PI/8+1)*.05,st.look*.42,-st.look*.10+sin(ph*PI/16)*.07+cry*sin(T*41)*.05);
  sac.position.set(...SC);sac.rotation.set(sin(ph*PI/8)*.05,sin(ph*PI/16)*.12,sway);sac.scale.setScalar(1+.02*beat);
  trunk.updateMatrix();const m=trunk.matrix,v=V3(),tr=p=>v.set(...p).applyMatrix4(m).toArray(),far=DEPTH*(B?.def?.vz||.9);
  for(let i=0;i<8;i++){const sx=i%2?1:-1,n=i>>1,H=tr(HIP[i]),[a,h,z]=FOOT[n];let F=[sx*a,h,z],K=[6.4,7,6.4,5][n],heat=0,wide=0,rate=6,s=null;for(const q of L)if(q.leg==i&&q.p>=0&&(!s||q.p>s.p&&q.p<2.6))s=q;
   // now and then a leg lets go, feels about and takes hold again
   const w=(ph/2+i*.625)%5;if(w<1){F[1]+=sin(w*PI)*2;F[2]+=sin(w*PI*2)*.8;K+=sin(w*PI)}
   if(s){const p=s.p,k=s.k||0,back=p>=2?clamp(((G.ph-s.b-s.delay-s.warn-s.fly)/s.hold-1)/.8):0;heat=min(1,p);
    if(p<1){const q=p*p*(3-2*p);F=mix(F,[lerp(sx*6.5,s.u*5,.55),7.5+.25*sin(T*37)*p,5+3*q-5*max(0,p-.85)],min(1,q*1.5));K+=q*2.2;rate=9}
    else{const D=far*(1-clamp(p-1));const R=onRoad(s.x??s.u,.05-.25*clamp(p-2),D);F=back>0?mix(R,add(F,[0,6,6]),back**.7):R;K=lerp(6,8,clamp(p-1));rate=back>0?30:200;heat=wide=1-back}}
   else if(cry>0&&n<2){F=[sx*(9-n*2),9-n*3+sin(T*19+i)*.5,6];K=5}
   if(x>0){const c=clamp(x*1.6-.08*n);F=mix(F,add(H,[-sx*(1.2+n*.3),-1.8-n*.4+sin(T*23+i)*.3*(1-x),2-n]),c*c*(3-2*c));K=lerp(K,4.6,c);rate=20} // a dead spider curls up
   foot[i]=fresh?F:mix(foot[i],F,e(rate));limb(i,H,foot[i],K,heat,1.15+.45*wide,sx*(s||x?0:[2.2,1.4,.8,.6][n]))}
  // the arms of the last stage
  for(let i=0;i<4;i++){const sx=i%2?1:-1,n=i>>1,H=tr([sx*1.9,-.6,2.6-n]),q=st.arm*(1-x),b=ph*PI/4+i*1.6;limb(8+i,H,add(H,[sx*(7.2-n*3.2+sin(b)*.8)*q,(-3.4-n*1.6+cos(b)*.9+beat*.6)*q-.5,(10+n*1.5+sin(b*.5)*1.5)*q+.2]),4.6*q,.3*q,q<.02?0:1.25*q,sx*2.2*q)}
  web.scale.setScalar(1+beat*.012)}}}
return{build,net,egg}})();

/* The fight. Legs 0 to 3 are the front four: even ones stand on the left, odd ones on the right. */
const GM_leg=(B,u,o)=>{const L=[0,2,1,3],side=u<0?0:2;B.gm=(B.gm||0)+1;let leg=o?.leg??L[side+B.gm%2];for(const l of[leg,leg^2,leg^1,leg^3])if(!(B.st||[]).some(s=>s.leg==l&&!s.dead&&abs(s.b+s.delay-G.ph-(o?.delay||0))<4.6)){leg=l;break}return strike(B,{kind:'claw',u,w:.15,hue:.0,...o,leg})};
titan({type:'widow1',name:'Gravemother',line:'Her legs reach further than you think',h:5,vz:.9,steady:.6,hw:.5,build:GM.build,breed:10,
 move:(B,ph)=>sin(ph*PI/16)*.26,
 brood(B){B.lay=1.4;brood(B,1+B.stage,{f:'Razor Widow'})},
 atk:[
  // one leg after another, always at the place where you are going
  {n:'IMPALE',run(B,k){const n=2+(k>.45)+(k>1),d=2.2-.5*min(1,k);for(let i=0;i<n;i++)GM_leg(B,i%2?lead(.4):lane()+(i?.34*(random()<.5?-1:1):0),{delay:i*d});return 5+n*d}},
  // pairs that swap lanes
  {n:'SCISSOR STEP',run(B,k){const n=k>.7?3:2,d=2.4,f=random()<.5?1:-1;for(let i=0;i<n;i++){const s=i%2?-f:f;GM_leg(B,-.62+.24*s,{delay:i*d,leg:i%2?2:0});GM_leg(B,.38+.24*s,{delay:i*d,leg:i%2?3:1})}return 5+n*d}},
  // a net across the road with one hole in it
  {n:'WEB WALL',run(B,k){const n=k>.6?2:1;let g=clamp(G.u+(random()<.5?-1:1)*rnd(.35,.6),-.7,.7);for(let i=0;i<n;i++){strikeWall(B,g,.24-.04*min(1,k),{kind:'claw',head:GM.net,hue:.72+i*.16,delay:i*2.6,fly:1.4,hold:.3});g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7)}return 5+n*2.6}},
  // three eggs, and what is in them
  {n:'CLUTCH',from:2,run(B,k){B.lay=1.6;const c=lane(),n=k>.7?4:3,L=[c,c>0?c-.5:c+.5,c>0?c-1:c+1,c>0?c-.75:c+.75];for(let i=0;i<n;i++)strike(B,{kind:'claw',head:GM.egg,u:clamp(L[i],-.92,.92),w:.15,delay:i*.7,fly:1.7,hold:.4,hue:i/3,onland(B,s){splat(s.x,.03,1.2);if(i<2)brood(B,1,{f:'Razor Widow',u:[s.x]})}});return 7+n*.7}},
  // a rope of silk drags across most of the road, then a leg looks for you on the side that is left
  {n:'SILK DRAG',from:2,run(B,k){const s=random()<.5?-1:1;strike(B,{u:-s*.95,u1:s*.28,w:.13,kind:'beam',hue:.86,tall:1.1,warn:3.4,hold:2.4});if(B.stage>2)GM_leg(B,s*.8,{delay:4.4});return 9}},
  // she walks over you, leg by leg, from one edge to the other
  {n:'DEATH MARCH',from:3,run(B,k){const s=random()<.5?-1:1,d=1.35-.25*min(1,k);for(let i=0;i<5;i++)GM_leg(B,s*(-.84+i*.42),{delay:i*d,w:.17,leg:[0,1,2,3][i%4]});strikeWall(B,-s*.5,.26,{kind:'claw',head:GM.net,hue:.95,delay:5*d+.6,fly:1.4,hold:.3});return 12}}]});
