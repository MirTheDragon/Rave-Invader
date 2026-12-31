/* ---------- SHIP: one living hull that evolves through eight forms ----------
   Every form is the same sheet of skin with a different outline, so the hull really grows from one into the next.
   x runs 0..1 from spine to wing tip, v runs 0..1 from nose edge to tail edge. */
const FORMS=[null,
 {n:'Larva',span:.72,lead:x=>-1.25+1.75*x**.55,tail:x=>.72-.12*x-.1*sin(x*PI),th:x=>.24*(1-x)**1.1+.025,y:x=>-.05*x,flame:[[0,1]],body:'.50,.54,.64'},
 {n:'Stalker',span:1.08,lead:x=>-1.4+1.95*x**.42-.34*x,tail:x=>.72+.42*x-.34*exp2((x-.28)/.12),th:x=>.25*(1-x)**1.5+.05*exp2((x-.3)/.1)+.025,y:x=>.1*sin(x*PI)-.2*x*x,flame:[[-.3,.8],[.3,.8]],body:'.34,.38,.50'},
 {n:'Reaper',span:1.42,lead:x=>-1.5+1.75*x**.36-.62*exp2((x-.6)/.09)-.3*x,tail:x=>.8+.5*x-.3*exp2((x-.22)/.1)-.24*saw(x*4.5),th:x=>.27*(1-x)**1.7+.085*exp2((x-.6)/.09)+.022,y:x=>.24*sin(x*PI)-.38*x**2.2,flame:[[-.38,.8],[0,1.15],[.38,.8]],body:'.17,.18,.27'},
 {n:'Leviathan',span:1.78,lead:x=>-1.6+1.62*x**.3-.75*exp2((x-.34)/.07)-.55*exp2((x-.72)/.06)-.85*x**5,tail:x=>.95+.62*x-.36*exp2((x-.18)/.08)-.4*saw(x*6.5),th:x=>.3*(1-x)**1.8+.12*exp2((x-.34)/.07)+.07*exp2((x-.72)/.06)+.02,y:x=>.42*sin(x*PI*.95)-.62*x**2.4,flame:[[-.66,.7],[-.3,1],[0,1.4],[.3,1],[.66,.7]],body:'.07,.06,.12'},
 // Horns sweep forward and the tail splits.
 {n:'Seraph',span:1.92,lead:x=>-1.5+1.5*x**.32-1.25*x**2.6-.5*exp2((x-.3)/.06),tail:x=>.8+.95*exp2((x-.26)/.13)-.55*x-.25*saw(x*5),th:x=>.32*(1-x)**1.6+.11*exp2((x-.3)/.08)+.05*x*(1-x)+.022,y:x=>.5*sin(x*PI*.9)-.35*x**2.4,flame:[[-.5,1.1],[-.2,.8],[0,1.3],[.2,.8],[.5,1.1]]},
 // A ribbed ray: five claws on each wing.
 {n:'Ossuary',span:2.05,lead:x=>-1.7+1.75*x**.3-.62*saw(x*5+.3)*(.35+x*.8)-.35*x**4,tail:x=>1+.75*x-.6*saw(x*5+.1),th:x=>.33*(1-x)**1.7+.07*sin(x*PI*5)**2+.022,y:x=>.62*sin(x*PI*.95)-.75*x**2.2,flame:[[-.85,.7],[-.45,1],[0,1.5],[.45,1],[.85,.7]]},
 // The wings fold round into a broken ring with a needle through it.
 {n:'Singularity',span:2.1,lead:x=>-2.05+2.1*x**.24-1.55*x**3-.7*exp2((x-.45)/.05),tail:x=>1.25-1.15*exp2((x-.2)/.1)+.75*x-1.5*x**5-.3*saw(x*8),th:x=>.34*(1-x)**2+.13*exp2((x-.45)/.07)+.09*exp2((x-.8)/.08)+.02,y:x=>.85*sin(x*PI*.8)-.3*x**3,flame:[[-1.05,.8],[-.6,1],[-.25,.8],[0,1.7],[.25,.8],[.6,1],[1.05,.8]]},
 // A long black blade with wings swept forward. The rest of it hovers free: a broken halo and ten feathers of glass (makeCrown).
 {n:'Ascendant',span:2.35,lead:x=>-2.75+2.9*x**.3-1.25*x**2.2-.5*exp2((x-1)/.1),tail:x=>1.15-.62*exp2((x-.2)/.1)-.1*x-.42*exp2((x-.62)/.14)-.35*x**4,th:x=>.34*(1-x)**2.1+.02,sleek:1,y:x=>.42*sin(x*PI*.8)-.25*x**2.4,flame:[[-.62,.7],[0,1.35],[.62,.7]]}];
