/* ---------- PREVIEWS ----------
   A menu of its own for every place and every boss, each playable at once. A preview ends back here, so the next one is a tap away.
   G.lab is the preview being played, LAB the choices that hold for all of them. */
const LAB={tier:clamp(+(store.get('ri-lab-tier')||6),1,MAXT),safe:store.get('ri-lab-safe')=='1',wild:false,tab:0,last:null};
const LABPN={battle:'Fleet battle',quarry:'Black hole quarry',ring:'Ringworld',dyson:'Dyson swarm',relay:'Relay',warworlds:'War worlds',hole:'Black hole',pulsar:'Neutron star',star:'Star',unmaker:'Deconstructor',kerr:'Spinning black hole',deep:'Open dark'};
const LABS=(()=>{const P=JUMP.map(([n,,,w],i)=>({n:i?n:WORLDNAMES[0],i,place:1,w:w||i==0})),B=TITANS.map((d,i)=>({n:d.name,i,d})),o=B.filter(b=>!b.d.mini);
 {const i=o.findIndex(b=>b.d.survive);o.splice(i+1,0,{...o[i],n:o[i].n+', 10% left',vp:.10},{...o[i],n:'What It Was Hiding: second form',vp:0},{...o[i],n:'What Looks Back: third form',vp:0,f:2});const v=o.findIndex(b=>b.d.type=='vesper');o.splice(v+1,0,{...o[v],n:'The Vesper Queen: extra stage',uni:1})}
 for(const k in ASC.of){const i=o.findIndex(b=>b.d.type==k);o.splice(i+1,0,{...o[i],n:o[i].n+': second form',two:1})}
 return[['Ships',[]],['Places',P.filter(p=>!p.w)],['Planets',P.filter(p=>p.w)],['Mini bosses',B.filter(b=>b.d.mini)],['Giant bosses',o.filter(b=>!SHIPS.has(b.d.type))],['Warships',o.filter(b=>SHIPS.has(b.d.type))],['Harder enemies',Object.keys(HK).map(k=>({n:HK[k].name,foe:k}))],
  // from one place to the next: the way past it, the jump, and the way in
  ['Ways in and out',ROUTE.slice(0,16).map((r,i)=>[r,i+1]).filter(([r])=>!alHole(1+ROUTE.indexOf(r))).map(([r,w])=>{const n=ROUTE[w%ROUTE.length],N=r=>r[0]=='orbit'?WORLDNAMES[r[1]]:LABPN[r[0]];return{n:`${N(r)} to ${N(n)}`,tr:w}})],
  ['Songs',Object.keys(OSTN).map(k=>({n:OSTN[k],song:k}))],
  // every way to meet the wingman. They need no lost lives: the wingman comes after two seconds
  ['Wingman',[[b=>b.d.mini,'a small boss'],[b=>!b.d.mini&&!SHIPS.has(b.d.type),'a giant boss'],[b=>SHIPS.has(b.d.type),'a warship']].map(([f,n])=>({...B.find(b=>f(b)&&!b.d.survive&&!b.d.drive),n:'Rescue from '+n,ally:1})).concat({n:'Leaving with an excuse',ally:1,al:'bye'},{n:'Radio check: every line',ally:1,al:'talk'})]]})();
// A preview needs the music question answered too. Without an answer it waits on the start screen, and starts as soon as there is one.
// The wingman previews: a call after two seconds, and what each of them wants to show.
function labAlly(dt){const k=G.lab.al,A=G.al;G.alT+=dt;if(!A){if(k=='hole'){if(G.alW==G.wave)labEnd('The wingman turned back before the event horizon');return}if(!G.alIn&&G.alT>2){G.alIn=1;if(G.boss)G.boss.helped=1;allyCall()}else if(G.alIn&&k=='bye')labEnd('The wingman only stays for boss fights');return}
 if(A.st!='on')return;if(k=='bye'&&A.t>4&&A.bye==null){A.bye=2.5;alTalk('well',1,3.2)}
 if(k=='talk'){A.six=1;A.idle=99;if(!AL.bub){const L=Object.values(ALSAY).flat(),i=G.alN=(G.alN??-1)+1;if(i>=L.length)return labEnd('Radio check: done');AL.bub={s:L[i],t:0,l:1.9}}}}
async function labPlay(p){if(p.song){if(SRC!='game'&&!await listenTo('game'))return;LAB.last=null;TUNE.pick(p.song);srcPaint();$('labstat').textContent=`Playing: ${p.n}`;return labPaint()}
 if(!srcOk()){if(!await listenTo(SRC)){$('labstat').textContent=$('msg').textContent;return}}labStart(p)}
