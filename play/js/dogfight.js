/* ---------- DOGFIGHTS: small craft that come for the ship in every fleet battle and beside every flagship ----------
   Fighters hold their distance, line up on the ship and fire bursts down the lane they have marked. Left alone, they ram.
   Seekers are mines that smell heat: they follow wherever the ship goes and burst when shot, taking their neighbours along.
   A minelayer crosses the road and drops a trail of them. An ace slides out of the line of fire.
   All of them can be shot. A roll always gets the ship out, and no more than two take aim at the same time. */
const DF={n:0,last:'',bolt:0};
const dfHurt=(a,b)=>Math.round(a+G.tier*b+G.heat*b*2);
const FIGHTER={n:'fighter',pts:80,hp:6,tough:1,fly:1,sway:()=>0,ai:fighterAI,build:()=>dfBuild('fighter')},ACE={n:'ace',pts:300,hp:20,tough:1,fly:1,ace:1,sway:()=>0,ai:fighterAI,build:()=>dfBuild('ace')},
 SEEKER={n:'seeker',pts:40,hp:4,tough:1,fly:1,sway:()=>0,ai:seekerAI,down:seekerDown,build:()=>dfBuild('seeker')},LAYER={n:'layer',pts:200,hp:20,tough:1,fly:1,sway:()=>0,ai:layerAI,build:()=>dfBuild('layer')},
 BOLT={n:'bolt',pts:0,hp:1,fly:1,bolt:1,sway:()=>0,build:()=>dfBuild('bolt')};
const isDF=e=>!e.dead&&(e.f===FIGHTER||e.f===ACE||e.f===SEEKER||e.f===LAYER);
function dfSpawn(f,u,z,hp,o={}){const e=spawn('foe',clamp(u,-.95,.95),z,f);e.max=e.hp=hp;e.sway=0;e.spd=1;e.r=.13;e.vx=0;e.st=0;e.tk=0;e.tint=ESCORT[G.boss?.type]?.[0].l;return Object.assign(e,o)}
const sendFighter=(u,o={})=>dfSpawn(FIGHTER,u,1.15,dfHurt(9,6.5),{home:u,zz:rnd(.30,.40),shots:3,wait:rnd(1,3),...o});
const sendSeeker=(u,z=1.1)=>dfSpawn(SEEKER,u,z,dfHurt(4,4),{r:.12});
function sendAce(){warn('Ace pilot','Lead your shots, or use the railgun',true,2.4);return dfSpawn(ACE,flip()*.5,1.2,dfHurt(26,15),{home:0,zz:.33,shots:6,wait:3,r:.14})}
const sendLayer=()=>{const s=flip();return dfSpawn(LAYER,-s*.95,1.1,dfHurt(18,11),{sd:s,r:.2,drop:2})};

