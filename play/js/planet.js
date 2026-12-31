/* ---------- ALIEN PLANETS, SEEN FROM LOW ORBIT ----------
   One screen-wide sheet, drawn first and placed at the far plane, solves for every pixel where the view ray meets a vast
   curved ground, so the horizon is smooth at any size and nothing can ever cut through the road.
   The ground is y = -(22 + sink) - x²/2X - z²/2Z. On it stand volcanoes, ice shards or spires (PLB) and soft columns (PLC).
   The whole planet is tipped: its far edge lifts over the walls of the road, and it leans slowly from side to side.
   They keep their true perspective, but their depth is pressed against the far plane as well. */
const PL={o:null,u:null,s:0,k:0,n:-1,t:0},PLL=1200,PLe=new THREE.Euler(),PLm=new THREE.Matrix4(), // PLL: the ground repeats after this many units, so the scroll can wrap
// Nine worlds: air colour, direction of the low sun, moons (x, y, z, size; size 0 is none), tilt of the ring system, x range of the tall things.
PLW=[
{air:[1,.27,.07],sun:[-.75,.1,-1],m1:[.36,.02,-1,.17],m2:[-.24,.15,-1,.022],ring:[0,0,0,0]},
{air:[.5,.36,1],sun:[.8,.12,-1],m1:[-.33,.17,-1,.05],m2:[.21,.2,-1,.02],ring:[0,0,0,0]},
{air:[1,.66,.34],sun:[-.8,.1,-1],m1:[.3,.13,-1,.03],m2:[0,0,-1,0],ring:[-.42,.86,.1,.1]},
{air:[.2,.6,.85],sun:[.9,.12,-1],m1:[-.4,.06,-1,.2],m2:[0,0,-1,0],ring:[0,0,0,0]},
// spore jungle, black glass desert, machine world, broken world, drowned world
{air:[.12,.75,.5],sun:[-.7,.14,-1],m1:[.3,.2,-1,.07],m2:[-.42,.08,-1,.03],ring:[0,0,0,0]},
{air:[.95,.8,.62],sun:[.55,.08,-1],m1:[-.28,.1,-1,.11],m2:[.12,.26,-1,.015],ring:[0,0,0,0]},
{air:[.35,.55,1],sun:[-.9,.1,-1],m1:[.38,.16,-1,.06],m2:[0,0,-1,0],ring:[.35,.9,.05,.05]},
{air:[.95,.16,.3],sun:[.7,.1,-1],m1:[-.2,.22,-1,.09],m2:[.33,.1,-1,.05],ring:[.2,.88,.2,.16]},
{air:[.45,.62,.7],sun:[-.3,.05,-1],m1:[.02,.12,-1,.24],m2:[0,0,-1,0],ring:[0,0,0,0]}];