function labStart(p){LAB.last=p;LAB.next=null;G.alIn=0;G.alN=AL.bub=null;$('lab').hidden=true;if(p.tr){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;begin({wave:p.tr,left:18});G.len=18}else if(p.foe){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;begin({wave:max(9,HK[p.foe].from),left:90,world:1});G.len=90;G.hkT=2}else if(p.al){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;const l=p.l||(p.al=='talk'?140:60);begin({wave:p.w||3,left:l,...p.w?{}:{world:1}});G.len=l}else if(p.place)jump(p.i);else tryTitan(p.i,LAB.wild&&p.d.type!='void'?24:undefined);
 if(p.two&&G.boss){G.boss.t=2;ascend(G.boss)}if(p.uni&&G.boss){const B=G.boss;B.t=2;packStart(B);for(const q of B.pack){q.dying=1}B.uni=1;B.max=B.hp=1;B.vk=2;B.rise=.3;B.shift=3;B.stage=3;B.busy=7;B.drive=.4}G.lab=p;G.tier=p.ally?2:LAB.tier;if(p.ally){G.lives=2;G.alT=0}G.ammo=clip();G.armor=ARMOR[G.tier];if(p.d){if(G.boss&&LAB.wild&&!p.d.survive){G.boss.wild=1;if(!G.boss.pack)G.boss.hp=G.boss.max=segSum(G.boss);G.boss.name=p.d.name+' Unchained'}}hud()}
function labEnd(stat){G.mode='over';G.trial=null;G.boss=null;G.voy=G.fall=G.sling=null;G.q=[];G.shots=[];G.mis=[];G.rail=null;IN.fire=false;IN.x=IN.l=IN.r=0;labOpen(stat)}
function labOpen(stat=''){$('labstat').textContent=stat;$('menu').hidden=true;$('lab').hidden=false;$('hud').hidden=$('pads').hidden=true;labPaint();$('lab').scrollTop=0}
function labClose(){LAB.next=null;$('lab').hidden=true;if(G.mode=='pause'){G.mode='over';G.boss=null}G.lab=null;G.trial=null;menu('','','Play')}
function labPaint(){const L=$('lab'),on=G.lab&&G.mode=='pause';$('labgo').hidden=!on;{const q=$('qr');L.append(q);q.hidden=!on}$('labre').hidden=!LAB.last;if(LAB.last)$('labre').textContent=`Play ${LAB.last.n} again`;
 $('labship').textContent=`Ship form ${LAB.tier}`;$('labsafe').textContent=`Ship can be hurt: ${LAB.safe?'No':'Yes'}`;$('labsafe').setAttribute('aria-pressed',LAB.safe);$('labwild').textContent=`Bosses: ${LAB.wild?'Unchained':'Normal'}`;$('labwild').setAttribute('aria-pressed',LAB.wild);$('labwild').hidden=LAB.tab<3||LAB.tab>5;$('shv').hidden=LAB.tab!=0;if(!LAB.tab)shvOpen();
 [...$('labtabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==LAB.tab));
 $('lablist').replaceChildren(...LABS[LAB.tab][1].map(p=>{const b=document.createElement('button');b.textContent=p.n;if(p==LAB.last||p.song&&TUNE.on&&TUNE.cur==p.song)b.className='last';b.onclick=()=>labPlay(p);return b}))}
LABS.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{LAB.tab=i;labPaint()};$('labtabs').append(b)});
const labTier=d=>{LAB.tier=clamp(LAB.tier+d,1,MAXT);store.set('ri-lab-tier',LAB.tier);if(G.lab&&G.mode=='pause'){G.tier=LAB.tier;G.ammo=clip();G.armor=ARMOR[G.tier]}labPaint()};
$('labless').onclick=()=>labTier(-1);$('labmore').onclick=()=>labTier(1);
$('labsafe').onclick=()=>{LAB.safe=!LAB.safe;store.set('ri-lab-safe',LAB.safe?'1':'0');labPaint()};$('labwild').onclick=()=>{LAB.wild=!LAB.wild;labPaint()};
$('labgo').onclick=()=>{$('lab').hidden=true;G.mode='play';TUNE.play();$('hud').hidden=$('pads').hidden=false};$('labre').onclick=()=>labPlay(LAB.last);
$('labback').onclick=labClose;$('labopen').onclick=()=>{if(G.mode=='pause'){G.mode='over';G.boss=null}labOpen()};
/* THE SHIP VIEWER: every form of the ship, turning on the spot. Arrows go from form to form, a finger turns it. It shares the hull and the shaders of the
   game's ship (ship.js), in a scene and on a canvas of its own, and only runs while it can be seen. */