// Is there still room to stand if one more lane is marked?
const dfFree=u=>{if(G.boss?.st?.some(s=>!s.dead&&s.p>=0&&s.p<2.9))return false;const L=(G.boss?.st||[]).filter(s=>!s.dead&&s.p>=0&&s.p<2.9).map(s=>({u:s.u,u1:s.u1,w:s.w})),A=G.ents.filter(e=>e.aim!=null&&!e.dead);return A.length<2&&clearing([...L,...A.map(e=>({u:e.aim,u1:e.aim,w:.08})),{u,u1:u,w:.08}])>=.42};
/* One fighter. st 0 flying in, 1 looking for a line, 2 aiming, 3 firing, 4 ramming. tk counts beats. */
const AIM=2.6;
function fighterAI(e,dt,sp){const bt=dt*M.bpm/60,ace=e.f.ace;e.tk+=bt;let goal=e.home;
 if(e.st<4){e.hold=e.st>0?1:0;e.z=lerp(e.z,e.zz+.03*sin(e.t*1.3),1-Math.exp(-dt*(e.st?2.5:1.25)));if(!e.st&&e.z<e.zz+.09){e.st=1;e.tk=0}}
 if(e.st==1){goal=clamp(e.home*.45+G.u*.55+.35*sin(e.t*1.1+e.home*7),-.9,.9);if(e.tk>e.wait){const u=clamp(G.u+rnd(-.04,.04),-.92,.92);if(e.shots<=0||e.age>46){e.st=4;e.hold=0;e.tk=0}else if(dfFree(u)){e.aim=u;e.st=2;e.tk=0}else e.tk-=.5}}
 else if(e.st==2){goal=e.aim;if(e.tk>AIM){e.st=3;e.tk=0;e.left=ace?3:2;e.cd=0}}
 else if(e.st==3){goal=e.aim;if((e.cd-=dt)<=0&&e.left>0){e.left--;e.cd=.13;const b=spawn('foe',e.aim,e.z-.03,BOLT);b.sway=0;b.r=.065;b.spd=clamp(.95/sp,1.6,3.4);b.hp=1;b.tint=e.tint;b.t0=1;flare(e.u,e.z,10,3,.15);e.kick=1}
  if(e.left<=0&&e.cd<-.35){e.aim=null;e.shots--;e.st=1;e.tk=0;e.wait=ace?rnd(1,2.2):rnd(2.2,4.5);e.home=clamp(-e.home+rnd(-.25,.25),-.85,.85)}}
 else if(e.st==4){e.z-=dt*sp*1.05;goal=e.z>.13?G.u:e.u0}
 // the ace sees shots coming
 if(ace&&e.st<4){e.jk=(e.jk||0)-dt;if(e.jk<=0&&G.shots.some(s=>!s.dead&&s.z<e.z&&s.z>e.z-.2&&abs(s.u-e.u)<.15)){e.jk=1.25;e.jt=.3;e.jd=e.u>.6?-1:e.u<-.6?1:flip()}if((e.jt=(e.jt||0)-dt)>0)goal=e.u0+e.jd*.6}
 e.age=(e.age||0)+bt;const v=clamp((goal-e.u0)*(e.jt>0?9:3.2),-(e.jt>0?2.2:1.1),e.jt>0?2.2:1.1);e.vx=lerp(e.vx,v,1-Math.exp(-dt*7));e.u0=clamp(e.u0+e.vx*dt,-.97,.97);e.kick=max(0,(e.kick||0)-dt*7)}
// The mine turns towards the ship all the way in. Only the last stretch is straight, so a late swerve or a roll can still lose it.
function seekerAI(e,dt,sp){e.z-=dt*sp*(e.z>.5?.8:.62);const k=e.z>.10?1-.5*clamp((e.z-.3)/.7):0;e.vx=lerp(e.vx,clamp((G.u-e.u0)*3.4,-1.15,1.15)*k,1-Math.exp(-dt*4.5));e.u0=clamp(e.u0+e.vx*dt,-.97,.97)}
// A bursting mine takes a good bite out of whatever flies next to it, and sets off other mines.
function seekerDown(m){for(const e of G.ents)if(e!==m&&!e.dead&&!isPick(e)&&!e.f?.hard&&hypot((e.u-m.u)/.36,(e.z-m.z)/.10)<1){const[x,y,q]=place(e.u,e.z);hitFoe(e,e.f===SEEKER?99:10+G.tier*5,false,x,y,q)}}
function layerAI(e,dt,sp){const bt=dt*M.bpm/60;e.z=lerp(e.z,.48,1-Math.exp(-dt*1.6));e.hold=1;e.tk+=bt;e.vx=e.z<.7?e.sd*.30:0;e.u0+=e.vx*dt;
 if(e.tk>e.drop&&e.z<.8&&G.ents.filter(x=>x.f===SEEKER&&!x.dead).length<4){e.tk=0;e.drop=2.6;sendSeeker(e.u0,e.z-.04)}
 if(abs(e.u0)>.94&&e.u0*e.sd>0){e.turn=(e.turn||0)+1;if(e.turn>1){e.f&&(e.dead=1);return}e.sd*=-1}e.u0=clamp(e.u0,-.96,.96)}

