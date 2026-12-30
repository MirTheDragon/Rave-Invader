/* ---------- BATTLE: two alien fleets at war around the road ----------
   Scenery only. The Ossuary fleet is grown (ribs, spines, tendrils) and fires dull red, the Splinter fleet is black glass and fires cold white.
   Everything keeps BTR units away from the line down the middle of the road (bend(), PIV above the floor), so nothing gets in the way. */
const BTR=10.5,BTN=6,BTB=28,BTG=64,BTD=100,BTH=36; // clear radius, ships, beams and bolts, glows, debris, how much of it is old wreckage
let BT=null;
// The road's middle at distance d, as in bend() but without making an array.
const BTx=d=>{d=max(0,d);return d*d/(d*d+900)*PATH.x*(sin(PATH.a+d*.042)-sin(PATH.a)*.5)};
const BTy=d=>{d=max(0,d);return PIV+d*d/(d*d+900)*(PATH.y*(sin(PATH.b+d*.055)-sin(PATH.b)*.5))};
const BTease=x=>{x=clamp(x);return x*x*(3-2*x)};
const BTNOISE=`float bh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Push a point out of the tube around the road.
const BTCLEAR=`vec3 btClear(vec3 p,float R){vec2 c=bendF(-p.z).xy+vec2(0.,3.5),d=p.xy-c;float r=max(length(d),.01),q=r-R;p.xy=c+d/r*(R+.5*(q+sqrt(q*q+6.)));return p;}`;

/* Geometry: a bag of tubes. P(t,a) gives a point of the skin, part says what it is made of: 0 hull, 1 bone, 2 engine or core, 3 flesh. */
function BTbag(){
 const pos=[],nor=[],aU=[],idx=[],v=[0,0,0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 return{tube(P,nt,na,part){const o=pos.length/3,e=.004;
  for(let i=0;i<=nt;i++)for(let j=0;j<=na;j++){const t=i/nt,a=j/na*TAU,p=P(t,a),q=clamp(t,.01,.99),A=sub(P(q,a+.05),P(q,a-.05)),B=sub(P(q+e,a),P(q-e,a));
   v[0]=A[1]*B[2]-A[2]*B[1];v[1]=A[2]*B[0]-A[0]*B[2];v[2]=A[0]*B[1]-A[1]*B[0];const l=hypot(...v)||1;pos.push(...p);nor.push(v[0]/l,v[1]/l,v[2]/l);aU.push(t,j/na,part)}
  for(let i=0;i<nt;i++)for(let j=0;j<na;j++){const a=o+i*(na+1)+j,b=a+na+1;idx.push(a,a+1,b,b,a+1,b+1)}},
 // a tube along a curve: C(t) is its middle, r(t) its thickness
 limb(C,r,nt,na,part){this.tube((t,a)=>{const c=C(t),d=sub(C(t+.01),C(t-.01)),l=hypot(...d)||1,D=d.map(x=>x/l),u=abs(D[1])>.9?[1,0,0]:[0,1,0];
   let X=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]];const m=hypot(...X)||1;X=X.map(x=>x/m);const Y=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]],R=r(t);
   return c.map((x,k)=>x+(X[k]*cos(a)+Y[k]*sin(a))*R)},nt,na,part)},
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aU',new THREE.Float32BufferAttribute(aU,3));g.setIndex(idx);return g}}}

/* Both designs are one unit long with the bow at -z. */
function BTbone(){ // a ribbed leviathan: hull, cage of ribs, spines, jaws, tendrils, three gullets for engines
 const b=BTbag(),R=t=>.115*sin(PI*clamp(t,.002,.995)**.62)**.62*(1-.35*t),Y=t=>.045*sin(t*PI*1.5-.3)-.02;
 b.tube((t,a)=>{const r=R(t)*(1+.1*abs(sin(t*PI*13))*BTease(t*5)+.30*max(0,sin(a))**10-.12*max(0,-sin(a))**2);return[cos(a)*r*1.12,Y(t)+sin(a)*r*.95,t*.86-.46]},46,18,0);
 for(let i=0;i<7;i++)for(const s of[1,-1]){const t=.17+i*.095,q=1.3-.12*abs(i-2);b.limb(k=>{const a=1.35-k*2.75,r=R(t)*(1.08+.85*q*sin(PI*(.1+k*.8))*(.55+.45*k));return[s*cos(a)*r*1.1,Y(t)+sin(a)*r,t*.86-.46+.09*k*k]},k=>.0095*(1-k**3)+.0015,8,4,1)}
 for(let i=0;i<9;i++){const t=.14+i*.085,h=.05+.075*sin(i/8*PI);b.limb(k=>[0,Y(t)+R(t)*1.1+h*k,t*.86-.47+.07*k*k],k=>.011*(1-k)+.0004,3,4,1)}
 for(const[x,y]of[[1,.5],[-1,.5],[.75,-.8],[-.75,-.8]])b.limb(k=>[x*(.028+.075*sin(k*PI*.8)),-.03+y*(.03+.05*sin(k*PI*.85)),-.40-.15*k],k=>.016*(1-k)+.0006,7,5,1);
 for(const[x,y,l]of[[.05,.02,.2],[-.05,.02,.17],[.025,-.03,.26],[-.03,-.03,.22]])b.limb(k=>[x*(1+k*1.3)+.018*sin(k*7+x*90),y*(1+k)+.02*sin(k*6+y*70)-.02,.34+l*k],k=>.013*(1-k*.9),9,5,3);
 for(const[x,y,r]of[[0,.03,.032],[.055,-.012,.024],[-.055,-.012,.024]])b.tube((t,a)=>{const q=r*(t<.5?1+.35*t:1.17-(t-.5)*1.7);return[x+cos(a)*q,y-.02+sin(a)*q,(t<.5?.32+.18*t:.41-.3*(t-.5))]},4,9,2);
 return b.geo()}
function BTglass(){ // a dagger of black shards split around a cold core
 const b=BTbag();let seed=7;const rr=()=>(seed=seed*16807%2147483647)/2147483647,r2=(a,c)=>a+rr()*(c-a);
 // one crystal from p to q, five uneven sides, w wide and h high at the shoulders
 const shard=(p,q,w,h,part=0,n=5)=>{const tw=rr()*TAU,j=[0,1,2,3,4,5].map(()=>r2(.7,1.15)),s=r2(.2,.38),e=r2(.6,.8),d=q.map((x,k)=>x-p[k]);
  b.tube((t,a)=>{const T4=[0,s,e,1],i=min(3,Math.round(t*3)),k=T4[i],g=[.02,1,.72,.0][i]*j[Math.round(a/TAU*n)%n];return[p[0]+d[0]*k+cos(a+tw)*w*g,p[1]+d[1]*k+sin(a+tw)*h*g,p[2]+d[2]*k]},3,n,part)};
 shard([.012,.045,-.52],[.02,.05,.36],.052,.075,0,6);shard([-.01,-.05,-.43],[-.02,-.07,.44],.045,.06,0,6);shard([.03,0,-.3],[.08,.01,.5],.04,.05);shard([-.03,.0,-.36],[-.085,.0,.42],.04,.05);
 for(let i=0;i<22;i++){const a=i*2.4+r2(-.3,.3),z=-.26+i*.026,l=r2(.12,.3),o=r2(.05,.11);shard([cos(a)*.03,sin(a)*.045,z],[cos(a)*(o+.05),sin(a)*(o+.05),z+l],r2(.012,.026),r2(.012,.026))} // crown, swept back
 for(let i=0;i<4;i++){const s=i%2?1:-1,u=i>1?1:-1;shard([s*.03,u*.02,-.02+i*.03],[s*r2(.13,.165),u*r2(.05,.1),.34+i*.03],.05,.008)} // blades for wings
 for(let i=0;i<12;i++){const a=i*2.1+.5,z=r2(-.4,.4),o=r2(.12,.16);shard([cos(a)*o,sin(a)*o,z],[cos(a)*o*.93,sin(a)*o*.93,z+r2(.05,.12)],.008,.008,0,4)} // splinters held in place by nothing
 for(let i=0;i<10;i++){const z=-.3+i*.066;shard([-.05,r2(-.02,.03),z],[.05,r2(-.03,.02),z+.01],.007,.007,1,4)} // ties across the gap
 shard([0,-.005,-.24],[0,-.005,.26],.022,.03,2,6);for(const[x,y]of[[.02,.055],[-.02,-.07],[.075,.01],[-.08,0]])shard([x,y,.27],[x*1.1,y*1.1,.47],.02,.02,2);
 return b.geo()}

/* The hulls: instanced, one material per design. aS = [warp 0..1, fire damage, which half (0 whole, 1 stern, -1 bow), seed], uCr how far the break has gone. */
function BTmat(glass){return mat({side:THREE.DoubleSide,transparent:true,defines:glass?{GLASS:1}:{},uniforms:{...common(),uB:BT.uB,uCr:BT.uCr},
 vertexShader:`attribute vec3 aU;attribute vec4 aS;varying vec3 vP,vO,vN,vU;varying vec4 vS;void main(){vO=position;vU=aU;vS=aS;mat4 M=modelViewMatrix*instanceMatrix;vN=mat3(M)*normal;vec4 p=M*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float uT,uBeat,uHue,uB,uCr;varying vec3 vP,vO,vN,vU;varying vec4 vS;${GLWIN}${BTNOISE}
 vec3 hue2(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}
 float ln(float x,float w){float f=abs(fract(x)-.5),d=fwidth(x);return (1.-smoothstep(w,w+d*1.4,.5-f))*(1.-smoothstep(.3,.8,d));}
 // lit windows: a grid of cells, some of them on; when they get smaller than a pixel they melt into a faint glow
 float win(vec2 q,float on){vec2 i=floor(q),f=abs(fract(q)-.5);float s=bh(vec3(i,vS.w*9.)),d=max(fwidth(q.x),fwidth(q.y));int o=int(clamp(fract(s*71.)*9.,0.,8.));float k=step(on,s)*(.22+1.05*uOct[o]*uOct[o]+.9*uHit[o]+.35*uBeat);
  return mix(k*smoothstep(.34,.2,f.x)*smoothstep(.3,.16,f.y),(1.-on)*(.10+.30*uOct[3]+.25*uBeat),smoothstep(.35,.95,d));}
 void main(){float part=vU.z,D=-vP.z,edge=0.;vec3 v=normalize(-vP),O=vO;
  if(vS.z!=0.){float j=O.z+.03*(bn(O*38.)-.5)+.05*(bn(O*13.)-.5);if(j*vS.z<0.)discard;edge=exp(-abs(j)*mix(150.,75.,uCr))*uCr;}
  vec3 f=normalize(cross(dFdx(vP),dFdy(vP)));
 #ifdef GLASS
  vec3 n=f;
 #else
  vec3 n=normalize(vN);if(dot(n,f)<0.)n=-n;
 #endif
  float nz=bn(O*21.+vS.w*7.),beat=.75+.45*uBeat;vec3 c,glow=vec3(0.);float gloss;
 #ifdef GLASS
  // black glass: facets, etched circuits, cold windows along the etched lines
  float g1=ln(O.z*22.+O.x*31.,.02),g2=ln(O.y*46.-O.z*9.+floor(O.z*22.+O.x*31.)*.31,.022);float chip=bh(vec3(floor(O.z*22.+O.x*31.),floor(O.y*46.-O.z*9.),3.));
  c=vec3(.030,.034,.050)*(.6+.9*chip);gloss=1.5;c*=1.-.6*max(g1,g2);
  vec3 cold=vec3(.50,.66,.82);glow+=cold*win(vec2(O.z*130.,O.y*95.+O.x*60.),.80)*1.1;
  glow+=cold*max(ln(O.z*11.-O.x*15.5,.012),0.)*step(.62,chip)*.22*beat;
  if(part>1.5){float k=.5+.5*sin(O.z*70.-uB*3.);glow+=mix(vec3(.10,.17,.27),cold,.25+.4*k*nz)*(.55+.35*beat);}
  if(part>.5&&part<1.5)glow+=cold*.16*beat;
 #else
  // grown armour: overlapping scutes between the ribs, seams, pores that are windows, wet red membrane in the gaps
  float row=vU.x*39.,rf=fract(row),sc=vU.y*22.+step(1.,mod(floor(row),2.))*.5,chip=bh(vec3(floor(row),floor(sc),5.));
  float rib=abs(sin(vU.x*3.14159*13.)),seam=max(ln(row,.05),ln(sc,.045));
  c=mix(vec3(.115,.092,.100),vec3(.185,.160,.150),chip)*(.7+.5*nz);c*=1.-.62*seam;c*=.45+.55*rf;gloss=.55;
  float gap=(1.-smoothstep(.08,.3,rib))*step(part,.5);c=mix(c,vec3(.12,.018,.022)*(.6+nz),gap*.85);
  glow+=vec3(.62,.17,.09)*gap*smoothstep(.55,.8,bn(O*vec3(60.,60.,20.)+vec3(0.,0.,uB*.4)))*.5*beat;
  glow+=vec3(.80,.42,.22)*win(vec2(vU.x*120.,vU.y*60.),.80)*step(part,.5)*step(.25,rib)*1.1;
  if(part>.5&&part<1.5){c=vec3(.27,.235,.205)*(.45+.55*nz)*(1.-.45*ln(vU.x*9.,.08))*(1.-.4*vU.x);gloss=.8;}
  if(part>2.5){c=vec3(.13,.035,.045)*(.6+.6*sin(vU.x*70.)*.5+.3);glow+=vec3(.5,.1,.06)*smoothstep(.75,1.,vU.x)*beat*.6;gloss=1.2;}
  if(part>1.5&&part<2.5){c=vec3(.10,.075,.075);glow+=mix(vec3(.45,.08,.04),vec3(.85,.42,.24),smoothstep(.55,1.,vU.x))*smoothstep(.5,.95,vU.x)*(.7+.5*nz)*beat;}
 #endif
  // light: the dying sun ahead of us, a cold sky, and dull fire from the fight below
  vec3 L=normalize(vec3(.15,.55,-.75)),K=normalize(vec3(-.4,.75,.5));float df=max(dot(n,K),0.),r=pow(1.-abs(dot(n,v)),3.);
  c=c*(.36+1.45*df+.7*max(dot(n,L),0.)+vec3(.35,.13,.08)*max(-n.y,0.))+vec3(.50,.60,.74)*gloss*(pow(max(dot(reflect(-K,n),v),0.),18.)*.22+pow(max(dot(reflect(-L,n),v),0.),7.)*.10);
  c+=mix(vec3(.17,.21,.30),hue2(uT*.02+O.z*.3)*.26,.3)*r*(.95+.4*uBeat)*gloss;
  // damage: soot, then embers eating along the cracks
  float bz=bn(O*9.+vS.w*31.),fire=smoothstep(1.02-vS.y*.5,1.18-vS.y*.42,bz+.22*nz);c*=1.-.75*fire;glow*=1.-fire;
  float em=1.-abs(2.*bn(O*34.+vec3(0.,uB*.1,uB*.2))-1.);em*=em;em*=.45+.8*nz;glow+=mix(vec3(.32,.04,.015),vec3(.85,.38,.14),smoothstep(.5,.95,em))*fire*smoothstep(.45,.95,em)*(.8+.3*uBeat);
  // the break: torn decks inside, white-hot at the lip
  if(!gl_FrontFacing&&vS.z!=0.){float dk=max(ln(O.y*70.,.1),ln(O.z*60.,.08));c=vec3(.03,.02,.02);glow=vec3(.75,.24,.07)*(.18+.6*dk)*(.4+em)*exp(-abs(O.z)*8.);}
  glow+=mix(vec3(.75,.20,.05),vec3(1.,.72,.42),edge)*edge*(.35+.6*em);
  c+=glow;
  float far=smoothstep(45.,170.,D);c=mix(c,vec3(.045,.042,.075),far*.62);
  // coming out of the warp it is only light
  float k=vS.x,s=1.-k;vec3 wc=vec3(.28,.40,.58)*(.4+.6*bn(vec3(O.xy*50.,O.z*6.-uB*4.)));c=mix(c,wc,smoothstep(0.,.7,s));
  gl_FragColor=vec4(c,min(1.,k*1.6)*(1.-smoothstep(160.,196.,D)));}`})}

/* Fighters: one mesh that is a thorned ray in one fleet and a splinter in the other. aF = [ship, phase, reach, speed], aG = [place in the flight, fleet]. */
function BTfight(){
 const A=[],B=[],E=[],tri=(a,b,e=[0,0,0])=>{a.forEach(p=>A.push(...p));b.forEach(p=>B.push(...p));E.push(...e)};
 const oa=[[0,0,-.75],[.24,0,0],[0,.17,.05],[-.24,0,0],[0,-.1,.05],[0,.03,.55]],ob=[[0,0,-1.25],[.10,0,.1],[0,.13,.2],[-.10,0,.1],[0,-.13,.2],[0,0,.6]];
 for(let i=1;i<5;i++){const j=i%4+1;for(const k of[0,5])tri([oa[k],oa[i],oa[j]],[ob[k],ob[i],ob[j]])}
 for(const s of[1,-1]){tri([[s*.15,0,-.25],[s*.95,.22,-.1],[s*.12,0,.4]],[[0,0,-.1],[s*.5,.42,.75],[0,0,.5]]);tri([[s*.95,.22,-.1],[s*1.05,-.05,-.8],[s*.72,.12,.12]],[[0,0,-.1],[s*.4,-.4,.95],[0,0,.5]])}
 for(const[x,y]of[[.07,0],[0,.07]])tri([[x,y,.5],[-x,-y,.5],[0,.03,3.6]],[[x,y,.5],[-x,-y,.5],[0,0,4.4]],[.35,.35,1]);
 const g=new THREE.InstancedBufferGeometry(),n=192,f=new Float32Array(n*4),h=new Float32Array(n*4);g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(B,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(E,1));
 const V=[[0,0,0],[1.7,.3,1.5],[-1.7,.3,1.5],[3.4,.7,3],[-3.4,.7,3],[0,1.2,3.2]];
 for(let i=0;i<n;i++){const l=floor(i/6),q=i%6,r=k=>{const x=sin(l*k+k*3.1)*4375.5;return x-floor(x)},sh=l%BTN,fl=(sh%2)^(l%4==3?1:0);f.set([sh,r(12.7)*TAU,.75+r(5.3)*.9,(.75+r(8.1)*.6)*(r(3.3)<.5?-1:1)],i*4);h.set([...V[q],fl],i*4)}
 g.setAttribute('aF',new THREE.InstancedBufferAttribute(f,4));g.setAttribute('aG',new THREE.InstancedBufferAttribute(h,4));g.instanceCount=n;
 return add3(g,mat({side:THREE.DoubleSide,transparent:true,uniforms:{...common(),uB:BT.uB,uS:BT.uS},
 vertexShader:`attribute vec3 aB;attribute float aE;attribute vec4 aF,aG;uniform vec4 uS[${BTN}];uniform float uB;varying vec3 vP;varying float vE,vF;${BEND}${BTCLEAR}
 vec3 path(float t){vec4 s=uS[int(aF.x+.5)];float a=t*aF.w*.55+aF.y,L=s.w,R=2.5+L*.3*aF.z;
  vec3 p=s.xyz+vec3(cos(a)*R,sin(a*2.+aF.y*3.)*R*.55+sin(a*.7)*2.,sin(a)*(L*.55+4.)*aF.z)+vec3(sin(a*5.+aF.y),cos(a*4.3),0.)*1.3;return btClear(p,11.5);}
 void main(){float L=uS[int(aF.x+.5)].w,t=uB-aG.z*.07;vec3 p=path(t),q=path(t+.12),r=path(t+.3);vec3 z=-normalize(q-p+vec3(0.,0.,1e-4)),tn=(r-q)-(q-p)*1.5;
  vec3 x=normalize(cross(normalize(vec3(0.,1.,0.)+tn*1.6),z)),y=cross(z,x); // they bank into the turn
  float s=1.15*smoothstep(4.,12.,L);vec3 o=mix(position,aB,aG.w);p+=(x*aG.x+y*aG.y)*.75;p+=(x*o.x+y*o.y+z*o.z)*s;vE=aE;vF=aG.w;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float uBeat;varying vec3 vP;varying float vE,vF;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(!gl_FrontFacing)n=-n;vec3 v=normalize(-vP);float D=-vP.z;
  vec3 hot=mix(vec3(.70,.24,.12),vec3(.42,.58,.76),vF),c=mix(vec3(.17,.135,.125),vec3(.05,.058,.085),vF)*(.45+1.3*max(dot(n,normalize(vec3(-.4,.75,.5))),0.))+vec3(.16,.19,.26)*pow(1.-abs(dot(n,v)),2.);
  float a=1.;if(vE>0.){float k=1.-(vE-.35)/.65;c=hot*(.75+.4*uBeat);a=k*k*.8;}
  c=mix(c,vec3(.05,.045,.08),smoothstep(45.,170.,D)*.5);gl_FragColor=vec4(c,a*(1.-smoothstep(150.,190.,D)));}`}))}

/* Debris: torn plates. They fly in the shader from where they were born, in the road's own frame, and cool as they go. aP = [x, y, z less the scroll, birth], aV = [speed, size]. */
function BTscrap(){
 const ico=new THREE.IcosahedronGeometry(1,0),p=ico.attributes.position;for(let i=0;i<p.count;i++){const h=sin(p.getX(i)*12.9+p.getY(i)*78.2+p.getZ(i)*37.7)*43758.5,s=.55+.75*(h-floor(h));p.setXYZ(i,p.getX(i)*s*1.3,p.getY(i)*s*.32,p.getZ(i)*s*.8)}
 const g=instanced(ico,BTD,()=>[0,0,-999,-99],4);BT.dp=g.attributes.aI;BT.dv=new THREE.InstancedBufferAttribute(new Float32Array(BTD*4),4);g.setAttribute('aV',BT.dv);
 return add3(g,mat({uniforms:{...common(),uB:BT.uB,uZ:BT.uZ,uW:BT.uW},vertexShader:`attribute vec4 aI,aV;uniform float uB,uZ,uW;varying vec3 vP,vO;varying float vH,vF;${BEND}${BTCLEAR}
 mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 void main(){float t=max(0.,uB-aI.w),old=step(${BTH}.,-float(gl_InstanceID)+${BTH-1}.+${BTH}.),sd=fract(aI.x*7.31+aI.y*3.17);float e=(1.-exp(-t*.5))*2.;
  vec3 c=vec3(aI.xy+aV.xy*e,aI.z+uZ+aV.z*e);float d=max(0.,-c.z);c.xy+=bendF(d).xy+vec2(0.,3.5);c=btClear(c,15.5);
  vec3 p=position*vec3(1.,.6+sd,.7+sd);p.xy*=r2(t*(.5+sd)+sd*9.);p.yz*=r2(t*(1.1-sd)+sd*20.);
  float s=aV.w*uW*mix(1.-smoothstep(5.,8.,t),1.,old)*smoothstep(-175.,-145.,c.z)*smoothstep(0.,.2,t);vO=position;vF=sd;vH=mix(exp(-t*.42),.12+.1*sd,old);vec4 m=modelViewMatrix*vec4(c+p*s,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float uBeat,uB;varying vec3 vP,vO;varying float vH,vF;${BTNOISE}void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),v=normalize(-vP);
  float nz=bn(vO*5.+vF*30.),pl=step(.12,fract(vO.x*3.))*step(.14,fract(vO.z*4.));vec3 c=mix(vec3(.05,.055,.075),vec3(.13,.11,.105),step(.5,vF))*(.35+1.2*max(dot(n,normalize(vec3(-.4,.75,.5))),0.))*(.5+.5*pl)+vec3(.14,.17,.24)*pow(1.-abs(dot(n,v)),3.);
  float ck=1.-abs(2.*nz-1.);ck*=ck;ck*=ck;c+=mix(vec3(.30,.04,.015),vec3(.85,.38,.14),ck*vH)*(ck*.8+vH*vH*.5)*smoothstep(.05,.5,vH)*(.8+.3*uBeat);c=mix(c,vec3(.045,.042,.075),smoothstep(45.,170.,-vP.z)*.55);gl_FragColor=vec4(c,1.);}`}))}

/* Beams and bolts: quads that turn to face us. aI = [from, brightness], aV = [to, fleet]. */
const BTGLOW={transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide};
function BTbeams(){
 const q=new THREE.PlaneGeometry(1,1),g=instanced(q,BTB,()=>[0,0,0,0],4);BT.ba=g.attributes.aI;BT.bb=new THREE.InstancedBufferAttribute(new Float32Array(BTB*4),4);g.setAttribute('aV',BT.bb);
 return add3(g,mat({...BTGLOW,blending:THREE.AdditiveBlending,uniforms:{...common(),uB:BT.uB},vertexShader:`attribute vec4 aI,aV;varying vec2 q;varying float vI,vF,vL;void main(){vec3 a=(modelViewMatrix*vec4(aI.xyz,1.)).xyz,b=(modelViewMatrix*vec4(aV.xyz,1.)).xyz,d=b-a;vec3 m=mix(a,b,position.x+.5);
  float w=max(.85,-m.z*.0165)*(.5+.5*min(1.,aI.w));vec3 s=normalize(cross(d,m)+vec3(1e-5));q=vec2(position.x+.5,position.y*2.);vI=aI.w;vF=aV.w;vL=length(d);gl_Position=projectionMatrix*vec4(m+s*position.y*2.*w,1.);if(aI.w<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`uniform float uB;varying vec2 q;varying float vI,vF,vL;void main(){float y=abs(q.y),bolt=step(1.5,vF),f=vF-bolt*2.;vec3 k=mix(vec3(.85,.05,.04),clamp(abs(fract(q.x*(bolt>.5?.6:1.4)-uB*1.3+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.)*1.15+.05,f);
  float n=.8+.2*sin(q.x*vL*1.3-uB*26.),h=exp(-y*y*9.)*(1.-y),co=smoothstep(.24,.05,y);float e=mix(smoothstep(0.,.02,q.x)*smoothstep(1.,.98,q.x),smoothstep(0.,.85,q.x)*smoothstep(1.,.9,q.x),bolt);
  vec3 c=(k*h*mix(.65,.95,f)*n+mix(k,vec3(1.),mix(.25,.6,f))*co*.85)*e*vI;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}))}

/* Glows: fireballs, impacts, burning plumes, engine halos. aI = [place, size], aV = [kind, age 0..1, seed, strength]. Kinds: 0 fireball, 1 red glow, 2 cold glow, 3 plume. */
function BTglows(){
 const g=instanced(new THREE.PlaneGeometry(2,2),BTG,()=>[0,0,0,0],4);BT.ga=g.attributes.aI;BT.gb=new THREE.InstancedBufferAttribute(new Float32Array(BTG*4),4);g.setAttribute('aV',BT.gb);
 return add3(g,mat({...BTGLOW,uniforms:{...common()},vertexShader:`attribute vec4 aI,aV;varying vec2 q;varying vec4 vV;varying float vD;void main(){q=position.xy;vV=aV;vec4 m=modelViewMatrix*vec4(aI.xyz,1.);vD=-m.z;m.xy+=position.xy*aI.w;m.z+=aI.w*.4;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying vec2 q;varying vec4 vV;varying float vD;${BTNOISE}
 void main(){float r=length(q),t=vV.y,k=vV.x,s=vV.w;if(r>1.)discard;vec3 c;float a;
  if(k>.5&&k<2.5){ // a glow with a hard heart and thin rays
   vec3 g=k<1.5?vec3(.78,.22,.12):vec3(.40,.56,.76);float an=atan(q.y,q.x),ry=pow(abs(sin(an*3.+vV.z*9.)*sin(an*2.-vV.z*5.)),6.);
   float h=pow(1.-r,3.)*.7+smoothstep(.16,.0,r)*.55+ry*pow(1.-r,2.)*.45*step(.001,t);c=g*h*s;a=max(c.r,max(c.g,c.b));}
  else{ // fire rolling outwards, cooling to smoke from the rim in
   float n=bn(vec3(q*2.6*(1.2-.5*t)+vV.z*40.,t*2.6+vV.z*9.))*.62+bn(vec3(q*6.5*(1.2-.5*t)-vV.z*17.,t*4.))*.38;
   float d=smoothstep(1.,.35,r+(n-.45)*1.7),heat=clamp((1.25-t*1.55)*(1.25-r*.8)+(n-.5)*1.5,0.,1.);if(k>2.5)heat*=.8;
   c=mix(vec3(.035,.028,.034),mix(vec3(.50,.09,.03),vec3(.98,.60,.28),smoothstep(.45,1.,heat)),smoothstep(.12,.5,heat));
   a=d*(1.-smoothstep(.45,1.,t))*s*(k>2.5?.6:.95);c*=a;
   if(k<.5){float w=t*1.15,rg=smoothstep(.07,.0,abs(r-w+(n-.5)*.3))*(1.-smoothstep(.15,.6,t))*.2*s;c+=vec3(.55,.42,.36)*rg;a=max(a,rg);}}
  float f=1.-smoothstep(140.,190.,vD);gl_FragColor=vec4(c,a)*f;}`}))}

/* Shields: a skin round each ship that shows only where it was just struck. aS = [direction of the hit, age], aC the fleet. */
function BTshield(){
 const g=new THREE.SphereGeometry(1,18,10);BT.sh=new THREE.InstancedBufferAttribute(new Float32Array(BTN*4),4);g.setAttribute('aS',BT.sh);
 const o=new THREE.InstancedMesh(g,mat({...BTGLOW,blending:THREE.AdditiveBlending,uniforms:{...common()},vertexShader:`attribute vec4 aS;varying vec3 vO,vP,vN;varying vec4 vS;varying float vF;void main(){vO=position;vS=aS;vF=mod(float(gl_InstanceID),2.);mat4 M=modelViewMatrix*instanceMatrix;vec4 p=M*vec4(position,1.);vP=p.xyz;vN=mat3(M)*position;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vO,vP,vN;varying vec4 vS;varying float vF;void main(){float t=vS.w;if(t>=1.)discard;float d=acos(clamp(dot(normalize(vO),vS.xyz),-1.,1.));
  vec3 h=abs(fract(vO*vec3(9.,9.,16.)+.5*floor(vO.yzx*9.))-.5);float hex=smoothstep(.38,.5,max(h.x,max(h.y,h.z)));
  float w=smoothstep(.22,.0,abs(d-t*1.9))+.6*smoothstep(.14,.0,abs(d-t*1.9+.34))+exp(-d*d*5.)*(1.-t);float a=w*(1.-t)*(1.-t)*(.28+.75*hex);
  vec3 c=mix(vec3(.62,.20,.14),vec3(.36,.52,.72),vF)*a*.8;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),BTN);o.frustumCulled=false;S3.add(o);return o}

function makeBattle(){
 const I4=()=>new THREE.Vector4();
 BT={uB:{value:0},uZ:{value:0},uW:{value:0},uCr:{value:0},uS:{value:Array.from({length:BTN},I4)},n:-1,pop:1,boom:3,sp:0,dk:0,run:1,
  m:new THREE.Matrix4(),m2:new THREE.Matrix4(),e:new THREE.Euler(),q:new THREE.Quaternion(),v:V3(0,0,0),s:V3(1,1,1),a:V3(0,0,0),b:V3(0,0,0)};
 // [length, side, height on the screen, first z, yaw, list, damage]. Even ones are bone, odd ones glass. Number 4 breaks in half.
 BT.S=[[40,-1,.02,-88,.95,.25,.2],[45,1,.07,-116,-1.05,-.2,.15],[24,1,-.10,-62,-.8,-.5,.8],[21,-1,-.16,-44,.9,.3,.4],[34,-1,.10,-142,-1.1,.45,.8],[27,1,.05,-28,1.,-.7,.85]].map((r,i)=>
  ({i,f:i%2,L:r[0],L0:r[0],sd:r[1],h:r[2],z:r[3],yaw:r[4],roll:r[5],burn:r[6],R:r[0]*.17,k:0,in:1,age:0,crack:0,ph:i*1.7,p:V3(0,0,0),q:new THREE.Quaternion(),hd:V3(0,0,1),ht:1}));
 const hull=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.aS=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('aS',o.aS);o.frustumCulled=false;o.renderOrder=-2.5;S3.add(o);return o};
 BT.bone=hull(BTbone(),BTmat(false),4);BT.glass=hull(BTglass(),BTmat(true),3);
 BT.fi=BTfight();BT.fi.renderOrder=-2.4;BT.sc=BTscrap();BT.be=BTbeams();BT.gl=BTglows();BT.sd=BTshield();BT.all=[BT.bone,BT.glass,BT.fi,BT.sc,BT.be,BT.gl,BT.sd];
 BT.B=Array.from({length:BTB},(_,i)=>({t:9,life:1,bolt:i>7,i:0,j:-1,a:V3(0,0,0),b:V3(0,0,0),hit:false}));
 BT.G=Array.from({length:BTG-30},()=>({t:9,life:1,k:0,i:0,o:V3(0,0,0),s:1,g:1,sd:0}));
 for(let i=0;i<BTH;i++)BTold(i,rnd(-160,20));
 for(const o of BT.all)o.visible=false}

/* Old wreckage and fresh debris. Both are written once and then fly by themselves. */
function BTput(i,x,y,z,vx,vy,vz,s){const k=i*4,p=BT.dp.array,v=BT.dv.array;p[k]=x;p[k+1]=y;p[k+2]=z-BT.uZ.value;p[k+3]=BT.uB.value;v[k]=vx;v[k+1]=vy;v[k+2]=vz;v[k+3]=s;BT.dp.needsUpdate=BT.dv.needsUpdate=true}
function BTold(i,z){const a=rnd(.1,PI-.1),r=rnd(17,42);BTput(i,cos(a)*r,sin(a)*r*.75,z,cos(a)*rnd(0,3),rnd(-1,1),rnd(-2,3),.35+random()**3*2)}
function BTshed(p,n,s,sp){const cx=BTx(-p.z),cy=BTy(-p.z);for(let i=0;i<n;i++){BT.dk=(BT.dk+1)%(BTD-BTH);const x=p.x-cx,y=p.y-cy,l=hypot(x,y)||1,o=rnd(0,.7);BTput(BTH+BT.dk,x,y,p.z,rnd(-1,1)*sp+x/l*sp*o,rnd(-1,1)*sp+y/l*sp*o,rnd(-1,1)*sp,rnd(.25,1)*s)}}
/* A glow tied to ship i, o away from its middle. */
function BTglow(k,i,p,s,life,g=1){const q=BT.G[BT.sp=(BT.sp+1)%BT.G.length];q.k=k;q.i=i;q.o.copy(p).sub(BT.S[i].p);q.s=s;q.life=life;q.t=0;q.g=g;q.sd=random()}
/* A place on ship s: l in ship units, turned and scaled into the world. */
const BTon=(s,l,out)=>out.copy(l).multiplyScalar(s.L).applyQuaternion(s.q).add(s.p);
/* Is the line from a to b clear of the road all the way? Near the player it may not even pass over it. */
function BTfree(a,b){const side=a.x-BTx(-a.z)>0;for(let i=0;i<=8;i++){const t=i/8,z=lerp(a.z,b.z,t),x=lerp(a.x,b.x,t)-BTx(-z),y=lerp(a.y,b.y,t)-BTy(-z);if(hypot(x,y)<BTR||z>-64&&((x>0)!=side||abs(x)<4))return false}return b.z<2}
/* One ship opens fire: a beam or a volley, at an enemy if the line is clear, else out into the dark. */
function BTfire(s,bolts){
 const n=floor(random()*BTN);let foe=null,best=0;
 for(let k=0;k<BTN;k++){const e=BT.S[(n+k)%BTN];if(e.f==s.f||e.k<.95)continue;BTon(s,BT.v.set(rnd(-.04,.04),.05,rnd(-.3,.2)),BT.a);const l=BT.a.distanceTo(e.p)*rnd(.5,1);if(l>best&&BTfree(BT.a,e.p)){best=l;foe=e}} // long shots look best
 let m=bolts?4:1;for(const q of BT.B){if(!m)break;if(q.bolt!=!!bolts||q.t<q.life)continue;
  q.i=s.i;q.a.set(rnd(-.05,.05),rnd(.02,.07),rnd(-.35,.2));q.hit=false;q.j=foe?foe.i:-1;
  if(foe)q.b.set(rnd(-.06,.06),rnd(-.05,.06),rnd(-.3,.3));else{const x=s.p.x-BTx(-s.p.z),y=s.p.y-BTy(-s.p.z),l=hypot(x,y);q.b.set(x/l*20+rnd(-6,6),y/l*9+rnd(-4,8),-rnd(35,80));BT.b.copy(s.p).add(q.b);if(!BTfree(s.p,BT.b))q.b.set(x/l*45,y/l*32,-rnd(5,40))}
  q.life=bolts?1.1:.8;q.t=bolts?-(m-1)*.11:0;m--}}
/* A hit: shield ripple, sparks, and on a ship already burning a real explosion now and then. */
function BThit(e,p,big,f){e.hd.copy(p).sub(e.p).applyQuaternion(BT.q.copy(e.q).invert());e.hd.x/=.2;e.hd.y/=.2;e.hd.z/=.56;e.hd.normalize();if(big||e.ht>.6)e.ht=0;BTglow(f?2:1,e.i,p,big?4.2:1.7,big?.6:.3,big?1:.8);if(big&&e.burn>.5&&random()<.5)BTboom(e,p,rnd(3,4.5))}
function BTboom(e,p,s){ // never let a fireball lean over the road
 const x=p.x-BTx(-p.z),y=p.y-BTy(-p.z),l=hypot(x,y)||1,k=max(0,BTR+s-l)/l;p.x+=x*k;p.y+=y*k;BTglow(0,e.i,p,s,rnd(1.5,2.1));BTshed(p,5+floor(s*.7),.2+s*.11,s*1.1)}

function drawBattle(dt,v,I,w){
 if(!BT)return;const on=w>.001;for(const o of BT.all)o.visible=on;if(!on)return;
 const live=v>0,d=live?dt:0,{m,m2,q,a,b,s:sc}=BT,t=BT.uB.value+=d*(.55+.45*I);BT.uZ.value+=d*v*.4;BT.uW.value=w;
 // capital ships: drift past, keep clear of the road along their whole length, warp back in far ahead
 let nb=0,ng=0;const tall=clamp(H/W-.6); // a tall screen sees little to the sides, so there the ships are smaller and leave sooner
 for(const s of BT.S){
  s.L=s.L0*1.4*(1-.25*tall);s.R=s.L*(s.i==4?.17+.19*BTease(s.crack/16):.2);s.z+=d*(v*.2+(s.f?.9:-.5));s.age+=d;if(s.z>lerp(58,8,tall)){s.z=rnd(-158,-140);s.in=0;s.age=0;s.crack=0}
  s.in=min(1,s.in+d*.8);const was=s.k;s.k=BTease(clamp(w*1.9-s.i*.15))*BTease(s.in);if(was<.6&&s.k>=.6)BTglow(2,s.i,s.p,s.L*.42,.9,.7);
  const sw=sin(t*.13+s.ph)*.06,yaw=(s.yaw+sw)*s.k,pit=sin(t*.1+s.ph*2)*.05+(s.burn>.7?-.1:0),ex=sin(yaw)*s.L*.5,ey=-sin(pit)*s.L*.5,ez=cos(yaw)*s.L*.5,x0=BTx(-s.z),y0=BTy(-s.z),D=max(20,VW.d-s.z),r0=BTR+s.R;
  // which way out from the road: the angle that puts the ship at its height on the screen
  const el=Math.asin(clamp((VW.hc+(s.h-.03*tall)*D-y0)/(r0+5),-.75,.95)),dx=s.sd*cos(el),dy=sin(el);let far=0;
  for(let j=-4;j<=4;j++){const k=j*.29,z=s.z+ez*k;far=max(far,dx*(BTx(-z)-x0-ex*k)+dy*(BTy(-z)-y0-ey*k))}
  const off=r0+far;s.p.set(x0+dx*off,y0+dy*off+sin(t*.4+s.ph)*.4,s.z);
  BT.e.set(pit,yaw+(s.f?PI:0),s.roll+sin(t*.17+s.ph)*.08,'YXZ');if(s.f)BT.e.x=-pit;s.q.setFromEuler(BT.e);BT.uS.value[s.i].set(s.p.x,s.p.y,s.p.z,s.L*s.k);
  // out of the warp: a long thin streak that snaps into a ship
  const h=1-s.k,xy=s.L*(1-.75*h)*(s.k>.004?1:0);a.copy(s.p);a.z-=s.L*1.3*h;sc.set(xy,xy,s.L*(1+2.6*h));m.compose(a,s.q,sc);
  const o=s.f?BT.glass:BT.bone,A=o.aS.array,put=(n,M,half)=>{o.setMatrixAt(n,M);A[n*4]=s.k;A[n*4+1]=s.burn;A[n*4+2]=half;A[n*4+3]=s.i*.37};
  if(s.i==4){ // the broken one: two copies, each showing one half
   if(s.age>5&&s.k>.95)s.crack+=d;const c=s.crack,g=BTease(c/4),o1=max(0,c-2.5);BT.uCr.value=g*(1-.35*BTease((c-14)/14));
   for(const u of[-1,1]){const r=min(.5,o1*.022);b.set(u*r*.05,-abs(r)*.02,u*min(.3,o1*.012));q.setFromEuler(BT.e.set(u*r*.55,u*r*.35,u*r*1.3,'XYZ'));m2.compose(b,q,BT.v.set(1,1,1)).premultiply(m);put(nb++,m2,u)}
   if(live&&c>.5&&c<22&&random()<d*(c<7?1.5:.45)){BTon(s,b.set(rnd(-.08,.08),rnd(-.07,.08),rnd(-.05,.05)),a);BTboom(s,a,rnd(2.5,c<4?6.5:4.5))}}
  else s.f?put(ng++,m,0):put(nb++,m,0);
  // shield
  s.ht=min(1,s.ht+d*1.3);m.compose(s.p,s.q,sc.set(s.L*.2,s.L*.2,s.L*.56));BT.sd.setMatrixAt(s.i,m);BT.sh.array.set([s.hd.x,s.hd.y,s.hd.z,s.k>.9?s.ht:1],s.i*4)}
 BT.bone.instanceMatrix.needsUpdate=BT.bone.aS.needsUpdate=BT.glass.instanceMatrix.needsUpdate=BT.glass.aS.needsUpdate=BT.sd.instanceMatrix.needsUpdate=BT.sh.needsUpdate=true;
 // gunnery: a beam on every beat, a volley on every other, stray bolts between
 const n=floor(M.pos);if(live&&w>.5){
  if(n!=BT.n){const e=BT.S[floor(random()*BTN)],g=BT.S[floor(random()*BTN)];if(e.k>.95&&e.z<-24)BTfire(e,false);{const a=BT.S[1+2*floor(random()*3)];if(a.k>.95&&a.z<-18)BTfire(a,n%2<1)}if(g.k>.95&&g.z<-24)BTfire(g,n%2>0)}
  straySteer(d);if(random()<d*3){const e=BT.S[floor(random()*BTN)];if(e.k>.95&&e.z<-14)BTfire(e,true)}
  if((BT.pop-=d)<0){BT.pop=rnd(.35,1);const e=BT.S[floor(random()*BTN)];if(e.k>.9){const r=random()*TAU;b.set(cos(r)*(e.L*.3+3),sin(r)*(e.L*.2+2),rnd(-.6,.6)*e.L).add(e.p);BTboom(e,b,rnd(1,2))}}
  if((BT.boom-=d)<0){BT.boom=rnd(2.2,4.5);const e=BT.S[pick([2,4,5,0])];if(e.k>.9&&e.z<-20){BTon(e,b.set(rnd(-.1,.1),rnd(0,.1),rnd(-.35,.35)),a);BTboom(e,a,rnd(4.5,7.5))}}}
 BT.n=n;
 const P=BT.ba.array,Q=BT.bb.array;
 BT.B.forEach((r,i)=>{const o=i*4;if(r.t>=r.life){P[o+3]=0;return}r.t+=d;const s=BT.S[r.i],e=r.j<0?null:BT.S[r.j],k=clamp(r.t/r.life);BTon(s,r.a,a);if(e)BTon(e,r.b,b);else b.copy(r.b).add(s.p);let g;
  if(r.bolt){const L=max(1,a.distanceTo(b)),h=k,t0=max(0,h-7/L);BT.v.copy(a).lerp(b,h);a.lerp(b,t0);b.copy(BT.v);g=r.t<0?0:e?.95:.95*(1-k*k);if(e&&k>=1&&!r.hit){r.hit=true;BThit(e,b,false,s.f)}}
  else{g=BTease(k*7)*(1-BTease((k-.45)/.55));if(e&&k>.12&&!r.hit){r.hit=true;BThit(e,b,true,s.f)}}
  if(e&&(e.k<.9||s.k<.9))g=0;if(g>0&&!BTfree(a,b)){g=0;if(!r.bolt)r.t=r.life} // the road has swung into the line
  P[o]=a.x;P[o+1]=a.y;P[o+2]=a.z;P[o+3]=g*min(1,w*1.5);Q[o]=b.x;Q[o+1]=b.y;Q[o+2]=b.z;Q[o+3]=s.f+(r.bolt?2:0)});
 BT.ba.needsUpdate=BT.bb.needsUpdate=true;
 // glows: engines first, then plumes from the burning ships, then whatever just blew up
 const X=BT.ga.array,Y=BT.gb.array,set=(i,p,s,k,t,sd,g)=>{const o=i*4;X[o]=p.x;X[o+1]=p.y;X[o+2]=p.z;X[o+3]=s;Y[o]=k;Y[o+1]=t;Y[o+2]=sd;Y[o+3]=g};
 for(const s of BT.S){BTon(s,b.set(0,0,s.f?.02:.42),a);set(s.i,a,s.L*(s.f?.15:.12)*(1+M.pulse*.12*I),s.f?2:1,0,0,s.k*(s.f?.45:.7))}
 for(let i=0;i<24;i++){const s=BT.S[[2,4,5][floor(i/8)]],j=i%8,u=t*.16+j/8,k=u-floor(u),h=sin((floor(u)*3+j)*12.9+i)*.5;BTon(s,b.set(h*.1,.05,h*.55),a);a.y+=k*s.L*.16;a.z-=k*s.L*.12;a.x+=sin(k*5+i)*s.L*.015;set(6+i,a,s.L*(.025+.085*k),3,k,(i*.137)%1,s.k*BTease(k*8))}
 BT.G.forEach((r,i)=>{if(r.t>=r.life){X[(30+i)*4+3]=0;Y[(30+i)*4+3]=0;return}r.t+=d;const k=clamp(r.t/r.life),f=r.k==0;a.copy(r.o).add(BT.S[r.i].p);set(30+i,a,r.s*(f?.35+.65*(1-(1-k)**3):.7+.3*k),r.k,max(.002,k),r.sd,r.g*w*(f?min(1,k*9):min(1,k*12)*(1-k)**1.5))});
 BT.ga.needsUpdate=BT.gb.needsUpdate=true;
 for(let i=0;i<BTH;i++)if(BT.dp.array[i*4+2]+BT.uZ.value>26)BTold(i,-172)}

/* Stray shots: now and then a beam from a friendly ship misses its enemy, crosses the road and burns whatever flies there. */
const STRAY={l:[],t:3,v:null};
function straySteer(d){if(G.mode!='play')return;if((STRAY.t-=d)>0)return;STRAY.t=.4;
 const F=BT.S.filter(s=>s.f&&s.k>.95&&s.z<6),E=G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.f?.hard&&e.z>.16&&e.z<.8);if(!F.length||!E.length)return;
 const s=pick(F),e=E.sort((a,b)=>(b.f?.tough?1:0)-(a.f?.tough?1:0)+abs(a.u-G.u)-abs(b.u-G.u))[0],v=BTon(s,V3(rnd(-.04,.04),.05,rnd(-.3,.1)),V3(0,0,0));if(v.z>-3)v.z=-3;
 STRAY.t=rnd(2.2,4.5);STRAY.l.push({p:v,s,u:e.u,z:e.z,t:0});const[x,y,q]=place(e.u,e.z);boom(e.u,e.z,e);if(!e.dead)hitFoe(e,14,true,x,y,q);flare(e.u,e.z,T*200,7,.5);if(G.texts.length<3)pop(x,y-34*unit,'STRAY SHOT',190,.9)}
function drawStray(dt){if(!STRAY.l.length)return;c.lineCap='round';const v=STRAY.v??=V3(0,0,0);
 for(const s of STRAY.l){s.t+=dt/.42;v.copy(s.p).project(cam);const a=[(v.x+1)/2*W,(1-v.y)/2*H],b=place(s.u,s.z),f=clamp(1-s.t),n=10;
  for(const[w,al]of[[34,.22],[15,.6]])for(let i=0;i<n;i++){const k=i/n,l=(i+1.06)/n;P();c.moveTo(lerp(a[0],b[0],k),lerp(a[1],b[1],k));c.lineTo(lerp(a[0],b[0],l),lerp(a[1],b[1],l));c.globalAlpha=al*f;c.lineWidth=w*unit*(.5+.5*f);c.strokeStyle=hs(k*300-T*900+7200,100,60);c.stroke()}
  P();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.globalAlpha=f;c.lineWidth=5*unit*f+1;c.strokeStyle='#fff';c.stroke()}
 c.globalAlpha=1;STRAY.l=STRAY.l.filter(s=>s.t<1)}