function exp2(q){return Math.exp(-q*q)}
function saw(q){const f=q-floor(q);return f<.75?f/.75:(1-f)*4}
const HX=60,HV=16; // columns across both wings, rows nose to tail
function hullShape(F,l){l=l>4?4+(l-4)*.2:l;
 const out=new Float32Array((HX+1)*(HV+1)*2*3);let k=0;
 for(const side of[1,-1])for(let i=0;i<=HX;i++){const s=i/HX*2-1,x=abs(s)**1.25,sg=s<0?-1:1,a=F.lead(x),b=max(F.tail(x),a+.06),t=F.th(x),y=F.y(x);
  for(let j=0;j<=HV;j++){const v=j/HV,p=sin(PI*v**.72)**.75;let h=t*p;
   if(side>0&&x<.13){h+=(.09+.02*l)*exp2((v-.42)/.13)*(1-x/.13); // canopy
    if(l>2&&!F.sleek)h+=.16*(l-2)*max(0,sin(v*PI*7))**2*smooth(.5,.95,v)*(1-x/.13)}  // spine
   if(side>0&&l>1&&!F.sleek)h+=.018*l*(sin(v*PI*6+x*9)>.3?1:0)*p*(1-x);              // stepped armour plates
   out[k++]=sg*x*F.span;out[k++]=y+side*h*(side>0?1:.6);out[k++]=lerp(a,b,v)}}
 return out}
