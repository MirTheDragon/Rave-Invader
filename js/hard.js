/* ---------- HARDER KINDS: what waits deeper in a run ----------
   The climb of a run comes from these, not from more health. Each has one trick to learn, and each arrives in its own wave. They come one at a
   time, later two, in place of a hunter.
   wave 5  Warden: a shield of bone. Shots bounce off until it opens to strike, on the beat.     wave 7  Splitmaw: two come out of the dead one.
   wave 9  Flicker: jumps from lane to lane; a mark shows where it will be next.                 wave 11 The Bound: two of them, with a deadly thread between.
   wave 14 Shepherd: hangs far back and shields the others. Kill it first.                      wave 17 Lancer: takes aim down a lane, then charges. */
const hkHurt=(a,b)=>Math.round(a+G.tier*b+G.heat*b*2),HKG={};
function hkMat(col,k=1){const u={uCol:{value:V3(...col)},uG:{value:k}};return mat({side:THREE.DoubleSide,uniforms:{...common(),...HU,...u},vertexShader:`varying vec3 vP,vN,vO;void main(){vO=position;vec4 e=modelViewMatrix*vec4(position,1.);vP=e.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec3 vP,vN,vO;uniform vec3 uCol;uniform float uG;${GLSL_LIT}void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float key=max(dot(n,normalize(vec3(-.35,.8,.5))),0.),r=pow(1.-max(dot(n,v),0.),2.2),rib=.75+.25*sin(vO.y*13.+vO.x*4.);vec3 c=vec3(.17,.15,.17)*(.3+key*1.8)*rib+uCol*(r*1.7+.22)*uG*(.8+.5*uBeat)+vec3(1.)*pow(max(dot(reflect(-normalize(vec3(-.3,.8,.5)),n),v),0.),22.)*.4+shotL(vP,n)*.12+vec3(1.)*uHurt*.6;gl_FragColor=vec4(c,1.);}`})}
const hkBase=(id,s,extra,big=1.5)=>()=>{const b=FOES.find(f=>f.n==id).build(),mid=new THREE.Group(),obj=new THREE.Group(),all=new THREE.Group();mid.add(b.obj);mid.scale.setScalar(s);all.add(mid);all.scale.setScalar(big);obj.add(all);const x=extra?.(all,mid);return{...b,obj,update(t,bt,h,hurt,e){b.update(t,bt,h,hurt,e);if(e)x?.(e,t,bt,hurt)}}};
const HK={
 warden:{n:'warden',id:'Dread Hammer',pts:200,from:5,name:'Warden',tip:'Its shield opens when it strikes',hp:()=>hkHurt(10,6),ai:wardenAI},
 split:{n:'splitmaw',pts:160,from:7,name:'Splitmaw',tip:'Two come out of the dead one',hp:()=>hkHurt(8,5),ai:splitAI,down:splitDown},
 flicker:{n:'flicker',pts:180,from:9,name:'Flicker',tip:'The mark shows where it jumps next',hp:()=>hkHurt(6,3.5),ai:flickerAI},
 bound:{n:'bound',pts:120,from:11,name:'The Bound',tip:'Do not touch the thread. Kill one to cut it',hp:()=>hkHurt(6,3.5),ai:boundAI},
 shepherd:{n:'shepherd',pts:260,from:14,name:'Shepherd',tip:'It shields the others. Kill it first',hp:()=>hkHurt(10,6),ai:shepherdAI},
 lancer:{n:'lancer',pts:200,from:17,name:'Lancer',tip:'It aims, then it charges',hp:()=>hkHurt(8,5),ai:lancerAI}};
