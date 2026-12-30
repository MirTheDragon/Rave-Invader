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
const ARslab=(s,k,y0,y1,d=0)=>{const x0=2.9+k*4.3+d,x1=x0+3.7-2*d,f=x=>8.5-1.05*x-d,b=x=>-3.2-.62*x+(k==2?1.6:0)+d;return FLplate([[s*x0,f(x0)],[s*x1,f(x1)+(k==2?1.5:0)],[s*(x1+.5),(f(x1)+b(x1))/2],[s*x1,b(x1)],[s*x0,b(x0)]],y0,y1,.16)};
flagship({type:'mandate',name:'The Mandate',line:'Shoot the side without the light wall',wave:10,h:8.4,hp:1.45,hw:.75,glow:[[2.6,[0,1.6,1.4],1.1]],
 col:{a:[.30,.32,.35],b:[.17,.185,.21],l:[.25,.75,1],e:[1,.55,.15],t:[.50,.50,.50],sc:.55,win:0,seam:.35},
 parts:[a=>{const{box,oct,sph,cyl}=FL3;a(FLplate([[-1.4,-9],[-2.3,0],[-.5,11.5],[.5,11.5],[2.3,0],[1.4,-9]],-.9,1,.3),AR0);a(FLplate([[-.9,-7],[-1.4,0],[0,8],[1.4,0],[.9,-7]],1.25,2.1,.2),AR0,AR0,AR1,1);a(sph,[0,1.7,1.4],AR0,[1,1,1],2);
    for(let i=0;i<7;i++)a(box,[0,2.15,-6.4+i*.95],AR0,[1.5-.06*i,.12,.22],2);for(const s of[-1,1]){a(box,[s*1.95,1.05,-3.6],[0,s*-.09,0],[.14,.14,8],2);a(box,[s*.75,-.1,-9.2],AR0,[.8,.9,.5],3)}for(let i=0;i<5;i++)a(box,[0,.05,9-i*1.5],AR0,[.5+.3*i,2,.12],i%2?2:4)},
  // the wings: three slabs on each side
  ...[0,1,2].flatMap(k=>[-1,1].map(s=>a=>{const h=[1.0,.8,.6][k],x=4.6+k*4.3;a(ARslab(s,k,-h,h),AR0);a(ARslab(s,k,h+.12,h+.42,.6),AR0,AR0,AR1,1);a(ARslab(s,k,-h-.5,-h-.1,.7),AR0,AR0,AR1,1);
    a(FL3.box,[s*(x-1.75),0,2.7-.84*x],AR0,[.10,h*1.1,9-1.6*k],2);for(let i=0;i<3;i++)a(FL3.box,[s*(x-.8+i*.8),h+.5,3.4-.95*x-i*.3],[0,s*.75,0],[.10,.10,3.4-.5*k],2);a(FL3.box,[s*x,0,-3.4-.62*x+(k==2?1.6:0)],[0,s*.55,0],[2,h,.3],3)})),
  // the blades above and below
  a=>{a(FLplate([[1,-6.5],[8.6,-9.5],[7.4,-5],[3.2,1.8],[1,3]],-.5,.5,.2),AR0,[0,0,PI/2]);a(FLplate([[2,-5.6],[7.6,-8.2],[6.6,-5],[3,.6]],-.72,.72,.1),AR0,[0,0,PI/2],AR1,1);a(FL3.box,[0,4.6,-3.4],[-.98,0,0],[1.5,.14,7],2)},
  a=>{a(FLplate([[1,-6],[6.6,-8],[5,-2],[2.4,2.4],[1,3]],-.4,.4,.2),AR0,[0,0,-PI/2]);a(FL3.box,[0,-3.6,-2.6],[.9,0,0],[1.1,.14,5],2)}],
 pose(g,P,t,b,B,dt){const o=B.op=lerp(B.op??.1,[.2,.2,.9,1.7][B.stage||1],1-Math.exp(-dt*2)),q=o*(1+.3*b);g.rotation.set(.50+.07*sin(t*.3),.30*sin(t*.17),.08*sin(t*.23));g.position.y=.4*sin(t*.4)-.3;
  for(let i=1;i<7;i++){const s=i%2?-1:1,k=(i-1)>>1;P[i].position.set(s*(k+1)*q*.75,sin(t*.8+k*1.2)*.22*(1+o),-(k+1)*q*.3);P[i].rotation.z=s*.05*o*sin(t*.5+k)}P[7].position.y=.5+q*1.1;P[8].position.y=-.4-q*.9;
  if(!g.pan){const u={uk:{value:0},uh:{value:0}};g.pan=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...common(),...u},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;uniform float uk,uh,uT,uBeat;void main(){vec2 p=(q-.5)*vec2(15.,12.);p.x+=p.y*.35;vec2 g=abs(fract(p/vec2(3.,2.))-.5);float e=smoothstep(.44,.5,max(g.x,g.y)),o=smoothstep(.0,.03,min(min(q.x,1.-q.x),min(q.y,1.-q.y))),r=smoothstep(.5,.46,abs(q.x-.5))*smoothstep(.5,.46,abs(q.y-.5)),w=smoothstep(.10,0.,abs(q.y-fract(uT*.5)));vec3 c=(vec3(.2,.65,1.)*(.13+.5*e+.35*w+.5*uh)+vec3(1.,.6,.2)*(1.-o)*1.2)*r*uk*(.75+.35*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));g.pan.u=u;g.pan.renderOrder=2.2;g.pan.frustumCulled=false;g.add(g.pan)}
  const s=B.side||0;g.sx=lerp(g.sx??s,s,1-Math.exp(-dt*5));const p=g.pan;p.visible=!B.dying&&!!s;p.position.set(g.sx*9,1,9);p.rotation.y=g.sx*.35;p.scale.set(15,10.5,1);p.u.uk.value=min(1,abs(g.sx));p.u.uh.value=clamp(B.ping||0)},
 move:()=>0,armor:(B,u)=>B.side&&u*B.side>.04?.08:1.3,
 step(B,dt,ph){const s=ph<6?0:floor((ph-6)/14)%2?1:-1;if(s!=(B.side||0)){B.side=s;if(s)pop(0,0,s>0?'LIGHT WALL RIGHT, GO LEFT':'LIGHT WALL LEFT, GO RIGHT',200)}},
 atk:[{n:'JUDGEMENT',run(B,k){const n=2+Math.round(k);let g=rnd(-.6,.6);for(let i=0;i<n;i++){strikeWall(B,g,.24,{tall:2.4,delay:i*2.8,warn:3,hue:i%2?.08:.56,hold:.3});g=clamp(g+(random()<.5?-1:1)*rnd(.35,.6),-.75,.75)}return 5+n*2.8}},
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
 pose(g,P,t,b,B,dt){const r=B.real??1;g.k??=[.3,1,.3];g.position.set(0,.4*sin(t*.5),0);P.forEach((o,i)=>{const x=(i-1)*12.5,k=g.k[i]=lerp(g.k[i],i==r?1.05:.17,1-Math.exp(-dt*6));o.position.set(x*(H>W?.72:1)+.5*sin(t*.7+i*2),.8*sin(t*.6+i*2.1)+(i==1?.8:0),i==1?0:-3);o.rotation.set(.18*sin(t*.4+i),.35*sin(t*.33+i*2),t*(i%2?-.13:.11)+i);o.scale.setScalar((.78+.14*k)*(1+.05*b*k));o.material.uniforms.uk.value=k*(B.shift>0?.6+.4*sin(T*40+i*2):1)})},
 move:()=>0,armor:(B,u)=>abs(u-((B.real??1)-1)*.62)<.33?1.5:.06,
 step(B,dt,ph){const n=floor(ph/[12,12,9,7][B.stage]);if(n!=B.sw){B.sw=n;if(n){B.real=((B.real??1)+(random()<.5?1:2))%3;flare((B.real-1)*.62,B.z,275,5,.5)}}},
 atk:[{n:'IT REACHES THROUGH',run(B,k){const n=3+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:clamp((i%3-1)*.62+rnd(-.12,.12),-.9,.9),w:.18,delay:i*1.4,warn:2.8,fly:.6,hold:.4,hue:.76,tall:2.2});return 4+n*1.4}},
  {n:'MIRRORED',run(B,k){const u=clamp(abs(G.u),.15,.85);for(const s of[-1,1])strike(B,{u:s*u,u1:s*clamp(u+(u>.5?-.45:.4),.1,.95),w:.13,warn:3,fly:.6,hold:2,hue:s>0?.74:.55,tall:1.8});return 7}},
  {n:'THE DOOR OPENS',from:2,run(B,k){const g=rnd(-.6,.6);strikeWall(B,g,.24,{kind:'wave',tall:2.6,warn:3.4,hue:.78,hold:.35});strikeWall(B,clamp(-g,-.6,.6),.24,{kind:'wave',tall:2.6,delay:3.2,warn:3,hue:.55,hold:.35});brood(B,2);return 10}}]});

