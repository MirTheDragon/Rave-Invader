/* ---------- TITAN: LEVIATHAN GATE ----------
   A world-eater. The road runs straight into its throat. Five rings of teeth turn against each other round a furnace, a collar of
   hull plates and spines holds them, and what is left of the ships that came before is still stuck between the teeth.
   LGbody() is the boss: 6 draw calls (7 while it breathes fire), about 58k triangles. LGtongue() and LGjaw() are the parts of it that come down the lanes. */
const LGR=[18.6,15,11.8,9,6.6],LGZ=[2.6,-1.6,-5.6,-9.6,-13.4],LGN=[35,31,26,21,16]; // the jaw rings: radius, depth, teeth in one row
const LGtall=.93; // the mouth is a little wider than high
const LGlast={x:0,y:9,z:-80,heat:0}; // where the throat is, for the tongues

const LGmove=`uniform float uRg[5];uniform float uBite,uLun,uDie,uSpit;
mat2 LGr(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// Everything that sits on jaw ring j turns with it, closes with it, and in the end flies off with it.
void LGring(inout vec3 p,inout vec3 n,float j){if(j<-.5)return;int i=int(j+.5);float a=i==0?uRg[0]:i==1?uRg[1]:i==2?uRg[2]:i==3?uRg[3]:uRg[4];
 mat2 m=LGr(a);p.xy=m*p.xy;n.xy=m*n.xy;p.xy*=1.-uBite*(.56-.05*j);p.z+=max(uBite,0.)*(3.5+j*1.2)+uLun*j*j*.75+uSpit*(1.+j*.8);
 if(uDie>0.){float t=uDie*uDie,s=mod(j,2.)<.5?1.:-1.;vec2 k=vec2(t*s*(1.1+.35*j),t*(.9-.4*j));mat2 A=LGr(k.x),C=LGr(k.y);p.z-=(${LGZ[2].toFixed(1)});p.yz=A*p.yz;n.yz=A*n.yz;p.xz=C*p.xz;n.xz=C*n.xz;p*=1.+t*.35;p+=vec3(s*t*(3.+j*2.4),t*(9.-j*4.5),${LGZ[2].toFixed(1)}+t*(18.-j*2.));}
 p.y*=${LGtall};}`;
/* Skin for all solid parts. vM: material (0 hull, 1 gum, 2 bone, 3 throat, 4 steel, 5 eye, 6 wreck, 7 tentacle), length along the part, seed, ring. vW: place in the body. */
const LGskin=`varying vec4 vM;varying vec3 vN,vP,vO,vW;uniform float uLt,uC,uFlash;uniform vec2 uLook;${GLSL_LIT}
float LGh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 LGrim(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){L=normalize(L);float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*(rim*(d*2.1+.02)+d*d*.03)+(C*.6+.25)*s*g;}
vec3 LGhot(float x){return vec3(1.,.10,.025)*smoothstep(0.,.5,x)+vec3(.15,.40,.05)*smoothstep(.3,.8,x)+vec3(0.,.35,.40)*smoothstep(.8,1.4,x);}
void main(){float k=vM.x+.5,L=vM.y,sd=vM.z;vec3 V=normalize(-vP),F=normalize(cross(dFdx(vP),dFdy(vP))),N=normalize(vN);if(dot(N,F)<0.)N=-N;
 vec3 q=vO,g=vec3(sin(q.y*2.1+sin(q.z*1.7)*1.4),sin(q.z*2.3+sin(q.x*1.9)*1.3),sin(q.x*2.2+sin(q.y*1.6)*1.5));
 float R=length(q.xy),A0=atan(q.y,q.x),pan=1.;
 if(k<1.){N=normalize(mix(N,F,.55)+g*.10);vec2 c=vec2(A0*R*.42+sd*7.,R*.8+q.z*.5),f=abs(fract(c)-.5);f.x=max(f.x,step(.55,LGh(floor(c)))*(.5-abs(fract(c.y*2.)-.5)));pan=smoothstep(.5,.40,max(f.x,f.y));N.xy+=(1.-pan)*.35;N=normalize(N);}
 else if(k<2.||(k>7.&&k<8.))N=normalize(N+g*.24+vec3(0.,0.,.35*sin(L*(k<2.?20.:95.))));
 else if(k<3.)N=normalize(N+g*.12+vec3(sin(q.x*9.+q.y*7.)*.07));
 else if(k>4.)N=normalize(mix(N,F,.6));
 float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.6),a=sin(uT*.3)*.4;
 // three lights from behind
 vec3 c1=mix(vec3(.08,.45,1.),hue2(uHue+.58),.25),c2=mix(vec3(1.,.07,.42),hue2(uHue+.92),.25),c3=mix(vec3(.12,1.,.55),hue2(uHue+.3),.3);
 float out0=smoothstep(8.,20.,length(vW.xy)); // cold outside, hot inside
 vec3 A=(LGrim(c1,vec3(-1.,.55+a,-.05),N,V,rim,.40)+LGrim(c2,vec3(1.,.4-a,-.05),N,V,rim,.34)+LGrim(c3,vec3(a,-.9,.1),N,V,rim,.12))*(.28+.72*out0),c;
 float key=pow(max(dot(N,normalize(vec3(-.2,.85,.5))),0.),2.);
 // the furnace
 vec3 D=vec3(0.,0.,-15.)-vW;float dd=dot(D,D),fl=max(dot(N,D)/sqrt(dd),0.)*1.2+rim*.35;fl*=uLt*150./(90.+dd);vec3 H=LGhot(min(fl*1.15,1.5))*fl;
 float cr=smoothstep(.04+uC*.13,0.,abs(sin(q.x*.9+sin(q.y*1.3)*1.6)+sin(q.y*1.1+q.z*.8+sin(q.x*1.5))))*smoothstep(.02,.4,uC)*smoothstep(.62-uC*.35,.95-uC*.2,.5+.5*sin(q.x*.23+sin(q.y*.31)*2.+q.z*.4));
 if(k<1.){float w=step(.93,LGh(floor(vec2(A0*R*1.7,R*2.1+q.z*2.))+sd))*pan;c=vec3(.012,.013,.02)+vec3(.10,.115,.16)*key*(.35+.65*pan)*(.6+.4*LGh(floor(vec2(A0*R*.42+sd*7.,R*.8+q.z*.5))))+A*(.4+.6*pan)+H*.55;
  c+=mix(vec3(1.,.55,.2),c1,step(.5,sd))*w*(.35+.35*uBeat)*step(.3,sin(sd*40.+uT*.6)+.8);c+=LGhot(.35+cr*.5)*cr*(.55+.8*uBeat);}
 else if(k<2.){c=vec3(.028,.006,.010)*(.6+.6*g.x*g.y)+vec3(.10,.05,.06)*key+A*.42+H*.6;c+=LGhot(.5)*pow(max(0.,sin(L*20.)),6.)*.12*(uBeat+uC);c+=LGhot(.4)*cr*.35;}
 else if(k<3.){vec3 b=mix(vec3(.05,.018,.014),vec3(.66,.58,.49),smoothstep(.10,.85,L));b*=.72+.28*sin(L*26.+sd*9.+g.x);b*=1.-.6*smoothstep(.3,.9,LGh(floor(vec2(sd*91.,L*5.)))*(1.-L));
  c=b*(.05+key*.75+.30*pow(max(dot(N,normalize(vec3(-.5,.35,.6))),0.),2.))*(.30+.70*out0)+A*(.25+.65*smoothstep(.2,.9,L))+H*(.45+b*1.5);c+=vec3(.5,.02,.01)*smoothstep(.35,.0,L)*(.10+.22*uBeat);}
 else if(k<4.){float r=pow(.5+.5*sin(L*52.),3.);c=vec3(.01,0.,.004)+LGhot(.25+L*.9+uBeat*.2)*(.08+L*L*1.1)*(.25+.75*r)*uLt+A*.2;}
 else if(k<5.){c=vec3(.02,.022,.03)+vec3(.30,.32,.38)*key*(.5+.5*step(.12,fract(L*6.)))+A*1.25+H*.9;}
 else if(k<6.){vec2 e=N.xy-uLook;float r=length(e*vec2(1.,.75)),s=abs(e.x);vec3 P=mix(vec3(1.,.42,.05),vec3(1.,.08,.03),smoothstep(.2,.55,r));c=P*smoothstep(.62,.40,r)*smoothstep(.05,.13,s+max(0.,abs(e.y)-.3)*.4)*(.65+.35*sin(atan(e.y,e.x)*14.))*(.6+uBeat*.5)+A*.4+vec3(.7)*pow(max(dot(N,normalize(vec3(-.4,.6,.7))),0.),70.);}
 else if(k<7.){c=vec3(.02,.023,.03)+vec3(.20,.22,.26)*key*(.6+.4*step(.2,fract(L*3.)))+A*.9+H*.9;c+=vec3(1.,.35,.1)*step(.93,LGh(floor(vO.xy*2.2)+sd))*(.25+.5*step(.4,sin(uT*3.+sd*50.)));}
 else{float s=pow(max(0.,sin(L*95.)),2.);c=vec3(.016,.008,.016)+vec3(.09,.07,.11)*key*(1.-.5*s)+A*1.05+H*.35;c+=mix(c2,LGhot(.6),.6)*pow(max(0.,sin(L*9.-uT*3.+sd*6.)),14.)*s*(.25+.8*uBeat);}
 c+=shotL(vP,N)*(.12+rim*.5);
 {float f=smoothstep(3.,-17.,vW.z)*smoothstep(25.,17.,length(vW.xy)),tb=step(2.,k)*step(k,3.);f*=.45+.55*f;f*=mix(.62+.38*nv+.25*g.x*g.y,.30+.3*rim-.22*smoothstep(.2,1.,L),tb);c=c*(1.-.4*f)+LGhot(.16+.55*f+uC*.10)*f*(.40+.12*uC)*uLt*(.85+.3*uBeat);} // burning haze: every ring stands dark before the next
 c=mix(c,c*1.6+vec3(.25,.05,.03)*(.2+rim),clamp(uHurt*.5+uFlash*.7,0.,1.));gl_FragColor=vec4(c,1.);}`;