const SHV={t:0,yaw:.6,pit:.34,form:0,r:null,drag:null};
const SHVSAY=[,'One gun. The ship every run begins with.','Two guns, and more punch in each.','Three guns. Loads seeking missiles.','Four guns. The railgun comes with it.','Five guns and a plate of armor.','Six guns, two plates, more missiles.','Seven guns. The rail fires twice.','Eight guns, two fighters at its side, and the rail fires three times.'];
function shvInit(){const cv=$('shc'),r=SHV.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(min(2,devicePixelRatio||1));SHV.s=new THREE.Scene();SHV.c=new THREE.PerspectiveCamera(32,1,.1,60);SHV.c.position.set(0,0,9.2);
 const g=SHV.g=new THREE.Group();SHV.s.add(g);const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.BufferAttribute(shapes[1].slice(),3));G0.setAttribute('aS',SH.g.attributes.aS.clone());G0.setIndex(SH.g.index.clone());
 const U=SHV.u={...common(),uL:{value:1},uGrow:{value:0},uArm:{value:0},uIce:{value:0},uHue:{value:0},uHurt:{value:0}};SHV.m=new THREE.Mesh(G0,mat({side:THREE.DoubleSide,uniforms:U,vertexShader:SH.m.vertexShader,fragmentShader:SH.m.fragmentShader}));SHV.m.frustumCulled=false;g.add(SHV.m);
 const fl=new THREE.ConeGeometry(.15,1,10);fl.rotateX(PI/2);fl.translate(0,0,.5);SHV.fm=litMat(`c=mix(vec3(1.),hue2(uHue+vO.z*.5),smoothstep(0.,.5,vO.z));`);SHV.f=Array.from({length:7},()=>{const f=new THREE.Mesh(fl,SHV.fm);g.add(f);return f});
 const bl=new THREE.CylinderGeometry(.045,.075,1,8);bl.rotateX(PI/2);bl.translate(0,0,.5);const bm=litMat(`c=rgbLit(n,v,uHue,vec3(.10,.11,.15))*.7;c+=hue2(uHue+.5)*smoothstep(.09,.03,vO.z)*1.2;`);SHV.b=Array.from({length:8},()=>{const b=new THREE.Mesh(bl,bm);g.add(b);return b});
 const cr=new THREE.Mesh(ship.crown.geometry.clone(),ship.crown.material.clone());cr.material.uniforms={...ship.crown.material.uniforms,uL:{value:1},uHue:U.uHue};cr.frustumCulled=false;cr.renderOrder=1;g.add(cr);SHV.crown=cr;
 cv.addEventListener('pointerdown',e=>{SHV.drag=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}});cv.addEventListener('pointermove',e=>{if(!SHV.drag)return;SHV.yaw+=(e.clientX-SHV.drag[0])*.012;SHV.pit=clamp(SHV.pit+(e.clientY-SHV.drag[1])*.008,-1.2,1.3);SHV.drag=[e.clientX,e.clientY]});for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>SHV.drag=null)}
function shvSet(t){t=(t-1+MAXT)%MAXT+1;SHV.form=t;const F=FORMS[t],a=SHV.m.geometry.attributes.position;a.array.set(shapes[t]);a.needsUpdate=true;SHV.u.uL.value=t;SHV.grow=1;SHV.crown.visible=t==MAXT;
 SHV.f.forEach((f,i)=>{const q=F.flame[i];f.visible=!!q;if(!q)return;const x=abs(q[0])/F.span;f.position.set(q[0],F.y(x),lerp(F.lead(x),F.tail(x),.95));f.userData.s=q[1]});
 SHV.b.forEach((b,i)=>{const x=GUNS[t][i];b.visible=x!=null;if(x!=null){const w=.12*min(t,3.5);b.position.set(x,GUNY+.05+F.y(abs(x)/F.span)*.5,-tipZ(t,x));b.scale.set(1+w,1+w,.75+w)}});
 $('shn').textContent=TIERS[t].n;$('shlv').textContent=`Level ${t} of ${MAXT}`;$('shx2').textContent=`${SHVSAY[t]} ${CLIPS[t]} bullets.`}
function shvOpen(){if(!SHV.r)shvInit();if(!SHV.form)shvSet(LAB.tier);if(SHV.on)return;SHV.on=true;let lt=performance.now();const go=now=>{if($('lab').hidden||LAB.tab){SHV.on=false;return}requestAnimationFrame(go);const dt=min(.05,(now-lt)/1000);lt=now;const el=$('shc'),w=el.clientWidth,h=el.clientHeight;if(!w)return;if(SHV.w!=w||SHV.h!=h){SHV.w=w;SHV.h=h;SHV.r.setSize(w,h,false);SHV.c.aspect=w/h;SHV.c.updateProjectionMatrix()}
  SHV.t+=dt;if(!SHV.drag)SHV.yaw+=dt*.7;const F=FORMS[SHV.form],k=1.62/max(1.1,F.span)*(w/h<1.2?1.22:1.4);SHV.grow=max(0,SHV.grow-dt*2);SHV.u.uGrow.value=SHV.grow*.9;SHV.u.uHue.value=SHV.t*.04+SHV.form*.21;SHV.fm.uniforms.uHue.value=SHV.u.uHue.value;SHV.g.scale.setScalar(k*(1-.25*SHV.grow**2));SHV.g.rotation.set(SHV.pit,SHV.yaw,0);
  for(const f of SHV.f)if(f.visible){const s=f.userData.s;f.scale.set(s,s,s*(.75+.25*sin(SHV.t*23)+.2*random()))}SHV.r.render(SHV.s,SHV.c)};requestAnimationFrame(go)}
$('shp').onclick=()=>shvSet(SHV.form-1);$('shq2').onclick=()=>shvSet(SHV.form+1);
addEventListener('keydown',e=>{if($('lab').hidden||LAB.tab)return;if(e.key=='ArrowLeft')shvSet(SHV.form-1);else if(e.key=='ArrowRight')shvSet(SHV.form+1)});
