/* ---------- MINI BOSSES ----------
   One ends every odd wave, and three of the even ones. They stand close, right over the road, and each has one idea that you have to read:
   when it can be hurt, and what it does to the lanes. They are titans (titan.js) with mini:1. A bright ring always means "hit it here, now".
   extra fields: armor(B,u) how much a hit at lane u counts, 0 bounces off. step(B,dt,ph) every frame. B.vz: where it stands, when it moves. */
let MNring=null;
// Bodies made with the monster kit, joined in one group. parts: [name, geometry, options, place]. on(P,B,t,b) moves them. ring(B) says where the ring sits, or null.
function mini(d){const parts=d.parts;titan({mini:1,grow:0,vz:.52,h:2.7,steady:.35,hw:.4,hp:.58,stages:2,breed:1e9,...d,build:()=>{
 const K=d.K||2.1,out=new THREE.Group(),g=new THREE.Group();out.add(g);g.scale.setScalar(K);const P=parts.map(([id,geo,o,pos])=>{const b=KIT3.make(id,geo,o)();const w=new THREE.Group();w.add(b.obj);if(pos)w.position.set(...pos);g.add(w);return{b,w}});
 MNring??=new THREE.TorusGeometry(1,.028,4,64);const rm=mat({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...common(),uk:{value:0}},vertexShader:VS_LIT,fragmentShader:`varying vec3 vP,vO;uniform float uk,uT,uBeat;void main(){float a=atan(vO.y,vO.x)*3.8197;float s=smoothstep(.12,.2,abs(fract(a+uT*.4)-.5));gl_FragColor=vec4(mix(vec3(.5,1.,.9),vec3(1.),uBeat*.6)*(.5+.5*s)*uk*(.7+.5*uBeat),1.);}`}),ring=new THREE.Mesh(MNring,rm);ring.renderOrder=2.5;g.add(ring);let rk=0,lt=T;
 return{obj:out,update(t,b,hue,hurt,B){B??={t:9,st:[],stage:1,dying:0};const dt=clamp(T-lt,0,.1),dy=clamp(B.dying||0);lt=T;const s=(d.size||1.15)*(1+.10*((B.stage||1)-1))*(1-dy*dy)*(B.shift>0?1+.05*sin(B.shift*40):1);
  P.forEach((p,i)=>{p.w.scale.setScalar(max(.001,s));p.b.update(t+i*3.1,b,hue+i*70,hurt*(d.soft??.6),{hp:B.hp??1,max:B.max??1,mad:B.mad})});g.rotation.z=dy*dy*5;d.on?.(P,B,t,b,s,dt);
  const r=dy||B.t<1?null:d.ring?.(B,P);rk=lerp(rk,r?1:0,1-Math.exp(-dt*14));ring.visible=rk>.02;if(r){ring.position.set(r[0],r[1],r[2]);ring.scale.setScalar(r[3]*(1.25-.25*rk)*(1+b*.06))}rm.uniforms.uk.value=rk}}}})}
const MNs=[-1,1],{leg:MNleg,skull:MNskull,bump:MNb}=KIT3;
// A lane that follows the ship until the last moment, then one that is somewhere else.
const MNaway=()=>clamp(G.u+(G.u>0?-1:1)*rnd(.4,.9),-.9,.9),MNshards=(B,us,o={})=>sendRow(us.map(u=>['rock',clamp(u,-1,1),{sz:.75,r:.12,hp:1,...o}]),B.vz??B.z,B.u);

