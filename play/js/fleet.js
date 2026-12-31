/* ---------- THE FLEETS ----------
   Five warships that come as bosses. The hulls are put together from simple solids (dyKit in dyson.js); one shader plates, lights, scars and
   burns them all. The hive ship is alive and comes from the monster kit instead.
   Kinds of surface (aG): 0 hull, 1 second hull colour, 2 light, 3 engine, 4 trim. */
const FLF=GLWIN+`varying vec3 vO,vN,vW;varying float vG;uniform vec3 uA,uB,uL1,uE,uTr;uniform float uPl,uSc,uWin,uSeam,uSt,uDy,uT,uBeat,uBass,uFl,uLw,uDay;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 q=vec4(i.xy,i.z,0.);float a=h2(q.xy+q.z*17.3),b=h2(q.xy+vec2(1.,0.)+q.z*17.3),c=h2(q.xy+vec2(0.,1.)+q.z*17.3),d=h2(q.xy+1.+q.z*17.3);float z=q.z+1.;float e=h2(q.xy+z*17.3),g=h2(q.xy+vec2(1.,0.)+z*17.3),h=h2(q.xy+vec2(0.,1.)+z*17.3),k=h2(q.xy+1.+z*17.3);return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,g,f.x),mix(h,k,f.x),f.y),f.z);}
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 on=abs(normalize(cross(dFdx(vO),dFdy(vO))));vec2 p=on.y>on.x&&on.y>on.z?vO.xz:on.x>on.z?vO.zy:vO.xy;p*=uSc;
 float noi=n3(vO*.55)*.6+n3(vO*1.7)*.4;if(uDy>0.&&noi<uDy*1.15)discard;
 // plates in two sizes, with seams between them
 vec2 g=p*.55;float ro=floor(g.y);g.x+=h2(vec2(ro,3.))*7.;vec2 id=floor(g),f=abs(fract(g)-.5);float px=length(fwidth(p)),fine=smoothstep(1.1,.35,px),sh=h2(id),seam=smoothstep(.44,.49,max(f.x,f.y));
 vec2 id2=floor(p*2.),f2=abs(fract(p*2.)-.5);float sh2=h2(id2+9.);seam=max(seam,smoothstep(.42,.49,max(f2.x,f2.y))*.5*step(.5,sh))*fine;
 seam*=uPl;fine*=uPl;vec3 base=vG<.5?uA:vG<1.5?uB:uTr;if(uPl<.9){float s=n3(vO*2.1)*.6+n3(vO*vec3(9.,9.,2.))*.4;base*=uPl>.1?.92+.16*s:.62+.75*s;}base*=.62+.5*sh*fine+.22*sh2*fine;
 vec3 key=normalize(vec3(-.45,.8,.55)),back=normalize(vec3(.6,.25,-.7));float d=max(dot(n,key),0.),sp=pow(max(dot(reflect(-key,n),v),0.),vG>3.5?26.:12.),rim=pow(1.-max(dot(n,v),0.),3.);
 vec3 c=base*(.13+1.05*d+.35*max(-n.y,0.)*uBeat)*(1.-.55*seam)+vec3(.7)*sp*(vG>3.5?.6:.16)+uL1*rim*(.35+.3*uBeat)+uL1*max(dot(n,back),0.)*.16;
 if(vG<1.5){float w=step(1.-uWin,h2(id2+31.))*step(max(f2.x,f2.y),.22)*fine;c=mix(c,mix(uL1,vec3(1.),.45)*(.55+.45*step(.4,fract(h2(id2)*9.+uT*.15))),w);c+=uL1*uSeam*seam*(.35+.65*smoothstep(.55,1.,sin(p.x*.35+p.y*.5-uT*2.6+sh*3.)))*(.6+.7*uBeat);}
 if(vG<1.5&&uLw>0.)c=c*(1.-.42*smoothstep(.25,.5,dot(base,vec3(.33))))+(1.+.6*smoothstep(.25,.5,dot(base,vec3(.33))))*windows(p*uLw+dot(floor(n*1.5+.5),vec3(3.1,7.7,5.3)),floor(vG+.5)*3.+2.,uL1,uBeat)*(1.-.7*seam)*.95;
 if(vG>1.5&&vG<2.5)c=mix(uL1,vec3(1.),.25+.3*uBeat)*(.75+.35*uBeat+.12*sin(uT*9.+vO.x+vO.z));
 if(vG>2.5&&vG<3.5)c=mix(uE,vec3(1.),.35)*(.85+.3*uBass);
 // flesh: no plates, but folds, veins and a wet shine
 if(vG>4.5){float a=n3(vO*1.3),b2=n3(vO*3.7+4.),ve=smoothstep(.10,.0,abs(n3(vO*.9+vec3(0.,0.,uT*.05))-.5));vec3 fl=mix(uTr*.35,uTr,a)*(.55+.7*b2);c=fl*(.16+.95*d)+vec3(.9,1.,.85)*pow(max(dot(reflect(-key,n),v),0.),20.)*.4*b2+uE*(ve*(.16+.34*uBeat)+rim*.3)+uL1*smoothstep(.66,.78,n3(vO*2.1+9.))*(.35+.6*uBeat);}
 // wounds: the hull glows where it has been shot open, more with every stage
 float hurt=smoothstep(.50-.13*uSt,.34-.13*uSt,noi)*step(.5,uSt);c=mix(c,vec3(1.,.34,.06)*(.25+1.1*smoothstep(.4,.75,n3(vO*2.3+vec3(0.,uT*.7,0.)))),hurt*.8*step(vG,1.5));
 if(uDy>0.)c+=vec3(1.,.55,.15)*smoothstep(uDy*1.15+.10,uDy*1.15,noi)*2.;
 c+=vec3(.5)*uFl;
 // out in the open under a high sun: plain daylight, and the haze of the coast with distance
 if(uDay>0.){vec3 e=vG>1.5&&vG<3.5?c:base*(vec3(.42,.52,.66)*(.75+.35*n.y)+vec3(1.45,1.36,1.18)*d)*(1.-.4*seam)+vec3(.5)*sp*.4;float D=length(cameraPosition-vW);c=mix(c,mix(e,vec3(.70,.82,.91),1.-exp(-D*D*1.6e-6)),uDay);}
 gl_FragColor=vec4(c,1.);}`;
// The hull material. C: a, b hull colours, l light, e engines, t trim, sc plate size, win windows, seam light in the seams. vs: another vertex shader.
const FLV=`attribute float aG;varying vec3 vO,vN,vW;varying float vG;`;
function flMat(C,vs,more={}){const V=a=>({value:V3(...a)}),u={uA:V(C.a),uB:V(C.b),uL1:V(C.l),uE:V(C.e||C.l),uTr:V(C.t||[.5,.4,.25]),uSc:{value:C.sc||1},uWin:{value:C.win??.2},uSeam:{value:C.seam||0},uSt:{value:0},uDy:{value:0},uFl:{value:0},uSway:{value:C.sway||0},uPl:{value:C.pl??1},uLw:{value:C.lw??1},uDay:{value:0},...more};
 return[mat({side:THREE.DoubleSide,uniforms:{...common(),...u},vertexShader:FLV+(vs||`uniform float uSway,uT;void main(){vO=position;vG=aG;vec3 p=position;float q=max(0.,length(p)-4.)*uSway;p+=vec3(sin(uT*1.1+p.z*.4+p.x*.3),cos(uT*.9+p.z*.35+p.x*.4),sin(uT*.8+p.y*.5)*.6)*q;if(aG>4.5)p+=normal*.09*sin(uT*2.3+position.x*1.7+position.y*2.3+position.z);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`),fragmentShader:FLF}),u]}
