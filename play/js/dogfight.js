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
const DFG={},DFC={fighter:{a:[.12,.122,.14],b:[.34,.022,.022],l:[1,.14,.08],e:[1,.32,.10],t:[.40,.41,.46],sc:2.4,win:0,lw:0,seam:.45},ace:{a:[.075,.075,.10],b:[.30,.018,.028],l:[1,.66,.16],e:[1,.25,.12],t:[.52,.39,.17],sc:2.4,win:0,lw:0,seam:.5},
 seeker:{a:[.26,.26,.30],b:[.75,.28,.05],l:[1,.30,.05],e:[1,.3,.05],t:[.5,.45,.42],sc:3,win:0,seam:.6},layer:{a:[.19,.20,.20],b:[.46,.32,.08],l:[1,.55,.10],e:[1,.4,.1],t:[.45,.42,.36],sc:2.2,win:.1},bolt:{a:[1,.2,.1],b:[1,.2,.1],l:[1,.25,.12],sc:1,win:0}};
const DFsh=(a,g,[x,y,z=0])=>(P,h,k)=>{const q=FLplate(P,-h,h,h*.35);q.rotateZ(g);a(q,[x,y,z],AR0,AR1,k)},
 DFeng=(a,x,y,r,v)=>{const{cyl,tor,sph,box}=FL3;a(cyl,[x,y,-.72],[PI/2,0,0],[r,1.15,r*.82],0);a(tor(r,r*.20,22),[x,y,-.13],AR0,AR1,4);a(tor(r*.72,r*.10,20),[x,y,-.12],AR0,AR1,2);a(cyl,[x,y,-.16],[PI/2,0,0],[r*.70,.06,r*.70],1);for(let i=0;i<4;i++)a(box,[x,y,-.10],[0,0,i*PI/4],[r*1.4,r*.09,.04],4);a(cyl,[x,y,-1.42],[PI/2,0,0],[r*.70,.35,r*.86],1);a(sph,[x,y,-1.60],AR0,[r*.72,r*.72,.10],3);a(box,[x,y+v*r*.95,-.75],AR0,[r*.8,r*.35,.8],1)},
 DFgun=(a,A,x0,y0,R,s,v,k)=>{const{cyl,tor,sph,box,cone}=FL3,x=x0+cos(A)*R,y=y0+sin(A)*R;a(cyl,[x,y,-.25*k],[PI/2,0,0],[.105*k,1.5*k,.085*k],0);a(cyl,[x,y,1.05*k],[PI/2,0,0],[.036*k,1.5*k,.05*k],4);for(const z of[.35,.62,.89])a(tor(.062*k,.020*k,10),[x,y,z*k],AR0,AR1,4);a(tor(.052*k,.018*k,12),[x,y,1.78*k],AR0,AR1,4);a(sph,[x,y,1.77*k],AR0,[.036*k,.036*k,.036*k],2);a(sph,[x,y,-1.0*k],AR0,[.08*k,.08*k,.05*k],3);
  const q=FLplate([[-.04,-.75],[.04,-.75],[.015,.55],[-.015,.55]].map(([p,z])=>[p*k,z*k]),0,.26*k,.015);q.rotateZ(v>0?0:PI);a(q,[x,y,-.2*k],[0,0,-s*v*.42],AR1,1)},
 // the body, seen from the front a six-sided wedge: nose, scowling cockpit, back
 DFhull=(a,k,big)=>{const{box,cyl,sph,cone,tor}=FL3,S=[[-1.5,.26,.24,0],[-1.1,.40,.34,.02],[-.1,.42,.36,.03],[.7,.32,.27,0],[1.7,.19,.15,-.06],[2.25,.09,.06,-.09]].map(r=>r.map(x=>x*k)),at=u=>{const f=u*(S.length-1),i=min(S.length-2,floor(f)),q=f-i;return S[i].map((x,j)=>lerp(x,S[i+1][j],q))},hx=[[1,0],[.62,.86],[-.62,.86],[-1,0],[-.55,-.8],[.55,-.8]];
  a(FLskin((u,v)=>{const[z,w,h,y]=at(u),e=v*6,i=floor(e)%6,q=e-floor(e),A=hx[i],B=hx[(i+1)%6],c=u<.002||u>.998?0:1;return[lerp(A[0],B[0],q)*w*c,y+lerp(A[1],B[1],q)*h*c,z]},40,24),AR0,AR0,AR1,0);
  for(const s of[-1,1]){ // the scowl: two slanted windows under heavy brows, cheeks and chin guns
   a(box,[s*.150*k,.205*k,1.02*k],[.30,s*.35,s*.45],[.26*k,.075*k,.12*k],2);a(box,[s*.165*k,.285*k,.90*k],[.30,s*.35,s*.45],[.36*k,.05*k,.30*k],1);a(box,[s*.27*k,.02*k,1.05*k],[0,s*-.14,0],[.05*k,.13*k,1.1*k],1);a(box,[s*.20*k,-.01*k,1.55*k],[0,s*-.14,0],[.03*k,.03*k,.9*k],2);
   a(cyl,[s*.13*k,-.20*k,1.7*k],[PI/2,0,0],[.028*k,1.1*k,.045*k],4);a(sph,[s*.13*k,-.20*k,2.26*k],AR0,[.035*k,.035*k,.035*k],2);a(box,[s*.34*k,.20*k,-.45*k],[0,0,s*-.5],[.24*k,.10*k,.95*k],1);a(cyl,[s*.17*k,.10*k,-1.6*k],[PI/2,0,0],[.10*k,.3*k,.13*k],1);a(sph,[s*.17*k,.10*k,-1.76*k],AR0,[.11*k,.11*k,.05*k],3)}
  a(box,[0,.335*k,-.30*k],[.02,0,0],[.12*k,.10*k,1.5*k],1);for(let i=0;i<6;i++)a(box,[0,.40*k,(-.95+.24*i)*k],AR0,[.20*k,.05*k,.09*k],i%3?4:2);a(cone,[0,-.09*k,2.5*k],[PI/2,0,0],[.05*k,.6*k,.05*k],4);a(sph,[0,.46*k,-.85*k],AR0,[.13*k,.10*k,.16*k],4);a(sph,[0,.50*k,-.74*k],AR0,[.05*k,.04*k,.06*k],2)};