/* RIPJAW: a drill of teeth. It marks your lane and throws itself down it, and hangs there for a moment afterwards. */
mini({type:'ripjaw',name:'Ripjaw',line:'It throws itself at you. Step aside, then shoot',wave:3,hw:.42,hp:.51,h:4.3,
 parts:[['mn-rip',k=>{const O=[0,0,0];
  for(const[R,w,n,sd,c,z]of[[1.75,.2,15,1.6,0,.1],[1.2,.17,12,-2.3,1,.45],[.72,.13,9,3.1,2,.75]]){k.grid((u,v)=>{const a=u*TAU,b=v*TAU,r=R+w*cos(b)+.05*sin(a*n);return[sin(a)*r,cos(a)*r,z+sin(b)*w*1.3]},n*4,7,{mt:9,sd,c,L:u=>u*n*2,e:1.8});
   for(let i=0;i<n;i++){const a=i/n*TAU,x=sin(a),y=cos(a),q=sd>0?1:-1;k.tooth([x*R*.95,y*R*.95,z+w],[-x*R*.34+y*q*.18,-y*R*.34-x*q*.18,.42],w*.62,{mt:9,sd,e:1.3},[y*q*.12,-x*q*.12,.1]);if(R>1.5)k.tooth([x*(R+.1),y*(R+.1),z],[x*.42+y*q*.5,y*.42-x*q*.5,.05],.16,{mt:9,sd,m:0,c:i%3,e:1.4},[x*.14,y*.14,0])}}
  k.grid((u,v)=>{const a=v*TAU,r=1.5*(1-u*.95);return[sin(a)*r,cos(a)*r,.25-u*1.6]},12,26,{m:3,c:1,L:u=>.2+.8*u});k.glow([0,0,.2],1.5,{c:1});
  for(let i=0;i<8;i++){const a=i/8*TAU+.2,x=sin(a),y=cos(a);k.tube([[x*1.2,y*1.2,-.4],[x*1.9,y*1.7,-1.2],[x*1.3,y*1.4,-2.4],[x*2.1,y*2,-3.4]],u=>.3*(1-u*.9)*(1+.12*sin(u*50)),15,6,{mt:3,ph:i*1.7,w:u=>u*1.7,c:i%3,L:u=>u*13,e:1.6})}
  for(let i=0;i<7;i++){const a=(i/6*2-1)*1.2;k.eye([sin(a)*2.02,cos(a)*2.02,.1],.17+.05*(i%2),{c:2},[sin(a)*.4,.2,1],7)}},{s:4}]],
 move:B=>B.rush?B.rush.s.u:sin(B.t*M.bpm/60*PI/10)*.55,ring:B=>B.rush&&B.vz<.42?[0,0,1.6,2.6]:null,armor:B=>B.rush?1.7:1,
 on:(P,B,t,b,s,dt)=>{P[0].w.rotation.z+=dt*(B.rush?14:1.5)},
 step(B,dt){const s=B.st.find(s=>s.rush&&s.p>=0&&!s.dead);if(s)B.rush={s};else if(B.rush&&B.vz>.5)B.rush=null;let z=.52;if(B.rush){const q=B.rush.s;if(q.dead)z=.52;else z=q.p<1?.52+.10*q.p:q.p<2?lerp(.62,.06,(q.p-1)**1.6):.10}B.vz=lerp(B.vz??.52,z,1-Math.exp(-dt*(s?16:1.5)))},
 atk:[{n:'IT LUNGES',run(B,k){strike(B,{rush:1,kind:'none',u:lane(),w:.24,warn:3.2,fly:1,hold:1.1,hue:.02});return 8-k*2}},
  {n:'TEETH',run(B,k){const n=3+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:lead(.2+i*.1)+(i%2?.3:-.0),w:.1,delay:i*.8,warn:2.4,fly:.8,hold:.25,hue:.08,tall:1});return 4+n*.8}}]});

/* THE TANDEM: two heads on one spine. Only the head inside the ring can be hurt, and they trade places every eight beats. */
mini({type:'twins',name:'The Tandem',K:1.65,line:'Two heads. Only one is awake',wave:5,hw:1,hp:.61,h:4,size:1,
 parts:[...MNs.map(e=>['mn-twin'+e,k=>{const up={mt:2,sd:-.45,pv:[0,.1,-.5]},lo={mt:2,sd:.95,pv:[0,0,-.5]};k.head([0,0,0],[.95,.85,1.25],{c:e>0?0:1,e:1.7},up,lo,15,.75);
   for(const s of MNs){for(let i=0;i<4;i++)k.eye([s*(.42+.13*i),.55-.1*i,.72-.24*i],.19-.03*i,{...up,c:e>0?1:2},[s*.4,.25,1],7);k.tube([[s*.4,.7,.1],[s*.9,1.3,-.3],[s*(e*s>0?1.9:1.2),1.7,.2],[s*(e*s>0?2.3:1.3),2.4,.5]],u=>.2*(1-u*.95),12,6,{c:2,L:u=>u*10,e:1.8});k.tube([[s*.7,-.4,-.2],[s*1.2,-1,.3],[s*.8,-1.7,.7]],u=>.13*(1-u*.9),8,5,{mt:3,ph:s,w:u=>u,c:1})}
   for(let i=0;i<7;i++)k.tooth([0,.75-.05*i,.4-.28*i],[0,.5-.03*i,-.2],.14,{m:0,c:i%3,e:1.3})},{j:[.02,.75]},[e*2.35,0,0]]),
  ['mn-link',k=>{const P=[[-2.1,-.1,-.7],[-1.2,-.7,-1.1],[0,-1.05,-1.2],[1.2,-.7,-1.1],[2.1,-.1,-.7]];k.tube(P,u=>.34*(1+.35*abs(sin(u*TAU*4.5))),44,8,{c:2,L:u=>u*18,e:1.7});
   for(let i=0;i<13;i++){const p=KIT3.spline(P,(i+.5)/13);for(const q of MNs)k.tube([p,[p[0]*1.05,p[1]+q*.2,p[2]+.65],[p[0]*.9,p[1]-.75,p[2]+1.0]],u=>.075*(1-u*.8),6,4,{m:2,e:.7,L:()=>.75,mt:7,sd:q*.4,pv:p})}},{}]],
 step(B,dt,ph){const n=floor(ph/8),e=(n+(B.stage>1?n>>1:0))%2?1:-1;if(B.awake!=e){B.awake=e;B.swap=0}B.swap=(B.swap||0)+dt},move:(B,ph)=>sin(ph*PI/16)*.22,
 armor:(B,u)=>Math.sign(u-B.u||1)==B.awake?1:0,ring:B=>[B.awake*2.35,.1,1.4,1.75],
 on:(P,B,t,b,s,dt)=>{P.forEach((p,i)=>{if(i>1)return;const e=i?1:-1,a=B.awake==e?1:0;p.a=lerp(p.a??0,a,1-Math.exp(-dt*5));p.w.position.y=lerp(-.9,.35,p.a)+sin(t*2+i*3)*.15;p.w.position.z=lerp(-1.1,.8,p.a);p.w.scale.multiplyScalar(lerp(.78,1.1,p.a));p.w.rotation.set(lerp(.5,0,p.a),-e*lerp(.5,.12,p.a),0)})},
 atk:[{n:'SHEARS',run(B,k){for(const e of MNs)strike(B,{u:e*.95,u1:e*(.30-k*.05),w:.2,warn:3,fly:.8,hold:2.2,hue:e>0?.0:.6,tall:1.4});return 8}},
  {n:'IT SPITS',run(B,k){const n=4+Math.round(k*2);for(let i=0;i<n;i++)strike(B,{u:i%2?lane():clamp(G.u+B.awake*.35,-.9,.9),w:.13,delay:i,warn:2.6,fly:.8,hold:.3,hue:B.awake>0?0:.33});return n+3}},
  {n:'CROSSOVER',from:2,run(B,k){strike(B,{u:-.9,u1:.35,w:.16,warn:3.2,fly:.8,hold:2.4,hue:.6});strike(B,{u:.9,u1:-.35,w:.16,delay:4,warn:3.2,fly:.8,hold:2.4,hue:0});return 11}}]});

