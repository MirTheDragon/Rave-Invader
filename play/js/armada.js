/* ---------- ARMADA: five more ship bosses ----------
   The Mandate: slabs of silver that hang together without touching. The Uninvited: something of light, and two reflections of it.
   Mother of Mercy: a machine queen in a gown of porcelain. The Drowned Hull: a wreck that something has grown into. The Tide Walker: a beast that swims between stars.
   Built like the ones in fleet.js. Kind 5 in a shape is flesh. */

// A tube through points that gets thinner: r(u) is its radius.
function FLtube(pts,r,n=20,m=6){const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),g=new THREE.TubeGeometry(c,n,1,m),p=g.attributes.position;for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),q=r(i/n);for(let j=0;j<=m;j++){const k=i*(m+1)+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*q,o.y+(p.getY(k)-o.y)*q,o.z+(p.getZ(k)-o.z)*q)}}return g}
// A lump, and any other surface: f(u,v) gives the point.
function FLblob(r=1,k=.22){const g=new THREE.SphereGeometry(r,22,15),p=g.attributes.position,s=rnd(0,9);for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,f=1+k*(sin(x*4+s)*sin(y*3.7+s*2)+.6*sin(z*6+s)*sin(x*7+y*5));p.setXYZ(i,x*r*f,y*r*f,z*r*f)}g.computeVertexNormals();return g}
function FLskin(f,a=16,b=8){const g=new THREE.PlaneGeometry(1,1,b,a),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getY(i)+.5,p.getX(i)+.5));g.computeVertexNormals();return g}
const AR0=[0,0,0],AR1=[1,1,1];

/* THE MANDATE: hard light stands before one half of it. Shoot at the other. */
const ARfin=(L,w,ang,b=.1)=>{const g=FLplate(L.map(([r,y])=>[r,-y]),-w,w,b);g.rotateX(PI/2);g.rotateY(ang);return g}; // a plate that stands upright and points away from the middle: [distance, height]
const ARax=V3(0,0,1),ARang=[PI/2,PI/2+TAU/3,PI/2-TAU/3];
flagship({type:'mandate',name:'The Mandate',line:'Shoot the side without the light wall',wave:10,h:9.4,hp:1.45,hw:.55,glow:[[2.2,[0,-3.4,0],1.2]],
 col:{a:[.95,1.0,1.08],b:[.20,.22,.26],l:[.25,.75,1],e:[.55,.88,1],t:[.62,.64,.68],sc:.55,win:0,lw:0,seam:.35},
 parts:[a=>{const{box,oct,cyl}=FL3,c3=(r0,r1,h)=>new THREE.CylinderGeometry(r0,r1,h,3);
    // the spire: a long three-sided blade, split down each face, light in the gap
    a(c3(.05,1.5,14),[0,8.6,0],AR0,AR1);a(c3(1.55,.45,3.4),[0,0,0],AR0,AR1,1);a(c3(.16,.75,13),[0,8,0],[0,PI/3,0],[1.5,1,1.5],2);a(oct,[0,-3.2,0],AR0,[.8,1.7,.8],2);a(cyl,[0,-11,0],AR0,[.07,15,.07],2);
    for(const g of ARang){a(ARfin([[.35,17.2],[.55,11],[1.35,5.6],[2.9,2.1],[3.5,.2],[2.5,-1.5],[1.0,-2.1],[.35,0]],.24,g),AR0);a(ARfin([[.6,9.6],[1.45,5.2],[2.7,2.0],[3.1,.3],[2.2,-.9],[1.2,-.8]],.42,g,.08),AR0,AR0,AR1,1);
     a(ARfin([[1.0,6.2],[1.18,6.2],[2.55,1.6],[2.35,1.5]],.50,g,.03),AR0,AR0,AR1,2);a(ARfin([[2.9,1.4],[4.3,3.6],[3.5,.1]],.13,g,.05),AR0,AR0,AR1,4);for(let i=0;i<6;i++)a(ARfin([[.72+.10*i,8.6-i*.8],[1.05+.17*i,8.4-i*.8],[1.05+.17*i,8.25-i*.8],[.72+.10*i,8.4-i*.8]],.5,g,.02),AR0,AR0,AR1,i%2?4:1)}},
  // three long legs, thin as knives, with a joint of light where they hang on nothing
  ...ARang.map(g=>a=>{a(ARfin([[1.50,-2.3],[4.02,-2.0],[6.40,-4.4],[8.22,-9.2],[8.85,-15.4],[7.38,-10.2],[5.00,-6.0],[2.48,-3.9]],.26,g),AR0);a(ARfin([[2.76,-2.7],[4.02,-2.6],[5.98,-4.8],[7.45,-9.2],[5.14,-5.5]],.40,g,.08),AR0,AR0,AR1,1);a(ARfin([[3.88,-3.1],[4.16,-3.1],[6.89,-7.4],[7.73,-10.6],[6.68,-7.5]],.46,g,.03),AR0,AR0,AR1,2);
    a(ARfin([[1.50,-2.35],[2.20,-2.2],[2.20,-3.3],[1.64,-2.9]],.34,g,.05),AR0,AR0,AR1,2);a(ARfin([[6.68,-3.4],[9.62,-6.4],[9.20,-7.8],[7.38,-5.6]],.14,g,.05),AR0,AR0,AR1,4)}),
  // slabs that stand round the hull between the legs
  ...ARang.map(g=>a=>{const h=g+PI/3;a(ARfin([[2.5,7.6],[3.0,8.4],[3.9,3.4],[3.7,-1.9],[3.0,-3.0],[3.1,2.4]],.75,h),AR0);a(ARfin([[2.8,6.6],[3.3,6.4],[4.05,3.0],[3.85,-1.0],[3.3,-1.8]],.42,h,.06),AR0,AR0,AR1,1);a(ARfin([[3.3,5.2],[3.72,5.0],[4.16,2.8],[4.0,-.2],[3.8,2.6]],.10,h,.03),AR0,AR0,AR1,2)}),
  a=>{for(let i=0;i<18;i++){const t=i/18*TAU,k=i%3;a(FL3.box,[cos(t)*5.4,.2*k,sin(t)*5.4],[0,-t,0],[.22,.22+.3*(k==0),.9],k?1:2)}}],
 pose(g,P,t,b,B,dt){const o=B.op=lerp(B.op??.1,[.15,.15,.6,1.1][B.stage||1],1-Math.exp(-dt*2)),q=o*(1+.25*b);g.rotation.set(.20+.04*sin(t*.3),.30*sin(t*.17),.05*sin(t*.23));g.scale.setScalar(.94);g.position.y=.4*sin(t*.4)-.6;
  for(let i=0;i<3;i++){const a=ARang[i],c=cos(a),s=-sin(a),h=a+PI/3;P[1+i].position.set(c*q*.9,-q*.5+.12*sin(t*.8+i),s*q*.9);P[1+i].quaternion.setFromAxisAngle(ARax.set(s,0,-c),-(-.05+.13*o));P[4+i].position.set(cos(h)*q*1.5,.25*sin(t*.6+i*2)+q*.4,-sin(h)*q*1.5)}P[7].rotation.y=t*.35;P[7].position.y=-.9+q*.5;P[7].scale.setScalar(1+.10*o);
  if(!g.pan){const u={uk:{value:0},uh:{value:0}};g.pan=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...common(),...u},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;uniform float uk,uh,uT,uBeat;void main(){vec2 p=(q-.5)*vec2(15.,12.);p.x+=p.y*.35;vec2 g=abs(fract(p/vec2(3.,2.))-.5);float e=smoothstep(.44,.5,max(g.x,g.y)),o=smoothstep(.0,.03,min(min(q.x,1.-q.x),min(q.y,1.-q.y))),r=smoothstep(.5,.46,abs(q.x-.5))*smoothstep(.5,.46,abs(q.y-.5)),w=smoothstep(.10,0.,abs(q.y-fract(uT*.5)));vec3 c=(vec3(.2,.65,1.)*(.13+.5*e+.35*w+.5*uh)+vec3(1.,.6,.2)*(1.-o)*1.2)*r*uk*(.75+.35*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));g.pan.u=u;g.pan.renderOrder=2.2;g.pan.frustumCulled=false;g.add(g.pan)}
  const s=B.side||0;g.sx=lerp(g.sx??s,s,1-Math.exp(-dt*5));const p=g.pan;p.visible=!B.dying&&!!s;p.position.set(g.sx*9,1,9);p.rotation.y=g.sx*.35;p.scale.set(15,10.5,1);p.u.uk.value=min(1,abs(g.sx));p.u.uh.value=clamp(B.ping||0)},
 move:()=>0,armor:(B,u)=>B.side&&u*B.side>.04?.08:1.3,
 step(B,dt,ph){const s=ph<6?0:floor((ph-6)/14)%2?1:-1;if(s!=(B.side||0)){B.side=s;if(s)pop(0,0,s>0?'LIGHT WALL RIGHT, GO LEFT':'LIGHT WALL LEFT, GO RIGHT',200)}},
 atk:[{n:'JUDGEMENT',run(B,k){const n=2+Math.round(k);let g=rnd(-.6,.6);for(let i=0;i<n;i++){strikeWall(B,g,.30,{tall:2.4,delay:i*3.4,warn:3,hue:i%2?.08:.56,hold:.3});g=clamp(g+(random()<.5?-1:1)*rnd(.3,.5),-.7,.7)}return 5+n*3.4}},
  {n:'ARCHIVE BEAMS',run(B,k){for(const s of[-1,1])strike(B,{u:s*.2,u1:s*.92,w:.12,warn:3,fly:.6,hold:2.4,hue:.56,tall:2});strike(B,{u:0,w:.14,delay:3.6,warn:2.6,fly:.6,hold:.3,hue:.08});return 8}},
  {n:'KEEPERS',from:2,run(B,k){brood(B,3+B.stage);for(let i=0;i<3;i++)strike(B,{u:i%2?MNaway():lane(),w:.13,delay:i*1.6,warn:2.8,fly:.6,hold:.3,hue:.56});return 9}}]});