HK.warden.build=hkBase('Dread Hammer',1.15,o=>{const g=HKG.w??=(()=>{const k=VSkit();k.grid(28,8,(v,s)=>{const u=s*2-1,w=.58*Math.pow(1-v,.55)*(.55+.45*min(1,v*5))*(1+.16*(1-(v*7%1)))+.004,x=u*w;return[x,v*2.3-.2,.22*(1-u*u)+.10*sin(v*PI)]},0);for(let i=0;i<4;i++)k.tube(t=>[0,.3+i*.42+t*.34,.22+t*(.7-.08*i)],t=>.10*(1-t)+.004,5,6,0);return k.end()})(),m=hkMat([1,.34,.10]),P=Array.from({length:5},()=>{const q=new THREE.Mesh(g,m);o.add(q);return q});return(e,t,b,hurt)=>{const op=e.op=lerp(e.op??0,e.open?1:0,.16);m.uniforms.uHurt.value=e.clang=max(0,(e.clang||0)-.06);m.uniforms.uG.value=.7+op*1.2;P.forEach((q,i)=>{const a=(i-2)*.62*(1+op*.35);q.position.set(sin(a)*(.35+1.15*op),cos(a)*(.15+.9*op)-.35,1.25-.5*op);q.rotation.set(-.12+op*.5,sin(a)*.5,-a);q.scale.setScalar(.92)})}});
HK.split.build=hkBase('Abyss Maw',1.62,(o,mid)=>e=>{mid.scale.setScalar(1.62*(1+.06*sin(e.t*7)+.10*HA.hit[2]))});
const SPLIT2={n:'splitling',pts:50,tough:1,fly:1,sway:()=>0,ai(e,dt,sp){e.z-=dt*sp*(e.t0<.5?.1:1.05);if(e.z>.13)e.u0=clamp(e.u0+(clamp((G.u-e.u0)*2.2,-.8,.8)+(1-min(1,e.t0*2))*e.kick)*dt,-.97,.97)},build:hkBase('Abyss Maw',.86,null,1)};
HK.flicker.build=hkBase('Glass Reaper',1.25,(o,mid)=>e=>{const k=clamp((e.jt||0)/.22);mid.scale.set(1.25*(1-.9*k),1.25*(1+.9*k),1.25)});
HK.bound.build=hkBase('Thornheart',1.15,null,1.35);
HK.shepherd.build=hkBase('Crown of Hunger',1.35,o=>{const g=HKG.s??=new THREE.TorusGeometry(1.55,.10,7,44),m=hkMat([.45,1,.75],1.4),R=[0,1,2].map(i=>{const q=new THREE.Mesh(g,m);o.add(q);return q});return(e,t,b,hurt)=>{m.uniforms.uHurt.value=hurt;R.forEach((q,i)=>{q.rotation.set(1.25+.3*sin(t+i*2),.3*cos(t*.8+i),t*(i%2?-.9:.7));q.scale.setScalar(1+.16*i+.12*HA.hit[3+i])})}});
HK.lancer.build=hkBase('Spinewretch',1.15,o=>{const g=HKG.l??=(()=>{const k=VSkit();k.tube(t=>[.10*sin(t*9),.10*cos(t*9),.4+t*3.4],t=>.24*(1-t)**.8+.004,26,7,0);for(const s of[-1,1])k.tube(t=>[s*(.25+.9*sin(t*2)),.1+.3*t,.2-1.5*t],t=>.12*(1-t)+.004,8,5,0);return k.end()})(),m=hkMat([1,.2,.55]),q=new THREE.Mesh(g,m);o.add(q);return(e,t,b,hurt)=>{m.uniforms.uHurt.value=hurt;m.uniforms.uG.value=e.st==2?1+1.5*(sin(e.t*24)>0):e.st==3?2:.7;q.position.z=e.st==2?-.35:0}});
for(const k in HK)Object.assign(HK[k],{key:k,tough:1,fly:1,sway:()=>0});
function hkSpawn(k,u,z=1.1,o={}){const f=HK[k],e=spawn('foe',clamp(u,-.95,.95),z,f);e.max=e.hp=f.hp();e.sway=0;e.spd=1;e.r=.16;e.st=0;e.tk=0;e.vx=0;return Object.assign(e,o)}
function sendHard(k){const f=HK[k];if(!G.seen['hk'+k]){G.seen['hk'+k]=1;if(WARN.t<=0)warn(f.name,f.tip,true,3)}
 if(k=='bound'){const s=flip(),a=hkSpawn(k,-.3,1.1,{ph0:0,sd:s}),b=hkSpawn(k,.3,1.1,{ph0:PI,sd:s});a.mate=b;b.mate=a;a.mid=b.mid=rnd(-.35,.35)}
 else hkSpawn(k,rnd(-.7,.7),k=='shepherd'?1.2:1.1)}