/* SHELLBACK: armoured plates turn round it. Shots only count while the gap is in front. */
mini({type:'shell',name:'Shellback',line:'Shoot through the gap in its armour',wave:7,hw:.44,hp:.41,h:3.9,size:1.1,
 parts:[['mn-core',k=>{k.blob([0,0,0],[1.05,.9,1.05],16,20,{c:0,L:u=>u*8,e:1.8},d=>1+.1*sin(d[0]*12)*sin(d[1]*10)-.25*MNb(d,0,.1,1,.1));k.eye([0,.12,.72],.52,{c:1},[0,.05,1],12);for(let i=0;i<14;i++){const a=i/14*TAU;k.tooth([sin(a)*.62,.12+cos(a)*.62,.75],[-sin(a)*.2,-cos(a)*.2,.35],.09,{mt:8,w:.25,pv:[0,.12,.7],e:1.2})}
   for(const s of MNs)for(let i=0;i<4;i++)MNleg(k,[s*.75,-.35,.6-.42*i],s,.75-.5*i,2.3,1.1-.12*i,1.7,.17,i*PI+(s>0?PI/2:0),{c:i%3,e:1.5})},{s:7,j:[.1,.7]}],
  ...[0,1].map(q=>['mn-plate'+q,k=>{const R=2.05,A0=q?PI*.62:0;for(let j=0;j<3;j++){const y0=-.62+j*.44;k.grid((u,v)=>{const a=(u-.5)*1.75,b=y0+v*.50,r=R*(1+.05*j)*(1+.05*sin(v*PI))+.09*Math.cos(u*TAU*3);return[sin(a)*cos(b)*r,sin(b)*r*.95,cos(a)*cos(b)*r]},18,5,{c:(j+q)%3,L:(u,v)=>v*3+j,e:1.6},0);for(let i=0;i<6;i++){const a=(i/5-.5)*1.6,b=y0+.47,r=R*1.04;k.tooth([sin(a)*cos(b)*r,sin(b)*r,cos(a)*cos(b)*r],[sin(a)*.3,.36,cos(a)*.42],.13,{m:0,c:i%3,e:1.5})}}},{twitch:0}])],
 step(B,dt,ph){const st=B.stage>1?1.4:1;B.spin=(B.spin||0)+dt*M.bpm/60*(PI/4)*st*(.35+1.3*max(0,sin(ph*PI/2)))},
 open:B=>{const a=(((B.spin||0)%PI)+PI)%PI;return min(a,PI-a)},move:(B,ph)=>sin(ph*PI/12)*.5,
 armor(B){return this.open(B)>1.0?2.2:0},ring(B){return this.open(B)>1.0?[0,.1,1.9,1.05]:null},
 on:(P,B,t,b,s)=>{for(const i of[1,2]){P[i].w.rotation.y=(B.spin||0)+(i>1?PI:0);P[i].w.scale.multiplyScalar(1+.08*(B.ping||0))}},
 atk:[{n:'ROLLING SHELL',run(B,k){const e=flip();strike(B,{kind:'wave',u:e*.55,w:.42,warn:3,fly:1.6,hold:.3,hue:.55,tall:2});strike(B,{kind:'wave',u:-e*.55,w:.42,delay:3.2-k*.4,warn:3,fly:1.6,hold:.3,hue:.05,tall:2});return 9}},
  {n:'SPINES',run(B,k){const g=clamp(G.u+rnd(-.4,.4),-.7,.7);MNshards(B,COLS.filter(u=>abs(u-g)>.28));if(k>.4||B.stage>1){const g2=clamp(g+flip()*.45,-.7,.7);strikeWall(B,g2,.22,{warn:4,fly:.7,hold:.25,hue:.55,tall:.8,delay:1.5})}return 7}}]});