/* THE UNINVITED: it came through a hole in the world. There are three of it, and only the bright one bleeds. */
const ARghost=(C,i)=>{const u={uL1:{value:V3(...C.l)},uk:{value:.3},uDy:{value:0},uFl:{value:0}};return[mat({transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...common(),...u,uN:CO.u.uN,uI:{value:i}},
 vertexShader:`attribute float aG;varying vec3 vO,vN,vW;varying float vG;uniform float uT,uBeat,uI;void main(){vec3 p=position;p*=1.+.05*sin(uT*3.+length(p)*1.4+uI)+.05*uBeat;p.x+=.14*sin(p.y*3.+uT*7.+uI*2.)*step(.93,fract(uT*.7+uI*.37))*4.;vO=position;vG=aG;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vO,vN,vW;varying float vG;uniform vec3 uL1;uniform float uk,uDy,uFl,uT,uBeat;uniform sampler2D uN;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float f=1.-abs(dot(n,v)),z=texture2D(uN,vO.xy*.11+vec2(0.,uT*.10)).b*texture2D(uN,vO.zy*.17-vec2(uT*.13,0.)).g*2.4;if(uDy>0.&&z<uDy*1.6)discard;
  float s=.5+.5*sin(vO.y*5.-uT*5.+z*6.);vec3 c=mix(uL1,vec3(.25,.75,1.),clamp(vO.y*.08+.5,0.,1.))*(pow(f,1.6)*.75+z*.35+.10*s)+vec3(.95,.9,1.)*(pow(f,6.)*.7+pow(z,3.)*.5);if(vG>1.5&&vG<2.5)c=mix(uL1,vec3(1.),.7)*(.6+.5*uBeat);if(vG>3.5)c*=1.5;c=c*uk*(1.+uFl*4.)+uL1*step(.001,uDy)*smoothstep(uDy*1.6+.2,uDy*1.6,z);gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b))+uk*.35,0.,1.));}`}),u]};
const ARvisitor=a=>{const{oct,spk,sph}=FL3;a(oct,[0,0,0],AR0,[1.5,3.6,1.5]);a(oct,[0,0,0],[0,.7,0],[.8,2,.8],2);
  for(let i=0;i<9;i++){const t=i/9*TAU,c=cos(t),s=sin(t),l=1+.55*((i*4)%3);a(FLtube([[c*1.2,s*1.2,0],[c*2.8,s*2.8,-.9],[c*(4.2+l),s*(4.2+l),.4],[c*(4.6+l*1.9)-s*1.4,s*(4.6+l*1.9)+c*1.4,2.6]],u=>.52*sin(PI*min(1,u*.9+.12))*(1-u*.72),14,4),AR0,AR0,AR1,i%3?0:4);a(oct,[c*3.1-s*.6,s*3.1+c*.6,1.4],[0,0,t],[.95,.17,.17],2)}
  for(let i=0;i<3;i++)a(FL3.tor(2.6+i*.8,.05,48,TAU*.8),[0,0,-.4*i],[.3*i,.25,i*2],AR1,4);for(let i=0;i<14;i++){const t=i*2.4,r=4+(i%5)*.8;a(oct,[cos(t)*r,sin(t)*r,-2+(i%4)],[t,t,0],[.18,.42,.18],i%2?0:2)}for(const s of[-1,1])a(spk,[0,s*5.3,0],[s>0?0:PI,0,0],[.4,3.6,.4])};