/* flagship(d): a titan made of hull parts. col: colours of the shader. parts: [callback for dyKit, ...]; pose(g,meshes,t,b,B,dt) moves them. glow: [radius, place] soft light. */
function flagship(d){titan({beat:escortBeat,h:9,vz:.95,steady:.75,hw:.62,grow:.15,...d,build:()=>{
 const out=new THREE.Group(),g=new THREE.Group();out.add(g);const [m,u]=flMat(d.col);
 const more=[],P=d.parts.map((f,i)=>{let mm=m;if(d.mat){const q=d.mat(d.col,i);mm=q[0];more.push(q[1])}const o=new THREE.Mesh(dyKit(f),mm);o.frustumCulled=false;g.add(o);return o}),L=(d.glow||[]).map(([r,p,k=1])=>{const o=new THREE.Mesh(FLball,mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...common(),uL1:u.uL1,uk:{value:k}},vertexShader:`varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vN,vW;uniform vec3 uL1;uniform float uk,uBeat;void main(){float m=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);vec3 c=(uL1*pow(m,3.)*.6+vec3(1.)*pow(m,14.)*.6)*uk*(.7+.5*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));o.position.set(...p);o.scale.setScalar(r);o.frustumCulled=false;o.renderOrder=2;g.add(o);return o});let lt=T;
 return{obj:out,update(t,b,hue,hurt,B){B??={t:9,st:[],stage:1,dying:0};const dt=clamp(T-lt,0,.1),dy=clamp(B.dying||0);lt=T;u.uDy.value=dy;u.uFl.value=hurt*.10;u.uSt.value=lerp(u.uSt.value,(B.stage||1)-1,1-Math.exp(-dt*2));if(B.wild){const h=T*.05;u.uL1.value.set(...[0,.667,.333].map(o=>clamp(abs(((h+o)%1)*6-3)-1)))}
  for(const q of more){q.uDy.value=dy;q.uFl.value=u.uFl.value;q.uL1.value.copy(u.uL1.value)}for(const o of L)o.visible=dy<.5&&!B.two;d.pose(g,P,t,b,B,dt,L);if(B.shift>0){g.rotation.z+=.05*sin(B.shift*44)}}}}})}
const FLball=new THREE.SphereGeometry(1,28,18),FL3={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,8),spk:new THREE.ConeGeometry(1,1,5),oct:new THREE.OctahedronGeometry(1,0),sph:new THREE.SphereGeometry(1,16,10),tor:(r,t,n=40,a=TAU)=>new THREE.TorusGeometry(r,t,6,n,a)};
// A flat plate from an outline [[x,z],...]: thick in the middle, sharp at the rim. y0, y1: the bevelled faces.
function FLplate(pts,y0,y1,inset=.12){const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));const g=new THREE.ExtrudeGeometry(s,{depth:max(.01,y1-y0-2*inset),bevelEnabled:true,bevelThickness:inset,bevelSize:inset*2.2,bevelSegments:1,curveSegments:4});g.rotateX(-PI/2);g.translate(0,y0+inset,0);return g}

/* THE SUM: a cube of cubes, and it learns. Guns that keep firing down one lane do less and less; a new lane surprises it again. */
flagship({type:'cube',name:'The Sum',line:'It learns your lane. Keep changing it',wave:5,h:8.8,hp:1.4,hw:.5,hw2:.24,glow:[[5.2,[0,0,0]]],
 move:(B,ph)=>B.born?.72*sin(ph*PI/5)*cos(ph*PI/13)+.2*sin(ph*PI/2)*(floor(ph/4)%2):sin(ph*PI/16)*.35,
 col:{a:[.105,.125,.12],b:[.19,.21,.19],l:[.22,1,.38],t:[.30,.34,.30],sc:1.5,win:.08,seam:.55},
 parts:[...Array.from({length:8},()=>a=>{const s=5.6,{box,cyl,oct}=FL3;a(box,[0,0,0],[0,0,0],[s,s,s]);
   for(let f=0;f<6;f++){const ax=f>>1,sg=f%2?1:-1,at=(x,y,o)=>{const p=[x,y];p.splice(ax,0,sg*(s/2+o));return p},sz=(w,h,o)=>{const p=[w,h];p.splice(ax,0,o);return p};
    for(let i=0;i<17;i++){const w=rnd(.4,2.2),h=rnd(.3,1.5),o=rnd(.12,.55),x=rnd(-1,1)*(s-w)/2,y=rnd(-1,1)*(s-h)/2;a(box,at(x,y,o/2),[0,0,0],sz(w,h,o),i%3?0:1)}
    for(let i=0;i<5;i++){const L=rnd(1.5,s*.95),x=rnd(-.5,.5)*(s-.4),r=rnd(.07,.17),up=random()<.5,y=rnd(-1,1)*(s-L)/2;a(box,up?at(x,y,.62):at(y,x,.62),[0,0,0],up?sz(r*2,L,r*2):sz(L,r*2,r*2),i%2?4:1)}
    for(let i=0;i<4;i++)a(box,at(rnd(-.42,.42)*s,rnd(-.42,.42)*s,.3),[0,0,0],sz(rnd(.12,.9),.14,.6),2)}}),
  a=>{a(FL3.oct,[0,0,0],[0,0,0],[1.7,1.7,1.7],2);for(let i=0;i<3;i++)a(FL3.tor(2.5+.5*i,.10,30),[0,0,0],[i,i*1.3,0],[1,1,1],4)},
  // The Remainder: a small armoured sphere, plate by plate, with a lit eye that looks at the ship, and two rings that turn round it
  a=>{const N=150;a(FL3.sph,[0,0,0],[0,0,0],[2.0,2.0,2.0],1);for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),q=i*2.39996,x=cos(q)*r,z=sin(q)*r;if(z>.86)continue;const R=2.12+.16*(i*7%5)/5;a(FL3.box,[x*R,y*R,z*R],[-Math.asin(y),Math.atan2(x,z),0],[.42+.22*(i%3),.34+.16*(i*5%4)/2,.30],i%9==0?2:i%4?0:1)}
   a(FL3.tor(.98,.16,30),[0,0,2.02],[0,0,0],[1,1,1],4);a(FL3.tor(.62,.07,30),[0,0,2.2],[0,0,0],[1,1,1],2);a(FL3.sph,[0,0,1.85],[0,0,0],[.46,.46,.42],2);for(let i=0;i<8;i++){const t=i/8*TAU;a(FL3.box,[cos(t)*.98,sin(t)*.98,2.12],[0,0,t],[.34,.12,.22],1)}},
  a=>{a(FL3.tor(3.3,.10,60),[0,0,0],[0,0,0],[1,1,1],4);for(let i=0;i<12;i++){const t=i/12*TAU;a(FL3.box,[cos(t)*3.3,sin(t)*3.3,0],[0,0,t],[.34,.7,.5],i%3?0:2)}},
  a=>{a(FL3.tor(4.1,.07,60),[0,0,0],[0,0,0],[1,1,1],2);for(let i=0;i<6;i++){const t=i/6*TAU;a(FL3.spk,[cos(t)*4.1,sin(t)*4.1,0],[0,0,t-PI/2],[.16,1.1,.16],4)}}],
 pose(g,P,t,b,B,dt,L){const X=B.born?clamp((B.asc-.62)/.38):0,S=B.two?B.asc<.62?.45:1:0,big=B.born?mgS(X)*(1-clamp((B.dying||0)*1.2)):0;
  // the cubes are blown away and burn up, and what was inside them comes forward
  P[9].visible=P[10].visible=P[11].visible=S>.9;P[8].visible=S<.9;g.position.set(0,B.born?-3.2*big+.35*sin(t*2.3):0,0);
  if(B.born){B.vz=lerp(B.vz??.95,.62,1-Math.exp(-dt*2));g.rotation.set(.12*sin(t*1.7),.22*sin(t*1.3)-B.u*.2,-.25*(B.u-(B.pu??B.u))*20*.2);B.pu=lerp(B.pu??B.u,B.u,1-Math.exp(-dt*5));P[9].scale.setScalar(max(.01,1.35*big*(1+.05*b)));P[10].scale.setScalar(max(.01,1.3*big*(1+.08*b)));P[11].scale.setScalar(max(.01,1.3*big));P[10].rotation.set(t*1.9,t*1.1,0);P[11].rotation.set(1.2+.4*sin(t*.7),t*-1.6,t);
   for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1],r=5+46*X;P[i].visible=X<1;P[i].position.set(s[0]*r,s[1]*r*.8,s[2]*r*.5);P[i].scale.setScalar(max(.01,1-X));P[i].rotation.set(X*4+i,X*3,i)}return}
  for(let i=0;i<8;i++){P[i].visible=true;P[i].scale.setScalar(1)}B.vz=null;const st=B.stage||1,o=lerp(B.op??.1,[.12,.12,1.1,2.4][st],1-Math.exp(-dt*2));B.op=o;g.rotation.set(.5+.12*sin(t*.31),t*.16,.22*sin(t*.23));
  for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1],r=2.86+o*(1+.35*b)+.10*b;P[i].position.set(s[0]*r,s[1]*r,s[2]*r);const w=max(0,o-.6)*.16;P[i].rotation.set(w*sin(t*.7+i),w*sin(t*.5+i*2),w*cos(t*.6+i))}P[8].rotation.set(t,t*1.3,0)},
 step(B,dt){const L=B.ad??=new Float32Array(9);for(let i=0;i<9;i++)L[i]=max(0,L[i]-dt*.16);if(B.two)B.pull=null;if(B.pull){B.pull.t-=dt;if(B.pull.t<0)B.pull=null;else if(G.inv<=0)G.u=clamp(G.u+clamp((B.pull.u-G.u)*3,-1,1)*dt*.42,-1,1)}},
 armor(B,u){if(B.born)return 1;const L=B.ad??=new Float32Array(9),i=clamp(Math.round((G.u+1)*4),0,8);L[i]=min(1,L[i]+.009);return max(.22,1.35-1.5*L[i])},
 atk:[{n:'CUTTING BEAM',run(B,k){const s=random()<.5?-1:1;strike(B,{u:s*.95,u1:-s*(.15+.2*k),w:.13,warn:3,fly:.8,hold:2.6,hue:.36});if(B.stage>1)strike(B,{u:-s*.95,u1:-s*.55,w:.12,delay:2,warn:3,fly:.8,hold:1.4,hue:.42});return 8}},
  {n:'GRID',run(B,k){const n=2+Math.round(k);for(let j=0;j<=n;j++)for(const u of j%2?[-.36,.36]:[-.72,0,.72])strike(B,{u,w:.14,delay:j*3.4,warn:2.6,fly:.7,hold:.3,hue:.36});return 5+n*3.4}},
  {n:'TRACTOR BEAM',from:2,run(B,k){const u=clamp(G.u+(G.u>0?-1:1)*rnd(.5,.8),-.8,.8);B.pull={u,t:3.6*60/M.bpm};strike(B,{u,w:.24,warn:3.8,fly:.8,hold:.8,hue:.30,tall:2.6});return 7}}]});

/* THE BLACK LITANY: a cathedral with guns. Its broadside rolls along the road, one lane after the other. */
flagship({type:'litany',name:'The Black Litany',line:'Its broadside rolls. Cross behind it',wave:7,h:7.4,hp:1.5,hw:.7,glow:[[3.4,[-15.4,0,0],.9]],
 col:{a:[.085,.07,.075],b:[.27,.05,.045],l:[1,.30,.08],e:[1,.22,.06],t:[.62,.42,.17],sc:1.25,win:.34},
 parts:[a=>{const{box,cyl,cone,spk,oct,sph,tor}=FL3; // +x is the bow
   a(FLplate([[-13,-2.6],[4,-3],[10,-1.7],[17.5,0],[10,1.7],[4,3],[-13,2.6]],-1.5,1.1,.35),[0,0,0]);a(FLplate([[-12,-1.9],[8,-1.8],[13,0],[8,1.8],[-12,1.9]],1.1,2.3,.25),[0,0,0],[0,0,0],[1,1,1],1);a(FLplate([[-9,-1.6],[7,-1.5],[11,0],[7,1.5],[-9,1.6]],-3,-1.5,.3),[0,0,0]);
   // the bow: a split jaw of iron with a ram between
   a(cone,[18,0,0],[0,0,-PI/2],[.7,6,.7],4);for(const s of[-1,1]){a(cone,[14.6,.9,s*1.9],[s*.18,0,-PI/2-.12],[.8,7.5,.5]);a(cone,[13.4,-1.7,s*1.5],[s*.1,0,-PI/2+.2],[.6,6,.5],4)}a(oct,[12.4,1.9,0],[0,0,0],[1.1,.8,.8],2);
   // guns along both sides, in arched bays
   for(const s of[-1,1])for(let i=0;i<9;i++){const x=-9.5+i*1.9;a(box,[x,-.1,s*2.95],[0,0,0],[1.25,1.7,.7],i%2?1:0);a(box,[x-.85,.0,s*3.2],[0,0,0],[.22,2.5,.6],4);for(const y of[-.35,.35])a(cyl,[x,y,s*4.1],[PI/2,0,0],[.15,2.1,.15],4);a(sph,[x,-.35,s*5.1],[0,0,0],[.17,.17,.17],2);a(spk,[x-.85,1.7,s*3.2],[0,0,0],[.16,1.3,.16],4)}
   // the cathedral at the stern: towers on towers
   for(const[x,z,w,h]of[[-8,0,2.4,4.6],[-10.4,0,1.8,6.6],[-6,0,1.7,3.2],[-9,1.35,1,4.4],[-9,-1.35,1,4.4],[-11.6,1.1,.9,5],[-11.6,-1.1,.9,5],[-4.2,0,1.2,2.2],[-1.6,0,1.4,1.3],[2.2,0,1.4,1.2]]){a(box,[x,2.2+h/2,z],[0,0,0],[w,h,w],h>4?0:1);a(box,[x,2.2+h,z],[0,0,0],[w*1.2,.22,w*1.2],4);a(spk,[x,2.2+h+w*1.5,z],[0,.4,0],[w*.52,w*3,w*.52]);a(spk,[x,2.2+h+w*3.6,z],[0,0,0],[.07,w*1.7,.07],4);for(const p of[-1,1])for(const q of[-1,1]){a(spk,[x+p*w*.55,2.2+h+w*.55,z+q*w*.55],[0,0,0],[w*.12,w*1.2,w*.12],4);a(box,[x+p*w*.62,2.2+h*.45,z+q*w*.62],[q*.12,0,-p*.12],[w*.12,h*.9,w*.12])}a(box,[x,2.2+h*.62,z+w*.505],[0,0,0],[w*.26,h*.42,.06],2);a(box,[x,2.2+h*.62,z-w*.505],[0,0,0],[w*.26,h*.42,.06],2)}
   a(tor(1.05,.13,24),[-10.4,7.6,.92],[0,0,0],[1,1,1],4);a(oct,[-10.4,7.6,.95],[0,0,0],[.5,.5,.12],2);
   // turrets and spikes down the spine and the keel
   for(let i=0;i<4;i++){const x=4.4+i*1.5;a(cyl,[x,2.55,0],[0,0,0],[.6,.5,.6],4);for(const z of[-.22,.22])a(cyl,[x+1,2.8,z],[0,0,-PI/2+.16],[.09,1.9,.09])}for(let i=0;i<13;i++){const x=-11+i*1.8;a(spk,[x,-3.6-.5*(i%3),0],[PI,0,.2],[.2,1.8+.9*(i%3),.2],4);for(const s of[-1,1])a(spk,[x,-1.9,s*2.4],[PI/2+s*1.0+(s<0?PI:0),0,0],[.14,1.7,.14],4)}
   for(const[y,z,r]of[[0,0,1.5],[.2,1.9,.9],[.2,-1.9,.9],[-1.9,.8,.8],[-1.9,-.8,.8]]){a(cyl,[-13.7,y,z],[0,0,PI/2],[r,1.8,r],0);a(tor(r,.13,20),[-14.5,y,z],[0,PI/2,0],[1,1,1],4);a(cyl,[-14.45,y,z],[0,0,PI/2],[r*.85,.3,r*.85],3)}}],
 pose(g,P,t,b,B){g.scale.setScalar(1.0);g.rotation.set(.16+.05*sin(t*.4),-.62+.22*sin(t*.17),.05*sin(t*.33));g.position.y=.5*sin(t*.5)+.15*b},
 move:(B,ph)=>sin(ph*PI/20)*.3,
 atk:[{n:'BROADSIDE',run(B,k){const s=random()<.5?-1:1,n=7,d=.62-.12*k;for(let i=0;i<n;i++)strike(B,{u:s*(-.96+i*.32),w:.15,delay:i*d,warn:3,fly:.8,hold:.3,hue:.04,tall:2});return 5+n*d}},
  {n:'LANCES',run(B,k){for(const s of[-1,1])strike(B,{u:s*.95,u1:s*(.32-.06*k),w:.17,warn:3,fly:.7,hold:2.2,hue:.99});strike(B,{u:lane(),w:.12,delay:3.4,warn:2.6,fly:.8,hold:.3,hue:.08});return 9}},
  {n:'TORPEDOES',run(B,k){const n=2+Math.round(k);for(let i=0;i<n;i++)strike(B,{u:lead(.2+.2*i),w:.13,delay:i*1.3,warn:2.5,fly:1,hold:.3,hue:.06});sendRow([-.8,0,.8].map(u=>['rock',clamp(u+rnd(-.15,.15),-1,1),{sz:.8,r:.12,hp:1}]),min(.9,B.z),B.u);return 4+n*1.3}},
  {n:'DAMNATION',from:2,run(B,k){const n=k>.6?3:2;let u=clamp(G.u+rnd(-.5,.5),-.7,.7);for(let i=0;i<n;i++){strikeWall(B,u,.25,{kind:'wave',tall:2.2,delay:i*2.8,warn:3,hue:.0,hold:.35});u=clamp(u+(random()<.5?-1:1)*rnd(.35,.6),-.7,.7)}return 5+n*2.8}}]});

/* THE SLEEPLESS THRONE: a dark crescent on a long spine. It knits itself back together whenever the guns fall silent. */
flagship({type:'throne',name:'The Sleepless Throne',line:'It heals when you stop shooting',wave:9,h:8,hp:1.25,hw:.7,glow:[[3.6,[0,1.2,1.5]]],
 col:{a:[.07,.085,.085],b:[.15,.175,.17],l:[.28,1,.30],t:[.36,.42,.40],sc:.62,win:.02,seam:.5},
 parts:[a=>{const{box,cyl,cone,spk,oct,sph,tor}=FL3,arc=(r0,r1,a0,a1,off,n=22)=>{const o=[];for(let i=0;i<=n;i++){const t=lerp(a0,a1,i/n);o.push([sin(t)*r1,cos(t)*-r1+off])}for(let i=n;i>=0;i--){const t=lerp(a0,a1,i/n),w=1-abs(i/n*2-1)**2.2;o.push([sin(t)*lerp(r1-.12,r0,w),-cos(t)*lerp(r1-.12,r0,w)+off])}return o};
   // three crescents, one over the other. The horns point at you
   a(FLplate(arc(8.6,14.5,-2.05,2.05,4),-.55,.55,.22),[0,0,0]);a(FLplate(arc(9.8,13.6,-1.72,1.72,3.7),.5,1.15,.18),[0,0,0],[0,0,0],[1,1,1],1);a(FLplate(arc(10.4,12.8,-1.2,1.2,3.4),1.1,1.7,.15),[0,0,0]);a(FLplate(arc(9.4,12.6,-1.5,1.5,3.6),-1.3,-.5,.2),[0,0,0],[0,0,0],[1,1,1],1);
   // light in the groove of the crescent, ribs across it, and blades on the outer edge
   for(let i=0;i<=26;i++){const t=lerp(-1.62,1.62,i/26),x=sin(t),z=-cos(t);a(box,[x*11.7,1.28,z*11.7+3.7],[0,-t,0],[.16,.36,3.1],i%2?4:0);if(i<26){const q=t+.062;a(box,[sin(q)*11.6,1.2,-cos(q)*11.6+3.7],[0,-q,0],[.95,.14,.20],2)}if(i%2==0){const r=14.9;a(spk,[x*r,0,z*r+4],[PI/2,0,0],[.001,.001,.001]);a(box,[x*14.7,.0,z*14.7+4],[0,-t,0],[.7,.28,1.5],4)}}
   for(const s of[-1,1]){a(box,[s*12.75,.0,10.6],[0,s*-.42,0],[.5,.5,1.4],4);a(oct,[s*12.2,0,11.6],[0,0,0],[.35,.35,1.1],2)}
   // the spine: a long keel of vertebrae running back, and the throne where it meets the crescent
   a(FLplate([[-1.5,-20],[-.4,-25],[.4,-25],[1.5,-20],[1.9,-8],[1.3,3.5],[0,6.5],[-1.3,3.5],[-1.9,-8]],-.8,.8,.3),[0,0,0]);for(let i=0;i<14;i++){const z=2.4-i*1.75,w=2.6-.09*i;a(box,[0,.9,z],[0,0,0],[w,.5,.95],i%2?1:0);a(box,[0,1.22,z],[0,0,0],[.34,.16,1.2],2);for(const s of[-1,1]){a(box,[s*(w*.5+.45),.35,z-.2],[0,s*.5,s*-.35],[1.5,.16,.42],4)}}
   a(cyl,[0,1.4,0],[0,0,0],[2.3,.7,2.3],4);a(tor(2.4,.2,30),[0,1.8,0],[PI/2,0,0]);a(sph,[0,2.1,0],[0,0,0],[1.35,1.35,1.35],2);for(let i=0;i<6;i++){const t=i/6*TAU+.52;a(box,[cos(t)*2.6,2.6,sin(t)*2.6],[sin(t)*.35,-t,cos(t)*.35],[.28,2.5,.75],i%2?1:0)}
   for(let i=0;i<4;i++)for(const s of[-1,1]){const t=s*(.42+i*.36),x=sin(t)*11.6,z=-cos(t)*11.6+3.7;a(cyl,[x,1.9,z],[0,-t,0],[.62,.5,.62],4);a(oct,[x,2.5,z],[0,-t,0],[.32,.55,.32],2)}
   a(cyl,[0,0,-24.6],[PI/2,0,0],[.5,1.2,.5],3)}],
 pose(g,P,t,b,B,dt){B.kn=lerp(B.kn||0,B.heal?1:0,1-Math.exp(-dt*4));g.scale.setScalar(1.08);g.rotation.set(.62+.08*sin(t*.27),.30*sin(t*.19),.10*sin(t*.23));g.position.set(0,.4*sin(t*.4)-1,-4+.3*b);P[0].material.uniforms.uSeam.value=.5+2.4*B.kn},
 move:(B,ph)=>sin(ph*PI/18)*.34,
 step(B,dt){if(B.dying||B.shift>0)return;B.calm=B.flash>.2?0:(B.calm||0)+dt;const top=B.max*(1-(B.stage-1)/B.stages);B.heal=B.calm>1.3&&B.hp<top*.995&&B.t>3;if(B.heal)B.hp=min(top,B.hp+B.max*.022*dt)},
 atk:[{n:'LIVING LIGHTNING',run(B,k){const n=5+Math.round(k*2);let u=rnd(-.8,.8),s=u>0?-1:1;for(let i=0;i<n;i++){strike(B,{u,w:.13,delay:i*.75,warn:2.6,fly:.45,hold:.28,hue:.34,tall:1.8});u+=s*.34;if(abs(u)>.95){s=-s;u+=s*.68}}return 4+n*.75}},
  {n:'THE WHIP',run(B,k){const s=random()<.5?-1:1;strike(B,{u:s*.98,u1:-s*(.35+.15*k),w:.12,warn:3.2,fly:.7,hold:3.2-.5*k,hue:.38,tall:2.2});return 8}},
  {n:'THE HORNS CLOSE',from:2,run(B,k){const c=clamp(G.u+rnd(-.4,.4),-.45,.45);strike(B,{u:-.98,u1:c-.42,w:.16,warn:3.2,fly:.8,hold:2.4,hue:.33});strike(B,{u:.98,u1:c+.42,w:.16,warn:3.2,fly:.8,hold:2.4,hue:.33});if(k>.4)strike(B,{u:c,w:.12,delay:5.2,warn:2.4,fly:.6,hold:.3,hue:.38});return 10}}]});

/* THE CONCORD: a clean white ship of peace that has decided you are the problem. Its shield goes up and down. */
flagship({type:'concord',name:'The Concord',line:'Wait for the shield to drop',wave:14,h:8,hp:1.15,hw:.62,glow:[[2.1,[0,-4.6,9.2],1]],
 col:{a:[.50,.54,.62],b:[.32,.37,.48],l:[.30,.66,1],e:[1,.25,.12],t:[.20,.24,.34],sc:1.35,win:.26},
 parts:[a=>{const{box,cyl,sph,tor}=FL3; // +z is the bow
   const ring=(r0,r1,g,n=40)=>{const o=[];for(let i=0;i<=n;i++){const t=lerp(g,TAU-g,i/n);o.push([sin(t)*r1*1.15,cos(t)*r1+4])}for(let i=n;i>=0;i--){const t=lerp(g*1.25,TAU-g*1.25,i/n);o.push([sin(t)*r0*1.15,cos(t)*r0+4])}return o},disc=(r,y,h,k,z=4)=>a(new THREE.CylinderGeometry(r*.93,r,h,44),[0,y,z],[0,0,0],[1.18,1,1],k);
   // an open ring, broken at the bow, with the bridge held in the middle by five arms
   a(FLplate(ring(5.9,9.4,.42),-.45,.5,.22),[0,0,0]);a(FLplate(ring(6.6,8.7,.5),.45,.95,.16),[0,0,0],[0,0,0],[1,1,1],1);a(FLplate(ring(6.9,8.5,.6),-.95,-.4,.16),[0,0,0],[0,0,0],[1,1,1],1);for(const t of[1.15,2.15,PI,TAU-2.15,TAU-1.15])a(box,[sin(t)*5*1.1,.1,4+cos(t)*5],[0,t,0],[1.1,.5,4.6]);
   disc(4.2,.35,1.3,0);disc(3.2,1.15,.6,1);disc(2.1,1.7,.7,0);a(sph,[0,2.05,4],[0,0,0],[1.15,.5,1.15],2);a(sph,[0,-1.35,4],[0,0,0],[1.6,.5,1.6],2);
   for(let i=0;i<30;i++){const t=i/30*TAU;a(box,[sin(t)*9.4*1.15,0,4+cos(t)*9.4],[0,t,0],cos(t)>.88?[.001,.001,.001]:[.9,.16,.5],i%5?2:4)}
   // the notch in the bow and the two launchers beside it
   for(const s of[-1,1]){a(box,[s*4.4,0,11.6],[0,s*.42,0],[1.5,.9,2.2],1);a(box,[s*4.85,0,12.6],[0,s*.42,0],[.9,.4,.3],3)}
   // the neck and the long body under it
   a(box,[0,-2.3,-1.6],[.45,0,0],[1.1,4.2,3.4],1);a(cyl,[0,-4.6,.6],[PI/2,0,0],[1.75,15,1.55]);a(new THREE.CylinderGeometry(1.75,.8,3,12),[0,-4.55,-8.2],[PI/2,0,0],[1,1,.9],1);a(tor(1.7,.26,26),[0,-4.6,8.1],[0,0,0],[1,.9,1],4);a(sph,[0,-4.6,8],[0,0,0],[1.45,1.3,.75],2);
   for(let i=0;i<8;i++)for(const s of[-1,1])a(box,[s*1.66,-4.3,6-i*1.5],[0,0,0],[.12,.2,.7],2);
   // four engines on swept pylons, two high and two low
   for(const s of[-1,1])for(const[y,x,z]of[[2.8,7.4,-9],[-7.4,6.2,-7.5]]){const X=s*x,dy=y+4.6,L=hypot(X,dy);a(box,[X*.5,-4.6+dy*.5,z*.6],[0,0,Math.atan2(dy,X)],[L,.28,2.6],1);a(cyl,[X,y,z],[PI/2,0,0],[.85,10.5,.72]);a(box,[X,y+.1,z],[0,0,0],[1.75,.24,8.6],2);a(sph,[X,y,z+5.3],[0,0,0],[.82,.7,.95],3);a(tor(.86,.1,20),[X,y,z+4.7],[0,0,0],[1,.86,1],4);a(cyl,[X,y,z-5.4],[PI/2,0,0],[.45,.6,.4],2)}}],
 pose(g,P,t,b,B,dt,L){g.scale.setScalar(1.05);g.rotation.set(.40+.07*sin(t*.31),.42*sin(t*.16)+.25,.10*sin(t*.27));g.position.y=.4*sin(t*.45);
  if(!B.bub&&L[0]&&!g.bub){const u={uk:{value:0},uh:{value:0}};const o=g.bub=new THREE.Mesh(FLball,mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...common(),...u},vertexShader:`varying vec3 vN,vW,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 vN,vW,vO;uniform float uk,uh,uT,uBeat;float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}void main(){float m=abs(dot(normalize(vN),normalize(cameraPosition-vW)));vec2 g=vO.xy*13.,s=vec2(1.732,1.),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5;float e=smoothstep(.40,.49,hx(dot(a,a)<dot(b,b)?a:b));float w=smoothstep(.25,0.,abs(vO.y-fract(uT*.4)*2.6+1.3));vec3 c=vec3(.25,.62,1.)*(pow(1.-m,2.5)*.9+e*(.10+.35*w+.5*uh)+.05+.25*uh)*uk;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));o.scale.set(14.5,9.5,16);o.position.set(0,-1.5,-1);o.renderOrder=2.2;o.frustumCulled=false;g.add(o);o.u=u}
  if(g.bub){g.sh=lerp(g.sh||0,B.up&&!B.dying?1:0,1-Math.exp(-dt*6));g.bub.visible=g.sh>.02;g.bub.u.uk.value=g.sh;g.bub.u.uh.value=clamp(B.ping||0)}},
 move:(B,ph)=>sin(ph*PI/14)*.36,armor:B=>B.up?0:1.25,
 step(B,dt,ph){const c=ph%28,up=ph>14&&c<9;if(up!=!!B.up){B.up=up;pop(0,0,up?'SHIELD UP, SAVE YOUR SHOTS':'SHIELD DOWN, FIRE',up?200:130)}},
 atk:[{n:'PHASERS',run(B,k){const s=random()<.5?-1:1;for(let i=0;i<2;i++)strike(B,{u:s*(.95-.5*i),u1:s*(.45-.5*i-.25*k),w:.10,delay:i*.6,warn:3,fly:.5,hold:2.4,hue:.07,tall:1.2});return 7}},
  {n:'TORPEDO SPREAD',run(B,k){const n=2+Math.round(k);for(let j=0;j<n;j++){const c=lead(.25);for(const d of j%2?[-.45,.45]:[-.38,0,.38])if(abs(c+d)<1.05)strike(B,{u:c+d,w:.11,delay:j*2.2,warn:2.6,fly:.9,hold:.28,hue:j%2?.0:.58})}return 4+n*2.2}},
  {n:'RED ALERT',from:2,run(B,k){brood(B,3+B.stage);for(let i=0;i<4;i++)strike(B,{u:i%2?lane():MNaway(),w:.12,delay:i*1.2,warn:2.5,fly:.8,hold:.28,hue:.0});return 9}}]});