/* THE METRONOME: a skull on a spine that swings across the road in time. The lane it swings to is the lane that burns. */
mini({type:'metronome',name:'The Metronome',line:'It swings on the beat. So must you',wave:9,hw:.38,hp:.58,h:4.4,size:1,steady:0,
 parts:[['mn-metro',k=>{MNskull(k,[0,0,0],[1.35,1.5,1.4]);for(const s of MNs){k.eye([s*.52,-.03,1.06],.2,{c:0},[0,.15,1],9);k.tube([[s*.9,.9,.2],[s*1.7,1.5,.1],[s*2.3,1.1,.6],[s*2.1,.3,1.1]],u=>.3*(1-u*.94)*(1+.1*sin(u*60)),16,7,{c:1,L:u=>u*14,e:1.9})}
   for(let i=0;i<11;i++){const a=(i/10*2-1)*.95;k.tooth([sin(a)*.85,-.95,.25+cos(a)*.9],[0,-.6-.25*(i%2),.1],.13,{e:1.3})}
   const j={mt:2,pv:[0,-.4,-.2],sd:1};k.tube([[-1,-.4,.1],[-.9,-1.2,.6],[0,-1.55,1.35],[.9,-1.2,.6],[1,-.4,.1]],.22,16,7,{...j,m:2,e:.7,L:()=>.8});for(let i=0;i<10;i++){const a=(i/9*2-1)*.85;k.tooth([sin(a)*.85,-1.35,.3+cos(a)*1],[0,.55,.05],.11,{...j,e:1.3})}
   const N=15;for(let i=0;i<N;i++){const y=1.5+i*.62;k.blob([0,y,-.2],[.34-.008*i,.24,.34],6,9,{c:i%3,L:u=>u*3,e:1.7});for(const s of MNs)k.tooth([s*.2,y,-.2],[s*(.95-.03*i),.12,.25],.1,{m:2,e:.8},[0,.16,.05]);k.tooth([0,y,-.4],[0,.3,-.6],.12,{m:0,c:i%3})}k.glow([0,-.6,.9],1.4,{c:2})},{j:[0,.5]}]],
 move:(B,ph)=>.86*sin(ph*PI/(B.stage>1?3:4)),armor:B=>abs(B.u)<.5?1.4:.8,ring:B=>abs(B.u)<.5?[0,0,1.6,2.2]:null,
 on:(P,B,t,b,s)=>{P[0].w.rotation.z=(B.u||0)*.75;P[0].w.position.y=(B.u||0)**2*.9},
 atk:[{n:'TICK',run(B,k){const p=B.stage>1?3:4,ph=B.t*M.bpm/60,n=3+Math.round(k*2);for(let i=0;i<n;i++){const hit=Math.ceil((ph+4)/p)*p+i*p/2*2-p/2,u=.86*sin(hit*PI/p);strike(B,{u:clamp(u,-.86,.86),w:.27,delay:max(0,hit-ph-4),warn:3.2,fly:.8,hold:.35,hue:i%2?.0:.6,tall:1.8})}return n*p+2}},
  {n:'TOCK',run(B,k){strike(B,{u:-.95,u1:.95,w:.13,warn:3.4,fly:.7,hold:3.2-k*.6,hue:.13,tall:.9});if(B.stage>1)strike(B,{u:.95,u1:-.95,w:.13,delay:5,warn:3.4,fly:.7,hold:3-k*.6,hue:.8,tall:.9});return B.stage>1?13:8}}]});

/* ECHO: three rays, and two of them are only its echo. The ring shows the real one for a moment, then they change places. */
const MNray=k=>{for(const s of MNs){const pv=[s*.15,0,0],m={mt:4,sd:s,pv};k.grid((u,v)=>{const x=.15+u*2.35,ch=(1.35-u*1.2)*(1+.1*sin(u*18));return[s*x,.12*sin(v*PI)*(1-u)+u*u*.35,.75-u*.55-v*ch*1.35]},18,9,{...m,m:4,c:0,e:2,w:u=>u,L:(u,v)=>u*6},0);k.tube([0,.3,.6,1].map(u=>[s*(.15+u*2.35),u*u*.35+.05,.75-u*.55]),u=>.15*(1-u*.8),12,6,{...m,w:u=>u,c:1,L:u=>u*11,e:1.9});
   for(let i=1;i<8;i++){const u=i/8;k.tooth([s*(.15+u*2.35),u*u*.35+.03,.78-u*.55],[s*.12,-.08,.34*(1-u*.5)],.06,{...m,w:u,e:1.3})}k.tube([[s*.3,.05,.8],[s*.42,-.1,1.3],[s*.12,-.2,1.6]],u=>.13*(1-u*.8),7,5,{mt:7,sd:s*.7,pv:[s*.25,0,.7],c:2});for(let i=0;i<3;i++)k.eye([s*(.2+.17*i),.24-.03*i,.72-.12*i],.12-.02*i,{c:1},[s*.3,.4,1],6)}
  k.blob([0,.03,.15],[.5,.3,1],10,14,{c:1,L:u=>u*7,e:1.6});k.blob([0,-.1,.95],[.3,.12,.2],5,8,{m:3,c:2,L:()=>1});for(let i=0;i<9;i++)k.tooth([(i-4)*.075,.02,1.0-abs(i-4)*.03],[0,-.28,.1],.04,{e:1.3});k.tube([[0,0,-.7],[0,.15,-1.6],[0,-.1,-2.6],[0,.3,-3.6]],u=>.17*(1-u*.92),18,6,{mt:3,ph:1,w:u=>u*1.6,c:2,L:u=>u*16,e:2});k.tooth([0,.3,-3.5],[0,.5,-.5],.09,{mt:3,ph:1,w:1.6})};