const LGbody=(()=>{
/* geometry kit: grids closed round v, joined into one mesh */
const kit=()=>({p:[],n:[],m:[],w:[],i:[]});
const V=V3,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nor=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// o: m material, s seed, j ring, P pivot and moment of falling off (x, y, z, w; w 9 = never), L(u,v), open: v does not close
function grid(k,f,nu,nv,o={}){const b=k.p.length/3,P=o.P||[0,0,0,9],q=o.open?nv+1:nv;
 for(let i=0;i<=nu;i++)for(let j=0;j<q;j++){const u=i/nu,v=j/nv;k.p.push(...f(u,v));k.n.push(0,0,0);k.m.push(o.m||0,o.L?o.L(u,v):u,o.s||0,o.j??-1);k.w.push(...P)}
 const at=i=>k.p.slice(i*3,i*3+3),tri=(a,c,d)=>{const x=crs(sub(at(c),at(a)),sub(at(d),at(a)));if(hypot(...x)<1e-7)return;for(const t of[a,c,d])for(let m=0;m<3;m++)k.n[t*3+m]+=x[m];k.i.push(a,c,d)};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*q+j,c=a+q,j1=o.open?j+1:(j+1)%nv,d=b+(i+1)*q+j1,e=b+i*q+j1;tri(a,c,d);tri(a,d,e)}}
function tube(k,pts,r,n,s,o={}){const cu=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.5),C=[],Fr=[];let up=o.up||[0,0,1];for(let i=0;i<=n;i++)C.push(cu.getPoint(i/n).toArray());
 for(let i=0;i<=n;i++){const t=nor(sub(C[min(n,i+1)],C[max(0,i-1)]));let x=crs(up,t);if(hypot(...x)<.05)x=crs([1,.2,0],t);x=nor(x);Fr.push([x,crs(t,x)])}
 grid(k,(u,v)=>{const i=Math.round(u*n),a=v*TAU,q=r(u)+.003,X=Fr[i];return[0,1,2].map(m=>C[i][m]+X[0][m]*cos(a)*q*(o.fl||1)+X[1][m]*sin(a)*q)},n,s,o)}
const pol=(a,r,z)=>[cos(a)*r,sin(a)*r,z],geom=k=>{const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['aM',k.m,4],['aP',k.w,4]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(k.i);return g};
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a); // the same wreckage every time

