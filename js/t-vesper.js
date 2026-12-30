/* ---------- THE RED VESPER: the mother in the spinning black hole ----------
   It lives round the ring singularity (js/kerr.js). The ship circles the ring while its time drive charges, and this one wants to stop it.
   Another kind of bat than That Which Waits: tall wings like a cloak, red skin with the light of the ring shining through it, a face that
   opens in four petals, horns, ember eyes, a long barbed tail, and a glowing womb behind its ribs. Its young cling to its arms, drop off
   and hunt. While one of them hangs before the ship it drinks from the time drive. */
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

const VSC=`const vec3 EMB=vec3(1.,.20,.05),WINE=vec3(.035,.004,.007);uniform vec3 uC;uniform float uL;varying vec3 vP,vN,vO;varying vec4 vK;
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
 if(k>6.5&&k<7.5){float m=max(dot(n,v),0.);c=EMB*(1.3+1.2*uBeat)*(.35+m)+vec3(1.,.8,.5)*pow(m,4.)*1.3;gl_FragColor=vec4(c*uL,1.);return;}
 if(k>1.5&&k<2.5){ // the womb: lit from inside, with the shapes of the next ones in it
  vec2 q=vO.xy-vec2(0.,-1.75);float m=max(dot(n,v),0.),ve=1.-smoothstep(0.,.09,abs(vdn(q*2.6+vO.z)-.5)),v2=1.-smoothstep(0.,.10,abs(vdn(q*6.+7.)-.5));float d=9.;
  for(int i=0;i<4;i++){float f=float(i),t=uT*(.25+.06*f)+f*1.7;vec2 a=q-vec2(.52*sin(t),.95-.62*f+.12*sin(t*1.7));float C=cos(t*.7+f),S=sin(t*.7+f);a=mat2(C,-S,S,C)*a;d=min(d,min(length(a*vec2(1.,1.15))-.21,length((a-vec2(.13,-.25))*vec2(1.2,.8))-.17));d=min(d,length(a-vec2(-.20,.18))-.07);}
  float em=smoothstep(-.03,.07,d);c=mix(vec3(.10,.006,.004),vec3(1.,.17,.04)*(.42+.75*m*m)+vec3(1.,.55,.18)*pow(m,5.)*.55,em)*(.62+.45*uBeat+.8*uQ.z);c*=1.-.65*ve;c*=1.-.35*v2;c+=back(n,v,3.)*.4;gl_FragColor=vec4(c*uL,1.);return;}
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
 c+=back(n,v,2.6)*(k<4.?.62:.8)+shotL(vP,n)*.012+vec3(1.,.35,.2)*uHurt*.5*pow(1.-max(dot(n,v),0.),1.5);gl_FragColor=vec4(c*uL,1.);}`;