/* THE FAMINE: a hive ship. Shell over shell, a mouth with arms, and it never stops giving birth. */
mini({mini:0,beat:escortBeat,type:'hive',name:'The Famine',line:'It breeds as fast as you can shoot',wave:13,h:7.6,vz:.92,K:3.5,size:1,soft:.12,steady:.75,hw:.62,hp:1.35,stages:3,breed:7,
 parts:[['fl-hull',k=>{const sp=[[0,0,1.2],[.1,.25,-.6],[.2,.55,-2.4],[.1,.5,-4.2],[-.2,.1,-6]],S=(u)=>[.55,1.25,1.7,1.6,1.15,.55,.08][min(5,floor(u*6))]*(1-(u*6)%1)+[.55,1.25,1.7,1.6,1.15,.55,.08][min(6,floor(u*6)+1)]*((u*6)%1);
   k.tube(sp,u=>S(u)*.86*(1+.05*sin(u*60)),44,18,{m:2,c:1,L:u=>u*14,e:1.1});
   // overlapping shells along the back
   for(let i=0;i<8;i++){const u0=.07+i*.115,p=KIT3.spline(sp,u0),r=S(u0)*1.05;k.grid((u,v)=>{const a=(v-.5)*3.5,l=u*1.5,f=1+.32*sin(u*PI*.55)+.05*cos(a*7);return[p[0]+sin(a)*r*f*(1-.12*u),p[1]+cos(a)*r*f*.95+.10*u,p[2]+.35-l]},8,18,{m:0,c:i%3,L:(u,v)=>v*9,e:1.2});
    for(let j=-2;j<=2;j++){const a=j*.62,x=sin(a),y=cos(a);k.tooth([p[0]+x*r*1.25,p[1]+y*r*1.2,p[2]-.7],[x*.75,y*(1.05-.12*i)+.15,-.95],.17,{m:0,c:i%3,e:1.2},[0,0,-.25])}}
   for(let i=0;i<10;i++){const e=i%2?1:-1,z=.3-.55*i,p=KIT3.spline(sp,.12+.075*i);k.eye([p[0]+e*S(.12+.075*i)*1.02,p[1]-.25,p[2]],.12+.05*(i%3),{c:2},[e,-.1,.35],7)}
   // vents that glow while it breeds
   for(let i=0;i<5;i++)for(const e of[-1,1]){const p=KIT3.spline(sp,.3+.12*i),r=S(.3+.12*i);k.tube([[p[0]+e*r*.7,p[1]+r*.75,p[2]],[p[0]+e*r*1.05,p[1]+r*1.35,p[2]-.3],[p[0]+e*r*1.1,p[1]+r*1.75,p[2]-.75]],u=>.2*(1+.5*u*u),8,8,{c:2,L:u=>u*7,e:1.7});k.glow([p[0]+e*r*1.1,p[1]+r*1.75,p[2]-.75],.35,{c:2})}},{s:5}],
  ['fl-maw',k=>{const O=[0,0,0];k.glow([0,0,.3],.95,{c:0});for(let r=0;r<3;r++)for(let i=0;i<15-r*3;i++){const n=15-r*3,a=i/n*TAU+r*.2,x=sin(a),y=cos(a),R=.95-.22*r;k.tooth([x*R,y*R,.35-.35*r],[-x*.42,-y*.42,.5],.09,{mt:9,sd:r%2?1:-1,e:1.3})}
   k.grid((u,v)=>{const a=v*TAU,r=.98*(1-.55*u);return[sin(a)*r,cos(a)*r,.4-u*1.9]},8,22,{m:3,c:0,L:u=>.2+.8*u});
   for(let i=0;i<4;i++){const e=i%2?1:-1,q=i<2?1:-1;k.tube([[e*.8,q*.5,.1],[e*1.75,q*1.05,.7],[e*1.7,q*.8,1.9],[e*.75,q*.25,2.7]],u=>.26*(1-u*.85)*(1+.12*sin(u*40)),16,7,{mt:3,ph:i,w:u=>u*.7,c:1,L:u=>u*12,e:1.5})}
   // feeding arms
   for(let i=0;i<14;i++){const a=i/14*TAU+.1,x=sin(a),y=cos(a),l=1+.45*(i%3);k.tube([[x*.8,y*.8,0],[x*1.5,y*1.45,.9],[x*(1.1+.4*(i%2)),y*1.35-.2,1.5*l],[x*1.5,y*1.4-.6,2.2*l]],u=>.12*(1-u*.88),18,5,{mt:3,ph:i*1.7,w:u=>u*2.2,c:i%3,L:u=>u*14,e:1.6})}},{s:3},[0,0,1.1]],
  ['fl-tail',k=>{for(let i=0;i<9;i++){const a=i/9*TAU,x=sin(a),y=cos(a);k.tube([[x*.3,y*.3,0],[x*.9,y*.8,-1.1],[x*1.2,y*1.3,-2.6],[x*2,y*1.7,-4]],u=>.16*(1-u*.9),16,5,{mt:3,ph:i*1.3,w:u=>u*2,c:i%3,L:u=>u*12,e:1.4})}},{},[-.2,.1,-5.6]]],
 on:(P,B,t,b,s,dt)=>{for(const p of P){p.w.parent.rotation.y=.62+.18*sin(t*.21);p.w.parent.rotation.x=.24+.06*sin(t*.33)}P[1].w.scale.multiplyScalar(1+.10*b+(B.pull?.25:0))},
 move:(B,ph)=>sin(ph*PI/18)*.34,brood:B=>brood(B,2+B.stage),
 step(B,dt){if(B.pull){B.pull.t-=dt;if(B.pull.t<0)B.pull=null;else if(G.inv<=0)G.u=clamp(G.u+clamp((B.pull.u-G.u)*3,-1,1)*dt*.38,-1,1)}},
 atk:[{n:'LASHES',run(B,k){const n=4+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:i%2?lane():MNaway(),w:.14,delay:i*1.05,warn:2.7,fly:.8,hold:.35,hue:i%2?.82:.92,tall:1.8});return 4+n*1.05}},
  {n:'ACID',run(B,k){const s=random()<.5?-1:1;strike(B,{u:s*.9,u1:s*.25,w:.2,warn:3,fly:1,hold:2.4,hue:.24});strike(B,{u:-s*.75,w:.2,delay:1.6,warn:3,fly:1,hold:1.2,hue:.24});return 8}},
  {n:'IT BREATHES IN',from:2,run(B,k){const u=clamp(G.u+(G.u>0?-1:1)*rnd(.4,.7),-.7,.7);B.pull={u,t:4*60/M.bpm};strike(B,{u,w:.26,warn:4,fly:.9,hold:1,hue:.90,tall:3});brood(B,3);return 8}}]});

