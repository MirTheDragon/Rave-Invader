/* ---------- TITAN: THE HOLLOW GOD ----------
   The biggest thing in the game. It rises behind the end of the road: a horned head without eyes, split from crown to chin, a cage of
   ribs with a dying star in it, six arms, and a halo of broken stone that turns one notch on every beat. Where it is wounded you see the sky.
   The whole body is one mesh. Arms, hands and head hang on 20 bones (uB) that are posed here with a small two-bone reach, fingers curl in
   the vertex shader. Stones and halo are one instanced mesh, star, light and rays are cards. */
const HG=(()=>{
const L1=21,L2=23,TOP=49; // arm lengths, and the height of halo and horns over the star
/* ---------- shaders ----------
   aM: material (0 dead flesh, 1 bone, 2 the light inside the head, 3 rags), tone, strength, length along the part.
   aB: bone, chance, kind of motion (1 rib, 2 rag, 3 finger, 4 half of the face), side or weight. aP: middle of the part. */
const VS=`attribute vec4 aM,aB;attribute vec3 aP;uniform mat4 uB[20];uniform float uK[6];uniform float uT,uBeat,uO,uG,uX;
varying vec4 vM;varying vec3 vN,vP,vO,vS;varying float vD,vR;
void main(){vec3 p=position,n=normal,c=aP;float ty=aB.z;vO=p;vM=aM;vR=aB.y;
 if(ty>.5&&ty<1.5){float a=aB.w*(uO*.62+uBeat*.025),C=cos(a),S=sin(a);p.z+=6.5;p.xz=vec2(p.x*C+p.z*S,p.z*C-p.x*S);p.z-=6.5;n.xz=vec2(n.x*C+n.z*S,n.z*C-n.x*S);}
 else if(ty>1.5&&ty<2.5){float w=aB.w*aB.w;p+=vec3(sin(uT*.7+aB.y*9.-aB.w*4.)*3.,0.,cos(uT*.5+aB.y*7.-aB.w*3.)*2.)*w;}
 else if(ty>2.5&&ty<3.5&&p.y>aB.w){float s=p.y-aB.w,k=uK[int((aB.x-1.5)/3.)]*(.85+.3*aB.y),t=max(k*s/9.,.001),R=s/t,C=cos(t),S=sin(t);p=vec3(p.x*(1.-.03*s*k),aB.w+(R-p.z)*S,R*(1.-C)+p.z*C);n=vec3(n.x,n.y*C-n.z*S,n.y*S+n.z*C);}
 else if(ty>3.5){float w=smoothstep(-9.,-2.,p.y)*smoothstep(10.5,3.,p.y);p.x+=aB.w*uG*(.35+1.9*w)*smoothstep(-5.,5.,p.z);}
 mat4 m=uB[int(aB.x+.5)];p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;c=(m*vec4(c,1.)).xyz;
 vD=clamp(uX*1.9-aB.y*.8,0.,1.);if(uX>0.){float a=vD*vD*(3.+aB.y*4.),C=cos(a),S=sin(a);vec3 q=p-c;q.xy=mat2(C,S,-S,C)*q.xy;q.yz=mat2(C,-S,S,C)*q.yz;n.xy=mat2(C,S,-S,C)*n.xy;p=c+q+(normalize(c+vec3(.01))*14.+vec3(0.,6.,8.))*vD-vec3(0.,46.*vD*vD,0.);}
 vS=normalMatrix*(-p);vS*=length(p)/max(length(vS),.001);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const FS=`varying vec4 vM;varying vec3 vN,vP,vO,vS;varying float vD,vR;uniform float uO,uG,uX,uW,uSl,uDp,uF,uCl;uniform vec3 uSt;${GLSL_LIT}
vec3 rimL(vec3 C,vec3 L,vec3 N,vec3 V,float r){L=normalize(L);float s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*(r*pow(max(dot(N,L)*.75+.25,0.),2.)*2.8)+(C*.7+.2)*s*.16;}
vec3 sky(){vec2 c=gl_FragCoord.xy/(uDp*3.),i=floor(c),f=c-i-.5;float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);return vec3(.8,.88,1.)*step(.9,h)*smoothstep(.5,.1,length(f))*(.5+.5*sin(uT*3.+h*900.))+hue2(uHue+.5+vO.y*.02)*.05;}
void main(){float L=vM.w;vec3 q=vO*uF,V=normalize(-vP),N=normalize(vN),F=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,F)<0.)N=-N;
 vec3 g=vec3(cos(q.x*1.7)*sin(q.y*2.1+q.z),cos(q.y*1.3)*sin(q.z*1.9+q.x*1.5),cos(q.z*1.6)*sin(q.x*2.3+q.y));
 float nz=g.x*g.y+g.z*.5+.35*sin(q.x*3.9+g.y*3.)*sin(q.y*4.3+g.x*2.)*sin(q.z*3.7);
 if(vD>0.&&nz*.5+.5<vD*1.15-.1)discard;
 if(vM.x>2.5){float r=nz*.6+.5+.3*sin(vM.z*40.+vR*50.);if(r<L*1.05-.12)discard;}
 float gr=sin(L*vM.z+nz*2.2);N=normalize(N+g*.17+F*gr*.14);
 float nv=max(dot(N,V),0.),rim=pow(1.-nv,2.4),ds=length(vS)/1.;vec3 S=normalize(vS);
 vec3 A=rimL(hue2(uHue),vec3(-1.1,.35,-.55),N,V,rim)*1.15+rimL(hue2(uHue+.33),vec3(1.1,.25,-.55),N,V,rim)+rimL(hue2(uHue+.67),vec3(.1,1.2,-.4),N,V,rim);
 A*=.75+.5*uBeat;A*=mix(1.,.55*exp(-max(0.,ds-2.5)*.30),uCl);if(uCl>.5&&nz*.12+.5<smoothstep(9.,20.,ds))discard;float key=pow(max(dot(N,normalize(vec3(-.25,.8,.55))),0.),2.);vec3 c;
 float lit=max(dot(N,S)*.8+.2,0.)*uSl/(1.+ds*ds*.011);
 if(vM.x<.5){c=vec3(.012,.013,.019)+vec3(.085,.085,.11)*key*(.7+.3*gr)*(.6+.5*nz);c+=A*(.75+.25*gr);c+=uSt*lit*(.16+.10*gr);
  // wounds: the flesh is thin there, and the sky shows through
  vec3 o=vO*uF*.42+vR*9.;float w=sin(o.x*1.7+sin(o.y*1.3)*1.5)*sin(o.y*1.9+o.z)+.35*sin(o.z*2.3+o.x*2.9)+nz*.42+.18*sin(vO.y*5.+vO.x*3.)-1.10+uW*.70+(vR-.5)*.3,e=fwidth(w)+.02,h=smoothstep(0.,e,w);c=mix(c,sky(),h);c+=mix(uSt,vec3(1.),.15)*smoothstep(.16,0.,abs(w))*(.45+uW*.35+uBeat*.35)*step(.05,uW);}
 else if(vM.x<1.5){vec3 b=mix(vec3(.035,.032,.040),vec3(.26,.245,.25),vM.y);c=b*(.10+key*.75)*(.8+.2*gr)+A*.85+uSt*lit*(.30+.08*gr);}
 else if(vM.x<2.5){float f=.5+.5*sin(q.y*2.1+uT*2.+sin(q.x*3.+uT)*2.);c=uSt*(.10+(.35+uG*.8)*L*(.55+.45*f)+uBeat*.12)+vec3(1.,.9,.8)*pow(L,5.)*uG*.75;}
 else c=(vec3(.008,.009,.014)+A*.5*(1.-L)+vec3(.05)*key*(1.-L))+uSt*lit*.12;
 c+=uSt*smoothstep(.16,0.,nz*.5+.5-vD*1.15+.1)*step(.001,vD)*1.4;
 c+=shotL(vP,N)*(.05+rim*.35);c+=uHurt*(.02+rim*.35)*vec3(1.,.8,.75);gl_FragColor=vec4(c,1.);}`;

/* ---------- geometry ---------- */
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)};
const bag=()=>({p:[],n:[],M:[],A:[],P:[],i:[]});let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a);
// o: m material, c tone, e strength (how many grooves along it), L, b bone, t kind of motion, w side or weight (or a function of u), r chance
function grid(k,f,nu,nv,o={},open){const b=k.p.length/3,r=o.r??R(),st=open?nv+1:nv,C=[0,0,0];
 for(let i=0;i<=nu;i++)for(let j=0;j<st;j++){const u=i/nu,v=j/nv,p=f(u,v);k.p.push(...p);for(let m=0;m<3;m++)C[m]+=p[m]/((nu+1)*st);k.n.push(0,0,0);k.M.push(o.m||0,o.c??.5,o.e??30,o.L?o.L(u,v):u);k.A.push(o.b||0,r,o.t||0,typeof o.w=='function'?o.w(u):o.w||0)}
 for(let i=0;i<(nu+1)*st;i++)k.P.push(...(o.P||C));const at=i=>k.p.slice(i*3,i*3+3),tri=(a,c,d)=>{const A=at(a),x=crs(add(at(c),A,-1),add(at(d),A,-1));if(hypot(...x)<1e-9)return;for(const q of[a,c,d])for(let m=0;m<3;m++)k.n[q*3+m]+=x[m];k.i.push(a,c,d)};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const j1=(j+1)%st,a=b+i*st+j,c=a+st,d=b+(i+1)*st+j1,e=b+i*st+j1;tri(a,c,d);tri(a,d,e)}
 for(let q=b*3;q<k.n.length;q+=3){const n=nrm(k.n.slice(q,q+3));k.n[q]=n[0];k.n[q+1]=n[1];k.n[q+2]=n[2]}}
function tube(k,pts,r,n,s,o={}){const cv=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'catmullrom',.5),C=[],F=[];let up=o.up||[0,0,1];for(let i=0;i<=n;i++)C.push(cv.getPoint(i/n).toArray());
 for(let i=0;i<=n;i++){const t=nrm(add(C[min(n,i+1)],C[max(0,i-1)],-1));let a=add(up,t,-dot(up,t));if(hypot(...a)<.05)a=add([1,0,0],t,-t[0]);a=nrm(a);F.push([a,crs(t,a)]);up=a}
 grid(k,(u,v)=>{const i=Math.round(u*n),a=v*TAU,q=r(u)+1e-3;return add(add(C[i],F[i][0],cos(a)*q*(o.fl||1)),F[i][1],sin(a)*q)},n,s,o)}
const spike=(k,a,d,r,o={},bend=[0,0,0],n=5)=>tube(k,[a,add(add(a,d,.5),bend),add(a,d)],u=>r*(1-u)**.8,n,5,{m:1,...o});
const ball=(k,c,r,nu,nv,o={})=>grid(k,(u,v)=>{const a=u*PI,b=v*TAU,q=1+.14*sin(b*3+a*5);return[c[0]+sin(a)*cos(b)*r[0]*q,c[1]+cos(a)*r[1],c[2]+sin(a)*sin(b)*r[2]*q]},nu,nv,o);
const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function geom(k){const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['aM',k.M,4],['aB',k.A,4],['aP',k.P,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(k.i);return g}

/* A hand: wrist at 0, fingers along +y, palm to +z. Four long fingers and a thumb on each side, which is one too many. q: detail */
function hand(k,b,q=1){const o={b,r:R()};
 tube(k,[[0,-1.5,0],[0,1,0],[0,3.4,.1],[0,5.6,0]],u=>[1.15,1.35,2.3,2.7,2.3][Math.round(u*4)]*(1),4*q,10*q,{...o,fl:.42,e:12});
 for(let i=0;i<4;i++){const x=(i-1.5)*1.15;tube(k,[[x*.45,-1,-.5],[x*.8,2.5,-1.05],[x*1.05,5.4,-.7]],u=>.26+.1*sin(u*PI),4*q,5,{...o,c:.3,m:1,e:20})}
 const fin=(P,d,l,r)=>{const e=add(P,d,l),n=9*q+1,w=P[1];tube(k,[add(P,d,-.8),P,add(P,d,l*.5),e],u=>r*(1.05-u*.55)*(1+.42*(bump(u,.12,.06)+bump(u,.44,.05)+bump(u,.72,.045)))*(u>.97?.6:1),n+3,6*q,{...o,t:3,w,e:44,c:.4});
  tube(k,[add(P,d,l*.84),add(P,d,l*1.04),add(P,d,l*1.36)],u=>r*.72*(1-u)**.7,4,5,{...o,m:1,c:.9,t:3,w,e:9});
  for(const f of[.44,.72])spike(k,add(add(P,d,l*f),[0,0,-r*.5]),[0,.35,-r*1.7],r*.4,{...o,t:3,w},[0,0,0],2)};
 for(let i=0;i<4;i++){const x=(i-1.5)*1.35;fin([x,5.1,0],nrm([x*.13,1,0]),[8,9.6,9.2,7.4][i],.62)}
 for(const s of[-1,1])fin([s*1.7,2.2,.2],nrm([s*.9,1,.15]),5.8,.6)}
function upper(k,b){const o={b,r:R()};tube(k,[[0,-1,0],[0,L1*.35,0],[0,L1*.75,0],[0,L1,0]],u=>1.15+.5*bump(u,.05,.14)+.45*bump(u,.95,.1),10,7,{...o,e:50});
 for(let i=0;i<5;i++){const a=i/5*TAU+.3,p=(y,r)=>[cos(a+y*.03)*r,y,sin(a+y*.03)*r];tube(k,[p(.5,1.6),p(L1*.3,2.7-.2*(i%3)),p(L1*.62,1.9),p(L1*.97,1)],u=>.35+.95*sin(u*PI)**1.6*(1-.15*(i%2)),9,5,{...o,e:36+i*9})}
 ball(k,[0,L1,0],[1.9,2.1,1.9],5,7,{...o,m:1,c:.35});spike(k,[0,L1-.5,-1],[0,4.6,-3.4],1,{...o,c:.6},[0,-.2,-.8]);
 for(let i=0;i<4;i++)spike(k,[0,3+i*3.8,-1.6],[0,2.6,-2.6+i*.35],.55,{...o,c:.35},[0,0,-.5],3)}
function fore(k,b){const o={b,r:R()};for(const s of[-1,1])tube(k,[[s*.4,0,0],[s*1.35,L2*.3,0],[s*1.2,L2*.65,0],[s*.7,L2,0]],u=>.72+.25*bump(u,.02,.1)+.28*bump(u,1,.1),10,6,{...o,m:1,c:.3,e:40});
 for(let i=0;i<4;i++){const a=i/4*TAU+.8,p=(y,r)=>[cos(a)*r*1.25,y,sin(a)*r];tube(k,[p(0,.8),p(L2*.24,2.1),p(L2*.6,1.05),p(L2,.75)],u=>.22+.85*bump(u,.27,.2),9,5,{...o,e:42+i*7})}
 for(let i=0;i<6;i++)spike(k,[0,2+i*3.2,-1],[0,-1.8,-3.6+i*.42],.6,{...o,c:.45},[0,.5,-.5],3);
 for(let i=0;i<3;i++)tube(k,[[-1,4+i*5,-.8],[0,5+i*5,1.5],[1.2,4.4+i*5,-.6]],()=>.16,5,3,{...o,c:.6,m:1})}

/* The head. Its two halves are separate shells, so that the face can part. */
function head(k){const o={b:1},half=s=>{const t0=o=>({b:1,t:4,w:s,r:.5+s*.2,P:[s*3,0,2],...o});
  const W=t=>5.3*sin(clamp(t*2.1,0,PI/2))**.7*(1-.62*sm(.42,1,t))+.25,D=t=>6.3*sin(clamp(t*2.4,0,PI/2))**.6*(1-.42*sm(.55,1,t)),lip=t=>.18+.20*abs(sin(t*37))+.1*sin(t*91);
  const f=(t,v)=>{const a=v*PI,y=9.5-19.5*t,ax=sin(a),fr=max(0,cos(a));let r=1+.05*sin(a*9+t*4)*fr;
   let z=cos(a)*D(t),x=ax*W(t)*r;const d=.9*bump(t,.36,.05)*bump(ax,.5,.4)-2.1*bump(t,.47,.065)*bump(ax,.56,.24)+1.1*bump(t,.585,.05)*bump(ax,.78,.24)-1.5*bump(t,.74,.08)*bump(ax,.62,.25)+.7*bump(t,.93,.06)+.55*sin(t*60)*bump(t,.2,.14)*.25;
   z+=d*fr;x+=.6*bump(t,.585,.05)*ax-.5*bump(t,.72,.08)*ax;return[s*(x+lip(t)*sm(.35,0,ax)*fr),y,z]};
  grid(k,f,40,22,t0({e:0,L:(u,v)=>u+v*.4,e:46}),1);
  for(let i=0;i<15;i++){const t=.2+i*.052,p=f(t,.02),l=(.75+.75*bump(t,.62,.16))*(i%2?1:.7);spike(k,add(p,[0,0,-.4]),[-s*l,-.25,-.1+.3*(i%2)],.23,t0({c:1,e:6}),[0,.05,.2],3)}
  // tendons that cross where eyes should be
  for(let i=0;i<5;i++){const p=[.40,.44,.47,.50,.54][i];tube(k,[.1,.2,.32,.42].map((v,j)=>add(f(p+(j-1.5)*.016*(i-2),v),[0,0,j==1||j==2?.75:.1])),u=>.13+.1*sin(u*PI),6,4,t0({c:.4,m:1,e:9}))}
  // the great horn, a smaller one under it, and a hook on the jaw
  tube(k,[[s*4,4.5,.5],[s*8.5,6,-1.5],[s*13,10.5,-1.5],[s*13.2,16.5,.5],[s*9.6,21.5,3]],u=>1.95*(1-u)**.75*(1+.10*sin(u*75)),30,8,t0({m:1,c:.42,e:75}));
  tube(k,[[s*4.8,1.5,0],[s*8.6,1.4,-1],[s*11.5,4.4,0],[s*11.6,8,2]],u=>1.05*(1-u)**.8*(1+.10*sin(u*55)),16,6,t0({m:1,c:.35,e:55}));
  tube(k,[[s*4,-3.4,1.5],[s*6.6,-5.4,1.5],[s*6.8,-9.5,4],[s*4.3,-12.6,6.6]],u=>.95*(1-u)**.75*(1+.1*sin(u*45)),14,6,t0({m:1,c:.5,e:45}));
  for(let i=0;i<4;i++){const h=[10,7.4,5.2,3.4][i];spike(k,[s*(.7+i*1.15),8.8-i*.9,.6-i*.3],[s*(.5+i*1.1),h,-1.6],.55,t0({c:.4,e:30}),[s*.2,0,-.7],6)}
  for(let i=0;i<4;i++)spike(k,f(.62+i*.085,.40),[s*(1.6-.2*i),-1.4,-1.1],.36,t0({c:.4}),[s*.2,0,0],3)};
 half(-1);half(1);
 grid(k,(u,v)=>{const y=8.2-16.6*u,w=3.4*sin(clamp(u*1.1+.02)*PI)**.7,a=v*PI;return[-cos(a)*w,y,1.7-2.6*sin(a)+2*(1-u)]},14,8,{b:1,m:2,L:(u,v)=>sin(v*PI)**2*sin(u*PI)},1)}

function torso(k){
 // the spine
 for(let i=0;i<17;i++){const y=17-i*3,z=-7.2+2.4*sin(i*.32),r=1.5+.25*bump(i,11,5);ball(k,[0,y,z],[r*1.15,1.15,r],4,7,{m:1,c:.35,e:8});spike(k,[0,y,z-1],[0,-1.6,-3.8],.7,{c:.3},[0,.4,-.4],3);for(const s of[-1,1])spike(k,[s*.9,y,z],[s*2.8,-.3,-.6],.5,{c:.35},[0,.3,0],2)}
 // ribs, a broken breastbone, and sinews between them
 const rib=(s,i,a)=>{const w=[8,10.4,12,12.8,13,12.6,11.6,10.2,8.6,7][i],y=11.2-i*2.35,e=[1.5,1.5,1.6,1.8,2.1,2.6,3.6,5.2,6.4,6.6][i],l=min(1,[1,1,1,1,1,1,1,.86,.74,.6][i]);a*=l;
   const th=-PI/2+a*PI*.97,x=cos(th)*w,z=sin(th)*(7.6+.3*i)*.95-.3;return[s*(a>.75?lerp(x,max(x,e),sm(.75,1,a)):max(x,1)),y-4.6*a*a+1.2*sin(a*PI),z]};
 for(const s of[-1,1]){for(let i=0;i<10;i++){const br=(i==3&&s>0)||(i==6&&s<0)?.62:1;tube(k,Array.from({length:8},(_,j)=>rib(s,i,j/7*br)),u=>.62*(1-.35*u)*(1+.12*sin(u*50+i))*(u>.98?.4:1),20,6,{m:1,c:.62,e:60,t:1,w:s,fl:.62})}
  for(let i=0;i<6;i++){const p=rib(s,i,1);ball(k,[p[0]*.95,p[1]-.4,p[2]+.1],[.95,1.5,.6],4,6,{m:1,c:.5,t:1,w:s,e:9});spike(k,p,[s*.3,-.5,2.2-i*.2],.4,{c:.7,t:1,w:s},[0,.2,0],3)}
  for(let i=0;i<20;i++){const a=rr(.22,.95),j=floor(rr(0,8)),n=j<7&&R()<.5?2:1,A=rib(s,j,a),B=rib(s,min(9,j+n),clamp(a+rr(-.06,.06)));tube(k,[A,add(add(A,add(B,A,-1),.5),[0,0,-.5]),B],u=>.12+.16*abs(u-.5),4,3,{e:9,t:1,w:s})}
  // the skin that is left over the ribs, in rags
  for(let i=0;i<3;i++)grid(k,(u,v)=>add(rib(s,min(9,i*2+Math.round(u*3)),.2+.4*v),[s*.45,0,0]),3,8,{m:3,e:7,t:1,w:s,L:(u,v)=>.35+.3*abs(sin(v*7+i*3+u*4))},1);
  // collar, shoulder, and plates of horn on the shoulder
  tube(k,[[s*1.4,11.4,6.6],[s*5.5,13.6,5.6],[s*10,13.8,2],[s*14.5,14.2,-1]],u=>.85+.35*bump(u,0,.1)+.4*bump(u,1,.15),10,6,{m:1,c:.45,e:40});
  ball(k,[s*14.5,12.2,-1.4],[3.7,3.4,3.7],7,10,{e:26});ball(k,[s*13,7.2,-2.6],[2.9,2.9,2.9],6,8,{e:26});ball(k,[s*10.6,1,-3],[2.4,2.5,2.4],6,8,{e:26});
  for(let i=0;i<5;i++){const p=[s*(8+i*2.4),16.6-i*.75,-2.4];grid(k,(u,v)=>{const a=(v-.5)*2.3,l=5.2-.5*i;return[p[0]+s*(u*l*.75)+s*.5,p[1]+cos(a)*(1.5*(1-u*.8))+u*2.3*(1-i*.12)-.6,p[2]+sin(a)*3.6*(1-u**2*.9)]},5,7,{m:1,c:.28,e:26},1);spike(k,add(p,[s*1.5,.6,-1]),[s*(2.4+i*.5),6.8-i*.9,-2.6],.7,{c:.42,e:40},[-s*.4,0,-.7],6)}
  // the hip
  grid(k,(u,v)=>{const a=lerp(-1.9,1.3,v);return[s*(1.5+7*u*(.8+.2*cos(a))),-23.5-3*sin(u*2.6)+5.2*u*u+1.2*sin(a),sin(a)*(3+3.4*u)-2]},6,10,{m:1,c:.35,e:16},1);
  for(let i=0;i<4;i++)tube(k,[[s*(2.5+i*2.6),14.4+rr(-.4,.6),-3-i*.4],[s*(2.2+i*1.7),17.5-i*.7,-2.2],[s*(1.4+i*.5),21.5,-1.2+i*.9]],u=>.55+.5*u*(1-u)*2,7,5,{e:44})}
 // back and shoulders: thin old flesh with holes in it
 grid(k,(u,v)=>{const s=u*2-1,b=v*TAU,a=abs(s),r=(3.6-1.3*a)*(1+.09*sin(a*23)+.08*sin(b*5));return[s*15.5,13.2+1.6*(1-a)**2+sin(b)*r*.8,-3.2+cos(b)*r]},26,14,{e:60,r:.62});
 grid(k,(u,v)=>{const s=v*2-1,y=14-24*u;return[s*lerp(13,8.5,u**.8),y+sin(v*40)*.25,-9.2+3.6*s*s+sin(u*9)*.5]},16,20,{e:54,r:.8},1);
 // cords of the belly, some torn
 for(let i=0;i<26;i++){const a=i/26*TAU+rr(-.08,.08),c=cos(a),z=sin(a),br=R()<.34,x0=c*9,x1=c*5.6;tube(k,[[x0,-10.6-abs(c)*1.5,z*5.4-1],[c*5,-16,z*3.4-2],br?[c*6,-19.5,z*5.2-1.2]:[x1,-24.5,z*3.8-2]],u=>.34+.3*sin(u*PI)*(i%3?1:1.6)-(br?.28*u:0),8,4,{e:38})}
 // rags and roots hang down into the dark
 for(let i=0;i<34;i++){const a=i/34*TAU,x=cos(a)*rr(5,8),z=sin(a)*4-2,l=rr(18,40),w=rr(.7,2),t=rr(-3,3);grid(k,(u,v)=>[x*(1+u*.55)+(v-.5)*2*w*(1-u*.6)+sin(u*5+i)*.8,-22.5-u*l,z+t*u+cos(v*6+i)*.4],12,3,{m:3,e:i,t:2,w:u=>u},1)}
 for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(6.5+i*1.5),l=rr(9,21),w=rr(.5,1.3);grid(k,(u,v)=>[x+(v-.5)*2*w*(1-u*.7)+s*u*1.2,11.4-u*l,-8+cos(v*5+i)*.4-u*1.5],10,3,{m:3,e:i+3,t:2,w:u=>u*.7},1)}}

let G0,G1,G2,Gc,GQ;
function bodyGeo(){const k=bag();torso(k);head(k);for(let i=0;i<6;i++){upper(k,2+i*3);fore(k,3+i*3);hand(k,4+i*3)}return geom(k)}
// halo stones: kind (0 flat piece of the ring, 1 ray, 2 a stone that circles the body), angle, size, radius
const stones=()=>{const L=[];for(let i=0;i<36;i++){const a=i/36;if((a>.10&&a<.145)||(a>.58&&a<.67)||R()<.07)continue;L.push([0+R()*.9,a,rr(2,2.7),22.5+(R()<.16?rr(-1.4,1.6):0)])}
 for(let i=0;i<28;i++){if(R()<.16)continue;L.push([1+R()*.9,i/28,i%4?rr(1.3,1.9):3.3,25.5])}for(let i=0;i<130;i++)L.push([2+R()*.9,R(),.2+.9*R()**3,rr(17,52)]);return L};

const SM=`#define SS smoothstep\n`;
function ray(n){const g=new THREE.BufferGeometry(),p=[],I=[];for(let i=0;i<n;i++){for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]])p.push(x,y,i);const b=i*4;I.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);return g}
const GL={transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide};
const uni=()=>({...common(),uB:{value:Array.from({length:20},()=>new THREE.Matrix4())},uK:{value:[0,0,0,0,0,0]},uO:{value:0},uG:{value:0},uX:{value:0},uW:{value:0},uSl:{value:1},uCl:{value:0},uDp:{value:1},uF:{value:1},uSt:{value:new THREE.Vector3(1,.2,.05)}});
const bodyMat=u=>mat({uniforms:u,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide});
// Points a bone from a to b (length 1 stays 1), with its palm or front towards z.
const _x=V3(0,0,0),_y=V3(0,0,0),_z=V3(0,0,0);
function aim(m,a,d,f,sc=1){_y.copy(d).normalize();_z.copy(f).addScaledVector(_y,-_y.dot(f));if(_z.lengthSq()<1e-4)_z.set(0,1,0).addScaledVector(_y,-_y.y);_z.normalize();_x.crossVectors(_y,_z);m.makeBasis(_x,_y,_z);if(sc!=1)m.scale(V3(sc,sc,sc));m.setPosition(a)}