function frame(){const k=kit();
 // the collar: segments of uneven height, seen from the front as a dark crown
 const seg=Array.from({length:34},()=>R()),CP=[[19.3,1.4],[19.6,3.6],[20.6,4.3],[21.8,3.2],[22.2,1.6],[24.2,.6],[24.8,-2.5],[23,-7]];
 grid(k,(u,v)=>{const c=CP[Math.round(u*7)],s=seg[floor(v*34+.001)%34],e=u>.6?1+(s-.4)*.10:1;return pol(v*TAU,c[0]*e,c[1]+(u>.2&&u<.9?s*1.3:0))},7,136,{s:.3});
 // armour petals, each hung over the next. A third falls at every stage.
 for(let i=0;i<26;i++){const a=i/26*TAU+rr(-.03,.03),l=rr(5,8.2),w=rr(.12,.165),z=rr(3.6,5),P=[...pol(a,20.4,z),i%3==1?.05+R()*.35:i%3==2?1.05+R()*.35:9];
  grid(k,(u,v)=>{const q=v*2-1,W=w*(1-.75*u*u)*(1-.12*sin(u*9)),r=20.1+l*u-abs(q)**2*1.4*u,rid=(1-abs(q))**.7*.9;return pol(a+q*W,r,z+rid-u*u*3.6-abs(q)**3*.8+.35*floor(u*3.99))},7,8,{s:R(),P,open:1})}
 // spines behind them, long ones among short ones
 for(let i=0;i<44;i++){const a=i/44*TAU+rr(-.05,.05);if(sin(a)<-.8)continue;const l=rr(2.5,5)*(i%4?1:2.1),t=rr(-.12,.12);tube(k,[pol(a,22.5,-1.5),pol(a+t*.4,24+l*.5,-.8),pol(a+t,24+l,-2.6+l*.25)],u=>(.55+.03*l)*(1-u)**.85*(1+.18*sin(u*30)),7,5,{m:i%4?0:2,s:R(),L:u=>u*.55})}
 // pistons drive the first jaw
 for(let i=0;i<18;i++){const a=(i+.5)/18*TAU,b=a+.13;tube(k,[pol(a,22.6,4.4),pol(lerp(a,b,.5),21,5.4)],u=>.62-.12*(u>.8),4,7,{m:0,s:R()});tube(k,[pol(lerp(a,b,.4),21.3,5.2),pol(b,18.6,5)],()=>.27,2,6,{m:4,s:R()});tube(k,[pol(b-.035,18.9,5),pol(b+.035,18.9,5)],()=>.6,2,7,{m:4,s:R()})}
 // hoses
 for(let i=0;i<30;i++){const a=R()*TAU,b=a+rr(.12,.4)*(i%2?1:-1),r=rr(19.6,21.6),r2=rr(20,24);tube(k,[pol(a,r,4.2),pol(lerp(a,b,.3),lerp(r,r2,.3)+rr(-.8,.6),rr(5.4,6.8)),pol(lerp(a,b,.7),lerp(r,r2,.7)-rr(0,1),rr(5,6.4)),pol(b,r2,2.4)],()=>rr(.13,.14)*(i%5?1:1.9),9,4,{m:i%3?1:4,s:R(),L:u=>u*2})}
 // eyes between the plates, in uneven clusters
 for(let i=0;i<9;i++){const a=[.28,.62,1.02,1.5,2.05,2.5,2.9,-.25,3.5][i];for(let j=0,n=2+floor(R()*2.4);j<n;j++){const r=rr(.5,.75)*(j?.8:1.75),A=a+(j?(j%2?1:-1)*rr(.075,.11):0),q=pol(A,rr(20.3,22.8),5.4),o={m:5,s:R()};
   grid(k,(u,v)=>{const x=u*PI*.6,y=v*TAU;return[q[0]+sin(x)*cos(y)*r,q[1]+sin(x)*sin(y)*r,q[2]+cos(x)*r]},5,10,o);grid(k,(u,v)=>{const x=u*TAU,y=v*TAU,c=r*(1.05+.32*cos(x));return[q[0]+cos(y)*c,q[1]+sin(y)*c,q[2]+.15*r+sin(x)*r*.36]},4,10,{m:1,s:R()})}}
 // jaw rings: a thick gum with sockets over a toothed iron band
 LGR.forEach((r0,j)=>{const n=LGN[j];grid(k,(u,v)=>{const a=v*TAU,b=u*TAU,s=cos(a*n),w=1.45-j*.12,r=r0+.9+w*cos(b)*(1+.10*s)+.12*sin(a*7+j);return pol(a,r,LGZ[j]-.6+w*sin(b)*(1.05+.12*s))},7,n*3,{m:1,j,s:j*.2,L:u=>u*2});
  const n2=floor(n*.75);grid(k,(u,v)=>{const a=v*TAU,s=(floor(v*n2*2+.01)%2)*.55;return pol(a,[r0+1.6,r0+1.2,r0+2.6,r0+3.6][Math.round(u*3)]+(u>.4&&u<.9?s:0),LGZ[j]+[.6,1.35,1.5,.2][Math.round(u*3)]-(u>.4?0:s*.5))},3,n2*4,{m:j%2?0:4,j,s:.7+j*.05})});
 // the inside of the cheek: sinews run from the collar to the throat, seen when the jaws close
 grid(k,(u,v)=>{const s=abs(sin(v*PI*26)),e=1.05*s*sin(u*PI);return pol(v*TAU+u*.25,lerp(24,7.5,u**.8)-e,lerp(-1.5,-19,u**1.3)+e)},7,130,{m:1,s:.9,L:u=>u*2.5});
 // the throat: ribs all the way down
 grid(k,(u,v)=>{const b=abs(sin(u*PI*7));return pol(v*TAU+u*.6,8.2-3.4*u**.7+b*.75*(1+.25*cos(v*TAU*9)),-13-9*u)},35,26,{m:3,L:u=>u});
 // ships that did not get through
 const W=wreckGeo(),wp=W.attributes.position,wg=W.attributes.aG,M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion(),v=V(0,0,0);
 for(const[a,j,s,z]of[[.7,0,1.35,2.4],[2.35,0,1.7,2.6],[3.6,0,1.2,2.2],[5.6,1,1.25,2],[1.6,1,1.05,2.2],[4.,2,.85,2],[.2,3,.7,2]]){const c=pol(a,LGR[j]-1.7,LGZ[j]+z);M.compose(V(...c),Q.setFromEuler(E.set(rr(-.6,.6),1.3+rr(-.3,.3),a+rr(-.4,.4),'ZXY')),V(s,s,s));
  const b0=k.p.length/3;let n=0;for(let i=0;i<wp.count;i+=3){if(wg.getX(i)>.5)continue;const T3=[0,1,2].map(t=>v.fromBufferAttribute(wp,i+t).applyMatrix4(M).toArray()),N=nor(crs(sub(T3[1],T3[0]),sub(T3[2],T3[0])));for(const t of T3){k.p.push(...t);k.n.push(...N);k.m.push(6,t[0]*.7+t[1]*.4,a*.13,j);k.w.push(0,0,0,9);k.i.push(b0+n++)}}}
 W.dispose();return geom(k)}

