/* ---------- THE LONGWYRM: a horror serpent that coils through the sky round the road ----------
   Its body is one armoured segment, drawn a hundred times and bent along a moving curve in the vertex shader. The curve is
   worked out here every frame: control points with a radius, a direction for the back, and the bassline as it was a moment ago,
   so the light really runs down the body with the music. The head splits in four. Lesser heads grow out of its neck and hunt.
   Everything is laid out in the world, not round the boss, so that the necks can follow the road down to the ship. */
const LW=(()=>{
const NP=40,NL2=14,SEG=92,LEN=172,LZ=.62,RAD=2.5,HS=3.35;
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- geometry ---------- aM = material (0 flesh, 1 armour, 2 bone, 3 eye, 4 throat), coordinate L, part, place w along the part
   Parts of a segment: 0 tube, 1 back plate, 2 side plate, 3 rib, 4 spine. Parts of the head: 0 fixed, 5 jaw. aP = the hinge of a jaw. */
const bag=()=>({p:[],n:[],M:[],P:[],i:[]});
function grid(k,f,nu,nv,wrap,o){const b=k.p.length/3,m=wrap?nv:nv+1,at=i=>[k.p[i*3],k.p[i*3+1],k.p[i*3+2]];
 for(let i=0;i<=nu;i++)for(let j=0;j<m;j++){const u=i/nu,v=j/nv;k.p.push(...f(u,v));k.n.push(0,0,0);k.M.push(o.m||0,o.L?o.L(u,v):u,o.t||0,o.w?o.w(u,v):u);k.P.push(...(o.P||[0,0,0]))}
 const tri=(a,c,d)=>{const A=at(a),C=at(c),D=at(d),x=C.map((v,i)=>v-A[i]),y=D.map((v,i)=>v-A[i]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];if(hypot(...n)<1e-8)return;for(const q of[a,c,d])for(let i=0;i<3;i++)k.n[q*3+i]+=n[i];k.i.push(a,c,d)};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*m+j,c=a+m,e=b+i*m+(j+1)%m,d=e+m;tri(a,c,d);tri(a,d,e)}
 for(let q=b*3;q<k.n.length;q+=3){const l=hypot(k.n[q],k.n[q+1],k.n[q+2])||1;for(let i=0;i<3;i++)k.n[q+i]/=l}}
// a bone along a bent line. r(u) is its radius
function bone(k,pts,r,nu,nv,o={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),F=[];for(let i=0;i<=nu;i++){const t=c.getTangent(i/nu),a=V3(.31,.2,.93).cross(t).normalize();F.push([c.getPoint(i/nu),a,t.clone().cross(a)])}
 grid(k,(u,v)=>{const[q,a,b]=F[Math.round(u*nu)],R=r(u)+1e-4,A=v*TAU;return q.clone().addScaledVector(a,cos(A)*R).addScaledVector(b,sin(A)*R*(o.fl||1)).toArray()},nu,nv,true,{m:2,...o})}
function geom(k){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(k.p,3));g.setAttribute('normal',f(k.n,3));g.setAttribute('aM',f(k.M,4));g.setAttribute('aP',f(k.P,3));g.setIndex(k.i);return g}
const pol=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
function segment(q){const k=bag(),D=PI/180;
 grid(k,(u,v)=>pol(v*TAU,.74+.07*sin(u*PI)+.03*cos(v*TAU*7),u*LZ),q?2:1,q?14:8,true,{L:u=>u});
 // plates lap over the next one: they flare to the tail and the edge folds under
 const plate=(a0,a1,nv,t,z1,r0,keel)=>grid(k,(u,v)=>{const s=v*2-1,e=1-s*s,i=Math.round(u*3);return pol(lerp(a0,a1,v)*D,[r0,r0+.13,r0+.27,r0+.08][i]+keel*(1-abs(s))**2*[.4,1,1.2,.2][i]+(q?.05*cos(s*PI*4)*(i&&i<3):0),[-.1,.35,z1+.34*e**.7+.1*(1-abs(s)),z1+.2*e][i])},3,nv,false,{m:1,t,L:u=>[0,.45,.96,.7][Math.round(u*3)]});
 plate(28,152,q?10:4,1,.62,.86,.16);plate(-38,24,q?4:2,2,.6,.84,.06);plate(156,218,q?4:2,2,.6,.84,.06);if(q)plate(-126,-54,3,2,.5,.78,0);
 // ribs: they hold the body from outside and end in hooks, like the legs of a centipede
 for(const x of[-1,1]){bone(k,[[x*.84,.1,.2],[x*1.32,-.22,.22],[x*1.38,-.86,.12],[x*.98,-1.42,-.12]],u=>.105*(1-u)**.55*(1+.25*sin(u*9)),q?6:4,q?4:3,{t:3,w:u=>u});
  if(q)bone(k,[[x*.72,.78,.35],[x*.98,1.12,.5],[x*1.04,1.3,.86]],u=>.1*(1-u)**.8,2,3,{t:4})}
 bone(k,[[0,.95,.3],[0,1.42,.42],[0,1.75,.95]],u=>.15*(1-u)**.8,q?4:2,q?4:3,{t:4,fl:.5});return geom(k)}