flagship({type:'uninvited',name:'The Uninvited',line:'Three of it. Only the bright one is real',wave:11,h:8.6,hp:1.5,hw:1.05,mat:ARghost,col:{a:[.1,.05,.2],b:[.1,.1,.3],l:[.62,.25,1]},
 parts:[ARvisitor,ARvisitor,ARvisitor],
 pose(g,P,t,b,B,dt){const r=B.real??1;g.k??=[.3,1,.3];g.position.set(0,.4*sin(t*.5),0);P.forEach((o,i)=>{const x=(i-1)*12.5,k=g.k[i]=lerp(g.k[i],i==r?1.05:.17,1-Math.exp(-dt*6));o.position.set(x*(!FLAT?.72:1)+.5*sin(t*.7+i*2),.8*sin(t*.6+i*2.1)+(i==1?.8:0),i==1?0:-3);o.rotation.set(.18*sin(t*.4+i),.35*sin(t*.33+i*2),t*(i%2?-.13:.11)+i);o.scale.setScalar((.78+.14*k)*(1+.05*b*k));o.material.uniforms.uk.value=k*(B.shift>0?.6+.4*sin(T*40+i*2):1)})},
 move:()=>0,armor:(B,u)=>abs(u-((B.real??1)-1)*.62)<.33?1.5:.06,
 step(B,dt,ph){const n=floor(ph/[12,12,9,7][B.stage]);if(n!=B.sw){B.sw=n;if(n){B.real=((B.real??1)+(random()<.5?1:2))%3;flare((B.real-1)*.62,B.z,275,5,.5)}}},
 atk:[{n:'IT REACHES THROUGH',run(B,k){const n=3+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:clamp((i%3-1)*.62+rnd(-.12,.12),-.9,.9),w:.18,delay:i*1.4,warn:2.8,fly:.6,hold:.4,hue:.76,tall:2.2});return 4+n*1.4}},
  {n:'MIRRORED',run(B,k){const u=clamp(abs(G.u),.15,.85);for(const s of[-1,1])strike(B,{u:s*u,u1:s*clamp(u+(u>.5?-.45:.4),.1,.95),w:.13,warn:3,fly:.6,hold:2,hue:s>0?.74:.55,tall:1.8});return 7}},
  {n:'THE DOOR OPENS',from:2,run(B,k){const g=rnd(-.6,.6);strikeWall(B,g,.24,{kind:'wave',tall:2.6,warn:3.4,hue:.78,hold:.35});strikeWall(B,clamp(-g,-.6,.6),.24,{kind:'wave',tall:2.6,delay:3.2,warn:3,hue:.55,hold:.35});brood(B,2);return 10}}]});

/* MOTHER OF MERCY: when her swarm closes round her, stop shooting. It gives back what it is given. */
// The ship: one long wing in a flat arch, two red lattice globes on it, a spine with a red eye, wheels of light that turn under it, and prongs like the feet of a wasp.
// Everything round it is nanites: thousands of black splinters, glowing where they leave the ship, that stream out in long arms or close in front of her as a shield.
const NAN=2600;
function buildNanites(){const g0=new THREE.TetrahedronGeometry(1,0);g0.scale(.42,.30,1.25);
 const u={uV:{value:0},uDy:{value:0},uA:{value:0},uAx:{value:0}},m=mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:`attribute vec4 aI;uniform float uT,uBeat,uV,uDy,uA,uAx;varying vec3 vP,vN;varying vec2 vC;
  vec3 arm(float t){float n=floor(aI.x*9.),h=aI.z*6.2832,s=mod(n,2.)*2.-1.,a=-1.57+s*(.15+n*.16+t*(1.5+.13*n))+.12*sin(uT*.35+n*2.),r=2.2+t*(10.5+3.*sin(n*2.4)),w=(.35+2.5*t)*sqrt(aI.w)*(.7+.5*sin(t*17.+n*3.-uT*.8));
   vec3 p=vec3(cos(a)*r*1.02,sin(a)*r*.80-1.4,-2.2-4.*t+1.8*sin(t*5.+n));p+=vec3(cos(h),sin(h),sin(h*2.+1.))*w;p.x+=uAx*uA*t*5.;p.z+=uA*(2.+5.*t);return p;}
  vec3 veil(float t){float a=aI.y*6.2832+uT*(.25+.5*aI.w)*(aI.x>.5?1.:-1.),y=aI.z*1.9-.95,r=sqrt(1.-y*y);return vec3(sin(a)*r*9.6,y*5.6-.9+.2*sin(uT*2.+a*4.),abs(cos(a))*r*5.4+.6+.3*sin(a*7.+uT*3.));}
  void main(){float t=fract(aI.y+uT*(.030+.035*aI.w)*(1.+uA)),k=clamp(uV*1.8-aI.w*.8,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(arm(t),veil(t),k),q=mix(arm(t+.01),veil(t+.01)+vec3(.3,.1,0.),k);p+=vec3(sin(aI.w*60.+uT*2.1),cos(aI.z*50.+uT*1.7),sin(aI.x*90.-uT*2.))*.16;p+=normalize(p+vec3(.01))*uDy*uDy*(8.+22.*aI.w);
   vec3 f=normalize(q-p+vec3(.0,.0,.001)),x=normalize(cross(vec3(.1,1.,.02),f)),y=cross(f,x);float tw=uT*(1.+4.*aI.z)+aI.w*40.,c=cos(tw),s=sin(tw),z=(.20+.30*aI.z*aI.z)*(1.+.5*k)*(.5+.5*smoothstep(0.,.1,t))*mix(1.-smoothstep(.8,1.,t),1.,k);vec3 l=position*z,nn=normal;l.xy=mat2(c,s,-s,c)*l.xy;nn.xy=mat2(c,s,-s,c)*nn.xy;
   vec4 e=modelViewMatrix*vec4(p+x*l.x+y*l.y+f*l.z,1.);vP=e.xyz;vN=normalMatrix*(x*nn.x+y*nn.y+f*nn.z);vC=vec2(mix(exp(-t*3.2),.42+.3*uBeat,k),aI.w);gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vP,vN;varying vec2 vC;${GLSL_LIT}void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float rim=pow(1.-max(dot(n,v),0.),2.),up=max(0.,n.y*.6+.4);vec3 h=mix(vec3(1.,.07,.10),vec3(1.,.42,.14),vC.y);vec3 c=vec3(.050,.026,.030)+h*(vC.x*(.40+1.1*rim)+.26*up+.26*rim)+h*step(.93,vC.y)*(.5+.8*uBeat)+vec3(1.)*uHurt*.25;gl_FragColor=vec4(min(c,vec3(1.3)),1.);}`});
 const o=new THREE.Mesh(instanced(g0,NAN,i=>[(i%NAN)/NAN,random(),random(),random()],4),m);o.frustumCulled=false;o.u=u;return o}
