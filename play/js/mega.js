/* ---------- SUPERSTRUCTURES ----------
   Three more places. THE RING: a world built as a thin band round its sun. The road comes in from below, under its outer side, swings up over the rim, flies along the
   landscape on the inside, and leaves with a slingshot round the sun. THE QUARRY: machines feed on the jets and the disk of a black hole, and the road goes down to that disk and round along it.
   THE WAR WORLDS: a moon and two planets with engines, guns and a crew, fighting each other across the road. */
const MG={r:{o:[]},q:{o:[]},w:{o:[],s:[]}},MGglow={transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide},MGout='gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));',mgS=x=>{x=clamp(x);return x*x*(3-2*x)};
const MGN=`uniform sampler2D uN;vec4 tri(vec3 p,vec3 n){vec3 w=n*n;w*=w;w/=w.x+w.y+w.z;return texture2D(uN,p.yz)*w.x+texture2D(uN,p.zx)*w.y+texture2D(uN,p.xy)*w.z;}float mh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;

/* THE RING */
const RWL=4000, // the length after which the ground repeats
RINGT=10,RSC=.42,RRAD=4000/TAU,// seconds to arrive, size, radius in ring units: 4000 once round, so that the ground closes without a seam
RWV=`uniform mat4 uM;uniform float uS,uW,uT,uBeat,uBass;const float RR=636.6198;
 // t: angle round the ring from the lowest point, x: across, h: over the ground. The sun is at the origin
 vec3 rl(float t,float x,float h){return vec3(x,-cos(t)*(RR-h),-sin(t)*(RR-h));}vec3 rw(float t,float x,float h){return (uM*vec4(rl(t,x,h),1.)).xyz;}
 // everything here lies behind the road, however the road bends
 vec4 far(vec3 p){vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);float d=max(q.w,0.);q.z=q.w*(.998+.0019*d/(d+260.));return q;}`;
function makeRing(){const u=MG.r.u={uM:{value:new THREE.Matrix4()},uS:{value:0},uW:{value:0},uN:CO.u.uN},U={...common(),...u};
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;MG.r.o.push(o);return o};
 const g=new THREE.PlaneGeometry(1,1,40,420);
 add(g,mat({side:THREE.DoubleSide,uniforms:U,vertexShader:RWV+`varying vec3 q,w;varying float vT;void main(){float k=position.y+.5,t=k*6.2831853,v=position.x*2.,a=abs(v),x,h;
   if(a<.86){x=v/.86*92.;h=0.;}else{float e=(a-.86)/.14;x=sign(v)*(92.+3.*smoothstep(.0,.25,e)-0.*e);h=19.*min(1.,e*1.6)-60.*max(0.,e-.75);x=sign(v)*(92.+(e>.62?5.:2.*e));}
   q=vec3(x,t*RR,h);vT=t;w=rw(t,x,h);gl_Position=far(w);}`,
 fragmentShader:MGN+GLWIN+`varying vec3 q,w;varying float vT;uniform float uS,uW,uT,uBeat,uBass;uniform float uBands[32];
 void main(){float s=q.y+uS,D=length(cameraPosition-w),px=fwidth(q.x)+fwidth(s)*.3;vec2 p=vec2(q.x,s);
  vec4 A=texture2D(uN,p*.00125),B=texture2D(uN,p*.005),C=texture2D(uN,p*.02);float ht=A.g*.62+B.g*.28+C.g*.10,edge=smoothstep(92.,70.,abs(q.x));ht=mix(.62,ht,edge);
  // shadow panels pass before the sun: day and night run along the band
  float day=smoothstep(-.25,.35,sin(s*.0109956+uT*.05)),land=smoothstep(.47,.50,ht);
  vec3 sea=mix(vec3(.004,.02,.035),vec3(.02,.12,.17),smoothstep(.30,.48,ht))*(.35+.8*day)+vec3(.35,.6,.7)*pow(C.b,3.)*.10*day;
  vec3 gr=mix(vec3(.06,.10,.05),vec3(.17,.13,.08),smoothstep(.52,.68,ht));gr=mix(gr,vec3(.20,.20,.21),smoothstep(.70,.80,ht));gr*=(.35+1.*C.g+.5*(C.a-.5))*(.16+.95*day);
  vec3 c=mix(sea,gr,land);c+=vec3(.2,.5,.6)*smoothstep(.03,.0,abs(ht-.485))*.10*(.3+day);
  // cities: a glow from afar, streets and blocks from near, traffic on the beat
  float ct=smoothstep(.50,.64,texture2D(uN,p*.0025+.37).g+.18*exp(-pow((abs(q.x)-34.)/16.,2.)))*land,fw=clamp(px*.9,0.,1.);vec2 b=p/4.,id=floor(b),f=abs(fract(b)-.5);float h=mh(mod(id,1000.));
  float bl=smoothstep(.46,.40,max(f.x,f.y)),lit=step(.45,h)*bl;vec3 lamp=mix(vec3(1.,.62,.28),vec3(.55,.78,1.),step(.72,h));
  c=mix(c,vec3(.035,.04,.055)*(.5+h)*(.4+day),ct*.8*(1.-fw*.6));c+=lamp*mix(lit*step(max(f.x,f.y),.30)*(.35+.65*step(.4,fract(h*17.+floor(uT*.4+h*9.)*.31))),.24,fw)*ct*(1.3-.6*day)*(.40+.35*uBeat+.8*uOct[int(clamp(fract(h*31.)*9.,0.,8.))]);
  vec2 rd=abs(fract(p/40.)-.5)*40.;float dash=step(.5,fract(p.y/14.-uT*2.2*sign(sin(floor(p.x/40.)*2.3)))),line=smoothstep(.55+px,.2,rd.x),lx=smoothstep(.55+px,.2,rd.y);c+=(vec3(1.,.8,.5)*line*(.18+.8*dash*(1.-fw))+vec3(.5,.75,1.)*lx*.16)*max(ct,.25*land)*(.5+.5*uBeat)*(1.-.5*fw);
  // clouds
  float cl=smoothstep(.56,.80,texture2D(uN,p*.00375+vec2(uT*.0008,.13)).g*.7+texture2D(uN,p*.0125-vec2(uT*.0015,0.)).g*.3);c=mix(c,vec3(.34,.40,.46)*(.12+.95*day),cl*.5*step(q.z,.1));
  // the rim: a wall of machine with lights along its top
  if(q.z>.05||abs(q.x)>92.2){float pan=mh(floor(vec2(s/9.,q.z/3.2))),se=max(smoothstep(.45,.49,abs(fract(s/9.)-.5)),smoothstep(.42,.48,abs(fract(q.z/3.2)-.5)));c=vec3(.10,.115,.14)*(.5+.7*pan)*(1.-.6*se*(1.-fw))*(.35+.8*day)+vec3(.35,.8,1.)*smoothstep(.9,.0,abs(q.z-15.5))*(.35+.9*uBands[int(mod(floor(s/18.),32.))])+lamp*step(.86,pan)*.18+windows(vec2(s*.35,q.z*.42),3.,vec3(.55,.78,1.),uBeat)*1.5;}
  else if(!gl_FrontFacing){ // the outer side: ribs, pipes, plates and the lights of the docks
   vec2 a=vec2(s/12.,q.x/11.5),i=floor(a),f2=abs(fract(a)-.5);float pan=mh(i),big=abs(fract(s/150.)-.5),rib=smoothstep(.44,.47,big),pipe=smoothstep(5.,1.,abs(abs(q.x)-52.))+smoothstep(4.,1.,abs(q.x));
    c=vec3(.085,.10,.125)*(.45+.8*pan)*(1.-.55*smoothstep(.43,.49,max(f2.x,f2.y))*(1.-fw))+vec3(.12,.14,.17)*rib+vec3(.09,.07,.06)*pipe;
    c+=vec3(.35,.8,1.)*smoothstep(.485,.497,big)*(.5+1.4*uBands[int(mod(floor(s/150.),32.))])+vec3(1.,.55,.2)*smoothstep(1.2,.3,abs(abs(q.x)-52.))*step(.5,fract(s/60.-uT*.8))*(.5+.8*uBeat)+windows(vec2(s*.12,q.x*.15),5.,vec3(1.,.72,.4),uBeat)*.7;}
  c*=1.75;vec3 air=vec3(.16,.34,.52);if(gl_FrontFacing&&q.z<.05){float hz=1.-exp(-D*.0011);c=mix(c,air*(.26+.40*day),hz*.45);}
  gl_FragColor=vec4(c*uW,1.);}`}),-3.9);
 // towers: three steps and a mast. They stand in clusters beside the road, never as high as it
 const tw=dyKit(a=>{const{box,cyl}=FL3;a(box,[0,.29,0],[0,0,0],[1,.58,1]);a(box,[0,.68,0],[0,0,0],[.72,.26,.72]);a(box,[0,.86,0],[0,0,0],[.44,.16,.44]);a(cyl,[0,1.06,0],[0,0,0],[.03,.32,.03],4);a(box,[0,.585,0],[0,0,0],[1.06,.012,1.06],2);a(box,[0,.815,0],[0,0,0],[.78,.012,.78],2)});
 add(instanced(tw,1500,i=>{const c=i%16,sd=c%2?1:-1,a=random()*TAU,r=Math.sqrt(random())*20;const cl=i%60;return[sd*max(19,14+((cl*7)%6)*11+cos(a)*r*.8),(cl/60+.0042*sin(a)*r/20+1)%1,random(),max(.12,1-r/22)]},4),mat({uniforms:U,vertexShader:`attribute vec4 aI;attribute float aG;varying vec3 vO,vN,vW,vS;varying float vG,vA;`+RWV+`
  void main(){float s=mod(aI.y*4000.-uS,4000.),t=s/RR,x=clamp(aI.x,-86.,86.),H=(8.+40.*aI.w*aI.w*smoothstep(12.,44.,abs(x))+9.*aI.w)*(.55+.75*aI.z),w=2.1+2.8*fract(aI.z*7.);vec3 n=vec3(0.,cos(t),sin(t)),f=vec3(0.,n.z,-n.y);vec3 p=position;vO=p*vec3(w,H,w);vN=vec3(1.,0.,0.)*normal.x+n*normal.y-f*normal.z;vG=aG;vA=aI.z;vS=vec3(x,s+uS,0.);vW=(uM*vec4(rl(t,x,p.y*H)+vec3(1.,0.,0.)*p.x*w-f*p.z*w,1.)).xyz;gl_Position=far(vW);}`,
  fragmentShader:MGN+`varying vec3 vO,vN,vW,vS;varying float vG,vA;uniform float uW,uT,uBeat;uniform float uBands[32];void main(){vec3 n=normalize(vN);float day=smoothstep(-.25,.35,sin(vS.y*.0109956+uT*.05)),d=max(dot(n,normalize(vec3(.35,.75,-.5))),0.);
   vec3 c=vec3(.10,.115,.15)*(.45+1.1*d*(.25+day))*(.7+.6*vA);vec2 g=abs(n.x)>.6?vO.zy:vO.xy;g*=vec2(2.,1.5);vec2 id=floor(g),f=abs(fract(g)-.5);float fw=clamp(length(fwidth(g))*1.1,0.,1.),h=mh(id+floor(vA*90.)),on=step(.52,h)*step(abs(n.y),.5);vec3 lamp=mix(vec3(1.,.66,.32),vec3(.5,.78,1.),step(.5,vA));
   if(vG<1.)c+=lamp*mix(on*step(max(f.x,f.y),.30),.2*step(abs(n.y),.5),fw)*(1.25-.45*day)*(.45+1.3*uBands[int(fract(vA*7.)*31.)]+.3*uBeat);if(vG>1.5&&vG<2.5)c=mix(lamp,vec3(1.),.3)*(.4+1.1*uBands[int(vA*31.)]);if(vG>3.5)c=vec3(1.,.16,.12)*(.3+.7*uBeat);
   vec3 air=vec3(.16,.34,.52);float hz=1.-exp(-length(cameraPosition-vW)*.0014);c=mix(c,air*(.30+.42*day),hz*.62);gl_FragColor=vec4(c*uW,1.);}`}),-3.8);
 // the sun in the middle: a ball of boiling light with a row of shadow panels round it
 add(new THREE.PlaneGeometry(2,2),mat({...MGglow,blending:THREE.NormalBlending,uniforms:U,vertexShader:RWV+`varying vec2 q;void main(){q=position.xy*4.;vec4 v=viewMatrix*vec4((uM*vec4(0.,0.,0.,1.)).xyz,1.);float d=length(v.xyz),R=130.*length(uM[0].xyz);
   vec3 f=normalize(v.xyz),r=normalize(cross(f,vec3(0.,1.,.001))),y=cross(r,f);float g=R/sqrt(max(1.-min(R*R/(d*d),.9),.1));v.xyz+=(r*position.x+y*position.y)*g*4.;gl_Position=projectionMatrix*v;float w=max(gl_Position.w,0.);gl_Position.z=gl_Position.w*(.998+.0019*w/(w+260.));}`,
  fragmentShader:MGN+`varying vec2 q;uniform float uW,uT,uBeat,uBass;void main(){float r=length(q),e=max(r-1.,0.),z=sqrt(max(0.,1.-r*r));vec3 n=vec3(q,z);float a=uT*.05;n.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xz;
   float g1=tri(n*.35+uT*.002,n).g,g2=tri(n*1.3-uT*.006,n).g,g3=tri(n*4.,n).b,k=g1*.5+g2*.35+g3*.15,core=smoothstep(1.01,.985,r);
   vec3 s=mix(vec3(1.,.36,.06),vec3(1.,.90,.62),smoothstep(.34,.66,k))*(.55+.65*z)+vec3(1.,.5,.15)*pow(1.-z,3.)*.8;s*=.95+.25*uBeat;
   float an=atan(q.y,q.x),ray=.6+.25*sin(an*7.+uT*.4+sin(an*3.-uT*.3)*2.)+.15*sin(an*17.-uT*.7);vec3 c=s*core+(1.-core)*(vec3(1.,.62,.28)*exp(-e*3.2)*(.55+.5*ray)+vec3(.7,.6,1.)*exp(-e*1.2)*.12*ray)*smoothstep(4.,2.4,r)*(.85+.35*uBass);
   float bar=step(.33,abs(fract(q.x*.8+uT*.05)-.5))*smoothstep(.13,.11,abs(q.y+.12*q.x-.02))*smoothstep(1.9,1.8,abs(q.x));c*=1.-.94*bar;c*=uW;gl_FragColor=vec4(c,clamp(max(core,bar*.9*step(r,1.9))*uW+max(c.r,c.b)*(1.-core),0.,1.));}`}),-3.85)}
/* The flight, in radii, seen from the sun: far below and outside, under the outer side, round the rim, along the landscape, then round the sun and out through the open side. */
const RPIN=new THREE.CatmullRomCurve3([[2.3,-1.7,4.4],[1.0,-1.62,2.55],[.36,-1.40,1.45],[.30,-1.16,.98],[.36,-.93,.68],[.16,-.81,.52],[0,-.816,.446]].map(p=>V3(...p))),RPM=new THREE.Matrix4(),RPL=new THREE.Matrix4();
function ringPose(){const P=PLC,a=clamp(P.ar??1),l=P.lv||0,k=1-(1-a)**1.7,p=RPIN.getPoint(k),o=V3(0,0,0),f=V3(0,0,0),up=V3(0,1,0);let roll=0;
 // over the landscape, low and along the ground, and near the end it lifts off and turns up to the sun
 const q=mgS((P.q-.45)/.5),th=lerp(-.5,.12,mgS(P.q*1.1)),r=lerp(.93,.66,q),g=th+1.02*q;f.set(0,sin(g),-cos(g));
 if(a<1){const m=mgS((k-.42)/.5),c=o.clone().sub(p).normalize();f.copy(c.lerp(f,m)).normalize();roll=.5*sin(PI*clamp((k-.5)*2))}else{p.set(0,-cos(th)*r,-sin(th)*r)}
 if(l>0){const C=new THREE.CatmullRomCurve3([p.clone(),p.clone().addScaledVector(f,.22).setX(.10),V3(.36,-.10,.02),V3(.26,.03,-.26),V3(-.20,.08,-.42),V3(-1.1,.2,-.40),V3(-3.4,.5,.3)]),e=l*l*.55+l*.45,t=C.getTangent(e),b=mgS(l*4);p.copy(C.getPoint(e));f.lerp(t,b).normalize();roll=-.75*sin(PI*clamp(l*1.15))}
 const s=P.sd||1;p.x*=s;f.x*=s;{const n=V3(0,-p.y,-p.z).normalize();up.lerp(n,a<1?mgS((k-.6)/.4):1-mgS(l*2)).normalize()}up.applyAxisAngle(f,-roll*s);RPL.lookAt(o,f,up);RPL.setPosition(p.multiplyScalar(RRAD));return RPM.copy(RPL).invert().premultiply(RPL.identity().makeScale(RSC,RSC,RSC))}
function drawRing(dt,v,w){const R=MG.r;for(const o of R.o)o.visible=w>.01;if(w<=.01)return;const u=R.u;u.uS.value=(u.uS.value+dt*v*3.2)%16000;u.uW.value=mgS(w*1.15);u.uM.value.copy(ringPose())}

/* THE QUARRY: one black hole. The road comes in from above, goes down to the disk and then round along it, close over the glowing gas.
   Machines stand round the jets and drink from them, and others skim the disk and leave dark furrows of light behind them. */
function makeQuarry(){const Q=MG.q,u=Q.u={uH:{value:[new THREE.Vector4(0,0,-150,10)]},uV:{value:0},uW:{value:0},uJ:{value:1},uAX:{value:V3(0,1,0)},uX:{value:V3(1,0,0)},uZ:{value:V3(0,0,1)},uN:CO.u.uN},U={...common(),...u};
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;Q.o.push(o);return o};
 const JV=`uniform vec4 uH[1];uniform vec3 uAX,uX,uZ;uniform float uV,uW,uJ,uT,uBeat,uBass;\n#define AX uAX\n#define BK (uH[0].w/8.4)\nvec4 kf(vec3 p){vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);q.z=q.w*.9998;return q;}`;
 // the disk, as a real surface in three thin sheets. ha 0: the half behind the hole, 1: the half before it
 const ring=new THREE.PlaneGeometry(1,1,200,46);
 for(const ha of[0,1])add(instanced(ring,2,i=>[i*1.6],1),mat({...BHglass,side:THREE.DoubleSide,uniforms:{...U,uHa:{value:ha}},vertexShader:`attribute float aI;varying vec3 q;varying float vN,vL,vD,vS;`+JV+`void main(){float a=position.x*6.28318531,k=position.y+.5,r=mix(1.5,10.,k*k*.6+k*.4),R=uH[0].w;vec3 d=uX*cos(a)+uZ*sin(a),t=-uX*sin(a)+uZ*cos(a),p=uH[0].xyz+d*r*R+uAX*aI*R*.035*(1.+r*.25);
   vec3 e=cameraPosition-uH[0].xyz;e-=uAX*dot(e,uAX);vN=dot(p-uH[0].xyz,normalize(e));q=vec3(cos(a),sin(a),r);vL=aI;vec3 c=cameraPosition-p;vD=length(c);vS=dot(t,c/vD);gl_Position=kf(p);}`,
  fragmentShader:`varying vec3 q;varying float vN,vL,vD,vS;uniform float uHa,uW,uV;uniform sampler2D uN;${GLSL_LIT}${BHN}
  void main(){if((vN>0.)!=(uHa>.5)||q.z<1.56||q.z>9.38)discard;bool top=vL<.5;float r=q.z,a=atan(q.y,q.x)/TAU,k=0.,fi=0.;
   for(int i=0;i<2;i++){float f=fract(uV*.05+float(i)*.5),w=1.-abs(f*2.-1.),s=a-(f-.5)*7./(r*sqrt(r));float k1=bhP(vec2(s*11.+r*.5,r*1.9+float(i)*7.+vL*3.),11.);if(!top){k+=w*(k1*.8+.1);fi+=w*.5;continue;}k+=w*(k1*.5+bhP(vec2(s*47.+r*1.3,r*6.+float(i)*5.+vL),47.)*.5);
    fi+=w*(texture2D(uN,vec2(s*30.,r*1.7+vL*.31)).b*.55+texture2D(uN,vec2(s*96.,r*5.3+vL*.17)).g*.45);}
   float d=SS(1.55,1.95,r)*(1.-SS(6.6,9.4,r+k*1.6)),gap=.62+.38*sin(r*7.+k*6.),x=(r-1.6)/6.4,near=1.-SS(60.,8.,vD)*.35,fine=mix(.55,fi,SS(150.,30.,vD));
   float e=d*(.26+2.1*k*k)*gap*(.35+1.5*fine*fine)*(1.+.55*vS)*mix(1.,.45,step(.5,vL));
   float hot=clamp((1.08-x*.95)*(.5+.6*k)*(.85+.25*vS),0.,1.);vec3 c=mix(bhHeat(hot),vec3(.72,.82,1.)*hot,SS(.72,1.,hot)*.6)+vec3(.30,.05,.02)*SS(.35,1.,x)*k;
   c*=e*(1.0+.85*uSing)*near;c+=bhHeat(.75)*exp(-pow(fract(r*.5-uV*.22)-.5,2.)*90.)*d*.16*uBeat;
   c=c/(1.+.42*dot(c,vec3(.33)));gl_FragColor=vec4(c,clamp(d*(.15+.8*k),0.,.9)*mix(1.,.42,step(.5,vL)))*uW;}`}),ha?-2.62:-2.70);
 // the hole: its shadow, the ring of light round it, and the far side of the disk bent up over the top
 Q.hole=add(new THREE.PlaneGeometry(7,7),mat({...BHglass,uniforms:U,vertexShader:BHQV.replace(/}$/,'gl_Position.z=gl_Position.w*.9998;}'),fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uW,uV;${GLSL_LIT}${BHN}
  void main(){vec2 p=vU;float r=length(p)+.001,ed=1.-SS(2.7,3.4,r);if(ed<=0.)discard;float a=atan(p.y,p.x)/TAU,up=SS(-.35,.55,p.y/r),aa=clamp(fwidth(r),.003,.2),side=.5-.5*p.x/r;
   float n=bhP(vec2(a*13.-uV*.5,r*4.),13.)*.5+bhP(vec2(a*60.-uV*1.1,r*14.),60.)*.5,d=SS(1.16,1.32,r)*(1.-SS(1.55,2.25+.3*n,r));
   vec3 c=mix(bhHeat(.62),bhHeat(.95),side)*d*(.25+1.3*n*n)*mix(.10,1.25,up)*(.7+.7*side)*(.85+.8*uSing);
   float w=max(.018,aa),g=exp(-pow((r-1.045)/w,2.));c+=vec3(1.,.86,.66)*g*(.6+.7*side)*(.6+.85*uSing)+bhHeat(.6)*exp(-max(r-1.,0.)*3.)*step(1.,r)*(.12+.34*uSing);
   float A=max(1.-SS(1.,1.+aa*1.5,r),d*.75*mix(.2,1.,up));A=max(A,g*.8);gl_FragColor=vec4(c/(1.+.35*dot(c,vec3(.33))),A)*ed*uW;}`}),-2.66);
 // the jets
 const jg=new THREE.PlaneGeometry(1,2,40,1);jg.translate(.5,0,0);
 add(instanced(jg,4,i=>[i%2?1:-1,i>>1],2),mat({...MGglow,uniforms:U,vertexShader:`attribute vec2 aI;varying vec3 q;`+JV+`void main(){float t=position.x,l=uH[0].w*.8+t*78.;vec3 d=normalize(AX)*aI.x,p=uH[0].xyz+d*l;vec3 b=normalize(cross(d,cameraPosition-p));p+=b*position.y*(aI.y<.5?1.1+l*.035:3.+l*.11)*(1.+.25*uBass);q=vec3(position.xy,aI.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:MGN+`varying vec3 q;uniform float uV,uW,uJ,uBeat;void main(){vec4 a=texture2D(uN,vec2(q.x*1.6-uV*.8,q.y*.15+q.z*.4)),b=texture2D(uN,vec2(q.x*4.-uV*1.9,q.y*.3));float e=exp(-q.y*q.y*(q.z<.5?5.:3.))*smoothstep(1.,.6,abs(q.y)),k=.5+.5*sin(q.x*46.-uV*12.);vec3 c=mix(vec3(.30,.45,1.),vec3(.95,.98,1.),e*(.4+.5*b.b))*e*(.35+.9*a.b+.4*k*b.b)*(q.z<.5?1.05:.30)*pow(1.-q.x,.8)*smoothstep(0.,.03,q.x)*uJ*uW*(.8+.4*uBeat);${MGout}}`}),-2.6);
 // harvesters in orbit round both jets
 const N=8,I=i=>[i%2?1:-1,(i>>1)/4+(i%2)*.12,random(),i],OV=`vec3 hc(vec4 I,float h){float t=I.y*6.2832+uV*(.30+.05*mod(I.w,3.)),r=h*BK*(1.+.10*sin(uV*.7+I.w));vec3 y=normalize(AX),x=normalize(cross(y,vec3(0.,0.,1.))),z=cross(x,y);return uH[0].xyz+y*I.x*(15.+9.*floor(I.w*.5)+1.5*sin(uV*.4+I.w))*BK+(x*cos(t)+z*sin(t))*r;}`;
 HARV().forEach((f,k)=>{const L=[...Array(N).keys()].filter(i=>i%3==k);const[m]=flMat({a:[.20,.20,.23],b:[.36,.33,.30],l:[.55,.75,1],e:[.7,.85,1],t:[.62,.50,.30],sc:1.1,win:.16},`attribute vec4 aI;`+JV+OV+`void main(){vec3 c=hc(aI,11.5),i=normalize(hc(aI,1.)-c),y=-i,z=normalize(cross(normalize(AX),y)),x=cross(y,z);vec3 p=position*2.5*sqrt(BK)*uW;vO=position;vG=aG>.5&&aG<1.5?2.:aG>1.5&&aG<2.5?2.:aG>2.5&&aG<3.5?3.:aG>3.5?4.:0.;vW=c+x*p.x+y*p.y+z*p.z;vN=x*normal.x+y*normal.y+z*normal.z;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,u);add(instanced(dyKit(f),L.length,j=>I(L[j]),4),m,-2.5)});
 const sg=new THREE.PlaneGeometry(1,2,22,1);sg.translate(.5,0,0);
 add(instanced(sg,N*3,i=>{const a=I(i%N);a[2]=floor(i/N);return a},4),mat({...MGglow,uniforms:U,vertexShader:`attribute vec4 aI;varying vec3 q;`+JV+OV+`vec3 at(float t){vec3 p=hc(aI,mix(.4,9.,pow(t,.8)));return p+normalize(AX)*aI.x*((aI.z-1.)*3.-4.)*(1.-t)*(1.-t);}void main(){float t=position.x;vec3 p=at(t),b=normalize(cross(at(t+.02)-p,cameraPosition-p));p+=b*position.y*mix(1.5,.4,t);q=vec3(position.xy,aI.z+aI.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:MGN+`varying vec3 q;uniform float uV,uW,uJ,uBeat;void main(){vec4 a=texture2D(uN,vec2(q.x*.9-uV*.7,q.y*.2+q.z*.37));float e=exp(-q.y*q.y*3.)*smoothstep(1.,.6,abs(q.y));vec3 c=mix(vec3(.4,.55,1.),vec3(1.,.95,.85),q.x)*e*(.3+1.1*a.b)*uW*(.35+.65*uJ)*(.7+.4*uBeat);${MGout}}`}),-2.4);
 // the skimmers: they run round the disk, noses in the gas, and every one drags a furrow of light
 const NK=15,K=i=>[1.9+6.2*((i*.618)%1),i*.391%1,random(),i],SV=`vec3 sk(vec4 I,float b){float r=I.x,t=I.y*6.2832-uV*1.5/(r*sqrt(r))*2.2+b/r,R=uH[0].w;return uH[0].xyz+(uX*cos(t)+uZ*sin(t))*r*R+uAX*(R*.10+.5+.5*sin(uV*.9+I.w));}`;
 HARV().forEach((f,k)=>{const L=[...Array(NK).keys()].filter(i=>i%3==k);const[m]=flMat({a:[.20,.20,.23],b:[.36,.33,.30],l:[.55,.75,1],e:[.7,.85,1],t:[.62,.50,.30],sc:1.1,win:.16},`attribute vec4 aI;`+JV+SV+`void main(){vec3 c=sk(aI,0.),y=normalize(uAX),z=normalize(sk(aI,.02)-c),x=cross(y,z);vec3 p=position*1.55*uW;vO=position;vG=aG>.5&&aG<1.5?2.:aG>1.5&&aG<2.5?2.:aG>2.5&&aG<3.5?3.:aG>3.5?4.:0.;vW=c+x*p.x+y*p.y+z*p.z;vN=x*normal.x+y*normal.y+z*normal.z;gl_Position=kf(vW);gl_Position.z=gl_Position.w*min(.9997,.99+.0097*length(cameraPosition-vW)/300.);}`,u);add(instanced(dyKit(f),L.length,j=>K(L[j]),4),m,-2.45)});
 const wk=new THREE.PlaneGeometry(1,2,40,1);wk.translate(.5,0,0);
 add(instanced(wk,NK,K,4),mat({...MGglow,uniforms:U,vertexShader:`attribute vec4 aI;varying vec3 q;varying float vD;`+JV+SV+`void main(){float t=position.x,l=t*.95*aI.x*.5;vec3 p=sk(aI,l),T=sk(aI,l+.02)-p;p-=uAX*(uH[0].w*.07);vec3 s=normalize(cross(T,uAX));p+=s*position.y*(.25+2.6*t);vD=length(cameraPosition-p);q=vec3(position.xy,aI.w);gl_Position=kf(p);}`,
  fragmentShader:MGN+`varying vec3 q;varying float vD;uniform float uV,uW,uBeat;void main(){vec4 a=texture2D(uN,vec2(q.x*2.4+uV*.35,q.y*.2+q.z*.37));float y=abs(q.y),e=(exp(-pow((y-.72)*7.,2.))+.45*exp(-y*y*9.))*(1.-smoothstep(.85,1.,y));vec3 c=mix(vec3(1.,.95,.85),vec3(1.,.46,.16),smoothstep(0.,.5,q.x))*e*(.25+1.1*a.b)*pow(1.-q.x,1.5)*uW*(.8+.5*uBeat)*smoothstep(2.,14.,vD);${MGout}}`}),-2.55)}
function drawQuarry(dt,I,w){const Q=MG.q;for(const o of Q.o)o.visible=w>.01;if(w<=.01){Q.x=null;return}const u=Q.u,q=PLC.q,S=(a,b)=>mgS((q-a)/(b-a)),nar=H>W?.62:1,b=bend(70);u.uW.value=mgS(w*1.2);u.uV.value+=dt*(.8+.8*I+M.bass*.5);
 // down: from high over the disk to just above it. round: the hole goes from straight ahead to our left side, and at the end it swings back before us
 const dn=S(.08,.50),rd=S(.26,.62),bk=S(.74,1),ar=arK(),k2=(1-ar)**2,lv=mgS((PLC.lv||0)*1.05),R=lerp(lerp(14,20,dn),25,S(.5,1))*(H>W?.85:1)*lerp(.05,1,ar**1.3),cx=lerp((lerp(lerp(8,-66,rd),-26,bk))*nar+b[0]*.35+(PLC.sd||1)*40*k2,-62,lv),cz=lerp(lerp(lerp(lerp(-165,-62,rd),-88,bk),-200,k2),70,lv*lv),hgt=lerp(lerp(lerp(58,9,dn),6.5,bk),24,lv)+30*k2+1.5*sin(T*.4);
 const nx=lerp(lerp(-.06,-.17,rd),.05,bk),nz=lerp(lerp(.44,.36,dn),.33,bk),n=V3(nx,1,nz).normalize(),e=1-Math.exp(-dt*2);Q.x=lerp(Q.x??cx,cx,e);Q.n=(Q.x==cx&&!Q.n?n.clone():Q.n||n.clone()).lerp(n,e).normalize();
 const cy=-hgt+(Q.n.x*(cam.position.x-Q.x)+Q.n.z*(cam.position.z-cz))/Q.n.y+b[1]*.25;Q.y=lerp(Q.y??cy,cy,e);if(w<.05)Q.y=cy;
 u.uH.value[0].set(Q.x,Q.y,cz,R);u.uAX.value.copy(Q.n);u.uX.value.set(1,0,0).addScaledVector(Q.n,-Q.n.x).normalize();u.uZ.value.crossVectors(u.uX.value,Q.n);
 Q.hole.position.set(Q.x,Q.y,cz);Q.hole.scale.setScalar(R);Q.hole.quaternion.copy(cam.quaternion);Q.hole.rotation.z=-Math.atan2(Q.n.x,Q.n.y)}

/* THE WAR WORLDS */
const WWK=[ // radius, side, what it is: 0 a moon round a gun, 1 a planet in armour, 2 a planet split open round a cannon
 {R:15,sd:1,k:0,z0:0},{R:23,sd:-1,k:1,z0:.36},{R:19,sd:1,k:2,z0:.70}];
function makeWarworlds(){const w=MG.w,Y=V3(0,1,0),E=new THREE.Euler(),q=new THREE.Quaternion(),to=d=>{E.setFromQuaternion(q.setFromUnitVectors(Y,d.clone().normalize()));return[E.x,E.y,E.z]},fib=(n,f)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y);f(V3(cos(a)*r,y,sin(a)*r),i)}},sg=new THREE.SphereGeometry(10,72,48);
 // everything is built at radius 10. +z is the way the great gun points
 const eng=a=>{for(let i=0;i<7;i++){const t=i/6*TAU,r=i?3.6:0,s=i?1.1:1.7;a(FL3.cyl,[cos(t)*r,sin(t)*r,-9.9],[PI/2,0,0],[s,2.6,s],1);a(FL3.tor(s,.14,20),[cos(t)*r,sin(t)*r,-11.2],[0,0,0],[1,1,1],4);a(FL3.cyl,[cos(t)*r,sin(t)*r,-11.1],[PI/2,0,0],[s*.82,.3,s*.82],3)}};
 const parts=[
 a=>{eng(a);a(FL3.tor(10.05,.32,90),[0,0,0],[PI/2,0,0],[1,1,1],1);a(FL3.tor(10.15,.10,90),[0,0,0],[PI/2,0,0],[1,1,1],2);a(new THREE.CylinderGeometry(4.1,3.2,1.2,30,1,true),[0,4.6,8.6],to(V3(0,.48,.88)),[1,1,1],1);a(FL3.tor(4.1,.22,40),[0,4.9,9.1],[-.5,0,0],[1,1,1],4);a(FL3.cone,[0,4.75,8.9],to(V3(0,.48,.88)),[.35,2.8,.35],4);a(FL3.sph,[0,5.4,10.1],[0,0,0],[.5,.5,.5],2);
  fib(170,(d,i)=>{if(d.z>.55&&d.y>0||d.z<-.8||abs(d.y)<.06)return;const h=rnd(.2,.9)*(i%7?1:2.1);a(FL3.box,d.clone().multiplyScalar(9.9+h*.3).toArray(),to(d),[rnd(.3,1.4),h,rnd(.3,1.4)],i%4?0:1);if(i%5==0)a(FL3.oct,d.clone().multiplyScalar(10.2+h*.8).toArray(),[0,0,0],[.09,.09,.09],2)})},
 a=>{eng(a);for(const t of[-.45,.15,.7]){const r=10.7*cos(t);a(FL3.tor(r,.42,90),[0,10.7*sin(t),0],[PI/2,0,0],[1,1,1],1);a(FL3.tor(r+.32,.09,90),[0,10.7*sin(t),0],[PI/2,0,0],[1,1,1],2);for(let i=0;i<12;i++){const f=i/12*TAU+t*3,d=V3(sin(f)*cos(t),sin(t),cos(f)*cos(t));a(FL3.box,d.clone().multiplyScalar(11.1).toArray(),to(d),[1.4,1,1],i%2);a(FL3.cyl,d.clone().multiplyScalar(12.6).toArray(),to(d),[.16,2.8,.16],4);a(FL3.sph,d.clone().multiplyScalar(14).toArray(),[0,0,0],[.2,.2,.2],2)}}
  fib(330,(d,i)=>{if(d.x<.12+.18*sin(d.y*9+d.z*6)||d.z<-.85)return;const h=rnd(.25,1)*(i%9?1:2.6);a(i%9?FL3.box:FL3.spk,d.clone().multiplyScalar(10+h*.35).toArray(),to(d),i%9?[rnd(.5,1.7),h,rnd(.5,1.7)]:[.34,h,.34],i%3?0:1)})},
 a=>{eng(a);a(FL3.cyl,[0,0,6],[PI/2,0,0],[1.5,18,1.5],1);for(let i=0;i<9;i++){a(FL3.tor(1.7+.1*(i%2),.24,28),[0,0,3+i*1.45],[0,0,0],[1,1,1],i%2?2:4)}a(FL3.tor(2.2,.4,30),[0,0,15.2],[0,0,0],[1,1,1],0);a(FL3.sph,[0,0,15],[0,0,0],[1.2,1.2,.6],2);for(let i=0;i<8;i++){const t=i/8*TAU;a(FL3.box,[cos(t)*5,sin(t)*5,5.4],[0,-.55*cos(t),t],[7.4,.5,.6],4);a(FL3.cone,[cos(t)*2.6,sin(t)*2.6,15.4],[PI/2,0,0],[.22,3,.22],4)}
  fib(200,(d,i)=>{if(d.z>.35||d.z<-.85||d.y<-.1&&d.x<.2)return;const h=rnd(.2,.8)*(i%8?1:2.4);a(i%8?FL3.box:FL3.spk,d.clone().multiplyScalar(10+h*.3).toArray(),to(d),i%8?[rnd(.4,1.5),h,rnd(.4,1.5)]:[.3,h,.3],i%3?0:1)})}],
 cols=[{a:[.17,.175,.19],b:[.27,.275,.30],l:[.42,1,.45],e:[.4,.75,1],t:[.34,.35,.38],sc:1.7,win:.3},{a:[.24,.25,.30],b:[.42,.34,.24],l:[1,.62,.25],e:[1,.5,.16],t:[.55,.42,.22],sc:1.6,win:.3},{a:[.10,.07,.08],b:[.24,.07,.05],l:[1,.24,.12],e:[1,.3,.1],t:[.42,.34,.30],sc:1.6,win:.22}];
 WWK.forEach((d,i)=>{const g=new THREE.Group(),[m,mu]=flMat(cols[i]),u={uK:{value:d.k},uF:{value:0},uN:CO.u.uN,uL1:mu.uL1,uFade:{value:1}};
  const s=new THREE.Mesh(sg,mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`varying vec3 vO,vN,vW;void main(){vO=position/10.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:MGN+`varying vec3 vO,vN,vW;uniform float uK,uF,uT,uBeat;uniform vec3 uL1;void main(){vec3 o=normalize(vO),n=normalize(vN),v=normalize(cameraPosition-vW);vec4 a=tri(o*.55+uK,o),b=tri(o*1.9+uK,o),d=tri(o*5.,o);
    if(uK>1.5){float gap=o.z-.30-.16*(a.g-.5)-.10*(b.b-.3);if(gap>0.)discard;}
    if(dot(n,v)<0.){float g=length(vW-vW)+.5+.5*b.b;gl_FragColor=vec4(mix(vec3(.5,.03,.01),vec3(1.,.55,.18),smoothstep(.35,.9,a.g*.5+b.b*.7+.15*uBeat)),1.);return;}
    float l=dot(n,normalize(vec3(-.35,.75,.65)))+(b.a-.5)*.55+(d.a-.5)*.3,df=smoothstep(-.35,.8,l),rim=pow(1.-max(dot(n,v),0.),3.);vec3 c;
    if(uK<.5){c=mix(vec3(.15,.155,.17),vec3(.34,.34,.36),a.g)*(.6+.6*b.g);float tr=smoothstep(.05,.03,abs(o.y));c=mix(c,vec3(.03,.032,.04),tr);vec2 g=vec2(atan(o.x,o.z)*30.,o.y*40.);c*=.9+.1*step(.46,max(abs(fract(g.x)-.5),abs(fract(g.y)-.5)));}
    else if(uK<1.5){float land=smoothstep(.46,.52,a.g*.7+b.g*.3);c=mix(vec3(.02,.09,.17),mix(vec3(.12,.17,.07),vec3(.26,.19,.10),b.g),land);c=mix(c,vec3(.6,.65,.7),smoothstep(.55,.8,tri(o*.9+vec3(uT*.004,0.,3.),o).g)*.75);float arm=step(.12+.18*sin(o.y*9.+o.z*6.),o.x);vec2 g=vec2(atan(o.x,o.z)*14.,o.y*13.);float s=smoothstep(.44,.48,max(abs(fract(g.x)-.5),abs(fract(g.y)-.5)));c=mix(c,vec3(.2,.21,.25)*(.7+.6*mh(floor(g)))*(1.-.7*s),arm);}
    else{c=mix(vec3(.12,.055,.05),vec3(.27,.13,.09),a.g)*(.6+.6*b.g);float e=smoothstep(.20,.0,abs(o.z-.30-.16*(a.g-.5)-.10*(b.b-.3)));c+=vec3(1.,.32,.08)*(e*e*.9+smoothstep(.72,.95,b.b)*.7*(.6+.5*uBeat));}
    float city=step(.55,mh(floor(o.xy*70.)+floor(o.z*70.)))*smoothstep(.5,.7,b.g)*smoothstep(.25,-.1,l);c=c*(.06+1.05*df)+mix(uL1,vec3(1.,.8,.55),.5)*city*.55;c+=(uK<.5?vec3(.35,.4,.5):uK<1.5?vec3(.25,.5,.9):vec3(1.,.3,.12))*rim*.55;gl_FragColor=vec4(min(c,vec3(.95)),1.);}`}));
  const h=new THREE.Mesh(dyKit(parts[i]),m);for(const o of[s,h]){o.frustumCulled=false;g.add(o)}g.visible=false;S3.add(g);w.s.push({...d,g,mu,u,fire:9,tx:0,q:d.z0})});
 // the shots between them
 const bg=new THREE.PlaneGeometry(1,2,30,1);bg.translate(.5,0,0);
 w.b=[0,1,2].map(i=>{const u={uP:{value:V3()},uQ:{value:V3()},uE:{value:0},uL1:w.s[i].mu.uL1},o=add3(bg,mat({...MGglow,uniforms:{...common(),...u},vertexShader:`varying vec2 q;uniform vec3 uP,uQ;uniform float uE,uT;void main(){vec3 d=uQ-uP,p=uP+d*position.x,b=normalize(cross(d,cameraPosition-p));p+=b*position.y*2.6*(.5+.7*uE)*(1.+.12*sin(position.x*60.-uT*50.));q=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec2 q;uniform float uE,uT;uniform vec3 uL1;void main(){float a=abs(q.y),g=exp(-a*a*60.)*1.2+exp(-a*4.)*.55*(.7+.3*sin(q.x*90.-uT*70.));vec3 c=mix(uL1,vec3(1.),exp(-a*a*110.))*g*smoothstep(1.,.7,a)*uE;${MGout}}`}));o.visible=false;o.renderOrder=1.5;return{o,u}});
 // crews: small craft round every world
 const dg=new THREE.PlaneGeometry(1,2,8,1);dg.translate(.5,0,0);w.d=add3(instanced(dg,300,i=>[i%3,random(),random(),random()],4),mat({...MGglow,uniforms:{...common(),uWp:w.uWp={value:[0,1,2].map(()=>new THREE.Vector4(0,0,-900,0))}},vertexShader:`attribute vec4 aI;uniform vec4 uWp[3];uniform float uT;varying vec3 q;vec3 at(float t){vec4 h=uWp[int(aI.x+.5)];float a=aI.y*6.2832+uT*(.35+.4*aI.w)-t*.10,r=h.w*(1.25+.6*aI.z);vec3 p=vec3(cos(a)*r,(aI.w-.5)*h.w,sin(a)*r);float i=aI.w*4.;p.yz=mat2(cos(i),sin(i),-sin(i),cos(i))*p.yz;return h.xyz+p;}void main(){vec4 h=uWp[int(aI.x+.5)];float t=position.x;vec3 p=at(t),e=cameraPosition-p,b=normalize(cross(at(t+.03)-p,e));p+=b*position.y*max(.08,length(e)*.0019)*(1.-.6*t);q=vec3(position.xy,aI.x);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(h.w<.1||p.z>4.)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:`varying vec3 q;void main(){float g=(1.-abs(q.y))*pow(1.-q.x,2.);vec3 c=(q.z<.5?vec3(.45,.9,.6):q.z<1.5?vec3(1.,.7,.35):vec3(1.,.35,.25))*g*.85;${MGout}}`}));w.d.visible=false}
function drawWarworlds(dt,v,I,w){const Z=MG.w,on=w>.01;Z.d.visible=on;if(!on){for(const s of Z.s)s.g.visible=false;for(const b of Z.b)b.o.visible=false;return}
 const e=mgS(w*1.3)*lerp(.05,1,arK()**1.3),tall=H>W,past=PLC.lv?.10+.55*PLC.lv:0;
 Z.s.forEach((s,i)=>{s.q+=dt*(min(1,v/6)*.030+past);if(s.q>1.12&&past)s.q=1.12;else if(s.q>1.12){s.q=0;s.sd=-s.sd}const q=s.q,z=lerp(-190,46,q**1.25),R=s.R*(tall?.72:1),b=bend(clamp(-z,0,125)),n=mgS((z+190)/60),off=lerp(30,13,mgS(q*1.4))+R;
  const x=b[0]+s.sd*off,y=lerp(4,R*.55+4,q)+b[1]*.8+2*sin(T*.2+i*2);s.g.visible=true;s.g.position.set(x,y,z);s.g.scale.setScalar(max(.001,R/10*e*n));s.R1=R*e*n;Z.uWp.value[i].set(x,y,z,s.R1);
  // the gun follows the world it is fighting
  const t=Z.s[(i+1)%3].g,yaw=Math.atan2(t.position.x-x,t.position.z-z),pit=-Math.asin(clamp((t.position.y-y)/max(1,hypot(t.position.x-x,t.position.y-y,t.position.z-z)),-.8,.8)),d=((yaw-s.g.rotation.y+PI)%TAU+TAU)%TAU-PI;s.g.rotation.y+=d*min(1,dt*.5);s.g.rotation.x=lerp(s.g.rotation.x,pit,min(1,dt*.5));s.g.rotation.z=.18*sin(T*.1+i*2);
  s.fire+=dt;const f=s.fire,B=Z.b[i],k=f<.18?f/.18:clamp(1-(f-.5)/.6);s.mu.uFl.value=0;B.o.visible=k>.01&&s.R1>2&&t.scale.x>.2;
  if(B.o.visible){const a=V3(0,s.k==0?5.4:0,s.k==0?10.4:s.k==1?14:16).applyEuler(s.g.rotation).multiplyScalar(s.g.scale.x).add(s.g.position);B.u.uP.value.copy(a);B.u.uQ.value.copy(t.position).addScaledVector(V3().copy(a).sub(t.position).normalize(),Z.s[(i+1)%3].R1*.98);B.u.uE.value=k*e;
   if(!s.hit){s.hit=1;G.shake=max(G.shake,.22);flare(rnd(-.6,.6),.35,[130,35,10][s.k],5*I,.5)}}});
 const n=floor(G.ph);if(n!=Z.n){Z.n=n;if(n%6==0){const s=Z.s[(n/6|0)%3];s.fire=0;s.hit=0}}}
function makeMega(){makeRing();makeQuarry();makeWarworlds();makeKerr()}