/* One tooth, root at 0, tip at 1, bent towards +z. Instances: angle, ring, length, seed; row, width */
function toothGeo(n=5,s=5){const k=kit();grid(k,(u,v)=>{const a=v*TAU,r=(1-u)**.72*(1+.25*sin(min(1,u*3)*PI))*.5;return[cos(a)*r,u,sin(a)*r*.8+.42*u*u-.16*u]},n,s,{m:2});return k}
const inst=(g,name,n,size,f)=>{const a=new Float32Array(n*size);for(let i=0;i<n;i++)a.set(f(i),i*size);g.setAttribute(name,new THREE.InstancedBufferAttribute(a,size));return g};
const ofKit=k=>{const g=new THREE.InstancedBufferGeometry(),b=geom(k);for(const a of['position','normal','aM'])g.setAttribute(a,b.attributes[a]);g.setIndex(b.index);return g};
function teeth(){const g=ofKit(toothGeo()),L=[];LGN.forEach((n,j)=>{for(let r=0;r<3;r++)for(let i=0;i<n;i++){const s=R(),big=r==0&&i%4==0?1.5:1,l=[6.8,5.8,4.8,3.8,3.][j]*[1,.6,.3][r]*rr(.75,1.12)*big*(s<.07?.45:1);L.push([(i+[0,.5,.25][r]+rr(-.12,.12))/n*TAU,j,l,s,r,(LGR[j]*TAU/n)*[.66,.5,.24][r]*(big>1?1.35:1)])}});
 inst(g,'aI',L.length,4,i=>L[i].slice(0,4));inst(g,'aK',L.length,2,i=>L[i].slice(4));g.instanceCount=L.length;return g}
/* Tentacles: angle, length, seed, stage at which it grows (0 = always there) */
function arms(){const k=kit();grid(k,(u,v)=>{const a=v*TAU;return[cos(a),u,sin(a)]},22,7,{m:7});const g=ofKit(k),N=26;
 inst(g,'aI',N,4,i=>{let a=-.62+(i+.5)/N*(PI+1.24);return[a+rr(-.05,.05),rr(11,17)*(i%4==0?1.3:1),R(),[0,2,1,0,2,0,1][i%7]]});g.instanceCount=N;return g}
function dust(){return instanced(new THREE.OctahedronGeometry(1,0),110,()=>[R(),R(),R(),R()],4)}