/* The head looks at +z. Its four jaws are drawn shut and are swung open in the shader. */
function head(q){const k=bag(),lob=(a,p)=>abs(cos(a*2))**p; // the jaws sit on the diagonals
 // the cowl, a ringed armour of folds, and the throat inside it
 grid(k,(u,v)=>{const a=v*TAU,s=u*5%1;return pol(a,(.62+.42*sin(u*1.75))*(1+.07*s-.10*lob(a,3)*u+.03*cos(a*12)),-1.25+1.42*u)},q?10:5,q?32:12,true,{m:1,L:u=>u*5%1*.98});
 grid(k,(u,v)=>{const a=v*TAU;return pol(a,1.02-.80*u**.75+.06*cos(u*24)+.03*cos(a*9)*(1-u),.17-1.25*u)},q?12:5,q?20:10,true,{m:4});
 grid(k,(u,v)=>pol(v*TAU,.27*(1-u),-1.05-.15*u),1,q?20:10,true,{m:0});
 for(let r=0;r<(q?3:1);r++)for(let i=0,n=(q?14:8)-r*3;i<n;i++){const a=(i+r*.5)/n*TAU,R=.93-.22*r,z=.1-.22*r;bone(k,[pol(a,R,z),pol(a,R-.17,z+.17),pol(a,R-.34+.05*r,z+.12)],u=>.052*(1-u)**.7,2,3,{L:u=>.4+.6*u})}
 for(let j=0;j<4;j++){const az=(j+.5)*PI/2,P=pol(az,1,.12),o={t:5,P},Rr=u=>(1.04*(1-u)**.62+.12+.13*sin(u*PI)),wd=u=>.77*(1-.5*u**1.4),zz=u=>.05+2.05*u;
  // a jaw: ridged armour outside, wet flesh inside
  grid(k,(u,v)=>{const s=v*2-1;return pol(az+s*wd(u),Rr(u)*(1+.11*(1-abs(s))**1.5+.045*cos(s*9.4)+.035*(u*7%1)),zz(u))},q?10:5,q?8:4,false,{...o,m:1,L:(u,v)=>max(abs(v*2-1)**3,(u*7%1)*.75),w:u=>u});
  grid(k,(u,v)=>{const s=v*2-1;return pol(az+s*wd(u),Rr(u)*(.74+.24*abs(s)**3-.10*(1-abs(s))**3+.02*cos(u*40)),zz(u)-.02)},q?8:4,q?6:3,false,{...o,m:4,L:u=>.12+.5*u,w:u=>u});
  const tooth=(u,s,l,r)=>{const a=az+s*wd(u),R=Rr(u)*.95,A=pol(a,R,zz(u)),c=cos(az),d=sin(az),l2=l*(.8+.4*random());bone(k,[A,[A[0]-c*l2*.6+s*d*.03,A[1]-d*l2*.6-s*c*.03,A[2]+l2*.28],[A[0]-c*l2,A[1]-d*l2,A[2]+l2*.02]],u=>r*(1-u)**.75,q?3:1,3,{...o,L:u=>.35+.65*u,w:()=>u})};
  const n=q?11:5;for(const s of[-1,1])for(let i=0;i<n;i++)tooth((i+.6)/(n+.4),s*.98,(i%3==1?.60:.34)*(1.1-.4*i/n),.07);
  if(q)for(let i=0;i<6;i++)for(const s of[-.56,.56])tooth(.12+i*.14,s,.24,.05);
  // eyes, set in the flesh inside each jaw: they only see you when it opens
  for(const[u,s,z]of q?[[.2,0,.17],[.42,.12,.135],[.60,-.08,.10],[.36,-.26,.075],[.18,.32,.08]]:[[.3,0,.2]]){const a=az+s*wd(u),R=Rr(u)*.70,c=pol(a,R,zz(u)),C=cos(a),S=sin(a);grid(k,(u,v)=>{const A=u*PI*.62,B=v*TAU,x=sin(A)*cos(B)*z,y=sin(A)*sin(B)*z,w=cos(A)*z;return[c[0]-C*w-S*x,c[1]-S*w+C*x,c[2]+y]},q?5:3,q?10:6,true,{...o,m:3,L:u=>u,w:()=>u})
   if(q)grid(k,(U,v)=>{const A=U*TAU,B=v*TAU,h=z*(1.0+.28*cos(A)),x=cos(B)*h,y=sin(B)*h*.8,w=z*.28*sin(A)+z*.25;return[c[0]-C*w-S*x,c[1]-S*w+C*x,c[2]+y]},4,10,true,{...o,m:4,L:()=>.05,w:()=>u})}
  // the great fang at the tip, and hooks along the back of the jaw
  const t=pol(az,Rr(1),zz(1)-.05);bone(k,[t,[t[0]*1.25,t[1]*1.25,t[2]+.24],[t[0]*-.6,t[1]*-.6,t[2]+.5]],u=>.12*(1-u)**.7,q?5:3,q?5:3,{...o,L:u=>.3+.7*u,w:()=>1});
  for(let i=0;i<(q?5:2);i++){const u=.08+i*(q?.17:.35),p=pol(az,Rr(u)*1.1,zz(u)),l=.46-.06*i;bone(k,[p,pol(az,Rr(u)*1.1+l*.7,zz(u)-.06),pol(az,Rr(u)*1.1+l,zz(u)-.42)],u=>.085*(1-u)**.8,q?3:2,q?4:3,{...o,L:u=>.1+.7*u,w:()=>u})}
  for(const s of q?[-1,1]:[])bone(k,[pol(az+s*.2,1.06,.0),pol(az+s*.25,1.2,.5),pol(az+s*.2,Rr(.5)*1.12,1.1)],u=>.06*sin((u*.9+.08)*PI),5,4,{...o,L:()=>.2,w:u=>u*.5})}
 // horns that sweep back, and a frill of blades between them
 const H=q?[[.12,1.7],[.62,2.1],[1.02,1.5],[-.28,1.1],[-.8,.9]]:[[.4,1.6],[-.5,.9]];
 for(const[a0,l]of H)for(const x of[-1,1]){const a=x>0?a0:PI-a0,b=pol(a,.98,-.15);bone(k,[b,pol(a,1.35,-.3-l*.12),pol(a+x*.1,1.5+l*.12,-.3-l*.6),pol(a+x*.28,1.42+l*.34,-.1-l)],u=>.17*(1-u)**.7*(1+.12*sin(u*40)),q?11:4,q?6:3,{L:u=>.05+.6*u*u,fl:.75})}
 if(q)for(let i=0;i<22;i++){const a=(i+.5)/22*TAU;bone(k,[pol(a,.92,-.45),pol(a,1.2,-.62),pol(a,1.38+.1*(i%2),-1.05)],u=>.085*(1-u)**.8,3,3,{L:u=>.1+.4*u})}
 // eyes: rows of small lidless ones between the jaws. They are sunk in sockets
 const eye=(a,r,z,s)=>{const c=pol(a,r,z);grid(k,(u,v)=>{const A=u*PI*.62,B=v*TAU,x=[sin(A)*cos(B)*s,sin(A)*sin(B)*s,cos(A)*s],C=cos(a),S=sin(a);const y=x[0]*.75+x[2]*.65,w=x[2]*.75-x[0]*.65;return[c[0]+C*y-S*x[1],c[1]+S*y+C*x[1],c[2]+w]},q?5:3,q?9:6,true,{m:3,L:u=>u});if(q)bone(k,[pol(a-s*1.3,r+.0,z+s*.1),pol(a-s*.7,r+s*.8,z-s*.25),pol(a+s*.7,r+s*.8,z-s*.25),pol(a+s*1.3,r,z+s*.1)],u=>s*.34*sin((u*.94+.03)*PI)**.6,5,4,{L:()=>.1})};
 for(const x of[-1,1]){const f=a=>x>0?a:PI-a;eye(f(.0),1.0,-.0,.17);if(q){eye(f(.24),1.03,-.2,.12);eye(f(-.24),1.03,-.2,.10);eye(f(.05),1.03,-.42,.08);eye(f(1.42),1.0,-.05,.11);eye(f(1.36),1.0,-.32,.07)}}
 return geom(k)}

