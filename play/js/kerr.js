/* ---------- THE MAELSTROM ----------
   A spinning black hole pulls a star apart. The road follows the star's matter: past the star, along the stream while it is drawn out into
   thin strands that glimmer and turn redder the deeper they fall, over the horizon, and down to the singularity, which in a spinning hole is a
   ring. It is pure white, and shows only when the ship is deep inside. There the ship circles it, in a fight with The Red Vesper (t-vesper.js),
   until the time drive is full and throws it out again. PLC.q, 0 to 1, drives the way in; KR.orb the circling; KR.sl the slingshot. */
const KR={o:[],V:0,X:0,orb:0,sl:0,pos:null};
const KRV=`uniform vec4 uS,uH;uniform vec3 uX,uY;uniform vec4 uE;uniform float uV,uW,uIn,uT,uBeat,uBass;uniform float uBands[32];
 // uS: the star (or where the stream comes from) and its size. uH: the hole and its horizon. uE: first and last radius of the spiral, its turns, its first angle
 vec3 kSp(float u){float a=uE.w+uE.z*6.2832*pow(u,1.25),r=mix(uE.x,uE.y,1.-pow(1.-u,1.6));return uH.xyz+(uX*cos(a)+uY*sin(a))*r;}
 vec3 kP(float t){const float J=.46;if(t>=J)return kSp((t-J)/(1.-J));float s=t/J,o=1.-s;vec3 b=kSp(0.),v=normalize(kSp(.02)-b),d=normalize(uH.xyz-uS.xyz),a=uS.xyz+d*uS.w*.8;float L=length(b-a);
  return a*o*o*o+(a+d*L*.35)*3.*o*o*s+(b-v*L*.42)*3.*o*s*s+b*s*s*s;}
 // the cloth of the stream: as wide as the star where it leaves, then pulled thinner and thinner
 float kWd(float t){return uS.w*(.50*pow(1.-min(1.,t/.62),2.2)+.055)*(1.-smoothstep(.80,1.,t))+.0;}
 vec3 kOff(float t,vec3 T,vec2 o){vec3 s=normalize(cross(T,vec3(0.,1.,.02))),u=cross(s,T);return(s*o.x+u*o.y*.7)*kWd(t);}
 float kSee(vec3 p){vec3 e=normalize(cameraPosition-uH.xyz),d=p-uH.xyz;float b=dot(d,e);return b>0.?1.:mix(smoothstep(uH.w*.96,uH.w*1.06,length(d-e*b)),1.,uIn);}
 vec4 kOut(vec3 p){vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);q.z=q.w*.9999;return q;}`;