function smooth(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
let ship,SH={form:0,from:null,to:null,k:1,g:null,m:null};const shapes=[];
function makeShip(){
 ship=new THREE.Group();for(let l=1;l<=MAXT;l++)shapes[l]=hullShape(FORMS[l],l);
 const g=SH.g=new THREE.BufferGeometry(),uv=[],idx=[],n=(HX+1)*(HV+1);
 for(const s of[1,-1])for(let i=0;i<=HX;i++)for(let j=0;j<=HV;j++)uv.push(abs(i/HX*2-1)**1.25,j/HV,s);
 for(const o of[0,n])for(let i=0;i<HX;i++)for(let j=0;j<HV;j++){const a=o+i*(HV+1)+j,b=a+HV+1;o?idx.push(a,b,a+1,a+1,b,b+1):idx.push(a,a+1,b,b,a+1,b+1)}
 g.setAttribute('position',new THREE.BufferAttribute(shapes[1].slice(),3));g.setAttribute('aS',new THREE.Float32BufferAttribute(uv,3));g.setIndex(idx);
 SH.m=mat({side:THREE.DoubleSide,uniforms:{...common(),uL:{value:1},uGrow:{value:0},uArm:{value:0},uIce:{value:0},uDm:{value:0}},
 vertexShader:`attribute vec3 aS;uniform float uL,uT,uBeat;varying vec3 vP,vS;void main(){vS=aS;vec3 p=position;p.y+=sin(uT*3.2-aS.x*2.6)*aS.x*aS.x*.06*min(uL,4.)*(uL>2.5?1.6:.6);vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float uL,uGrow,uArm,uIce,uDm;varying vec3 vP,vS;${GLSL_LIT}
 float ln(float x,float w){float f=abs(fract(x)-.5);return 1.-smoothstep(w,w+fwidth(x)*1.3,.5-f);}
 void main(){${FACE}if(!gl_FrontFacing)n=-n;float x=vS.x,z=vS.y,o=min(uL,4.)-1.,hi=max(0.,uL-4.);
  vec3 steel=uL<2.?mix(vec3(.50,.54,.64),vec3(.34,.38,.50),o):uL<3.?mix(vec3(.34,.38,.50),vec3(.16,.17,.26),o-1.):mix(vec3(.16,.17,.26),vec3(.06,.05,.11),o-2.);
  steel=mix(steel,vec3(.24,.035,.06),clamp(hi,0.,1.));steel=mix(steel,vec3(.62,.56,.50),clamp(hi-1.,0.,1.));steel=mix(steel,vec3(.012,.012,.035),clamp(hi-2.,0.,1.));steel=mix(steel,vec3(.035,.035,.055),clamp(hi-3.,0.,1.));float asc=clamp(hi-3.,0.,1.); // blood lacquer, bone, void
  float chip=fract(sin(dot(floor(vec2(x*9.,z*7.)),vec2(41.3,17.7)))*4375.5);steel*=mix(.78+.4*chip,1.,asc);
  vec3 lq=rgbLit(n,v,uHue,vec3(0.));vec3 c=steel*(.35+.9*max(0.,dot(n,normalize(vec3(-.3,.85,.45)))))+lq*mix(.38,.16,asc)+vec3(1.)*pow(max(0.,dot(reflect(-normalize(vec3(-.3,.85,.45)),n),v)),20.)*.5;
  float seams=max(ln(x*9.,.012),ln(z*7.+floor(x*9.)*.37,.014));c*=1.-.6*seams*step(.0,vS.z)*(1.-asc);
  // the last form: black glass, inlaid with gold
  if(asc>0.){float pl=abs(fract(x*2.6-z*.8+.12)-.5),gap=smoothstep(.10,.08,pl)*step(.07,x);c=mix(c,rgbLit(n,v,uHue,vec3(0.))*.75,asc*gap);c+=vec3(1.,.70,.26)*asc*(smoothstep(.022,.0,abs(pl-.10))*step(.07,x)+smoothstep(.02,.0,abs(x-.05))*.8+smoothstep(.045,.02,z)+smoothstep(.955,.98,z)*.7)*(.7+.5*uBeat);}
  // armour: bolted plates over the wings, one pair for each hit it still takes
  if(uArm>0.&&vS.z>0.){float w=.085,a1=clamp(uArm,0.,1.),a2=clamp(uArm-1.,0.,1.),d1=abs(x-.30-.10*(z-.5)),d2=abs(x-.60-.14*(z-.5)),d=min(a1>.01?d1/a1:9.,a2>.01?d2/a2:9.),za=smoothstep(.16,.20,z)*(1.-smoothstep(.82,.86,z)),fw=fwidth(d),on=(1.-smoothstep(w-fw,w,d))*za;
   float gp=smoothstep(.03,.06,abs(fract(z*3.2)-.5)),rim=smoothstep(w*.72,w*.86,d);c=mix(c,vec3(.30,.34,.42)*(.30+1.1*max(0.,dot(n,normalize(vec3(-.3,.85,.45)))))*gp+vec3(1.,.72,.30)*rim*(.55+.35*uBeat),on);}
  // glowing veins spread further from the spine with every form
  float reach=.12+.27*o;float ve=smoothstep(.10,.0,abs(sin(z*10.+x*15.*(1.+.2*o)+sin(x*21.+uT*.6)*.55)))*(1.-smoothstep(reach,reach+.14,x));
  vec3 g=hue2(uHue+x*.22+z*.1);c+=g*ve*(.35+.3*o)*(.7+uBeat*.8+.4*sin(uT*4.-x*9.));
  // canopy: a glass blister that turns into an eye
  float cn=(1.-smoothstep(.05,.075,x))*smoothstep(.27,.31,z)*(1.-smoothstep(.55,.59,z))*step(0.,vS.z);vec3 ey=mix(vec3(.05,.10,.16)+pow(max(n.y,0.),6.)*.6,g*(.7+uBeat*.6)*(1.-.85*smoothstep(.022,.012,abs(x))*step(2.5,uL)),clamp(o*.45,0.,1.));c=mix(c,ey,cn);
  // hot edges at the tail and along the claws
  float ed=smoothstep(.93,1.,z)+smoothstep(.05,.0,z)*step(.12,x)*min(1.,o*.6);c+=hue2(uHue+.5+x*.2)*ed*(.5+.25*o+uBeat*.3);
  // eyes open along the wings from form 5, and form 7 has stars inside it
  if(hi>0.){vec2 q=vec2(fract(x*5.)-.5,(z-.5-.12*sin(floor(x*5.)*2.4))*2.6);float r=length(q),lid=clamp(hi,0.,1.)*(1.-asc)*step(.2,x)*step(0.,vS.z);c=mix(c,g*(1.+.6*uBeat),lid*smoothstep(.24,.2,r));c=mix(c,vec3(0.),lid*smoothstep(.05,.03,abs(q.x))*smoothstep(.19,.16,r));}
  if(hi>2.){vec2 sc=vec2(x*46.,z*30.+uT*1.5),id=floor(sc);float s=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5),d=length(fract(sc)-.5);c+=(hue2(s*3.)*.5+.7)*step(.86,s)*smoothstep(.32,.05,d)*min(1.,hi-2.)*(1.-asc)*(.5+.5*sin(uT*5.+s*40.)+uBeat*.5);}
  float tip=smoothstep(.965,1.,x);c+=g*tip*1.2;
  // how badly it is hurt, now that no numbers say so: burnt holes in the hull with embers round them, few with two lives left, many on the last one
  if(uDm>0.){vec2 q=vS.xy*vec2(1.,1.15)+vec2(0.,step(0.,vS.z)*3.);float w=0.;for(int i=0;i<3;i++){float f=pow(2.,float(i));w+=(sin(q.x*7.3*f+sin(q.y*5.1*f+float(i))*1.9)*sin(q.y*6.7*f+sin(q.x*4.3*f)*1.7))/f;}w=.5+.28*w+.10*chip;float b=smoothstep(1.02-.52*uDm,.90-.52*uDm,1.-w)*0.+smoothstep(.98-.46*uDm,1.04-.46*uDm,w),em=smoothstep(.10,.0,abs(w-(1.-.46*uDm)));c=mix(c,vec3(.012,.010,.012)*(.6+.8*chip),b*.94);c+=vec3(1.,.30,.05)*em*min(1.,uDm*1.6)*(.55+.45*sin(uT*9.+x*13.)*sin(uT*5.3+z*9.))*1.5;}
  c=mix(c,vec3(1.)+g*.5,uGrow*(.55+.45*sin(x*14.-uT*22.)));c+=uHurt*.7;c=mix(c,vec3(.50,.72,.88)*(.35+.65*max(0.,n.y))+.30*step(.55,fract(sin(dot(floor(vS.xy*vec2(26.,18.)),vec2(12.99,78.23)))*43758.5)),smoothstep(0.,.35,uIce*1.35-vS.x));gl_FragColor=vec4(c,1.);}`});
 const put=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.frustumCulled=false;ship.add(o);return o};put(g,SH.m);
 const fl=new THREE.ConeGeometry(.15,1,8);fl.rotateX(PI/2);fl.translate(0,0,.5);const fm=litMat(`c=mix(vec3(1.),hue2(uHue+vO.z*.5),smoothstep(0.,.5,vO.z));`);
 const nz=new THREE.CylinderGeometry(.12,.17,.3,10,1,true);nz.rotateX(PI/2);const nm=litMat(`c=rgbLit(n,v,uHue+.2,vec3(.07))+hue2(uHue+.5)*smoothstep(.05,.15,vO.z)*.7;`,{},{side:THREE.DoubleSide});
 ship.jets=[0,1,2,3,4,5,6].map(()=>({f:put(fl,fm),n:put(nz,nm)}));
 makeCrown();S3.add(ship)}
