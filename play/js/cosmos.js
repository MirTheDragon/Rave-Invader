/* ---------- COSMOS: scenery off the road ----------
   Loose asteroids stream past on all sides. Huge stars rise beside the road, loom, throw flares over it, pass overhead and
   come round again. Everything is instanced, so three stars cost no more draw calls than one. */
const CO={N:3,L:240,on:null,t:0,b:0,p:0,s:[],ms:[],
 // deep, body, hot: the plasma ramp of each star
 // Real star colours, by temperature: red dwarf, orange, sun-like, white, blue giant.
 cols:[[[.30,.12,.02],[.98,.62,.18],[1,.94,.76]],[[.20,.03,.01],[.84,.22,.06],[1,.64,.32]],[[.10,.17,.42],[.42,.62,1],[.90,.95,1]],[[.24,.08,.01],[.92,.42,.10],[1,.82,.52]],[[.34,.36,.46],[.80,.85,.98],[1,1,1]]]};

/* One tiling 256 texture feeds every surface. R: boiling cells, G: soft clouds, B: thin ridges, A: crater relief. */
function coTex(){
 const S=256,D=new Uint8Array(S*S*4),grid=n=>Float32Array.from({length:n*n},random),
 val=(g,n,x,y)=>{x*=n;y*=n;let i=floor(x),j=floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);i%=n;j%=n;const k=(i+1)%n,l=(j+1)%n;return lerp(lerp(g[j*n+i],g[j*n+k],a),lerp(g[l*n+i],g[l*n+k],a),b)},
 cells=(px,py,n,x,y)=>{x*=n;y*=n;const i=floor(x),j=floor(y);let a=9,b=9;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const k=((j+v+n)%n)*n+(i+u+n)%n,d=hypot(i+u+px[k]-x,j+v+py[k]-y);if(d<a){b=a;a=d}else if(d<b)b=d}return[a,b]},
 oc=[4,8,16,32],A=oc.map(grid),B=oc.map(grid),n1=15,n2=7,c1=[grid(n1),grid(n1)],c2=[grid(n2),grid(n2)];
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,o=(j*S+i)*4;let f=0,r=0,a=.5;
  for(let k=0;k<4;k++){f+=a*val(A[k],oc[k],x,y);r+=a*(1-abs(val(B[k],oc[k],x,y)*2-1));a*=.5}
  const X=(x+f*.05+1)%1,Y=(y+r*.05)%1,g=cells(...c1,n1,X,Y),q=cells(...c2,n2,x,y)[0]/.42;
  D[o]=255*clamp((g[1]-g[0])*1.5+.12-g[0]*.15);D[o+1]=255*clamp((f/.94-.5)*1.7+.5);D[o+2]=255*clamp(r/.94)**2.6;
  D[o+3]=255*clamp(.55+(q<1?-.42*(1-q*q):.4*Math.exp(-(q-1)*9))+(f-.47)*.5)}
 const t=new THREE.DataTexture(D,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

/* Shared shader parts. uS: place and radius, uK: how far it has faded in, seed, spin, side. coClr lifts whatever would cross the road well over it. */
const CO_U=`uniform vec4 uS[3],uK[3];uniform vec3 uCd[3],uCm[3],uCh[3];uniform float uCt,uCr,uCw,uCb,uBeat;uniform vec2 uCx;uniform sampler2D uN;
vec3 prism(float x){return clamp(abs(fract(x+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}
float h1(float n){return fract(sin(n*12.9898)*43758.545);}`,
CO_T=`vec4 tri(vec3 p,vec3 n){vec3 w=n*n;w*=w;w/=w.x+w.y+w.z;return texture2D(uN,p.yz)*w.x+texture2D(uN,p.zx)*w.y+texture2D(uN,p.xy)*w.z;}`,
CO_C=`vec3 coClr(vec3 p,float m){vec2 d=p.xy-bendF(-p.z).xy-vec2(0.,3.5);float q=(m-d.y)*.25;p.y+=exp(-d.x*d.x/(m*m))*(q>8.?q:log(1.+exp(q)))*4.;return p;}`,
CO_G={transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide},
CO_OUT=`gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));`;
function coMat(vs,fs,o={}){const m=mat({uniforms:{...common(),...CO.u},vertexShader:CO_U+BEND+CO_C+vs,fragmentShader:CO_U+CO_T+fs,...o});return m}
const coAdd=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;CO.ms.push(o);return o};