/* ESCORTS: every flagship brings its fleet. The small ships hold formation round it and fire past the road; now and then one shoots down a lane.
   When the flagship dies they turn round and run. */
const ESC={k:0,rt:0,type:null,m:{},at:V3(0,9,-50)};
const ESCORT={
 cube:[{a:[.105,.125,.12],b:[.19,.21,.19],l:[.22,1,.38],t:[.30,.34,.30],sc:2.2,win:.12,seam:.7},a=>{a(FL3.box,[0,0,0],[0,0,0],[2.6,2.6,2.6]);for(let i=0;i<26;i++){const x=i%3,s=i%2?1:-1,p=[rnd(-1,1),rnd(-1,1)],q=[rnd(.3,1),rnd(.2,.7)];p.splice(x,0,s*1.36);q.splice(x,0,.26);a(FL3.box,p,[0,0,0],q,i%5?1:2)}}],
 litany:[{a:[.085,.07,.075],b:[.27,.05,.045],l:[1,.30,.08],e:[1,.22,.06],t:[.62,.42,.17],sc:2,win:.25},a=>{const{box,cone,spk,cyl}=FL3;a(FLplate([[-.6,-2.6],[-.75,.8],[-.35,2.2],[0,3.6],[.35,2.2],[.75,.8],[.6,-2.6]],-.35,.3,.1),[0,0,0]);a(box,[0,.5,-1.2],[0,0,0],[.7,.5,2],1);for(const[z,h]of[[-1.9,1.7],[-1.3,1.2],[-.6,.8]]){a(box,[0,.6+h/2,z],[0,0,0],[.35,h,.35]);a(spk,[0,.7+h+.35,z],[0,0,0],[.2,.9,.2],4)}for(const s of[-1,1]){a(cone,[s*.45,0,3],[PI/2,0,0],[.14,1.8,.14],4);a(box,[s*.8,0,-.6],[0,0,0],[.25,.4,2],4);a(cyl,[s*.32,0,-2.8],[PI/2,0,0],[.26,.3,.26],3)}}],
 throne:[{a:[.07,.085,.085],b:[.15,.175,.17],l:[.28,1,.30],t:[.36,.42,.40],sc:1.6,win:.02,seam:.5},a=>{const o=[],n=16;for(let i=0;i<=n;i++){const t=lerp(-1.9,1.9,i/n);o.push([sin(t)*2.4,.6-cos(t)*2.4])}for(let i=n;i>=0;i--){const t=lerp(-1.9,1.9,i/n),w=1-abs(i/n*2-1)**2;o.push([sin(t)*lerp(2.35,1.5,w),.6-cos(t)*lerp(2.35,1.5,w)])}a(FLplate(o,-.18,.18,.06),[0,0,0]);a(FLplate([[-.35,-1.2],[-.1,-4.4],[.1,-4.4],[.35,-1.2],[0,.9]],-.2,.3,.08),[0,0,0],[0,0,0],[1,1,1],1);a(FL3.sph,[0,.35,-1.2],[0,0,0],[.34,.34,.34],2);for(let i=0;i<4;i++)a(FL3.box,[0,.35,-1.9-i*.5],[0,0,0],[.12,.12,.3],2)}],
 concord:[{a:[.50,.54,.62],b:[.32,.37,.48],l:[.30,.66,1],e:[1,.25,.12],t:[.20,.24,.34],sc:2.2,win:.2},a=>{const{cyl,box,sph}=FL3,o=[],n=20,g=.5;for(let i=0;i<=n;i++){const t=lerp(g,TAU-g,i/n);o.push([sin(t)*2,cos(t)*2+.8])}for(let i=n;i>=0;i--){const t=lerp(g*1.3,TAU-g*1.3,i/n);o.push([sin(t)*1.15,cos(t)*1.15+.8])}a(FLplate(o,-.12,.14,.05),[0,0,0]);a(cyl,[0,.05,.8],[0,0,0],[.75,.35,.75],1);a(sph,[0,.28,.8],[0,0,0],[.25,.12,.25],2);a(box,[0,0,-.3],[0,0,0],[.35,.2,1.4]);for(const s of[-1,1]){a(cyl,[s*1.5,.5,-1.8],[PI/2,0,0],[.2,2.6,.18]);a(box,[s*.8,.25,-1.1],[0,0,s*.35],[1.5,.07,.5],1);a(sph,[s*1.5,.5,-.45],[0,0,0],[.2,.18,.22],3);a(box,[s*1.5,.55,-1.9],[0,0,0],[.42,.06,2],2)}}],
 hive:[{a:[.10,.035,.12],b:[.36,.24,.22],l:[.85,.25,1],e:[.5,1,.2],t:[.62,.52,.42],sc:.9,win:0,seam:.5},a=>{const{sph,spk}=FL3;for(let i=0;i<5;i++)a(sph,[0,.12*i-.02*i*i,1-i*.8],[-.25,0,0],[.75-.11*i,.62-.09*i,.75],i%2?1:0);for(let i=0;i<5;i++)a(spk,[0,.75-.03*i,.7-i*.75],[-.7,0,0],[.12,.9,.2],4);for(const s of[-1,1]){a(sph,[s*.42,.15,1.5],[0,0,0],[.12,.12,.12],2);for(let i=0;i<4;i++)a(spk,[s*(.3+.18*i),-.35-.1*i,1.9-.15*i],[PI/2+.3,0,-s*(.15+.2*i)],[.08,1.9-.2*i,.08],4);a(spk,[s*.85,-.1,-.6],[0,0,-s*1.9],[.16,1.5,.5],1)}a(sph,[0,.05,-3.1],[0,0,0],[.2,.2,.2],3)},22]};
