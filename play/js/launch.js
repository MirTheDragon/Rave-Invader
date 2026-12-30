/* ---------- LAUNCH: how every run begins ----------
   The first ship stands on top of a three-stage rocket at dawn. Countdown, liftoff past the tower, the climb through the sky, the stages
   falling away over the curve of the Earth, and then the warp that throws it into the game. A tap or any key skips it. Previews never show it.
   The rocket stays at the origin; the ground sinks away below it. LN.t is the clock, LNT the cuts. */
const LN={t:0,on:false,fl:0,s:null},LNT={fire:3.0,off:3.9,chase:6.7,sep1:8.1,turn:9.7,sep2:10.9,sep3:12.4,warp:13.9,end:15.6},LNA=7,LNP=39.2;
const lnH=t=>.5*LNA*max(0,t-LNT.off)**2,lnAlt=t=>t<LNT.off?.02:.02+.05*min(lnH(t),200)*.1+92*mgS((t-LNT.off-.8)/8.2)**1.7;
function makeLaunch(){
 const s=LN.s=new THREE.Scene(),cy=new THREE.CylinderGeometry(1,1,1,36),cn=(a,b)=>new THREE.CylinderGeometry(a,b,1,36),U=common(),
  u=LN.u={uX:{value:V3(1,0,0)},uY:{value:V3(0,1,0)},uZ:{value:V3(0,0,1)},uAlt:{value:.02},uGo2:{value:0},uH:{value:0},uS:{value:-1},uWp:{value:0},uTh:{value:0},uVac:{value:0},uN:CO.u.uN};
 LN.cam=new THREE.PerspectiveCamera(55,1,.1,900);
 const add=(p,g,m,ro=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ro;p.add(o);return o},UU={...U,...u};
 // sky and Earth, solved for every pixel, so that the climb from the pad to orbit is one move
 add(s,new THREE.PlaneGeometry(2,2),mat({depthTest:false,depthWrite:false,uniforms:UU,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 q;uniform vec3 uX,uY,uZ;uniform float uAlt,uGo2,uT,uBeat,uWp;uniform sampler2D uN;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 d=normalize(uX*q.x+uY*q.y+uZ),S=normalize(vec3(.30,.045,-1.));float R=1000.,a=uAlt,b=d.y*(R+a),c=a*(2.*R+a),D=b*b-c,su=max(dot(d,S),0.);vec3 col=vec3(0.);
  float hm=b<0.?-D/(2.*R):a;
  if(b<0.&&D>0.){float t=c/(-b+sqrt(D));vec3 p=d*t,n=normalize(vec3(0.,R+a,0.)+p);vec2 g=p.xz+vec2(0.,-uGo2);float fw=t/max(.05,-dot(n,d));
   vec4 A=texture2D(uN,g*.00115),B=texture2D(uN,g*.0061+.3),C=texture2D(uN,g*.031),E=texture2D(uN,g*.17);float land=smoothstep(.47,.53,A.g*.66+B.g*.34+(C.g-.5)*.12),dt=smoothstep(260.,20.,fw);
   float day=smoothstep(-.05,.16,dot(n,S)),cl=smoothstep(.50,.78,texture2D(uN,g*.0032+vec2(uT*.0004,0.)).g*.6+B.b*.25+C.g*.25)*smoothstep(.3,6.,a);
   vec3 s2=mix(vec3(.012,.035,.085),mix(vec3(.05,.065,.045),vec3(.13,.10,.065),B.g),land)*(.55+.9*C.g)*(.7+.6*E.g*dt);vec2 ci=floor(g*1.6);float city=land*step(.80,hh(ci))*smoothstep(.50,.72,B.b*.5+C.g*.6)*smoothstep(.5,.1,length(fract(g*1.6)-.5));
   col=s2*(.10+2.2*day)+vec3(1.,.62,.25)*city*(1.-day)*1.6*(.75+.5*uBeat)*smoothstep(5.,24.,a)*smoothstep(420.,60.,fw);
   col=mix(col,vec3(.75,.80,.95)*(.06+1.15*day)+vec3(1.,.45,.2)*.25*pow(su,6.),cl*.85);
   float gz=1.-max(-dot(n,d),0.),hz=pow(gz,mix(5.,3.2,smoothstep(0.,30.,a)));vec3 hc=mix(vec3(.10,.30,.85),vec3(1.,.50,.20),pow(su,10.)*.8)*(.22+1.0*day+.7*pow(su,5.));col=mix(col,hc,clamp(hz,0.,.92));}
  else{float H=mix(3.2,5.,smoothstep(0.,40.,a)),den=exp(-max(hm,0.)/H)*(b>0.?.18+.82*exp(-d.y*4.5)*1.:1.);
   vec3 sky=mix(vec3(.055,.13,.42),vec3(.25,.50,1.),smoothstep(.3,1.,den))*(.34+.55*su)+vec3(1.,.42,.13)*pow(su,7.)*exp(-max(d.y,0.)*7.)*1.1;col=sky*den;
   vec2 e=vec2(atan(d.x,-d.z)*46.,asin(clamp(d.y,-1.,1.))*46.),i=floor(e);float h=hh(i),r=hh(i+5.5);col+=vec3(.8+.2*r,.88,1.)*step(.86,h)*smoothstep(.16*(.4+r),.0,length(fract(e)-.5-(vec2(hh(i+2.),hh(i+3.))-.5)*.6))*(1.-clamp(den*2.2,0.,1.))*(1.-uWp);
   float ab=clamp(hm*.6,0.,1.);col+=(vec3(1.,.95,.85)*smoothstep(.99955,.9998,su)*3.+vec3(1.,.78,.5)*pow(su,900.)*1.1+vec3(1.,.55,.28)*pow(su,60.)*.35)*ab;}
  col*=1.-.55*uWp;gl_FragColor=vec4(min(col,vec3(1.4)),1.);}`}),-10);
 const HU1={a:[.72,.73,.76],b:[.07,.075,.09],l:[.35,.75,1],e:[1,.5,.2],t:[.35,.36,.40],sc:1.3,win:0,seam:.12},[hull,hu]=flMat(HU1),[gt]=flMat({a:[.30,.10,.07],b:[.10,.105,.12],l:[1,.55,.2],t:[.3,.3,.33],sc:1.1,win:0,seam:0}),kit=f=>dyKit(f);
 LN.hu=hu;
 // the rocket
 const R=LN.r=new THREE.Group();s.add(R);const st=LN.st=[0,1,2,3].map(()=>{const g=new THREE.Group();R.add(g);return g});
 const bell=(a,x,y,z,r,h)=>{a(cn(r*.42,r),[x,y,z],[0,0,0],[1,h,1],1);a(cn(r*.30,r*.86),[x,y-.04,z],[0,0,0],[1,h,1],3)},band=(a,y,r,h,k)=>a(cy,[0,y,0],[0,0,0],[r,h,r],k);
 add(st[0],kit(a=>{band(a,9.6,1.72,15.6,0);for(const y of[2.6,8.6,14.8])band(a,y,1.75,.9,1);band(a,17.75,1.74,.35,2);for(let i=0;i<4;i++){const t=i/4*TAU+PI/4;a(FL3.box,[cos(t)*1.86,9.6,sin(t)*1.86],[0,-t,0],[.22,14.5,.30],4);a(FL3.box,[cos(t)*2.35,2.2,sin(t)*2.35],[0,-t,.32],[1.9,2.4,.12],1);a(FL3.box,[cos(t)*1.80,12.0,sin(t)*1.80],[0,-t+PI/4,0],[.06,5.2,.5],2);bell(a,cos(t)*1.05,.9,sin(t)*1.05,.62,1.7)}bell(a,0,.8,0,.62,1.7);band(a,1.9,1.9,.7,1)}),hull);
 add(st[1],kit(a=>{a(cn(1.36,1.72),[0,18.8,0],[0,0,0],[1,1.7,1],1);band(a,24.3,1.36,9.4,0);for(const y of[20.4,26.4])band(a,y,1.39,.5,1);band(a,28.75,1.385,.22,2);for(let i=0;i<3;i++){const t=i/3*TAU;bell(a,cos(t)*.58,18.4,sin(t)*.58,.46,1.5);a(FL3.box,[cos(t)*1.45,24,sin(t)*1.45],[0,-t,0],[.16,8.4,.2],4)}}),hull);
 add(st[2],kit(a=>{a(cn(1.02,1.36),[0,29.8,0],[0,0,0],[1,1.2,1],1);band(a,33,1.02,5.3,0);band(a,31.4,1.05,.4,1);band(a,35.3,1.045,.18,2);bell(a,0,29.6,0,.62,1.5);a(cn(.45,1.02),[0,36,0],[0,0,0],[1,.9,1],1)}),hull);
 // the cradle: four claws that hold the ship and let go of it in orbit
 LN.claw=[0,1,2,3].map(i=>{const p=new THREE.Group(),t=i/4*TAU+PI/4;p.position.set(cos(t)*.55,36.3,sin(t)*.55);p.rotation.y=-t;st[2].add(p);const q=new THREE.Group();p.add(q);add(q,kit(a=>{a(FL3.box,[.38,.55,0],[0,0,-.6],[.16,1.3,.26],1);a(FL3.box,[.62,1.65,0],[0,0,.12],[.12,1.4,.2],0);a(FL3.box,[.56,1.9,0],[0,0,.12],[.03,.7,.08],2)}),hull);return q});
 // the pad and its tower
 const P=LN.p=new THREE.Group();s.add(P);
 add(P,kit(a=>{a(FL3.box,[0,-1.2,0],[0,0,0],[17,2.2,15],1);a(FL3.box,[0,-.02,0],[0,0,0],[5.4,.3,5.4],4);for(const x of[-1,1])for(const z of[-1,1]){a(FL3.box,[x*2.3,.8,z*2.3],[z*.25,0,-x*.25],[.5,1.8,.5],0);a(FL3.box,[x*8.3,.05,z*7.2],[0,0,0],[.35,.35,.35],2)}
  for(let i=0;i<14;i++)a(FL3.box,[(i-6.5)*1.2,.0,7.5],[0,0,0],[.5,.12,.12],2);for(const[x,z]of[[-16,-12],[15,-14],[17,10]]){a(cn(.05,.5),[x,18,z],[0,0,0],[1,40,1],4);a(FL3.oct,[x,38.3,z],[0,0,0],[.3,.4,.3],2)}}),gt);
 add(P,kit(a=>{const X=-6.4,w=1.5,n=13,h=3.5;for(const x of[-w,w])for(const z of[-w,w])a(FL3.box,[X+x,n*h/2,z],[0,0,0],[.30,n*h,.30],0);
  for(let i=0;i<=n;i++){const y=i*h;for(const s of[-w,w]){a(FL3.box,[X,y,s],[0,0,0],[w*2,.18,.18],0);a(FL3.box,[X+s,y,0],[0,0,0],[.18,.18,w*2],0);if(i<n){const L=hypot(w*2,h),t=Math.atan2(h,w*2)*(i%2?1:-1);a(FL3.box,[X,y+h/2,s],[0,0,t],[L,.12,.12],0);a(FL3.box,[X+s,y+h/2,0],[t,0,0],[.12,.12,L],0)}}if(i%2)a(FL3.box,[X+w+.18,y,w+.18],[0,0,0],[.14,.5,.14],2);a(FL3.box,[X,y+.05,0],[0,0,0],[w*1.9,.06,w*1.9],1)}
  a(FL3.box,[X,n*h/2,0],[0,0,0],[1.0,n*h,1.0],1);a(FL3.box,[X+2.6,n*h+1.2,0],[0,0,.10],[8.4,.4,.5],0);a(FL3.box,[X,n*h+1.4,0],[0,0,0],[.6,3,.6],0);a(FL3.oct,[X,n*h+3.4,0],[0,0,0],[.28,.45,.28],2)}),gt);
 LN.arm=[9,17.5,25,32,36.4].map((y,i)=>{const p=new THREE.Group(),L=[3.0,3.0,3.3,3.6,3.7][i];p.position.set(-4.8,y,0);P.add(p);add(p,kit(a=>{for(const z of[-.4,.4])for(const v of[0,.7])a(FL3.box,[L/2,v,z],[0,0,0],[L,.12,.12],0);for(let k=0;k<5;k++)a(FL3.box,[L*(k+.5)/5,.35,.4],[0,0,k%2?.8:-.8],[.95,.08,.08],0);a(FL3.box,[L/2,0,0],[0,0,0],[L,.06,.8],1);a(FL3.box,[L-.1,.35,0],[0,0,0],[.3,1.0,1.0],4);a(FL3.box,[L-.1,.95,0],[0,0,0],[.2,.1,.6],2)}),gt);return p});
 // fire: sheets of light that always face the camera, three of them, and a glow at the nozzles
 const GLW={...MGglow,uniforms:UU},fg=new THREE.PlaneGeometry(2,1,1,24);fg.translate(0,-.5,0);
 LN.fire=add(R,instanced(fg,3,i=>[i],1),mat({...GLW,vertexShader:`attribute float aI;varying vec3 q;uniform float uTh,uVac,uT,uH;void main(){float s=-position.y,L=(aI<.5?24.:aI<1.5?15.:7.)*uTh*(1.+.12*sin(uT*37.+aI*2.)),w=(aI<.5?1.35:aI<1.5?1.05:.62)*(1.+s*(aI<.5?1.6:.7)*(1.+uVac*2.5));vec3 A=normalize(mat3(modelMatrix)*vec3(0.,1.,0.)),b=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,p=b-A*s*L,x=normalize(cross(A,cameraPosition-p)+1e-4);p+=x*position.x*w;p.y=max(p.y,-uH-.02);q=vec3(position.x,s,aI);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 q;uniform float uT,uVac,uBeat,uTh;uniform sampler2D uN;vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}void main(){float e=1.-abs(q.x),n=texture2D(uN,vec2(q.x*.5+q.z*.3,q.y*.9-uT*1.9)).g,m=texture2D(uN,vec2(q.x*1.1,q.y*2.4-uT*3.4)).r;float f=pow(e,q.z<.5?1.6:1.1)*smoothstep(1.,.15,q.y+.35*(n-.5))*smoothstep(0.,.03,q.y);
  float dia=.75+.45*pow(.5+.5*cos(q.y*46.-1.),3.)*(1.-uVac);vec3 k=q.z<.5?mix(vec3(1.,.42,.10),hue(q.y*.9+uT*.15),.35):q.z<1.5?vec3(1.,.72,.34):vec3(.85,.93,1.);k=mix(k,vec3(.45,.65,1.),uVac*.65);vec3 c=k*f*(.55+.9*m)*dia*(q.z<.5?.85:1.15)*min(1.,uTh)*(.85+.3*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),6);
 LN.glow=add(R,new THREE.PlaneGeometry(2,2),mat({...GLW,vertexShader:`varying vec2 q;uniform float uTh,uVac;void main(){q=position.xy;vec4 e=viewMatrix*vec4((modelMatrix*vec4(0.,-1.,0.,1.)).xyz,1.);e.xy+=position.xy*(9.+5.*uVac)*uTh;gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec2 q;uniform float uTh,uBeat;void main(){float r=length(q);vec3 c=(vec3(1.,.55,.22)*pow(max(0.,1.-r),2.6)*.75+vec3(1.,.9,.75)*exp(-r*r*70.))*min(1.,uTh)*(.85+.3*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),5);
 // smoke: rolls out over the ground, and hangs in the air where the rocket has been
 add(s,instanced(new THREE.PlaneGeometry(2,2),150,i=>[i*2.39996,random(),random(),i<84?0:1],4),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:UU,vertexShader:`attribute vec4 aI;varying vec2 q;varying vec4 k;uniform float uS,uH;void main(){q=position.xy;float a,z;vec3 p;
  if(aI.w<.5){a=uS-aI.y*2.6;float r=(3.+11.*aI.z)*(1.-exp(-max(a,0.)*.75))*1.25+1.5;z=1.1+max(a,0.)*.95;p=vec3(cos(aI.x)*r,-uH+z*.45+max(a,0.)*.35,sin(aI.x)*r);}
  else{float te=.9+aI.y*4.6;a=uS-te;z=.9+max(a,0.)*1.5;p=vec3(cos(aI.x)*.9*z*.6,-uH+${(LNA/2).toFixed(1)}*te*te*.72-1.5,sin(aI.x)*.9*z*.6);if(aI.y>.98)a=-1.;}
  if(a<=0.)z=0.;float w=aI.x+a*.25;k=vec4(a,aI.y,aI.w,clamp(1.-(p.y+uH)*0.,0.,1.));vec4 e=viewMatrix*vec4(p,1.);e.xy+=mat2(cos(w),-sin(w),sin(w),cos(w))*position.xy*z;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec2 q;varying vec4 k;uniform float uT,uTh;uniform sampler2D uN;void main(){float r=length(q);vec4 n=texture2D(uN,q*.16+k.y*7.),m=texture2D(uN,q*.45+k.y*3.+uT*.01);float al=smoothstep(1.,.25,r+.9*(n.g*.55+m.g*.45-.42))*.62*smoothstep(0.,.35,k.x)*smoothstep(7.,3.5,k.x);float hot=exp(-k.x*(k.z<.5?.55:1.6));
  vec3 c=mix(vec3(.10,.115,.17),vec3(.50,.47,.52),clamp(.45+q.y*.35+(m.g-.5)*2.2,0.,1.))*.75+vec3(1.,.42,.12)*hot*(.45+.9*m.g)*min(1.,uTh+.1);gl_FragColor=vec4(c*al,al);}`}),4);
 // a hard white ring when a stage lets go
 LN.ring=add(R,new THREE.RingGeometry(.80,1,72,1),mat({...GLW,uniforms:{...UU,uA:{value:0}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,0.,position.y,1.);}`,fragmentShader:`varying vec2 q;uniform float uA;void main(){float r=(length(q)-.8)/.2;vec3 c=vec3(.85,.93,1.)*uA*r*r*(1.-smoothstep(.9,1.,r));gl_FragColor=vec4(c,max(c.r,c.b));}`}),7);
 // warp: the stars draw out
 const lg=new THREE.PlaneGeometry(1,2,1,1);lg.translate(.5,0,0);
 LN.str=add(s,instanced(lg,520,i=>[random()*TAU,3+46*random()**1.3,random(),random()],4),mat({...GLW,vertexShader:`attribute vec4 aI;varying vec3 q;uniform float uWp,uT;void main(){float z=150.-mod(aI.z*170.+uT*(40.+220.*uWp),170.),L=(1.+70.*aI.w)*uWp*uWp;vec3 p=cameraPosition+vec3(cos(aI.x)*aI.y,sin(aI.x)*aI.y,-(z+position.x*L));vec3 t=normalize(cross(vec3(0.,0.,1.),cameraPosition-p)+1e-4);p+=t*position.y*(.03+.0010*z);q=vec3(position.xy,aI.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.9999;}`,
 fragmentShader:`varying vec3 q;uniform float uWp;void main(){float e=1.-abs(q.y);vec3 c=mix(vec3(.45,.68,1.),vec3(1.),fract(q.z*31.))*e*pow(1.-q.x,1.3)*1.2*uWp;gl_FragColor=vec4(c,max(c.r,c.b));}`}),1)}

function startLaunch(){if(!R3)return;if(!LN.s)makeLaunch();LN.t=0;LN.on=true;cv.style.transform=glc.style.transform='';G.mode='launch';G.tier=1;LN.s.add(ship);ship.visible=true;$('hud').hidden=$('pads').hidden=true;$('warn').hidden=true;banner.t=0;$('mag').hidden=true;LN.at=performance.now()}
function endLaunch(){if(!LN.on)return;LN.on=false;S3.add(ship);ship.rotation.set(0,0,0);G.mode='play';LN.fl=1;$('hud').hidden=$('pads').hidden=false;$('mag').hidden=false;PLC.warp=0;PLC.next=null;PLC.now='deep';PLC.quick=1;PLC.wave=0;PLC.warned=0;VW.spd=1;G.boost=max(G.boost,1.4);G.shake=.5;say(`Wave ${G.wave}`,NAMES[(G.wave-1)%NAMES.length]);hud()}
const LNSAY=[[0,'T minus 3'],[1,'T minus 2'],[2,'T minus 1'],[LNT.fire,'Ignition'],[LNT.off,'Liftoff'],[LNT.sep1,'Stage one away'],[LNT.sep2,'Stage two away'],[LNT.sep3,'Ship is free'],[LNT.warp,'Warp']];
function launchFrame(dt){
 const L=LN,u=L.u,t=L.t+=dt,I=TR[trip].v,P=u,sm=(a,b)=>mgS((t-a)/(b-a)),H=lnH(t);if(t>=LNT.end)return endLaunch();
 U3.uT.value=T;U3.uBeat.value=M.pulse*(.4+.6*I);U3.uBass.value=M.bass;for(const p of LIT.sp.value)p.w=0;
 // the machine
 const flying=t>LNT.off,pitch=PI/2*(.10*sm(LNT.off+2,LNT.chase+1)+.38*sm(LNT.chase+1,LNT.turn+.4)+.52*sm(LNT.turn+.4,LNT.sep3+.6));
 const c0=cos(pitch),s0=sin(pitch);L.r.rotation.set(-pitch,0,0);L.r.position.set(0,LNP-LNP*c0,LNP*s0); // turns about the ship
 const base=[1.0,18.0,29.2],stage=t<LNT.sep1?0:t<LNT.sep2?1:2,since=[LNT.sep1,LNT.sep2,LNT.sep3];
 for(let i=0;i<3;i++){const a=max(0,t-since[i]),g=L.st[i];g.visible=a<4;g.position.set(0,-(a*2.2+a*a*(i<2?4.2:5)),-(i==2?a*a*7:a*a*.6));g.rotation.set(a*(.10+.05*i)*(i%2?1:-1),a*.12,a*.05)}
 L.claw.forEach(q=>q.rotation.z=-1.25*sm(LNT.sep3-.75,LNT.sep3-.1));L.arm.forEach((p,i)=>p.rotation.y=-1.9*sm(LNT.fire-1.5+i*.16,LNT.fire+.3+i*.16));
 const burn=t<LNT.fire?0:t<LNT.sep1-.12?1:t<LNT.sep1+.45?0:t<LNT.sep2-.12?.72:t<LNT.sep2+.4?0:t<LNT.sep3-.5?.40:0;u.uTh.value=lerp(u.uTh.value,burn,1-Math.exp(-dt*(burn?5:14)));u.uVac.value=sm(LNT.chase,LNT.turn+1);
 L.fire.position.y=L.glow.position.y=base[stage]-.3;L.fire.visible=L.glow.visible=u.uTh.value>.01;L.fire.position.z=L.glow.position.z=0;
 {const a=[LNT.sep1,LNT.sep2,LNT.sep3].map(x=>t-x).find(x=>x>=0&&x<.8),i=a==null?0:t<LNT.sep2?0:t<LNT.sep3?1:2;L.ring.visible=a!=null;if(a!=null){L.ring.position.y=[18,29.2,36.4][i];L.ring.scale.setScalar(1.5+a*(i==2?3.5:17));L.ring.material.uniforms.uA.value=(1-a/.8)**1.5}}
 L.p.position.y=-H;L.p.visible=H<260;u.uH.value=H;u.uS.value=t-LNT.fire;u.uAlt.value=lnAlt(t);u.uGo2.value=t<LNT.turn?0:(t-LNT.turn)**2*1.6;const wp=u.uWp.value=sm(LNT.warp-.1,LNT.warp+1.1);L.str.visible=wp>.01;
 // the ship on top of it, nose up. Its engine wakes when it is free
 G.v=0;drawShip3(dt,I);const free=sm(LNT.sep3+.1,LNT.sep3+.8);for(const j of ship.jets||[]){j.f.scale.multiplyScalar(max(.001,free*(1+wp*.5)));}
 ship.position.set(0,LNP,-free*.5-wp*wp*.6);ship.rotation.set(PI/2-pitch+.10*free,0,free*sin(t*1.7)*.06);ship.scale.setScalar(1.15);
 // the camera: five shots
 const C=L.cam,up=V3(0,1,0);let p,q,f=55;const HH=glc.clientHeight||1,land=W>HH,k=land?1:1.35;
 if(t<LNT.fire-.15){const e=sm(0,LNT.fire);p=V3(lerp(2.9,1.5,e)*(land?1:.8),lerp(37.0,37.9,e),lerp(6.2,3.9,e)*k);q=V3(lerp(-1.2,-.5,e)*(land?1:.4),lerp(38.4,40.2,e),0);f=58}
 else if(t<LNT.chase){const e=t-LNT.fire;p=V3(11*(land?1:.6),-H+1.6,21*k);q=V3(land?-2.2:-1.4,lerp(15,9,mgS((e-.6)/2)),0);f=lerp(70,56,mgS(e/3))+(land?0:6)}
 else if(t<LNT.turn){const e=(t-LNT.chase)/(LNT.turn-LNT.chase);p=V3(lerp(2.6,1.6,e),LNP+lerp(4.0,3.0,e),lerp(3.4,4.6,e)*k);q=V3(-.3,LNP-4.5,-1.6);up.set(0,.25,-1).normalize();f=62+(land?0:10)}
 else{const e=mgS((t-LNT.turn)/(LNT.sep3+.7-LNT.turn));p=V3(lerp(land?19:15,.0,e),LNP+lerp(-1,1.55,e),(lerp(17,5.0,e)-wp*2.9)*k);q=V3(0,LNP+lerp(-9.5,.35,e),lerp(8,-9,e));f=lerp(58,55,e)+wp*wp*48+(land?0:8)}
 const sh=(t>LNT.fire&&t<LNT.sep1?(t<LNT.chase?.10:.055):0)*u.uTh.value+(wp*.05)+max(0,...since.map(x=>t>x&&t<x+.4?.10*(1-(t-x)/.4):0));{const z=sh*(.25+.75*I);p.x+=z*(sin(T*41)+sin(T*67))*.6;p.y+=z*(sin(T*47+1)+sin(T*73))*.6}
 C.up.copy(up);C.position.copy(p);C.lookAt(q);C.fov=f;C.aspect=W/HH;C.updateProjectionMatrix();C.updateMatrixWorld();
 const m=C.matrixWorld.elements,h=Math.tan(f*PI/360);u.uX.value.set(m[0],m[1],m[2]).multiplyScalar(h*C.aspect);u.uY.value.set(m[4],m[5],m[6]).multiplyScalar(h);u.uZ.value.set(-m[8],-m[9],-m[10]);
 R3.render(L.s,C);
 // words: small, at the very top. A white flash ends it
 c.clearRect(0,0,W,HH+2);let w='';for(const[a,n]of LNSAY)if(t>=a)w=n;c.globalAlpha=.9;txt(w,W/2,land?26:40,land?15:14,'#dfeaff');c.globalAlpha=clamp(t*2)*(t<LNT.warp?.55:0);txt('Tap to skip',W/2,glc.clientHeight-(land?26:44),12,'#aab6d8');c.globalAlpha=1;
 L.fl=clamp((t-LNT.end+.35)/.35);lnFlash(0)}
function lnFlash(dt){if(LN.fl<=0)return;c.globalAlpha=LN.fl**1.5*(TR[trip].v<.5?.35:.9);c.fillStyle='#e9f2ff';c.fillRect(0,0,W,glc.clientHeight+2);c.globalAlpha=1;LN.fl=max(0,LN.fl-dt*1.9)}
addEventListener('pointerdown',e=>{if(LN.on&&performance.now()-LN.at>450){e.preventDefault();endLaunch()}},true);
addEventListener('keydown',e=>{if(LN.on&&!e.repeat&&performance.now()-LN.at>450&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();endLaunch()}},true);