const SV=`varying vec4 vM;varying vec3 vN,vP,vO,vW;uniform float uT,uBeat;uniform float uBands[32];${LGmove}
#define LGend vW=p;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;
vec3 LGrot(vec3 p,vec3 k,float a){float c=cos(a);return p*c+cross(k,p)*sin(a)+k*dot(k,p)*(1.-c);}`;
let G0;
return()=>{
 G0??={j:(()=>{const g=new THREE.CylinderGeometry(1,1,1,18,24,true);g.translate(0,.5,0);return g})(),f:frame(),t:teeth(),a:arms(),d:dust(),c:new THREE.CircleGeometry(1,40)};
 const F=(v=0)=>({value:v}),rg=new Float32Array(5),u={uRg:{value:rg},uBite:F(),uLun:F(),uDie:F(),uSpit:F(),uLt:F(1),uC:F(),uFlash:F(),uBr:F(),uRear:F(),uLash:F(),uSuck:F(),uFl:F(),uLook:{value:new THREE.Vector2()},uHeat:F()},U={...common(),...u};
 const sm=vs=>mat({side:THREE.DoubleSide,uniforms:U,vertexShader:SV+vs,fragmentShader:LGskin});
 const hull=sm(`attribute vec4 aM,aP;uniform float uBr;void main(){vec3 p=position,n=normal;vO=p;vM=aM;
  float t=clamp((uBr-aP.w)*2.,0.,1.);if(aP.w>8.&&aM.w<-.5)t=0.;float x=uDie*uDie;
  if(aP.w<8.){float l=clamp(uBr-aP.w+1.,0.,1.);vec3 r=normalize(vec3(aP.xy,.001)),k=normalize(cross(r,vec3(.3,.2,1.)));t=max(t,x);p=aP.xyz+LGrot(p-aP.xyz,k,-l*.10*(1.+uBeat*.5)-t*4.)*(1.-t*t*t)+r*t*13.+vec3(0.,5.*t-19.*t*t,t*15.);n=LGrot(n,k,-t*4.);}
  else if(aM.w<-.5){if(aM.x>3.5&&aM.x<4.5&&length(p.xy)<21.4)p.xy*=1.-max(uBite,0.)*.10+.012*uBeat;
   if(x>0.){float a=floor(atan(p.y,p.x)*2.2)/2.2;vec2 r=vec2(cos(a),sin(a));if(aM.x<2.5||aM.x>3.5)p+=vec3(r*(x*17.),x*(6.+7.*sin(a*5.)));p.xy=LGr(x*.35*sin(a*3.))*p.xy;}
   p.xy*=1.+.006*uBeat+.012*sin(uT*.9+p.z*.3);p.y*=${LGtall};}
  LGring(p,n,aM.w);LGend}`);
 const tm=sm(`attribute vec4 aM,aI;attribute vec2 aK;void main(){float y=position.y,j=aI.y,b=uBands[int(fract(aI.w*7.)*31.)];int i=int(j+.5);vO=vec3(position.x+aI.x*9.,y*2.,position.z);vM=vec4(2.,y*(1.-.30*aK.x),aI.w,j);
  float R0=i==0?${LGR.map((r,i)=>`${r.toFixed(1)}${i<3?`:i==${i+1}?`:i<4?':':''}`).join('')},Z0=i==0?${LGZ.map((r,i)=>`${r.toFixed(1)}${i<3?`:i==${i+1}?`:i<4?':':''}`).join('')};
  float ln=.30+aK.x*.22+aI.w*.22-.45*max(uBite,0.)+.10*uBeat*(fract(aI.w*13.)-.3)+.16*sin(uT*2.3+aI.w*40.)*b,l=aI.z*(1.+b*.12+max(uBite,0.)*.25),C=cos(ln),S=sin(ln);
  vec3 q=vec3(position.x*aK.y,position.y*l,position.z*aK.y*1.1+(position.z>0.?0.:0.)),n0=normalize(vec3(normal.x/aK.y,normal.y/l,normal.z/aK.y));
  // y runs inwards, z towards us
  vec2 a=vec2(q.y*C-q.z*S,q.y*S+q.z*C),m=vec2(n0.y*C-n0.z*S,n0.y*S+n0.z*C);float ca=cos(aI.x),sa=sin(aI.x);vec2 r=vec2(ca,sa),t=vec2(-sa,ca);
  float sk=(fract(aI.w*23.)-.5)*.75;q.x+=a.x*sk+sin(y*2.6)*a.x*.10*(fract(aI.w*5.)-.5);float rr=R0+.9+aK.x*.7-a.x*(1.-sk*sk*.4);vec3 p=vec3(r*rr+t*q.x,Z0-.1+aK.x*.8+a.y),n=vec3(-r*m.x+t*n0.x,m.y);
  if(uDie>.35){float x=uDie-.35;p.xy+=r*x*x*(30.+40.*aI.w);p.z+=x*x*70.*fract(aI.w*17.);}
  LGring(p,n,j);LGend}`);
 const am=sm(`attribute vec4 aM,aI;uniform float uBr,uRear,uLash;
  vec3 sp(float t){float s=aI.z*6.28,w=uT*(.8+.5*aI.z)+s;vec2 r=vec2(cos(aI.x),sin(aI.x)),q=vec2(-r.y,r.x);float g=smoothstep(aI.w-.6,aI.w-.05,uBr+.001+step(aI.w,.5)),L=aI.y*g*(1.-uRear*.12)*(1.-.8*uDie);
   float side=sin(w-t*4.2)*(.9+uBeat*.35)+.5*sin(w*1.7+t*7.);float fw=t*t*(2.5+5.*uLash)-uRear*t*t*4.+cos(w*.8-t*3.)*t*1.2;
   float curl=(uRear*1.5+.35*sin(s*3.))*t*t;vec2 d=r*(t-.30*t*t*(1.+uLash))+q*(sin(curl*2.)*.45*t);return vec3(r*21.6+d*L+q*side*t*2.,-1.5+fw+uDie*uDie*t*22.);}
  void main(){float t=position.y;vec3 c=sp(t),d=normalize(sp(t+.02)-c),x=normalize(cross(d,vec3(.13,.21,1.))),z=cross(x,d);
   float w=pow(1.-t,.75)*(1.45+.5*aI.z)*(1.+.13*sin(t*95.))+.02;w*=smoothstep(aI.w-1.,aI.w-.4,uBr+step(aI.w,.5));w*=1.+.35*exp(-pow((t-fract(uT*.35+aI.z))*7.,2.))*uBeat;
   vec3 n=x*position.x+z*position.z,p=c+n*w*vec3(1.);if(position.z>.3)p+=n*w*.45*pow(max(0.,sin(t*47.)),4.);vO=vec3(position.xz*2.,t*aI.y);vM=vec4(7.,t,aI.z,-1.);p.y*=${LGtall};LGend}`);
 // the furnace at the bottom of the throat: opaque, so that nothing behind the gate shows through
 const fm=mat({uniforms:U,vertexShader:`varying vec2 vU;varying vec3 vP;uniform float uDie;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*(1.+uDie*uDie*.6),position.z,1.);}`,fragmentShader:`varying vec2 vU;uniform float uT,uBeat,uLt,uHeat,uDie,uSuck,uFl;
  void main(){float r=length(vU),a=atan(vU.y,vU.x),l=log(r+.06),s=0.,w=1.;vec2 q=vec2(a*3./3.14159265,l*2.6-uFl);
   for(int i=0;i<3;i++){float n=sin(q.x*3.14159265*(i==0?1.:i==1?2.:5.)+sin(q.y*2.+float(i))*1.5+q.y)*sin(q.y*(2.3+float(i)*1.9)+float(i)*2.);s+=n*w;w*=.6;}
   float h=.5+.38*s,g=exp(-r*r*(5.5-2.*uHeat)),x=clamp(h*(.50+.35*uBeat+.6*uHeat)*(1.1-r*.75)+g*(.65+.8*uHeat),0.,1.7);
   vec3 c=vec3(1.,.09,.02)*smoothstep(.12,.75,x)+vec3(.05,.42,.05)*smoothstep(.4,1.05,x)+vec3(0.,.35,.5)*smoothstep(.95,1.6,x);
   // the gullet goes on: dark rings that swallow
   float rg=pow(.5+.5*sin(l*9.+uFl*2.6+.5*sin(a*3.+l*4.)),2.);c*=mix(1.,.16+.84*rg,smoothstep(1.,.45,uHeat)*smoothstep(.05,.3,r));c*=1.-.75*smoothstep(.55,1.,r);
   gl_FragColor=vec4(c*min(uLt,1.5)*(1.-smoothstep(.8,1.,uDie)),1.);}`});
 // light in the dusty air of the mouth, cut into shafts by the teeth
 const hm=mat({...BHglass,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:`varying vec2 vU;uniform float uDie;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+uDie),1.);}`,fragmentShader:`varying vec2 vU;uniform float uT,uBeat,uLt,uHeat,uDie,uFlash;uniform float uRg[5];
  void main(){float r=length(vU),a=atan(vU.y,vU.x),s=.5+.5*sin((a-uRg[3])*14.+sin(a*3.+uT*.4)*2.);s=s*(.6+.4*sin((a-uRg[2])*17.+uT*.3));float f=pow(max(0.,1.-r),2.2),k=exp(-r*r*26.);
   vec3 c=vec3(1.,.17,.035)*f*(.20+.42*s*smoothstep(.05,.3,r))+vec3(1.,.42,.14)*k*(.22+.5*uHeat);
   gl_FragColor=vec4(c*uLt*(.55+.3*uBeat+.75*uHeat)*(1.+uFlash+uDie*1.5)*(1.-smoothstep(.75,1.,uDie)),0.);}`});
 const dm=mat({uniforms:U,vertexShader:`attribute vec4 aI;uniform float uT,uSuck,uFl,uDie;varying vec3 vP;varying float vK,vI;void main(){float a=aI.x*6.2832+uT*(.05+.06*aI.y)*(aI.z>.5?1.:-1.),r=mix(24.,38.,aI.y),z=mix(-8.,16.,aI.z);
  float q=fract(aI.w+uFl*.11);float k=uSuck*smoothstep(0.,.2,q);r=mix(r,30.*(1.-q)*(1.-q)+1.5,k);z=mix(z,mix(16.,-15.,q*q),k);a+=q*q*5.*k;r+=uDie*uDie*40.;
  float s=(.13+.42*aI.w*aI.w*aI.w)*(1.-.6*q*k)*(aI.x>.9?1.6:1.),C=cos(uT*(aI.y+.3)+aI.x*9.),S=sin(uT*(aI.y+.3)+aI.x*9.);vec3 p=position*vec3(1.,.55,2.2+4.*k)*s;p.xy=mat2(C,-S,S,C)*p.xy;p.xz=mat2(C,S,-S,C)*p.xz;
  vec3 w=vec3(cos(a)*r,sin(a)*r*.9,z);if(w.y<-6.)w.y=-6.-w.y*.4;vK=k*q+smoothstep(12.,3.,r);vI=aI.w;vec4 e=modelViewMatrix*vec4(w+p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP;varying float vK,vI;${GLSL_LIT}void main(){${FACE}float r=pow(1.-abs(dot(n,v)),2.);vec3 c=vec3(.02,.022,.03)+vec3(.09,.10,.14)*max(n.y,0.)+mix(vec3(.1,.45,1.),vec3(1.,.1,.4),step(0.,n.x))*r*.6+vec3(1.,.3,.07)*vK*(.4+.5*max(-n.z,0.)+.3*r);gl_FragColor=vec4(c,1.);}`});
 const top=new THREE.Group(),obj=new THREE.Group(),add=(g,m,z=0,s=1,o=0)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.position.z=z;x.scale.set(s,s*LGtall,1);x.renderOrder=o;obj.add(x);return x};
 obj.add(...[[G0.f,hull],[G0.t,tm],[G0.a,am],[G0.d,dm]].map(([g,m])=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;return x}));add(G0.c,fm,-21.5,6.6);const hz=add(G0.c,hm,-1,17,2);
 const ju={uA:{value:V3(0,0,0)},uZ:{value:V3(0,0,0)},uJ:{value:0},uWd:{value:1}},jet=new THREE.Mesh(G0.j,mat({...BHglass,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{...common(),...ju},vertexShader:`uniform vec3 uA,uZ;uniform float uT,uWd,uBeat;varying vec3 vP,vN;varying float vY;void main(){float y=position.y;vec3 d=normalize(uZ-uA),x=normalize(cross(d,vec3(0.,1.,0.))),k=cross(x,d);vec3 n=x*position.x+k*position.z;float w=mix(3.2,uWd,y)*(1.+.12*sin(y*30.-uT*40.)+.15*uBeat);vec3 c=mix(uA,uZ,y)+vec3(0.,3.*y*(1.-y),0.);vY=y;vN=(viewMatrix*vec4(n,0.)).xyz;vec4 e=viewMatrix*vec4(c+n*w,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP,vN;varying float vY;uniform float uT,uJ;void main(){float f=abs(dot(normalize(vN),normalize(-vP))),n=.6+.4*sin(vY*26.-uT*34.+sin(vY*9.)*3.);gl_FragColor=vec4((vec3(1.,.22,.03)*(.25+.5*n)*f+vec3(.8,.6,.4)*pow(f,5.)*.6)*uJ*smoothstep(1.,.85,vY),0.);}`}));jet.frustumCulled=false;jet.renderOrder=3;obj.add(jet);
 const s={B:null,t:0,sp:0,open:0};
 const to=(k,v,dt,up=9,dn=up)=>u[k].value=lerp(u[k].value,v,1-Math.exp(-dt*(v>u[k].value?up:dn)));
 top.add(obj);obj.scale.setScalar(.88);
 return{obj:top,update(t,b,hue,hurt,B){
  const dt=clamp(T-s.t,0,.06);s.t=T;if(B&&B!==s.B){s.B=B;for(const k of['uBite','uLun','uDie','uSpit','uC','uFlash','uBr','uRear','uLash','uSuck','uHeat'])u[k].value=0}
  const st=B?.stage||1,ph=G.ph,L=B?.st||[],die=clamp(B?.dying||0),suck=B&&ph<(B.LGin||0)?1:0;let rear=0,lash=0,bite=0,heat=0,fire=null;
  for(const q of L){const p=q.p??-1;if(p<0)continue;if(q.head===LGtongue)p<1?rear=max(rear,p):p<2.2?lash=1:0;
   else if(q.head===LGjaw)bite=p<1?min(bite,-.16*p):p<1.55?1:bite;else if(q.kind=='beam'){if(p>=1&&(q.k||0)<1)fire=q;heat=max(heat,p<1?p*p*.75:p<2||(q.k||0)<1?1:0)}}
  to('uBite',bite,dt,16,5);to('uRear',rear*(1-lash),dt,4,9);to('uLash',lash,dt,14,3);to('uSuck',suck,dt,3,5);to('uHeat',max(heat,suck*.35,die,(st-1)*.13),dt,8,3);to('uSpit',B&&ph<(B.LGout||0)?1:0,dt,18,3);
  to('uLun',st>2?(.55+.25*sin(ph*PI/8)+.2*heat):0,dt,1.6);to('uC',(st-1)*.5+die*.5,dt,2);to('uFlash',(B?.shift>0?.5+.5*sin(B.shift*26):0)+max(0,hurt)*.12,dt,20);
  u.uBr.value=min(st-1,u.uBr.value+dt*.8);u.uDie.value=die;u.uLt.value=(.72+.2*st+b*.22+u.uHeat.value*.7)*(B?clamp(B.t*.6):1)*(die>.8?max(0,(1-die)*5):1+die);
  u.uFl.value+=dt*(1.1+suck*6-u.uSpit.value*8);U.uHue.value=hue/360*.35;U.uHurt.value=clamp(hurt);
  s.sp=lerp(s.sp,suck*2.4+heat*1.5+die*2,1-Math.exp(-dt*3));for(let j=0;j<5;j++)rg[j]=(rg[j]+(j%2?-1:1)*dt*(.05+.02*j+b*(.30+.05*j)+s.sp*(.4+.14*j))*(bite>.5?.1:1))%TAU;
  if(suck&&G.mode=='play')G.u=clamp(G.u-Math.sign(G.u)*min(abs(G.u),dt*(.28+.1*st)),-1,1);
  const X=clamp(G.u*.28-(B?.u||0)*.1,-.35,.35);u.uLook.value.lerp(new THREE.Vector2(X,-.34),.08);
  top.position.x+=sin(T*61)*die*.5;top.position.y+=sin(T*53)*die*.5-die**3*5;
  LGlast.x=top.position.x;LGlast.y=top.position.y;LGlast.z=top.position.z;
  jet.visible=!!fire;if(fire){const f=min(DEPTH*1.25,60),q=road((fire.x??fire.u)*SPAN,fire.tall*.4,f);ju.uA.value.set(LGlast.x,LGlast.y,LGlast.z-17);ju.uZ.value.set(q[0],q[1],-f);ju.uJ.value=1;ju.uWd.value=fire.w*SPAN*6}}}}})();