function makeKerr(){const u=KR.u={uS:{value:new THREE.Vector4()},uH:{value:new THREE.Vector4()},uX:{value:V3(1,0,0)},uY:{value:V3(0,1,0)},uE:{value:new THREE.Vector4()},uV:{value:0},uW:{value:0},uIn:{value:0},uC:{value:.5},uEat:{value:0},uDeep:{value:0},uOrb:{value:0},uSl:{value:0},uSt:{value:2},uHot:{value:0},uN:CO.u.uN},U={...common(),uPx:U3.uPx,...u};
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;KR.o.push(o);return o};
 // the star, drawn out to a point on the side that faces the hole
 const SV=KRV+`uniform float uEat;varying vec3 vN,vW,vO;varying float vP;`;
 KR.cor=add(new THREE.PlaneGeometry(2,2),mat({...MGglow,uniforms:U,vertexShader:SV+`varying vec2 q;void main(){q=position.xy*4.;vec4 p=viewMatrix*vec4(uS.xyz,1.);p.xy+=q*uS.w;gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.9999;}`,
  fragmentShader:MGN+`varying vec2 q;uniform float uW,uT,uBeat;void main(){float r=length(q),e=max(r-.9,0.);vec2 d=q/r;float n=texture2D(uN,d*.35+vec2(r*.10-uT*.04,uT*.01)).g,m=texture2D(uN,d*1.1-vec2(r*.16-uT*.07,.3)).b;vec3 c=(vec3(1.,.62,.26)*exp(-e*2.4)*.75+vec3(1.,.36,.12)*exp(-e*1.05)*(.12+.55*n*m))*smoothstep(4.,2.2,r)*(.85+.3*uBeat)*uW;${MGout}}`}),-4.3);
 KR.star=add(new THREE.SphereGeometry(1,72,48),mat({transparent:true,uniforms:U,vertexShader:SV+`void main(){vec3 n=normalize(position),d=normalize(uH.xyz-uS.xyz);float k=max(dot(n,d),0.),l=1.+pow(k,7.)*(.55+.9*uEat)+.05*uBass;vec3 s=n*l;s-=(s-d*dot(s,d))*(.10+.22*uEat)*smoothstep(-.2,1.,dot(n,d));vP=k;vO=n;vN=n;vW=uS.xyz+s*uS.w;gl_Position=kOut(vW);}`,
  fragmentShader:MGN+`varying vec3 vN,vW,vO;varying float vP;uniform float uW,uT,uBeat,uEat;void main(){vec3 n=normalize(vN);float m=max(dot(n,normalize(cameraPosition-vW)),0.);vec3 q=vO*.42+vec3(uT*.006,0.,uT*.004);float g=tri(q*1.7,vO).b*.6+tri(q*4.3+.3,vO).b*.4,b=tri(q*.6+.7,vO).g;
   vec3 c=mix(vec3(.85,.20,.04),vec3(1.,.66,.26),smoothstep(.25,.75,g))+vec3(1.,.85,.6)*pow(g,4.)*.8;c*=.42+.75*m;c*=1.-.6*smoothstep(.60,.78,b);c+=vec3(1.,.55,.22)*pow(1.-m,3.)*.6+vec3(1.,.86,.62)*pow(vP,5.)*.8;c*=.92+.2*uBeat;gl_FragColor=vec4(min(c,vec3(1.)),uW);}`}),-4.2);
 // the hole and its disk. The spin drags the shadow out of round and piles the light up on the side that comes towards us
 KR.hole=add(new THREE.PlaneGeometry(11.4,11.4),mat({...BHglass,uniforms:{...U,uBp:U3.uBp},vertexShader:BHQV.replace(/}$/,'gl_Position.z=gl_Position.w*.9999;}'),fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uW,uBp;uniform vec4 uH;${GLSL_LIT}${BHN}${BHOLE}${BHRB}
  void main(){vec2 p=vU/1.06;float r=length(p),ed=1.-SS(4.4,5.3,r);if(ed<=0.)discard;vec2 k=p;k.x+=.17*exp(-r*r*.45);k.x*=1.+.13*SS(0.,-1.,p.x)*exp(-r*r*.3);vec4 c=bhole(k);
   float a=atan(p.y*2.6,p.x)/TAU,l=log(max(r,.1)),n=bhP(vec2(a*7.+l*4.2+uV*.55,l*1.6),7.)*.6+bhP(vec2(a*31.+l*17.+uV*1.6,l*5.+uV*.4),31.)*.4,side=SS(1.,-1.,p.x/max(r,1.));
   c.rgb*=mix(vec3(.62,.36,.26),vec3(.82,.92,1.2),side);c.rgb=c.rgb/(1.+.30*dot(c.rgb,vec3(.33)));c.a=max(c.a,.92*(1.-SS(1.7,3.2,r)));c.rgb+=mix(vec3(.9,.25,.08),vec3(.5,.7,1.),side)*pow(n,3.2)*SS(1.3,2.2,r)*.55*(1.-c.a);
   // up to the horizon the rainbow stars burn on, between and behind the hot matter
   {vec2 b=p*(1.-1./max(r*r,1.))*uH.w/110.;c.rgb+=(rb(b,6.,5.)+rb(b,3.5,57.)*.8)*SS(1.02,1.12,r)*SS(12.,24.,uH.w)*(1.-.8*clamp(dot(c.rgb,vec3(.6)),0.,1.));}
   gl_FragColor=vec4(c.rgb,clamp(max(c.a,max(c.r,max(c.g,c.b))*.8),0.,1.))*ed*uW;}`}),-4.1);
 // the ring: all that is left at the bottom. Pure white, and nothing at all to be seen of it until the ship is deep enough
 KR.ring=add(new THREE.PlaneGeometry(12,12),mat({...BHglass,uniforms:U,vertexShader:BHQV.replace(/}$/,'gl_Position.z=gl_Position.w*.9999;}'),fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uW,uV,uDeep,uC;${GLSL_LIT}${BHN}
  void main(){vec2 p=vU,q=vec2(p.x,p.y/uC);float r=length(q)+.0001,a=atan(q.y,q.x)/TAU,ed=1.-SS(3.6,6.,length(p));if(ed<=0.)discard;
   float g=r/length(vec2(q.x,q.y/uC)),n=bhP(vec2(a*26.-uV*1.1,uV*.35),26.)*.55+bhP(vec2(a*90.-uV*2.3,uV*.8+3.),90.)*.45,d=(r-1.)*g+.016*(n-.5),aa=clamp(fwidth(d),.002,.1),x=abs(d);
   float k=1.-SS(.020+aa*.5,.034+aa*1.5,x),h=exp(-x*15.)*.62+exp(-x*4.6)*.20+exp(-x*1.5)*.055;
   float hair=pow(bhP(vec2(a*150.-uV*2.,1.+uV*.2),150.),7.)*exp(-x*3.2)*1.5;
   vec3 c=vec3(1.)*(k*1.6+(h+hair)*(.60+1.0*uSing));
   // light that tried to get away from it: thin hoops, red already
   for(int i=1;i<5;i++){float f=float(i),R=1.+.10*f*f+.16*f,e=(r-R)*g+.02*sin(a*TAU*(2.+f)+uV*(.4+.1*f));c+=mix(vec3(1.,.30,.10),vec3(.8,.03,.015),f/4.)*exp(-pow(e/(.004+.002*f+aa),2.))*.8*SS(.35,.75,bhP(vec2(a*(14.+f*7.)+uV*(.5-.1*f),f*3.),14.+f*7.));}
   c*=ed*uW*uDeep;gl_FragColor=vec4(min(c,vec3(1.)),min(1.,max(c.r,max(c.g,c.b))));}`}),-4.0);
 // the stream: cloth of plasma, then threads, then gaps
 const rb=new THREE.PlaneGeometry(1,2,84,1);rb.translate(.5,0,0);
 add(instanced(rb,96,i=>{const a=random()*TAU,r=Math.sqrt(random())*(i<14?.6:1);return[cos(a)*r,sin(a)*r,random(),i<14?1:0]},4),mat({...MGglow,uniforms:U,vertexShader:`attribute vec4 aI;varying vec2 q;varying vec4 vI;varying float vA;`+KRV+`void main(){float t=position.x*.94;vec3 a=kP(t),T=normalize(kP(t+.006)-a);
   vec2 o=aI.xy*(1.+.25*sin(t*17.+aI.z*40.+uT*.8));vec3 p=a+kOff(t,T,o),e=cameraPosition-p;float D=length(e),w=uS.w*mix(.012,.004,smoothstep(.1,.5,t))*(.6+aI.z);w=mix(w,uS.w*(.34*pow(1.-min(1.,t/.42),2.)+.012),aI.w);w=max(w,D*.0011)*(1.-.35*uIn);
   p+=normalize(cross(T,e))*position.y*w;q=vec2(t,position.y);vI=aI;vA=kSee(p)*smoothstep(3.,16.,D);gl_Position=kOut(p);}`,
  fragmentShader:MGN+`varying vec2 q;varying vec4 vI;varying float vA;uniform float uV,uW,uBeat,uIn;void main(){float t=q.x,x=pow(t,1.35),e=pow(max(0.,1.-abs(q.y)),mix(1.4,2.2,vI.w));
   vec4 A=texture2D(uN,vec2(x*3.4-uV*.26*(.8+.4*vI.z),vI.z*7.+q.y*.05*vI.w)),B=texture2D(uN,vec2(x*11.-uV*.8,vI.z*3.+q.y*.12));
   float brk=smoothstep(.40,.86,t),n=A.b*.55+B.b*.45,k=mix(1.,smoothstep(brk*.62+.10,brk*.62+.24,n),smoothstep(.34,.5,t));
   vec3 c=mix(vec3(1.,.42,.12),vec3(1.,.80,.50),smoothstep(0.,.45,t));c=mix(c,vec3(1.,.20,.06),smoothstep(.34,.66,t));c=mix(c,vec3(.62,.02,.015),smoothstep(.62,.92,t));c=mix(c,vec3(1.,.62,.40),pow(n,3.)*.6);
   c*=e*k*(.22+1.35*n*n)*mix(1.,.30,vI.w)*mix(1.,.30,smoothstep(.22,.55,t))*smoothstep(0.,.03,t)*(1.-smoothstep(.72,.94,t))*vA*uW*(.8+.45*uBeat)*(1.-.9*uIn);${MGout}}`}),-3.6);
 // the strands: what the threads come apart into. Long, thin as hair, each with a glint running along it, redder the deeper it has fallen.
 // kind 0 falls along the stream, kind 1 circles the ring, out past the ship and round again. In the slingshot they all become a tunnel.
 const sg=new THREE.PlaneGeometry(1,2,9,1);sg.translate(.5,0,0);
 add(instanced(sg,1500,i=>{const a=random()*TAU,r=random();return i<760?[cos(a)*r,sin(a)*r,random(),random()]:[2+random(),(random()-.5)*2,random(),random()]},4),mat({...MGglow,uniforms:U,vertexShader:`attribute vec4 aI;uniform float uOrb,uSl,uDeep,uNote[12],uHit[9];varying vec2 q;varying vec4 vC;varying float vS;`+KRV+`
  vec3 tun(float x,float a,float h){float z=-190.+215.*fract(h+uV*.085*(.7+.6*x))+x*0.;float R=9.+46.*x*x+4.*h;return vec3(cos(a)*R,9.+sin(a)*R,z);}
  void main(){float s=position.x,k=step(1.5,aI.x),A=1.,red,w0;vec3 p,T;
   if(k<.5){float f=fract(aI.z+uV*.026*(.75+.5*aI.w)),t0=mix(.24+.12*aI.w,1.,pow(f,.85)),L=(.020+.045*aI.w)*(1.+1.6*uIn),t=clamp(t0+L*(s-.5),0.,.9995);vec3 a=kP(t);T=normalize(kP(min(t,.99)+.006)-kP(min(t,.99)));
    float loose=1.+6.5*smoothstep(.36,.72,t);p=a+kOff(t,T,aI.xy*loose);p+=(uX*cos(aI.w*40.+uT)+uY*sin(aI.w*40.+uT))*uE.x*.05*(aI.w-.5)*smoothstep(.4,.6,t)*(1.-smoothstep(.85,1.,t));
    A=smoothstep(.26,.50,t)*(1.-smoothstep(.93,1.,t))*kSee(p)*(1.-.7*uOrb);red=max(smoothstep(.36,.95,t),uIn*.55);w0=1.;}
   else{float h=aI.x-2.,R=uE.y*(1.25+.5*h)+92.*h*h*h,om=7.5/(R+9.),a=aI.z*6.2832+uV*om*2.2,L=.22+.62*aI.w*(1.-.45*h);a+=L*(s-.5);vec3 N=cross(uX,uY);
    p=uH.xyz+(uX*cos(a)+uY*sin(a))*R+N*(aI.y*R*.16+sin(a*2.+aI.w*9.)*R*.03);T=normalize(uY*cos(a)-uX*sin(a));A=uIn*(1.1+.6*h);red=mix(1.,.45,h);w0=1.15;}
   if(uSl>.001){float x=fract(aI.w*7.3+aI.z),a=aI.z*6.2832*3.+aI.w*20.,h=fract(aI.w*13.7+aI.y);vec3 b=tun(x,a,h);b.z+=-(s-.5)*mix(10.,34.,uSl)*(.4+aI.w);p=mix(p,b,uSl);T=normalize(mix(T,vec3(0.,0.,1.),uSl)+1e-4);A=mix(A,.9*smoothstep(-185.,-120.,b.z)*smoothstep(24.,0.,b.z),uSl);w0=mix(w0,1.5,uSl);}
   vec3 e=cameraPosition-p;float D=length(e),w=max(.030*(.5+aI.w)*w0,D*.0012)*(1.+.5*uBeat);p+=normalize(cross(T,e)+1e-5)*position.y*w;
   float b=.8*uNote[int(aI.w*11.99)]+.3*uHit[int(aI.z*5.99)+2];q=vec2(s,position.y);vS=fract(aI.z*5.+uT*(.35+.5*aI.w)*(1.+2.*uSl));
   vec3 c=mix(vec3(1.,.66,.30),vec3(1.,.21,.055),smoothstep(0.,.45,red));c=mix(c,vec3(.74,.022,.018),smoothstep(.45,1.,red));c=mix(c,mix(vec3(1.,.72,.40),vec3(.72,.86,1.),step(.5,aI.w)),uSl*uSl);
   vC=vec4(c,A*(.34+.9*b+.3*uBeat)*uW*smoothstep(3.,13.,D));gl_Position=kOut(p);}`,
  fragmentShader:`varying vec2 q;varying vec4 vC;varying float vS;void main(){float e=pow(max(0.,1.-abs(q.y)),1.3),t=q.x,f=smoothstep(0.,.25,t)*smoothstep(1.,.75,t),x=(t-vS*1.4+.2)*9.,g=exp(-x*x);vec3 c=(vC.rgb*(.55+1.5*g)+mix(vC.rgb,vec3(1.,.86,.76),.7)*g*g*1.2)*e*f*vC.a;${MGout}}`}),-3.5)}
