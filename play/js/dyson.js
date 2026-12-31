/* ---------- DYSON SWARM ----------
   A star caged by mirrors. Shells of hexagonal collectors stream past on all sides, and thousands more ride in rings round the star.
   The star itself is the big one from cosmos.js. DY.sun is where it stands. */
const DY={o:null,u:null};
const DYF=`varying vec2 vU;varying float vL,vF,vK,vR,vT;varying vec3 vW;uniform vec3 uSun;uniform float uW,uBeat;
float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
// vT: 0 hexagon, 1 triangle sail, 2 mirror ring with spokes, 3 ladder of strips, 4 flower of six petals
void main(){float h,R=length(vU),A=atan(vU.y,vU.x);if(vT<.5)h=hx(vU.yx);else if(vT<1.5)h=max(vU.y,max(-.5*vU.y+.866*vU.x,-.5*vU.y-.866*vU.x))*1.8+.0;else if(vT<2.5){float sp=abs(fract(A*.9549)-.5)*R;h=R<.52&&R>.16&&sp<.44*R?2.:max(R*.9,R<.16?0.:(1.-R)*.6);}else if(vT<3.5){h=max(abs(vU.x)*2.6,abs(vU.y)*.9);if(fract(vU.y*3.5)<.22)h=2.;}else{float p=abs(cos(A*3.));h=R/(.35+.65*p)*.88;if(p<.16&&R>.2)h=2.;}
 if(h>.87)discard;float w=fwidth(h)*1.3,fr=smoothstep(.80-w,.80,h);
 vec2 g=vU*4.6,s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5,c0=dot(a,a)<dot(b,b)?a:b;float cl=hx(c0.yx),fw=fwidth(g.x),ln=smoothstep(.43-fw,.47,cl)*(1.-smoothstep(.2,.7,fw));
 vec3 v=normalize(cameraPosition-vW),l=normalize(uSun-vW);
 // the sun side is gold glass, the back is dark ribs with light leaking round the edge
 vec3 gold=mix(vec3(.50,.30,.10),vec3(1.,.80,.46),vL)*(.25+.75*vL),back=vec3(.022,.026,.04)+vec3(.09,.11,.16)*(ln*.7+fr);
 vec3 c=vF>0.?gold*(1.-.55*ln)+vec3(1.,.9,.7)*pow(vL,8.)*.35:back+vec3(1.,.62,.26)*(fr*(.35+.3*uBeat)+.10*pow(max(dot(-v,l),0.),6.));
 c+=vec3(.35,.75,1.)*vK*(ln*.7+fr*.5);float D=length(cameraPosition-vW);c=mix(c,vec3(.20,.10,.04),smoothstep(50.,170.,D)*.45);gl_FragColor=vec4(c*uW*vR,1.);}`;
