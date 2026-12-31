/* ---------- THE STELLAR DECONSTRUCTOR ----------
   A star bent into a ring. Machines loop through its hole and back round the outside, and every pass takes more of it away:
   over the flight the ring grows wider and thinner, and burns bluer as they get closer to its heart. At the end the road leads through it.
   UM.r: ring radius, tube radius, how far eaten, height of the machines' loops. */
const UM={o:[],t:0,out:0};
const UMV=`uniform vec3 uC,uA;uniform vec4 uRg;uniform float uW,uFl,uCt,uT,uBeat,uBass;uniform float uBands[32];uniform sampler2D uN;
 void frame(out vec3 X,out vec3 Z){X=normalize(cross(vec3(0.,1.,.01),uA));Z=cross(uA,X);}
 float tube(float a,float b){return uRg.y*(1.+(.05+.13*uRg.z)*sin(a*5.+uCt*.25)*sin(a*3.-uCt*.17)+.05*sin(a*11.+b*2.+uCt*.5)+.05*uBass);}
 // a: round the ring, b: round the tube, h: distance from the middle of the tube
 vec3 on(float a,float b,float h){vec3 X,Z;frame(X,Z);return uC+(X*cos(a)+Z*sin(a))*(uRg.x+h*cos(b))+uA*h*sin(b);}
 vec3 outw(float a,float b){vec3 X,Z;frame(X,Z);return (X*cos(a)+Z*sin(a))*cos(b)+uA*sin(b);}
 // every machine loops at its own pace: down through the hole, back up on the outside
 float loopA(float s){return s*6.2832+uCt*.035;}
 float loopB(float s,float k){return 3.1416-(uCt*(.42+.16*fract(s*7.3))+k*6.2832);}`,