flagship({type:'queen',name:'Mother of Mercy',line:'When her swarm closes, hold your fire',wave:15,h:9.6,hp:1.75,hw:.6,grow:.05,glow:[[1.0,[0,1.35,2.2],1],[1.7,[-3.5,2.5,.9],.8],[1.7,[3.5,2.5,.9],.8]],
 col:{pl:.35,a:[.50,.43,.43],b:[.075,.055,.065],l:[1,.10,.15],e:[1,.09,.12],t:[.78,.62,.52],sc:.55,win:0,lw:0,seam:.45},
 parts:[a=>{const{box,sph,cyl,spk,tor}=FL3,wy=u=>1.75-3.5*Math.pow(u,2.1),wz=u=>.7-3.4*u*u,wx=u=>.75+11.2*u,wh=u=>.92*(1-.50*u),wd=u=>1.9*(1-.62*u);
   for(const s of[-1,1]){const up=(P,h,kd,x,y,z,r=[0,0,0],b=.08)=>{const g=FLplate(P.map(([x,y])=>[s*x,-y]),-h,h,b);g.rotateX(PI/2);a(g,[s*x,y,z],r,AR1,kd)};
    // the wing: sharp in front, flat behind, cut off at the tip
    a(FLskin((u,v)=>{const q=v*TAU,c=cos(q),d=sin(q),e=u>.995?0:1;return[s*wx(u),wy(u)+Math.sign(d)*Math.pow(Math.abs(d),.8)*wh(u)*(d<0?.55:1)*e,wz(u)+c*wd(u)*e]},44,18),AR0,AR0,AR1,0);
    // plates along its top edge, a dark channel with a line of light in front, bronze under it
    for(let i=0;i<26;i++){const u=.05+.036*i,g=-Math.atan2(wy(u-.01)-wy(u+.01),wx(.02)-wx(0));a(box,[s*wx(u),wy(u)+wh(u)*.92,wz(u)+.1],[0,s*.42*u,s*g],[.30,.24,wd(u)*1.25],i%4==3?4:1)}
    const ln=(dy,dz,r,kd,u0=.06,u1=.98)=>a(FLtube([0,.2,.4,.6,.8,1].map(k=>{const u=lerp(u0,u1,k);return[s*wx(u),wy(u)+dy*wh(u),wz(u)+wd(u)*dz]}),()=>r,30,5),AR0,AR0,AR1,kd);ln(.12,.98,.075,4);ln(-.30,.90,.055,2,.10,.72);ln(-.52,.35,.13,1);ln(.75,.62,.05,4);
    for(let i=0;i<7;i++){const u=.30+.09*i;a(spk,[s*wx(u),wy(u)-wh(u)*.7-.3,wz(u)-.2],[PI,0,s*.3],[.09,.9-.06*i,.16],i%2?4:1)}
    // the inner wing: two lamps, a braced shoulder down to the wheels
    a(box,[s*1.45,1.35,2.35],[0,0,s*-.1],[.95,.26,.3],4);a(box,[s*1.5,1.36,2.52],[0,0,s*-.1],[.62,.12,.1],2);up([[0,0],[2.6,.45],[4.4,-.35],[3.4,-1.0],[1.2,-.75]],.22,1,.9,.7,1.4);up([[0,0],[1.9,.2],[3.1,-.5],[1.4,-.5]],.12,4,1.2,.35,1.75);
    a(FLtube([[s*4.9,.9,.4],[s*5.3,-.4,.8],[s*4.8,-1.6,.6]],()=>.18,14,6),AR0,AR0,AR1,0);a(sph,[s*5.2,.1,.7],AR0,[.42,.42,.42],1);a(sph,[s*5.25,.1,1.02],AR0,[.17,.17,.14],2);
    // under the globe: its socket
    a(tor(1.08,.13,30),[s*3.5,2.05,.9],[PI/2,0,0],AR1,4);a(cyl,[s*3.5,1.75,.9],AR0,[.95,.6,.95],1);
    // claws at the side, prongs below
    up([[0,0],[.75,-.25],[1.55,-1.0],[1.75,-1.75],[1.15,-1.05],[.35,-.55]],.13,0,4.1,-2.2,.9,[0,s*-.3,0],.05);up([[0,0],[.5,-.2],[1.0,-.8],[1.1,-1.35],[.7,-.7],[.2,-.4]],.10,4,2.9,-2.7,1.6,[0,s*-.3,0],.04);
    up([[-.42,.3],[.44,.15],[.46,-1.2],[.05,-3.5],[-.22,-3.5],[-.36,-1.2]],.20,0,1.2,-2.5,1.3);up([[-.20,.0],[.20,.0],[.16,-1.4],[-.1,-2.7]],.07,4,1.22,-2.55,1.56,[0,0,0],.03);a(box,[s*1.2,-3.4,1.68],[0,0,s*-.05],[.07,1.5,.06],2);a(cyl,[s*2.2,.6,-1.9],[PI/2,0,0],[.42,.9,.42],3)}
   // the spine: a blade from the wing to below the prongs, and the eyes in it
   const sp=(P,h,kd,z,b=.07)=>{const g=FLplate(P.map(([x,y])=>[x,-y]),-h,h,b);g.rotateX(PI/2);a(g,[0,0,z],AR0,AR1,kd)};sp([[-.62,2.5],[.62,2.5],[.8,1.3],[.40,.1],[.30,-3.2],[.0,-6.6],[-.30,-3.2],[-.40,.1],[-.8,1.3]],.45,1,1.3,.1);sp([[-.18,.3],[.18,.3],[.14,-3.0],[0,-5.6],[-.14,-3.0]],.12,4,1.84,.03);
   a(tor(.60,.12,28),[0,1.35,1.86],AR0,AR1,4);a(sph,[0,1.35,1.80],AR0,[.50,.50,.42],3);a(tor(.34,.07,20),[0,-3.1,2.0],AR0,AR1,4);a(sph,[0,-3.1,1.98],AR0,[.27,.27,.2],3);a(spk,[0,3.4,.9],AR0,[.12,2.0,.2],4);for(let i=0;i<5;i++)a(box,[0,-.1-.48*i,2.02],AR0,[.30-.03*i,.10,.08],2)},
  // the wheels under her: a dark one with arcs of light, a bronze one with lamps, and the hub
  a=>{const{box,tor,cyl}=FL3;a(tor(4.35,.34,64),AR0,AR0,[1,1,.8],1);for(let i=0;i<4;i++){const g=tor(4.42,.13,22,TAU/4*.62);g.rotateZ(i/4*TAU+.3);a(g,[0,0,.26],AR0,AR1,2);const h=tor(4.8,.10,22,TAU/4*.8);h.rotateZ(i/4*TAU);a(h,AR0,AR0,[1,1,2],0)}for(let i=0;i<24;i++){const q=i/24*TAU;a(box,[cos(q)*4.75,sin(q)*4.75,0],[0,0,q],[.5,.22,.42],i%3?1:4)}},
  a=>{const{box,tor,sph}=FL3;a(tor(3.05,.24,56),AR0,AR0,[1,1,.9],4);a(tor(2.55,.08,48),[0,0,.1],AR0,AR1,1);for(let i=0;i<14;i++){const q=i/14*TAU;a(sph,[cos(q)*2.62,sin(q)*2.62,.18],AR0,[.12,.12,.12],2)}for(let i=0;i<7;i++){const q=i/7*TAU;a(box,[cos(q)*3.65,sin(q)*3.65,0],[0,0,q],[1.1,.14,.2],0)}},
  a=>{const{box,tor,cyl}=FL3;a(cyl,[0,0,-.1],[PI/2,0,0],[1.75,.3,1.75],1);for(let i=0;i<12;i++){const q=i/12*TAU;a(box,[cos(q)*1.35,sin(q)*1.35,.1],[0,0,q],[.7,.05,.06],2)}a(tor(1.85,.10,40),[0,0,.05],AR0,AR1,4)},
  // the globes: fire in a cage
  ...[0,1].map(()=>a=>{const{sph,tor,box}=FL3;a(sph,AR0,AR0,[.84,.84,.84],3);for(let i=0;i<6;i++)a(tor(.98,.055,26),AR0,[i*1.05,i*1.9,0],AR1,i%2?1:4);for(let i=0;i<26;i++){const y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),q=i*2.4;a(box,[cos(q)*r*.95,y*.95,sin(q)*r*.95],[-Math.asin(y),Math.atan2(cos(q),sin(q)),0],[.30,.10,.10],1)}})],
 pose(g,P,t,b,B,dt,L){const c=g.c=lerp(g.c||0,B.veil?1:0,1-Math.exp(-dt*2.6)),st=B.stage||1,S=(B.st||[]).filter(s=>!s.dead&&s.p>.2&&s.p<2.3),s=S[0];if(!g.sw){g.sw=buildNanites();g.add(g.sw)}
  const u=g.sw.u;u.uV.value=c;u.uDy.value=clamp(B.dying||0);u.uA.value=lerp(u.uA.value,s&&!B.veil?1:0,1-Math.exp(-dt*1.6));u.uAx.value=lerp(u.uAx.value,s?clamp((s.x??s.u)-(B.u||0),-1,1):0,1-Math.exp(-dt*1.6));
  g.scale.setScalar(!FLAT?1.12:1.25);g.position.y=.3*sin(t*.45)+.2;g.rotation.set(.12+.05*sin(t*.3),.24*sin(t*.21),.05*sin(t*.25)-(B.u||0)*.12);
  const sp=.22+.16*(st-1)+.5*c,A=g.a=(g.a||0)+dt*sp;for(const[i,k,y,z]of[[1,1,-1.35,.1],[2,-1.7,-1.35,.3],[3,2.4,-1.45,.35]]){P[i].rotation.set(-1.02,0,A*k);P[i].position.set(0,y,z)}
  for(const i of[0,1]){P[4+i].position.set(i?3.5:-3.5,2.5+.06*sin(t*1.3+i),.9);P[4+i].rotation.set(A*1.6,A*(i?-2.3:2.3),0);P[4+i].scale.setScalar(1+.05*b)}for(const l of L)l.material.uniforms.uk.value=.5+.4*b+.5*c},
 move:(B,ph)=>sin(ph*PI/20)*.26,
 armor(B,u){if(!B.veil)return 1.3;if(G.ph-(B.gave??-9)>2.2){B.gave=G.ph;strike(B,{u:clamp(u,-.95,.95),w:.12,warn:2.4,fly:.7,hold:.3,hue:.03,tall:1.8});pop(0,0,'SHE GIVES IT BACK',45)}return 0},
 step(B,dt,ph){const c=ph%26,v=ph>12&&c<7;if(v!=!!B.veil){B.veil=v;pop(0,0,v?'HOLD YOUR FIRE':'NOW, SHOOT',v?45:130)}},
 atk:[{n:'BENEDICTION',run(B,k){const n=3+Math.round(k);for(let i=0;i<n;i++)strike(B,{u:-.84+1.68*i/(n-1),w:.12,delay:i*.4,warn:3,fly:.8,hold:.4,hue:.03,tall:2.2});for(let i=0;i<n-1;i++)strike(B,{u:-.84+1.68*(i+.5)/(n-1),w:.12,delay:3+i*.4,warn:3,fly:.8,hold:.4,hue:.95,tall:2.2});return 8+n*.4}},
  {n:'THE SWARM CLOSES IN',run(B,k){const c=clamp(G.u+rnd(-.4,.4),-.45,.45);strike(B,{u:-.98,u1:c-.40,w:.15,warn:3.2,fly:.8,hold:2.6,hue:.03});strike(B,{u:.98,u1:c+.40,w:.15,warn:3.2,fly:.8,hold:2.6,hue:.03});return 8}},
  {n:'NANITE STORM',from:2,run(B,k){brood(B,3+B.stage);let g=G.u;for(let i=0;i<2;i++){g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7);strikeWall(B,g,.25,{kind:'wave',tall:1.8,delay:i*3,warn:3.2,hue:.95,hold:.3})}return 11}}]});