const hkAlive=()=>G.ents.filter(e=>HK[e.f?.key]&&!e.dead).length;
// On every beat of a wave. One at a time, from wave 14 on sometimes two, with a pause in between.
function hardBeat(){if(G.lab?.foe){if(hkAlive()<1&&--G.hkT<=0){sendHard(G.lab.foe);G.hkT=3}return}
 if(G.wave<5||G.left<8||G.voy||G.boss||warpK()>.2)return;G.hkT=(G.hkT??8)-1;if(G.hkT>0||hkAlive()>=(G.wave>=14?3:2)||G.ents.filter(isDF).length>2)return;
 const L=Object.keys(HK).filter(k=>HK[k].from<=G.wave),nw=L.filter(k=>!G.seen['hk'+k]),k=nw.length?nw[nw.length-1]:pick(L.filter(k=>L.length<2||k!=G.hkL));G.hkL=k;sendHard(k);G.hkT=G.wave>=14?11:14}
const hkGo=(e,g,dt,v=1)=>{e.vx=lerp(e.vx,clamp((g-e.u0)*3,-v,v),1-Math.exp(-dt*5));e.u0=clamp(e.u0+e.vx*dt,-.95,.95)},bt=dt=>dt*M.bpm/60;
function wardenAI(e,dt,sp){e.tk+=bt(dt);if(e.st==2){e.open=1;e.guard=0;e.hold=0;e.z-=dt*sp*.9;if(e.z>.14)hkGo(e,G.u,dt,.6);return}
 e.hold=e.st;e.z=lerp(e.z,.36,1-Math.exp(-dt*1.5));if(!e.st&&e.z<.43){e.st=1;e.tk=0;e.n=0}
 const c=e.tk%6;e.open=e.st&&c>3.6?1:0;e.guard=(e.op||0)<.45?1:0;hkGo(e,e.open?e.u0:G.u*.8,dt,.45);
 if(e.st&&c>4.4&&e.f0!=floor(e.tk/6)){e.f0=floor(e.tk/6);e.n++;sendRow([['rock',clamp(G.u+rnd(-.04,.04),-1,1),{sz:1,r:.14,hp:1}]],e.z,e.u);flare(e.u,e.z,30,4,.25)}if(e.n>3&&c<1)e.st=2}
function splitAI(e,dt,sp){e.z-=dt*sp*.72;if(e.z>.16)hkGo(e,G.u,dt,.42)}
function splitDown(e){for(const s of[-1,1]){const q=spawn('foe',clamp(e.u+s*.07,-.95,.95),max(.16,e.z),SPLIT2);q.max=q.hp=hkHurt(2,1.4);q.r=.10;q.sway=0;q.spd=1;q.kick=s*2.4;q.t0=.3}}
function flickerAI(e,dt,sp){e.z-=dt*sp*.66;e.jt=max(0,(e.jt||0)-dt);const n=floor(G.ph/2);if(e.to==null){e.to=clamp(e.u0+flip()*rnd(.35,.7),-.85,.85);if(abs(e.to-e.u0)<.2)e.to*=-1}
 if(e.nb==null)e.nb=n;if(n!=e.nb){e.nb=n;if(e.z>.17){const[x,y,q]=place(e.u0,e.z,.6);fxRing(x,y,90*unit*(.4+q),190,.35,5);e.u0=e.to;e.jt=.22;const l=e.z<.45?clamp(G.u+rnd(-.12,.12),-.85,.85):clamp(e.u0+flip()*rnd(.35,.7),-.85,.85);e.to=abs(l-e.u0)<.15?clamp(e.u0-Math.sign(e.u0||1)*.45,-.85,.85):l}else e.to=null,e.nb=1e9}}
function boundAI(e,dt,sp){const z0=e.z;e.z-=dt*sp*.62;const m=e.mate,on=m&&!m.dead&&m.hp>0,a=e.t0*.9*e.sd+e.ph0,w=.36;e.mid=lerp(e.mid,on?e.mid:G.u,dt*.8);e.u0=clamp(e.mid+cos(a)*w,-.97,.97);if(on&&!e.ph0){const zz=e.z;m.z=zz} // the first leads
 if(on&&!e.ph0&&z0>0&&e.z<=0&&G.hit<=0&&G.inv<=0){const lo=min(e.u,m.u),hi=max(e.u,m.u);if(G.u>lo&&G.u<hi&&hi-lo>.1)hurt({f:HK.bound})}}