UMC=`vec3 hot(float h){vec3 lo=mix(vec3(.42,.07,.01),vec3(.10,.16,.50),uRg.z),mi=mix(vec3(.98,.46,.10),vec3(.42,.62,1.),uRg.z),hi=mix(vec3(1.,.90,.66),vec3(.92,.96,1.),uRg.z);return mix(mix(lo,mi,smoothstep(.1,.58,h)),hi,smoothstep(.5,1.05,h));}`;
function makeUnmaker(){
 const u=UM.u={uC:{value:V3(0,8,-160)},uA:{value:V3(0,.6,.8)},uRg:{value:new THREE.Vector4(23,13,0,6)},uW:{value:0},uFl:{value:0},uCt:{value:0},uN:CO.u.uN},U={...common(),...u};
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;UM.o.push(o);return o},gl={transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide},OUT='gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));';
 // the ring: plane coordinates become the two angles
 const ring=(n,m)=>{const g=new THREE.PlaneGeometry(TAU,TAU,n,m);g.translate(PI,PI,0);return g};
 add(ring(220,48),mat({side:THREE.DoubleSide,uniforms:U,vertexShader:UMV+`varying vec3 n,w;varying vec2 q;void main(){q=position.xy;w=on(q.x,q.y,tube(q.x,q.y)*uW);n=outw(q.x,q.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:UMV+UMC+`varying vec3 n,w;varying vec2 q;void main(){float t=uCt;vec2 p=vec2(q.x*2.546,q.y*.4775);
  float tw=.1592*t*.12; // the plasma is dragged round the tube, the way the machines go
  vec4 s=texture2D(uN,p*.5+vec2(t*.004,tw*.5)),a=texture2D(uN,p+vec2(s.g*.10,tw)),b=texture2D(uN,p*2.+vec2(-s.g*.12,tw*3.)+a.g*.06);
  float cell=sqrt(a.r*b.r+.02),mu=max(dot(normalize(n),normalize(cameraPosition-w)),0.),scar=smoothstep(.62,.95,a.b)*(.3+.7*uRg.z);
  float h=.16+cell*.66+(s.g-.5)*.5+.1*uBeat*b.b;h=mix(h,.64+(h-.4)*.7,.55)*(.62+.42*mu)+scar*.35;
  vec3 c=hot(clamp(h,0.,1.))*(.40+.55*h);c+=hot(.62)*pow(1.-mu,4.)*.8;gl_FragColor=vec4(min(c,vec3(.97))*uW,1.);}`}),-2.6);
 // its glow: three soft skins
 for(const[k,s]of[[1.35,.5],[1.9,.30],[3.1,.16]])add(ring(120,20),mat({...gl,side:THREE.FrontSide,depthTest:true,uniforms:{...U,uK:{value:k},uG:{value:s}},vertexShader:UMV+`uniform float uK;varying vec3 n,w;varying vec2 q;void main(){q=position.xy;w=on(q.x,q.y,uRg.y*uK+.8*uK);n=outw(q.x,q.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:UMV+UMC+`uniform float uG;varying vec3 n,w;varying vec2 q;void main(){float mu=abs(dot(normalize(n),normalize(cameraPosition-w)));vec4 a=texture2D(uN,vec2(q.x*1.273,q.y*.3183-uCt*.02));vec3 c=hot(.45+.2*a.g)*pow(mu,3.)*uG*(.7+.5*a.g)*(.8+.35*uBeat)*uW;${OUT}}`}),-2.45);
 // the machines: nine great harvesters in three builds
 const N=9,I=i=>[i/N,(i*.382)%1,i],m=mat({side:THREE.DoubleSide,uniforms:U,vertexShader:`attribute vec3 aI;attribute float aG;varying vec3 vN,vW,vO,vL;varying float vG,vS;`+UMV+`
 void main(){float a=loopA(aI.x),b=loopB(aI.x,aI.y),h=uRg.y+uRg.w;vec3 o=outw(a,b),y=o,z=-normalize(on(a,b+.01,h)-on(a,b-.01,h)),x=cross(y,z);float s=1.9*uW;vec3 p=position;
  if(aG>3.5)p.xz*=1.+.35*uBeat; // jaws snap on the beat
  vW=on(a,b,h)+(x*p.x+y*p.y+z*p.z)*s;vN=x*normal.x+y*normal.y+z*normal.z;vL=-o;vO=position;vG=aG;vS=aI.x;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 fragmentShader:UMV+UMC+GLWIN+`varying vec3 vN,vW,vO,vL;varying float vG,vS;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;float d=max(dot(n,vL),0.),rim=pow(1.-max(dot(n,v),0.),3.);vec3 S=hot(.6);
  vec3 q=floor(vO*3.);float pan=.7+.3*fract(sin(dot(q,vec3(12.9,78.2,37.7)))*4375.5),win=step(.94,fract(sin(dot(floor(vO*5.),vec3(7.1,3.3,5.7)))*937.5));
  vec3 c=vec3(.07,.075,.10)*(.5+.6*max(n.y,0.))*pan+S*d*.75*pan+S*rim*.45+vec3(.5,.85,1.)*win*(.3+.7*uBeat);vec3 on=abs(normalize(cross(dFdx(vO),dFdy(vO))));if(vG<.5)c+=windows((on.y>.6?vO.xz:on.x>on.z?vO.zy:vO.xy)*1.6,vS*9.,vec3(.5,.85,1.),uBeat)*.9;
  if(vG>.5&&vG<1.5){float lv=smoothstep(.1,.0,abs(vO.z*.12)-.25-.35*uRg.z);c=c*.4+hot(.9)*(.35+.65*lv)*(.55+.45*uBeat);} // tanks full of star
  if(vG>1.5&&vG<2.5)c=mix(vec3(1.,.16,.10),vec3(.25,.9,1.),step(.5,fract(vS*3.5)))*(.45+uBeat);
  if(vG>2.5&&vG<3.5)c=vec3(.45,.75,1.)*(.8+.2*sin(uT*40.));gl_FragColor=vec4(c*uW,1.);}`});
 HARV().forEach((f,k)=>{const L=[...Array(N).keys()].filter(i=>i%3==k);add(instanced(dyKit(f),L.length,j=>I(L[j]),3),m,-2.5)});
 // what they tear loose: gas drawn up from the ring into every mouth
 const sg=new THREE.PlaneGeometry(1,2,28,1);sg.translate(.5,0,0);
 add(instanced(sg,N*4,i=>{const[a,b]=I(i%N);return[a,b,floor(i/N),random()]},4),mat({...gl,uniforms:U,vertexShader:`attribute vec4 aI;varying vec3 q;`+UMV+`
 vec3 at(float t){float a=loopA(aI.x),b=loopB(aI.x,aI.y),k=aI.z-1.5,f=1.-t;return on(a+k*.17*f*f*(1.+.3*sin(uCt+aI.w*9.)),b+(.55+.25*aI.w)*f*f+.05*sin(t*9.-uCt*3.+aI.w*7.)*f,uRg.y*.96+(uRg.w-2.4)*pow(t,1.6));}
 void main(){float t=position.x;vec3 p=at(t),B=normalize(cross(at(t+.02)-p,cameraPosition-p));p+=B*position.y*mix(3.2,.5,sqrt(t))*(.7+.3*uBass)*uW;q=vec3(t,position.y,aI.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:UMV+UMC+`varying vec3 q;void main(){vec4 a=texture2D(uN,vec2(q.x*.8-uCt*.5,q.y*.16+q.z)),b=texture2D(uN,vec2(q.x*2.-uCt*1.1,q.y*.3+q.z*3.));float g=exp(-q.y*q.y*2.6)*smoothstep(1.,.6,abs(q.y))*(.25+a.b*.9+b.b*.7)*(.65+.35*uBeat)*smoothstep(0.,.08,q.x);vec3 c=hot(.55+.4*q.x)*g*uW*.9;${OUT}}`}),-2.4);
 // and the swarm: hundreds of small ones as sparks with tails, all on loops through the hole
 const dg=new THREE.PlaneGeometry(1,2,10,1);dg.translate(.5,0,0);
 add(instanced(dg,520,i=>[floor(random()*26)/26+rnd(-.008,.008),random(),random()**1.6,random()],4),mat({...gl,uniforms:U,vertexShader:`attribute vec4 aI;varying vec4 q;`+UMV+`
 vec3 at(float t){return on(loopA(aI.x),-(uCt*(.7+.5*aI.w)+aI.y*6.2832)+t*(.22+.2*aI.w),uRg.y*1.12+.5+uRg.w*(.2+1.1*aI.z));}
 void main(){float t=position.x;vec3 p=at(t),e=cameraPosition-p,B=normalize(cross(at(t+.02)-p,e));p+=B*position.y*max(.13,length(e)*.0024)*(1.-.7*t)*uW;q=vec4(t,position.y,aI.w,uBands[int(mod(aI.x*26.,26.))]);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:UMV+UMC+`varying vec4 q;void main(){float g=(1.-abs(q.y))*pow(1.-q.x,2.);vec3 c=mix(hot(.7),mix(vec3(.25,.8,1.),vec3(.75,.35,1.),step(.75,q.z)),step(.5,q.z))*g*(.35+.4*step(q.x,.12)+1.1*q.w*q.w)*uW;${OUT}}`}),-2.35)}
/* aG: 0 hull, 1 tanks, 2 lamps, 3 engines, 4 jaws. +z is the way they fly, -y the star. */
const HARV=()=>{const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,10),cone=new THREE.ConeGeometry(1,1,6),oct=new THREE.OctahedronGeometry(1,0),tor=(r,t,n=24)=>new THREE.TorusGeometry(r,t,5,n);
 const jaws=(a,n,r,l,y)=>{for(let i=0;i<n;i++){const t=i/n*TAU,C=cos(t),S=sin(t);a(cone,[C*r,y,S*r],[S*.35+PI,0,-C*.35],[.22,l,.22],4);a(cyl,[C*r*.8,y+l*.62,S*r*.8],[-S*.8,0,C*.8],[.12,l*.5,.12],4)}},
 eng=(a,x,y,z,r)=>{a(cyl,[x,y,z],[PI/2,0,0],[r,.9,r]);a(oct,[x,y,z-.6],[0,0,0],[r*.7,r*.7,1.2],3)};
 return[
 a=>{a(box,[0,.8,0],[0,0,0],[1.5,.9,5]);a(box,[0,1.5,-1.2],[0,0,0],[.7,.8,1.6]);for(const s of[-1,1]){a(cyl,[s*1.45,.7,0],[PI/2,0,0],[.6,3.6,.6],1);a(tor(.66,.07),[s*1.45,.7,1.1]);a(tor(.66,.07),[s*1.45,.7,-1.1]);a(box,[s*2.7,1,-.6],[0,.35*s,.12*s],[2,.08,1]);eng(a,s*.7,.8,-2.9,.42)}a(cyl,[0,-.1,.6],[0,0,0],[.8,1.2,.8]);jaws(a,7,1.1,2.1,-1.4);a(oct,[0,2.1,-1],[0,0,0],[.12,.4,.12],2);a(box,[0,.8,2.55],[0,0,0],[1,.1,.06],2)},
 a=>{a(tor(2.2,.34,30),[0,.4,0],[PI/2,0,0]);a(tor(2.2,.12,30),[0,1.1,0],[PI/2,0,0]);a(oct,[0,1.6,0],[0,.6,0],[.9,1.3,.9]);for(let i=0;i<6;i++){const t=i/6*TAU;a(cyl,[cos(t)*1.2,.9,sin(t)*1.2],[-sin(t)*1.3,0,cos(t)*1.3],[.09,2,.09]);a(new THREE.SphereGeometry(1,10,7),[cos(t)*2.2,.75,sin(t)*2.2],[0,0,0],[.5,.5,.5],1);a(box,[cos(t+.5)*2.6,.4,sin(t+.5)*2.6],[0,-t-.5,0],[.2,.1,.4],2)}jaws(a,9,2,2.5,-1);eng(a,0,1.6,-1.6,.5)},
 a=>{for(let i=0;i<6;i++){const s=1-.09*i;a(box,[0,.7+.12*sin(i),2.4-i*1.15],[.08*(i%2?1:-1),0,PI/4],[1.35*s,1.35*s,.8]);if(i<5)a(cyl,[0,.7,1.85-i*1.15],[PI/2,0,0],[.5*s,.5,.5*s],1);for(const q of[-1,1])a(cone,[q*1.3*s,-.4,2.4-i*1.15],[0,0,q*.5+PI],[.12,1.9,.12],4)}jaws(a,5,.9,1.8,-1.1);a(oct,[0,.9,3.3],[0,0,0],[.5,.35,.6]);a(box,[0,1.1,3.6],[0,0,0],[.6,.08,.2],2);eng(a,0,.7,-4.2,.45)}]};
function drawUnmaker(dt,v,I,w){for(const o of UM.o)o.visible=w>.01;if(w<=.01){UM.out=0;UM.x=null;return}
 const u=UM.u,S=x=>{x=clamp(x);return x*x*(3-2*x)},q=PLC.q,e=S(q*1.02),leave=PLC.now=='unmaker'&&!PLC.next&&!PLC.lv?0:1,ar=arK(),sc=lerp(.06,1,ar**1.3),tall=!FLAT;
 UM.out=leave&&PLC.now=='unmaker'||UM.out?UM.out+dt/2.8:0;const x=UM.out;u.uW.value=S(w*3*ar);
 UM.t+=dt*(.55+.75*I)*(1+x);u.uCt.value=UM.t%1000;
 // it swells while they thin it out; the volume falls all the way
 const R=lerp(25,43,e)*sc,r=lerp(12.5,3.4,Math.pow(e,.8))*sc;u.uRg.value.set(R,r,S(q*1.1-.1),lerp(7.6,10,e)*sc);
 const z=lerp(-175,tall?-88:-74,S(q*1.5))+(x*x*1.6+x*.4)*110,b=bend(clamp(-z,0,125)),y=b[1]+lerp(14,9,e)*(1-S(x*1.6)*.6);
 UM.x=lerp(UM.x??b[0],b[0],min(1,dt*2.5));UM.y=lerp(UM.y??y,y,min(1,dt*2.5));if(x>0){UM.x=lerp(UM.x,b[0],S(x*1.6));UM.y=lerp(UM.y,y,S(x*1.6))}
 {const k=(1-ar)**2;u.uC.value.set(UM.x+(PLC.sd||1)*48*k,UM.y+22*k,lerp(z,-195,k))}
 // the axis: leaning at first, so that the ring reads as a ring, and square to the road for the way through
 const t=lerp(.74,.40,e)*(1-S(x*2)),s=lerp(.5,.32,e)*sin(UM.t*.09+.8)*(1-S(x*2));u.uA.value.set(sin(s)*cos(t),sin(t),cos(s)*cos(t)).normalize();
 if(G.mode=='play'&&w>.7){const n=floor(G.ph);if(n!=UM.n){UM.n=n;if(n%2==0)flare(rnd(-.8,.8),.3,lerp(32,215,q),3*I,.35)}if(x&&UM.zz<-6&&z>=-6)G.shake=max(G.shake,.3)}UM.zz=z}