mini({type:'echo',name:'Echo',K:1.55,line:'Three of it. Remember which one is real',wave:11,hw:.95,hp:.51,h:4,size:1.05,
 parts:[0,1,2].map(i=>['mn-ray',MNray,{s:4,j:[.05,.8]}]),
 step(B,dt,ph){B.at??=[0,1,2];const n=floor(ph/(B.stage>1?8:12));if(n!=B.sh){B.sh=n;B.show=ph+3.2;B.at=[...B.at].sort(()=>random()-.5);B.pos??=[-.62,0,.62]}for(let i=0;i<3;i++)B.pos[i]=lerp(B.pos[i],[-.62,0,.62][B.at[i]],1-Math.exp(-dt*3.4))},
 move:()=>0,armor:(B,u)=>{const i=[0,1,2].sort((a,b)=>abs(B.pos[a]-u)-abs(B.pos[b]-u))[0];if(abs(B.pos[i]-u)>.3)return 0;if(i==0){B.show=max(B.show||0,B.t*M.bpm/60+.6);return 1.5}(B.fade??=[0,0,0])[i]=1;return 0},
 ring:(B,P)=>B.t*M.bpm/60<(B.show||0)?[P[0].w.position.x,P[0].w.position.y,P[0].w.position.z+1.2,1.5]:null,
 on:(P,B,t,b,s,dt)=>{P.forEach((p,i)=>{const u=B.pos?.[i]??[-.62,0,.62][i];p.w.position.set(u*5.16/1.55*1.12,.5*sin(t*1.5+i*2)+u*u*.9,i?-.4:0);p.w.rotation.set(.6,-u*.35,.25*sin(t*1.1+i*2));if(i&&B.fade){B.fade[i]=max(0,B.fade[i]-dt*3);p.w.scale.multiplyScalar(1-.55*B.fade[i])}if(i)p.w.position.x+=.06*sin(T*47+i)*(B.stage>1?.4:1)})},
 atk:[{n:'CALL AND ECHO',run(B,k){const u=lane();strike(B,{u,w:.16,warn:3,fly:.8,hold:.3,hue:.5});strike(B,{u,w:.16,delay:2,warn:3,fly:.8,hold:.3,hue:.55});const v=MNaway();strike(B,{u:v,w:.16,delay:4,warn:3,fly:.8,hold:.3,hue:.75});if(k>.3)strike(B,{u:v,w:.16,delay:6,warn:3,fly:.8,hold:.3,hue:.8});return 10}},
  {n:'THREE VOICES',run(B,k){for(const u of[-.62,0,.62])strike(B,{u,w:.2,warn:3.4,fly:.8,hold:.35,hue:.5+u*.3});for(const u of[-.95,-.31,.31,.95])strike(B,{u,w:.13,delay:3,warn:3.4,fly:.8,hold:.35,hue:.8});return 9}}]});