/* Who comes when. In a fleet battle a new squad every ten beats, beside a flagship only once the last one is
   gone, and then the flagship holds its fire while they come in. Lanes, fighters and mines never all come at once. */
const SQUADS={
 pair:()=>{for(const s of[-1,1])sendFighter(s*rnd(.35,.6),{wait:s>0?1:3,shots:G.boss?2:3})},
 wing:()=>{[-.6,0,.6].forEach((u,i)=>sendFighter(u,{zz:.32+.05*(i%2),wait:1+i*1.6}))},
 seekers:()=>{const n=G.wave<6||G.boss?2:3;for(let i=0;i<n;i++)sendSeeker(lerp(-.8,.8,n>1?i/(n-1):.5),1.08+i*.09)},
 layer:sendLayer,ace:sendAce};
function dogBeat(){if(G.mode!='play'||G.voy||G.fall)return;const B=G.boss,fl=B?.def&&ESCORT[B.type],bat=!B&&(PLC.now=='battle'||PLC.now=='warworlds')&&PLC.warp<=0&&G.left>6&&G.rest<=0;if(!fl&&!bat){DF.n=0;return}
 if(B&&(B.dying||B.shift>0))return;const n=++DF.n,every=B?26:10;if(n%every!=(B?11:4))return;const have=G.ents.filter(isDF).length,room=(B?4:5)-have;if(room<2||B&&have)return;if(B)B.busy=max(B.busy,5);
 const L=['pair','seekers'];if(room>2&&G.wave>4&&!B)L.push('wing');if(G.wave>2&&!B)L.push('layer');if((B?B.stage>2&&G.wave>6:G.wave>6)&&!G.ents.some(e=>e.f===ACE&&!e.dead))L.push('ace');
 const first=n<every,k=first?(G.wave%2?'seekers':'pair'):pick(L.filter(x=>x!=DF.last));DF.last=k;
 if(!B||first){const w={pair:['Fighters inbound','Shoot them before they line up'],wing:['Fighter wing','Three of them'],seekers:['Heat seekers','They follow you. Shoot them down'],layer:['Minelayer','Kill it before it seeds the road']}[k];if(w&&WARN.t<=0)warn(w[0],w[1],true,2)}
 SQUADS[k]()}

/* Bodies. All look at +z, towards the ship. */
const DFG={},DFC={fighter:{a:[.34,.36,.42],b:[.62,.10,.08],l:[1,.16,.10],e:[1,.45,.12],t:[.42,.44,.5],sc:3.2,win:.02,seam:.5},ace:{a:[.12,.12,.17],b:[.85,.62,.18],l:[1,.72,.18],e:[.7,.3,1],t:[.8,.62,.25],sc:3.2,win:0,seam:.8},
 seeker:{a:[.26,.26,.30],b:[.75,.28,.05],l:[1,.30,.05],e:[1,.3,.05],t:[.5,.45,.42],sc:3,win:0,seam:.6},layer:{a:[.36,.36,.34],b:[.75,.55,.12],l:[1,.55,.10],e:[1,.4,.1],t:[.45,.42,.36],sc:2.2,win:.1},bolt:{a:[1,.2,.1],b:[1,.2,.1],l:[1,.25,.12],sc:1,win:0}};