function drawKerr(dt,I,w){for(const o of KR.o)o.visible=w>.01;if(w<=.01){KR.said=0;KR.orb=KR.sl=0;KR.pos=null;return}
 const u=KR.u,q=PLC.q,S=(a,b)=>mgS((q-a)/(b-a)),port=!FLAT,nar=port?.6:1,b=bend(85),i=S(.56,.66),e=1-Math.exp(-dt*1.5);KR.X=lerp(KR.X,b[0]*.45,e);KR.Y=lerp(KR.Y??0,b[1]*.35,e);
 const B=G.boss?.def?.drive,sg=G.sling,on=B||sg;KR.orb=sg?1:clamp(KR.orb+(on?dt/5:-dt/5));const O=mgS(KR.orb),J=slK(),near=J.dive,past=mgS(((sg?.t||0)-.5)/1.6),out=J.out;
 u.uV.value+=dt*(1+.7*I+M.bass*.8)*(1+1.2*J.pass+2*near+2*out);u.uW.value=mgS(w*1.2)*(sg?1-sm5(sg.t,SLT.out+.3,SLT.top-.4):1);u.uIn.value=i;u.uEat.value=S(0,.45);u.uDeep.value=S(.80,.98)*(1-past);u.uOrb.value=O;u.uSl.value=0;
 // the hole comes up slowly, then all at once
 const R=(8.5+9*S(0,.34)+17*S(.26,.50)+230*S(.46,.65)**2)*(port?.8:1)*(KR.ar=lerp(.05,1,arK()**1.3)),hx=lerp(-16*nar,0,S(.1,.45))+KR.X,hy=lerp(30,24,S(0,.45))+KR.Y;
 // the ring: far down in the dark at first. Then the ship goes round it: it hangs inside the curve of the road and turns, seen from every side
 const x=clamp((q-.66)/.34),ph=(KR.ph=(KR.ph||0)+dt*(.16+.10*M.bass)*O),nr=port?.62:1;
 let rr=3+8*mgS(x),c=lerp(.30,.62,mgS(x)),roll=lerp(-.34,.35,S(.6,1)),tx=lerp(hx,KR.X*.6,i),ty=lerp(hy,lerp(29,22,mgS(x)),i),tz=lerp(-120,-92,i);
 rr=lerp(rr,13.5*nr*(1+.03*M.pulse),O);c=lerp(c,.46+.34*sin(ph*1.7),O);roll=lerp(roll,.35+.55*sin(ph),O);tx=lerp(tx,(15+7*sin(ph*.8))*nr,O);ty=lerp(ty,19+3*sin(ph*1.3),O);tz=lerp(tz,-80,O);
 // the slingshot takes it from here (slRing in t-vesper.js): only the threads around it are still drawn by this file
 (KR.pos??=V3(0,0,0)).set(tx,ty,tz);
 u.uH.value.set(tx,ty,tz,R);const inc=lerp(.287,c,i),ca=cos(roll),sa=sin(roll),dp=-Math.sqrt(1-inc*inc);u.uX.value.set(ca,sa,0);u.uY.value.set(-sa*inc,ca*inc,dp);
 {const f=KR.fp??=[V3(),V3(),V3()];f[0].set(tx,ty,tz);f[1].set(ca*rr,sa*rr,0);f[2].set(-sa*inc*rr,ca*inc*rr,dp*rr);if(sg){const[C]=slRing();KR.pos.copy(C);u.uH.value.set(C.x,C.y+2,C.z,R);rr=lerp(rr,34,near);const y=lerp(1,.35,near);u.uX.value.set(ca,lerp(sa,.1,near),0).normalize();u.uY.value.set(-sa*inc*y,ca*inc*y,dp).normalize()}}
 u.uE.value.set(lerp(min(R*3.7,95),rr*3.1+5,i),lerp(min(R*1.5,60),rr,i),lerp(1.35,1.6,i),lerp(.35,-.5,i));u.uC.value=c;
 // the star slides past on the right while it is used up
 const a=S(.05,.50);u.uS.value.set(lerp(lerp(60,46,a),14,i)*nar+KR.X*(1-a),lerp(lerp(33,27,a),20,i),lerp(-132,34,a),lerp(lerp(17,9.5,S(.1,.55)),8,i)*KR.ar);
 KR.star.visible=KR.cor.visible=a<.999&&w>.01;KR.hole.visible=i<.999;KR.hole.position.set(tx,ty,tz);KR.hole.rotation.z=roll;KR.hole.scale.setScalar(R/1.06);
 KR.ring.visible=u.uDeep.value>.005;KR.ring.position.set(tx,ty,tz);KR.ring.rotation.z=roll;KR.ring.scale.setScalar(rr);
 if(q>.53&&!KR.said&&G.mode=='play'&&PLC.now=='kerr'&&!on){KR.said=1;say('The horizon','Follow the strands down');G.shake=max(G.shake,.5)}}
