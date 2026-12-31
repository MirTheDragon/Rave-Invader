/* ---------- THE RED VESPER: the mother in the spinning black hole ----------
   It lives round the ring singularity (js/kerr.js). The ship circles the ring while its time drive charges, and this one wants to stop it.
   Another kind of bat than That Which Waits: tall wings like a cloak, red skin with the light of the ring shining through it, a face that
   opens in four petals, horns, ember eyes, a long barbed tail, and a glowing womb behind its ribs. Its young cling to its arms, drop off
   and hunt. While one of them hangs before the ship it drinks from the time drive. Two sisters fight beside it, see SIS. */
const VS={g:null,u:null};
function VSkit(){const p=[],K=[],I=[];
 const o={grid(nu,nv,f,k){const b=p.length/3;for(let j=0;j<=nu;j++)for(let i=0;i<=nv;i++){const q=f(j/nu,i/nv);p.push(q[0],q[1],q[2]);K.push(k,j/nu,q[3]||0,q[4]||0)}for(let j=0;j<nu;j++)for(let i=0;i<nv;i++){const a=b+j*(nv+1)+i,c=a+nv+1;I.push(a,c,a+1,a+1,c,c+1)}},
  // a tube along c(t) with radius r(t)
  tube(c,r,n,s,k,e=0,f=0){const T=V3(0,0,0),A=V3(0,0,0),B=V3(0,0,0);o.grid(n,s,(t,a)=>{const q=c(t),z=c(min(1,t+.01)),y=c(max(0,t-.01)),R=r(t),w=a*TAU;T.set(z[0]-y[0],z[1]-y[1],z[2]-y[2]).normalize();A.set(.13,.31,.94).cross(T).normalize();B.crossVectors(T,A);return[q[0]+(A.x*cos(w)+B.x*sin(w))*R,q[1]+(A.y*cos(w)+B.y*sin(w))*R,q[2]+(A.z*cos(w)+B.z*sin(w))*R,e,f]},k)},
  ball(x,y,z,a,b,c,k,e=0,f=0,n=14){o.grid(n,n,(v,s)=>[x+a*sin(v*PI)*sin(s*TAU),y+b*cos(v*PI),z+c*sin(v*PI)*cos(s*TAU),e,f],k)},
  end(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,4));g.setIndex(I);g.computeVertexNormals();return g}};return o}
/* Kinds of the mother: 0 trunk, 1 rib, 2 womb, 3 tail, 4 skull, 5 petal, 6 horn, 7 eye, 8 tooth on a petal, 9 ear. aK: kind, along, petal's angle, more */
function VSmotherGeo(){const k=VSkit(),line=(P,t)=>{const x=clamp(t,0,.9999)*(P.length-1),i=floor(x),f=x-i,s=f*f*(3-2*f);return P[i].map((v,j)=>lerp(v,P[i+1][j],s))};
 const T=[[1.9,.05,.05],[1.6,1.1,.7],[1.0,2.3,.95],[.2,2.35,1.0],[-1,1.8,.9],[-2.4,1.35,.8],[-3.8,1.0,.75],[-5,.75,.7],[-5.6,.5,.5]];
 k.grid(44,30,(t,s)=>{const[y,w,d]=line(T,t),a=s*TAU-PI,z=cos(a);return[sin(a)*w,y,z*d*(z>0?.45:1.25)-1.0-.18*max(0,-z)**8*abs(sin(t*46)),0,s]},0);
 for(let i=0;i<8;i++)for(const e of[-1,1]){const y=.7-i*.62,w=2.0-i*.13;k.tube(t=>{const a=t*2.75;return[e*(sin(a)*w+.10),y-.9*t*t-.25*sin(a),-1.5+(1-cos(a))*1.38]},t=>.15*(1-t*.45)*(1+.25*sin(t*20)),18,6,1)}
 k.ball(0,-1.75,.35,1.32,2.05,1.25,2,0,0,26);
 k.tube(t=>[0,-t*10,0],()=>1,64,9,3);
 // the head, about one high, looking at +z
 k.grid(26,24,(t,s)=>{const P=[[-1.5,.04,.04,.30],[-1.2,.16,.13,.27],[-.7,.29,.25,.17],[-.2,.40,.36,.06],[.2,.40,.36,0],[.5,.33,.32,0],[.56,.24,.24,0]],[z,w,h,y]=line(P,t),a=s*TAU;return[sin(a)*w*(1+.10*cos(a*4)),y+cos(a)*h*(cos(a)>0?1:.8)+.07*max(0,cos(a))**14*sin(t*PI),z]},4);
 for(let q=0;q<4;q++){const an=q*PI/2+PI/4,W2=v=>.33*Math.pow(max(0,1-v),.55)*(1+.35*v)+.004,Y=(v,s)=>.12*sin(PI*min(1,v*1.05))*(1-.75*s*s);
  k.grid(18,10,(v,s)=>{const x=s*2-1;return[x*W2(v),Y(v,x),v*1.35,an]},5);
  for(const e of[-1,1])for(let i=0;i<10;i++){const v=.06+i*.092,b=[e*W2(v)*.94,Y(v,e),v*1.35],l=.15+.13*((i*7+q*3)%5)/4;k.tube(t=>[b[0]-e*.06*t*t,b[1]-l*t,b[2]+.07*t],t=>.021*(1-t)+.001,4,5,8,an,0)}}
 for(let i=0;i<3;i++)for(const e of[-1,1]){const x=.10+i*.11,L=1.5-i*.35;k.tube(t=>[e*(x+(.25+.35*i)*t+.22*sin(t*3)*t),.28+L*t-.10*i,-.25-.25*i-1.0*t*t],t=>(.075-.012*i)*(1-t)**.7*(1+.25*abs(sin(t*30)))+.002,22,7,6)}
 for(const e of[-1,1]){k.grid(18,10,(v,s)=>{const u=s*2-1,w=.34*Math.pow(v+.04,.4)*Math.pow(1-v,.7)*1.7,x=u*w,z=-(1-u*u)*w*.7;return[e*(.34+v*.95)+x*.35,.12+v*.75-x*.8*e,-.15+z-v*.35,e]},9);
  for(let i=0;i<3;i++)k.ball(e*(.25+.075*i),.20-.11*i+.05*(i==1),.42-.08*i,.052-.008*i,.040,.05,7,i,0,7)}
 return k.end()}
/* Kinds of the young: 0 body, 1 skin of the wing, 2 bone, 3 eye, 4 ear, 5 tooth, 6 mouth */
function VSyoungGeo(){const k=VSkit();k.ball(0,-.20,-.05,.15,.24,.14,0,0,0,10);k.ball(0,.10,.05,.25,.22,.23,0,1,0,14);k.ball(0,.02,.20,.13,.09,.10,6,0,0,9);
 for(const e of[-1,1]){k.ball(e*.125,.15,.225,.062,.055,.045,3,0,0,8);k.grid(8,6,(v,s)=>{const u=s*2-1,w=.15*Math.pow(v+.05,.35)*Math.pow(1-v,.7)*1.6;return[e*(.13+v*.24)+u*w*.8,.22+v*.46-u*w*.3*e,.0-(1-u*u)*w*.7]},4);
  const S=[e*.12,.0,-.08],W=[e*.55,.42,-.12],F=[[e*1.18,.30,.0],[e*1.05,-.18,.08],[e*.62,-.46,.08],[e*.14,-.36,-.02]],L=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t)),ray=(i,t)=>i<3?L(W,F[i],t):L(S,F[3],t);
  for(let i=0;i<3;i++)k.grid(8,6,(t,s)=>{const c=1-.22*sin(s*PI)*t,a=ray(i,t*c),b=ray(i+1,t*c),q=L(a,b,s);q[2]-=.10*sin(s*PI)*t;return q.concat(s,i)},1);
  k.tube(t=>L(S,W,t),t=>.038*(1-t*.4),5,5,2);for(let i=0;i<3;i++)k.tube(t=>ray(i,t),t=>.024*(1-t)+.004,7,5,2);
  k.tube(t=>[e*(.07+.05*t),-.36-.26*t,.03+.10*t*t],t=>.030*(1-t)+.004,5,5,2)}
 for(let i=0;i<11;i++){const a=i/11*TAU,x=.10*cos(a),y=.02+.065*sin(a);k.tube(t=>[x*(1-.45*t),y+(.02-y)*.45*t,.27+.07*t],t=>.013*(1-t)+.001,3,4,5)}
 return k.end()}
