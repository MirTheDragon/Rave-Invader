/* ---------- WEAPONS: barrels, missiles and the railgun ----------
   Form 1 has one gun and every form adds one. Form 3 adds seeking missiles, form 4 the railgun, which has its own button (wing.js).
   Missiles load by themselves while fire is held, and use no ammo. */
const GUNS=[null,[0],[-.34,.34],[-.5,0,.5],[-.72,-.26,.26,.72],[-1,-.5,0,.5,1],[-1.25,-.78,-.28,.28,.78,1.25],[-1.45,-1,-.52,0,.52,1,1.45],[-1.62,-1.16,-.7,-.24,.24,.7,1.16,1.62]],GUNY=-.22; // barrel positions in world units
const tipZ=(t,x)=>-FORMS[t].lead(abs(x)/FORMS[t].span)+.34;                 // how far ahead of the ship's centre the muzzle sits
const LANEW=6.5*SPAN; // world units per unit of u at the ship
const muzzles=t=>GUNS[t].map(x=>({du:x*SHS/LANEW,z:max(.004,tipZ(t,x)*SHS/DEPTH)}));
const ARMS={mis:[0,0,0,2,3,3,4,5,6],misT:[0,0,0,2.8,2.6,2.4,2.3,2.2,2],charge:.4};
function hitFoe(e,dmg,hot,x,y,q){if(warded(e,dmg))return bounce(e,x,y,q);if(e.f?.hard){e.flash=.6;return burst(x,y,q*.35,2,200)}e.hp-=dmg;e.flash=1;if(e.hp<=0){e.dead=1;kill(e,x,y,q,hot)}else burst(x,y,q*.5,5,e.hue)}
function hitBoss(B,dmg,u,h){if(B.shift>0||B.dying)return;if(B.pack)return packHit(B,dmg,u,h);if(B.def?.armor){let k=B.def.armor(B,u);if(B.stun>0)k=max(k,1.25);if(!k){const[x,y,q]=place(u,B.vz??B.z,1.5);B.ping=1;burst(x,y,q*.5,2,210);return}dmg*=k}if(B.def?.survive){dmg*=VOIDEQ[G.tier]||1;B.near=max(0,B.near-dmg*.0018);voidHit(B,dmg/VOIDEQ[G.tier]/SEGD[G.tier]);B.flash=1;G.score+=Math.round(5*dmg);const[x,y]=place(u,B.z);burst(x,y,.4,3,h);return}{const l=layerNow(B);if(l=='shields')h=175;else if(l=='pdcs'||l=='warp')h=265}B.hp-=B.def?dmg/SEGD[G.tier]:dmg;const st=B.stage||1,n=B.stages||3;if(st<n)B.hp=max(B.hp,B.max*(1-st/n)-.001);B.flash=1;G.score+=Math.round(5*dmg);const[x,y]=place(u,B.z);burst(x,y,.4,5,h);if(B.hp<=0&&!B.def)bossDown(B);else hud()}
function arms(dt){
 const t=G.tier,on=IN.fire&&G.mode=='play';
 G.misT=max(0,G.misT-dt);
 if(on&&ARMS.mis[t]&&G.misT<=0){G.misT=ARMS.misT[t];const n=ARMS.mis[t],taken=new Set();
  for(let i=0;i<n;i++){const s=n>1?i/(n-1)*2-1:0,tg=G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.f?.hard&&e.z>.12&&!taken.has(e)).sort((a,b)=>a.z+abs(a.u-G.u-s*.6)*.5-b.z-abs(b.u-G.u-s*.6)*.5)[0];if(tg)taken.add(tg);
   G.mis.push({u:G.u+s*.09,z:.012,vu:s*1.5,h:i/n*360+T*90,t:0,tg,tr:[]})}IN.cock=max(IN.cock||0,.35)}
 for(const m of G.mis){m.t+=dt;const B=G.boss,tg=m.tg&&!m.tg.dead&&m.tg.z>m.z-.02?m.tg:null,z0=m.z,aim=tg?tg.u:B?B.u:null;
  m.vu*=Math.exp(-dt*3.2);m.u+=m.vu*dt;if(aim!=null&&m.t>.18)m.u=lerp(m.u,aim,1-Math.exp(-dt*7*min(1,m.t*1.6)));m.z+=dt*(.16+min(1,m.t*1.3)*.95);
  m.tr.unshift([m.u,m.z]);if(m.tr.length>12)m.tr.pop();
  let hit=null;for(const e of G.ents)if(!e.dead&&!isPick(e)&&z0<=e.z+.02&&m.z>=e.z-.02&&abs(m.u-e.u)<e.r+.065){hit=e;break}
  if(hit){m.dead=1;boom(hit.u,hit.z,hit)}
  else if(B&&z0<=B.z&&m.z>=B.z-.03&&bossD(B,m.u)<bossW(B,.36)){m.dead=1;boom(m.u,B.z-.02);hitBoss(B,1.6,m.u,m.h)}
  // point defence: while that bar stands, the boss shoots missiles down before they arrive
  if(!m.dead&&B&&!B.dying&&m.t>.25&&m.z>min(.9,B.z)-.30&&layerNow(B)=='pdcs'){m.dead=1;const[x,y,q]=place(m.u,m.z);fxSparks(x,y,9,300*unit,50);fxRing(x,y,60*q*unit,200,.3,3);flare(m.u,m.z,200,2.5,.25);if(!(T-B.pdT<4)){B.pdT=T;pop(x,y,'SHOT DOWN',200)}}
  if(m.z>1.05||m.t>2.6)m.dead=1}
 G.mis=G.mis.filter(m=>!m.dead);
 if(G.rail){for(const r of G.rail)r.t+=dt;G.rail=G.rail.filter(r=>r.t<.9);if(!G.rail.length)G.rail=null}}