const DFM={
 fighter:a=>{const{box,cone,cyl,oct,sph}=FL3;a(oct,[0,0,.1],[0,0,0],[.30,.22,1.15]);a(sph,[0,.16,.25],[0,0,0],[.14,.12,.34],2);
  for(const s of[-1,1]){a(FLplate([[.18,-.6],[.18,.25],[1.25,.95],[1.42,.75],[.95,-.55]].map(([x,z])=>[s*x,z]),-.05,.05,.02),[0,0,0],[0,0,s*.22]);a(FLplate([[.5,-.45],[.62,.42],[1.05,.68],[.9,-.42]].map(([x,z])=>[s*x,z]),.05,.09,.015),[0,.01,0],[0,0,s*.22],[1,1,1],1);
   a(cyl,[s*1.2,.27,1.1],[PI/2,0,0],[.05,1.1,.05],4);a(sph,[s*1.2,.27,1.68],[0,0,0],[.075,.075,.075],2);a(cyl,[s*.33,0,-.75],[PI/2,0,0],[.17,.55,.13]);a(sph,[s*.33,0,-1.03],[0,0,0],[.13,.13,.1],3);a(FLplate([[0,-.5],[0,.1],[.06,.1],[.06,-.7]],-.02,.55,.01),[s*.42,.08,-.5],[0,0,-s*.3],[1,1,1],1)}},
 ace:a=>{const{oct,sph,cyl,tor}=FL3;a(oct,[0,0,.2],[0,0,0],[.26,.2,1.6]);a(sph,[0,.15,.3],[0,0,0],[.11,.1,.42],2);a(tor(.42,.045,18),[0,0,-.8],[0,0,0],[1,1,1],2);a(sph,[0,0,-.95],[0,0,0],[.24,.24,.12],3);
  for(const s of[-1,1])for(const y of[-1,1]){a(FLplate([[.12,-.7],[.12,.1],[1.55,1.25],[1.2,-.1]].map(([x,z])=>[s*x,z]),-.04,.04,.015),[0,0,0],[0,0,s*y*.42]);a(FLplate([[.9,.35],[1.5,1.2],[1.3,.25]].map(([x,z])=>[s*x,z]),.04,.07,.01),[0,0,0],[0,0,s*y*.42],[1,1,1],1);a(cyl,[s*1.4,y*.62,1.15],[PI/2,0,0],[.04,.9,.04],4)}},
 seeker:a=>{const{sph,cone,cyl,tor}=FL3;a(new THREE.IcosahedronGeometry(.52,1),[0,0,0],[0,0,0]);a(tor(.56,.07,20),[0,0,0],[PI/2,0,0],[1,1,1],1);a(sph,[0,0,.42],[0,0,0],[.24,.24,.18],2);a(tor(.27,.05,16),[0,0,.46],[0,0,0],[1,1,1],4);
  const g=(1+Math.sqrt(5))/2;for(const[x,y,z]of[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]]){const v=V3(x,y,z).normalize(),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v));a(cone,[v.x*.66,v.y*.66,v.z*.66],[q.x,q.y,q.z],[.085,.42,.085],4);a(sph,[v.x*.87,v.y*.87,v.z*.87],[0,0,0],[.055,.055,.055],2)}},
 layer:a=>{const{box,cyl,sph,cone}=FL3;a(box,[0,0,0],[0,0,0],[3.1,.55,.95]);a(box,[0,.36,-.05],[0,0,0],[1.5,.3,.6],1);a(sph,[0,.42,.3],[0,0,0],[.34,.16,.14],2);for(let i=0;i<5;i++){a(sph,[-1.24+i*.62,-.36,.1],[0,0,0],[.24,.24,.24],4);a(sph,[-1.24+i*.62,-.38,.31],[0,0,0],[.09,.09,.06],2)}
  for(const s of[-1,1]){a(cyl,[s*1.75,0,-.1],[PI/2,0,0],[.33,1.5,.27],1);a(sph,[s*1.75,0,-.86],[0,0,0],[.27,.27,.14],3);a(cone,[s*1.75,0,.85],[PI/2,0,0],[.3,.45,.3],4);a(box,[s*1.1,.5,-.3],[0,0,-s*.5],[.06,.7,.5],1)}},
 bolt:a=>{a(FL3.oct,[0,0,0],[0,0,0],[.12,.12,1.1],2)}};