/* THE BROODCLOCK: guards circle it. While they live it hardly feels a thing. */
mini({type:'brood',name:'The Broodclock',line:'Kill the guards, then the heart',wave:13,hw:.46,hp:.44,h:4.5,size:1.05,
 parts:[['mn-brood',k=>{k.blob([0,.1,-.2],[1.35,1.55,1.2],22,26,{c:0,L:u=>u*11,e:1.9},d=>1+.07*sin(d[0]*15)*sin(d[1]*13)*sin(d[2]*11)-.3*MNb(d,0,-.1,1,.08));k.blob([0,-.02,.75],[.6,.68,.42],10,14,{m:3,c:1,mt:5,pv:[0,0,.6],w:.35,L:()=>.95});k.glow([0,0,1.2],1.7,{c:1});
   for(let i=0;i<12;i++){const a=i/12*TAU,x=sin(a),y=cos(a),L=i%3?1:1.7;k.tube([[x*1.2,.1+y*1.35,-.1],[x*1.65,.1+y*1.8,.25],[x*(1.5+.5*L),.1+y*(1.6+.5*L),.8]],u=>.2*(1-u*.94)*(1+.15*sin(u*40)),10,6,{mt:3,ph:i,w:u=>u*.35,c:i%3,L:u=>u*9,e:1.8});k.tooth([x*.75,y*.82,.72],[-x*.42,-y*.42,.4],.1,{mt:8,w:.35,pv:[0,0,.7],e:1.3})}
   const r=KIT3.rng(9);for(let i=0;i<16;i++){const a=r()*TAU,b=(r()-.5)*2,c=cos(b);if(sin(a)*c>.75)continue;k.eye([cos(a)*c*1.25,.1+sin(b)*1.45,-.2+max(-.2,sin(a)*c)*1.1],.12+.12*r(),{c:i%3},[cos(a)*.5,sin(b)*.4,1],6)}
   for(let i=0;i<6;i++){const x=(i-2.5)*.42;k.tube([[x,-1.2,-.2],[x*1.4,-1.9,.1],[x*1.2,-2.7,.5]],u=>.14*(1-u*.9),9,5,{mt:3,ph:i*2,w:u=>u,c:i%3,L:u=>u*8})}},{j:[0,.7]}]],
 step(B,dt,ph){B.gd=(B.gd||[]).filter(e=>!e.dead&&G.ents.includes(e));if(B.t>1&&!B.shift&&B.gs!==B.stage){B.gs=B.stage;const n=2+B.stage;for(let i=0;i<n;i++){const e=sendDrone(B.u,.42);e.spd=0;e.hunt=0;e.max=e.hp=Math.round(e.hp*.55);e.sway=0;e.u0=0;const a=i/n*TAU;e.path=()=>{const q=G.ph*PI/8+a;e.z=.44+.1*cos(q);return B.u+.52*sin(q)};B.gd.push(e)}}},
 move:(B,ph)=>sin(ph*PI/16)*.35,armor:B=>B.gd?.length?.12:1.8,ring:B=>B.gs===B.stage&&!B.gd?.length?[0,.05,1.7,1.35]:null,
 atk:[{n:'THE HOUR HAND',run(B,k){strike(B,{u:lane()>0?.95:-.95,u1:0,w:.18,warn:3,fly:.8,hold:2,hue:.3});strike(B,{u:MNaway(),w:.16,delay:4,warn:3,fly:.8,hold:.3,hue:.9});return 9}},
  {n:'HATCHLINGS',run(B,k){brood(B,2+B.stage);strike(B,{u:lane(),w:.15,delay:2,warn:3,fly:.8,hold:.3,hue:.35});return 7}}]});

/* THE CONDUCTOR: it plays the road like an instrument. Lightning falls on the lanes where the music is loudest. */
mini({type:'conductor',name:'The Conductor',line:'Lightning follows the loudest notes',wave:15,hw:.42,hp:.68,h:5.2,size:1.0,
 parts:[['mn-cond',k=>{k.tube([[0,1.1,.1],[0,.3,0],[0,-.7,-.1],[0,-1.8,-.3],[0,-3,-.1]],u=>.52*(1-u*.8)*(1+.14*sin(u*46)),26,10,{c:0,L:u=>u*15,e:1.8});MNskull(k,[0,1.55,.25],[.56,.66,.6]);for(const s of MNs){k.eye([s*.22,1.54,.72],.15,{c:0},[0,.1,1],7);
    const A=[[s*.4,1.95,.1],[s*1.1,2.5,-.1],[s*1.5,3.2,.1],[s*1.1,4.0,.3]];k.tube(A,u=>.17*(1-u*.85),14,6,{c:2,L:u=>u*12,e:2});for(const[u,x,y]of[[.3,.75,.35],[.5,-.55,.75],[.68,.8,.3],[.85,-.4,.6]]){const p=KIT3.spline(A,u);k.tube([p,[p[0]+s*x*.6,p[1]+y*.4,p[2]+.1],[p[0]+s*x,p[1]+y,p[2]+.3]],v=>.1*(1-v*.92),6,5,{c:1,L:v=>v*5,e:1.9})}
    for(let i=0;i<3;i++){const y=.7-i*.6,pv=[s*.35,y,0],m={mt:3,ph:i*2.1+s,w:u=>u*u*.9};k.tube([pv,[s*1.5,y+.7-i*.2,-.1],[s*2.3,y-.1+.5*(1-i),.6],[s*(2.9-.2*i),y+1.3-i*.7,1.2]],u=>.2*(1-u*.7),15,6,{...m,c:i,L:u=>u*13,e:1.7});for(let f=-1;f<3;f++)k.tooth([s*(2.88-.2*i),y+1.25-i*.7,1.15],[s*f*.16+s*.1,.5-.08*abs(f),.2],.06,{...m,w:.9,m:2,e:1.1})}
    for(let i=0;i<6;i++){const y=.5-i*.3;k.tube([[s*.2,y,.1],[s*(.7-.05*i),y+.05,.3],[s*.15,y-.14,.62]],u=>.06*(1.1-u*.7),7,4,{m:2,e:.7,L:()=>.75})}}
   k.grid((u,v)=>{const a=v*TAU,r=.35+u*1.4+.12*sin(a*8)*u;return[sin(a)*r,-.9-u*2.2*(1+.12*sin(a*5)),cos(a)*r*.5-.2]},11,34,{m:4,c:2,e:1.2,mt:3,ph:1,w:u=>u*.8,L:(u,v)=>v*12});k.glow([0,.2,.5],1.1,{c:1});for(let i=0;i<7;i++)k.tooth([(i-3)*.12,1.08,.72-abs(i-3)*.04],[0,-.3,.06],.055,{e:1.3})},{j:[0,.5]}]],
 loud(){const r=HIST.row*HIST.w,D=HIST.data;let b=0,bu=0;for(const u of COLS){let v=0;const k=clamp(1-abs(u*SPAN)/(1.3*WK))*122|0;for(let i=max(0,k-6);i<=k+6;i++)v+=D[r+i];v*=rnd(.75,1.25);if(v>b){b=v;bu=u}}return bu},
 move:(B,ph)=>sin(ph*PI/12)*.4,armor:B=>B.st.some(s=>s.p>=0&&s.p<2)?1:1.6,ring:B=>B.st.some(s=>s.p>=0&&s.p<2)?null:[0,.2,1.2,1.5],
 beat(B,b){if(b>3&&b%(B.stage>1?2:3)==0&&B.st.length<6)strike(B,{u:B.def.loud(),w:.13,warn:2.2,fly:.4,hold:.25,hue:.55+.2*random(),tall:3.4})},
 atk:[{n:'CRESCENDO',run(B,k){const e=flip(),n=6;for(let i=0;i<n;i++)strike(B,{u:e*(-.9+i*1.8/(n-1)),w:.15,delay:i*.75,warn:3,fly:.4,hold:.25,hue:i/n,tall:3.4});return 10}},
  {n:'SFORZANDO',run(B,k){strikeWall(B,clamp(G.u+rnd(-.5,.5),-.7,.7),.24-.04*k,{warn:4,fly:.5,hold:.3,hue:.6,tall:3});return 8}}]});