function shepherdAI(e,dt,sp){e.tk+=bt(dt);e.hold=1;const go=e.tk>34;e.z=lerp(e.z,go?1.6:.50,1-Math.exp(-dt*(go?.8:1.2)));if(go&&e.z>1.25)e.dead=1;hkGo(e,-G.u*.7+.3*sin(e.t*.7),dt,.35);
 e.flock=G.ents.filter(q=>q!==e&&!q.dead&&q.kind=='foe'&&!q.f?.hard&&!q.f?.mother&&q.f!==HK.warden&&q.f!==HK.shepherd&&q.f!==BOLT&&q.z>.10&&q.z<.95).sort((a,b)=>a.z-b.z).slice(0,3);for(const q of e.flock)q.ward=T}
function lancerAI(e,dt,sp){e.tk+=bt(dt);if(e.st==3){e.hold=0;e.z-=dt*max(sp*2.3,.95);return}e.hold=e.st?1:0;e.z=lerp(e.z,.46,1-Math.exp(-dt*2.6));
 if(!e.st){hkGo(e,G.u*.5,dt,.6);if(e.z<.54){e.st=1;e.tk=0}}else if(e.st==1){hkGo(e,G.u,dt,.9);if(e.tk>1.6&&abs(e.u0-G.u)<.2){if(dfFree(e.u0)){e.st=2;e.tk=0;e.aim=e.u0}else e.tk=1}}
 else if(e.tk>AIM+.4){e.st=3;e.aim=null;G.shake=max(G.shake,.25);flare(e.u,e.z,330,5,.3)}}
// Is this one shielded right now? A railgun shot goes through.
const warded=(e,dmg)=>dmg<12&&(e.guard||T-(e.ward??-9)<.12||e.f?.key&&e.z>.74);
function bounce(e,x,y,q){e.clang=1;if((e.ct??-9)<T-.12){e.ct=T;fxSparks(x,y,4,300*unit*(.4+q),e.guard?40:150)}}
function drawHard(){if(G.mode!='play')return;c.lineCap='round';for(const e of G.ents){const k=e.f?.key;if(!k||e.dead||e.z<.02)continue;
  if(k=='flicker'&&e.to!=null&&e.nb<1e8){const f=(G.ph/2)%1,[x,y,q]=place(e.to,e.z-.03,-.3),r=(20+34*(1-f))*unit*(.3+q)+3;c.globalAlpha=.25+.7*f;for(const[w,s]of[[5,'#07020c'],[2.2,'#9fe8ff']]){c.lineWidth=w;c.strokeStyle=s;P();c.ellipse(x,y,r*1.5,r*.6,0,0,TAU);c.stroke();const a=place(e.u,e.z,.4);P();c.setLineDash([5,7]);c.moveTo(a[0],a[1]);c.lineTo(x,y);c.stroke();c.setLineDash([])}}
  if(k=='bound'&&!e.ph0&&e.mate&&!e.mate.dead){const n=18,A=[];for(let i=0;i<=n;i++){const t=i/n,[x,y,q]=place(lerp(e.u,e.mate.u,t),e.z,.5),j=sin(t*PI)*(rnd(-9,9)+7*sin(t*11+T*17))*unit*(.4+q);A.push([x,y+j,q])}c.globalAlpha=1;for(const[w,s]of[[11,'#ff1a4a55'],[4.5,'#ff3a5a'],[1.6,'#ffe9ee']]){c.lineWidth=w*unit*(.5+A[9][2]);c.strokeStyle=s;P();A.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}}
  if(k=='shepherd'&&e.flock){const a=place(e.u,e.z,1.2);for(const q of e.flock){if(q.dead)continue;const p=place(q.u,q.z,.6),r=58*unit*(.3+p[2])+5;c.globalAlpha=.30;c.lineWidth=1.6;c.strokeStyle='#7dffc4';P();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+p[0])/2,min(a[1],p[1])-30*unit,p[0],p[1]);c.stroke();c.globalAlpha=.8;c.lineWidth=2;P();for(let i=0;i<=6;i++){const g=i/6*TAU+T;i?c.lineTo(p[0]+cos(g)*r,p[1]+sin(g)*r):c.moveTo(p[0]+cos(g)*r,p[1]+sin(g)*r)}c.stroke()}}}
 c.globalAlpha=1}