const ESCV=`attribute vec4 aI;uniform vec3 uAt;uniform vec2 uKR;uniform float uT,uBeat;
 float eh(float x){return fract(sin(x*91.17)*4758.5);}
 // k: arrived, r: on the run
 vec3 slot(float sd){float r=uKR.y,q=max(0.,r-.12-.25*eh(sd+3.)),a=1.-uKR.x;vec3 p=uAt+aI.xyz+vec3(sin(uT*.5+sd*9.)*.9,sin(uT*.7+sd*17.)*.7,sin(uT*.4+sd*5.)*1.2);p.z-=a*a*170.+q*q*260.;p.x+=sign(aI.x)*q*q*70.;p.y+=q*22.;return p;}`;
function escortFor(type){let e=ESC.m[type];if(e)return e;const[C,f]=ESCORT[type],N=ESCORT[type][2]||16,u={uAt:{value:ESC.at},uKR:{value:new THREE.Vector2(0,0)}};
 const slots=i=>{const s=i%2?1:-1,j=i>>1;return[s*(14+j*2.9+rnd(-1,1)),rnd(-4,8)-(j%3)*1.5,6-((j*7)%5)*5+rnd(-2,2),random()]},S=[...Array(N).keys()].map(slots);
 const[m,mu]=flMat(C,ESCV+`void main(){float sd=aI.w;vO=position+floor(sd*40.);vG=aG;vec3 c=slot(sd);float t=smoothstep(.05,.45,uKR.y-.2*eh(sd+3.)),y=-sign(aI.x)*.38+t*3.1416*sign(aI.x)+.1*sin(uT*.6+sd*8.),z=sin(uT*.5+sd*12.)*.14+sin(t*3.1416)*.9*sign(aI.x);
  float s=1.5+.9*eh(sd);vec3 p=position,n=normal;mat2 Z=mat2(cos(z),sin(z),-sin(z),cos(z)),Y=mat2(cos(y),-sin(y),sin(y),cos(y));p.xy=Z*p.xy;n.xy=Z*n.xy;p.xz=Y*p.xz;n.xz=Y*n.xz;p.yz=mat2(.95,.3,-.3,.95)*p.yz;n.yz=mat2(.95,.3,-.3,.95)*n.yz;vN=n;vW=c+p*s;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,u);
 const o=add3(instanced(dyKit(f),N,i=>S[i],4),m);
 // their fire: short bolts that pass the road on both sides
 const bg=new THREE.PlaneGeometry(1,2,4,1);bg.translate(.5,0,0);const b=add3(instanced(bg,N,i=>S[i],4),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{...common(),...u,uL1:mu.uL1},vertexShader:ESCV+`varying vec3 q;void main(){float n=floor(uT*.55+aI.w*7.),f=fract(uT*.55+aI.w*7.);vec3 a=slot(aI.w),to=vec3(sign(aI.x)*(9.+13.*eh(n+aI.w)),-6.+16.*eh(n*1.7+aI.w),18.),d=to-a;float t=f*3.2-position.x*.10;vec3 p=a+d*t,B=normalize(cross(d,cameraPosition-p));p+=B*position.y*.13;q=vec3(position.xy,step(0.,t)*step(t,1.)*step(uKR.y,.02)*step(.98,uKR.x)*step(.35,eh(n*3.1+aI.w)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(q.z<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 q;uniform vec3 uL1;void main(){float g=(1.-abs(q.y))*(1.-q.x);vec3 c=(uL1+vec3(.6)*g)*g*1.3;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}));b.renderOrder=2;
 for(const x of[o,b])x.visible=false;return ESC.m[type]={o,b,u,mu}}
function drawEscort(dt){const B=G.boss,t=B?.def&&ESCORT[B.type]?B.type:null;
 if(t&&!B.dying&&(ESC.type!=t||ESC.rt)){for(const k in ESC.m)ESC.m[k].o.visible=ESC.m[k].b.visible=false;ESC.type=t;ESC.k=0;ESC.rt=0}if(!ESC.type)return;
 const e=escortFor(ESC.type),run=!t||B.dying;if(run&&!ESC.rt&&t)say('The fleet breaks off','Their flagship is gone');
 if(run)ESC.rt+=dt*.42;else{ESC.k=min(1,ESC.k+dt*.38);ESC.at.x=lerp(ESC.at.x,surf(B.u*SPAN,0)[0]*.7,min(1,dt));ESC.at.y=B.def.h;ESC.at.z=-DEPTH*(B.def.vz??.95)-6}
 const s=ESC.k*ESC.k*(3-2*ESC.k),on=ESC.rt<1.7&&(G.mode=='play'||G.mode=='pause');e.u.uKR.value.set(s,ESC.rt);e.o.visible=on;e.b.visible=on&&!ESC.rt;if(!on)ESC.type=null}
// One of them aims at the ship, as long as a way out stays open.
function escortBeat(B,b){if(b<8||b%12||craft()||B.dying||B.st.some(s=>s.w>.22)||B.st.length>5)return;const u=lead(.25),w=.09,L=[...B.st,{u,u1:u,w}],free=u=>!L.some(s=>u>min(s.u,s.u1)-s.w-.06&&u<max(s.u,s.u1)+s.w+.06);let n=0,m=0;for(let x=-.95;x<=.95;x+=.05){n=free(x)?n+1:0;m=max(m,n)}if(m>=5)strike(B,{extra:1,u,w,warn:2.8,fly:.7,hold:.25,tall:1,hue:{cube:.36,litany:.05,throne:.36,concord:.58,hive:.82,mandate:.56,wreck:.2,uninvited:.74,scourge:.09,queen:.13}[B.type]})}