/* A tongue. It lies along the lane from the throat to its tip, bends with the road, and is pulled back when it has struck. */
let LGtg;function LGtongue(){
 if(!LGtg){const p=[],h=[],ix=[],NU=64,NV=9;for(let i=0;i<=NU;i++)for(let j=0;j<NV;j++){const a=j/NV*TAU;p.push(cos(a),(i/NU)**1.6,sin(a));h.push(0,0,0)}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*NV+j,b=i*NV+(j+1)%NV;ix.push(a,a+NV,b+NV,a,b+NV,b)}
  // hooks round the tip and barbs down the back: aH is the root angle, the way along the hook (0..1), and which one it is
  for(let k=0;k<27;k++){const b=p.length/3,a=k<7?k/7*TAU:PI/2+((k%3)-1)*.75,s=k<7?.004:.02+(k-7)*.017;for(let i=0;i<=4;i++)for(let j=0;j<4;j++){const q=j/4*TAU;p.push(cos(q),s,sin(q));h.push(a,i/4+.0001,k<7?1:2)}for(let i=0;i<4;i++)for(let j=0;j<4;j++){const c=b+i*4+j,d=b+i*4+(j+1)%4;ix.push(c,c+4,d+4,c,d+4,d)}}
  LGtg=new THREE.BufferGeometry();LGtg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));LGtg.setAttribute('aH',new THREE.Float32BufferAttribute(h,3));LGtg.setIndex(ix)}
 const u={uX:{value:0},uF:{value:60},uW:{value:.8},uG:{value:0},uE:{value:new THREE.Vector3()},uK:{value:0}},m=mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`attribute vec3 aH;uniform float uT,uBeat,uX,uF,uW,uG,uK;uniform vec3 uE;varying vec3 vP;varying vec4 vQ;${BEND}
  vec3 sp(float s){float d=mix(uF,-uE.z,pow(s,1.15)),w=smoothstep(.62,1.,s),wr=smoothstep(0.,.2,s);vec3 B=bendF(d);
   float a=uX+sin(d*.55-uT*9.)*.05*(1.+w*3.)*wr,h=uW*.75+(1.-uK)*exp(-s*26.)*1.5+.35*(1.-uG)*abs(sin(d*.4+uT*7.))*wr;vec3 S=surf(a+B.z,h);vec3 P=vec3(roadP(S.xy,d),-d);return mix(P,uE,w*w);}
  void main(){float s=position.y;vec3 c=sp(s),t=normalize(sp(s+.004)-c),x=normalize(cross(t,vec3(0.,1.,.001))),y=cross(x,t);
   float r=uW*(.62+.9*smoothstep(.1,1.,s))*(1.+.10*sin(s*330.)+.3*exp(-pow((fract(s*3.+uT*1.2)-.5)*7.,2.)));float b=smoothstep(0.,.02,s);r*=.25+.95*b-.2*smoothstep(.02,.07,s);vec3 p;float H=0.;
   if(aH.z<.5){p=c+(x*position.x+y*position.z)*r;}
   else{float k=aH.y,op=aH.z<1.5?(1.1-.9*uK):.5;vec3 o=x*cos(aH.x)+y*sin(aH.x);float l=aH.z<1.5?1.5:.75,th=(aH.z<1.5?.20:.13)*(1.-k*.97);H=1.+k;p=c+o*(r*.85+sin(k*2.4)*l*.5*op)-t*(aH.z<1.5?k*l:-k*l*.4)+(o*position.z+cross(o,t)*position.x)*th;}
   vQ=vec4(s,H,position.x,position.z);vec4 e=viewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP;varying vec4 vQ;${GLSL_LIT}void main(){${FACE}float r=pow(1.-max(dot(n,v),0.),2.2),s=vQ.x,g=.5+.5*sin(s*330.);vec3 c;
   if(vQ.y>.5){float k=vQ.y-1.;c=mix(vec3(.06,.02,.02),vec3(.62,.55,.48),k)*(.12+.8*max(n.y,0.))+vec3(1.,.2,.08)*r*.8;}
   else{float ve=pow(max(0.,sin(vQ.z*5.+sin(s*90.)*1.5)),8.);c=vec3(.03,.004,.009)+vec3(.20,.03,.045)*max(n.y,0.)*(.2+.8*g)+vec3(.62,.035,.07)*r*(.25+.75*g)+vec3(.12,.35,1.)*r*max(-n.x,0.)*1.3;c+=vec3(1.,.28,.06)*(ve*.35+pow(1.-g,8.)*.4)*(.25+.9*uBeat)*smoothstep(0.,.03,s);c+=vec3(1.)*pow(max(dot(reflect(-normalize(vec3(-.3,.9,.3)),n),v),0.),20.)*.35;}
   c+=shotL(vP,n)*.12;gl_FragColor=vec4(c,1.);}`}),o=new THREE.Mesh(LGtg,m),g=new THREE.Group();o.frustumCulled=false;g.add(o);
 return{obj:g,update(k,s){const far=DEPTH*min(1.25,G.boss?.def?.vz||1.6),land=clamp((k-1)*2),out=clamp((k-1.5)*2);u.uX.value=(s.x??s.u)*SPAN;u.uW.value=s.w*SPAN*6*.82;u.uK.value=clamp(k*1.2-.2)**3;u.uG.value=land;
  u.uF.value=k<1?far*(1-k):lerp(-1.5,far*.9,out*out);u.uE.value.set(LGlast.x,LGlast.y-1.5,LGlast.z-9)}}}