/* How the arms stand: hand, direction of the fingers, direction of the palm, curl. x is outwards. Pairs: high, middle, low. */
const SH=[[14.5,12.5,-1],[13,7.2,-2.4],[10.6,1,-2.6]],EL=[[.5,-1,-.3],[.35,1,-.6],[1,-.5,-.1]];
const REST=[[[[33,27,3],[.3,1,.15],[-.2,-.1,1],.55],[[41,-1,8],[.45,-.8,.45],[-.4,.25,1],.7],[[5.5,-7,14],[-.9,.5,.1],[0,.4,-1],.6]],
 [[[35,26,4],[.5,1,.2],[-.2,-.1,1],.4],[[43,3,9],[.8,-.35,.5],[-.2,.3,1],.5],[[17,-10,15],[.2,-.4,1],[-.3,1,.2],.8]],
 [[[31,33,5],[.2,1,.35],[-.1,-.4,1],.3],[[45,9,9],[1,.3,.4],[-.3,0,1],.25],[[22,-6,17],[.5,.2,1],[-.5,.8,.4],.4]]];

function build(){
 if(!G0){sd=7;G0=bodyGeo();const oc=new THREE.OctahedronGeometry(1,1),q=oc.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),w=1+.35*sin(x*7+y*5)*cos(z*6+x*3);q.setXYZ(i,x*w,y*w,z*w)}G1=instanced(oc,0,()=>[],4);const L=stones();G1=instanced(oc,L.length,i=>L[i],4);G2=new THREE.PlaneGeometry(2,2);GQ=ray(8)}
 const u=uni(),obj=new THREE.Group(),g=new THREE.Group(),body=new THREE.Mesh(G0,bodyMat(u));obj.add(g);
 const s2={uA:{value:0},uV:{value:0},uSt:u.uSt,uX:u.uX,uQ:{value:0},uSl:u.uSl};
 const halo=new THREE.Mesh(G1,mat({uniforms:{...common(),...s2,uHue:u.uHue,uHurt:u.uHurt},vertexShader:`attribute vec4 aI;uniform float uT,uA,uQ,uX,uBeat;varying vec3 vP;varying float vK,vF;
  mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){float k=floor(aI.x),f=fract(aI.x);vec3 p=position;vK=k;vF=f;
   if(k<1.5){float d=k<.5?1.:-1.,a=(aI.y+uA*d)*6.2832;p*=k<.5?vec3(.92,.62,.45)*aI.z:vec3(.34,2.1,.30)*aI.z;p.xy*=r2(sin(f*40.)*.12);p.yz*=r2(uQ*(f-.5)*3.+sin(uT*.6+f*30.)*.15);
    float r=aI.w+(k>.5?aI.z*1.8:0.)+uBeat*(.25+.5*f)*(.4+uQ)+uQ*(3.+9.*(f-.3)*(1.+.4*sin(uT*.7+f*50.)));p.y+=r;p.xy=r2(-a)*p.xy;p.z+=-6.+uQ*8.*sin(f*70.);p.y+=21.;float t=max(0.,uX*2.-f);p.xy*=1.+t*.5;p.y-=t*t*46.;p.z+=t*20.;}
   else{float a=aI.y*6.2832+uT*(.10+.12*f)*(f>.45?1.:-1.);p*=aI.z*vec3(.7,1.3,.6);p.xy*=r2(uT*(.3+f)+f*30.);p.yz*=r2(uT*.4+f*50.);vec3 o=vec3(cos(a)*aI.w,sin(f*77.)*22.+6.+sin(a+f*20.)*7.,sin(a)*aI.w*.7);p+=o*(1.+uX*uX*1.5);}
   vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP;varying float vK,vF;uniform vec3 uSt;uniform float uQ;${GLSL_LIT}void main(){${FACE}float r=pow(1.-max(dot(n,v),0.),2.);vec3 c=vec3(.016,.017,.024)+vec3(.07,.07,.09)*pow(max(n.y,0.),2.);
   vec3 b=normalize(vec3(sin(vF*40.)*.4,1.,.3));c+=hue2(uHue+n.x*.22+n.y*.2)*(r*(.7+uBeat*.6)+pow(max(0.,dot(n,b)),3.)*.16)*(vK>1.5?.6:1.);if(vK<1.5)c+=uSt*pow(max(0.,dot(n,normalize(vec3(0.,20.,-100.)-vP*.2))),2.)*.12+mix(uSt,hue2(uHue),.5)*(.13+.9*pow(1.-abs(n.z),1.3))*(.8+uBeat*.9);c+=uHurt*.12;gl_FragColor=vec4(c,1.);}`}));
 // the light behind the head
 const back=new THREE.Mesh(G2,mat({...GL,uniforms:{...common(),...s2,uHue:u.uHue},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec3 uSt;uniform float uA,uQ,uX;${GLSL_LIT}void main(){float r=length(q),a=atan(q.y,q.x);float w=.5+.25*sin(a*17.+uA*12.)+.25*sin(a*29.-uA*17.+sin(a*5.)*2.);
  float d=pow(max(0.,1.-r),1.7),ring=exp(-pow((r-.55)*24.,2.))*.35+exp(-pow((r-.40)*70.,2.))*.5*step(.2,w);vec3 c=mix(uSt,hue2(uHue+.1),.45)*(d*(.30+.42*w*w)*(.7+uBeat*.6)+ring*(.6+.6*uBeat)*(1.-uQ*.6));c*=1.-uX;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*.8);}`}));
 back.scale.setScalar(50);back.position.set(0,21,-12);back.renderOrder=-1;
 // the star
 const star=new THREE.Mesh(G2,mat({...GL,uniforms:{...common(),...s2,uO:u.uO,uHue:u.uHue},vertexShader:`varying vec2 q;void main(){q=position.xy*3.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec3 uSt;uniform float uO,uV,uSl,uX;${GLSL_LIT}void main(){float r=length(q),a=atan(q.y,q.x);vec2 p=q*(1.+.35*r*r)+vec2(uV*.10,0.);
  float n=sin(p.x*5.+sin(p.y*4.+uV)*1.6)*sin(p.y*6.-uV*.7+sin(p.x*7.)*1.2),m=sin(p.x*13.+n*3.)*sin(p.y*12.-uV+n*2.);float disc=smoothstep(1.03,.96,r);
  float gr=.5+.32*n+.22*m,cr=smoothstep(.16,.0,abs(n+.3*m));vec3 c=(uSt*(.25+.85*gr*gr)+mix(uSt,vec3(1.,.9,.7),.6)*cr*(.45+.5*uO))*disc*(.65+.35*sqrt(max(0.,1.-r*r)));
  float fl=.6+.4*sin(a*7.+n+uV*1.3)*sin(a*4.-uV*.8);float e=max(0.,r-.97);c+=uSt*(exp(-e*(5.5-2.*uO))*.55*fl+exp(-e*1.6)*.17)*step(.97,r)*(.8+.5*uBeat);
  c+=mix(uSt,vec3(1.),.35)*(exp(-abs(q.y)*14.)+.6*exp(-abs(q.x)*18.))*max(0.,1.-r/3.4)*uO*.8;c*=min(1.5,uSl*.75)*smoothstep(3.4,2.,r);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));star.renderOrder=2;
 // rays from the star, or from the halo, to the head of each beam on the road
 const RN=8,rA=Array.from({length:RN},()=>new THREE.Vector4()),rE=Array.from({length:RN},()=>new THREE.Vector4());
 const rays=new THREE.Mesh(GQ,mat({...GL,uniforms:{...common(),uSt:u.uSt,uA:{value:rA},uE:{value:rE}},vertexShader:`uniform vec4 uA[${RN}],uE[${RN}];varying vec2 q;varying float vS;void main(){int i=int(position.z+.5);vec4 A=uA[i],E=uE[i];vec4 a=modelViewMatrix*vec4(A.xyz,1.),b=modelViewMatrix*vec4(E.xyz,1.);vec2 d=normalize(b.xy/b.z-a.xy/a.z+vec2(0.,.0001));vec4 p=mix(a,b,position.y);p.xy+=vec2(-d.y,d.x)*position.x*E.w*(.6+.4*position.y);q=position.xy;vS=A.w;gl_Position=vS>.001?projectionMatrix*p:vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 q;varying float vS;uniform vec3 uSt;uniform float uT,uBeat;void main(){float x=1.-abs(q.x),n=.7+.3*sin(q.y*40.-uT*40.+sin(q.x*9.)*2.);vec3 c=(uSt*pow(x,1.6)*.8*n+vec3(1.,.93,.85)*pow(x,9.)*.8)*vS;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));rays.renderOrder=3;
 for(const m of[body,halo,back,star,rays]){m.frustumCulled=false;g.add(m)}
 const arm=Array.from({length:6},(_,i)=>{const r=REST[0][i>>1],s=i%2?1:-1,v=p=>V3(p[0]*s,p[1],p[2]);return{s,p:i>>1,h:v(r[0]),f:v(r[1]),n:v(r[2]),c:r[3]}}),BM=u.uB.value,S=V3(0,0,0),E=V3(0,0,0),D=V3(0,0,0),K=V3(0,0,0),Q=V3(0,0,0),hd={x:0,y:0,z:0};let last=0,sl=.5,st=1,mv=0;
 return{obj,update(t,b,hue,hurt=0,B){const dt=clamp(T-last,0,.05),fresh=T-last>.5;last=T;const ph=G.ph,f=ph-floor(ph),e3=1-(1-f)**3,X=B?.dying||0,ez=r=>fresh?1:1-Math.exp(-dt*r);
  st=B?.stage||1;const L=(B?.st||[]).filter(s=>s.p>=0&&!s.dead),near=B?.shift>0?B.shift/1.5:0;
  // Stand so that the halo ends just under the instruments, whatever the camera does, and the star hangs over the end of the road.
  {const D=DEPTH*2,k=VW.p*VW.d/(VW.d+D),room=VW.vy-(FLAT?72:84),s=clamp(min((room+(FLAT?84+60*VW.f:78+50*VW.f))/(TOP*k),COLW*(FLAT?.98:1.32)/(96*k)),.38,2.1);g.scale.setScalar(s);g.position.y=VW.hc+room/k-TOP*s-20;u.uF.value=1;u.uDp.value=R3.getPixelRatio()}
  sun.scale.setScalar(.001); // the thing at the end of the road hides from it
  // what is it doing?
  const has=n=>L.filter(s=>s.hg==n),win=has('star'),cl=has('clap'),jd=has('judge'),pk=(a,lo)=>a.reduce((m,s)=>max(m,s.p<1?s.p*lo:s.p<2||(s.k||0)<1?1:0),0),open=max(pk(win,.8),[0,.12,.38][st-1]*(1+.3*b),near*.8),gape=max(pk(jd,.9),pk(win,.45),[.04,.16,.42][st-1]+.1*b,near);
  u.uO.value=lerp(u.uO.value,open+X*1.6,ez(4));u.uG.value=lerp(u.uG.value,gape+X*2,ez(4));u.uW.value=lerp(u.uW.value,[.12,.52,.86][st-1]+X*.6,ez(1.5));u.uX.value=clamp((X-.12)/.8);
  sl=lerp(sl,[.75,1.15,1.6][st-1]+b*.3+M.bass*.3+pk(win,1.1)+near+X*3*(X<.85?1:0),ez(5));u.uSl.value=sl*(X>.88?max(0,1-(X-.88)*9):1);
  const cs=[[1,.13,.035],[1,.34,.07],[.62,.50,1]][st-1];u.uSt.value.lerp(K.set(...cs),ez(1.2));u.uHue.value=hue/360;u.uHurt.value=clamp(hurt)*(near?.3:.8);
  s2.uV.value+=dt*(1+st*.5);s2.uA.value=(floor(ph)+e3)/36*(st>2?2:1);s2.uQ.value=lerp(s2.uQ.value,[0,.22,.62][st-1]+near*.6,ez(1.4));
  star.scale.setScalar(3.4*(3.1+.35*b+.45*(st-1)+open*1.1)*(X>.8?max(.02,2.6*(1-(X-.8)/.16)):1+2.5*X*X));star.position.set(sin(t*.5)*.4,-.5+sin(t*.8)*.4,1);
  // head: it bows to the beat, and looks where it strikes
  {const s=L.find(s=>s.p<2),tx=s?clamp((s.x??s.u)*.28,-.3,.3):sin(t*.23)*.16,ty=jd.length?-.24:cl.length||win.length?.12:.05+.05*sin(t*.31);hd.y=lerp(hd.y,tx,ez(2));hd.x=lerp(hd.x,ty+.045*b,ez(5));hd.z=lerp(hd.z,sin(t*.17)*.09+(st>2?.05*sin(ph*PI/2):0),ez(2));
   BM[1].makeRotationFromEuler(new THREE.Euler(hd.x+X*.5,hd.y,hd.z+X*.25));BM[1].scale(Q.set(1.2,1.12,1.2));BM[1].setPosition(0,25.8-X*3,2.5)}
  // arms
  arm.forEach((a,i)=>{const r=REST[st-1][a.p],w=sin(t*.45+i*1.9),v=(o,p)=>o.set(p[0]*a.s,p[1],p[2]);let h=r[0],ff=r[1],n=r[2],c=r[3]+.12*sin(t*.9+i*2)+.1*b,k=1.7;
   for(const s of L){const go=s.p>=1,q=s.p-1;
    if(s.hg=='hand'&&s.arm==i){k=go?9:2.6;[h,ff,n,c]=go?[[7+a.s*(s.x??s.u)*9,-13,34],[0,-.35,1],[0,-1,-.2],.6]:[[lerp(26,19,s.p),lerp(30,39,s.p),6-6*s.p],[-.1,1,.5*s.p],[0,-.35,1],.15+.5*(1-s.p)]}
    else if(s.hg=='shut'&&a.p<2&&a.s==s.side){k=go?6:2.2;[h,ff,n,c]=go?[[lerp(34,9,clamp(q)),-9+a.p*4,30],[-.35,-.1,1],[-1,-.1,0],.7]:[[47-a.p*2,a.p?-5:12,12],[.35,.1,1],[-1,0,.35],.12]}
    else if(s.hg=='star'&&a.p==2){k=5;[h,ff,n,c]=[[12+3*u.uO.value,-1,10],[-.5,.5,-.3],[.6,.1,-1],1.2]}
    else if(s.hg=='clap'&&a.p<2&&q<1.2){const z=s.p>.72;k=z?15:3;[h,ff,n,c]=z?[[1.4,a.p?-6:7,30],[.02,.75,.6],[-1,0,0],.05]:[[44,a.p?-2:18,12],[.4,.5,.5],[-1,0,.4],.1]}
    else if(s.hg=='judge'&&a.p<2){k=3;[h,ff,n,c]=[[a.p?40:21,a.p?22:43,4],[.1,1,0],[-.2,0,1],.1+.3*b]}}
   if(X)h=[h[0]*(1+X*.2),h[1]+6*sin(X*20+i),h[2]];const z=ez(k);a.h.lerp(v(Q,h),z);a.f.lerp(v(Q,ff),z);a.n.lerp(v(Q,n),z);a.c=lerp(a.c,c,z);
   const sh=SH[a.p];S.set(sh[0]*a.s,sh[1],sh[2]);D.copy(a.h).sub(S);D.y+=w*1.1;D.x+=cos(t*.37+i)*.9;let d=D.length();const mx=L1+L2-.6;if(d>mx){D.multiplyScalar(mx/d);d=mx}D.divideScalar(d);
   const q=(L1*L1-L2*L2+d*d)/(2*d),y=Math.sqrt(max(0,L1*L1-q*q));v(K,EL[a.p]);K.addScaledVector(D,-K.dot(D)).normalize();E.copy(S).addScaledVector(D,q).addScaledVector(K,y);Q.copy(S).addScaledVector(D,d);
   const drop=max(0,X*1.35-.15*((i*5)%6)-.1)**2;S.y-=drop*70;E.y-=drop*95;Q.y-=drop*120;Q.x+=a.s*drop*14;const j=2+i*3,sc=[1,.94,.8][a.p];
   K.negate();const up=K.clone(),d1=E.clone().sub(S),d2=Q.clone().sub(E);aim(BM[j],S,d1,up,1);aim(BM[j+1],E,d2,a.n,1);d2.normalize().multiplyScalar(.35).add(a.f.clone().normalize());aim(BM[j+2],Q,d2,a.n,sc*1.12);u.uK.value[i]=a.c});
  // rays
  obj.updateMatrixWorld(true);let ri=0;for(const s of L){if(s.kind!='beam'||s.p<1||ri>=RN)continue;const g1=(s.k||0)>=1?1-clamp(((ph-s.b-s.delay-s.warn-s.fly)/s.hold-1)/.8):1,z=DEPTH*1.22,q=road((s.x??s.u)*SPAN,.7,z);K.set(q[0],q[1],-z);g.worldToLocal(K);const a=rA[ri],e=rE[ri++];s.hg=='judge'?a.set(clamp(K.x*.7,-14,14),45,-5,g1):a.set(star.position.x,star.position.y,4,g1);e.set(K.x,K.y,K.z,(s.hg=='judge'?1.1:2.6)*(1+.2*b)*g1)}
  for(;ri<RN;ri++)rA[ri].w=0;rays.visible=rA[0].w>0}}}

/* The hand on the road: the same hand, much nearer, on an arm that comes down out of the dark. */
function clawHead(){if(!Gc){const k=bag();fore(k,3);hand(k,4,2);Gc=geom(k)}
 const u=uni(),m=new THREE.Mesh(Gc,bodyMat(u)),obj=new THREE.Group(),g=new THREE.Group(),M=u.uB.value;m.frustumCulled=false;g.add(m);obj.add(g);u.uSl.value=0;u.uCl.value=1;u.uF.value=1.7;u.uW.value=.3;
 const A=V3(0,0,0),D=V3(0,0,0),F=V3(0,0,0);
 return{obj,update(k,s,b){const dn=1-clamp(k/.22),out=clamp(k-1),t=G.ph,side=s.side||(s.u<0?-1:1),z=.27;u.uHue.value=T*.06+s.hue;u.uSt.value.set(1,.16,.05);u.uDp.value=R3.getPixelRatio();
  const y=1.35+dn*dn*9+out*out*5;g.scale.set(side,1,1);g.position.set(0,y,.6-out*1.5);
  aim(M[4],A.set(0,0,0),D.set(side*.0,.12-dn*.5+out*.4,1),F.set(0,-1,.1),z);u.uK.value[0]=.85+dn*.1-.55*bump(k,.24,.08)+.16*sin(t*TAU)+out*.9;
  D.set(-.10,-.40,1).normalize();aim(M[3],A.set(D.x*-24,D.y*-24,D.z*-24),D,F.set(0,-1,0));const e=M[3].elements;for(let i=0;i<4;i++){e[i]*=.27;e[i+8]*=.27;e[i+4]*=24/L2}}}}

/* ---------- the fight ---------- */
const HUE=.025,hold=s=>s.delay+s.warn+s.fly+s.hold;
const handAt=(B,u,delay,o={})=>{const side=u<0?-1:1,n=B.hgn=(B.hgn||0)+1;return strike(B,{u,w:.28,delay,kind:'claw',hue:HUE,head:clawHead,hg:'hand',arm:(n%2)*2+(side>0?1:0),side,...o})};
const wall=(B,gap,gw,o)=>{const n=B.st.length;strikeWall(B,gap,gw,{kind:'wave',hue:.6,tall:2.2,hold:.4,warn:2.4,hg:'clap',...o})};
const atk=[
 // hands come down one after another: on you, beside you, where you are going
 {n:'THE HAND',run(B,k){const n=2+Math.round(k)+(B.stage>1),g=1.75-.25*k;let u=lane();for(let i=0;i<n;i++){handAt(B,clamp(u,-.8,.8),i*g);u=i%2?lead(.3)+rnd(-.2,.2):u+(u>0?-1:1)*rnd(.5,.75)}return 4.5+n*g}},
 // both sides close and leave the middle. From stage 2 a third hand takes the middle afterwards.
 {n:'CLOSING HANDS',run(B,k){const c=rnd(-.22,.22),g=.22-.03*k;let e;for(const s of[-1,1])e=strike(B,{u:s,u1:c+s*(g+.28),w:.28,warn:3.2,hold:1.3,kind:'claw',hue:HUE,head:clawHead,hg:'shut',side:s});
  if(B.stage<2)return 7;handAt(B,c,e.warn+e.hold-.9,{warn:2.6});if(B.stage>2){const s=flip();handAt(B,s*.7,e.warn+e.hold+.9,{warn:2.6})}return B.stage>2?10:8.5}},
 // the ribs open and the star looks out. The ray never reaches the far side; from stage 2 it comes back from there.
 {n:'DYING STAR',run(B,k){const s=G.u>0?1:-1,o={w:.17,warn:3.2,hold:2.6-.4*k,kind:'beam',tall:2.4,hg:'star',hue:B.stage>2?.68:.03},a=strike(B,{...o,u:-s,u1:s*(.36+.06*k)});if(B.stage<2)return 8;
  strike(B,{...o,u:s,u1:-s*.36,delay:hold(a)-o.warn+1.3});return 12}},
 // a clap, and a wall with one way through
 {n:'THE CLAP',run(B,k){const n=B.stage>2||k>.9?3:B.stage>1||k>.5?2:1;let g=clamp(G.u+rnd(-.5,.5),-.7,.7);for(let i=0;i<n;i++){wall(B,g,.25-.04*k,{delay:i*3});g=clamp(g+(g>0?-1:1)*rnd(.35,.7),-.7,.7)}return 4+n*3}},
 // the face parts and narrow rays fall on every half beat, walking over the road
 {n:'JUDGEMENT',from:3,run(B,k){const n=10+(k>.7?2:0),s=flip();for(let i=0;i<n;i++)strike(B,{u:i%4==3?clamp(G.u+rnd(-.15,.15),-1,1):s*(((i*.37+.1)%1)*1.9-.95),w:.095,warn:2.6,delay:i*.5,hold:.25,fly:.5,kind:'beam',tall:3,hue:.68,hg:'judge'});return n*.5+4}},
 // the star burns one side while a hand comes down on the other, with a beat between them
 {n:'BOTH AT ONCE',from:3,run(B,k){const s=flip();strike(B,{u:-s*.95,u1:-s*.3,w:.17,warn:3,hold:1.8,kind:'beam',tall:2.4,hg:'star',hue:.68});handAt(B,s*.75,.2,{w:.24});const h=handAt(B,-s*.6,4.2);handAt(B,s*.35,6);return 11}}];
return{build,atk}})();
titan({type:'god',name:'The Hollow God',line:'Something stands behind the sky',build:HG.build,atk:HG.atk,h:20,vz:2,steady:.93,hw:.55,hp:1.6,stages:3,breed:12,
 move:(B,ph)=>sin(ph*PI/32)*.22,brood:B=>brood(B,1+B.stage,{u:[-.93,.93,-.62,.62]})});