// The barb on the end of its tail, as it comes down a lane. The tip looks at +z.
function VSbarbGeo(){const k=VSkit();k.tube(t=>[0,.9+.9*sin(t*2.2),1.6-t*26],t=>.06+.50*Math.pow(min(1,t*7),.8)*(t<.15?1:.72)*(1+.30*abs(sin(t*42)))*(1-t*.55),90,8,0);
 for(let i=0;i<4;i++){const a=i*PI/2+.6;k.tube(t=>[cos(a)*(.28+1.05*sin(t*1.9)),1.0+sin(a)*(.28+1.05*sin(t*1.9)),-.7-2.6*t],t=>.17*(1-t)+.004,10,5,1)}return k.end()}

const VSC=`uniform vec4 uTi;vec3 tn(vec3 c){return mix(c,uTi.rgb*dot(c,vec3(.55,.35,.25)),uTi.a);}const vec3 EMB=vec3(1.,.20,.05),WINE=vec3(.035,.004,.007);uniform vec3 uC;uniform float uL;varying vec3 vP,vN,vO;varying vec4 vK;
vec3 back(vec3 n,vec3 v,float w){float r=pow(1.-max(dot(n,v),0.),w),b=smoothstep(-.4,.8,dot(n,normalize(uC-vP)));return(vec3(1.,.93,.88)*b*.95+vec3(1.,.10,.05)*.42)*r*(.85+.3*uBeat);}`;
const VSMV=`attribute vec4 aK;uniform mat4 uM;uniform vec4 uJ,uQ;uniform float uT,uBeat,uBass;varying vec3 vP,vN,vO;varying vec4 vK;
vec3 tl(float t){float s=sin(uT*1.1-t*4.),c=cos(uT*.8-t*3.);return vec3(s*3.2*t*t+uQ.x*t*2.,-5.2-8.2*t+7.5*t*t*t+c*.8*t,-1.+4.*t*t*(1.+uQ.y)+t*1.2);}
void main(){vec3 p=position,n=normal;vO=p;vK=aK;float k=aK.x;
 if(k<.5||k>.5&&k<1.5){p.xz*=1.+.02*sin(uT*1.7)+.02*uBeat;}
 else if(k<2.5){float b=.05*uBeat+.03*uBass+.25*uQ.z;p=(p-vec3(0.,-1.75,.35))*(1.+b)+vec3(0.,-1.75,.35);p+=n*.05*sin(p.y*5.+uT*3.)*sin(p.x*4.-uT*2.);}
 else if(k<3.5){float t=aK.y;vec3 c=tl(t),T=normalize(tl(t+.01)-tl(t-.01)),A=normalize(cross(vec3(.93,.1,.2),T)),B=cross(T,A);float ang=atan(p.x,p.z),r=(.55*pow(1.-t,.7)+.06)*(1.+.35*abs(sin(t*44.)))+smoothstep(.86,.91,t)*smoothstep(1.,.91,t)*.55*(.4+pow(abs(cos(ang)),6.));n=A*cos(ang)+B*sin(ang);p=c+n*r;}
 else{if(k>4.5&&k<5.5||k>7.5&&k<8.5){float o=uJ.x,C=cos(o),S=sin(o);p=vec3(p.x*(1.+.25*max(o,0.)),p.y*C+p.z*S,p.z*C-p.y*S);n=vec3(n.x,n.y*C+n.z*S,n.z*C-n.y*S);p.y+=.27;C=cos(aK.z);S=sin(aK.z);p.xy=mat2(C,-S,S,C)*p.xy;n.xy=mat2(C,-S,S,C)*n.xy;p.z+=.46;}
  else if(k>8.5){float e=aK.z,a=e*uJ.w;p.y+=sin(a)*(abs(p.x)-.3)*.6;p.z-=uJ.w*(abs(p.x)-.3)*.4;}
  p=(uM*vec4(p,1.)).xyz;n=mat3(uM)*n;}
 vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const VSMF=`uniform vec4 uJ,uQ;${GLSL_LIT}${VDN}${VSC}