function makeDyson(){
 DY.u={uSun:{value:V3(0,14,-140)},uW:{value:0},uR:{value:30},uD:{value:0}};const hex=new THREE.CircleGeometry(1,6),VH=`attribute vec4 aI;uniform vec3 uSun;uniform float uW,uR,uD,uT,uRoad;uniform float uBands[32];varying vec2 vU;varying float vL,vF,vK,vR,vT;varying vec3 vW;${BEND}
 void put(vec3 c,vec3 n,float s,float tw){vec3 x=normalize(cross(vec3(0.,1.,.01),n)),y=cross(n,x);float C=cos(tw),S=sin(tw);vec3 X=x*C+y*S,Y=y*C-x*S;vU=position.xy;vW=c+(X*position.x+Y*position.y)*s;vec3 l=normalize(uSun-c),v=normalize(cameraPosition-c);
  vF=dot(n,v);vL=clamp(dot(n,l),0.,1.)*(.55+.45*pow(max(dot(reflect(-l,n),v),0.),3.));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
 const U={...common(),...DY.u,uRoad:U3.uRoad},M2=vs=>mat({side:THREE.DoubleSide,uniforms:U,vertexShader:VH+vs,fragmentShader:DYF});
 // Shells the road breaks through: 9 domes, each a loose honeycomb with a hole where the road goes.
 const near=add3(instanced(hex,9*64,i=>[random()*TAU,10.5+52*random()**.75,floor(i/64)/9,rnd(1.1,3.3)],4),M2(`void main(){float L=171.,z=mod(aI.z*L+uRoad*.9,L)-L+12.;float r=aI.y,a=aI.x+uT*.05*(fract(aI.z*4.5)>.4?1.:-1.);
  z-=(r-10.)*.35;vec3 c=vec3(cos(a)*r,sin(a)*r+3.5,z)+vec3(bendF(-z).xy,0.);float b=uBands[int(mod(aI.x*9.,32.))];vec3 n=normalize(normalize(uSun-c)+vec3(sin(uT*.7+aI.x*7.),cos(uT*.6+r),0.)*(.25+b*.6));
  vT=floor(fract(aI.z*9.*.37+.1)*2.99)*step(.45,fract(aI.x*3.7))+step(.8,fract(aI.x*5.3))*2.;vK=b*b;vR=smoothstep(-168.,-120.,z);put(c,n,aI.w*uW*min(1.,r/16.+.2)*(1.+b*.12),aI.x*3.);}`));
 // Rings round the star. aI: ring, place in it, offset, seed.
 const far=add3(instanced(hex,1700,i=>[i%10,random(),rnd(-1,1),random()],4),M2(`void main(){float k=aI.x,r=uR*(1.35+k*.17),w=(mod(k,2.)*2.-1.)*.9/(1.+k*.3),t=aI.y*6.2832+uT*w*.22;vec3 p=vec3(cos(t)*r,aI.z*uR*.07,sin(t)*r);
  float i=k*1.13+.3,j=k*2.1;p.yz=mat2(cos(i),sin(i),-sin(i),cos(i))*p.yz;p.xz=mat2(cos(j),sin(j),-sin(j),cos(j))*p.xz;vec3 c=uSun+p;float b=uBands[int(k*3.)];
  vT=mod(k,5.);vK=b*b*.8;vR=.9;put(c,normalize(-p+cross(p,vec3(.3,1.,.2))*.35*sin(uT*.4+aI.w*6.)),(.45+aI.w*.8)*uW*uR/30.,aI.w*6.);if(c.z>8.)gl_Position=vec4(2.,2.,2.,1.);}`));
 DY.o=[near,far,...stations(U)];for(const o of DY.o){o.visible=false;o.renderOrder=-2.6}}
function drawDyson(w){for(const o of DY.o)o.visible=w>.01;w*=mgS(arK()*1.2);DY.u.uW.value=w*w*(3-2*w);const S=CO.u.uS.value[0];DY.u.uSun.value.set(S.x,S.y,S.z);DY.u.uR.value=S.w}

// Builds one geometry out of many parts. The callback gets add(shape, place, turn, scale, kind).
const dyKit=(()=>{const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
 return f=>{const P=[],N=[],A=[];const add=(g,p,r=[0,0,0],s=[1,1,1],k=0)=>{g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(M.compose(V3(...p),Q.setFromEuler(E.set(...r)),V3(...s)));g.computeVertexNormals();const a=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<a.length;i++){P.push(a[i]);N.push(n[i])}for(let i=0;i<a.length/3;i++)A.push(k)};f(add);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(A,1));return g};})();

/* Whole stations between the panels, six kinds: a dish on a mast, a spinning wheel city, a long truss with wings, a lens in a claw,
   a spire that beams its harvest home, and one that was torn open. aG: 0 hull, 1 mirror, 2 lamps, 3 the harvest beam. */
function stations(U){
 const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,8),cone=new THREE.ConeGeometry(1,1,8),tor=(r,t,n=28)=>new THREE.TorusGeometry(r,t,5,n),oct=new THREE.OctahedronGeometry(1,0),dish=new THREE.SphereGeometry(1,20,7,0,TAU,0,.95),hexa=new THREE.CylinderGeometry(1,1,.06,6);
 const K=[
 a=>{a(dish,[0,-1.2,0],[0,0,0],[2.2,2.2,2.2],1);a(tor(1.8,.06),[0,.1,0],[PI/2,0,0]);a(cyl,[0,-1.6,0],[0,0,0],[.12,3.2,.12]);a(box,[0,-2.7,0],[0,.4,0],[.7,.5,.7]);a(oct,[0,.55,0],[0,0,0],[.2,.34,.2],2);for(let i=0;i<3;i++){const t=i/3*TAU;a(cyl,[cos(t)*.9,.35,sin(t)*.9],[sin(t)*1.1,0,-cos(t)*-1.1],[.035,1.9,.035]);a(box,[cos(t)*.9,-2.7,sin(t)*.9],[0,-t,.2],[1.3,.04,.45],1)}},
 a=>{a(tor(2.2,.26,36),[0,0,0]);a(tor(1.5,.07,30),[0,0,0]);a(cyl,[0,0,0],[PI/2,0,0],[.32,2.4,.32]);for(let i=0;i<8;i++){const t=i/8*TAU;a(cyl,[cos(t)*1.1,sin(t)*1.1,0],[0,0,t+PI/2],[.05,2.2,.05]);a(box,[cos(t)*2.2,sin(t)*2.2,0],[0,0,t],[.36,.75,.78]);a(box,[cos(t+.39)*2.49,sin(t+.39)*2.49,0],[0,0,t+.39],[.05,.6,.22],2)}a(hexa,[0,0,1.5],[PI/2,0,0],[1.1,1,1.1],1);a(cone,[0,0,-1.6],[-PI/2,0,0],[.3,.9,.3])},
 a=>{for(let i=0;i<9;i++){a(tor(.34,.035,6),[0,-3.2+i*.8,0],[PI/2,0,0]);if(i<8)for(let j=0;j<3;j++){const t=j/3*TAU;a(cyl,[cos(t)*.3,-2.8+i*.8,sin(t)*.3],[.35*(i%2?1:-1),0,0],[.03,.84,.03])}}for(let i=0;i<4;i++)for(const s of[-1,1]){a(box,[s*1.6,-2.4+i*1.6,0],[.25*(i-1.5),0,0],[2.3,1.15,.04],1);a(box,[s*.4,-2.4+i*1.6,0],[0,0,0],[.5,.08,.08])}a(oct,[0,3.6,0],[0,0,0],[.16,.4,.16],2);a(oct,[0,-3.6,0],[0,0,0],[.16,.4,.16],2)},
 a=>{const l=new THREE.SphereGeometry(1,18,10);a(l,[0,0,0],[0,0,0],[1.5,1.5,.28],1);a(tor(1.55,.1,30),[0,0,0]);for(let i=0;i<5;i++){const t=i/5*TAU;a(cyl,[cos(t)*1.75,sin(t)*1.75,-.6],[.0,0,t],[.09,.1,1.4]);a(cone,[cos(t)*1.7,sin(t)*1.7,.75],[PI/2,0,0],[.12,1.4,.12]);a(cyl,[cos(t)*.9,sin(t)*.9,-1.7],[cos(t+PI/2)*-0,0,t+PI/2],[.06,1.8,.06])}a(box,[0,0,-1.8],[0,0,.6],[.7,.7,.9]);a(oct,[0,0,-2.6],[0,0,0],[.2,.2,.5],2)},
 a=>{a(cone,[0,1.4,0],[0,0,0],[.42,4.4,.42]);a(cone,[0,-1.4,0],[PI,0,0],[.42,1.4,.42]);for(let i=0;i<4;i++){a(tor(.9-.14*i,.05,20),[0,-.4+i*.75,0],[PI/2+.12*(i%2?1:-1),0,0]);for(let j=0;j<6;j++){const t=j/6*TAU+i*.5,r=1.35-.2*i;a(hexa,[cos(t)*r,-.4+i*.75,sin(t)*r],[0,-t,.9],[.42,1,.42],1)}}a(cyl,[0,16,0],[0,0,0],[.055,25,.055],3);a(oct,[0,3.6,0],[0,0,0],[.22,.5,.22],2)},
 a=>{const h=new THREE.TorusGeometry(2.1,.24,5,20,PI*1.25);a(h,[0,0,0],[.2,.1,.3]);a(new THREE.TorusGeometry(2.1,.2,5,7,PI*.35),[.9,-.9,.6],[.7,.5,4.4]);a(cyl,[0,0,0],[PI/2,0,0],[.3,1.7,.3]);for(let i=0;i<22;i++){const t=i*2.4,r=1+(i%6)*.32;a(i%3?box:hexa,[cos(t)*r+.8,sin(t)*r-.6,sin(i*3.1)*1.2],[i,i*2,i*3],i%3?[.3,.09,.18]:[.3,1,.3],i%3?0:1)}for(let i=0;i<4;i++)a(oct,[.5+.3*i,-1.4+.2*i,.3*i],[i,i,0],[.13,.13,.13],2)}];
 const m=mat({uniforms:{...U},vertexShader:`attribute vec4 aI;attribute float aG;uniform vec3 uSun;uniform float uW,uT,uRoad,uBeat;varying vec3 vW,vN,vO;varying float vG,vS,vR;${BEND}
 mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 void main(){float L=190.,z=mod(aI.z*L+uRoad*.9,L)-L+16.,r=aI.y,a=aI.x+uT*.02;vec3 p=position,n=normal;float s=(1.1+1.5*fract(aI.w*7.))*uW*min(1.2,r/17.);
  float t=uT*(.12+.2*aI.w)*(aI.w>.5?1.:-1.);p.xy*=r2(aI.w*.0+t);n.xy*=r2(t);p.yz*=r2(aI.w*20.);n.yz*=r2(aI.w*20.);p.xz*=r2(aI.w*33.+t*.3);n.xz*=r2(aI.w*33.+t*.3);
  vW=p*s+vec3(cos(a)*r,sin(a)*r+3.5,z)+vec3(bendF(max(0.,-z)).xy,0.);vN=n;vO=position;vG=aG;vS=aI.w;vR=smoothstep(-172.,-130.,z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);if(uW<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:GLWIN+`varying vec3 vW,vN,vO;varying float vG,vS,vR;uniform vec3 uSun;uniform float uT,uBeat,uW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(uSun-vW);if(dot(n,v)<0.)n=-n;float d=max(dot(n,l),0.),rim=pow(1.-max(dot(n,v),0.),3.);
  vec3 q=floor(vO*6.);float pan=.75+.25*fract(sin(dot(q,vec3(12.9,78.2,37.7)))*4375.5),win=step(.93,fract(sin(dot(floor(vO*9.),vec3(7.1,3.3,5.7)))*937.5));
  vec3 c=vec3(.20,.21,.26)*(.45+.6*max(n.y,0.))*pan+vec3(1.,.66,.30)*d*.62*pan+vec3(1.,.55,.2)*rim*.6+vec3(.55,.85,1.)*win*(.3+.8*uBeat);vec3 on=abs(normalize(cross(dFdx(vO),dFdy(vO))));if(vG<.5)c+=windows((on.y>.6?vO.xz:on.x>on.z?vO.zy:vO.xy)*2.2,vS*9.,vec3(.55,.85,1.),uBeat)*.9;
  if(vG>.5&&vG<1.5){vec3 h=reflect(-v,n);c=mix(vec3(.05,.07,.12),vec3(1.,.74,.36),pow(max(dot(h,l),0.),2.))*(.5+.9*d)+vec3(1.,.95,.8)*pow(max(dot(h,l),0.),24.);c*=.8+.2*step(.08,abs(fract(vO.x*3.)-.5))*step(.08,abs(fract(vO.y*3.+vO.z*3.)-.5));}
  if(vG>1.5&&vG<2.5)c=mix(vec3(1.,.15,.1),vec3(.2,.9,1.),step(.5,vS))*(.5+1.*uBeat);if(vG>2.5)c=vec3(.25,.75,1.)*(.6+.4*sin(vO.y*3.-uT*20.));
  float D=length(cameraPosition-vW);c=mix(c,vec3(.20,.10,.04),smoothstep(60.,180.,D)*.45);gl_FragColor=vec4(c*vR,1.);}`,side:THREE.DoubleSide});
 return K.map((f,k)=>{const n=5;return add3(instanced(dyKit(f),n,i=>{const g=(i*6+k+.3)/(n*6);return[(k*2.399+i*1.3)%TAU,rnd(17,36),g,random()]},4),m)})}