/* ---------- shaders ---------- */
const FS=`varying vec4 vM;varying vec3 vN,vP,vO;varying vec3 vG;uniform float uSt,uO,uRg;${GLSL_LIT}
vec3 pal(float s){return mix(vec3(.45),hue2(uHue+s/3.),.92);}
vec3 lamp(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){L=normalize(L);float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*(rim*(d*2.3+.03)+d*d*.018)+(C*.7+.15)*s*g;}
void main(){float k=vM.x+.5,L=vM.y;vec3 V=normalize(-vP),F=normalize(cross(dFdx(vP),dFdy(vP))),N=normalize(vN);if(dot(N,F)<0.)N=-N;
 vec3 M0=N;vec3 q=vO;float near=clamp(1.25+vP.z*.011,.25,1.);
 vec3 g=vec3(cos(q.x*5.)*sin(q.y*5.3+q.z*4.),cos(q.y*5.)*sin(q.z*5.+q.x*4.7),cos(q.z*5.6)*sin(q.x*5.+q.y*4.));
 vec3 g2=vec3(sin(q.x*17.+g.y*3.),sin(q.y*15.+g.z*3.),sin(q.z*19.+g.x*3.));
 if(k<1.)N=normalize(N+(g*.3+g2*.12)*near);else if(k<2.)N=normalize(mix(N,F,.45)+(g*.10+g2*.09)*near);else if(k<3.)N=normalize(N+g*.12*near);
 float nv=max(dot(N,V),0.),rim=pow(1.-max(0.,dot(M0,V)),3.7);
 vec3 A=lamp(pal(0.),vec3(-1.2,.35,-.15),N,V,rim,.5)+lamp(pal(1.),vec3(1.2,.2,-.1),N,V,rim,.45)+lamp(mix(pal(2.),vec3(.45,.6,1.),.35),vec3(.1,1.3,-.5),N,V,rim*.42,.4),c;
 float key=pow(max(dot(N,normalize(vec3(-.25,.8,.5))),0.),1.6);
 float run=vG.x; // the bass that is passing through here now
 vec3 lit=mix(pal(vG.y*.4),vec3(1.,.55,.3),smoothstep(.75,1.4,run)*.6);
 float crk=abs(sin(q.x*3.1+sin(q.y*4.3)*1.6)+sin(q.z*3.7+q.y*2.9+sin(q.x*5.1))),w=smoothstep(.02+.10*uRg,0.,crk)*uRg;
 vec3 hot=mix(vec3(1.,.10,.03),vec3(1.,.62,.25),run*.6);
 if(k<1.){float v=pow(1.-abs(sin(q.x*2.6+g.y*1.7+sin(q.z*3.+q.y*2.)*1.3)),4.);c=vec3(.012,.008,.013)+vec3(.05,.022,.03)*key+A*.5+lit*(.02+run*run*1.3)*(.16+v);c+=hot*vG.z*(.07+.75*v+run*.22);}
 else if(k<2.){float ed=smoothstep(.80,.97,L),pit=.55+.45*g.x*g.y;c=vec3(.010,.011,.016)+vec3(.055,.068,.10)*key*key*pit*(.4+.6*L)+A*.8+vec3(.4,.46,.6)*ed*(.01+key*.12);
  c*=.72+.28*smoothstep(-.2,.6,g2.x*g2.z+.4);c+=lit*ed*run*.35;c+=hot*w*(.35+run*.9);}
 else if(k<3.){vec3 b=mix(vec3(.045,.035,.04),vec3(.46,.41,.37),smoothstep(.15,1.,L));c=b*(.045+key*.75)*(.72+.28*sin(L*46.+g.x*2.))+A*.55;c+=lit*run*.10*(1.-L)+hot*vG.z*.5*(1.-L)*(1.-L);}
 else if(k<4.){float s=abs(vN.x-.1*sin(uT*.7)),pu=smoothstep(.05,.13,s);vec3 P=mix(vec3(1.,.72,.25),vec3(1.,.12,.05),smoothstep(.1,.75,L));c=P*pu*(.55+.35*uBeat)*(1.-smoothstep(.72,1.,L)*.85)+pow(max(dot(N,normalize(vec3(-.3,.7,.6))),0.),60.)*.7;}
 else{float r=.5+.5*sin(L*34.-uT*3.+g.y*2.),de=smoothstep(.1,1.,L);c=vec3(.035,.006,.012)*(1.+2.*key)+A*.4+hue2(uHue*.3+.93)*de*de*(.18+uO*1.1+uBeat*.2)*(.3+.7*r)+vec3(1.,.75,.4)*pow(de,5.)*uO*.9+pow(max(dot(N,normalize(vec3(.2,.8,.5))),0.),26.)*vec3(.4,.25,.28);}
 c+=shotL(vP,N)*(.12+rim*.5);c=mix(c,vec3(.9,.35,.3)*(.25+rim),uHurt*.35);float fog=smoothstep(-62.,-150.,vP.z);c=mix(c,pal(0.)*.035+vec3(.01,.01,.02),fog*.75);gl_FragColor=vec4(c,1.);}`;