void main(){vec3 n=normalize(vN),v=normalize(-vP);bool bk=!gl_FrontFacing;if(dot(n,v)<0.)n=-n;float k=vK.x;vec3 c;
 if(k>6.5&&k<7.5){float m=max(dot(n,v),0.);c=EMB*(2.0+1.4*uBeat)*(.45+m)+vec3(1.,.8,.5)*pow(m,4.)*1.5;gl_FragColor=vec4(c*uL,1.);return;}
 if(k>1.5&&k<2.5){ // the womb: lit from inside, with the shapes of the next ones in it
  vec2 q=vO.xy-vec2(0.,-1.75);float m=max(dot(n,v),0.),ve=1.-smoothstep(0.,.09,abs(vdn(q*2.6+vO.z)-.5)),v2=1.-smoothstep(0.,.10,abs(vdn(q*6.+7.)-.5));float d=9.;
  for(int i=0;i<4;i++){float f=float(i),t=uT*(.25+.06*f)+f*1.7;vec2 a=q-vec2(.52*sin(t),.95-.62*f+.12*sin(t*1.7));float C=cos(t*.7+f),S=sin(t*.7+f);a=mat2(C,-S,S,C)*a;d=min(d,min(length(a*vec2(1.,1.15))-.21,length((a-vec2(.13,-.25))*vec2(1.2,.8))-.17));d=min(d,length(a-vec2(-.20,.18))-.07);}
  float em=smoothstep(-.03,.07,d);c=mix(vec3(.10,.006,.004),vec3(1.,.17,.04)*(.42+.75*m*m)+vec3(1.,.55,.18)*pow(m,5.)*.55,em)*(.62+.45*uBeat+.8*uQ.z);c*=1.-.65*ve;c*=1.-.35*v2;c+=back(n,v,3.)*.4;gl_FragColor=vec4(tn(c)*uL,1.);return;}
 float hg=0.,sh=1.;
 if(k<.5)hg=vdn(vO.xy*vec2(5.,2.2))*.5+sin(vO.y*9.+abs(vO.x)*3.)*.16;else if(k<1.5)hg=vdn(vO.xy*9.)*.3;else if(k<3.5)hg=sin(vK.y*132.)*.25;else if(k<4.5)hg=vdn(vO.xz*vec2(12.,5.))*.35+sin(vO.z*34.)*.10;else if(k<5.5)hg=(vdn(vec2(vO.x*22.,vO.z*7.))-.5)*.5;else hg=sin(vO.y*50.)*.12;
 float far=1.-smoothstep(.03,.10,fwidth(vO.y)+fwidth(vO.z));n=normalize(n+vec3(dFdx(hg),dFdy(hg),0.)*1.4*far);
 float key=pow(max(dot(n,normalize(vec3(-.4,.7,.55))),0.),2.),gl=pow(max(dot(reflect(-normalize(vec3(-.4,.7,.5)),n),v),0.),18.);
 c=WINE+vec3(.20,.035,.04)*key+vec3(1.,.55,.45)*gl*.35;
 if(k>.5&&k<1.5)c=vec3(.10,.055,.045)*(.3+key*2.)+vec3(1.,.22,.06)*.35*smoothstep(-1.2,.9,vO.z)*(.6+.5*uBeat);
 if(k>4.5&&k<5.5){bool in2=dot(vN,vec3(0.))>1.||bk;float t=vK.y;if(in2){float r=smoothstep(.0,.9,uJ.x),rd=.5+.5*sin(t*52.+vO.x*8.);c=vec3(.46,.03,.03)*(.35+.6*rd*(1.-t))+vec3(1.,.45,.22)*pow(1.-t,2.6)*(.35+1.9*r)*(.7+.5*uBeat);}else c+=vec3(.9,.10,.05)*pow(abs(vO.x)/.34,4.)*.25;}
 if(k>7.5&&k<8.5)c=vec3(.95,.80,.66)*(.35+.65*vK.y)*(.45+.6*key+gl);
 if(k>5.5&&k<6.5)c=vec3(.05,.022,.02)+vec3(.35,.24,.20)*key+vec3(1.,.25,.10)*pow(vK.y,6.)*.5;
 if(k>8.5){float t=vK.y;c+=vec3(.75,.05,.04)*(.25+.45*t)*(bk?1.1:.45)*(.7+.4*sin(vO.y*40.));}
 c+=back(n,v,2.6)*(k<4.?.62:.8)+shotL(vP,n)*.012+vec3(1.,.35,.2)*uHurt*.5*pow(1.-max(dot(n,v),0.),1.5);gl_FragColor=vec4(tn(c)*uL,1.);}`;
// The skin of the wings: red where the light behind comes through, with a net of veins and a torn hem
const VSWF=`varying vec3 vP,vN;varying vec4 vK;varying float vS;uniform vec4 uW;uniform float uSd,uL;uniform vec3 uC;uniform vec4 uTi;vec3 tn(vec3 c){return mix(c,uTi.rgb*dot(c,vec3(.55,.35,.25)),uTi.a);}${GLSL_LIT}${VDN}
void main(){vec3 v=normalize(-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float rim=1.-max(dot(n,v),0.);
 if(vK.w>.5){float b=smoothstep(-.4,.8,dot(n,normalize(uC-vP)));gl_FragColor=vec4((vec3(.030,.005,.008)+vec3(1.,.9,.84)*pow(rim,2.4)*b*.8+vec3(1.,.12,.06)*pow(rim,2.)*.35+vec3(.25,.05,.05)*max(n.y,0.)*.4+vec3(1.,.4,.2)*uHurt*.3*rim)*uL,1.);return;}
 float s=vK.z,t=vK.y,x=vK.x+s+uSd*7.,r1=vdn(vec2(x*8.,t*1.5+uSd)),e=1.-uW.z*vS*(.08+.42*pow(r1,2.4))-t;if(e<0.)discard;
 // light through the skin: strongest on the line from the eye to the ring
 vec3 L=normalize(uC-vP);float tr=pow(max(dot(-v,L),0.),5.),sp=pow(max(dot(-v,L),0.),40.);
 float f1=abs(vdn(vec2(x*9.+t*2.5,t*5.))-.5),f2=abs(vdn(vec2(x*24.+t*5.,t*13.+3.))-.5),ve=smoothstep(.07,.0,f1)*vS,v2=smoothstep(.09,.0,f2)*vS,fold=vdn(vec2(x*30.,t*2.)),thin=smoothstep(.05,.8,vS)*(.55+.45*fold);
 float pu=pow(.5+.5*sin(t*9.-uT*5.+x*2.),6.);
 vec3 c=vec3(.16,.010,.012)*(.5+thin)+vec3(1.,.13,.045)*tr*thin*(.62+.30*uBeat)+vec3(1.,.72,.55)*sp*thin*.45;c*=1.-.75*ve-.35*v2;c+=vec3(1.,.22,.07)*ve*pu*.75*(.5+.6*uBeat);
 float w=fwidth(e)+.004;c+=vec3(1.,.42,.22)*smoothstep(w*3.,w*.6,e)*.55+vec3(1.,.2,.1)*rim*rim*.10+shotL(vP,n)*.012+vec3(1.,.3,.15)*uHurt*.14*thin;gl_FragColor=vec4(tn(c)*uL,1.-.30*thin);}`;
const VSYV=`attribute vec4 aK;INST uniform float uT,uBeat,uF,uH;varying vec3 vP,vN,vO;varying vec4 vK;
void main(){vec3 p=position,n=normal;vO=p;vK=aK;float s=INSS,ph=INSP;if(s<.001){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float x=abs(p.x),fl=sin(uT*(11.+ph*2.)+ph*20.);if(aK.x>.5&&aK.x<2.5&&x>.1){float w=x-.1;p.y+=w*fl*(1.-uH)*.95+w*w*cos(uT*(11.+ph*2.)+ph*20.)*.35*(1.-uH);p.x*=mix(1.-.22*max(fl,0.),.34,uH);p.y-=uH*w*.45;p.z+=uH*w*.35;}
 p.y+=.05*sin(uT*3.+ph*9.);p*=s;p+=vec3(0.,0.,0.);HANG
 vec4 e=modelViewMatrix*vec4(p+INSO,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;}`;
const VSYF=`${GLSL_LIT}${VDN}${VSC}uniform float uD;void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float k=vK.x,rim=1.-max(dot(n,v),0.),key=max(dot(n,normalize(vec3(-.3,.75,.55))),0.);vec3 c=WINE*1.6+vec3(.26,.05,.05)*key*key;
 if(k>.5&&k<1.5){float ve=smoothstep(.08,0.,abs(vdn(vO.xy*13.)-.5));c=vec3(.42,.026,.022)*(.45+.5*vK.z+.3*uBeat)*(1.-.6*ve)+vec3(1.,.24,.10)*smoothstep(.90,.99,vK.y)*.8;}
 else if(k>1.5&&k<2.5)c+=vec3(1.,.5,.4)*pow(rim,2.)*.35;
 else if(k>2.5&&k<3.5){float m=max(dot(n,v),0.);c=mix(EMB*1.5,vec3(1.,.93,.8),pow(m,3.))*(.8+.5*uBeat+uD);}
 else if(k>3.5&&k<4.5)c+=vec3(.6,.05,.04)*(.3+.5*vK.y);
 else if(k>4.5&&k<5.5)c=vec3(.95,.82,.68)*(.5+.5*key);else if(k>5.5)c=vec3(.30,.015,.01)+vec3(1.,.3,.1)*uD*.8;
 if(k<3.)c+=back(n,v,2.2)*.75;c+=shotL(vP,n)*.03+vec3(1.,.45,.3)*uHurt*.6;gl_FragColor=vec4(tn(c)*uL,1.);}`;
function VSmake(){if(VS.g)return;VDmake();VS.g={mum:VSmotherGeo(),kid:VSyoungGeo(),barb:VSbarbGeo()};VS.u={uC:{value:V3(0,0,-60)}}}
// many: instances with aA (place and size) and aB (phase)
function VSyoungMat(many){const u={...common(),...VS.u,uL:{value:1},uF:{value:0},uH:{value:0},uD:{value:0},uS:{value:1},uX:{value:0}},R={INST:many?'attribute vec4 aA,aB;':'uniform float uS,uX;',INSS:many?'aA.w':'uS',INSP:many?'aB.x':'uX',INSO:many?'aA.xyz':'vec3(0.)',HANG:many?'if(aB.y>.5){p.xy=-p.xy;n.xy=-n.xy;}':''};
 return mat({side:THREE.DoubleSide,uniforms:u,vertexShader:VSYV.replace(/INST|INSS|INSP|INSO|HANG/g,k=>R[k]),fragmentShader:VSYF})}

function buildVesper(tint){VSmake();const uTi={value:new THREE.Vector4(...(tint||[1,1,1,0]))},obj=new THREE.Group(),body=new THREE.Group();obj.add(body);
 const uL={value:1},uM={value:new THREE.Matrix4()},uJ={value:new THREE.Vector4()},uQ={value:new THREE.Vector4()},mum=VDmesh(VS.g.mum,mat({side:THREE.DoubleSide,uniforms:{...common(),...VS.u,uL,uM,uJ,uQ,uTi},vertexShader:VSMV,fragmentShader:VSMF}),.6);
 const wings=[1,-1].map(e=>{const P=Array.from({length:32},()=>V3(0,0,0)),m=mat({transparent:true,side:THREE.DoubleSide,uniforms:{...common(),...VS.u,uL,uP:{value:P},uW:{value:new THREE.Vector4(.95,.12,.5,1)},uSd:{value:e*.31},uTi},vertexShader:VDWV,fragmentShader:VSWF});m.depthWrite=true;const o=VDmesh(VDg.wing,m,.5);body.add(o);return{e,P,m}});
 const C=VDinst(VS.g.kid,6,['aA','aB']),cm=VSyoungMat(1),cl=VDmesh(C.g,cm,.7);cm.uniforms.uH.value=.9;cm.uniforms.uL=uL;cm.uniforms.uTi=uTi;body.add(cl,mum);
 // one wing, open: rays of four points as VDWV wants them
 const mk=(()=>{const S=[1.8,.9,-.8],E=[5.0,3.6,-1.6],W3=[6.3,9.4,-.6],L=(a,b,k,c)=>a.map((v,i)=>lerp(v,b[i],k)+c[i]*k*(1-k)*4),o=[],ray=(a,b,c)=>o.push(a,L(a,b,.33,c),L(a,b,.67,c),b);
  ray(W3,[12.8,15.2,.8],[-.2,1.0,0]);ray(W3,[19.2,7.4,1.6],[.6,2.0,0]);ray(W3,[17.4,-3.6,1.0],[1.9,1.4,.5]);ray(W3,[11.4,-11.2,.4],[1.6,.4,.6]);ray(E,[5.8,-11.4,-.4],[1.0,0,0]);ray(S,[1.3,-6.6,-1.0],[.8,0,0]);
  o.push(W3,[6.0,10.5,.3],[5.2,11.0,1.3],[4.5,10.0,2.0]);o.push(S,[3.4,1.5,-1.6],E,W3);return o})();
 const h={x:0,y:0,rx:0,ry:0,rz:0,tz:0,ty:0,o:0},Q=new THREE.Quaternion(),Eu=new THREE.Euler(),p1=V3(0,0,0),s1=V3(1,1,1);let lt=T,was=-1,fold=1,rec=0,birth=0;
 return{obj,update(t,b,hue,hurt,B){B??={st:[],t:9,stage:1};const dt=clamp(T-lt,0,.1),ez=k=>1-Math.exp(-dt*k),ph=G.ph||T*2,n=floor(ph),f=ph-n,dy=clamp(B.dying||0),ST=B.st||[],port=!FLAT,st=B.stage||1;lt=T;
  if(B.t<.2)fold=1;const born=mgS((B.t??9)/1.6),open=mgS(((B.t??9)-1.2)/1.6);
  obj.scale.multiplyScalar(port?1.08:1.04);VS.u.uC.value.set(KR.pos?.x??0,KR.pos?.y??18,KR.pos?.z??-90).applyMatrix4(cam.matrixWorldInverse);
  const cry=ST.find(s=>s.cry&&s.p>=0),tail=ST.find(s=>s.tail&&s.p>=0&&s.p<1.2),wall=ST.some(s=>s.wid&&s.p>=0&&s.p<2);
  rec=lerp(rec,B.shift>0?1:B.flash>.3?.12:0,ez(5));fold=lerp(fold,1-open+rec*.35+(wall?-.12:0),ez(4));birth=max(0,birth-dt*.9);if(B.born){birth=1;B.born=0}
  // dying, or left behind: the ring draws it in, feet first
  const S=G.sling&&B.sl!=null?{t:G.sling.t-B.sl*.42,won:B.lost,i:B.sl}:null,go=S?0:dy*dy*(3-2*dy),K=(1-go*.93)*max(.02,born);body.scale.setScalar(K*(1+.02*M.bass));body.position.set(sin(ph*PI/12)*1.1+go*((KR.pos?.x??0)-obj.position.x)*.35,sin(ph*PI/4)*.5+go*4+(1-born)*7,-go*24+(cry?.p>=1?1.6:0));body.rotation.set(-go*1.1,sin(ph*PI/16)*.16+go*2.6,sin(ph*PI/12+1)*.07+go*3.4+sin((B.shift||0)*37)*.05);uL.value=1-go*.35;
  // the way out leads right past her: her whole body goes by on the left, close enough to touch. Alive she reaches for the ship, dead she tumbles
  if(S){const i2=S.i,p=clamp((S.t-.15)/2.75),k=mgS(p*3),c=obj.scale.x,z=lerp(obj.position.z,8,p**1.35),g=surf(G.u*SPAN,0)[0],q=[(lerp(obj.position.x,g*.7-(port?7.5:10.5)+(i2==1?(port?9:12):0),mgS(p*1.6))-obj.position.x)/c,(lerp(obj.position.y,(port?8.5:6.4)+(i2==1?8:i2*2),mgS(p*1.3))-obj.position.y)/c,(z-obj.position.z)/c];
   body.position.set(lerp(body.position.x,q[0],k),lerp(body.position.y,q[1],k),q[2]);if(S.won)body.rotation.set(-p*1.7,p*1.1,-p*2.3);else body.rotation.set(.1-p*.2,p*.95,-.75*mgS(p*1.4));fold=lerp(fold,S.won?.34:-.10,ez(5));if(!S.won)rec=lerp(rec,0,ez(9))}
  const a=ph*PI/2,beatW=[sin(a),sin(a-.8),sin(a-1.6)];
  for(const w of wings){w.m.uniforms.uHurt.value=hurt*.6;w.m.uniforms.uW.value.z=.35+.22*st;for(let i=0;i<32;i++){const r=i>>2,c=i&3,q=mk[i];let[x,y,z]=q;const root=r==5||r==7&&c==0,o=clamp((x-1.8)/17),wv=lerp(beatW[0],beatW[o<.5?1:2],o);
    if(!root){y+=wv*o*3.8+.18*sin(ph*2.1+i);z+=cos(a-1)*o*2.6;x*=1-.10*abs(wv)*o;const k=clamp(fold);x=lerp(x,1.1+x*.26,k);y=lerp(y,y*.70-1.2,k);z=lerp(z,2.2+o*1.6,k)}
    if(port)x=x<2?x:2+(x-2)*.66;w.P[i].set(x*w.e,y,z)}}
  // the young that still hang on its arms
  const out=G.ents.filter(e=>e.f?.young&&!e.dead).length;for(let i=0;i<6;i++){const w=wings[i%2],q=[w.P[29],w.P[30],w.P[17]][i>>1],on=i<6-out*1.5?1:0,z=C.d.aA.array;VDset(C,i,'aB',i*.37,1,0,0);VDset(C,i,'aA',q.x,q.y-.9+.12*sin(ph*3+i),q.z+.7,lerp(z[i*4+3]||0,on*(1.55-.1*i),ez(4)))}VDup(C);cm.uniforms.uHurt.value=hurt*.5;
  if(n!=was){was=n;if(n%2==0){h.tz=rnd(-.35,.35);h.ty=rnd(-.35,.35)}}
  const op=S?S.won?.35:1.25:cry?cry.p<1?lerp(.15,.55,cry.p):1.25:rec>.4?.9:.10+.32*(n%2?0:sin(f*PI));h.o=lerp(h.o,lerp(-.21,1.02,clamp(op,0,1.25)),ez(cry?14:9));h.rz=lerp(h.rz,h.tz*(cry?.2:1),ez(8));h.ry=lerp(h.ry,(cry?0:h.ty)+clamp(G.u-B.u||0,-1,1)*.35,ez(6));h.rx=lerp(h.rx,.12+rec*-.4+(cry?.10:0),ez(8));
  p1.set(sin(h.rz)*-.8,2.6-rec*.4,1.5+(cry?.6:0));uM.value.compose(p1,Q.setFromEuler(Eu.set(h.rx,h.ry,h.rz)),s1.setScalar(2.9));uJ.value.set(h.o,0,0,.25*sin(ph*PI)+rec);uQ.value.set(tail?(tail.u-B.u)*1.6:sin(ph*PI/8)*.6,tail?1.4*clamp(tail.p):0,birth,0);mum.material.uniforms.uHurt.value=hurt*.5}}}

/* One of the young. It drops off its mother, hangs before the ship and drinks from the time drive, and then dives. */
const YOUNG={n:'vyoung',pts:90,hp:8,tough:1,fly:1,young:1,sway:()=>0,ai:youngAI,build:()=>{VSmake();const m=VSyoungMat(0),o=VDmesh(VS.g.kid,m,1),obj=new THREE.Group();obj.add(o);m.uniforms.uX.value=random();o.scale.setScalar(1.75);return{obj,update(t,b,h,hurt,e){m.uniforms.uHurt.value=hurt;m.uniforms.uH.value=e.st==2?.42:0;m.uniforms.uD.value=e.st==1?.5+.5*sin(T*16):e.st==2?1:0;o.rotation.set(e.st==2?.5:-.05,0,-(e.vx||0)*.55)}}},down:e=>{if(G.boss?.def?.drive&&!G.boss.dying){G.boss.drive=min(1,G.boss.drive+.015);const[x,y]=place(e.u,e.z);pop(x,y-20*unit,'TIME BACK',190,.8)}}};
function sendYoung(B,n){n=min(n,min(4,1+B.stage)-G.ents.filter(e=>e.f===YOUNG&&!e.dead).length);for(let i=0;i<n;i++){const e=spawn('foe',clamp(B.u+rnd(-.5,.5),-.9,.9),.92-i*.03,YOUNG);e.max=e.hp=Math.round(3+G.tier*2.1+G.wave*.25+G.heat*8);e.r=.13;e.sway=0;e.spd=1;e.vx=0;e.st=0;e.tk=-i*2;e.home=rnd(-.42,.42);e.stay=rnd(7,11);e.zz=rnd(.30,.42)}if(n>0)B.born=1}
function youngAI(e,dt,sp){e.tk+=dt*M.bpm/60;let g=e.home;
 if(e.st<2){e.hold=e.st;e.z=lerp(e.z,e.zz+.02*sin(e.t*2),1-Math.exp(-dt*(e.st?2.4:1.3)));g=clamp(G.u+e.home+.16*sin(e.t*1.9),-.92,.92);if(!e.st&&e.z<e.zz+.08){e.st=1;e.tk=0}else if(e.st&&e.tk>e.stay&&!G.ents.some(q=>q!==e&&q.f===YOUNG&&q.st==2&&!q.dead)){e.st=2;e.hold=0;e.tk=0;flare(e.u,e.z,8,3,.2)}}
 else{e.z-=dt*sp*.82;g=e.z>.12?G.u:e.u0}
 e.vx=lerp(e.vx,clamp((g-e.u0)*3.2,-1.1,1.1),1-Math.exp(-dt*5));e.u0=clamp(e.u0+e.vx*dt,-.97,.97)}
// The thread between one that drinks and the ship
function drawDrain(){if(!G.boss?.def?.drive||G.boss.dying)return;const[sx,sy]=arch(G.u,30*unit);c.lineCap='round';for(const e of G.ents){if(e.f!==YOUNG||e.st!=1||e.dead)continue;const[x,y]=place(e.u,e.z,.3);
  for(const[w,col,al]of[[5,'#ff2a14',.22],[1.6,'#ffb08a',.8]]){P();for(let i=0;i<=16;i++){const k=i/16,q=sin(k*PI)*8*unit*sin(k*9+T*14+e.hue);const X=lerp(sx,x,k)+q,Y=lerp(sy,y,k);i?c.lineTo(X,Y):c.moveTo(X,Y)}c.globalAlpha=al*min(1,e.tk);c.lineWidth=w*unit;c.strokeStyle=col;c.stroke()}
  for(let i=0;i<3;i++){const k=(T*1.1+i/3)%1;P();c.arc(lerp(sx,x,k)+sin(k*PI)*8*unit*sin(k*9+T*14+e.hue),lerp(sy,y,k),2.4*unit,0,TAU);c.globalAlpha=.9*min(1,e.tk);c.fillStyle='#fff3e6';c.fill()}}c.globalAlpha=1}

function VSbarb(){VSmake();const m=mat({side:THREE.DoubleSide,uniforms:{...common(),...VS.u,uL:{value:1}},vertexShader:`attribute vec4 aK;uniform float uT;varying vec3 vP,vN,vO;varying vec4 vK;void main(){vec3 p=position;vO=p;vK=aK;float t=max(0.,1.6-p.z);p.x+=sin(t*.35-uT*9.)*.05*t;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`${GLSL_LIT}${VSC}void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float r=1.-max(dot(n,v),0.),tip=smoothstep(-1.2,1.4,vO.z);vec3 c=WINE*2.+vec3(.34,.09,.08)*pow(max(n.y,0.),2.)+vec3(1.,.28,.12)*pow(r,1.8)*.9+mix(EMB,vec3(1.,.9,.8),tip)*(tip*.9+(vK.x>.5?vK.y*.8:0.)+.35*pow(abs(sin(vO.z*1.7)),18.));gl_FragColor=vec4(c,1.);}`}),obj=VDmesh(VS.g.barb,m,2);return{obj,update(){}}}
function VSdive(){VSmake();const C=VDinst(VS.g.kid,4,['aA','aB']),m=VSyoungMat(1);m.uniforms.uH.value=.25;m.uniforms.uD.value=1;[[0,1.0,0,1.9],[-.7,1.5,-2.4,1.3],[.7,.9,-3.6,1.3],[0,1.7,-5.4,1.2]].forEach((q,i)=>{VDset(C,i,'aA',...q);VDset(C,i,'aB',i*.31,0,0,0)});VDup(C);return{obj:VDmesh(C.g,m,2),update(){}}}