/* MOTHER OF MERCY: when she folds her gown, stop shooting. She gives back what she is given. */
const ARpetal=k=>FLskin((u,v)=>{const x=(v-.5)*2,w=(k?.75:1.05)*(.42+1.25*sin(PI*min(1,u*.72+.05)))*(1-u**6*.92);return[x*w,-u*10.2+.25*x*x*u,.5+2.9*Math.pow(u,.75)+1.2*u*u*u-.42*x*x*w+(k?.35:0)]},22,8);
flagship({type:'queen',name:'Mother of Mercy',line:'When her gown closes, hold your fire',wave:15,h:9.6,hp:1.75,hw:.6,grow:.05,glow:[[2,[0,1.2,.6],.9]],
 col:{pl:.25,a:[.98,.93,.90],b:[.62,.54,.62],l:[1,.70,.30],e:[1,.45,.55],t:[.80,.55,.20],sc:.42,win:0,seam:.5},
 parts:[a=>{const{box,sph,cyl,cone,spk,oct,tor}=FL3;
   a(FLskin((u,v)=>{const t=v*TAU,y=lerp(-1,5.2,u),r=lerp(1.0,.62,mgS(u*3))+.85*Math.exp(-(((u-.66)/.16)**2))-.35*mgS((u-.8)*5);return[cos(t)*r*1.15,y,sin(t)*r*.8]},24,18),AR0);
   a(sph,[0,6.5,.15],AR0,[.95,1.4,.9],4);a(FLskin((u,v)=>{const t=(v-.5)*2.7,y=(u-.5)*2.9;return[sin(t)*1.0*cos(y*.62),6.5+y,.18+cos(t)*.98*cos(y*.55)]},12,12),AR0);a(box,[0,6.45,1.2],AR0,[.07,1.7,.10],2);for(const s of[-1,1])a(box,[s*.4,6.75,1.06],[0,s*.4,s*.18],[.40,.055,.08],2);
   a(oct,[0,3.2,.85],AR0,[.35,.55,.25],2);for(let i=0;i<5;i++)a(tor(.72+.10*i,.06,26),[0,.5-.32*i,0],[PI/2,0,0],[1.15,.85,1],4);
   // two halos behind the head, and the rays between them
   for(const[r,w]of[[3.6,.13],[4.7,.08],[6.3,.05]])a(tor(r,w,70),[0,6.4,-1],AR0,AR1,4);for(let i=0;i<36;i++){const t=i/36*TAU,l=i%3?1.1:3.2;a(spk,[cos(t)*(4.7+l/2),6.4+sin(t)*(4.7+l/2),-1],[0,0,t-PI/2],[i%3?.09:.16,l,.09],i%3?4:0);if(i%3==0)a(oct,[cos(t)*4.15,6.4+sin(t)*4.15,-1],[0,0,t],[.36,.13,.13],2)}
   // open arms, with long fingers
   for(const s of[-1,1]){a(FLtube([[s*1.3,4.2,0],[s*3.3,3.3,.7],[s*5.3,2.6,2],[s*7,3.5,3.4]],u=>.36*(1-.62*u),18,8),AR0);for(const[x,y,z]of[[2.4,3.75,.35],[4.3,2.9,1.3],[6,2.85,2.6]])a(sph,[s*x,y,z],AR0,[.36,.36,.36],4);for(let i=0;i<5;i++)a(FLtube([[s*7,3.5,3.4],[s*(7.5+.18*i),4.0+.25*i-.3,3.8],[s*(7.5+.36*i),4.7+.35*i-.9,4.4+.1*i],[s*(7.2+.45*i),5.2+.35*i-1.2,5.1]],u=>.11*(1-.8*u),10,5),AR0,AR0,AR1,i%2?4:0);
    a(FLplate([[1,-.6],[3,-1.3],[1.6,1]].map(([x,z])=>[s*x,z]),4.3,4.65,.1),AR0)}},
  ...Array.from({length:12},(_,i)=>a=>{const k=i%2;a(ARpetal(k),AR0,AR0,AR1,k);for(const s of k?[0]:[-1,1]){const w=u=>(.42+1.25*sin(PI*min(1,u*.72+.05)))*(1-u**6*.92);a(FLtube([.02,.25,.5,.75,.93].map(u=>[s*w(u)*1.05,-u*10.2+.25*u*s*s,.56+2.9*Math.pow(u,.75)+1.2*u*u*u-.42*s*s*w(u)+(k?.38:.04)]),()=>k?.05:.075,22,4),AR0,AR0,AR1,k?2:4)}a(FL3.oct,[0,-9.9,4.6],AR0,[.12,.5,.12],2)})],
 pose(g,P,t,b,B,dt){const c=g.c=lerp(g.c||0,B.veil?1:0,1-Math.exp(-dt*3.5));g.scale.setScalar(1.12);g.position.y=.3*sin(t*.45)-.2;g.rotation.set(.10+.05*sin(t*.3),.28*sin(t*.21),.05*sin(t*.25));
  const o=[.42,.42,.62,.85][B.stage||1]+.07*b;for(let i=0;i<12;i++){const p=P[i+1];p.rotation.order='YXZ';p.rotation.y=i/12*TAU+t*.10+c*.8;p.rotation.x=lerp(-o-.06*sin(t*.9+i),.20,c);p.position.y=-.3;p.scale.set(1,1-.06*c,1)}},
 move:(B,ph)=>sin(ph*PI/20)*.26,
 armor(B,u){if(!B.veil)return 1.3;if(G.ph-(B.gave??-9)>2.2){B.gave=G.ph;strike(B,{u:clamp(u,-.95,.95),w:.12,warn:2.4,fly:.7,hold:.3,hue:.12,tall:1.8});pop(0,0,'SHE GIVES IT BACK',45)}return 0},
 step(B,dt,ph){const c=ph%26,v=ph>12&&c<7;if(v!=!!B.veil){B.veil=v;pop(0,0,v?'HOLD YOUR FIRE':'NOW, SHOOT',v?45:130)}},
 atk:[{n:'BENEDICTION',run(B,k){const n=3+Math.round(k);for(let i=0;i<n;i++)strike(B,{u:-.84+1.68*i/(n-1),w:.12,delay:i*.4,warn:3,fly:.8,hold:.4,hue:.12,tall:2.2});for(let i=0;i<n-1;i++)strike(B,{u:-.84+1.68*(i+.5)/(n-1),w:.12,delay:3+i*.4,warn:3,fly:.8,hold:.4,hue:.95,tall:2.2});return 8+n*.4}},
  {n:'HER ARMS CLOSE',run(B,k){const c=clamp(G.u+rnd(-.4,.4),-.45,.45);strike(B,{u:-.98,u1:c-.40,w:.15,warn:3.2,fly:.8,hold:2.6,hue:.12});strike(B,{u:.98,u1:c+.40,w:.15,warn:3.2,fly:.8,hold:2.6,hue:.12});return 8}},
  {n:'DUST OF ANGELS',from:2,run(B,k){brood(B,3+B.stage);let g=G.u;for(let i=0;i<2;i++){g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7);strikeWall(B,g,.25,{kind:'wave',tall:1.8,delay:i*3,warn:3.2,hue:.95,hold:.3})}return 11}}]});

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