/* THE DROWNED HULL: a warship broken in two. What holds it together is alive, and it eats whatever gets past you. */
flagship({type:'wreck',name:'The Drowned Hull',line:'Whatever gets past you feeds it',wave:19,h:7.8,hp:1.25,hw:.72,breed:7,
 col:{a:[.13,.145,.15],b:[.21,.21,.19],l:[.75,1,.18],e:[.35,.75,.10],t:[.74,.62,.34],sc:1.3,win:.10,sway:.035},
 parts:[a=>{const{box,cyl,spk}=FL3;a(FLplate([[1.5,-2],[8,-2.3],[14,-1.2],[16.5,0],[14,1.2],[8,2.3],[1.5,2]],-1.5,1.4,.35),AR0);a(box,[6,1.9,0],AR0,[7.5,1,2.4],1);a(box,[10.2,-1.9,0],AR0,[5,.8,1.8],1);for(let i=0;i<6;i++)for(const s of[-1,1]){a(box,[3.5+i*1.9,.1,s*2.35],AR0,[1.3,1.1,.5],i%2);a(cyl,[3.8+i*1.9,.1,s*3],[PI/2,0,0],[.14,1.2,.14])}
    // torn ribs at the break
    for(let i=0;i<9;i++){const t=i/9*TAU;a(box,[1-.8*(i%3),cos(t)*1.6,sin(t)*2],[t*.3,0,.3*sin(i*3)],[2.4,.12,.3],1);a(spk,[.2,cos(t)*1.3,sin(t)*1.7],[0,0,PI/2+.3*sin(i*5)],[.12,2.6,.12],1)}},
  a=>{const{box,cyl,spk}=FL3;a(FLplate([[-1.5,-2.2],[-11,-2.6],[-13,-1.6],[-13,1.6],[-11,2.6],[-1.5,2.2]],-1.7,1.6,.35),AR0);a(box,[-8.6,2.9,0],AR0,[4,2.8,2.2],1);a(box,[-9.4,5,0],AR0,[2,1.6,1.5]);a(cyl,[-9.6,6.8,0],[0,0,.15],[.08,2.6,.08]);a(box,[-6,-2.1,0],AR0,[7,1,2.2],1);for(const[y,z]of[[.7,1.3],[.7,-1.3],[-.9,1.3],[-.9,-1.3]]){a(cyl,[-13.6,y,z],[0,0,PI/2],[.85,1.6,.85]);a(cyl,[-14.35,y,z],[0,0,PI/2],[.7,.2,.7],y>0&&z>0?3:1)}for(let i=0;i<9;i++){const t=i/9*TAU;a(box,[-1+.7*(i%3),cos(t)*1.7,sin(t)*2.1],[t*.3,0,.3*cos(i*3)],[2.6,.12,.3],1)}},
  // the growth
  a=>{for(const[x,y,z,r]of[[0,0,0,2.7],[-1.8,1.2,.6,1.9],[2,.9,.8,1.9],[.3,-1.7,.4,1.9],[-4,1.9,1,1.5],[4.4,1.6,1,1.3],[-7,3.2,1.1,1.5],[-10,1.2,1.4,1.4],[7.6,.6,1.7,1.1],[11,.7,.9,.9],[-5.6,-1.6,1.2,1.3],[.2,2.6,0,1.6]])a(FLblob(r),[x,y,z],[x,y,0],[1.15,1,1],5);
   for(let i=0;i<15;i++){const x=-11+i*1.55,s=i%2?1:-1,d=1+(i%4)*.5;a(FLtube([[x,s*1.2,1.4],[x+.8*sin(i),s*(2.6+d*.4),2.4],[x+1.6*sin(i*2),s*(4+d),2.2+cos(i)],[x+2.2*sin(i*2.6),s*(5.3+d*1.7),3.4+1.6*cos(i*2)]],u=>.42*(1-.86*u),16,6),AR0,AR0,AR1,5)}
   // roots over the hull
   for(let i=0;i<14;i++){const s=i%2?1:-1,l=5+(i%5)*1.9,y=1.7*cos(i*1.9),z=2.2+.5*sin(i);a(FLtube([[0,y*.6,z*.7],[s*l*.35,y+.6,z],[s*l*.7,y*.7-.2,z+.35],[s*l,y+.4,z]],u=>.30*(1-.75*u),16,5),AR0,AR0,AR1,5)}
   // sacs full of spores
   for(const[x,y,z,r]of[[-1.2,2.6,1.4,.75],[1.4,2.4,1.5,.6],[-3.5,.4,2.4,.65],[3.3,-.6,2.6,.7],[-7.5,4.4,1.4,.6],[8.4,1.6,1.9,.5],[-.3,-2.8,1.6,.8],[-10.4,2.4,2,.55],[5.6,2.4,1.7,.5]]){a(FL3.sph,[x,y,z],AR0,[r,r*1.15,r],2);a(FL3.tor(r*.98,.09,16),[x,y,z-.1],AR0,AR1,5)}
   // a mouth where the ship broke
   for(let i=0;i<16;i++){const t=i/16*TAU;a(FL3.spk,[cos(t)*1.35,sin(t)*1.35,2.75],[PI/2-sin(t)*.75,0,cos(t)*-.75+0],[.13,1.4,.13],1)}a(FL3.sph,[0,0,2.2],AR0,[1.2,1.2,.45],3)}],
 pose(g,P,t,b,B,dt){g.scale.setScalar(.98);g.rotation.set(.22+.05*sin(t*.4),-.38+.24*sin(t*.17),.10+.06*sin(t*.3));g.position.y=.4*sin(t*.5);const o=[.0,.0,.12,.22][B.stage||1];P[0].position.set(.9+2*o,-.3,0);P[1].position.set(-.9-2*o,-.3,0);P[0].rotation.set(.08*sin(t*.5),0,-.26-o+.03*sin(t*.9));P[1].rotation.set(-.08*sin(t*.4),0,.22+o+.03*cos(t*.8));const f=g.f=lerp(g.f||0,B.fed>0?1:0,1-Math.exp(-dt*5));P[2].scale.setScalar(1+.05*b+.12*f)},
 move:(B,ph)=>sin(ph*PI/18)*.3,
 step(B,dt){B.fed=max(0,(B.fed||0)-dt);if(B.dying||B.shift>0)return;const top=B.max*(1-(B.stage-1)/B.stages);for(const e of G.ents)if(!isPick(e)&&!e.f?.hard&&!e.dead&&e.z<.0&&!e.ate){e.ate=1;if(e.type=='rock')continue;B.hp=min(top,B.hp+B.max*.025);if(!(B.fed>0))pop(0,0,'IT FEEDS',80);B.fed=.8}},
 brood:B=>brood(B,2+B.stage),
 atk:[{n:'SPORE BURST',run(B,k){const n=3+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:lead(.25)+(i%2?.3:-.1),w:.17,delay:i*1.5,warn:2.8,fly:1,hold:.7,hue:.21,tall:1.5});return 4+n*1.5}},
  {n:'ROOTS',run(B,k){const s=random()<.5?-1:1;strike(B,{u:s*.95,u1:s*.1,w:.16,warn:3,fly:.9,hold:2.4,hue:.13});strike(B,{u:-s*.95,u1:-s*.62,w:.14,delay:1.8,warn:3,fly:.9,hold:1.6,hue:.23});return 8}},
  {n:'IT REMEMBERS THE GUNS',from:2,run(B,k){const n=6;for(let i=0;i<n;i++)strike(B,{u:(i%2?1:-1)*(.92-.16*i),w:.12,delay:i*.8,warn:2.8,fly:.6,hold:.3,hue:.06,tall:2});return 10}}]});