/* THE TIME DRIVE. It charges by itself while the ship circles the ring, slower for each of the young that drinks from it. Full, it is ready to throw the ship out: see THE WAY OUT in health.js. */
const DRIVE={beats:128,sip:.2,kill:.22,sling:15.4};
/* THREE OF THEM. The boss of the maelstrom is three creatures at once, each with a health bar of its own: The Red Vesper, who breeds, her pale
   sister, who screams, and the black one, who stabs. They change places all the time and every attack is one piece for three voices. A dead one
   leaves a hole in it, so the fight gets easier to read, and fuller of rage. Each kill also gives the time drive a push. B.pack holds them. */
const SIS=[{n:'The Red Vesper',c:'green',tint:[.70,.05,.035,.55],k:.56,h:7.0},{n:'The Rust Vesper',c:'green',tint:[.74,.33,.17,.92],k:.50,h:8.0},{n:'The Ember Vesper',c:'green',tint:[1.25,.40,.04,.92],k:.52,h:6.4}];
const VSHUE=[.0,.045,.085]; // the light of their blows: blood red, rust, ember
const alive=B=>B.pack.filter(p=>!p.dying);
const packAt=(B,u)=>{let b=null;for(const p of B.pack)if(!p.dying&&(!b||abs(u-p.u)<abs(u-b.u)))b=p;return b||B.pack[0]};
const bossD=(B,u)=>B.pack?abs(u-packAt(B,u).u):abs(u-B.u); // how far a shot is from the middle of the boss, or of the nearest of them
/* THE EXTRA STAGE. When the third sister dies, the red one comes back out of the ring, twice the size, with everything her sisters were in her:
   three bars, white over purple over blue. B.uni: she is there. B.rise: her return, 0 to 1. Killing her fires the time drive. */