/* THE LODESTONE: it pulls the ship towards its own lane, which is where the beam falls. */
mini({type:'leech',name:'The Lodestone',line:'It drags you in. Pull away before it fires',wave:17,hw:.44,hp:.68,h:4.6,size:1.05,
 parts:[['mn-lode',k=>{for(const s of MNs){k.tube([[s*.3,-1.1,-.4],[s*1.5,-.9,-.2],[s*2.1,.2,.3],[s*1.6,1.4,1.0],[s*1.0,1.9,1.7]],u=>.6*(1-u*.55)*(1+.1*sin(u*52)),28,10,{c:s>0?0:1,L:u=>u*17,e:2});for(let i=0;i<8;i++){const p=KIT3.spline([[s*.3,-1.1,-.4],[s*1.5,-.9,-.2],[s*2.1,.2,.3],[s*1.6,1.4,1.0],[s*1.0,1.9,1.7]],.12+i*.11);k.tooth(p,[s*.75,.2-.05*i,-.25],.2,{m:0,c:i%3,e:1.5})}
    for(let i=0;i<5;i++){const a=i/5*TAU;k.tooth([s*1.0+sin(a)*.2,1.9+cos(a)*.2,1.65],[sin(a)*.14-s*.2,cos(a)*.14+.1,.55],.09,{e:1.3})}for(let i=0;i<4;i++)k.eye([s*(1.55+.28*sin(i)),-.6+.45*i,.62+.05*i],.2-.02*i,{c:2},[-s*.2,.1,1],7)}
   k.blob([0,-.2,0],[.95,.95,.8],15,18,{c:2,L:u=>u*8,e:1.7},d=>1-.4*MNb(d,0,0,1,.12));k.blob([0,-.2,.35],[.55,.55,.4],9,12,{m:3,c:0,L:()=>1});k.glow([0,-.2,1],1.5,{c:0});for(let i=0;i<16;i++){const a=i/16*TAU;k.tooth([sin(a)*.62,-.2+cos(a)*.62,.55],[-sin(a)*.35,-cos(a)*.35,.35],.09,{mt:8,w:.35,pv:[0,-.2,.5],e:1.3})}
   for(let i=0;i<7;i++){const x=(i-3)*.32;k.tube([[x,-1,-.1],[x*1.7,-1.9,.3],[x*1.2,-2.6,.9]],u=>.17*(1-u*.9),10,5,{mt:3,ph:i*1.6,w:u=>u*1.2,c:i%3,L:u=>u*9,e:1.6})}},{j:[-.1,.8]}]],
 move:(B,ph)=>sin(ph*PI/10)*.7,step(B,dt){const s=B.st.find(s=>s.pull&&s.p>=0&&s.p<.8);B.pull=lerp(B.pull||0,s?1:0,1-Math.exp(-dt*4));if(s)s.u=s.u1=s.p<.7?B.u:s.u;if(B.pull>.05&&G.mode=='play'&&G.inv<=0)G.u=clamp(G.u+clamp(B.u-G.u,-1,1)*dt*B.pull*(.85+.12*B.stage),-1,1)},
 armor:B=>B.pull>.5?2:1,ring:B=>B.pull>.5?[0,-.2,1.6,1.3]:null,on:(P,B)=>{P[0].w.scale.multiplyScalar(1+.12*(B.pull||0))},
 atk:[{n:'IT PULLS',run(B,k){strike(B,{pull:1,u:B.u,w:.25,warn:4.2,fly:.6,hold:.9,hue:.78,tall:2.4});return 9-k}},
  {n:'POLES',run(B,k){const e=flip();strike(B,{u:e*.62,w:.33,warn:3.2,fly:.7,hold:.4,hue:.0,tall:1.4});strike(B,{u:-e*.62,w:.33,delay:3.6,warn:3.2,fly:.7,hold:.4,hue:.6,tall:1.4});return 9}}]});