const DFM={
 // The fighter and the ace are one family: a long nose, foils crossed like an X, a gun on every tip. DFsh: a flat shape [[out, forward]...] on a foil that stands at angle g.
 // The fighter: four foils like sword blades, black with a blood red stripe, four open engines at their roots, and a cockpit with a scowl.
 fighter:a=>{const{box,cyl,sph,cone,tor}=FL3;DFhull(a,1);
  for(const s of[-1,1])for(const v of[-1,1]){const g=v*.46,A=s>0?g:PI-g,f=DFsh(a,A,[s*.20,v*.10,-.55]);
   f([[.05,-1.15],[.55,-1.25],[2.05,-.95],[2.18,-.10],[2.02,.18],[1.15,.10],[.05,.62]],.050,0);f([[.62,-1.10],[.98,-1.06],[1.02,.02],[.66,.22]],.075,1);f([[1.18,-.98],[1.30,-.96],[1.33,-.02],[1.21,.0]],.072,1);f([[1.45,-.80],[1.92,-.72],[1.98,-.22],[1.50,-.14]],.070,4);f([[2.00,.16],[2.16,-.10],[2.175,-.08],[2.02,.195],[1.15,.115],[1.15,.09]],.022,2);
   DFgun(a,A,s*.20,v*.10,2.14,s,v,1);DFeng(a,s*.50,v*.36,.23,v)}},
 // The ace: the same ship grown up. Longer and twice as heavy, with every foil split in two, six engines, a second pair of guns, a cannon under the nose and gold on the edges.
 ace:a=>{const{box,cyl,sph,cone,tor}=FL3;DFhull(a,1.32,1);
  for(const s of[-1,1])for(const v of[-1,1]){const g=v*.50,A=s>0?g:PI-g,f=DFsh(a,A,[s*.26,v*.14,-.85]),h=DFsh(a,s>0?g-v*.24:PI-g+v*.24,[s*.26,v*.08,-.75]);
   f([[.05,-1.7],[.7,-1.9],[2.5,-1.75],[3.0,-.70],[2.92,.20],[2.70,.62],[2.55,.05],[1.35,.12],[.05,.95]],.060,0);f([[.72,-1.72],[1.14,-1.72],[1.18,.10],[.78,.34]],.090,1);f([[1.36,-1.62],[1.52,-1.60],[1.54,.02],[1.40,.04]],.086,1);f([[1.75,-1.45],[2.38,-1.42],[2.66,-.62],[2.46,-.14],[1.80,-.10]],.082,4);f([[2.92,.18],[3.0,-.68],[3.025,-.66],[2.945,.21],[2.70,.67],[2.53,.08],[1.35,.145],[1.35,.11],[2.55,.05],[2.70,.62]],.026,2);
   // the second, shorter foil of the pair, swept forward like a sickle
   h([[.2,-1.0],[1.0,-1.15],[1.85,-.55],[2.12,.35],[1.95,1.15],[1.72,.30],[1.2,.02],[.2,.45]],.045,1);h([[1.95,1.15],[2.12,.35],[2.14,.37],[1.965,1.21],[1.71,.33],[1.72,.30]],.020,2);
   DFgun(a,A,s*.26,v*.14,2.98,s,v,1.35);const x=s*.26+cos(A)*1.62,y=v*.14+sin(A)*1.62;a(cyl,[x,y,.55],[PI/2,0,0],[.055,1.5,.075],4);a(tor(.065,.02,12),[x,y,1.32],AR0,AR1,2);a(box,[x,y,-.15],[0,0,A],[.30,.17,.8],0);
   DFeng(a,s*.66,v*.46,.31,v);for(let i=0;i<3;i++)a(cone,[s*(.98+.42*i),v*(.52+.22*i),-1.85],[-PI/2,0,0],[.035,.7-.1*i,.05],4);
   // missiles in the gap between the foils
   if(v>0)for(let i=0;i<3;i++){const X=s*(.92+.24*i);a(cyl,[X,0,-.2],[PI/2,0,0],[.075,.9,.075],i%2?4:0);a(cone,[X,0,.36],[PI/2,0,0],[.075,.24,.075],2)}}
  for(const s of[-1,1]){a(cyl,[s*1.18,0,-1.0],[PI/2,0,0],[.20,1.2,.26],1);a(tor(.20,.045,18),[s*1.18,0,-.40],AR0,AR1,2);a(sph,[s*1.18,0,-1.62],AR0,[.20,.20,.08],3)}
  // the cannon under the nose, and a fin on the back and under the tail
  a(cyl,[0,-.46,1.0],[PI/2,0,0],[.12,2.3,.17],1);a(tor(.15,.05,16),[0,-.46,2.15],AR0,AR1,4);a(sph,[0,-.46,2.13],AR0,[.10,.10,.08],2);for(let i=0;i<4;i++)a(tor(.17,.03,14),[0,-.46,.6+.35*i],AR0,AR1,i%2?2:4);
  for(const v of[1,-1]){const F=DFsh(a,v*PI/2,[0,0]);F([[.3,-1.9],[1.45*(v>0?1:.75),-2.2],[1.5*(v>0?1:.75),-1.75],[.3,.15]],.05,0);F([[.55,-1.7],[1.05,-1.9],[1.0,-1.35],[.55,-.55]],.07,1);F([[1.47*(v>0?1:.75),-1.76],[1.52*(v>0?1:.75),-1.72],[.3,.19],[.3,.15]],.022,2)}},
 seeker:a=>{const{sph,cone,cyl,tor}=FL3;a(new THREE.IcosahedronGeometry(.52,1),[0,0,0],[0,0,0]);a(tor(.56,.07,20),[0,0,0],[PI/2,0,0],[1,1,1],1);a(sph,[0,0,.42],[0,0,0],[.24,.24,.18],2);a(tor(.27,.05,16),[0,0,.46],[0,0,0],[1,1,1],4);
  const g=(1+Math.sqrt(5))/2;for(const[x,y,z]of[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]]){const v=V3(x,y,z).normalize(),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v));a(cone,[v.x*.66,v.y*.66,v.z*.66],[q.x,q.y,q.z],[.085,.42,.085],4);a(sph,[v.x*.87,v.y*.87,v.z*.87],[0,0,0],[.055,.055,.055],2)}},
 // The minelayer: a scorpion. A flat armoured barge on six bent clamps, its brood of mines under the belly, and a jointed tail that lifts the next one over its head.
 layer:a=>{const{box,cyl,sph,cone,tor}=FL3,ico=new THREE.IcosahedronGeometry(1,1),mine=(x,y,z,r)=>{a(ico,[x,y,z],[x,y,0],[r,r,r],4);a(sph,[x,y,z+r*.72],AR0,[r*.36,r*.36,r*.36],2);for(let i=0;i<8;i++){const g=i/8*TAU;a(cone,[x+cos(g)*r*1.2,y+sin(g)*r*1.2,z],[0,0,g-PI/2],[r*.13,r*.55,r*.13],4)}};
  for(let i=0;i<5;i++){const w=[.62,.95,1.10,.96,.66][i];a(FLplate([[-w,-.26],[-w*.8,.24],[w*.8,.24],[w,-.26],[w*.5,-.40],[-w*.5,-.40]],-.05,.24-.02*i,.05),[0,.10+.05*sin(i*.8),.85-i*.44],[-.12,0,0],AR1,i%2);a(box,[0,.34+.05*sin(i*.8),.85-i*.44],AR0,[w*1.1,.05,.07],i%2?2:4)}
  a(FLplate([[-.52,-.2],[-.30,.55],[.30,.55],[.52,-.2]],-.10,.16,.05),[0,.04,1.25],[.18,0,0]);for(const s of[-1,1])for(let i=0;i<3;i++)a(sph,[s*(.12+.13*i),.15-.02*i,1.72-.10*i],AR0,[.05,.04,.05],2);
  // claws in front
  for(const s of[-1,1]){a(FLtube([[s*.55,.0,.95],[s*1.15,.12,1.25],[s*1.55,-.08,1.65]],()=>.09,10,5),AR0,AR0,AR1,4);for(const q of[-1,1]){const g=FLplate([[0,-.10],[.26,.18],[.20,.62],[.02,.92],[.08,.50],[-.02,.16]].map(([x,z])=>[x*q,z]),-.07,.07,.02);a(g,[s*1.55,-.08,1.62],[0,s*-.25,.0],AR1,q>0?0:1)}a(sph,[s*1.55,-.08,1.68],AR0,[.10,.10,.10],2)}
  // six legs, each with a knee above the back
  for(const s of[-1,1])for(let i=0;i<3;i++){const z=.45-i*.55,e=(i-1)*.35;a(FLtube([[s*.8,.05,z],[s*1.32,.62,z-e*.4],[s*1.66,.50,z-e*.7]],u=>.09-.02*u,8,5),AR0);a(sph,[s*1.60,.56,z-e*.65],AR0,[.10,.10,.10],2);a(FLtube([[s*1.62,.55,z-e*.66],[s*1.95,-.25,z-e],[s*1.86,-1.05,z-e*1.2]],u=>.085*(1-.85*u),10,5),AR0,AR0,AR1,1);a(box,[s*1.90,-.10,z-e*.9],[0,0,s*.35],[.16,.55,.12],i%2?0:4)}
  // the brood under the belly
  for(let r=0;r<2;r++)for(let i=0;i<4-r;i++)mine((i-(3-r)/2)*.52,-.34-.42*r,.30-.3*r,.20);
  // the tail
  const S=new THREE.CatmullRomCurve3([[0,.2,-1.0],[0,.75,-1.65],[0,1.55,-1.75],[0,2.15,-1.1],[0,2.25,-.25],[0,1.98,.35]].map(p=>V3(...p)));for(let i=0;i<9;i++){const u=.03+i*.115,o=S.getPointAt(u),d=S.getTangentAt(u),x=-Math.atan2(d.y,d.z)+0,w=.40-.025*i;a(box,[0,o.y,o.z],[x,0,0],[w*1.35,w*.8,.27],i%2);a(box,[0,o.y+d.z*w*.45,o.z-d.y*w*.45],[x,0,0],[w*.35,w*.5,.12],4);for(const s of[-1,1])a(box,[s*w*.70,o.y,o.z],[x,0,0],[.03,w*.3,.24],2)}
  for(let i=0;i<3;i++){const g=i*2.094+PI/2;a(FLtube([[0,1.98,.35],[cos(g)*.36,1.86+sin(g)*.36,.52],[cos(g)*.30,1.80+sin(g)*.30,.86]],u=>.05*(1-.7*u),8,4),AR0,AR0,AR1,4)}mine(0,1.84,.66,.27);
  for(const s of[-1,1]){a(cyl,[s*.42,.12,-1.25],[PI/2,0,0],[.20,.6,.26],1);a(sph,[s*.42,.12,-1.56],AR0,[.19,.19,.08],3)}},
 bolt:a=>{a(FL3.oct,[0,0,0],[0,0,0],[.12,.12,1.1],2)}};