const UNI={t:4.2,k:1.24};
function uniHit(B,dmg,u,h){const p=B.pack[0];B.hp-=dmg/SEGD[G.tier]/SEG.vesper[1][B.vk];p.flash=B.flash=1;B.hu=p.u;G.score+=Math.round(5*dmg);const[x,y]=place(u,p.vz);burst(x,y,.4,4,h);if(B.hp>0)return;
 G.shake=1;G.stop=.1;flare(p.u,p.vz,5,9,1);bleed(p.u,p.vz,60,1.8,1.5);boom(p.u,p.vz-.04);if(B.vk>0){const L=layersOf(B);B.vk--;B.hp=1;B.shift=1.6;B.st=[];B.busy=3;voidBurst(B,2);voidDrop(B,2);say(B.name,LAYS[L[B.vk+1]]);return}
 B.hp=0;p.dying=.001;p.sl=0;B.dying=.001;B.won=1;B.st=[];G.score+=8000;voidBurst(B,3);say('The Red Vesper is dead','The time drive fires')}
function uniStep(B,dt){if(!B.uni||B.rise>=1)return;const w=B.rise;B.rise=min(1,B.rise+dt/UNI.t);G.shake=max(G.shake,.15+.3*B.rise);if(w<.5&&B.rise>=.5){const p=B.pack[0];Object.assign(p,{dying:0,sl:null,t:0,slot:0,u:0,shift:0,lost:0,stage:3});p.born=1;B.pack=[p];B.name='The Vesper Queen';voidBurst(B,3);voidDrop(B,3);say(B.name,'She has drunk her sisters')}
 if(w<.5&&floor(w*24)!=floor(B.rise*24)){const[x,y]=place(rnd(-.6,.6),.9,rnd(1,7));burst(x,y,.7,8,rnd(-15,20))}}
function packStart(B){B.pack=SIS.map((s,i)=>({i,s,def:Object.assign(Object.create(B.def),{h:s.h,hw:.3}),u:[0,-.62,.62][i],slot:i-1,hp:B.max/3,max:B.max/3,flash:0,dying:0,t:-i*.35,stage:1,st:[],vz:.86+.07*i,shift:0,bar:1}));B.pack[0].slot=0;B.pack[1].slot=-1;B.pack[2].slot=1}
function packHit(B,dmg,u,h){const p=packAt(B,u);if(p.dying||B.dying||B.t<1.2)return;if(B.uni)return uniHit(B,dmg,u,h);p.hp-=dmg/SEGD[G.tier];p.flash=1;B.flash=1;B.hu=p.u;G.score+=Math.round(5*dmg);const[x,y]=place(u,p.vz);burst(x,y,.4,4,h);B.hp=B.pack.reduce((a,q)=>a+max(0,q.hp),0);
 if(p.hp<=0){p.hp=0;p.dying=.001;p.lost=1;const L=alive(B);B.stage=4-L.length;B.st=B.st.filter(s=>s.by!==p||s.p>1);G.shake=.9;G.stop=.08;flare(p.u,p.vz,p.i?210:5,8,.9);boom(p.u,p.vz-.04);bleed(p.u,p.vz,60,1.6,1.4);
  if(L.length){B.drive=min(.97,(B.drive||0)+DRIVE.kill);B.busy=max(B.busy,4);for(const q of L)q.stage=B.stage;say(`${p.s.n} is dead`,L.length>1?'Two left':'One left, and she is furious');treat(p.u,p.vz);if(!p.i)for(const e of G.ents)if(e.f===YOUNG&&e.st<2)e.stay=0}else if(!B.uni){B.uni=1;B.hp=B.max=1;B.vk=2;B.rise=0;B.shift=UNI.t;B.stage=3;B.st=[];B.busy=8;G.stop=.14;say('All three are dead','Something drinks what is left of them')}}}