const SPIN=`vec3 lwR(vec3 p,vec3 k,float a){float c=cos(a);return p*c+cross(k,p)*sin(a)+k*dot(k,p)*(1.-c);}float lwH(float x){return fract(sin(x*91.7)*4375.5);}`;
// The curve: uC = point and bass, uN = the way its back faces and its radius
const segVS=n=>`attribute vec4 aM;attribute vec2 aI;uniform vec4 uC[${n}],uN[${n}];uniform float uT,uBeat,uSg,uSh,uW,uD,uLeg;varying vec4 vM;varying vec3 vN,vP,vO;varying vec3 vG;${SPIN}
void main(){float s0=clamp((aI.x+.3)/uSg,0.,1.);float s=(aI.x+position.z/${LZ}+uSh*smoothstep(0.,.2,s0)*(1.-smoothstep(.9,1.,s0)))/uSg;float x=clamp(s,0.,.9999)*${(n-1).toFixed(1)},f=fract(x);int i=int(x);
 vec4 a=uC[i>0?i-1:0],b=uC[i],c=uC[i+1],e=uC[i+2<${n}?i+2:${n-1}],na=mix(uN[i],uN[i+1],f);
 vec3 P=.5*(2.*b.xyz+(c.xyz-a.xyz)*f+(2.*a.xyz-5.*b.xyz+4.*c.xyz-e.xyz)*f*f+(3.*b.xyz-a.xyz-3.*c.xyz+e.xyz)*f*f*f),T=normalize(.5*((c.xyz-a.xyz)+2.*(2.*a.xyz-5.*b.xyz+4.*c.xyz-e.xyz)*f+3.*(3.*b.xyz-a.xyz-3.*c.xyz+e.xyz)*f*f)+vec3(0.,0.,1e-4));
 vec3 U=normalize(na.xyz-T*dot(na.xyz,T)),B=cross(U,T);float R=na.w,run=mix(b.w,c.w,f),h=lwH(aI.x+aI.y);vec3 p=position,n=normal;float ty=aM.z;
 float gone=0.;
 if(ty>2.5&&ty<3.5){float l=.85+.5*h;p.xy=mix(p.xy,p.xy*l,aM.w);p.x*=1.+uLeg*.45*aM.w;p.z+=(sin(aI.x*.75-uT*3.4)*.42+.2*run)*aM.w*aM.w;p.x+=sign(p.x)*cos(aI.x*.75-uT*3.4)*.12*aM.w;}
 else if(ty>3.5){float l=(mod(aI.x,4.)<.5?1.55:.75)+uLeg*.25+run*.14;p.xy*=mix(1.,l,smoothstep(.9,1.7,length(p.xy)));}
 else if(ty<.5)p.xy*=1.+run*.07;
 else p.xy*=1.+run*.05+uBeat*.012;
 if(ty>.5&&ty<2.5){float th=lwH(aI.x*1.7+(ty<1.5?0.:3.+sign(position.x)));gone=clamp((uW-th)*7.,0.,1.);p.xy*=1.+gone*2.6;p*=1.-gone*gone;p.z+=gone*(h-.5)*3.;}
 float open=smoothstep(0.,.14,uW-lwH(aI.x*1.7))*(1.-aM.x*.0);
 vec3 r=(U*p.y+B*p.x)*R;vN=U*n.y+B*n.x+T*n.z;
 // it dies from the tail up: every ring lets go, tumbles and burns out
 float t=clamp(uD*2.3-(1.-s0)*.95-h*.25,0.,1.);if(t>0.){vec3 k=normalize(vec3(h-.5,lwH(h)-.5,lwH(h+2.)-.4));vec3 z=T*(p.z-.3)*R;r=lwR(r+z,k,t*(4.+5.*h))*(1.-t*t*t)-z;vN=lwR(vN,k,t*(4.+5.*h));P+=k*t*16.+vec3(0.,5.*t-24.*t*t,8.*t);}
 vec4 m=modelViewMatrix*vec4(P+r,1.);vP=m.xyz;vN=(viewMatrix*vec4(vN,0.)).xyz;vO=vec3(position.xy*2.,position.z*2.+aI.x*1.9);vM=aM;vG=vec3(run+t*1.4,s*6.,max(open*.8,t*1.3));gl_Position=projectionMatrix*m;}`;
const headVS=`attribute vec4 aM;attribute vec3 aP;uniform float uT,uBeat,uO,uD,uRun;varying vec4 vM;varying vec3 vN,vP,vO;varying vec3 vG;${SPIN}
void main(){vec3 p=position,n=normal;vO=position*2.4;float D=smoothstep(.45,1.,uD);
 if(aM.z>4.5){vec3 k=normalize(vec3(-aP.y,aP.x,0.));float w=aM.w,id=aP.x*2.+aP.y,a=(uO*(1.12-.62*w)+.04*sin(uT*1.3+id*2.)*(1.-uO)+uBeat*.05+.05*uO*sin(uT*9.+id*3.+w*2.));p=aP+lwR(p-aP,k,a);n=lwR(n,k,a);
  vec3 o=normalize(vec3(aP.xy,.35));p=mix(p,aP+lwR(p-aP,o,D*4.*sign(id)),step(.001,D))+o*D*4.5+vec3(0.,-3.*D*D,0.);}
 else p+=normalize(p+.001)*D*D*1.2;
 p*=1.-D*D*D*.9;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;vN=normalMatrix*n;vM=aM;vG=vec3(uRun+D,0.,D);gl_Position=projectionMatrix*m;}`;

/* ---------- parts ---------- */
let G1,G2,H1,H2,PT;
const setup=()=>{if(G1)return;G1=segment(1);G2=segment(0);H1=head(1);H2=head(0);PT=[segment,head]};
const inst=(g,n)=>{const o=new THREE.InstancedBufferGeometry();for(const k of['position','normal','aM'])o.setAttribute(k,g.attributes[k]);o.index=g.index;const a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=i;a[i*2+1]=random()*40}o.setAttribute('aI',new THREE.InstancedBufferAttribute(a,2));o.instanceCount=n;return o};
const free=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o};
// one length of body with its own curve. n control points, max segments
function body(n,g,max,sh){const vec=()=>Array.from({length:n},()=>new THREE.Vector4()),u={...common(),...sh,uC:{value:vec()},uN:{value:vec()},uSg:{value:max},uSh:{value:0},uW:{value:0},uD:{value:0},uLeg:{value:0},uO:{value:0}};
 const m=mat({side:THREE.DoubleSide,uniforms:u,vertexShader:segVS(n),fragmentShader:FS}),geo=inst(g,max);return{o:free(geo,m),u,n,geo,max}}
function headM(g,sh){const u={...common(),...sh,uO:{value:0},uD:{value:0},uRun:{value:0}};return{o:free(g,mat({side:THREE.DoubleSide,uniforms:u,vertexShader:headVS,fragmentShader:FS})),u}}
// lay a body along way points: it keeps its length, so the coils behind pull through when the head darts out. base: the origin of the points
const S=[],vA=V3(),vB=V3(),vT=V3(),vU=V3(),vF=V3();
function lay(b,W,len,rad,runAt,base){const N=W.length,D=9;let n=0,L=0;
 for(let i=0;i<N-1;i++)for(let j=0;j<D+(i==N-2);j++){const f=j/D,a=W[max(0,i-1)],p=W[i],c=W[i+1],e=W[min(N-1,i+2)],q=S[n]||(S[n]=[0,0,0,0]);for(let k=0;k<3;k++)q[k]=.5*(2*p[k]+(c[k]-a[k])*f+(2*a[k]-5*p[k]+4*c[k]-e[k])*f*f+(3*p[k]-a[k]-3*c[k]+e[k])*f*f*f);if(n)L+=hypot(q[0]-S[n-1][0],q[1]-S[n-1][1],q[2]-S[n-1][2]);q[3]=L;n++}
 const T=len?min(len,L):L,C=b.u.uC.value,M2=b.u.uN.value;let j=1;
 for(let i=0;i<b.n;i++){const s=T*i/(b.n-1);while(j<n-1&&S[j][3]<s)j++;const p=S[j-1],q=S[j],f=clamp((s-p[3])/max(1e-5,q[3]-p[3]));C[i].set(lerp(p[0],q[0],f)-base.x,lerp(p[1],q[1],f)-base.y,lerp(p[2],q[2],f)-base.z,runAt(i/(b.n-1)))}
 vU.set(0,1,0);for(let i=0;i<b.n;i++){const a=C[max(0,i-1)],c=C[min(b.n-1,i+1)];vT.set(c.x-a.x,c.y-a.y,c.z-a.z).normalize();vU.addScaledVector(vT,-vU.dot(vT)).normalize();M2[i].set(vU.x,vU.y,vU.z,rad(i/(b.n-1),T*i/(b.n-1)))}return T}