/* THE TIDE WALKER: a swimmer with a shell of bone. It lunges at you, and up close it is soft. */
flagship({type:'scourge',name:'The Tide Walker',line:'Up close it is soft. Hit it when it lunges',wave:22,h:8,hp:1.45,hw:.6,breed:8,glow:[[1.8,[0,.1,7.4],.8]],
 col:{a:[.66,.58,.46],b:[.34,.20,.15],l:[1,.50,.10],e:[1,.22,.08],t:[.62,.18,.12],sc:.5,win:0,pl:0,sway:.05},
 parts:[a=>{const{sph,spk,cone}=FL3;
   a(FLtube([[0,0,6.5],[0,.5,3],[0,.6,-2],[0,.1,-7],[0,-.5,-12]],u=>[.5,1.5,2.1,1.9,1.2,.5,.12][min(5,floor(u*6))]*(1-(u*6)%1)+[.5,1.5,2.1,1.9,1.2,.5,.12][min(6,floor(u*6)+1)]*((u*6)%1),30,12),AR0,AR0,[1.25,1,1],5);
   // the shell: plates of bone along the back, each with a horn
   for(let i=0;i<9;i++){const z=5-i*1.75,w=[1.6,2.4,3,3.1,2.9,2.4,1.9,1.3,.8][i],h=[1.1,1.7,2.3,2.5,2.3,1.9,1.4,1,.7][i];a(FLskin((u,v)=>{const t=(v-.5)*2.7,f=1+.16*u;return[sin(t)*w*f,cos(t)*h*f+.25*u-.05,z+.7-u*2.3+.5*abs(sin(t))]},8,16),AR0,AR0,AR1,i%2);a(spk,[0,h+.9,z-1],[-.75,0,0],[.26,2.2-.12*i,.26],1);for(const s of[-1,1])a(spk,[s*w*.86,h*.55,z-1],[-.7,0,-s*.95],[.18,1.7-.1*i,.18],1)}
   // head: a wedge of bone, four pairs of small burning eyes, and jaws
   a(FLplate([[-1.7,-1.6],[-1.2,1],[0,2.8],[1.2,1],[1.7,-1.6]],0,.8,.25),[0,.55,6.3],[.22,0,0]);for(let i=0;i<4;i++)for(const s of[-1,1])a(sph,[s*(.62+.22*i),.35-.05*i,7.7-.5*i],AR0,[.17-.02*i,.13,.17],2);a(sph,[0,-.35,7],AR0,[.7,.5,.6],3);
   for(const s of[-1,1])for(let i=0;i<3;i++)a(FLtube([[s*(.7+.3*i),-.2-.3*i,6.4],[s*(2+.5*i),-.6-.5*i,7.8],[s*(1.7+.4*i),-.9-.6*i,9.6],[s*.35,-1-.6*i,10.8-.7*i]],u=>.30*(1-.85*u),14,6),AR0,AR0,AR1,i%2);
   for(let i=0;i<12;i++){const t=i/12*TAU;a(spk,[cos(t)*.75,-.35+sin(t)*.55,7.4],[PI/2,0,0],[.06,.7,.06],0)}},
  // wings: long arms with skin between them, and hooks at the ends
  ...[-1,1].map(s=>a=>{const tip=[[13.5,2.6,5],[15,1.2,.5],[13,-.2,-4.5],[9.5,-1,-8.5]],r=[1.8,.6,1.5],arm=i=>[[r[0],r[1],r[2]-i*1.7],[4.6,2.4-.4*i,3.4-i*2.2],[9,3-.7*i,4.4-i*2.9],tip[i]].map(([x,y,z])=>[s*x,y,z]),c=[0,1,2,3].map(i=>new THREE.CatmullRomCurve3(arm(i).map(p=>V3(...p))));
   for(let i=0;i<4;i++){a(FLtube(arm(i),u=>.55*(1-.72*u),20,7),AR0,AR0,AR1,i%2);for(let j=1;j<6;j++){const p=c[i].getPointAt(j/6);a(FL3.spk,[p.x,p.y+.55,p.z],[-.5,0,-s*.5],[.15,1.1,.15],1)}const e=c[i].getPointAt(1);a(FL3.spk,[e.x+s*.4,e.y-.9,e.z+.5],[PI+.5,0,s*.4],[.24,2.6,.24],0);if(i<3)a(FLskin((u,v)=>{const p=c[i].getPointAt(u*.93),q=c[i+1].getPointAt(u*.93),k=v,d=1-.16*sin(PI*u);return[lerp(p.x,q.x,k),lerp(p.y,q.y,k)-.8*sin(PI*k)*u,lerp(p.z,q.z,k)]},14,6),AR0,AR0,AR1,5)}
   for(let j=0;j<6;j++){const p=c[1].getPointAt(.25+j*.12);a(FL3.sph,[p.x,p.y+.35,p.z-.7],AR0,[.17,.17,.17],2)}}),
  // the tail
  a=>{for(let i=0;i<11;i++){const t=i/11*TAU,c=cos(t),q=sin(t),l=1+.25*(i%4);a(FLtube([[c*.9,q*.7,-8],[c*2.2,q*1.6,-12],[c*3*l,q*2.6*l,-16],[c*4.6*l,q*3.6*l+1,-21-2*(i%3)]],u=>.34*(1-.88*u),18,5),AR0,AR0,AR1,i%3?5:0)}a(FL3.sph,[0,-.5,-11.6],AR0,[.6,.6,.6],3)}],
 pose(g,P,t,b,B,dt){const l=g.l=lerp(g.l||0,B.lunge?1:0,1-Math.exp(-dt*3));g.scale.setScalar(.94);g.rotation.set(.62+.08*sin(t*.5)-.3*l,.34*sin(t*.23)*(1-l),.14*sin(t*.37));g.position.y=.7*sin(t*.6);for(const i of[1,2]){const s=i==1?-1:1;P[i].rotation.set(0,-s*.34*l,s*(.17*sin(t*1.2)+.06*b+.25*l))}},
 move:(B,ph)=>B.lunge?B.lu:sin(ph*PI/12)*.45,armor:B=>B.lunge?2.2:.8,
 step(B,dt,ph){const c=ph%24,on=ph>14&&c<6&&!B.dying&&!(B.shift>0);if(on&&!B.lunge){B.lu=clamp(G.u,-.5,.5);pop(0,0,'IT LUNGES, FIRE',30);strike(B,{u:B.lu,w:.24,warn:3.2,fly:.7,hold:.5,hue:.07,tall:2.6})}B.lunge=on;B.vz=lerp(B.vz??.95,on?.66:.95,1-Math.exp(-dt*(on?2.6:1.6)));B.z=min(.95,B.vz)},
 atk:[{n:'SPINES',run(B,k){const g=clamp(G.u+rnd(-.4,.4),-.7,.7);MNshards(B,COLS.filter(u=>abs(u-g)>.30));strike(B,{u:lead(.2),w:.12,delay:3,warn:2.6,fly:.7,hold:.3,hue:.08});return 8}},
  {n:'WING BEAT',run(B,k){const n=2+Math.round(k);let s=random()<.5?-1:1;for(let i=0;i<n;i++){strike(B,{u:s*.55,w:.40,delay:i*3,warn:3.2,fly:.8,hold:.4,hue:.05,kind:'wave',tall:2});s=-s}return 5+n*3}},
  {n:'BURNING BILE',from:2,run(B,k){const s=random()<.5?-1:1;strike(B,{u:s*.9,u1:-s*.2,w:.15,warn:3,fly:.9,hold:2.8,hue:.09,tall:1.8});brood(B,3);return 9}}]});