/* What hovers round the last form. aI: angle, kind (0 feather, 1 piece of the halo), side, place in its row. */
function makeCrown(){const g=new THREE.OctahedronGeometry(1,0).toNonIndexed();g.computeVertexNormals();
 const o=ship.crown=new THREE.Mesh(instanced(g,20,i=>i<10?[0,0,i%2?1:-1,floor(i/2)/4]:[(i-10)/10*TAU,1,1,(i-10)/10],4),mat({side:THREE.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:{...common(),uL:{value:1}},vertexShader:`attribute vec4 aI;uniform float uT,uBeat,uBass,uL;varying vec3 vP,q;varying float vK;
 void main(){vec3 p=position;q=p;vK=aI.y+aI.w*.5;float k=aI.w,s=aI.z;vec3 w;
  if(aI.y<.5){float a=.62+k*.92+.10*uBass+.04*sin(uT*2.+k*5.),L=1.35-.5*k;p*=vec3(.10+.03*(1.-k),.022,L*.62);vec2 d=vec2(s*sin(a),cos(a));vec3 c=vec3(s*.34,.20+.16*k,.55)+vec3(d.x,.12*sin(a),d.y)*(.72+L*.62+.16*uBeat);
   w=c+vec3(d.y*p.x+d.x*p.z,p.y+p.x*s*.4,-d.x*p.x+d.y*p.z);}
  else{float a=aI.x+uT*.9,r=.80+.07*uBeat;p*=vec3(.045,.20,.07);w=vec3(cos(a)*(r+p.x)-sin(a)*p.y,sin(a)*(r+p.x)+cos(a)*p.y+.22,1.05+p.z);}
  w=mix(vec3(0.,.1,.6),w,uL);vec4 m=modelViewMatrix*vec4(w,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float uL;varying vec3 vP,q;varying float vK;${GLSL_LIT}
 void main(){${FACE}if(!gl_FrontFacing)n=-n;float r=pow(1.-abs(dot(n,v)),2.),e=abs(q.z);vec3 g=hue2(uHue+vK*.5+q.z*.18);vec3 c=vK<1.?g*(.30+.75*r+.5*smoothstep(.5,1.,e))+vec3(1.)*smoothstep(.10,.0,abs(q.x))*.55:vec3(1.,.74,.32)*(.45+.6*r)+vec3(.35)*uBeat;
  c*=uL;gl_FragColor=vec4(c,uL*(vK<1.?.42:.95));}`}));o.frustumCulled=false;o.visible=false;o.renderOrder=1;ship.add(o)}