const turn=(o,f,roll)=>{vB.set(sin(roll),cos(roll),0);vA.crossVectors(vB,f).normalize();vB.crossVectors(f,vA);const e=o.matrix.elements;o.matrixAutoUpdate=false;return[vA,vB,e]};
const put=(o,x,y,z,s,f,roll)=>{const[a,b,e]=turn(o,f,roll);e[0]=a.x*s;e[1]=a.y*s;e[2]=a.z*s;e[4]=b.x*s;e[5]=b.y*s;e[6]=b.z*s;e[8]=f.x*s;e[9]=f.y*s;e[10]=f.z*s;e[12]=x;e[13]=y;e[14]=z;o.matrixWorldNeedsUpdate=true};

function build(){
 setup();const obj=new THREE.Group(),sh={uSt:{value:1},uRg:{value:0},uHue:{value:0},uHurt:{value:0}},main=body(NP,G1,SEG,sh),skull=headM(H1,sh);obj.add(main.o,skull.o);
 // four lesser heads on long necks, and two tails
 const heads=Array.from({length:4},(_,i)=>{const b=body(NL2,G2,44,sh),h=headM(H2,sh);obj.add(b.o,h.o);return{b,h,i,s:null,v:0,p:[0,0,0],o:0}}),tails=[0,1].map(()=>{const b=body(NL2,G2,44,sh);obj.add(b.o);return{b,s:null}});
 // light: the haze behind it, and the glow in each mouth
 const gl={uG:{value:Array.from({length:6},()=>new THREE.Vector4())},uK:{value:new Float32Array(6)}},gg=instanced(new THREE.PlaneGeometry(2,2),6,i=>[i],1);
 const glow=free(gg,mat({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...common(),...gl,uHue:sh.uHue},vertexShader:`attribute float aI;uniform vec4 uG[6];uniform float uK[6];varying vec2 vU;varying vec2 vK;void main(){int i=int(aI+.5);vec4 g=uG[i];vU=position.xy;vK=vec2(uK[i],aI);vec4 m=modelViewMatrix*vec4(g.xyz,1.);m.xy+=position.xy*g.w*(aI<.5?vec2(1.7,.8):vec2(1.));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec2 vU,vK;${GLSL_LIT}void main(){float r=length(vU),d=max(0.,1.-r);vec3 c;if(vK.y<.5){float a=atan(vU.y,vU.x),n=.6+.4*sin(a*5.+sin(r*9.-uT*.5)*1.6+uT*.13)*sin(a*3.-uT*.2+r*4.);c=mix(hue2(uHue+.33*vU.x),hue2(uHue+.5),.3)*d*d*n*(.32+uBass*.30);}else c=(vec3(.45,1.,.2)*d*d*.7+vec3(1.,.95,.6)*pow(d,6.)*.8);gl_FragColor=vec4(c*vK.x,1.);}`}));glow.renderOrder=0;obj.add(glow);
 // venom that runs from the mouth to the start of a beam
 const su={uA:{value:V3()},uB:{value:Array.from({length:3},()=>new THREE.Vector4())}},spit=free(instanced(new THREE.PlaneGeometry(2,1,1,8).translate(0,.5,0),3,i=>[i],1),mat({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...common(),...su},vertexShader:`attribute float aI;uniform vec3 uA;uniform vec4 uB[3];uniform float uT;varying vec3 vU;void main(){vec4 b=uB[int(aI+.5)];float k=position.y;vec3 p=mix(uA,b.xyz,k);p.y+=sin(k*3.14)*1.5;vec4 m=modelViewMatrix*vec4(p,1.),d=modelViewMatrix*vec4(b.xyz-uA,0.);vec2 n=normalize(vec2(-d.y,d.x)+1e-4);m.xy+=n*position.x*(.35+.75*k)*(1.+.25*sin(k*20.-uT*40.));vU=vec3(position.x,k,b.w);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 vU;uniform float uT;void main(){float s=1.-abs(vU.x),n=.6+.4*sin(vU.y*26.-uT*45.+vU.x*3.);gl_FragColor=vec4((vec3(.4,1.,.15)*s*s*n+vec3(1.,1.,.8)*pow(s,6.)*.7)*vU.z,1.);}`}));spit.renderOrder=3;obj.add(spit);
 // carrion flies: small winged things that live on it and circle
 const fly=free(instanced(new THREE.OctahedronGeometry(1,0),70,()=>[random(),random(),random(),random()],4),mat({uniforms:{...common(),...sh},vertexShader:`attribute vec4 aI;uniform float uT,uBeat;varying vec3 vP;varying vec3 vO;void main(){float a=aI.x*6.2832+uT*(.16+.3*aI.y)*(aI.z>.5?1.:-1.),R=8.+aI.w*24.,f=sin(uT*(7.+6.*aI.y)+aI.x*30.);vec3 p=position*vec3(.75,.05,.17);p.y+=abs(p.x)*f*.8;p*=.45+.75*aI.z;p=vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));p+=vec3(cos(a)*R,(aI.y-.5)*17.+sin(a*3.+aI.x*9.)*2.5+uBeat*.3,sin(a)*R*.75-6.);vO=position;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 vP;varying vec3 vO;${GLSL_LIT}void main(){${FACE}vec3 c=rgbLit(n,v,uHue,vec3(.01))*.4;gl_FragColor=vec4(c+vec3(1.,.2,.08)*smoothstep(.75,1.,vO.z)*1.2,1.);}`}));obj.add(fly);
 const st={e:0,T:-9,h:[0,9,-43],m:0,o:.1,hs:1,run:new Float32Array(96),rt:0,look:V3(0,0,1),w:0,rg:0,ch:0,far:0,leg:0};
 const bass=k=>{const x=k*62,i=floor(x);return lerp(st.run[i],st.run[i+1],x-i)};

 return{obj,update(t,beat,hue,hurt,e){
  const now=T,fresh=e&&e!==st.e||now-st.T>1.5,dt=fresh?1:clamp(now-st.T,0,.25);st.T=now;if(e)st.e=e;const B=e||{st:[],stage:1,dying:0,shift:0,u:0},L=B.st||[],k1=r=>1-Math.exp(-dt*r),ph=G.ph,A=obj.position,D=B.dying||0,stg=B.stage||1,far=DEPTH*1.1;
  obj.rotation.set(0,0,0);if(fresh){st.h=[A.x,A.y,A.z+12];st.w=0;for(const h of heads){h.s=null;h.v=0}for(const h of tails)h.s=null}
  sh.uHue.value=hue/360;sh.uHurt.value=clamp(hurt||0);sh.uSt.value=stg;
  // the bassline runs from the head to the tail, one step each 1/40 s
  st.rt+=dt*40;while(st.rt>1){st.rt--;st.run.copyWithin(1,0);st.run[0]=clamp(M.bass*M.bass*.7+M.pulse**2*1.0-.12+(B.shift>0?.7:0),0,1.5)}
  st.w=lerp(st.w,[0,0,.34,.7][stg]||.7,k1(1.6));st.rg=lerp(st.rg,[0,.12,.55,1][stg]||1,k1(1.5));sh.uRg.value=st.rg;const calm=t*(.8+.15*stg);

  // ---- the head: what is it doing?
  const P=s=>ph-s.b-s.delay-s.warn-s.fly; // beats since the blow landed
  const big=L.find(s=>s.lw=='main'&&s.p>=0&&P(s)<s.hold*1.8),ven=L.find(s=>s.lw=='ven'&&s.p>=0&&s.p<2.2),any=L.find(s=>s.p>=0&&s.p<1);
  let hx=A.x+sin(calm*.31)*3.2,hy=A.y-3.4+sin(calm*.47)*.9+beat*.25,hz=A.z+15+sin(calm*.23)*2,op=.42+.09*stg+.16*sin(t*.9)+beat*.05,m=0,hs=1,lx=surf(G.u*SPAN,0)[0]*.8,rate=2.6;
  if(B.shift>0){op=1.05;hy+=.6+sin(t*31)*.25;hx+=sin(t*37)*.3;hz-=2}
  if(ven){lx=surf(ven.u*SPAN,0)[0];op=lerp(.35,1.0,sm(0,.8,ven.p));hz-=3*sm(0,1,ven.p)-(ven.p>1?4:0);st.ch=lerp(st.ch,ven.p>1?1.5:.9*ven.p,k1(9))}else st.ch=lerp(st.ch,0,k1(6));
  if(big){const p=big.p,g=clamp(p-1),b=P(big)/big.hold;lx=surf(big.u*SPAN,0)[0];
   if(p<1){const c=sm(0,1,p);hx=lerp(hx,A.x+lx*1.3,c);hy+=3.2*c;hz-=10*c;op=lerp(op,.95,sm(.3,1,p));hx+=sin(t*43)*.18*c;rate=5}
   else{const d=lerp(-A.z-6,2.2,g**1.15),r=road(big.u*SPAN,2.45,d);m=sm(0,.4,g);hx=lerp(A.x+lx*1.3,r[0],m);hy=lerp(A.y+3.6,r[1],m);hz=-d;hs=lerp(1,.56,sm(0,.8,g));op=g<.86?1.02:lerp(1.02,.12,sm(.86,1,g));rate=60;
    if(b>0){const q=sm(.4,1.6,b);hy+=q*9;hz-=q*30;m=1-q*.6;hs=lerp(.56,.9,q);op=.12+.3*q}}}
  if(D){op=.6+.5*sin(t*23)*(1-D)+D*.4;hy+=1.2*sm(0,.4,D)-13*sm(.5,1,D);hx+=sin(t*17)*1.6*(1-D);rate=9}
  const q=k1(rate);st.h[0]=lerp(st.h[0],hx,q);st.h[1]=lerp(st.h[1],hy,q);st.h[2]=lerp(st.h[2],hz,q);st.m=lerp(st.m,m,k1(rate>50?60:5));st.hs=lerp(st.hs,hs,k1(rate>50?60:4));st.o=lerp(st.o,op,k1(big&&big.p>1.8?40:7));
  const[x,y,z]=st.h;vF.set(lerp(lx,x+(road(0,0,max(0,-z-8))[0]-road(0,0,-z)[0]),st.m)-x,lerp(1.5-y,-.6,st.m),lerp(-z,9,st.m)).normalize();vF.x+=sin(calm*.6)*.10*(1-st.m);vF.y+=sin(calm*.83)*.05;st.look.lerp(vF.normalize(),k1(7)).normalize();const f=st.look;
  const HSs=HS*st.hs*(1+beat*.012);put(skull.o,x-A.x,y-A.y,z-A.z,HSs,f,sin(calm*.39)*.22*(1-st.m)+(D?sin(t*9)*.4*D:0));skull.u.uO.value=st.o;skull.u.uD.value=D;skull.u.uRun.value=st.run[2];

  // ---- the coils: down one side of the road, under it, up the other side and away. All of it breathes and slides
  const w1=(a,b)=>sin(calm*.42+a)*b,R=(dx,dy,dz,a)=>[A.x+dx+w1(a,2.2),A.y+dy+w1(a*1.7+2,1.5),A.z+dz+w1(a*.9+4,2)],c=1+beat*.012+(any?.03:0),W=[[x-f.x*HSs*.35,y-f.y*HSs*.35,z-f.z*HSs*.35],[x-f.x*HSs*1.7,y-f.y*HSs*1.7+.3,z-f.z*HSs*1.7]],N=R(6,6.5,-9,.3);
  for(const g of[.36,.7]){const d=lerp(-z,-N[2],g),r=road((big?.u||0)*SPAN*(1-g),2.6+6*g*g,d);W.push([lerp(lerp(x,N[0],g)+(g<.5?-4.2:1)+w1(g*4,1),r[0],st.m),lerp(lerp(y,N[1],g)+2.2+w1(g*3+1,.6),r[1],st.m),lerp(lerp(z,N[2],g),-d,st.m)])}
  W.push(N,R(17*c,5.5,-8,1),R(27*c,-1.5,2,2),R(27*c,-12,13,3),R(14,-20,15,3.7),R(-5,-22,10,4.2),R(-21*c,-16,9,5),R(-29*c,-5,3,6),R(-25*c,5,-8,7),R(-12,9.5,-19,8),R(6,8,-27,9),R(22,1,-31,10),R(33,-6,-36,11),R(47,-3,-48,12));
  lay(main,W,LEN,(k,s)=>RAD*lerp(.62*st.hs+.02,1,sm(2,24,s))*(1-.93*sm(.62,1,k))*(1+.07*bass(k)),bass,A);
  main.u.uSh.value=sin(calm*.37)*2.2;main.u.uW.value=st.w;main.u.uD.value=D;st.leg=lerp(st.leg,(stg-1)*.4+(any?.3:0),k1(3));main.u.uLeg.value=st.leg;

  // ---- lesser heads: they hang round the great head from stage 2 on, and dart down lanes
  for(const h of heads)if(h.s&&(!L.includes(h.s)||h.s.dead))h.s=null;
  for(const s of L)if(s.lw=='sub'&&s.p>=.35&&!s.nk){const c=heads.filter(h=>!h.s).sort((a,b)=>abs((a.i%2?1:-1)*.6-s.u)-abs((b.i%2?1:-1)*.6-s.u))[0];if(c){c.s=s;s.nk=1}}
  heads.forEach((h,i)=>{const sd=i%2?1:-1,hi=i<2,idle=!D&&(stg>2||stg>1&&hi),s=h.s;let tx=A.x+sd*(hi?10.5:15.5)+sin(calm*.6+i*2)*1.6,ty=A.y+(hi?.6:-5.6)+sin(calm*.8+i*1.7)*1.2+beat*.3,tz=A.z+(hi?7:13),sc=1.75,on=idle||s?1:0,o=.35+.2*sin(t*1.7+i*2),m2=0,r=3.4,hx=0;
   if(s){const g=clamp(s.p-1),b=P(s)/s.hold;if(s.p<1){ty+=2;tz-=3;o=.9;tx=lerp(tx,A.x+s.u*8,.5)}else{const d=lerp(-tz-3,1.3,g**1.1),p=road(s.u*SPAN,.95,d);m2=sm(0,.35,g);tx=lerp(lerp(tx,A.x+s.u*8,.5),p[0],m2);ty=lerp(ty+2,p[1],m2);tz=-d;sc=lerp(1.75,.86,sm(0,.8,g));o=g<.85?1:.1;r=60;if(b>0){const q=sm(.5,1.8,b);ty+=q*7;tz-=q*26;sc=lerp(.86,1.4,q);m2=1-q*.7}}}
   h.v=lerp(h.v,on,k1(on?2.5:4));const vis=h.v>.02;h.b.o.visible=h.h.o.visible=vis;if(!vis){h.p=[A.x+sd*3,A.y+3,A.z-6];h.m=0;return}
   const q=k1(r);h.p[0]=lerp(h.p[0],tx,q);h.p[1]=lerp(h.p[1],ty,q);h.p[2]=lerp(h.p[2],tz,q);h.m=lerp(h.m||0,m2,q);h.sc=lerp(h.sc||sc,sc,q);h.o=lerp(h.o,o,k1(14));const[a,b,c]=h.p,S2=h.sc*h.v;
   vF.set(lerp(lx*.8-a,0,h.m)+sin(calm+i)*2*(1-h.m),lerp(1-b,-.4,h.m),lerp(-c,9,h.m)).normalize();put(h.h.o,a-A.x,b-A.y,c-A.z,S2,vF,sin(calm*.7+i)*.4*(1-h.m));h.h.u.uO.value=h.o;h.h.u.uD.value=D;h.h.u.uRun.value=st.run[4];
   const Z=[A.x+sd*6+w1(1,1),A.y+4,A.z-10],Q=[[a-vF.x*S2*.35,b-vF.y*S2*.35,c-vF.z*S2*.35],[a-vF.x*S2*1.6,b-vF.y*S2*1.6,c-vF.z*S2*1.6]];
   for(const g of[.3,.55,.8]){const d=lerp(-c,-Z[2],g),p=road((s?.u||0)*SPAN,1.1+7*g**3,d);Q.push([lerp(lerp(a,Z[0],g)+sd*3*sin(g*PI)+w1(i+g*5,.9),p[0]+sin(g*9+t*5)*.35,h.m),lerp(lerp(b,Z[1],g)-2.2*sin(g*TAU),p[1],h.m),-d])}Q.push(Z);
   const len=lay(h.b,Q,0,k=>.56*S2*(1+.35*k),k=>st.run[4+floor(k*22)],A);h.b.geo.instanceCount=h.b.u.uSg.value=clamp(floor(len/1.45),9,h.b.max);h.b.u.uW.value=st.w*.6;h.b.u.uD.value=D;h.b.u.uLeg.value=.4});

  // ---- tails: the end of the body, laid down a whole lane, which then sweeps
  for(const h of tails)if(h.s&&(!L.includes(h.s)||h.s.dead))h.s=null;for(const s of L)if(s.lw=='tail'&&s.p>=1&&!s.nk){const c=tails.find(h=>!h.s);if(c){c.s=s;s.nk=1}}
  for(const h of tails){const s=h.s;h.b.o.visible=!!s&&!D;if(!s)continue;const g=clamp(s.p-1),b=max(0,P(s)/s.hold),up=sm(1,1.8,b),d0=lerp(far,-2,g),ux=s.x??s.u,sd=s.u>0?1:-1,sw=s.u1==s.u?0:sm(0,.2,b)*(1-sm(.8,1,b)),Q=[];
   for(let i=0;i<6;i++){const g=i/5,d=lerp(d0,far+4,g),lag=clamp(ux+(s.u-s.u1)*.22*sw*(.4+g),-1.3,1.3),p=road(lag*SPAN+.25*sin(g*13-t*6)*g,.85+(i?0:.5)+1.8*g**4+up*9*(1-.5*g)+.25*sin(g*8+t*8),d);Q.push([p[0],p[1],-d])}
   Q.push([A.x+sd*10,A.y-1,A.z-9],[A.x+sd*18,A.y-5,A.z-16]);const len=lay(h.b,Q,0,k=>.06+.72*sm(0,.16,k)+.9*k*k,k=>st.run[4+floor(k*22)]+.25,A);h.b.geo.instanceCount=h.b.u.uSg.value=clamp(floor(len/1.6),10,h.b.max);h.b.u.uLeg.value=1;h.b.u.uW.value=st.w*.5}

  // ---- light and venom
  const g=gl.uG.value,kk=gl.uK.value,mz=1.2*HSs;g[0].set(0,-1,-34,46);kk[0]=(1+.25*stg)*(1-D*.6)+D*(1-D)*6;const mx=x-A.x+f.x*mz,my=y-A.y+f.y*mz,mw=z-A.z+f.z*mz;g[1].set(mx,my,mw,4+st.ch*3);kk[1]=st.ch*.75;for(let i=0;i<4;i++)kk[i+2]=0;
  let n=0,on=false;for(const s of L)if(s.lw=='ven'&&s.p>1&&n<3){const a=P(s)/s.hold,r=road(s.u*SPAN,.8,far*.97),v=sm(1,1.12,s.p)*(1-sm(1,1.6,a));su.uB.value[n++].set(r[0]-A.x,r[1]-A.y,-far*.97-A.z,v);on=on||v>.01}
  for(;n<3;n++)su.uB.value[n].w=0;su.uA.value.set(mx,my,mw);spit.visible=on;fly.visible=D<.8;
 }}}