/* A jaw as wide as the marked wall: two rows of teeth out of the road and one that comes down on them. */
let LGjg;function LGjaw(){
 if(!LGjg){const k=[],n=[],ix=[];const f=(u,v)=>{const a=v*TAU,r=(1-u)**.7*.5*(1+.3*sin(min(1,u*3)*PI));return[cos(a)*r,u,sin(a)*r*.9+.3*u*u]};for(let i=0;i<=6;i++)for(let j=0;j<6;j++){k.push(...f(i/6,j/6));n.push(0,i/6,0)}for(let i=0;i<6;i++)for(let j=0;j<6;j++){const a=i*6+j,b=i*6+(j+1)%6;ix.push(a,a+6,b+6,a,b+6,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(k,3));g.setIndex(ix);
  const L=[];for(let r=0;r<5;r++)for(let i=-13;i<=13;i++)L.push([i*.42+(r%2)*.21,r,random(),random()]);LGjg=instanced(g,L.length,i=>L[i],4)} // rows 3 and 4 are the gums
 const u={uW:{value:1},uK:{value:0},uG:{value:0}},m=mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`attribute vec4 aI;uniform float uW,uK,uG,uBeat,uT;varying vec3 vP,vQ,vN;
  void main(){float r=aI.y,on=step(abs(aI.x),uW-.12),l=(1.25+aI.z*.75)*(r>.5?.72:1.);if(aI.z>.82)l*=1.3;vec3 p=position;float h;vec3 q;
   if(r<1.5){float a=-.35+.5*uK+r*.5;q=vec3(p.x*.52,p.y*l,p.z*.55);q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;q.z+=r*.55;}
   else if(r<2.5){l*=1.15;q=vec3(p.x*.5,3.7-2.1*uK*uK-p.y*l,p.z*.55-.5);}
   else{float b=p.y*6.2832,X=position.x>0.?.21:-.21,rr=1.+.22*sin((aI.x+X)*2.3);q=vec3(X,(.30+.30*sin(b))*rr,(.55*cos(b)+.2)*rr);if(position.y>.99)q.x*=0.;if(r>3.5){q.y=3.42-2.1*uK*uK+q.y*1.3;q.z-=.5;}}
   q*=on*(1.-uG);q.y-=uG*1.;float a=(aI.x+q.x)/16.;vec3 w=vec3(sin(a)*(16.-q.y),16.-cos(a)*(16.-q.y),q.z);vQ=vec3(p.y,r,aI.w);{float a2=r<1.5?-.35+.5*uK+r*.5:0.;vec3 k=vec3(p.x*2.,.5,p.z*2.);if(r>2.5){float b=p.y*6.2832;k=vec3(0.,sin(b),cos(b));}else if(r>1.5)k.y=-.5;else k.yz=mat2(cos(a2),sin(a2),-sin(a2),cos(a2))*k.yz;vN=normalMatrix*k;}vec4 e=modelViewMatrix*vec4(w,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP,vQ,vN;${GLSL_LIT}void main(){${FACE}n=normalize(mix(n,normalize(vN),.8));float r=pow(1.-max(dot(n,v),0.),2.2),L=vQ.x;vec3 c;
   if(vQ.y>2.5)c=vec3(.018,.003,.006)+vec3(.09,.012,.02)*max(n.y,0.)+vec3(.8,.07,.06)*r*.35+vec3(.25,.03,.03)*pow(max(dot(n,normalize(vec3(-.3,.8,.6))),0.),14.)+vec3(.15,.4,1.)*r*max(n.y,0.)*.6;
   else{vec3 b=mix(vec3(.07,.012,.01),vec3(.95,.84,.70),smoothstep(.08,.8,L))*(.75+.25*sin(L*24.+vQ.z*9.));c=b*(.05+.7*pow(max(n.y*.5+n.z*.6-n.x*.3,0.),1.6))+vec3(1.,.16,.04)*(r*.45*(1.-L)+pow(1.-L,5.)*(.04+.16*uBeat))+vec3(.2,.5,1.)*r*max(.2-n.x,0.);}
   c+=shotL(vP,n)*.07;gl_FragColor=vec4(c,1.);}`}),o=new THREE.Mesh(LGjg,m),g=new THREE.Group();o.frustumCulled=false;g.add(o);
 return{obj:g,update(k,s){u.uW.value=s.w*SPAN*6;u.uK.value=clamp((k-.45)*1.9);u.uG.value=clamp((k-1.4)*2)}}}