// A missile bursts: a fireball, and a shock ring on the road that marks the splash. Everything inside the ring is hurt, and more so near the middle.
const SPLASH={u:.33,z:.085},BOOM=.6;
function boom(u,z,hit){
 const[x,y,k]=place(u,z);WP.booms.unshift({u,z,t:0,r:random()*9});WP.booms.length=min(WP.booms.length,6);
 fxSparks(x,y,14,(240+420*k)*unit,28);flare(u,z,28,5.5,.45);G.shake=max(G.shake,.22);
 for(const e of G.ents){if(e.dead||isPick(e))continue;const d=hypot((e.u-u)/SPLASH.u,(e.z-z)/SPLASH.z);if(e!==hit&&d>1)continue;
  const[a,b,q]=place(e.u,e.z);hitFoe(e,e===hit?3:d<.55?2:1,false,a,b,q)}}

/* Seen: barrels under the hull, missiles as solid bodies, the rail as light in the overlay. */
const WP={b:[],m:[],f:[],booms:[]};
function makeWeapons(){
 const g=new THREE.CylinderGeometry(.045,.075,1,7);g.rotateX(PI/2);g.translate(0,0,.5);
 const mt=litMat(`c=rgbLit(n,v,uHue,vec3(.10,.11,.15))*.7;c+=hue2(uHue+.5)*smoothstep(.09,.03,vO.z)*1.2;c*=.6+.4*step(.0,sin(vO.z*40.)+.6);`);
 for(let i=0;i<8;i++){const o=new THREE.Mesh(g,mt);ship.add(o);WP.b.push(o)}WP.bm=mt;
 const body=new THREE.CylinderGeometry(.0,.1,.55,6);body.rotateX(-PI/2);const fin=new THREE.OctahedronGeometry(.2,0);fin.scale(1,.12,.6);fin.translate(0,0,.2);const fl=new THREE.ConeGeometry(.09,.7,6);fl.rotateX(PI/2);fl.translate(0,0,.6);
 for(let i=0;i<12;i++){const o=new THREE.Group(),m=litMat(`c=hue2(uHue)*(.35+.4*max(n.y,0.))+rgbLit(n,v,uHue,vec3(.15))*.5;`),f=litMat(`c=mix(vec3(1.),hue2(uHue+.08),smoothstep(.25,.7,vO.z));`);
  o.add(new THREE.Mesh(body,m),new THREE.Mesh(fin,m),new THREE.Mesh(fl,f));o.m=m;o.f=f;o.visible=false;S3.add(o);WP.m.push(o)}}