// Who throws a blow: s.by. She glides over the lane she is aiming down, so what the three are up to can be read from where they fly.
const by=(B,i)=>{const L=alive(B);return L.find(p=>p.i==i)||L[i%L.length]||B.pack[0]};
const blow=(B,i,o)=>{const p=by(B,i);return strike(B,{...o,warn:(o.warn??3)*.88,delay:(o.delay||0)*.88,by:p,hue:o.hue??VSHUE[p.i]})};
function packStep(B,dt,ph){const L=alive(B),turn=floor(ph/14);if(turn!=B.turn){B.turn=turn;for(const p of L)p.slot=p.slot>=1?-1:p.slot+1;if(L.length==1)L[0].slot=0;if(L.length==2){const s=turn%2?1:-1;L[0].slot=s*.75;L[1].slot=-s*.75}}
 for(const p of B.pack){p.t+=dt;p.flash=max(0,p.flash-dt*6);p.shift=max(0,p.shift-dt);if(p.dying)p.dying=min(1,p.dying+dt/1.9);p.st=B.st.filter(s=>s.by===p);const s=p.st.find(s=>s.p>=0&&s.p<2),g=s?lerp(p.slot*.62,s.x??s.u,.30):p.slot*.62+.10*sin(ph*.5+p.i*2);if(!p.dying)p.vz=lerp(p.vz,.86+.07*p.i-(!FLAT?.20:.10)*(B.drive||0),1-Math.exp(-dt*.5)); // they catch up while the drive charges
  if(!p.dying)p.u=lerp(p.u,clamp(g,-.85,.85),1-Math.exp(-dt*(s?1.8:1.1)))}
 B.u=packAt(B,G.u).u}
function buildSisters(){const obj=new THREE.Group(),L=SIS.map(s=>{const b=buildVesper(s.tint);obj.add(b.obj);return b});return{obj,update(t,b,h,hurt,B){obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.setScalar(1);if(!B?.pack)return;
 L.forEach((m,i)=>{const p=B.pack[i];if(!p){m.obj.visible=false;return}p.near=B.near;if(B.born&&!i){p.born=1;B.born=0}m.obj.visible=!(p.dying>=1&&p.sl==null)&&p.t>0&&!(G.sling&&p.sl==null);if(!m.obj.visible)return;poseTitan(m.obj,p);const nar=!FLAT,big=B.uni&&B.rise>=.5?lerp(.55,1,mgS((B.rise-.5)*2)):0;m.obj.position.x+=p.u*(nar?14:30)*(big?.5:1);m.obj.position.y+=(big?nar?1.5:-1.6:nar?3.4*(1-i)+1:0)+2.6*(1-min(1,abs(p.u)*1.6))+.7*sin(G.ph*.6+i*2);m.obj.rotation.z-=p.u*.16;m.obj.scale.setScalar(titanS(B.def)*(big?UNI.k*big*(1+.05*(2-B.vk)):p.s.k)*(nar?1.08:big?.70:.9)*(B.wild?1.12:1));m.update(t+i*1.7,b,h,p.flash,p)})}}}
// Three green bars, one for each, and three more for the one who comes after
titan({type:'vesper',name:'The Three Vespers',line:'Run. They are faster than they look',drive:1,pack:1,wave:13,build:buildSisters,h:8.2,vz:1,steady:.45,hw:.3,hp:1.9,stages:1,breed:11,grow:.3,
 move:B=>B.u,brood(B){if(!B.pack[0].dying)sendYoung(B,1)},
 beat(B,b){if(b==1)say('Charge the time drive','Each kill gives it a push');if(b==6&&!B.pack[0].dying)sendYoung(B,1)},
 step(B,dt,ph){if(!B.pack)packStart(B);B.drive??=0;packStep(B,dt,ph);if(G.sling){B.drive=1;return}const d=G.ents.filter(e=>e.f===YOUNG&&e.st==1&&!e.dead).length;B.sips=d;
  if(B.dying)B.drive=min(1,B.drive+dt*2.5);else if(B.t>2)B.drive=min(1,B.drive+dt*M.bpm/60/DRIVE.beats*max(.15,1-DRIVE.sip*d));
  if(B.drive>.5&&!B.half){B.half=1;say('Get out of here','Time drive at 50%')}
  if(B.dying&&B.drive>=1){B.dying=min(B.dying,.1);startSling(!B.fled)}else driveReady(B);uniStep(B,dt)},
 atk:[
 {n:'ONE, TWO, THREE',run(B,k){const n=alive(B).length,e=flip(),N=n<2?4:3+(k>.5?1:0);for(let i=0;i<N;i++)blow(B,i,{tail:1,kind:'claw',head:VSbarb,u:i%3==1?lane():clamp((i%3-1)*e*.6+rnd(-.1,.1),-.9,.9),w:.13,delay:i*(n<2?1.1:1.5),warn:3,fly:1.2,hold:.4});return 5+N*1.4}},
 {n:'THE PINCER',run(B,k){const n=alive(B).length;blow(B,1,{cry:1,u:-.92,u1:-.40+.10*k,w:.14,warn:3.6,fly:.6,hold:2.4,tall:1.1});if(n>1)blow(B,2,{cry:1,u:.92,u1:.40-.10*k,w:.14,warn:3.6,fly:.6,hold:2.4,tall:1.1});blow(B,0,{tail:1,kind:'claw',head:VSbarb,u:n>2?0:lane(),w:.12,delay:n>2?4.6:2.4,warn:3,fly:1.2,hold:.35});return 10}},
 {n:'THE ROUND',run(B,k){const n=alive(B).length;let g=clamp(G.u+flip()*rnd(.2,.5),-.65,.65);for(let i=0;i<max(2,n);i++){const p=by(B,i);strikeWall(B,g,.30-.03*k,{by:p,cry:1,kind:'wave',hue:VSHUE[p.i],warn:3.6,fly:1.3,hold:.3,tall:1.4,delay:i*3.6});g=clamp(g+(g>0?-1:1)*rnd(.35,.6),-.68,.68)}return 6+max(2,n)*3.6}},
 {n:'HERDED',run(B,k){const s=flip(),n=alive(B).length;blow(B,2,{cry:1,u:s*.66,w:.24,warn:4,fly:.6,hold:1.6,tall:1.1});blow(B,0,{kind:'claw',head:VSdive,u:-s*.55,w:.12,delay:2.6,warn:2.8,fly:1.1,hold:.35});if(n>1)blow(B,1,{tail:1,kind:'claw',head:VSbarb,u:-s*.12,w:.12,delay:5.2,warn:2.8,fly:1.1,hold:.35});return 11}},
 // stabs come down behind the ship, one after another, and drive it across the whole road and back
 {n:'RUN',run(B,k){const n=alive(B).length,N=n<2?6:5;let u=clamp(G.u,-.8,.8),e=u>0?-1:1;for(let i=0;i<N;i++){blow(B,i,{tail:1,kind:'claw',head:i%2?VSdive:VSbarb,u,w:.12,delay:i*1.15,warn:2.9,fly:1,hold:.3});u+=e*.32;if(abs(u)>.85){e=-e;u+=e*.5}}return 4+N*1.1}},
 {n:'LAST ONE SCREAMS',from:3,run(B,k){let g=rnd(-.5,.5);for(let i=0;i<3;i++){strikeWall(B,g,.28,{by:by(B,0),cry:1,kind:'wave',warn:3,fly:1,hold:.3,tall:1.5,delay:i*3,hue:.02+.2*i});g=clamp(g+flip()*rnd(.3,.5),-.65,.65)}return 13}},
 ]});