/* A row of the wyrm's own spines that tears down the road. It is as wide as its strike. */
let SG,SM;function spines(){
 if(!SG){const k=bag();bone(k,[[0,-.3,0],[0,.5,-.08],[0,1.05,.12],[0,1.5,.5]],u=>.2*(1-u)**.7*(1+.08*sin(u*40)),6,5,{L:u=>.05+.95*u,fl:.7});SG=geom(k)}
 const u={...common(),uSt:{value:1},uRg:{value:0},uO:{value:0},uX:{value:new THREE.Vector4()}},m=mat({side:THREE.DoubleSide,uniforms:u,vertexShader:`attribute vec4 aM;attribute vec2 aI;uniform vec4 uX;uniform float uT;varying vec4 vM;varying vec3 vN,vP,vO,vG;${SPIN}
 void main(){float n=uX.y,row=mod(aI.x,3.),j=floor(aI.x/3.),c=ceil(n/3.),h=lwH(aI.x+aI.y),x=((j+.5+(h-.5)*.7)/c*2.-1.)*(uX.x-.12);float a=x/16.;vec3 p=position*vec3(1.,1.+.5*h-.22*row,1.)*(1.35-.15*row);float l=(h-.5)*.7;p.xy=mat2(cos(l),sin(l),-sin(l),cos(l))*p.xy;
 p.y-=(1.-uX.z)*2.2+.35*(.5+.5*sin(uT*17.+aI.x*2.1));p.y+=16.-cos(a)*16.;p.x+=sin(a)*16.;p.z-=row*.85+h*.4;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;vN=normalMatrix*normal;vO=position*3.+aI.x;vM=aM;vG=vec3(.8,0.,1.6);gl_Position=projectionMatrix*m;}`,fragmentShader:FS}),g=inst(SG,45),o=free(g,m);
 return{obj:o,update(k,s,b){const w=s.w*SPAN*6,n=clamp(Math.ceil(w*2/.62),2,15)*3;g.instanceCount=n;u.uX.value.set(w,n,k<=1?sm(0,.15,k):1-sm(1.4,1.9,k),0);u.uHue.value=T*.05}}}