function dfBuild(k){const g=DFG[k]??=dyKit(DFM[k]),[m,u]=flMat(DFC[k]),o=new THREE.Mesh(g,m),out=new THREE.Group(),l0=DFC[k].l;out.add(o);o.scale.setScalar({fighter:1.45,ace:1.45,seeker:1.6,layer:1.7,bolt:2}[k]);let kk=0;
 return{obj:out,update(t,b,h,hurt,e){u.uFl.value=hurt*.45+(k=='bolt'?0:.02+.08*b);const L=e?.tint||l0;let g=1;
  if(k=='seeker'){o.rotation.set(sin(t*1.7)*.25,sin(t*1.3)*.3,t*1.4);g=e?(sin(e.t*lerp(26,7,clamp(e.z/.7)))>0?1.7:.35):1;if(e)o.scale.setScalar(1.6+.2*b)}
  else if(k=='bolt')o.rotation.z=t*9;
  else if(e){kk=lerp(kk,(e.st==4?sin(t*3)*.3:0)-(e.vx||0)*.95,.18);o.rotation.set(k=='layer'?0:.24+(e.kick||0)*.2,(e.vx||0)*.25,kk+(e.jt>0?e.jd*-(.3-e.jt)/.3*TAU:0));o.position.y=.55+.15*sin(t*2.1);g=e.st==2||e.st==4?1+.9*(sin(e.t*22)>0):1}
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