function makeBooms(){const g=new THREE.IcosahedronGeometry(1,4);for(let i=0;i<6;i++){const m=mat({side:THREE.DoubleSide,uniforms:{uK:{value:0},uS:{value:0}},
 vertexShader:`uniform float uK,uS;varying vec3 vO;varying float vN;float ns(vec3 p){return sin(p.x*3.1+uS)*sin(p.y*3.7+uS*1.7)*sin(p.z*3.3-uS)+.5*sin(p.x*7.+p.y*5.+uS*3.)*sin(p.z*8.-uS);}
 void main(){vO=position;vN=ns(position+vec3(0.,-uK*.8,0.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+vN*.32),1.);}`,
 fragmentShader:`uniform float uK,uS;varying vec3 vO;varying float vN;void main(){float q=sin(vO.x*11.+uS)*sin(vO.y*12.-uS)*sin(vO.z*10.+uS*2.)*.35+vN*.4+.5;if(q<uK*1.25-.2)discard;
 float h=clamp(1.15-uK*1.5+vN*.45,0.,1.);vec3 c=mix(vec3(.30,.02,.05),vec3(1.,.22,.03),smoothstep(0.,.4,h));c=mix(c,vec3(1.,.72,.12),smoothstep(.35,.7,h));c=mix(c,vec3(1.,.98,.9),smoothstep(.7,1.,h));gl_FragColor=vec4(c,1.);}`}),o=new THREE.Mesh(g,m);o.visible=false;o.frustumCulled=false;S3.add(o);WP.f.push(o)}}
function drawBooms3(dt){for(const b of WP.booms)b.t+=dt;WP.booms=WP.booms.filter(b=>b.t<BOOM);
 WP.f.forEach((o,i)=>{const b=WP.booms[i];o.visible=!!b;if(!b)return;const k=b.t/BOOM;at3(o,b.u,.5+k*.6,b.z);o.scale.setScalar(.35+1.35*(1-(1-k)**3));o.rotation.set(b.r,b.r*2+k,0);o.material.uniforms.uK.value=k;o.material.uniforms.uS.value=b.r})}
// Fragment clouds: glowing-edged splinters that burst out of an asteroid, then hang and tumble.
const NFR=26,FR={};
function makeClouds(){const m=mat({uniforms:common(),vertexShader:`varying vec3 vP;varying vec3 vO;void main(){vO=position;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vP;varying vec3 vO;${GLSL_LIT}void main(){${FACE}float d=max(0.,dot(n,normalize(vec3(.3,.8,.5))));vec3 c=vec3(.52,.48,.58)*(.45+d)+shotL(vP,n)*.4+vec3(1.,.42,.12)*1.5*(smoothstep(.55,1.,length(vO))*.9+pow(1.-max(dot(n,v),0.),2.)*.8)*(.8+.5*uBeat);gl_FragColor=vec4(c,1.);}`});
 const g=new THREE.TetrahedronGeometry(1,0);g.scale(1,.55,.8);FR.m=new THREE.InstancedMesh(g,m,NCL*NFR);FR.m.frustumCulled=false;FR.o=new THREE.Object3D();
 FR.s=Array.from({length:NFR},(_,i)=>({a:rnd(0,TAU),r:Math.sqrt((i+.5)/NFR),h:rnd(.1,2.2),q:rnd(.14,.42),w:rnd(-3,3)}));S3.add(FR.m)}
function drawClouds3(){const o=FR.o;let j=0;
 for(const q of G.clouds){const k=1-Math.exp(-q.t*7),f=clamp((CLOUD.life-q.t)*1.6);for(const p of FR.s){const a=p.a+q.h+q.t*.25;
   at3(o,q.u+cos(a)*p.r*CLOUD.u*k*q.s,.55+(p.h-.45)*k+.08*sin(q.t*2+p.a),q.z+sin(a)*p.r*CLOUD.z*k*q.s);o.rotation.set(p.w*q.t+p.a,p.w*q.t*.7,p.a);o.scale.setScalar(p.q*f*(1+M.pulse*.15)*nearK(-o.position.z));o.updateMatrix();FR.m.setMatrixAt(j++,o.matrix)}}
 FR.m.count=j;FR.m.visible=j>0;FR.m.instanceMatrix.needsUpdate=true}
