/* ---------- MOTHERSHIP AND DRONES: a hive carrier and the armoured things it launches. ----------
   Each body is one merged mesh moved in the vertex shader plus one mesh of additive glows: 2 draw calls.
   Geometry is built once and shared. All bodies use the same two shaders, each with its own uniforms. */
const {buildMother,buildDrone}=(()=>{
// aA = motion (type, a, b, side), aP = pivot. Types: 1 maw blade hinged on the rim, 2 hanging limb, 3 armour plate that breaks off
// between damage a and a+b, 4 brood sac, 5 claw that flexes round the z axis
const MOVE=`attribute vec4 aA;attribute vec3 aP;uniform float uD,uO;
vec3 rot(vec3 p,vec3 k,float a){float c=cos(a);return p*c+cross(k,p)*sin(a)+k*dot(k,p)*(1.-c);}
float fall(){return clamp((uD-aA.y)/max(aA.z,.001),0.,1.);}
void mv(inout vec3 p,inout vec3 n){vec3 q=p-aP;float ty=aA.x;
 if(ty<.5){}
 else if(ty<1.5){vec3 k=normalize(vec3(-aA.z,aA.y,0.));float a=-(.32+.07*sin(uT*1.6+aA.y*2.)+uBeat*.08+uO*2.3);p=aP+rot(q,k,a);n=rot(n,k,a);}
 else if(ty<2.5){float w=aA.z*aA.z;p+=vec3(sin(uT*1.9+aA.y-aA.z*2.6)*.2,uBeat*.05,cos(uT*1.5+aA.y*1.7-aA.z*2.2)*.26)*w;}
 else if(ty<3.5){float t=fall();vec3 r=normalize(aP+vec3(.001,.002,.003));
  float l=smoothstep(0.,.22,uD-aA.y+aA.z)*(1.-step(.0001,t))*step(.001,uD)+t; // the next plate in line hangs loose first
  vec3 k=normalize(cross(r,vec3(.3,1.,.2)));float a=l*.13+t*(5.+aA.w*3.);p=aP+rot(q,k,a)*(1.-t*t*t)+r*(uBeat*.035+l*.06+t*2.6)+vec3(0.,1.4*t-3.4*t*t,t*1.2);n=rot(n,k,a);}
 else if(ty<4.5)p+=q*(.06*sin(uT*2.6+aA.y)+uBeat*.12);
 else{float a=aA.w*(sin(uT*2.3+aA.y)*.1+uBeat*.13);p=aP+rot(q,vec3(0.,0.,1.),a);n=rot(n,vec3(0.,0.,1.),a);}}`;
const VS=`uniform float uT,uBeat;${MOVE}attribute vec4 aM;varying vec4 vM;varying vec3 vN,vP,vO;varying float vL;
void main(){vec3 p=position,n=normal;vO=p;mv(p,n);vL=aA.x>2.5&&aA.x<3.5?smoothstep(.2,0.,abs(uD-aA.y-.001))*step(.001,uD):0.;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;vM=aM;gl_Position=projectionMatrix*e;}`;
// aM = material (0 ribbed hull, 1 eye, 2 bone, 3 throat, 4 armour, 5 core, 6 brood sac), colour slot, strength, coordinate along the part
const FS=`varying vec4 vM;varying vec3 vN,vP,vO;varying float vL;uniform float uC,uO,uF;${GLSL_LIT}
vec3 pal(float s){return mix(vec3(.5),hue2(uHue+s/3.),.94);}
vec3 lamp(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){L=normalize(L);float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*(rim*(d*1.7+.05)+d*d*.035)+(C*.5+.3)*s*g;}
void main(){float k=vM.x+.5,L=vM.w;vec3 V=normalize(-vP),F=normalize(cross(dFdx(vP),dFdy(vP))),N=normalize(vN);if(dot(N,F)<0.)N=-N;
 vec3 q=vO*uF;float near=1.-clamp((-vP.z-9.)/34.,0.,1.);
 vec3 g=vec3(cos(q.x*5.)*sin(q.y*5.+q.z*4.),cos(q.y*5.)*sin(q.z*5.+q.x*4.),cos(q.z*5.)*sin(q.x*5.+q.y*4.));
 float band=abs(fract(L)-.5)*2.;
 if(k>4.&&k<5.)N=normalize(mix(N,F,.8)+g*.07*near);else if(k<1.)N=normalize(N+g*.22*near+vec3(cos(q.x*13.+g.y*2.)*cos(q.z*9.),0.,cos(q.z*13.+g.x*2.))*.16*near+vec3(0.,(band-.5)*.3,0.));else if(k>2.&&k<3.)N=normalize(N+g*.13*near);
 float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.8),a=sin(uT*.35)*.35;
 vec3 A=lamp(pal(0.),vec3(-1.1,.45+a,.35),N,V,rim,.42)+lamp(pal(1.),vec3(1.1,.3-a,.3),N,V,rim,.35)+lamp(pal(2.),vec3(a,1.2,-.1),N,V,rim,.4),c;
 float key=pow(max(dot(N,normalize(vec3(.15,.75,.6))),0.),1.5); // a cold light from above models the form
 // cracks run where two waves cancel; they widen with the damage
 float w=abs(sin(q.x*3.1+sin(q.y*4.3)*1.6)+sin(q.z*3.7+q.y*2.9+sin(q.x*5.1))),cr=smoothstep(.05+uC*.34,0.,w)*smoothstep(0.,.3,uC);
 vec3 hot=mix(vec3(1.,.16,.03),vec3(1.,.75,.3),smoothstep(.12,.0,w)*uC)*(.7+uC*1.1+uBeat*.7);
 if(k<1.){float line=smoothstep(.78,1.,band);c=vec3(.014,.015,.022)*(.6+g.x*.3)+vec3(.13,.14,.18)*key*key*(1.-line*.85)*(.65+.35*g.z)+A*(1.-line*.6);
  c+=pal(vM.y+L*.11+uT*.12)*line*vM.z*(.1+uBeat*.3+.5*pow(max(0.,sin(L*1.1-uT*2.4)),6.));c+=hot*cr;}
 else if(k<2.){float s=abs(N.x-.05*sin(uT*1.3)),p=smoothstep(.05,.1,s-.05+max(0.,L-.18)*.5),o=1.-smoothstep(.27,.33,L);vec3 P=pal(vM.y);
  c=vec3(.01)+A*.5;c=mix(c,mix(P,vec3(1.,.9,.7),smoothstep(.3,.06,s)*.4)*p*(.35+2.6*L)*(.8+.3*sin(L*110.)*near)*(.9+uBeat*.5),o);c+=pow(max(dot(N,normalize(vec3(-.35,.6,.7))),0.),90.)*.8;}
 else if(k<3.){vec3 b=mix(vec3(.055,.045,.055),vec3(.50,.46,.43),smoothstep(.1,1.,L)*vM.z);c=b*(.05+key*.8)*(.75+.25*sin(L*42.))+A*.6;c+=hot*cr*.6*(1.-L);}
 else if(k<4.){float r=.5+.5*sin(L*30.+uT*(2.+uO*7.));vec3 P=pal(vM.y+L*1.6-uT*.1);c=vec3(.03,.0,.012)+P*L*L*(.5+uBeat*.5+uO*1.6)*(.35+.65*r)+vec3(1.,.85,.75)*pow(L,9.)*(.4+uO*.5)+A*.35*(1.-L);}
 else if(k<5.){float ed=smoothstep(.72,.95,L);c=vec3(.016,.018,.026)+vec3(.30,.32,.38)*key*key*(.7+.3*g.y)*(.35+.65*smoothstep(1.,.3,L))+A*.8+vec3(.5,.55,.65)*ed*(.05+key*.7);
  c*=.45+.55*smoothstep(.0,.07,abs(L-.52));c+=pal(vM.y)*smoothstep(.035,.0,abs(L-.52))*vM.z*(.15+uBeat*.5);c+=hot*max(cr,vL*smoothstep(.5,0.,w));}
 else if(k<6.){float b=sin(q.x*5.+uT*2.)*sin(q.y*6.-uT*1.7)*sin(q.z*5.+uT*1.3),f=.55+.45*sin(b*9.+uT*2.);vec3 P=pal(vM.y+b*.5);
  c=P*(.45+f*.6+uBeat*.4)+vec3(1.,.9,.75)*pow(nv,3.)*(.45+uC*.55);}
 else{float v=smoothstep(.55,1.,abs(sin(vO.x*13.+sin(vO.y*15.)*1.6)))*.6;vec3 P=pal(vM.y);c=vec3(.015)+P*(nv*nv*(.32+uBeat*.5+uO*.3)*(1.-v))+A*.7;}
 c+=shotL(vP,N)*(.2+rim*.7);c=mix(c,vec3(1.,.93,.95)*(.7+rim*.5),uHurt*.8);gl_FragColor=vec4(c,1.);}`;
// Glows are little cards that face the camera. aG = colour slot, size, corner. Motion 1 grows with the maw, 3 with the damage.
const GVS=`attribute vec4 aA,aG;uniform float uO,uC,uBeat,uHurt;varying vec2 vU;varying float vS,vK;
void main(){vec4 e=modelViewMatrix*vec4(position,1.);float s=length(modelViewMatrix[0].xyz),z=1.,k=.42;
 if(aA.x>.5&&aA.x<1.5){z=.7+uO*.7;k=.3+uO*.3;}else if(aA.x>2.5){z=.75+uC*.75;k=.3+uC*.5;}
 e.xy+=aG.zw*aG.y*s*z*(1.+uBeat*.3);e.z+=aG.y*s*.45;vU=aG.zw;vS=aG.x;vK=k+uBeat*.22;gl_Position=projectionMatrix*e;}`;
const GFS=`varying vec2 vU;varying float vS,vK;${GLSL_LIT}void main(){float d=max(0.,1.-length(vU));vec3 c=(hue2(uHue+vS/3.)*d*d*.9+pow(d,7.)*.8)*vK;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;

/* ---------- geometry ---------- */
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)};
const curve=(P,u)=>new THREE.CatmullRomCurve3(P.map(p=>V3(...p)),false,'catmullrom',.5).getPoint(u).toArray();
// Part options: m material, c colour slot, e strength, L(u,v) coordinate, A motion (four numbers or u=>four numbers), P pivot, skip(point) leaves a hole
const bag=()=>({p:[],n:[],M:[],A:[],P:[],i:[],g:[]});
function grid(k,f,nu,nv,o={}){const b=k.p.length/3,A=o.A||[0,0,0,0];
 for(let i=0;i<=nu;i++)for(let j=0;j<nv;j++){const u=i/nu,v=j/nv;k.p.push(...f(u,v));k.n.push(0,0,0);k.M.push(o.m||0,o.c||0,o.e??1,o.L?o.L(u,v):u);k.A.push(...(typeof A=='function'?A(u):A));k.P.push(...(o.P||[0,0,0]))}
 const at=i=>k.p.slice(i*3,i*3+3),tri=(a,c,d)=>{const A=at(a),x=crs(add(at(c),A,-1),add(at(d),A,-1));if(hypot(...x)<1e-8)return;for(const q of[a,c,d])for(let m=0;m<3;m++)k.n[q*3+m]+=x[m];k.i.push(a,c,d)};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*nv+j,c=a+nv,d=b+(i+1)*nv+(j+1)%nv,e=b+i*nv+(j+1)%nv;if(o.skip&&o.skip(add(at(a),at(d)).map(v=>v/2)))continue;tri(a,c,d);tri(a,d,e)}
 for(let q=b*3;q<k.n.length;q+=3){const n=nrm(k.n.slice(q,q+3));k.n[q]=n[0];k.n[q+1]=n[1];k.n[q+2]=n[2]}}
// a tube along a curve: r(u) radius, fl flattens it towards up
function tube(k,pts,r,n,s,o={}){const C=[],F=[];let up=o.up||[0,0,1];for(let i=0;i<=n;i++)C.push(curve(pts,i/n));
 for(let i=0;i<=n;i++){const t=nrm(add(C[min(n,i+1)],C[max(0,i-1)],-1));let a=add(up,t,-dot(up,t));if(hypot(...a)<.05)a=add([1,0,0],t,-t[0]);a=nrm(a);F.push([a,crs(t,a)]);up=a}
 grid(k,(u,v)=>{const i=Math.round(u*n),a=v*TAU,q=r(u)+1e-4;return add(add(C[i],F[i][0],cos(a)*q*(o.fl||1)),F[i][1],sin(a)*q)},n,s,o)}
const ball=(k,c,r,nu,nv,o={})=>grid(k,(u,v)=>{const a=u*PI,b=v*TAU;return[c[0]+sin(a)*cos(b)*r[0],c[1]+sin(a)*sin(b)*r[1],c[2]+cos(a)*r[2]]},nu,nv,o);
const spike=(k,a,d,r,o={},bend=[0,0,0],n=4)=>tube(k,[a,add(add(a,d,.5),bend),add(a,d)],u=>r*(1-u)**.8,n,5,{m:2,...o});
// an armour plate: a curved shield with a ridge and hard edges. at(u,s) gives the surface at length u and side s (-1..1), out the direction it faces, wd(u) its width
const PROF=[[-1,0,1],[-.8,.75,.8],[-.38,.95,.52],[0,1.35,.3],[.38,.95,.52],[.8,.75,.8],[1,0,1],[0,-.5,0]];
const plate=(k,at,out,wd,th,n,o)=>grid(k,(u,v)=>{const q=PROF[Math.round(v*8)%8],p=at(u,q[0]*wd(u)),e=u==0||u==1?.35:1;return add(p,out(p),q[1]*th*e)},n,8,{m:4,L:(u,v)=>PROF[Math.round(v*8)%8][2],...o});
const glow=(k,c,s,slot,ty=0)=>k.g.push([c,s,slot,ty]);
function finish(k,R){const f=(a,n)=>new THREE.Float32BufferAttribute(a,n),g=new THREE.BufferGeometry(),h=new THREE.BufferGeometry(),p=[],A=[],G=[],I=[];
 for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['aM',k.M,4],['aA',k.A,4],['aP',k.P,3]])g.setAttribute(n,f(a,s));g.setIndex(k.i);
 k.g.forEach(([c,s,slot,ty],i)=>{for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(...c);A.push(ty,0,0,0);G.push(slot,s,x,y)}const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)});
 h.setAttribute('position',f(p,3));h.setAttribute('aA',f(A,4));h.setAttribute('aG',f(G,4));h.setIndex(I);g.boundingSphere=h.boundingSphere=new THREE.Sphere(V3(0,0,0),R);return[g,h]}

/* The carrier. s runs -1..1 from wing tip to wing tip, b round the section: 0 front, 90 degrees top. */
const MAW=[0,-.28,1.02,.66]; // centre x, y and radii
const saw1=q=>{q-=floor(q);return q<.8?q/.8:(1-q)*5};
function hull(s,b,k=1){const a=abs(s),R=sqrt1(1-a*a)*(.42+.58*Math.exp(-((a/.44)**2)))*(1+.13*saw1(a*7)*clamp(a*5))*k,S=sin(b),C=cos(b);
 return[3.25*s,R*(S>0?1.28:1.1)*S+.2*sin(a*PI)-.55*a*a,R*(C>0?1.75:2.1)*C+1.5*a*a-.35]}
const sqrt1=v=>Math.sqrt(max(0,v));
function motherGeo(){const k=bag();
 grid(k,(u,v)=>hull(-cos(u*PI),v*TAU),54,18,{L:u=>abs(cos(u*PI))*7,skip:p=>p[2]>.4&&(p[0]/MAW[2])**2+((p[1]-MAW[1])/MAW[3])**2<1.1});
 // the maw: a snout, a thick lip, a long lit throat, and blades that fold over it
 const rim=(a,r,z)=>[cos(a)*MAW[2]*r,MAW[1]+sin(a)*MAW[3]*r,z];
 grid(k,(u,v)=>rim(v*TAU,1.32-.2*u-.07*sin(u*PI)+.05*cos(v*TAU*14)*u,.55+1.25*u),4,28,{L:u=>u*3,c:1});
 grid(k,(u,v)=>{const a=v*TAU,b=u*TAU;return rim(a,1.06+.13*cos(b)*(1+.35*cos(a*14)),1.8+.15*sin(b))},5,28,{m:2,e:.7,L:u=>.5+.5*sin(u*TAU)});
 grid(k,(u,v)=>rim(v*TAU,1.02-.62*u**.7+.05*cos(u*26),1.8-1.9*u),10,20,{m:3,c:0,L:u=>u});ball(k,[0,MAW[1],-.05],[.42,.28,.1],3,12,{m:3,L:()=>1});
 for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,l=i%2?.62:.84,P=rim(a,1.04,1.9),d=[-cos(a),-sin(a),0],D=[d[0]*MAW[2]*l,d[1]*MAW[3]*l,.0];tube(k,[P,add(add(P,D,.5),[0,0,.12]),add(P,D)],u=>.135*(1-u)**.6,4,5,{m:2,up:[0,0,1],fl:.5,A:[1,d[0],d[1],0],P})}
 // ribs clamp the hull from the spine to the belly and end in hooks
 for(const x of[-1,1])for(let i=0;i<6;i++){const s=x*(.17+.115*i),pts=[];for(let j=0;j<=6;j++){const b=lerp(2.5,i<2?.42:-.75,j/6);pts.push(hull(s+x*(j-3)*.006,b,1.07))}
  const e=pts[6];pts.push(i<2?add(e,[x*.12,-.05,.32]):add(e,[-x*.08,-.42,.2]));tube(k,pts,u=>.115*(1-.12*i)*(sin(min(1,u*1.12)*PI)**.4+.05)*(1-u*.35),11,5,{m:2,e:.55,L:u=>.25+.75*u});
  // a spine stands where each rib crosses the back
  const p=hull(s,1.7,1);spike(k,p,[x*(.2+i*.12),.95-i*.09,-.75-.1*i],.14-.01*i,{},[0,.14,0])}
 for(let i=0;i<4;i++)spike(k,hull(0,1.05+i*.42,.96),[0,.55+.28*sin(i+.6),-.35-.3*i],.17,{},[0,.12,0]); // the dorsal crest
 // shoulder armour, the parts that break away
 let n=0;for(const x of[-1,1])for(let i=0;i<3;i++){const s0=.3+i*.17,at=(u,q)=>hull(x*(s0+q*.12+.05*u),lerp(.55,1.95,u),1.13-.02*i),c=at(.4,0);plate(k,at,()=>nrm([x*.35,1,.5]),u=>(.35+.9*sin((u*.75+.2)*PI))*(1-.45*u*u),.11,6,{c:i,A:[3,[2,5,3,6,4,1][n++]/8,1/8,x],P:c})}
 // forward scythes at the wing tips, and smaller ones behind them
 for(const x of[-1,1]){tube(k,[[x*2.75,-.2,.75],[x*3.35,-.25,1.35],[x*3.45,-.5,2.2],[x*2.85,-.85,2.95]],u=>.3*(1-u)**.75,9,6,{m:2,e:.8,up:[0,1,0],fl:.7});spike(k,[x*2.95,-.2,.8],[x*.7,.65,-.5],.17,{},[0,.05,.1]);spike(k,[x*2.6,-.35,1.1],[x*.15,-.95,.7],.15,{},[x*.12,0,0])
  // limbs hang under the belly
  for(let i=0;i<4;i++){const p=hull(x*(.12+i*.14),-1.1-.35*(i%2),.95);tube(k,[p,add(p,[x*.28,-.42,.25]),add(p,[x*.22,-.8,.5]),add(p,[x*.02,-1.05,.85])],u=>.085*(1-u)**.7*(1+.35*cos(u*31)),10,4,{m:2,e:.5,A:u=>[2,i*1.7+x,u,0]})}
  // brood sacs: the next drones, asleep
  for(let i=0;i<3;i++){const p=hull(x*(.46+i*.13),-.55,1),r=.27-.045*i;ball(k,p,[r,r*1.15,r],7,9,{m:6,c:i,A:[4,i*2+x,0,0],P:p});glow(k,p,r*1.7,i)}}
 // eyes: a crowned trio over the maw and a string of small ones along each wing
 const eye=(p,r,c)=>{ball(k,p,[r,r,r],r>.15?8:6,r>.15?12:9,{m:1,c});tube(k,[[-1.3,.1],[-.7,.52],[0,.6],[.7,.52],[1.3,.1]].map(q=>[p[0]+q[0]*r,p[1]+q[1]*r+abs(p[0])*q[0]*r*Math.sign(p[0])*.35,p[2]+r*.62]),u=>r*.42*sin(clamp(u,.04,.96)*PI)**.6,6,4,{m:2,e:.35});glow(k,add(p,[0,0,r*.4]),r*2.1,c)};
 eye(hull(0,.62,1.02),.27,0);eye(hull(-.2,.48,1.04),.2,1);eye(hull(.2,.48,1.04),.2,2);
 for(const x of[-1,1])for(let i=0;i<4;i++)eye(hull(x*(.36+i*.115),.2,1.05),.115-.012*i,x<0?i+1:i+2);
 glow(k,[0,MAW[1],1.7],1.45,0,1);glow(k,[0,MAW[1],1.2],.8,1,1);
 return finish(k,5)}

/* The drone. Twelve plates in three layers lap over a cage with a sun in it: three great front shields that leave a burning slit
   between them, three behind the gaps, and six barbed ones round the back. */
function droneGeo(){const k=bag(),S=(th,az,r)=>[sin(th)*cos(az)*r,sin(th)*sin(az)*r,cos(th)*r];
 ball(k,[0,0,0],[.38,.38,.38],8,12,{m:5,c:0});
 for(const h of[.62,1.57,2.5])grid(k,(u,v)=>{const a=u*TAU,q=v*TAU,r=sin(h)*.5+.05*cos(q);return[r*cos(a),r*sin(a),cos(h)*.5+.06*sin(q)]},14,3,{m:2,e:.4,L:()=>.6});
 const put=(at,wd,th,n,c,o,P)=>plate(k,at,nrm,wd,th,n,{c,A:[3,o/12,1/12,o%2],P});
 for(let i=0;i<3;i++){const az=i/3*TAU+PI/2,b=az+PI/3,th=u=>lerp(.17,1.28,u),
   f=(u,q)=>S(th(u),az+q,.60+.05*sin(u*PI)-.035*abs(q)),m=(u,q)=>S(lerp(.62,1.75,u),b+q,.52+.12*u),o=[1,4,7][i],P=f(.5,0);
  put(f,u=>(PI/3-Math.asin(.055/sin(th(u))))*(u>.95?.62:u>.75?.86:1),.085,6,i,o,P);put(m,u=>u>.9?.3:.62,.07,4,i,[9,2,6][i],m(.5,0));
  const h=f(.62,0);spike(k,h,[cos(az)*.34,sin(az)*.34,.2],.12,{e:1.1,A:[3,o/12,1/12,o%2],P},[cos(az)*.02,sin(az)*.02,.07],3)}
 for(let i=0;i<6;i++){const b=i/6*TAU,r=(u,q)=>S(lerp(1.3,2.45,u),b+q*.5,.60+.05*u+.19*u**4);put(r,u=>u<.1?.8:1*(1-u**4*.85),.065,4,i%3,[0,8,3,10,5,11][i],r(.4,0))}
 // six hooked claws grow from the cage, two of them long
 for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,l=i%3?.36:.48,p=S(1.62,a,.5),d=[cos(a)*l,sin(a)*l,.46];tube(k,[p,add(p,[cos(a)*l*.95,sin(a)*l*.95,-.05]),add(p,d)],u=>.12*(1-u)**.7,6,4,{m:2,e:1.1,A:[5,i*1.1,0,i%2?1:-1],P:p})}
 glow(k,[0,0,.2],1.05,0,3);return finish(k,2.2)}

/* ---------- making and animating one ---------- */
let BODY,GLOW;const geo={};
function make(name,build,N,uF,pose){
 if(!BODY){BODY=mat({uniforms:{},vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide});GLOW=mat({uniforms:{},vertexShader:GVS,fragmentShader:GFS,transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending})}
 const[g,h]=geo[name]||(geo[name]=build()),u={...common(),uD:{value:0},uC:{value:0},uO:{value:0},uF:{value:uF}},m=BODY.clone(),w=GLOW.clone(),obj=new THREE.Group(),grp=new THREE.Group(),s={e:0,t:-9,x:random()*9};m.uniforms=w.uniforms=u;
 grp.add(new THREE.Mesh(g,m),new THREE.Mesh(h,w));obj.add(grp);
 return{obj,update(t,b,hue,hurt=0,e){
  // damage runs after the true value, in whole steps for the plates, so a plate is either on, flying or gone. A new owner starts fresh.
  const dt=clamp(T-s.t,0,.05),jump=T-s.t>.5||e&&e!==s.e,d=e?clamp(1-e.hp/(e.max||e.hp||1)):jump?0:u.uC.value;s.t=T;if(e)s.e=e;
  const q=floor(d*N+.001)/N,o=clamp(e?.launch||0);
  u.uC.value=jump?d:lerp(u.uC.value,d,1-Math.exp(-dt*9));u.uD.value=jump?q:q<u.uD.value?q:min(q,u.uD.value+dt*max(1.6/N,(q-u.uD.value)*2.5));u.uO.value=jump?o:lerp(u.uO.value,o,1-Math.exp(-dt*12));
  u.uHue.value=hue/360;u.uHurt.value=clamp(hurt);pose(grp,t+s.x,b,d,u.uO.value)}}}
const buildMother=()=>make('mother',motherGeo,8,1,(g,t,b,d,o)=>{g.position.y=sin(t*.8)*.1;g.rotation.set(.1+sin(t*.6)*.03-o*.1,sin(t*.43)*.1,sin(t*.7)*.035+d*.05*sin(t*7));g.scale.setScalar(1+b*.015)});
const buildDrone=()=>make('drone',droneGeo,12,2.6,(g,t,b,d)=>{g.rotation.set(sin(t*1.3)*.22,sin(t*1.7)*.3,sin(t*.9)*.35+d*.12*sin(t*15));g.scale.setScalar(1+b*.04)});
return{buildMother,buildDrone}})();