/* THE SLINGSHOT, one unbroken flight. The ship sinks from high above the ring until the road runs right on top of it, rides it for half a lap, lifts off
   in the same curve and climbs, twice as fast, into the light that falls in from outside. SLT: when each part begins, in seconds. Every value is a
   smooth curve of time, so nothing snaps: heading, climb and bank all stay below 36 degrees a second. */
const SLT={dive:.4,run:5,out:10,top:14,light:14.3};
const sm5=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*k*(k*(6*k-15)+10)};
const slK=()=>{const t=G.sling?.t;if(t==null)return{pass:0,dive:0,run:0,out:0};return{pass:mgS(t/.6),dive:sm5(t,SLT.dive,SLT.run),run:sm5(t,SLT.run-.9,SLT.run+.3)*(1-sm5(t,SLT.out-.1,SLT.out+1.1)),out:sm5(t,SLT.out,SLT.top)}};
// The road during the flight: [a, b, x, y, t, o] of PATH. First round the ring and down along it, then up and out, then nearly straight.
const SLP=[[-1.57,1.45,11,10,.10,0],[-1.3,-1.35,7,12,.06,0],[-.6,-.9,3,3,.12,.2]];
function slPath(){const S=G.sling,t=S.t,P=PATH;if(!S.p){const n=(v,w)=>w+((v-w+PI*5)%TAU-PI);S.p=[n(P.a,SLP[0][0]),n(P.b,SLP[0][1]),P.x,P.y,P.t,P.o]}
 const I=TR[trip].v,q=.4+.6*I,k=[sm5(t,.2,SLT.run-.2),sm5(t,SLT.out-.4,SLT.top-.5),sm5(t,SLT.top-.6,SLT.top+2.2)];
 [P.a,P.b,P.x,P.y,P.t,P.o]=S.p.map((v,i)=>{const m=i==2||i==3?q:1;return lerp(lerp(lerp(v,SLP[0][i]*m,k[0]),SLP[1][i]*m,k[1]),SLP[2][i]*m,k[2])})}
const slTilt=()=>{const K=slK();return -.36*K.dive*(1-K.out)};
function startSling(won){if(G.sling)return;G.sling={t:0,won};G.shake=1;G.boost=DRIVE.sling*.95;say('Time drive full','Slingshot');for(const e of G.ents)if(!isPick(e)){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,0)}G.q=[];
 const[x,y]=arch(G.u,22*unit);fxRing(x,y,160*unit,-1,.8,9);fxRing(x,y,260*unit,-1,1.2,6);flare(G.u,.02,200,6,.8);buzz([30,40,60])}
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
function stepSling(dt){const S=G.sling,a=S.t;S.t+=dt;G.inv=max(G.inv,.15);const hit=t=>a<t&&S.t>=t,K=slK();
 if(hit(1.6))say('Down to the ring','Hold on');
 if(hit(SLT.run)){G.shake=.6;buzz([40,30,80])}
 // rough: it shakes the ship, harder on every half beat, and the ring spits sparks up past the road
 if(K.run>.2){G.shake=max(G.shake,.16*K.run);S.kick=(S.kick||0)*Math.exp(-dt*5);const n=floor(G.ph*2);if(n!=S.n){S.n=n;const h=rnd(.5,1);S.kick=flip()*h;G.shake=max(G.shake,.22+.25*h);const[x,y]=arch(flip()*1.2,rnd(20,90)*unit);fxSparks(x,y,7,620*unit,rnd(20,50));if(n%4==0){buzz([25]);flare(.6*flip(),.06,rnd(0,40),4,.25)}}
  G.u=clamp(G.u+S.kick*dt*.24,-1,1)}
 if(hit(SLT.out+.3)){G.shake=.7;buzz([80,40,120]);S.kick=0}
 if(hit(SLT.light)){G.shake=.6;G.vhit=.6;buzz([18]);}
 if(hit(SLT.light)){say('You are out',S.won?'The Vespers are dead. The hole keeps them':'What is left of them is still in there');G.score+=1500+(S.won?1000:0)}
 if(S.t>=DRIVE.sling&&!G.boss){G.sling=null;G.inv=0;nextWave()}}
/* What only the slingshot shows: the trails, the ring from right above it, and the starlight that comes back. */
const SL={h:[],a:0};
function makeSling(){const u=SL.u={uK:{value:0},uL:{value:9},uP:{value:Array.from({length:14},()=>new THREE.Vector4())},uSc:{value:1},uRun:{value:0},uRC:{value:V3()},uRX:{value:V3()},uRY:{value:V3()},uRB:{value:0},uRW:{value:6},uV:KR.u.uV,uN:CO.u.uN},U={...common(),...u};
 // air torn off the ship: two thick trails at the wing tips and many fine ones off the hull, left where the ship was
 const g=new THREE.PlaneGeometry(1,2,30,1);g.translate(.5,0,0);
 SL.tr=add3(instanced(g,30,i=>i<2?[i?1.28:-1.28,.05,1,random()]:[rnd(-1.25,1.25),rnd(-.10,.34),0,random()],4),mat({...MGglow,depthTest:true,uniforms:U,vertexShader:`attribute vec4 aI;uniform vec4 uP[14];uniform float uL,uSc,uK,uT;varying vec2 q;varying float vA;void main(){float s=position.x,k=mix(s*(.55+.45*aI.w),s,aI.z),f=k*12.99;int i=int(f);vec4 a=mix(uP[i],uP[i+1],fract(f));
   vec2 o=aI.xy*uSc*(1.+k*.25);float C=cos(a.z),S=sin(a.z);vec3 p=vec3(a.xy+vec2(o.x*C-o.y*S,o.x*S+o.y*C),.15+k*uL);p.xy+=vec2(sin(k*21.-uT*38.+aI.w*40.),cos(k*17.-uT*33.+aI.w*70.))*.03*k*(1.+2.*(1.-aI.z));
   vec3 e=cameraPosition-p;float w=mix(.012+.02*aI.w,.05+.13*k,aI.z);p+=normalize(cross(vec3(a.xy-uP[max(i-1,0)].xy,.6),e)+1e-5)*position.y*w;q=vec2(s,position.y);vA=uK*mix(.30+.5*aI.w,1.,aI.z)*smoothstep(.2,1.6,length(e));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 q;varying float vA;void main(){float e=1.-q.y*q.y,t=q.x;vec3 c=mix(vec3(1.),vec3(.72,.86,1.),t)*(pow(e,3.)*.9+e*.35)*smoothstep(0.,.03,t)*pow(1.-t,.8)*vA;${MGout}}`}));
 // The ring as a real thing in space: center uRC, half axes uRX and uRY, so it can come up from afar, lie under the road and fall behind.
 // Where it lies under the road it bends with it (uRB). Pure white, broad, with hot matter torn along it.
 const r=new THREE.PlaneGeometry(1,2,260,8);r.translate(.5,0,0);
 SL.ring=add3(r,mat({...MGglow,uniforms:U,vertexShader:`uniform vec3 uRC,uRX,uRY;uniform float uRB,uRW,uT,uBass;varying vec2 q;varying float vD;${BEND}
  vec3 P(float a){vec3 p=uRC+uRX*cos(a)+uRY*sin(a);p.xy+=bendF(-p.z).xy*uRB;return p;}
  void main(){float s=position.x*2.-1.,a=3.14159*(1.+sign(s)*pow(abs(s),1.6));vec3 p=P(a),T=normalize(P(a+.01)-p),e=cameraPosition-p;float D=length(e),w=min(max(uRW*(1.+.10*uBass),D*.03),D*.42);
   p+=normalize(cross(T,e))*position.y*w;q=vec2(a,position.y);vD=D;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.9999;}`,
  fragmentShader:MGN+`varying vec2 q;varying float vD;uniform float uRun,uT,uBeat;void main(){float y=abs(q.y),s=q.x*85.;float n=texture2D(uN,vec2(s*.012+uT*1.3,q.y*.55)).b,m=texture2D(uN,vec2(s*.034+uT*2.3,q.y*1.4+.3)).g,h=texture2D(uN,vec2(s*.004+uT*.6,q.y*4.)).b;
   float d=y+(n-.5)*.10*smoothstep(.02,.3,y),fw=fwidth(q.y)*1.2,core=1.-smoothstep(.17,.20+fw,y+(m-.5)*.05),str=pow(smoothstep(.45,.85,h*.6+m*.4),2.);
   vec3 c=vec3(1.)*(core*1.5+exp(-max(0.,y-.18)*17.)*.75)+vec3(1.,.93,.86)*str*exp(-d*5.)*1.0+mix(vec3(1.,.34,.12),vec3(.7,.02,.02),smoothstep(.25,.75,y))*(exp(-d*3.6)*.34+str*.5*smoothstep(.95,.35,y))*smoothstep(1.,.55,y);
   c*=uRun*(.85+.3*uBeat)*smoothstep(1.,.8,y)*smoothstep(1.5,6.,vD);c=min(c,vec3(1.));${MGout}}`}));SL.ring.renderOrder=-1.9; // over the glass of the road, under its bars
 // Starlight from outside. Deep in the hole all of the sky is squeezed into one small window, blue and drawn into arcs. Running into that light, the ship
 // sees star after star appear; the window opens, the arcs shrink to points, and the colors settle. uSk: middle of the window, how far it is open,
 // how many stars; uSa: length of the arcs, blueness, strength, glow. Copy 0 is the glow itself.
 const sk=SL.su={uSk:{value:new THREE.Vector4()},uSa:{value:new THREE.Vector4()},uAs:{value:1},uT:U3.uT,uBeat:U3.uBeat},sq=new THREE.PlaneGeometry(1,2,7,1);sq.translate(.5,0,0);
 SL.sky=add3(instanced(sq,421,i=>i?[Math.sqrt((i+random())/421),random(),random(),random()]:[-1,0,0,0],4),mat({...MGglow,depthTest:true,uniforms:sk,vertexShader:`attribute vec4 aI;uniform vec4 uSk,uSa;uniform float uAs,uT;varying vec3 u;varying vec3 c;
  void main(){float s=position.x,op=uSk.z;vec2 p;if(aI.x<0.){float g=.12+1.5*op;p=uSk.xy+vec2(s*2.-1.,position.y)*g;u=vec3(s*2.-1.,position.y,1.);c=vec3(.62,.80,1.12)*uSa.w;}
   else{float on=smoothstep(0.,.10,uSk.w*1.1-aI.z),R=pow(aI.x,1.+.5*(1.-op))*mix(.09,2.4,op),b=.25+1.6*pow(aI.w,4.),L=uSa.x*(.25+aI.z)*.9,w=(.0034+.0042*b)*(1.+.5*op),a=aI.y*6.2832+uT*.05*(1.-op),dot_=step(R*L,w*2.);
    float x=mix(s-.5,(s-.5)*0.,dot_),q=a+L*x;vec2 n=vec2(cos(q),sin(q)),t=vec2(-n.y,n.x);p=uSk.xy+n*(R+position.y*w)+t*mix(0.,(s-.5)*2.*w,dot_);u=vec3(s*2.-1.,position.y,dot_);
    vec3 nat=aI.z<.3?vec3(1.,.80,.60):aI.z<.6?vec3(1.,.95,.88):vec3(.76,.87,1.);float tw=.85+.15*sin(uT*(2.+5.*aI.w)+aI.y*40.);
    c=mix(nat,vec3(.45,.72,1.15),uSa.y)*b*(1.+1.4*(1.-op)*(1.-aI.x))*on*uSa.z*tw*(1.+.8*op);}
   gl_Position=vec4(p.x/uAs,p.y,.9999,1.);if(aI.x>=0.&&uSk.w*1.1<aI.z)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 u;varying vec3 c;void main(){float d=u.z>.5?length(u.xy):abs(u.y),e=pow(max(0.,1.-d),2.2)*(u.z>.5?1.:1.-u.x*u.x);vec3 q=c*e;gl_FragColor=vec4(q,min(1.,max(q.r,max(q.g,q.b))));}`}));SL.sky.renderOrder=-9;
 SL.sky.visible=SL.tr.visible=SL.ring.visible=false}