// The skin of the wings: red where the light behind comes through, with a net of veins and a torn hem
const VSWF=`varying vec3 vP,vN;varying vec4 vK;varying float vS;uniform vec4 uW;uniform float uSd,uL;uniform vec3 uC;${GLSL_LIT}${VDN}
void main(){vec3 v=normalize(-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float rim=1.-max(dot(n,v),0.);
 if(vK.w>.5){float b=smoothstep(-.4,.8,dot(n,normalize(uC-vP)));gl_FragColor=vec4((vec3(.030,.005,.008)+vec3(1.,.9,.84)*pow(rim,2.4)*b*.8+vec3(1.,.12,.06)*pow(rim,2.)*.35+vec3(.25,.05,.05)*max(n.y,0.)*.4+vec3(1.,.4,.2)*uHurt*.3*rim)*uL,1.);return;}
 float s=vK.z,t=vK.y,x=vK.x+s+uSd*7.,r1=vdn(vec2(x*8.,t*1.5+uSd)),e=1.-uW.z*vS*(.08+.42*pow(r1,2.4))-t;if(e<0.)discard;
 // light through the skin: strongest on the line from the eye to the ring
 vec3 L=normalize(uC-vP);float tr=pow(max(dot(-v,L),0.),5.),sp=pow(max(dot(-v,L),0.),40.);
 float f1=abs(vdn(vec2(x*9.+t*2.5,t*5.))-.5),f2=abs(vdn(vec2(x*24.+t*5.,t*13.+3.))-.5),ve=smoothstep(.07,.0,f1)*vS,v2=smoothstep(.09,.0,f2)*vS,fold=vdn(vec2(x*30.,t*2.)),thin=smoothstep(.05,.8,vS)*(.55+.45*fold);
 float pu=pow(.5+.5*sin(t*9.-uT*5.+x*2.),6.);
 vec3 c=vec3(.16,.010,.012)*(.5+thin)+vec3(1.,.13,.045)*tr*thin*(.62+.30*uBeat)+vec3(1.,.72,.55)*sp*thin*.45;c*=1.-.75*ve-.35*v2;c+=vec3(1.,.22,.07)*ve*pu*.75*(.5+.6*uBeat);
 float w=fwidth(e)+.004;c+=vec3(1.,.42,.22)*smoothstep(w*3.,w*.6,e)*.55+vec3(1.,.2,.1)*rim*rim*.10+shotL(vP,n)*.012+vec3(1.,.3,.15)*uHurt*.14*thin;gl_FragColor=vec4(c*uL,1.-.30*thin);}`;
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
 if(k<3.)c+=back(n,v,2.2)*.75;c+=shotL(vP,n)*.03+vec3(1.,.45,.3)*uHurt*.6;gl_FragColor=vec4(c*uL,1.);}`;
function VSmake(){if(VS.g)return;VDmake();VS.g={mum:VSmotherGeo(),kid:VSyoungGeo(),barb:VSbarbGeo()};VS.u={uC:{value:V3(0,0,-60)}}}
// many: instances with aA (place and size) and aB (phase)
function VSyoungMat(many){const u={...common(),...VS.u,uL:{value:1},uF:{value:0},uH:{value:0},uD:{value:0},uS:{value:1},uX:{value:0}},R={INST:many?'attribute vec4 aA,aB;':'uniform float uS,uX;',INSS:many?'aA.w':'uS',INSP:many?'aB.x':'uX',INSO:many?'aA.xyz':'vec3(0.)',HANG:many?'if(aB.y>.5){p.xy=-p.xy;n.xy=-n.xy;}':''};
 return mat({side:THREE.DoubleSide,uniforms:u,vertexShader:VSYV.replace(/INST|INSS|INSP|INSO|HANG/g,k=>R[k]),fragmentShader:VSYF})}

function buildVesper(){VSmake();const obj=new THREE.Group(),body=new THREE.Group();obj.add(body);
 const uL={value:1},uM={value:new THREE.Matrix4()},uJ={value:new THREE.Vector4()},uQ={value:new THREE.Vector4()},mum=VDmesh(VS.g.mum,mat({side:THREE.DoubleSide,uniforms:{...common(),...VS.u,uL,uM,uJ,uQ},vertexShader:VSMV,fragmentShader:VSMF}),.6);
 const wings=[1,-1].map(e=>{const P=Array.from({length:32},()=>V3(0,0,0)),m=mat({transparent:true,side:THREE.DoubleSide,uniforms:{...common(),...VS.u,uL,uP:{value:P},uW:{value:new THREE.Vector4(.95,.12,.5,1)},uSd:{value:e*.31}},vertexShader:VDWV,fragmentShader:VSWF});m.depthWrite=true;const o=VDmesh(VDg.wing,m,.5);body.add(o);return{e,P,m}});
 const C=VDinst(VS.g.kid,6,['aA','aB']),cm=VSyoungMat(1),cl=VDmesh(C.g,cm,.7);cm.uniforms.uH.value=.9;cm.uniforms.uL=uL;body.add(cl,mum);
 // one wing, open: rays of four points as VDWV wants them
 const mk=(()=>{const S=[1.8,.9,-.8],E=[5.0,3.6,-1.6],W3=[6.3,9.4,-.6],L=(a,b,k,c)=>a.map((v,i)=>lerp(v,b[i],k)+c[i]*k*(1-k)*4),o=[],ray=(a,b,c)=>o.push(a,L(a,b,.33,c),L(a,b,.67,c),b);
  ray(W3,[12.8,15.2,.8],[-.2,1.0,0]);ray(W3,[19.2,7.4,1.6],[.6,2.0,0]);ray(W3,[17.4,-3.6,1.0],[1.9,1.4,.5]);ray(W3,[11.4,-11.2,.4],[1.6,.4,.6]);ray(E,[5.8,-11.4,-.4],[1.0,0,0]);ray(S,[1.3,-6.6,-1.0],[.8,0,0]);
  o.push(W3,[6.0,10.5,.3],[5.2,11.0,1.3],[4.5,10.0,2.0]);o.push(S,[3.4,1.5,-1.6],E,W3);return o})();
 const h={x:0,y:0,rx:0,ry:0,rz:0,tz:0,ty:0,o:0},Q=new THREE.Quaternion(),Eu=new THREE.Euler(),p1=V3(0,0,0),s1=V3(1,1,1);let lt=T,was=-1,fold=1,rec=0,birth=0;
 return{obj,update(t,b,hue,hurt,B){B??={st:[],t:9,stage:1};const dt=clamp(T-lt,0,.1),ez=k=>1-Math.exp(-dt*k),ph=G.ph||T*2,n=floor(ph),f=ph-n,dy=clamp(B.dying||0),ST=B.st||[],port=W<H,st=B.stage||1;lt=T;
  if(B.t<.2)fold=1;const born=mgS((B.t??9)/1.6),open=mgS(((B.t??9)-1.2)/1.6);
  obj.scale.multiplyScalar(port?1.08:1.04);VS.u.uC.value.set(KR.pos?.x??0,KR.pos?.y??18,KR.pos?.z??-90).applyMatrix4(cam.matrixWorldInverse);
  const cry=ST.find(s=>s.cry&&s.p>=0),tail=ST.find(s=>s.tail&&s.p>=0&&s.p<1.2),wall=ST.some(s=>s.wid&&s.p>=0&&s.p<2);
  rec=lerp(rec,B.shift>0?1:B.flash>.3?.12:0,ez(5));fold=lerp(fold,1-open+rec*.35+(wall?-.12:0),ez(4));birth=max(0,birth-dt*.9);if(B.born){birth=1;B.born=0}
  // dying, or left behind: the ring draws it in, feet first
  const go=dy*dy*(3-2*dy),K=(1-go*.93)*max(.02,born);body.scale.setScalar(K*(1+.02*M.bass));body.position.set(sin(ph*PI/12)*1.1+go*((KR.pos?.x??0)-obj.position.x)*.35,sin(ph*PI/4)*.5+go*4+(1-born)*7,-go*24+(cry?.p>=1?1.6:0));body.rotation.set(-go*1.1,sin(ph*PI/16)*.16+go*2.6,sin(ph*PI/12+1)*.07+go*3.4+sin((B.shift||0)*37)*.05);uL.value=1-go*.35;
  const a=ph*PI/2,beatW=[sin(a),sin(a-.8),sin(a-1.6)];
  for(const w of wings){w.m.uniforms.uHurt.value=hurt*.6;w.m.uniforms.uW.value.z=.35+.22*st;for(let i=0;i<32;i++){const r=i>>2,c=i&3,q=mk[i];let[x,y,z]=q;const root=r==5||r==7&&c==0,o=clamp((x-1.8)/17),wv=lerp(beatW[0],beatW[o<.5?1:2],o);
    if(!root){y+=wv*o*3.8+.18*sin(ph*2.1+i);z+=cos(a-1)*o*2.6;x*=1-.10*abs(wv)*o;const k=clamp(fold);x=lerp(x,1.1+x*.26,k);y=lerp(y,y*.70-1.2,k);z=lerp(z,2.2+o*1.6,k)}
    if(port)x=x<2?x:2+(x-2)*.66;w.P[i].set(x*w.e,y,z)}}
  // the young that still hang on its arms
  const out=G.ents.filter(e=>e.f?.young&&!e.dead).length;for(let i=0;i<6;i++){const w=wings[i%2],q=[w.P[29],w.P[30],w.P[17]][i>>1],on=i<6-out*1.5?1:0,z=C.d.aA.array;VDset(C,i,'aB',i*.37,1,0,0);VDset(C,i,'aA',q.x,q.y-.9+.12*sin(ph*3+i),q.z+.7,lerp(z[i*4+3]||0,on*(1.55-.1*i),ez(4)))}VDup(C);cm.uniforms.uHurt.value=hurt*.5;
  if(n!=was){was=n;if(n%2==0){h.tz=rnd(-.35,.35);h.ty=rnd(-.35,.35)}}
  const op=cry?cry.p<1?lerp(.15,.55,cry.p):1.25:rec>.4?.9:.10+.32*(n%2?0:sin(f*PI));h.o=lerp(h.o,lerp(-.21,1.02,clamp(op,0,1.25)),ez(cry?14:9));h.rz=lerp(h.rz,h.tz*(cry?.2:1),ez(8));h.ry=lerp(h.ry,(cry?0:h.ty)+clamp(G.u-B.u||0,-1,1)*.35,ez(6));h.rx=lerp(h.rx,.12+rec*-.4+(cry?.10:0),ez(8));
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

/* THE TIME DRIVE. It charges by itself while the ship circles the ring, slower for each of the young that drinks from it. Full, it throws the ship out. */
const DRIVE={beats:88,sip:.27,sling:6.2};
titan({type:'vesper',name:'The Red Vesper',line:'Her young drink from your time drive',drive:1,wave:13,build:buildVesper,h:8.2,vz:1,steady:.45,hw:.5,hp:1.75,stages:3,breed:9,grow:.3,
 move:(B,ph)=>sin(ph*PI/20)*.3,brood(B){sendYoung(B,1+(B.stage>1?1:0))},
 beat(B,b){if(b==2)sendYoung(B,2);if(b==1)say('Charge the time drive','Stay alive. Kill what drinks from it')},
 step(B,dt,ph){B.drive??=0;if(G.sling){B.drive=1;return}const d=G.ents.filter(e=>e.f===YOUNG&&e.st==1&&!e.dead).length;B.sips=d;
  if(B.dying)B.drive=min(1,B.drive+dt*.45);else if(B.t>2)B.drive=min(1,B.drive+dt*M.bpm/60/DRIVE.beats*max(.15,1-DRIVE.sip*d));
  if(B.drive>.5&&!B.half){B.half=1;say('Halfway round','Time drive at 50%')}
  if(B.drive>=1){if(!B.dying){B.dying=.001;B.st=[];B.fled=1}startSling(!B.fled)}},
 atk:[
 {n:'HER TAIL',run(B,k){const n=2+Math.round(k*2),c=flip();for(let i=0;i<n;i++)strike(B,{tail:1,kind:'claw',head:VSbarb,u:i?clamp(c*(i%2?-1:1)*rnd(.2,.8),-.9,.9):lane(),w:.15,delay:i*(1.5-k*.35),warn:3,fly:1.3,hold:.45,hue:.02});return 5+n*1.3}},
 {n:'RED ECHO',run(B,k){const g=clamp(G.u+flip()*rnd(.3,.6),-.7,.7),w=.30-k*.06;strikeWall(B,g,w,{cry:1,kind:'wave',hue:.99,warn:4,fly:1.4,hold:.3,tall:1.3});if(B.stage>1||k>.5){strikeWall(B,clamp(g+(g>0?-1:1)*rnd(.45,.75),-.7,.7),w,{cry:1,kind:'wave',hue:.03,warn:4,fly:1.4,hold:.3,tall:1.3,delay:4.4});return 11}return 7}},
 {n:'THE CHILDREN DIVE',run(B,k){const n=3+Math.round(k*3);for(let i=0;i<n;i++)strike(B,{kind:'claw',head:VSdive,u:i%2?lead(.25):lane(),w:.12,delay:i*(1.3-k*.25),warn:2.6,fly:1.1,hold:.4,hue:.03});return 4+n*1.2}},
 {n:'SHE OPENS',from:2,run(B,k){const u=G.u>0?.7:-.7;strike(B,{cry:1,u,u1:u*(.15-k*.45),w:.17,warn:4,fly:.6,hold:2.2,hue:.985,tall:2.1});if(k>.4)strike(B,{tail:1,kind:'claw',head:VSbarb,u:-u,w:.14,delay:1.5,warn:3.4,fly:1.2,hold:.4,hue:.02});return 9}},
 {n:'ALL OF THEM',from:3,run(B,k){sendYoung(B,2);for(let i=0;i<3;i++)strike(B,{kind:'claw',head:i%2?VSbarb:VSdive,tail:i%2,u:[-.6,.6,0][i]+rnd(-.1,.1),w:.14,delay:i*1.7,warn:3,fly:1.2,hold:.4,hue:.02});return 9}},
 ]});

function startSling(won){if(G.sling)return;G.sling={t:0,won};G.shake=1;G.boost=DRIVE.sling*.8;say('Time drive full','Slingshot');for(const e of G.ents)if(!isPick(e)){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,0)}G.q=[];
 const[x,y]=arch(G.u,22*unit);fxRing(x,y,160*unit,190,.8,9);fxRing(x,y,260*unit,20,1.2,6);flare(G.u,.02,200,6,.8);try{navigator.vibrate?.([30,40,60])}catch{}}
function stepSling(dt){const S=G.sling,a=S.t;S.t+=dt;G.inv=max(G.inv,.15);const hit=t=>a<t&&S.t>=t;
 if(hit(2.6)){G.shake=1;G.stop=.05;G.vhit=1;const[x,y]=arch(G.u,40*unit);fxRing(x,y,320*unit,0,.7,12)}
 if(hit(3.6)){say('You are out',S.won?'She is dead. The hole keeps her':'She is still in there');G.score+=1500+(S.won?1000:0);flare(G.u,.05,210,6,.8)}
 if(S.t>=DRIVE.sling&&!G.boss){G.sling=null;G.inv=0;nextWave()}}
// The drive's bar uses the strip of the time shield, without its words
function driveBar(k,n){const w=$('warn'),b=$('ts'),t=k>=1?'Time drive full':`Time drive ${floor(k*100)}%${n?W<600?', drained':', being drained':''}`;w.hidden=false;w.className='time slim';if($('tsl').textContent!=t){$('tsl').textContent=t;b.style.setProperty('--k',k.toFixed(3))}b.className=n?'mid':''}