/* The fight. B.LGq holds things to do on later beats. */
const LGlater=(B,n,f)=>(B.LGq??=[]).push({n:B.beat+n,f}),LGlick=(B,u,o)=>strike(B,{u,w:.15,kind:'claw',head:LGtongue,hue:.99,hold:.5,...o}),LGbite=(B,gap,gw,o)=>strikeWall(B,gap,gw,{kind:'claw',head:LGjaw,hue:.03,hold:.3,...o});
const LGhop=(g,d=.75)=>g>0?rnd(-.75,g-d):rnd(g+d,.75); // the next way through is somewhere else, but never out of reach
titan({type:'gate',name:'Leviathan Gate',line:'The road ends in its throat',build:()=>LGbody(),h:6.3,vz:1.6,steady:.35,hw:.6,hp:1.35,breed:11,
 move:(B,ph)=>sin(ph*PI/20)*.22,
 beat(B,b){const q=B.LGq;if(q){for(const e of q)if(e.n<=b)e.f(B);B.LGq=q.filter(e=>e.n>b)}},
 brood(B){B.LGout=G.ph+1;brood(B,1+B.stage)},
 atk:[
 {n:'TONGUES',run(B,k){const n=3+floor(k*2),d=flip();for(let i=0;i<n;i++){const u=i%2?lead(.25):lane(),v=i?clamp(u+rnd(-.35,.35),-1,1):u;LGlick(B,v,{delay:i*1.25,warn:3});if(B.stage>1&&i%2==0)LGlick(B,v>0?v-.75:v+.75,{delay:i*1.25,warn:3})}return n*1.25+4}},
 {n:'FURNACE SWEEP',run(B,k){const d=G.u>0?1:-1,o={kind:'beam',w:.15,fly:.6,warn:3.5,hold:3-k*.5,hue:.035,tall:2.4};strike(B,{...o,u:d,u1:-.35*d});if(B.stage<2)return 8;strike(B,{...o,u:-d,u1:.35*d,delay:5});return 13}},
 {n:'THE BITE',run(B,k){const w=.27-.05*k;let g=rnd(-.7,.7);const n=B.stage>2?3:2;for(let i=0;i<n;i++){LGbite(B,g,w,{delay:i*4});g=LGhop(g)}return n*4+1}},
 {n:'DEEP BREATH',run(B,k){B.LGin=G.ph+4;strike(B,{kind:'beam',u:0,w:.42,warn:4,fly:.7,hold:1.1,hue:.03,tall:3.4});
  LGlater(B,6,B=>{B.LGout=G.ph+1.5;sendRow([-.8,rnd(-.2,.2),.8].slice(0,k>.5?3:2).map(u=>['rock',u,{sz:1,r:.14,hp:1}]),.95,B.u);brood(B,B.stage)});if(B.stage>1)LGlater(B,8,B=>{B.LGout=G.ph+1;sendWreck(rnd(-.7,.7),.95,B.u)});return 10}},
 {n:'GRINDER',from:2,run(B,k){const n=3+floor(k*1.4),s=floor(random()*2);for(let i=0;i<n;i++)for(const u of(i+s)%2?[-.42,.42]:[-.84,0,.84])LGlick(B,u,{w:.13,delay:i*2,warn:3});return n*2+3}},
 {n:'SWALLOW',from:3,run(B,k){const g=rnd(-.65,.65),h=LGhop(g,.8);LGbite(B,g,.24,{});LGlick(B,g,{delay:1.8,w:.24});LGbite(B,h,.24,{delay:4.5});LGlick(B,h,{delay:6.3,w:.24});return 12}},
 {n:'IT TASTES YOU',from:3,run(B,k){const n=5+floor(k*2);for(let i=0;i<n;i++)LGlater(B,i+1,B=>{B.LGn=!B.LGn;LGlick(B,B.LGn?lane():lead(.2),{w:.14,warn:2.4,hold:.3})});return n+4}}]});