// The ring in the ship's own frame, from the circling fight (KR.fp, set in drawKerr) to the ride on top of it, and then down and away behind the climbing ship
const slV=[V3(),V3(),V3()];
function slRing(){const t=G.sling.t,K=slK(),F=KR.fp,port=!FLAT&&W<COLW*1.25,m=K.dive,a=port?15:26,b=95,h=7,[C,X,Y]=slV;
 C.set(lerp(F[0].x,a-2.4,m),lerp(F[0].y,-h+.16*a,m),lerp(F[0].z,2,m));X.set(lerp(F[1].x,a,m),lerp(F[1].y,.16*a,m),lerp(F[1].z,0,m));Y.set(lerp(F[2].x,0,m),lerp(F[2].y,-.05*b,m),lerp(F[2].z,-b,m));
 const o=K.out,p=.80*o,c=cos(p),s=sin(p);if(o>0){C.y-=16*o*o;C.z+=150*o*o;for(const v of slV){const y=v.y,f=-v.z;v.y=y*c-f*s;v.z=-(f*c+y*s)}}return slV}
function slSky(t){const u=SL.su,k=SL.sk;if(t==null){k.a=max(0,k.a-k.dt/1.6);if(k.a<=0)SL.sky.visible=false;u.uSa.value.z=k.a;return}
 const on=sm5(t,3.6,5.6),up=sm5(t,SLT.out-.4,SLT.light+.5),pt=sm5(t,SLT.out,SLT.light+.2),fl=exp2((t-SLT.light)/.55);k.a=on;SL.sky.visible=on>.001;
 u.uAs.value=W/H;u.uSk.value.set(lerp(.10,0,up),lerp(.70,.42,up)-(VW.vy/H-.3)*.0,lerp(.07,1,up**1.25),lerp(.13,1,sm5(t,SLT.run+1,SLT.light)));u.uSa.value.set(lerp(1.05,.0,pt),lerp(1,0,sm5(t,SLT.out+1,SLT.light+.9)),on,(lerp(.50,.62,up)*(1-sm5(t,SLT.light-.1,SLT.light+1))+.55*fl)*on)}
function drawSling(dt){if(!SL.tr)return;const S=G.sling;SL.sk??={a:0};SL.sk.dt=dt;if(!S){if(SL.on){SL.on=0;SL.h=[];SL.tr.visible=SL.ring.visible=false;U3.uClr.value=0;U3.road.material.depthWrite=true}if(SL.sky.visible)slSky();return}SL.on=1;const K=slK(),u=SL.u,t=S.t;slSky(t);
 // rough flying shows on the ship itself
 if(K.run>0){const j=K.run*TR[trip].v;ship.position.y+=j*(.10*sin(T*31)+.10*sin(T*47+1));ship.position.x+=j*.10*sin(T*39);ship.rotation.z+=j*(.10*sin(T*13)+(S.kick||0)*.25);ship.rotation.x+=j*.08*sin(T*27)}
 const p=ship.position,now=new THREE.Vector4(p.x,p.y,ship.rotation.z,0);if(!SL.h.length)SL.h=Array.from({length:14},()=>now.clone());SL.a+=dt;const step=.019;while(SL.a>step){SL.a-=step;SL.h.pop();SL.h.unshift(now.clone())}SL.h[0]=now;SL.h.forEach((v,i)=>u.uP.value[i].copy(v));
 u.uSc.value=ship.scale.x*(.62+.075*G.tier);u.uL.value=max(3.2,VW.d*1.15);u.uK.value=K.pass*(1-mgS((t-14.4)/.9));SL.tr.visible=ship.visible;U3.road.material.depthWrite=false;U3.uClr.value=K.dive*(1-sm5(t,SLT.out+.6,SLT.top-.6)); // the road turns to clear glass while the ring lies under it
 if(KR.fp){const[C,X,Y]=slRing();u.uRC.value.copy(C);u.uRX.value.copy(X);u.uRY.value.copy(Y);u.uRB.value=K.dive*(1-sm5(t,SLT.out,SLT.top-1));u.uRW.value=lerp(6,13,K.dive**4);u.uRun.value=sm5(t,.3,1.8)*(1-sm5(t,SLT.top-1.2,SLT.top));SL.ring.visible=u.uRun.value>.003}}
// The drive's bar uses the strip of the time shield, without its words
function driveBar(k,n){const w=$('warn'),b=$('ts'),t=k>=1?'Time drive full':`Time drive ${floor(k*100)}%${n?COLW<600?', drained':', being drained':''}`;w.hidden=false;w.className='time slim';if($('tsl').textContent!=t){$('tsl').textContent=t;b.style.setProperty('--k',k.toFixed(3))}b.className=n?'mid':''}