function dfBuild(k){const g=DFG[k]??=dyKit(DFM[k]),[m,u]=flMat(DFC[k]),o=new THREE.Mesh(g,m),out=new THREE.Group(),l0=DFC[k].l;out.add(o);o.scale.setScalar({fighter:1.85,ace:1.85,seeker:1.6,layer:1.7,bolt:2}[k]);let kk=0;
 return{obj:out,update(t,b,h,hurt,e){u.uFl.value=hurt*.45+(k=='bolt'?0:.10+.10*b);const L=e?.tint||l0;let g=1;
  if(k=='seeker'){o.rotation.set(sin(t*1.7)*.25,sin(t*1.3)*.3,t*1.4);g=e?(sin(e.t*lerp(26,7,clamp(e.z/.7)))>0?1.7:.35):1;if(e)o.scale.setScalar(1.6+.2*b)}
  else if(k=='bolt')o.rotation.z=t*9;
  else if(e){kk=lerp(kk,(e.st==4?sin(t*3)*.3:0)-(e.vx||0)*.95,.18);o.rotation.set(k=='layer'?0:.10+(e.kick||0)*.2,(e.vx||0)*.25,kk+(e.jt>0?e.jd*-(.3-e.jt)/.3*TAU:0));o.position.y=.55+.15*sin(t*2.1);g=e.st==2||e.st==4?1+.9*(sin(e.t*22)>0):1}
  u.uL1.value.set(L[0]*g,L[1]*g,L[2]*g);if(k=='bolt')u.uL1.value.set(1,.3,.15)}}}

/* Over the picture: the line a fighter is taking, and a bracket round everything that hunts. */
function drawDog(){if(G.mode!='play')return;c.lineCap='butt';
 for(const e of G.ents){if(e.dead||e.z<.02)continue;
  if(e.aim!=null&&e.st==2){const p=clamp(e.tk/AIM),n=14,w=.045;c.globalAlpha=(.22+.5*p)*(p>.72&&sin(T*40)<0?.45:1);
   const L=[],R=[];for(let i=0;i<=n;i++){const z=lerp(.0,e.z,(i/n)**1.4);L.push(place(e.aim-w,z,.25));R.push(place(e.aim+w,z,.25))}
   P();L.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));for(let i=n;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();c.fillStyle='#ff2436';c.globalAlpha*=.35;c.fill();c.globalAlpha=min(1,c.globalAlpha*2.8);
   for(const S of[L,R]){P();S.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=2.2;c.strokeStyle=p>.72?'#ffd5b0':'#ff4a4a';c.stroke()}}
  if(!isDF(e))continue;const mine=e.f===SEEKER,hot=mine||e.st==4,[x,y,q]=place(e.u,e.z,mine?.9:1.45),r=(e.f===LAYER?92:mine?52:66)*unit*(.30+q)+4,near=hot?clamp(1-e.z/.6):0;c.globalAlpha=.6+.4*near;
  // a mine wears a turning ring, everything that flies the four corners of a gunsight
  const line=(w,s)=>{c.lineWidth=w;c.strokeStyle=s;if(mine)for(let i=0;i<4;i++){const a=T*2.2+i*PI/2;P();c.arc(x,y,r,a,a+.8);c.stroke()}else for(const i of[-1,1])for(const j of[-1,1]){P();c.moveTo(x+i*r,y+j*r*.35);c.lineTo(x+i*r,y+j*r*.7);c.lineTo(x+i*r*.62,y+j*r*.7);c.stroke()}};
  line(5,'#08020a');line(2.4,mine?(near>.55?'#ff3a3a':'#ffb03a'):e.f.ace?'#ffd23a':hot||e.st==2?'#ff3a3a':'#ff8a7a')}
 c.globalAlpha=1}