return{build,spines}})();

/* The fight. lw says which part of the body does it: main (the great head), sub (a lesser head), tail, ven (venom from the mouth). */
const LWs=(B,lw,o)=>strike(B,{lw,kind:lw=='ven'?'beam':'claw',hue:lw=='ven'?.27:.02,...o});
const LWgap=(B,g,k,o)=>strikeWall(B,g,.27-.05*min(1,k),{kind:'claw',head:LW.spines,hue:.06,warn:3.2,fly:1.3,...o});
titan({type:'wyrm',name:'The Longwyrm',line:'Its coils have closed round the road',h:9,vz:.82,grow:0,steady:.65,hw:.55,build:LW.build,move:(B,ph)=>sin(ph*PI/20)*.4,
 atk:[
 {n:'THE LUNGE',run(B,k){const u=clamp(lead(.2),-.55,.55);LWs(B,'main',{u,w:.46,warn:3.6,fly:1.2,hold:.5});if(k>.35)LWs(B,'sub',{u:u>0?-.72:.72,w:.17,delay:3.4,warn:2.4});if(k>.8)LWs(B,'sub',{u:u>0?.6:-.6,w:.17,delay:4.8,warn:2.4});return k>.35?8:6}},
 {n:'TAIL LASH',run(B,k){const d=G.u>0?1:-1;LWs(B,'tail',{u:d*.95,u1:-d*.12,w:.19,warn:3.2,hold:2.4});if(k>.5)LWs(B,'tail',{u:-d*.95,u1:d*.12,w:.19,delay:4,warn:3.2,hold:2.4});return k>.5?10:7}},
 {n:'VENOM',run(B,k){const s=random()<.5,a=[-.8,0,.8],b=[-.42,.42];[s?a:b,s?b:a,...(k>.6?[s?a:b]:[])].forEach((l,i)=>l.forEach(u=>LWs(B,'ven',{u,w:.17,delay:i*2.7,warn:3,hold:.6,tall:1.4})));return k>.6?11:8}},
 {n:'THE HUNT',run(B,k){const n=4+Math.round(k*3);B.lwC={n,s:B.stage};return n+3}},
 {n:'SPINES',run(B,k){let g=rnd(-.7,.7);const n=k>.7?3:B.stage>1||k>.3?2:1;for(let i=0;i<n;i++){LWgap(B,g,k,{delay:i*3.1});g=clamp(g+pick([-1,1])*rnd(.4,.75),-.75,.75)}return 5+n*2.6}},
 {n:'TWIN FANGS',from:2,run(B,k){const u=clamp(lane(),-.55,.55);for(const d of[-1,1])LWs(B,'sub',{u:u+d*.42,w:.18,warn:2.6});LWs(B,'sub',{u,w:.18,delay:1.8,warn:2.6});const v=u>0?-.6:.6;LWs(B,'main',{u:clamp(v,-.55,.55),w:.46,delay:4,warn:3,fly:1.2,hold:.5});return 9}},
 {n:'CONSTRICTION',from:3,run(B,k){for(const d of[-1,1])LWs(B,'tail',{u:d*.95,u1:d*.44,w:.2,warn:3.4,hold:2.2});LWs(B,'main',{u:0,w:.46,delay:4.4,warn:3.4,fly:1.2,hold:.5});return 11}},
 ],
 // the hunt marks the lane where the ship is, on every beat
 beat(B,b){const c=B.lwC;if(!c)return;if(c.s!=B.stage||--c.n<0){B.lwC=null;return}LWs(B,'sub',{u:c.n%3?lane():lead(.3),w:.15,warn:2.3,fly:.9,hold:.3})}});