function makeCosmos(){
 const V=()=>Array.from({length:3},()=>new THREE.Vector4()),K=()=>Array.from({length:3},()=>new THREE.Vector3());
 CO.u={uS:{value:V()},uK:{value:V()},uCd:{value:K()},uCm:{value:K()},uCh:{value:K()},uCt:{value:0},uCr:{value:0},uCw:{value:0},uCb:{value:0},uCx:{value:new THREE.Vector2(9,0)},uAr:{value:new THREE.Vector4(0,-1,0,0)},uN:{value:coTex()}};
 for(let i=0;i<3;i++){CO.s.push({k:i});coBirth(CO.s[i],i);CO.s[i].z=-205+i*76}
 coSuns();coFlares();coRocks();coDust();CO.on=1}

/* A star starts a new pass: new side, size, colour, and either from beside the road or from under it. */
function coBirth(s,c){s.z-=CO.L;s.side=s.side?-s.side:s.k%2?1:-1;s.R=rnd(12.5,17.5);s.c=c%CO.cols.length;s.low=random()<.6?1:.25;s.seed=random();s.x=null;
 [CO.u.uCd,CO.u.uCm,CO.u.uCh].forEach((u,j)=>u.value[s.k].set(...CO.cols[s.c][j]))}

/* The plasma ball and its corona. */
function coSuns(){
 coAdd(instanced(new THREE.SphereGeometry(1,112,72),3,i=>[i],1),coMat(`attribute float aI;varying vec3 vN,vO,vW;varying float vI;
 void main(){int k=int(aI);vec4 S=uS[k];vI=aI;vN=position;float a=uK[k].z,c=cos(a),s=sin(a);vO=vec3(position.x*c-position.z*s,position.y,position.x*s+position.z*c);vO.xy=mat2(.93,.36,-.36,.93)*vO.xy;
  vW=S.xyz+position*S.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 `varying vec3 vN,vO,vW;varying float vI;
 void main(){int k=int(vI+.5);vec4 S=uS[k],K=uK[k];vec3 n=normalize(vN),o=normalize(vO),p=o*(1.4+S.w*.05)+K.y*7.;float t=uCt,big=smoothstep(22.,45.,S.w);
  // slow clouds bend the finer layers, two layers of cells slide through each other and boil
  vec4 q=tri(p*.42+vec3(t*.006,-t*.004,0.),o);float w=q.g-.5;
  vec4 a=tri(p*.85+w*.34+vec3(0.,t*.011,-t*.008),o),b=tri(p*2.3-w*.3-vec3(t*.017,0.,-t*.013),o);
  float cell=sqrt(a.r*b.r+.02),ridge=a.b*.7+b.b*.3,spot=smoothstep(.30,.14,q.g)*smoothstep(.75,.3,a.r+a.g*.4);
  float hot=smoothstep(.55,.85,q.g+.25*(a.g-.5));
  float heat=.1+cell*.62+(a.g-.5)*.42+hot*.3*(.5+ridge)+uCb*.09;
  heat+=.13*uBeat*smoothstep(.3,0.,abs(q.g-.5-.2*sin(t*.4)));heat=mix(heat,.66+(heat-.42)*.6,.72);heat*=1.-.62*spot;heat-=smoothstep(.62,.9,q.b)*.24;
  float mu=max(dot(n,normalize(cameraPosition-vW)),0.),rim=pow(1.-mu,5.);
  heat=clamp(heat*(.62+.42*mu),0.,1.);
  vec3 c=mix(uCd[k]*.55,uCm[k],smoothstep(.1,.58,heat));c=mix(c,uCh[k],smoothstep(.5,1.05,heat)*.85);
  c*=.42+.5*heat;c+=(uCm[k]*.75+uCh[k]*.35)*rim*(.7+.5*a.b+.25*uBeat);
  c*=1.+.12*big;gl_FragColor=vec4(min(c,vec3(.95))*K.x,K.x);}`,{transparent:true,premultipliedAlpha:true,depthWrite:false}),-4);
 coAdd(instanced(new THREE.PlaneGeometry(2,2),3,i=>[i],1),coMat(`attribute float aI;varying vec2 vU;varying float vI,vL;
 void main(){int k=int(aI);vec4 S=uS[k];vI=aI;vU=position.xy*3.1;vec3 d=S.xyz-cameraPosition,f=normalize(d);float D=length(d);vL=D/sqrt(max(D*D-S.w*S.w,S.w*S.w*.15));
  vec3 r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);gl_Position=projectionMatrix*viewMatrix*vec4(S.xyz+(r*vU.x+u*vU.y)*S.w,1.);}`,
 `varying vec2 vU;varying float vI,vL;
 void main(){int k=int(vI+.5);float r=length(vU),e=r/vL-1.;vec2 d=vU/r;if(e<-.07)discard;float ins=smoothstep(-.07,0.,e);e=max(e,0.);
  vec2 s=d*.23+uK[k].y*5.;float a=texture2D(uN,s+vec2(uCt*.004,0.)).g,b=texture2D(uN,d*.9+e*d*.1-uCt*.011*d).b,z=texture2D(uN,d*2.1-uCt*.03*d+a*.1).b;
  float g=exp(-e*(5.4-a*2.4))*.42+exp(-e*(2.7-2.*a*a))*b*.42*(.4+a)+exp(-e*30.)*(.35+z*.9);
  g*=ins*smoothstep(3.1,1.7,r)*(.82+.2*uBeat+.2*uCb);
  vec3 c=mix(uCm[k],uCh[k],exp(-e*14.)*.6)*g*uK[k].x;
  // rainbow burst: a shell of light leaves the star and splits into its colours on the way out
  {float R=uCx.x*1.9,w=.10+.34*uCx.x,x=(e-R+w)/w;float rays=.35+.65*pow(b,1.5)*1.6;if(x>0.&&x<1.)c+=prism(.78-.78*x)*sin(x*3.1416)*rays*uCx.y*ins*smoothstep(3.1,2.4,r)*uK[k].x;}${CO_OUT}}`,CO_G),-3.5)}

/* Flares. A few wide ribbons follow each magnetic loop, their threads are drawn by the texture. Each loop swells, sways, tears and lifts off.
   Loops 0 and 1 lean over the road, 2 is a jet thrown over it towards the player, the others stand on the limb. */
function coFlares(){const A=8,ST=3,g=new THREE.PlaneGeometry(1,2,24,1);g.translate(.5,0,0);
 coAdd(instanced(g,3*A*ST,i=>[floor(i/(A*ST)),floor(i/ST)%A,i%ST,random()],4),coMat(`attribute vec4 aI;varying vec2 vU;varying vec4 vF;varying float vI;
 vec3 P0,P1,P2,P3;vec3 bz(float t){float s=1.-t;return P0*(s*s*s)+P1*(3.*s*s*t)+P2*(3.*s*t*t)+P3*(t*t*t);}
 void main(){int k=int(aI.x);vec4 S=uS[k],K=uK[k];float id=aI.y+aI.x*11.+K.y*50.,per=9.+h1(id)*8.,q=uCt/per+h1(id+.7),n=floor(q),f=q-n;float sd=id+mod(n,97.)*3.17;
  float a=h1(sd),b=h1(sd+1.),c=h1(sd+2.),R=S.w,side=K.w;vec3 view=normalize(cameraPosition-S.xyz),X=normalize(cross(vec3(0.,1.,0.),view)),Y=cross(view,X);
  float an=a*6.2832;vec3 u=normalize(X*cos(an)+Y*sin(an)+view*(b-.35)*.8);
  if(aI.y<2.5)u=normalize(vec3(-side*(.55+a*.6),.45+b*.75,.1+c*.5));
  vec3 t=normalize(cross(u,view)+(vec3(b,c,a)-.5)*.9);t=normalize(t-u*dot(t,u));vec3 o=cross(u,t);
  float st=aI.z-1.,grow=smoothstep(0.,.55,f)*(1.+.35*smoothstep(.6,1.,f)),brk=smoothstep(.55,1.,f);
  float h=R*(.35+c*.85)*(aI.y<1.5?1.7:1.)*grow*(1.+.16*uCb+.05*uBeat)*(1.+st*.13),w=.2+b*.34;
  float sw=sin(uCt*.8+id*3.)*.16+sin(uCt*1.7+id)*.06*(1.+uCb);
  vec3 na=normalize(u-t*w+o*st*.05),nb=normalize(u+t*w-o*st*.07);
  P0=na*R*.98;P3=nb*R*.98;P1=P0+(na*.75+u*.55-t*.3+o*(sw+st*.12))*h;P2=P3+(nb*.75+u*.55+t*(.3+sw)+o*(sw-st*.1))*h;
  if(aI.y>1.5&&aI.y<2.5){float j=R*(1.1+c*.5)*grow;vec3 e=vec3(-side,.12+sw*.5,.8);P1=P0+u*j*.8+o*st*j*.1;P2=P0+u*j*1.15+e*j*.5+o*st*j*.22;P3=P2+(e*vec3(1.,-1.5,1.)+o*st*.35)*j*.75;}
  float x=position.x;vec3 p=S.xyz+bz(x),p2=S.xyz+bz(x+.02);p=coClr(p,14.);p2=coClr(p2,14.);
  float jet=aI.y>1.5&&aI.y<2.5?1.:0.;vec3 T=normalize(p2-p),B=normalize(cross(T,cameraPosition-p));
  float wd=R*(.075+.05*a)*(1.+.9*sin(3.1416*x)*(1.-jet)+jet*x*2.2)*(1.+brk*1.1)*(.4+.6*grow);
  p+=B*position.y*wd;vU=vec2(x,position.y);vF=vec4(brk,id+aI.z*.37,jet,h/R);vI=aI.x;
  if(S.w<.1||K.x<.01)p=vec3(0.,0.,999.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  vF.x=brk+smoothstep(.12,0.,f)*.9;}`,
 `varying vec2 vU;varying vec4 vF;varying float vI;
 void main(){int k=int(vI+.5);float x=vU.x,y=vU.y,sd=vF.y,fl=uCt*.075;
  vec4 a=texture2D(uN,vec2(x*.7-fl*.6,y*.09+sd*.37));y+=(a.g-.5)*.9*sin(3.1416*min(x,.5));
  vec4 b=texture2D(uN,vec2(x*.5-fl+sd*.13,y*.26+sd*.61)),d=texture2D(uN,vec2(x*1.7-fl*2.3,y*.42+sd));
  float body=exp(-y*y*3.2)*smoothstep(1.,.6,abs(vU.y)),thr=smoothstep(.22,.75,b.b)*.8+smoothstep(.3,.8,d.b)*.55;
  float e=vF.x*.95,hole=smoothstep(e-.16,e+.2,a.g*.65+d.g*.4);
  float foot=mix(exp(-x*9.)+exp(-(1.-x)*9.),exp(-x*5.),vF.z),end=mix(1.,smoothstep(1.,.35,x),vF.z);
  float g=body*(.12+thr)*hole*end*(.62+foot*.5)*(.8+.28*uBeat+.25*uCb)*(1.-.5*vF.x);
  vec3 c=mix(uCm[k],uCh[k],clamp(thr*body*.55+foot*.25,0.,.8))*g*uK[k].x*.85;c=mix(c,prism(.8-.4*y+x*1.3-uCt*.2)*max(c.r,max(c.g,c.b))*1.15,uCx.y*.8*smoothstep(.1,.5,x));${CO_OUT}}`,CO_G),0)}

/* Rocks: lumpy, cratered, dark, lit by whichever star is nearest. One shader, two crowds. */
const CO_R=`varying vec3 vO,vN,vW,vL,vC,vQ;varying float vS;
// craters: a bowl with a raised rim, five on every rock, each with another size
float pits(vec3 n,float s){float r=0.;for(int i=0;i<5;i++){float f=s*7.+float(i)*1.7;vec3 c=normalize(vec3(h1(f),h1(f+.31),h1(f+.67))-.5);float w=.16+.34*h1(f+.9),d=acos(clamp(dot(n,c),-1.,1.))/w;r+=w*(.42*(1.-smoothstep(0.,.95,d))-.16*exp(-(d-1.05)*(d-1.05)*22.));}return r;}
float lump(vec3 n,float s){return 1.+.24*sin(n.x*2.3+s*17.)*sin(n.y*2.9+s*31.)+.17*sin(n.z*3.7+s*7.+n.x*2.6)+.08*sin(n.y*7.+s*5.+n.z*5.)+.035*sin(n.x*15.+s*3.)*sin(n.z*13.+s*11.)*sin(n.y*14.)-pits(n,s);}
vec3 shp(vec3 n,float s){vec3 p=n*lump(n,s)*vec3(1.,.66+.3*h1(s),.56+.34*h1(s+3.));if(h1(s+5.)>.62)p.yz*=1.-.38*exp(-p.x*p.x*9.);return p;}
mat3 rot(vec3 a,float t){float c=cos(t),s=sin(t),d=1.-c;return mat3(a.x*a.x*d+c,a.x*a.y*d+a.z*s,a.x*a.z*d-a.y*s,a.x*a.y*d-a.z*s,a.y*a.y*d+c,a.y*a.z*d+a.x*s,a.x*a.z*d+a.y*s,a.y*a.z*d-a.x*s,a.z*a.z*d+c);}
void rock(vec3 at,float sz,float s,float spin){vec3 n=normalize(position),t=normalize(cross(n,abs(n.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t);
 vec3 p=shp(n,s),p1=shp(normalize(n+t*.07),s),p2=shp(normalize(n+b*.07),s);
 mat3 M=rot(normalize(vec3(h1(s),h1(s+1.),h1(s+2.))-.5),spin+s*40.);vO=p;vS=s;vN=M*normalize(cross(p1-p,p2-p));vW=at+M*p*sz;
 vec3 L=vec3(.25,.45,-.35)*.05;vC=vec3(.42,.48,.66);for(int i=0;i<3;i++){vec3 d=uS[i].xyz-at;float q=uK[i].x*uS[i].w*uS[i].w/dot(d,d);L+=normalize(d)*q;vC+=(uCm[i]*.75+uCh[i]*.5)*min(q*4.,1.7);}vL=normalize(L);vQ=vL*M;
 gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
CO_RF=`varying vec3 vO,vN,vW,vL,vC,vQ;varying float vS;
void main(){vec3 n=normalize(vN),o=normalize(vO),v=normalize(cameraPosition-vW);vec4 a=tri(vO*.33+vS*9.,o),b=tri(vO*.9+vS*4.,o);
 // relief: compare the height here with the height a step towards the light
 vec3 st=vQ*.05;float h=a.a*.75+b.a*.4+b.g*.2,h2=tri((vO+st)*.33+vS*9.,o).a*.75+tri((vO+st)*.9+vS*4.,o).a*.4+b.g*.2;
 float l=dot(n,vL)+clamp((h-h2)*2.6,-.55,.55),df=smoothstep(-.12,1.,l),rim=pow(1.-max(dot(n,v),0.),3.);
 vec3 alb=mix(vec3(.26,.25,.28),vec3(.62,.56,.53),a.a*.6+b.g*.5)*(.55+.6*a.g);
 vec3 c=alb*(vec3(.15,.16,.22)+vC*df*1.45)+vC*rim*smoothstep(-.5,.5,l)*.2+vC*pow(max(dot(reflect(-vL,n),v),0.),14.)*.1*b.a;
 c+=vC*vC*smoothstep(.72,.95,a.b)*.12*(.4+uBeat);
 // every third one is hot inside: seams of light that follow the bass
 float hs=h1(vS*3.+.2);if(hs>.62){float se=pow(max(0.,1.-abs(b.g-.5)*13.),3.)*smoothstep(.35,.62,a.b);c+=mix(vec3(1.,.38,.10),vec3(.55,.45,1.),step(.86,hs))*se*(.35+1.2*uCb)*(.5+.5*uBeat);}
 // fine grain up close
 c*=.86+.28*tri(vO*3.1+vS,o).b;gl_FragColor=vec4(min(c,vec3(.85)),1.);}`;
function coRocks(){
 // Loose ones. aI: angle round the road, distance from its centre line, start, size. aJ: speed, crossing, order of appearance, seed.
 const N=88,L=200,ig=new THREE.SphereGeometry(1,24,16),jj=[],g=instanced(ig,N,i=>{const s=i%9==0?rnd(3,5):i%3==0?rnd(1.3,2.4):rnd(.35,1.1),x=i%4==1;jj.push(floor(rnd(6,15))/10,x?(random()<.5?-1:1)*rnd(4,9):0,(i*.618)%1,random());
  return[random()*TAU,15+s*1.4+random()**1.6*26,random(),s]},4);g.setAttribute('aJ',new THREE.InstancedBufferAttribute(new Float32Array(jj),4));
 CO.loose=coAdd(g,coMat(`attribute vec4 aI,aJ;${CO_R}
 void main(){float z=mod(aI.z*${L}.+uCr*aJ.x,${L}.)-${L-14}.,see=smoothstep(aJ.z-.06,aJ.z+.06,.5+uCw*.6)*smoothstep(-${L-14}.,-${L-60}.,z);
  vec2 d=vec2(cos(aI.x),sin(aI.x)),q=d*aI.y;if(aJ.y!=0.)q+=vec2(-d.y,d.x)*(mod(uCt*aJ.y+aJ.w*140.,140.)-70.);
  vec3 p=vec3(q+bendF(-z).xy+vec2(0.,3.5),z);if(see<.01){gl_Position=vec4(2.,2.,2.,1.);return;}rock(p,aI.w*see,aJ.w,uCt*(1.6-aI.w*.25)*(.4+aJ.w));}`,CO_RF),0);
 // Belts. Orbit in star radii, phase, height, size. Inner ones run faster.
 const bg=instanced(new THREE.SphereGeometry(1,13,9),150,i=>[0,random(),random(),random()],4);
 coAdd(bg,coMat(`attribute vec4 aI;${CO_ORB}${CO_R}
 void main(){int k=int(aI.x);vec3 at=orb(k,aI.yzw,0.);float s=(.35+.028*uS[k].w*pow(h1(aI.w*9.),3.)+.012*uS[k].w*h1(aI.w*5.))*smoothstep(0.,.5,uK[k].x)*orbSee(at);if(uK[k].x<.01||s<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
  rock(at,s,aI.w,uCt*(.15+aI.y*.35));}`,CO_RF),0)}
const CO_ORB=`// a flat, calm belt close over the star. All of it turns the same way, the inner part faster.
 vec3 orb(int k,vec3 a,float back){vec4 S=uS[k];float r=1.13+a.x*.62,t=a.y*6.2832+uCt*.085*pow(r,-1.5)-back;
 vec3 p=vec3(cos(t)*r,(a.z-.5)*.075,sin(t)*r);p.yz=mat2(.94,.34,-.34,.94)*p.yz;p.xy=mat2(.88,.47,-.47,.88)*p.xy;return S.xyz+p*S.w;}
 // rocks thin out before they would reach the road
 float orbSee(vec3 p){vec2 c=bendF(-p.z).xy+vec2(0.,3.5);return p.z>14.?0.:smoothstep(13.,21.,length(p.xy-c));}`;

/* Glowing dust: long tails behind some of the belt rocks. */
function coDust(){const g=new THREE.PlaneGeometry(1,2,18,1);g.translate(.5,0,0);
 coAdd(instanced(g,3*14,i=>[floor(i/14),random(),random(),random()],4),coMat(`attribute vec4 aI;varying vec2 vU;varying float vI,vS;${CO_ORB}
 void main(){int k=int(aI.x);float x=position.x,l=.12+aI.w*.22;vec3 p=orb(k,aI.yzw,x*l),p2=orb(k,aI.yzw,x*l+.03),B=normalize(cross(p2-p,cameraPosition-p));
  p+=B*position.y*uS[k].w*(.01+.04*x*(.4+aI.y))*orbSee(p);vU=vec2(x,position.y);vI=aI.x;vS=aI.w;if(uK[k].x<.01)p=vec3(0.,0.,999.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 `varying vec2 vU;varying float vI,vS;
 void main(){int k=int(vI+.5);float x=vU.x,y=vU.y;vec4 a=texture2D(uN,vec2(x*.8+uCt*.03,y*.12+vS*7.)),b=texture2D(uN,vec2(x*2.6+uCt*.05,y*.4+vS*3.));
  float g=exp(-y*y*3.)*smoothstep(1.,.5,abs(y))*pow(1.-x,1.6)*smoothstep(0.,.03,x)*(a.g*.5+a.b*.5+b.b*.45)*.85;
  vec3 c=mix(uCm[k],uCh[k],exp(-x*7.)*.7)*g*uK[k].x*(.85+.3*uBeat);${CO_OUT}}`,CO_G),0)}

/* Every frame. v: road speed, I: trip strength, w: weight of the big stars. */
function drawCosmos(dt,v,I,w,hero){
 if(!CO.on)return;const u=CO.u,go=min(1,v/6);{const n=floor(M.pos);if(n!=CO.bn){if(n%4==0||M.drop){CO.bt=0}CO.bn=n}CO.bt=(CO.bt??9)+dt*(go>0?1:0);const k=CO.bt/2.1;u.uCx.value.set(min(k,1),k<1?(1-k)**1.3*min(1,k*14)*(.45+.55*I):0)}w=clamp(w);CO.t+=dt*go*(.45+.55*I);CO.b=lerp(CO.b,M.bass*I,min(1,dt*7));
 u.uCt.value=CO.t;u.uCb.value=CO.b;u.uCw.value=w;u.uCr.value=(u.uCr.value+dt*v)%2000;
 for(const o of CO.ms)o.visible=o==CO.loose?!(HY.k>.2):w>0;
 let ar=0,ax=0,ay2=-1;
 for(const s of CO.s){
  if(hero){ // the big one. The road rises towards it, swings down over its face, passes beneath the flares and leaves on the other side.
   if(s.k){u.uK.value[s.k].x=0;u.uS.value[s.k].set(0,0,-400,.05);continue}
   const S=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},q=hero.q;let R,x,y,z;
   if(hero.dyson){const n=S(0,1,q);R=lerp(24,46,n);z=lerp(-165,-92,n);const b=bend(125);x=b[0]*.5+26*sin(q*5+.6);y=b[1]*.5+lerp(10,30,n)}
   else{const n=S(0,.22,q),out=S(.88,1,q),a=lerp(.2,-PI-.35,S(.16,.9,q)),b=bend(55);R=60;const g=R+7+4*abs(cos(a));z=lerp(-205,-50,n)+out*95;ar=S(.12,.26,q)*(1-S(.86,.95,q));ax=cos(a);ay2=sin(a);x=b[0]+cos(a)*g*lerp(.5,1,n);y=b[1]+2+sin(a)*g}
   {const o={x,y,z};R*=hero.dyson?orbit(o,R*1.7):lerp(.05,1,arK()**1.3);if(hero.dyson){if(!PLC.lv)PLC.sx=x;x=o.x;y=o.y;z=o.z}else{const k=(1-arK())**2;x+=(PLC.sd||1)*50*k;y+=24*k}}
  if(s.hz==null||PLC.lv||abs(s.hz-z)>60){s.hx=x;s.hy=y}s.hz=z;s.hx=lerp(s.hx,x,min(1,dt*2));s.hy=lerp(s.hy,y,min(1,dt*2));
   u.uS.value[0].set(s.hx,s.hy,z,R);u.uK.value[0].set(w,s.seed,CO.t*(hero.dyson?.04:.022)+s.seed*6,s.side);continue}
  if(w>0)s.z+=dt*(v*.62);if(s.z>38)coBirth(s,s.c+1+floor(random()*2));
  // It climbs as it comes: level with the road or below it far out, high over the player at the end. The road pushes it aside.
  const d=max(0,-s.z),n=clamp(1-d/190),e=n*n*(3-2*n),b=bend(min(d,125)),R=s.R,room=R+lerp(16,8,e);
  let x=s.side*lerp(46,16,e);const g=s.side*(x-b[0])-room;x+=s.side*(g>8?0:g<-8?-g:(8-g)**2/32);
  const y=lerp(-34*s.low-4,R+17,e**1.25)+b[1]*.8;s.x=s.x==null?x:lerp(s.x,x,min(1,dt*4));s.y=s.y==null||s.x==x?y:lerp(s.y,y,min(1,dt*4));
  const a=clamp((s.z+204)/45);u.uS.value[s.k].set(s.x,s.y,s.z,R);u.uK.value[s.k].set(a*a*(3-2*a)*w,s.seed,CO.t*.05*s.side+s.seed*6,s.side)}
 // the arcs over the road
 const z0=CO.az||0;CO.az=(z0+dt*v*.95)%68;u.uAr.value.set(ax,ay2,CO.az,ar*w);CO.arc.visible=ar*w>.01;
 if(ar*w>.6&&z0<40&&CO.az>=40&&G.mode=='play'){G.shake=max(G.shake,.22);G.boost=max(G.boost,.7);flare(G.u,.03,35,6,.5)} // straight through one
}

/* Plasma arcs that spring from the star and bridge the road. The ship flies through under them. uAr: way to the star, scroll, strength. */
function makeArcs(){const g=new THREE.PlaneGeometry(1,2,36,1);g.translate(.5,0,0);const NA=4,NS=9;
 const m=coMat(`attribute vec4 aI;uniform vec4 uAr;varying vec2 vU;varying vec4 vF;varying float vI;
 vec3 P0,P1,P2,P3;vec3 bz(float t){float s=1.-t;return P0*(s*s*s)+P1*(3.*s*s*t)+P2*(3.*s*t*t)+P3*(t*t*t);}
 vec3 at(float x,float z,float k,float id){vec3 p=bz(x);float mid=sin(3.1416*x),a=x*7.+k*2.4+uCt*.9;p.xy*=1.+(.035+.03*uCb)*sin(a*1.3+k)*mid;p+=vec3(sin(a)*.8,cos(a*.9)*.8,sin(a*.7+k)*2.2)*(.35+mid)*(1.+.5*uCb);return vec3(p.xy+bendF(-z).xy+vec2(0.,3.5),z+p.z);}
 void main(){float z=aI.x*-68.+uAr.z+12.,k=aI.y,id=aI.x*7.+k*.37,up=smoothstep(-235.,-120.,z);vec2 s=uAr.xy,t=vec2(-s.y,s.x);float w=1.+.12*sin(aI.x*3.),lean=(h1(aI.x+3.)-.5)*10.;
  float hi=mix(34.,-29.,up)-1.5*k*.3;P0=vec3(s*34.-t*15.*w,-lean);P3=vec3(s*34.+t*15.*w,lean);P1=vec3(s*hi-t*22.*w,-lean*.6);P2=vec3(s*hi+t*22.*w,lean*.6);
  float x=position.x;vec3 p=at(x,z,k,id),p2=at(x+.015,z,k,id),T=normalize(p2-p),B=normalize(cross(T,cameraPosition-p));
  p+=B*position.y*(.55+.75*h1(k+aI.x*3.))*(1.+.9*sin(3.1416*x))*(1.+.35*uBeat);vU=vec2(x,position.y);vF=vec4(.02,id,0.,uAr.w*up*smoothstep(16.,4.,z));vI=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(uAr.w<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
 `varying vec2 vU;varying vec4 vF;varying float vI;
 void main(){float x=vU.x,y=vU.y,sd=vF.y,fl=uCt*.22;vec4 a=texture2D(uN,vec2(x*1.1-fl*.5,y*.09+sd*.37));y+=(a.g-.5)*.8;
  vec4 b=texture2D(uN,vec2(x*.9-fl+sd*.13,y*.24+sd*.61)),d=texture2D(uN,vec2(x*3.-fl*2.,y*.4+sd));
  float body=exp(-y*y*3.)*smoothstep(1.,.6,abs(vU.y)),thr=smoothstep(.2,.7,b.b)*.9+smoothstep(.3,.8,d.b)*.7,foot=exp(-x*7.)+exp(-(1.-x)*7.);
  float g=body*(.22+thr+exp(-y*y*30.)*.5)*(.85+foot)*(.85+.3*uBeat)*vF.w*.62;vec3 c=mix(uCm[0],uCh[0],clamp(thr*body*.45+foot*.3,0.,.9))*g;
  c=mix(c,prism(.8-.35*y+x*1.6-uCt*.25)*max(c.r,max(c.g,c.b))*1.1,uCx.y*.6);${CO_OUT}}`,CO_G);
 CO.arc=add3(instanced(g,NA*NS,i=>[floor(i/NS),i%NS,random(),0],4),m);CO.arc.renderOrder=1;CO.arc.visible=false}