function drawShip3(dt,I){
 const t=clamp(G.tier||1,1,MAXT);
 if(t!=SH.form){SH.from=SH.g.attributes.position.array.slice();SH.to=shapes[t];SH.k=SH.form?0:1;SH.old=SH.form||t;SH.form=t;if(SH.k){SH.g.attributes.position.array.set(SH.to);SH.g.attributes.position.needsUpdate=true}}
 if(SH.k<1){SH.k=min(1,SH.k+dt/.75);const e=1-(1-SH.k)**3*cos(SH.k*9),a=SH.g.attributes.position.array;for(let i=0;i<a.length;i++)a[i]=lerp(SH.from[i],SH.to[i],e);SH.g.attributes.position.needsUpdate=true}
 const u=SH.m.uniforms,l=lerp(SH.old||t,t,SH.k);u.uL.value=l;u.uGrow.value=(1-SH.k)*.9;u.uArm.value=lerp(u.uArm.value,G.mode=='play'||G.mode=='pause'?G.armor:0,min(1,dt*8));u.uIce.value=iceK();{const d=G.mode!='play'&&G.mode!='pause'?0:G.lives<2?1:G.lives<3?.55:0;u.uDm.value=lerp(u.uDm.value,d,min(1,dt*3));if(d==1&&G.mode=='play'&&random()<dt*2.6){const[x,y]=arch(clamp(G.u+rnd(-.09,.09),-1,1),18*unit);fxSparks(x,y,4,260*unit,22)}}u.uHurt.value=0;u.uHue.value=T*.04+t*.21;{const k=t==MAXT?SH.k*SH.k*(3-2*SH.k):0,C=ship.crown;C.visible=k>.01;C.material.uniforms.uL.value=k;C.material.uniforms.uHue.value=u.uHue.value}
 const J=FORMS[t].flame;ship.jets.forEach((j,i)=>{const q=J[i],on=!!q;j.f.visible=j.n.visible=on;if(!on)return;const x=abs(q[0])/FORMS[t].span,z=lerp(FORMS[t].lead(x**1),FORMS[t].tail(x),.93),y=FORMS[t].y(x),s=q[1]*SH.k;
  j.n.position.set(q[0],y,z);j.n.scale.setScalar(max(.01,s));j.f.position.set(q[0],y,z+.1);j.f.scale.set(max(.01,s),max(.01,s),max(.01,s*(.5+HA.oct[1]*.5+HA.hit[0]*.5+random()*.15)));j.f.material.uniforms.uHue.value=u.uHue.value;j.n.material.uniforms.uHue.value=u.uHue.value})}