function drawBooms2(){const low=-19*unit*6/Ra;for(const b of WP.booms){const k=b.t/BOOM,e=1-(1-k)**3,n=30;
  for(const[w,col,al,s]of[[9,'#ff5a1a',.55,1],[3.5,'#fff3d0',1,1],[2.5,'#ff2a5a',.8,.68]]){P();for(let i=0;i<=n;i++){const a=i/n*TAU,p=place(b.u+cos(a)*SPLASH.u*e*s,max(-.01,b.z+sin(a)*SPLASH.z*e*s),low);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}
   c.globalAlpha=al*(1-k);c.lineWidth=max(1,w*unit*(.5+persp(b.z))*(1-k*.6));c.strokeStyle=col;c.stroke()}}c.globalAlpha=1}
function drawWeapons3(){
 const t=clamp(G.tier||1,1,MAXT),tw=min(t,3.5),k=SH.k;WP.b.forEach((o,i)=>{const x=GUNS[t][i];o.visible=x!=null;if(!o.visible)return;const tip=tipZ(t,x),L=.75+.12*tw;o.position.set(x,GUNY+.05+FORMS[t].y(abs(x)/FORMS[t].span)*.5,-tip+(FXV.flash.length?.12:0));o.scale.set(1+.12*tw,1+.12*tw,L*max(.02,k))});WP.bm.uniforms.uHue.value=T*.05;
 WP.m.forEach((o,i)=>{const m=G.mis[i];o.visible=!!m;if(!m)return;at3(o,m.u,.35+.5*sin(min(1,m.t*1.4)*PI),m.z);const p=m.tr[2]||m.tr[0];o.rotation.set(0,p?-(m.u-p[0])*9:0,T*9+i);o.scale.setScalar(1.25);o.m.uniforms.uHue.value=o.f.uniforms.uHue.value=m.h/360})}
function drawWeapons2(){
 c.lineCap='round';
 for(const m of G.mis){const h=.35+.5*sin(min(1,m.t*1.4)*PI);for(let i=m.tr.length-1;i>0;i--){const a=place(...m.tr[i],h-.53),b=place(...m.tr[i-1],h-.53),f=1-i/m.tr.length;P();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.globalAlpha=f*.75;c.lineWidth=max(1,11*b[2]*unit*f);c.strokeStyle=hs(m.h+i*24,100,64);c.stroke()}}c.globalAlpha=1;
 const nose=place(G.u,tipZ(max(4,G.tier),.0)*SHS/DEPTH,GUNY);
 if(G.railC>0||G.railN>0){const k=clamp(1-railWait()/(G.railC>0?G.railW:1))*.9+.1;for(let i=0;i<10;i++){const a=i/10*TAU+T*5,r=(1-k)*130*unit+8*unit;P();c.moveTo(nose[0]+cos(a)*r*1.5,nose[1]+sin(a)*r*1.5);c.lineTo(nose[0]+cos(a)*r,nose[1]+sin(a)*r);c.lineWidth=2.5*unit;c.strokeStyle=hs(i*36+T*300,100,68);c.stroke()}
  P();c.arc(nose[0],nose[1],(4+26*k)*unit,0,TAU);c.fillStyle=hs(T*500,100,70);c.fill();P();c.arc(nose[0],nose[1],(3+15*k)*unit,0,TAU);c.fillStyle='#fff';c.fill()}
 for(const R of G.rail||[]){const f=1-R.t/.9,pt=[],hu=R.i?R.i==1?120:-150:0,ws=1-.12*(R.i||0);if(f<=0)continue;for(let i=0;i<=26;i++)pt.push(place(R.u,lerp(tipZ(max(4,G.tier),0)*SHS/DEPTH,1.05,(i/26)**1.7),GUNY*(1-i/26)));
  const path=(w,s,al,o=0,h)=>{c.globalAlpha=al;for(let i=1;i<pt.length;i++){const a=pt[i-1],b=pt[i],q=j=>o?sin(j*1.15-R.t*26+h)*o*unit*pt[j][2]*(1+R.t*3):0;P();c.moveTo(a[0]+q(i-1),a[1]);c.lineTo(b[0]+q(i),b[1]);c.lineWidth=max(1,w*ws*b[2]*unit*f);c.strokeStyle=typeof s=='string'?s:hs(s+hu+i*30-T*400+7200,100,62);c.stroke()}};
  path(230,190,.22*f);path(120,200,.5*f);path(62,185,.9*f);path(30,'#fff',f);for(let h=0;h<(G.rail.length>1?3:4);h++)path(8,h*90,f,64+14*(R.i||0),h*1.6+(R.i||0));c.globalAlpha=1}}