/* The three old bosses, each with its own fight now. */
const MNold=(type,o)=>{const b=BOSS3D[type];titan({type,mini:1,grow:0,vz:.52,steady:.35,stages:3,breed:1e9,...o,build:()=>{const g=new THREE.Group(),m=b();g.add(m.obj);let lt=T;
 return{obj:g,update(t,q,hue,hurt,B){B??={stage:1};const dt=clamp(T-lt,0,.1);lt=T;m.obj.scale.setScalar((o.size||1.1)*(1+.1*(B.stage-1))*max(.001,1-(B.dying||0)**2));m.update(t,q,hue+(B.stage||0)*95,max(hurt,(B.ping||0)*.3),{hp:B.hp??1,max:B.max??1,mad:B.mad});if(m.uX&&B.max)m.uX.set(lerp(m.uX.x,(1-B.hp/B.max)*8,min(1,dt*3)),14,2);o.on?.(m,B,t,dt)}}}})};
MNold('ball',{name:'The Oculus',line:'Stay out of its gaze',wave:2,h:4.4,size:2.1,hw:.44,hp:.61,move:(B,ph)=>sin(ph*PI/12)*.45,
 atk:[{n:'IT LOOKS AT YOU',run(B,k){const a=clamp(G.u+(G.u>0?-.8:.8),-.95,.95);strike(B,{u:a,u1:clamp(G.u*.6+(a>0?-.5:.5),-.8,.8),w:.12,warn:3.2,fly:.6,hold:2.4,hue:.0,tall:1.3});return 8}},
  {n:'BLINK',run(B,k){const n=2+B.stage;for(let i=0;i<n;i++)strike(B,{u:i==n-1?MNaway():lane(),w:.14,delay:i*1.6,warn:3,fly:.7,hold:.25,hue:.12*i});return 5+n*1.6}},
  {n:'TEARS',from:2,run(B,k){const g=floor(random()*NC);MNshards(B,COLS.filter((_,i)=>abs(i-g)>1&&i%2==g%2));strike(B,{u:COLS[g]>0?-.5:.5,w:.3,delay:2,warn:3,fly:.7,hold:.3,hue:.6});return 7}}]});
MNold('sub',{name:'Subwoofer Maw',line:'Find the gap in the pressure',wave:14,h:4.6,size:2,hw:.5,hp:.85,move:(B,ph)=>sin(ph*PI/14)*.3,
 atk:[{n:'PRESSURE WALL',run(B,k){const n=B.stage>1?3:2;let g=clamp(G.u+rnd(-.4,.4),-.7,.7);for(let i=0;i<n;i++){strikeWall(B,g,.27-.03*k,{kind:'wave',delay:i*4,warn:3.2,fly:1.4,hold:.25,hue:.75+.1*i,tall:2.6});g=clamp(g+(g>0?-1:1)*rnd(.35,.7),-.7,.7)}return 4+n*4}},
  {n:'FEEDBACK',run(B,k){strike(B,{u:0,w:.3,warn:3,fly:.6,hold:.5,hue:.9,tall:2});for(const e of MNs)strike(B,{u:e*.72,w:.3,delay:3,warn:3,fly:.6,hold:.5,hue:.5,tall:2});return 9}},
  {n:'IT INHALES',from:2,run(B,k){brood(B,3);strike(B,{u:-.9,u1:.0,w:.16,delay:2,warn:3,fly:.7,hold:2,hue:.1});return 8}}]});
MNold('hydra',{name:'Strobe Hydra',line:'Three throats. Watch which one fills',wave:18,h:4.6,hw:.62,hp:.85,size:2.1,move:(B,ph)=>[0,.3,0,-.3][floor(ph/8)%4],
 atk:[{n:'THREE THROATS',run(B,k){const o=[-.66,0,.66].sort(()=>random()-.5);o.forEach((u,i)=>strike(B,{u,w:.34,delay:i*2.6,warn:2.8,fly:.6,hold:.3,hue:i/3,tall:2}));return 11}},
  {n:'STROBE',run(B,k){const n=6+Math.round(k*3);for(let i=0;i<n;i++)strike(B,{u:i%2?lead(.3):MNaway(),w:.11,delay:i*.9,warn:2.4,fly:.5,hold:.2,hue:i*.17});return n+3}},
  {n:'IT WEAVES',from:2,run(B,k){strike(B,{u:-.95,u1:.2,w:.14,warn:3,fly:.7,hold:2.4,hue:.0});strike(B,{u:.95,u1:-.2,w:.14,delay:3.6,warn:3,fly:.7,hold:2.4,hue:.33});strike(B,{u:0,w:.2,delay:8,warn:3,fly:.7,hold:.4,hue:.66});return 13}}]});