/* Their fleets */
Object.assign(ESCORT,{
 mandate:[{a:[.32,.34,.37],b:[.19,.20,.23],l:[.25,.75,1],e:[1,.55,.15],t:[.5,.5,.5],sc:1.2,win:0,seam:.4},a=>{a(FLplate([[-.5,-2.6],[-.7,0],[0,3.4],[.7,0],[.5,-2.6]],-.25,.35,.1),AR0);a(FL3.sph,[0,.4,-.2],AR0,[.28,.2,.28],2);for(const s of[-1,1]){a(FLplate([[1,1.2],[2.4,-1.4],[2.5,-3],[1,-1.6]].map(([x,z])=>[s*x,z]),-.16,.2,.07),AR0);a(FLplate([[2.8,-1.4],[3.5,-3],[3.4,-4],[2.8,-3.2]].map(([x,z])=>[s*x,z]),-.12,.14,.05),AR0,AR0,AR1,1);a(FL3.box,[s*.85,0,-.8],AR0,[.08,.3,2.4],2);a(FL3.box,[s*1.7,0,-2.3],[0,s*.8,0],[.8,.2,.12],3)}}],
 uninvited:[{a:[.10,.04,.20],b:[.16,.10,.34],l:[.66,.32,1],e:[.3,.8,1],t:[.4,.3,.7],sc:1.4,win:0,seam:2.2},a=>{a(FL3.oct,AR0,AR0,[.45,.6,1.9],2);for(let i=0;i<5;i++){const t=i/5*TAU,c=cos(t),s=sin(t);a(FLtube([[c*.5,s*.5,-.6],[c*1.4,s*1.4,-.4],[c*1.7,s*1.7,1],[c*1.1,s*1.1,2.8]],u=>.24*(1-.8*u),10,4),AR0,AR0,AR1,i%2)}},18],
 queen:[{pl:.25,a:[.80,.76,.72],b:[.55,.50,.54],l:[1,.72,.32],e:[1,.45,.55],t:[.8,.55,.2],sc:.8,win:0,seam:.5},a=>{a(FL3.oct,AR0,AR0,[.42,.42,3]);a(FL3.tor(1.35,.07,30),[0,0,-.5],AR0,AR1,4);for(let i=0;i<6;i++){const t=i/6*TAU;a(FL3.spk,[cos(t)*.95,sin(t)*.95,-1],[-PI/2,0,0],[.15,2.8,.15],i%2);a(FL3.oct,[cos(t)*1.35,sin(t)*1.35,-.5],AR0,[.14,.14,.3],2)}a(FL3.sph,[0,0,.9],AR0,[.3,.3,.5],2)}],
 wreck:[{a:[.13,.145,.15],b:[.21,.21,.19],l:[.75,1,.18],e:[.35,.75,.10],t:[.74,.62,.34],sc:2,win:.1},a=>{a(FL3.box,[0,0,1.1],[.1,.1,.2],[.9,.7,2.4]);a(FL3.box,[.2,.1,-1.5],[-.1,-.2,-.2],[1,.8,1.7],1);a(FLblob(.95),[0,.1,-.2],AR0,AR1,5);a(FLblob(.6),[-.4,.5,.9],AR0,AR1,5);for(let i=0;i<6;i++){const t=i/6*TAU;a(FLtube([[cos(t)*.6,sin(t)*.6,0],[cos(t)*1.4,sin(t)*1.4,.2],[cos(t)*2,sin(t)*2,1.2]],u=>.17*(1-.8*u),8,5),AR0,AR0,AR1,5)}a(FL3.sph,[.3,.7,-.1],AR0,[.3,.3,.3],2)},20],
 scourge:[{pl:0,a:[.62,.54,.42],b:[.34,.20,.15],l:[1,.5,.1],e:[1,.22,.08],t:[.62,.18,.12],sc:.8,win:0},a=>{a(FLtube([[0,0,2.6],[0,.2,1],[0,.1,-1],[0,-.1,-3.4]],u=>.62*sin(PI*min(1,u*.85+.12)),14,8),AR0,AR0,AR1,5);for(let i=0;i<4;i++){a(FL3.sph,[0,.35,1.5-i*.95],[-.3,0,0],[.72-.1*i,.42,.62],i%2);a(FL3.spk,[0,.95,1.2-i*.95],[-.8,0,0],[.11,.9,.11],1)}for(const s of[-1,1]){a(FLskin((u,v)=>[s*(.3+2.7*u),.7*sin(PI*u*.8),.9-u*1.2-(1-u*.7)*v*1.9],8,4),AR0,AR0,AR1,5);a(FLtube([[s*.3,0,.9],[s*1.5,.8,.8],[s*3.1,.3,.2]],u=>.16*(1-.6*u),10,5),AR0,AR0,AR1,0);a(FLtube([[s*.3,-.1,2.3],[s*.9,-.3,3],[s*.2,-.4,3.8]],u=>.12*(1-.8*u),8,5),AR0,AR0,AR1,1);a(FL3.sph,[s*.25,.15,2.5],AR0,[.11,.09,.11],2)}},20]});