// One small tiling picture feeds every world. R: rolling noise, G: distance from the cracks between cells, B: city lights, A: other noise.
function PLtex(){
 const N=256,px=new Uint8Array(N*N*4),lat=Array.from({length:4096},random),seeds=Array.from({length:81},()=>[random(),random()]);
 const vn=(x,y,p,o)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),L=(a,b)=>lat[(((b%p+p)%p)*61+((a%p+p)%p)*7+o)&4095];return lerp(lerp(L(i,j),L(i+1,j),u),lerp(L(i,j+1),L(i+1,j+1),u),v)};
 const fbm=(x,y,o)=>{let s=0,a=.5,p=4;for(let i=0;i<6;i++){s+=a*vn(x*p,y*p,p,o+i*131);a*=.52;p*=2}return s};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,r=fbm(u,v,3),q=fbm(u,v,1777),cx=u*9+(r-.5)*1.1,cy=v*9+(q-.5)*1.1;let a=9,b=9;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=floor(cx)+i,Y=floor(cy)+j,s=seeds[((Y+18)%9)*9+(X+18)%9],d=hypot(X+s[0]-cx,Y+s[1]-cy);if(d<a){b=a;a=d}else if(d<b)b=d}
  const k=(y*N+x)*4,c=clamp((q-.42)*5),town=random()<.03+.22*c?random()**2:0;
  px[k]=255*clamp((r-.5)*1.7+.5);px[k+1]=255*clamp((b-a)*1.6);px[k+2]=255*town;px[k+3]=255*clamp((q-.5)*1.7+.5)}
 const t=new THREE.DataTexture(px,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=min(4,R3.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}

const PLG=`uniform float uT,uBeat,uBass,uS,uW,uSink,uNar;uniform int uN;uniform mat3 uTip;uniform vec3 uAir,uSun;uniform sampler2D uTx;
const float GX=900.,GZ=2600.;
float bolt(float h){float t=fract(uT*.17+h);return smoothstep(0.,.012,t)*exp(-t*10.)*(.75+.25*sin(t*160.));}
vec4 out4(vec3 c,float a){c=max(c,0.);return vec4(c,max(a,min(1.,max(c.r,max(c.g,c.b)))))*uW;}
`;

function makePlanet(){
 if(!R3)return;
 const u=PL.u={...common(),uS:{value:0},uW:{value:0},uSink:{value:0},uNar:{value:1},uN:{value:0},uTip:{value:new THREE.Matrix3()},uAir:{value:V3(1,1,1)},uSun:{value:V3(0,0,-1)},uM1:{value:new THREE.Vector4()},uM2:{value:new THREE.Vector4()},uRing:{value:new THREE.Vector4()},uTx:{value:PLtex()}};
 const add=(g,o,r)=>{const m=add3(g,mat({transparent:true,premultipliedAlpha:true,uniforms:u,...o}));m.renderOrder=r;m.visible=false;return m};

 /* Ground, air, moons and ring system. */
 const sheet=add(new THREE.PlaneGeometry(2,2),{depthWrite:false,
 vertexShader:`varying vec3 vD;uniform mat3 uTip;void main(){vec2 p=position.xy;gl_Position=vec4(p,.99999,1.);
  vD=uTip*transpose(mat3(viewMatrix))*vec3((p.x+projectionMatrix[2][0])/projectionMatrix[0][0],(p.y+projectionMatrix[2][1])/projectionMatrix[1][1],-1.);}`,
 fragmentShader:`varying vec3 vD;uniform vec4 uM1,uM2,uRing;${PLG}
 // A moon: a lit ball with a rough face. Its night side stays a black disc.
 void moon(inout vec3 c,inout float A,vec3 n,vec4 m){if(m.w<=0.)return;vec3 d=normalize(m.xyz),p=(n-d*dot(n,d))/m.w;float l=length(p);if(l>1.1||dot(n,d)<0.)return;
  vec3 N=normalize(p-d*sqrt(max(0.,1.-l*l)));float t=texture2D(uTx,p.xy*.21+m.xy).r,e=texture2D(uTx,p.xy*.42+m.yx).g;
  float s=smoothstep(-.05,.75,dot(N,normalize(uSun+vec3(0.,.35,.75))));vec3 k=mix(vec3(.5),uAir,.35)*s*(.12+.42*t)*(.7+.3*smoothstep(0.,.25,e))+uAir*.012;
  if(uN==0)k+=vec3(1.,.2,.03)*smoothstep(.09,.0,e)*.3*(1.-l*l)*(.6+.6*uBass);
  float a=1.-smoothstep(1.-fwidth(l)*1.5,1.,l);c=mix(c,k,a);A=mix(A,1.,a);}
 void main(){vec3 C=uTip*cameraPosition,d=vD,n=normalize(d);
  float a=d.x*d.x/(2.*GX)+d.z*d.z/(2.*GZ),b=d.y+C.x*d.x/GX+C.z*d.z/GZ,h=C.y+22.+uSink+C.x*C.x/(2.*GX)+C.z*C.z/(2.*GZ);
  float e=b+2.*sqrt(a*h); // how far above the horizon this ray points
  float side=.35+1.*pow(max(dot(n,normalize(uSun)),0.),5.),edge=clamp(e/fwidth(e)+.5,0.,1.);
  vec3 sky=vec3(0.),gr=vec3(0.);float A=0.;
  if(edge>0.){float y=max(e,0.);A=.62*exp(-y*.6);sky=uAir*.015;
   if(uRing.w>0.){float s=(dot(n,normalize(uRing.xyz)))/uRing.w; // the ring system: a broad band of fine lanes
    if(s>0.&&s<1.){float f=texture2D(uTx,vec2(s*.42,.31)).r*.7+texture2D(uTx,vec2(s*1.7,.77)).a*.45,k=smoothstep(0.,.05,s)*smoothstep(1.,.93,s)*smoothstep(.34,.62,f)*(1.-.85*smoothstep(.03,.0,abs(s-.62)));
     k*=smoothstep(.0,.16,y)*.6+.25;sky+=vec3(.85,.72,.55)*k*.36*(.8+.2*n.x);A=max(A,k*.7);}}
   moon(sky,A,n,uM1);moon(sky,A,n,uM2);
   if(uN==1){float az=atan(d.x,-d.z); // aurora: three folded curtains, bright at the hem, combed into rays
    for(int i=0;i<3;i++){float f=float(i),x=az*(1.1+f*.35)+f*2.1,w=sin(x*5.+uT*.13)*.5+sin(x*11.-uT*.19+f)*.3,b0=.025+f*.045+.035*w,q=y-b0;
     float r=texture2D(uTx,vec2(x*.9+w*.11+uT*.004,f*.37+uT*.006)).r,fine=texture2D(uTx,vec2(x*4.+w*.5,.6+f*.2)).a;
     float g=smoothstep(-.004,.016,q)*exp(-max(q,0.)*(9.+f*2.))*smoothstep(.3,.75,r)*(.45+.8*fine);
     sky+=mix(vec3(.08,.95,.42),vec3(.42,.12,.85),smoothstep(.02,.2,q))*g*(.5+.22*uBass)*(.4+.6*smoothstep(.03,.3,abs(az)));}}
   // The air: a hair-thin bright line on a soft glow, strongest where the sun waits below the edge.
   sky+=uAir*side*(exp(-y*11.)*.2+exp(-y*48.)*.32)+mix(uAir,vec3(1.),.45)*exp(-y*230.)*side*.75;}
  if(edge<1.){float D=sqrt(max(0.,b*b-4.*a*h)),t=2.*h/max(D-b,1e-4),lim=max(-e,0.);vec3 P=C+d*t;
   vec2 g=vec2(P.x,P.z-uS);
   if(uN==3){vec2 q=g/400.+vec2(.5,0.),o=fract(q)-.5;float r=length(o),s=(1.-smoothstep(.0,.46,r));s=s*s*3.;float cs=cos(s),sn=sin(s);g=(floor(q)+.5+mat2(cs,-sn,sn,cs)*o-vec2(.5,0.))*400.;} // cyclones wring the clouds into spirals
   vec4 A1=texture2D(uTx,g/300.),A2=texture2D(uTx,g/75.+A1.ra*.12),A3=texture2D(uTx,g/(uN==2?30.:37.5));
   vec2 L=normalize(uSun.xz);float H=A1.r*.62+A2.r*.3+A3.r*.08,hl=texture2D(uTx,(g+L*3.)/300.).r*.62+texture2D(uTx,(g+L*1.2)/75.+A1.ra*.12).r*.3+A3.r*.08;
   float lit=clamp(.42+(H-hl)*5.5,0.,1.),pulse=.55+.65*uBass+.15*uBeat;
   if(uN==0){ // black rock, and rivers of lava that gather in the low ground
    gr=vec3(.085,.075,.085)*(.25+lit*1.1)*(.5+H);float w=abs(A1.r*.8+A2.r*.2-.47),fl=.65+.35*sin(A2.a*14.-uT*1.3+g.y*.05);
    float r=smoothstep(.034+.02*A3.r,.004,w),glow=smoothstep(.17,.0,w),c=smoothstep(.13,.02,A2.g+A3.r*.06)*smoothstep(.56,.3,A1.r);
    gr*=1.-.5*glow;gr+=vec3(.75,.07,.01)*glow*glow*.24*pulse+mix(vec3(.75,.06,.0),vec3(1.,.5,.12),r*r*fl)*r*fl*.72*pulse+vec3(.85,.13,.02)*c*.34*pulse*fl;}
   else if(uN==1){ // ice plates with light down in the cracks
    float w=A1.g+A2.r*.05,c=smoothstep(.085,.02,w),f=smoothstep(.09,.0,A2.g)*.45;gr=mix(vec3(.1,.075,.19),vec3(.27,.23,.42),lit)*(.35+.75*H);
    gr*=1.-.75*smoothstep(.2,.05,w)-f*.7;gr+=vec3(.34,.2,.95)*c*.5*pulse+vec3(.2,.5,.8)*smoothstep(.035,.0,w)*.45*pulse;
    gr+=vec3(.03,.3,.15)*(A1.a*A1.a)*exp(-lim*5.)*.5;}
   else if(uN==2){ // bone plates, grown together, with cities in the seams
    float s=smoothstep(.16,.0,A1.g),v=smoothstep(.12,.0,A2.g);gr=vec3(.27,.225,.17)*(.18+lit*.85)*(.45+.7*A2.g)*(.6+.5*A1.r);gr*=1.-.6*s-.5*v;
    float town=smoothstep(.3,.62,A1.a*.75+s*.5);gr*=1.-.55*town;gr+=vec3(1.,.58,.2)*(A3.b*2.3*(town+.08)+texture2D(uTx,g/75.).b*1.1*town)*pulse+vec3(1.,.5,.16)*(s*.1+v*town*.2)*pulse;}
   else if(uN==4){ // a jungle that glows from below: soft mounds, and threads of light that run through them in waves
    float m=smoothstep(.25,.8,A2.g*.7+A3.r*.3);gr=mix(vec3(.01,.03,.03),vec3(.05,.13,.10),lit)*(.3+m);
    float th=smoothstep(.09,.0,A2.g)*(.5+.5*sin(g.y*.06-uT*1.6+A1.r*16.)),dot1=smoothstep(.62,.9,A3.b+A3.r*.3);
    gr+=vec3(.05,.85,.5)*th*.5*pulse+mix(vec3(.6,.15,.9),vec3(.1,.8,.9),A1.a)*dot1*(.25+.6*pulse)*smoothstep(.4,.6,A1.r)+vec3(.25,.05,.4)*smoothstep(.12,.0,A1.g)*.35;}
   else if(uN==5){ // black glass dunes: sharp crests, wind lines, and the sun's road along them
    float dn=g.x*.045+A1.r*5.+A1.a*2.,s=fract(dn),cr=smoothstep(.0,.72,s)*smoothstep(1.,.90,s),rp=.5+.5*sin(g.y*.9+dn*9.+A2.r*14.);
    gr=mix(vec3(.012,.011,.014),vec3(.20,.165,.13),cr*cr*lit)*(.8+.25*rp);gr+=uAir*smoothstep(.10,.0,abs(s-.90))*.42*(.5+.5*A2.r);
    gr+=uAir*pow(max(dot(n,normalize(uSun*vec3(1.,-1.6,1.))),0.),24.)*(.25+.75*rp)*.55+vec3(1.,.5,.2)*A3.b*.0;
    float bolts=smoothstep(.02,.0,abs(A1.g-.02))*smoothstep(.5,.7,A1.a);gr+=vec3(1.,.42,.12)*bolts*.5*pulse;}
   else if(uN==6){ // one city from edge to edge: blocks, streets, and traffic that runs with the music
    vec2 q=g/6.,id=floor(q),f=fract(q)-.5;float hs=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5),fw=clamp(length(fwidth(q))*1.2,0.,1.),big=step(.93,fract(q.x*.125))+step(.93,fract(q.y*.125));
    float bl=smoothstep(.46,.40,max(abs(f.x),abs(f.y)));gr=mix(vec3(.012,.014,.02),vec3(.045,.055,.08)*(.4+1.2*hs)*(.5+lit),mix(bl,.6,fw));
    float win=step(.55,fract(hs*37.+floor(f.x*8.)*.37+floor(f.y*8.)*.71))*bl*step(.35,hs)*(1.-fw);gr+=mix(vec3(1.,.66,.3),vec3(.5,.75,1.),step(.6,hs))*win*.27*pulse;
    float ln=max(smoothstep(.07,.0,abs(fract(g.x/48.)-.5)*1.)*step(.5,fract(g.y/22.-uT*1.4)),smoothstep(.07,.0,abs(fract(g.y/48.)-.5))*step(.5,fract(g.x/22.+uT*1.1)));
    gr+=mix(vec3(1.,.25,.12),vec3(.75,.9,1.),step(0.,sin(g.x*.13)))*ln*.55*pulse+vec3(.35,.5,.9)*A1.a*.05*fw*pulse+vec3(.3,.5,1.)*smoothstep(.06,.0,A1.g)*.4*pulse;}
   else if(uN==7){ // a crust in pieces over an open core
    float w=A1.g*.8+A2.g*.13,cr=smoothstep(.20,.07,w),lip=smoothstep(.26,.19,w)*(1.-cr),fl=.6+.4*sin(A2.a*16.-uT*1.8+g.x*.04);
    gr=vec3(.10,.05,.065)*(.2+lit*1.2)*(.4+H);gr+=vec3(1.,.35,.25)*lip*.35;vec3 core=mix(vec3(.55,.01,.06),vec3(1.,.55,.32),smoothstep(.10,.0,w)*fl);gr=mix(gr,core*(.45+.6*A2.r)*pulse,cr);}
   else if(uN==8){ // a still black sea: swells that open in rings from things below
    vec2 cg=g/130.,id=floor(cg),o=fract(cg)-.5;id=mod(id,vec2(9.));float hs=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5),r=length(o),ph=r*34.-uT*2.4-hs*20.,ring=pow(.5+.5*sin(ph),10.)*smoothstep(.5,.12,r)*step(.35,hs);
    float gl=pow(max(dot(n,normalize(uSun*vec3(1.,-1.,1.))),0.),9.),wv=.5+.5*sin(g.y*.35+A2.r*12.+uT*.8);gr=vec3(.006,.012,.018)+uAir*(.035+.05*wv*A2.a)+uAir*gl*(.25+.6*wv*A2.r);
    gr+=mix(vec3(.45,.9,1.),vec3(.9,1.,1.),ring)*ring*.42*pulse+vec3(.1,.45,.5)*smoothstep(.22,.0,r)*step(.35,hs)*.25*pulse;}
   else{ // storm clouds over a black sea
    float k=smoothstep(.3,.58,H);gr=mix(vec3(.006,.05,.07),mix(vec3(.05,.085,.115),vec3(.36,.43,.48),lit),k);
    vec2 cg=vec2(P.x,P.z-uS)/100.;for(int i=0;i<2;i++){vec2 q=cg+float(i)*.5,id=mod(floor(q),12.),o=fract(q)-.5;float hs=fract(sin(dot(id,vec2(12.98,78.23))+float(i)*4.1)*4375.5),r=length(o);
     float f=bolt(hs)*smoothstep(.5,.0,r);gr+=vec3(.4,.6,1.)*f*(.15+1.2*A2.r*(.3+.7*k))+vec3(.8,.9,1.)*bolt(hs)*smoothstep(.035,.0,abs(A2.a-.5))*smoothstep(.34,.1,r)*.5;}
    gr+=uAir*smoothstep(.62,.9,A1.a)*.12*pulse*(1.-k);}
   // Far ground sinks into the air.
   gr*=.45+.55*smoothstep(0.,.35,lim);float hz=exp(-lim*13.);gr=mix(gr,uAir*.24*side,hz*.8)+uAir*side*exp(-lim*75.)*.5;}
  gl_FragColor=out4(mix(gr,sky,edge),mix(1.,A,edge));}`},-8);

 /* Tall things on the ground, one body for all: volcanoes on 0, ice shards on 1, hive spires on 2. */
 const cyl=new THREE.CylinderGeometry(1,1,1,9,16,true);cyl.translate(0,.5,0);
 const NB2=30,spots=Array.from({length:NB2},(_,i)=>[(i%2?1:-1)*(44+random()**1.6*150),(i+random()*.7)/NB2,random(),random()]);
 const STAND=`attribute vec4 aI;varying vec3 vP;varying vec4 vQ;varying float vA,vF;${PLG}
 vec3 foot(float y0){float L=400.,z=mod(aI.y*L+uS,L)-L+25.;vF=smoothstep(-372.,-300.,z);vA=aI.z;float x=aI.x*(uN==0?1.35:uN==3||uN==8?1.25:uN==5||uN==7?1.15:1.)*uNar;return vec3(x,-22.-uSink-x*x/(2.*GX)-z*z/(2.*GZ)+y0,z);}
 void far(vec3 w){vec4 m=viewMatrix*vec4(transpose(uTip)*w,1.);vP=m.xyz;gl_Position=projectionMatrix*m;gl_Position.z=gl_Position.w*(.9999+.00008*clamp(-m.z/600.,0.,1.));}`;
 const body=add(instanced(cyl,NB2,i=>spots[i],4),{
 vertexShader:`${STAND}void main(){vec3 f=foot(-1.5);float y=position.y,R,H,r;vec2 lean=vec2(0.);
  if(uN==0){H=16.+aI.w*16.;R=24.+aI.z*16.;r=.13+.87*pow(1.-y,2.1)+.03*sin(atan(position.z,position.x)*4.+aI.z*9.)*(1.-y);if(aI.w<.45)H*=.6;}
  else if(uN==1){H=12.+aI.w*aI.w*62.;R=3.5+aI.z*6.;r=y<.55?.8+y*.36:(1.-y)*2.22;lean=vec2(aI.z-.5,aI.w-.5)*1.1*y;}
  else if(uN==4){H=22.+aI.w*aI.w*58.;R=5.+aI.z*4.+H*.10;float cap=smoothstep(.62,.70,y);r=mix(.22+.16*pow(1.-y,3.),1.75*sqrt(max(0.,1.-pow((y-.68)/.32,2.))),cap)*(1.+.06*sin(atan(position.z,position.x)*9.)*cap);lean=vec2(aI.z-.5,aI.w-.5)*.35*y*y;} // caps on stalks
  else if(uN==5){H=26.+aI.w*50.;R=2.2+aI.z*2.;r=(1.-y*.93)*(1.+.12*sin(y*40.));lean=vec2(aI.x>0.?-1.:1.,aI.z-.5)*(.9*sin(y*2.6)*y);} // the ribs of something buried
  else if(uN==6){H=30.+aI.w*aI.w*95.;R=6.+aI.z*6.;r=(y<.55?1.:y<.8?.72:y<.94?.42:.06)/max(abs(cos(mod(atan(position.z,position.x)+.785,1.571)-.785)),.7);}
  else if(uN==7){H=20.+aI.w*36.;R=7.+aI.z*12.;r=pow(y,.7)*(1.-pow(y,7.))*1.35*(1.+.22*sin(atan(position.z,position.x)*3.+aI.z*20.+y*4.));f.y+=(14.+aI.z*30.+3.*sin(uT*.7+aI.w*20.))*vF;} // pieces of crust, afloat
  else if(uN==8){H=34.+aI.w*52.;R=4.+aI.z*4.;r=(1.-y*.96)*(1.+.10*sin(y*60.));float w=uT*.9+aI.z*20.;lean=vec2(sin(y*4.5+w),cos(y*3.7+w*.8))*.26*y+vec2(aI.z-.5,0.)*y;}
  else{H=34.+aI.w*62.;R=4.+aI.z*5.;r=pow(1.-y,1.5)*.95+.045+.55*exp(-y*13.)+.12*sin(y*(15.+aI.z*8.))*(1.-y)+.12*exp(-pow((y-.72)*18.,2.));}
  H*=vF;vec3 p=vec3(position.xz*r*R,0.).xzy;p.y=y*H;p.xz+=lean*H;vQ=vec4(atan(position.z,position.x),y,H,r);far(f+p);}`,
 fragmentShader:`varying vec3 vP;varying vec4 vQ;varying float vA,vF;${PLG}void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),v=normalize(-vP);float y=vQ.y,hz=smoothstep(60.,420.,-vP.z),pulse=.5+.7*uBass+.2*uBeat;
  vec3 l=normalize(vec3(uSun.x,.4,-.25));float s=max(dot(n,l),0.),rim=pow(1.-max(dot(n,v),0.),3.);vec4 t=texture2D(uTx,vec2(vQ.x*.159*2.+vA*3.,y*vQ.z*.018+vA));vec3 c;
  if(uN==0){c=vec3(.07,.06,.065)*(.3+s*1.3)*(.4+t.r);float w=smoothstep(.09,.0,abs(texture2D(uTx,vec2(vQ.x*.477+vA*3.,y*.22-uT*.006)).r-.5))*smoothstep(.35,.95,y);c+=vec3(1.,.25,.04)*(w*.75+smoothstep(.93,1.,y)*.8)*pulse;}
  else if(uN==1){c=mix(vec3(.07,.05,.14),vec3(.32,.27,.5),s)*(.5+.6*t.r)+vec3(.3,.22,.8)*rim*.5+vec3(.1,.5,.4)*smoothstep(.06,.0,t.g)*.3*pulse;c+=vec3(.25,.15,.7)*(1.-y)*.12*pulse;}
  else if(uN==4){float cap=smoothstep(.63,.68,y),gl=.5+.5*sin(vQ.x*18.+vA*9.);c=mix(vec3(.04,.09,.075),vec3(.10,.05,.13),cap)*(.25+s)*(.5+.7*t.r)+mix(vec3(.1,.8,.5),vec3(.65,.2,.95),step(.5,vA))*(rim*.35+smoothstep(.70,.62,y)*smoothstep(.50,.63,y)*(.4+.6*gl)*.9*pulse+cap*smoothstep(.5,.75,t.b+t.r*.4)*.6*pulse);}
  else if(uN==5){c=vec3(.10,.09,.085)*(.15+s*1.2)*(.5+.6*t.r)+uAir*rim*.45;}
  else if(uN==6||uN==8&&false){c=vec3(.05,.06,.085)*(.2+s*1.2)+uAir*rim*.12;float fl=y*vQ.z*.9,wn=vQ.x*7.;float on=step(.6,fract(sin(floor(fl)*12.9+floor(wn)*78.2+vA*40.)*4375.5)),k=smoothstep(.45,.25,abs(fract(fl)-.5))*smoothstep(.45,.2,abs(fract(wn)-.5));k=mix(k,.3,smoothstep(.3,1.,fwidth(fl)));
   c+=mix(vec3(1.,.7,.35),vec3(.45,.7,1.),step(.4,vA))*on*k*.6*pulse*(1.-hz*.5)+vec3(.4,.65,1.)*(smoothstep(.02,.0,abs(y-.55))+smoothstep(.02,.0,abs(y-.8)))*.8*pulse+vec3(1.,.1,.08)*smoothstep(.97,1.,y)*pulse;}
  else if(uN==7){c=vec3(.11,.06,.075)*(.2+s*1.3)*(.4+t.r)+vec3(1.,.28,.16)*smoothstep(.07,.0,t.g)*.8*pulse+vec3(1.,.2,.12)*smoothstep(.45,.0,y)*.45*pulse;}
  else if(uN==8){float sk=smoothstep(.35,.0,abs(fract(y*22.)-.5))*smoothstep(.55,.9,sin(vQ.x+1.57));c=vec3(.03,.04,.045)*(.3+s*1.2)*(.5+.6*t.r)+uAir*rim*.5+vec3(.5,.95,1.)*sk*.35*pulse;}
  else{c=vec3(.25,.205,.15)*(.13+s*.95)*(.45+.75*t.g)+uAir*rim*.16;float fl=vQ.y*vQ.z*1.3,wn=vQ.x*6.366; // rows of lit windows
   float on=step(.66,fract(sin(floor(fl)*12.9+floor(wn)*78.2+vA*40.)*4375.5)),k=smoothstep(.45,.25,abs(fract(fl)-.5))*smoothstep(.45,.2,abs(fract(wn)-.5));k=mix(k,.35,smoothstep(.3,1.,fwidth(fl)));
   c+=vec3(1.,.6,.22)*on*k*.75*pulse*(1.-hz*.6);c+=vec3(1.,.2,.08)*smoothstep(.985,1.,y)*pulse;}
  c=mix(c,uAir*.17,hz*.75);float a=vF*smoothstep(0.,uN==0?.22:uN==7?.01:.09,y);gl_FragColor=vec4(c*a,a)*uW;}`},-7);

 /* Soft columns: ash over the volcanoes, thin geysers on the ice, thunderheads on the storm world. */
 const pl=new THREE.PlaneGeometry(1,1,1,8);pl.translate(0,.5,0);
 const col=add(instanced(pl,NB2,i=>spots[i],4),{depthWrite:false,
 vertexShader:`${STAND}varying vec2 vU;void main(){float y=position.y,H,Wd,y0=-1.5,on=1.;
  if(uN==4){H=30.+aI.z*40.;Wd=mix(5.,26.,y);on=step(aI.w,.5);}
  else if(uN==7){H=40.+aI.z*50.;Wd=mix(10.,34.,y);on=step(aI.w,.5);}
  else if(uN==0){y0+=(16.+aI.w*16.)*.96;H=46.+aI.z*40.;Wd=mix(7.,42.,pow(y,.8));on=step(.45,aI.w);}
  else if(uN==1){H=26.+aI.z*34.;Wd=mix(1.5,13.,y);on=step(aI.w,.4);}
  else{H=30.+aI.w*38.;Wd=62.+aI.z*50.;y0=-10.;}
  vec3 f=foot(0.);y0*=vF;float drift=uN==3?0.:y*y*(uN==0?22.:8.)*(uSun.x<0.?1.:-1.);vU=vec2(uv.x,y);vQ=vec4(H/Wd,aI.w,H,Wd);
  far(f+vec3(position.x*Wd+drift,y0+y*H*vF,0.)*on);}`,
 fragmentShader:`varying vec3 vP;varying vec4 vQ;varying float vA,vF;varying vec2 vU;${PLG}void main(){float x=vU.x*2.-1.,y=vU.y,hz=smoothstep(60.,420.,-vP.z),pulse=.5+.7*uBass+.2*uBeat;vec3 c;float a;
  if(uN==3){vec2 q=vec2(x*.24,y*.2)+vA*vec2(7.,3.);float n=texture2D(uTx,q).r*.6+texture2D(uTx,q*2.7+uT*.002).a*.4,nl=texture2D(uTx,q+vec2(.012*sign(uSun.x),.016)).r*.6+texture2D(uTx,q*2.7+vec2(.02*sign(uSun.x),.03)).a*.4;
   float top=.8+.1*sin(vA*20.+x*3.),w=mix(.42,.86,smoothstep(.45,.8,y))+(n-.5)*.7; // a flat anvil on a narrower tower
   a=smoothstep(w,w-.22,abs(x))*smoothstep(top+(n-.5)*.35,top-.12+(n-.5)*.35,y)*smoothstep(0.,.35,y)*smoothstep(1.,.78,abs(x));
   c=mix(vec3(.03,.05,.07),vec3(.36,.43,.48),clamp(.4+(n-nl)*5.+x*sign(uSun.x)*.22,0.,1.))*(.35+.8*y);float f=bolt(vA*7.3);c+=vec3(.42,.6,1.)*f*smoothstep(.9,.0,length(vec2(x*1.3,(y-.45)*1.8)))*(.25+n)*.95;a*=.94;}
  else{vec2 q=vec2(x*.13*(.4+y),y*vQ.x*.13-uT*(uN==0?.012:.03))+vA*5.;float n=texture2D(uTx,q).r*.6+texture2D(uTx,q*3.1).a*.4;
   a=smoothstep(1.,.35,abs(x)+(n-.5)*.9)*smoothstep(1.,.45,y+(n-.5)*.4);
   if(uN==4){a*=.5*smoothstep(1.,.2,y);float sp=smoothstep(.62,.8,texture2D(uTx,q*4.).b+n*.35);c=mix(vec3(.15,.9,.6),vec3(.7,.35,1.),step(.5,vA))*(.10+.25*n+sp*.9*pulse);}
   else if(uN==7){a*=.8*smoothstep(1.,.25,y);c=vec3(.10,.04,.05)*(.4+n)+vec3(1.,.22,.12)*exp(-y*3.5)*(.2+n)*.8*pulse;}
   else if(uN==0){a*=.9;c=vec3(.075,.06,.065)*(.4+1.3*n)*(1.+.8*x*sign(uSun.x))+vec3(1.,.24,.04)*exp(-y*6.)*(.25+n)*.85*pulse;}
   else{a*=.42*smoothstep(1.,.3,y);c=vec3(.4,.4,.75)*(.4+.6*n);}}
  c=mix(c,uAir*.17,hz*.7);a*=vF;gl_FragColor=vec4(c*a,a)*uW;}`,side:THREE.DoubleSide},-6);
 PL.o=[sheet,body,col]}

/* dt seconds, v road speed, w weight 0..1, n which planet. A change of planet sinks the old one before the new one rises. */
function drawPlanet(dt,v,I,w,n){
 if(!PL.o)return;w=clamp(w);n=(floor(n)%PLW.length+PLW.length)%PLW.length;
 if(n!=PL.n&&(PL.k*w<.004||PL.n<0)){PL.n=n;const p=PLW[n],u=PL.u;u.uN.value=n;u.uAir.value.fromArray(p.air);u.uSun.value.fromArray(p.sun);u.uM1.value.fromArray(p.m1);u.uM2.value.fromArray(p.m2);u.uRing.value.fromArray(p.ring)}
 PL.k=w<=0?1:clamp(PL.k+(n==PL.n?dt:-dt)*.9);
 PL.s=(PL.s+v*dt)%PLL;const k=w*PL.k,e=k*k*(3-2*k),[a,b,c]=PL.o;PL.u.uS.value=PL.s;PL.u.uNar.value=!FLAT?.62:1;PL.t=PL.t+dt*(.4+.6*I);
 PLe.set(-.19,0,(n%2?1:-1)*.1+.09*sin(PL.t*.11)+(PLC.sd||1)*(1.15*mgS(PL.kk||0)+1.25*mgS((PL.l||0)*1.5)));PLe.x+=.10*mgS(PL.l||0);PL.u.uTip.value.setFromMatrix4(PLm.makeRotationFromEuler(PLe));PL.u.uW.value=min(1,e*1.6);{const l=PLC.lv||0,k=w>0&&PLC.now=='orbit'?1-arK():0;PL.u.uSink.value=max(190*(1-e)**2,700*k**2+900*l**3);PL.kk=k;PL.l=l}
 a.visible=k>.002;b.visible=a.visible&&PL.n!=3;c.visible=a.visible&&[0,1,3,4,7].includes(PL.n)}
