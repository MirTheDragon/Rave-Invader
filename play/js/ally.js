/* ---------- THE WINGMAN ----------
   A form 5 pilot who comes in at the side of the screen in two cases only: when a ship of form 1 or 2 is about to lose a boss fight, and on the way
   to a black hole, where it flies along until just before the event horizon and then veers off. It never crosses it. When the boss is dead it has an
   excuse, and leaves. It fires the same bullets as the ship (G.shots), watches the ship and the boss, and talks about what it sees.
   G.al: {st: in, on, out, sd: side of the screen, t: time in this state, hole: came for the black hole, n: shots left in the burst, cd}.
   Its place is set in screen pixels, so it can never cover the road ahead. */
const AL={o:null,m:null,f:[],x:0,y:0,bub:null,said:-99},HOLES={hole:1,kerr:1},alHole=w=>!!HOLES[routeOf(w)[0]],
 ALGUN={burst:20,gap:.062,rest:[1.5,2.1],dmg:1.25,foe:1.5},
 ALSAY={hello:['Did someone call in the fleet?'],six:['I got your 6.'],boss:['This guy is no joke.','Aim for the big one.','Keep moving. I keep shooting.'],stage:['Now it is angry.','That hurt it. Again!'],low:['It is bleeding. Finish it!'],hit:['Stay with me!','Shake it off, pilot.'],rel:['Changing mags.'],
  cover:['Reload. I cover you.','You load, I shoot.'],left:['Break left!','Go left, now!'],right:['Break right!','Go right, now!'],save:['Got the one on your nose.','That one was mine.'],rail:['Nice shot!','Now that is a cannon.'],roll:['Smooth.','Show-off.'],zip:['Wait for me!'],win:['Scratch one monster.','Drinks are on you.'],
  come:['Black hole? You are not going there alone.','I fly you to the edge. Not further.'],hole:['Black hole approaching. This guy is no joke.'],bye:['That is the horizon. I turn back here. Good luck.','This is as far as I go. Come back in one piece.'],
  well:['Sorry, someone needs me. See you around.','I am low on fuel. Back to base.','Leaving to refuel. Do not die.','The fleet is calling. Got to go.','Sorry, my dinner is getting cold.','Another distress call. You got this.']};
function makeAlly(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(shapes[5].slice(),3));g.setAttribute('aS',SH.g.attributes.aS);g.setIndex(SH.g.index);
 const U={...common(),uL:{value:5},uGrow:{value:0},uArm:{value:0},uIce:{value:0},uHue:{value:.08},uHurt:{value:0}};AL.m=mat({side:THREE.DoubleSide,uniforms:U,vertexShader:SH.m.vertexShader,fragmentShader:SH.m.fragmentShader.replace('gl_FragColor=vec4(c,1.);','c+=vec3(.40,.30,.20)*(.22+.78*max(0.,dot(n,normalize(vec3(-.3,.85,.45)))));gl_FragColor=vec4(c,1.);')});
 const o=AL.o=new THREE.Group(),h=new THREE.Mesh(g,AL.m);h.frustumCulled=false;o.add(h);
 const fl=new THREE.ConeGeometry(.15,1,8);fl.rotateX(PI/2);fl.translate(0,0,.5);const fm=litMat(`c=mix(vec3(1.),vec3(1.,.55,.15),smoothstep(0.,.5,vO.z));`),F=FORMS[5];
 for(const[x,s]of F.flame){const a=abs(x)/F.span,f=new THREE.Mesh(fl,fm);f.position.set(x,F.y(a),lerp(F.lead(a),F.tail(a),.96));f.frustumCulled=false;o.add(f);AL.f.push([f,s])}
 // At the side of the screen the road stands higher than the wingman and would hide it: its depth is pressed to the very front, in its own order.
 for(const m of[AL.m,fm]){m.vertexShader=m.vertexShader.replace(/\}\s*$/,'gl_Position.z=(gl_Position.z+gl_Position.w)*.02-gl_Position.w;}');m.needsUpdate=true}
 o.visible=false;S3.add(o)}
const alTalk=(k,force,l=2.7)=>{if(!force&&T-AL.said<4.2)return false;AL.said=T;AL.bub={s:pick(ALSAY[k]),t:0,l};return true};
function alGo(){const A=G.al;if(A.st!='out'){A.st='out';A.t=0;A.n=0}}
function allyCall(hole){G.al={st:'in',hole:!!hole,sd:G.u>0?-1:1,t:0,n:0,cd:.5,lives:G.lives,tier:G.tier,arm:G.armor,stage:G.boss?.stage||1,spin:0};AL.bub=null;alTalk(hole?'come':'hello',1);AL.said=T}
const alSpin=()=>{const A=G.al;if(A.spin<=0)A.spin=1};
// How near the event horizon is, for the two holes that are flown into: 0 far, 1 time to say so, 2 time to turn back.
const alEdge=()=>G.voy||G.sling||G.boss?.def?.survive||G.boss?.def?.drive?2:G.fall?G.fall.s>.75?2:1:PLC.now=='kerr'&&PLC.wave==G.wave?PLC.q>.47?2:PLC.q>.34?1:0:PLC.now=='hole'&&G.left<=2?1:0;
// The way out from under a marked lane: -1 left, 1 right, 0 when the ship is not in one.
function alLane(){const L=G.boss?.st?.filter(s=>!s.dead&&s.p>0&&s.p<1.2);if(!L?.length)return 0;const hit=u=>L.some(s=>u>min(s.u,s.u1)-s.w-.05&&u<max(s.u,s.u1)+s.w+.05);if(!hit(G.u))return 0;
 for(let d=.05;d<1.6;d+=.05)for(const k of[1,-1])if(abs(G.u+d*k)<.97&&!hit(G.u+d*k))return k;return 0}
function stepAlly(dt){
 if(G.lab?.ally){labAlly(dt);if(G.mode!='play')return}
 let A=G.al;const B=G.boss,near=alHole(G.wave),edge=near?alEdge():0;
 if(!A){
  if(near&&G.alW!=G.wave&&!B&&!edge&&PLC.wave==G.wave&&HOLES[PLC.now]&&!PLC.next&&PLC.warp<3){G.alW=G.wave;return allyCall(1)}
  if(B&&!B.dying&&!B.helped&&B.t>3&&G.tier<3&&G.lives<=2&&!G.voy&&!G.fall&&!G.sling&&!B.def?.survive&&!B.def?.drive&&B.type!='hole'){B.helped=1;allyCall()}return}
 A.t+=dt;A.spin=max(0,A.spin-dt/.75);
 if(A.st=='out'){if(A.t>2.2)G.al=null;return}
 if(edge==2){if(A.bye==null)alTalk('bye',1,2.6);return alGo()}
 if(A.st=='in'){if(A.t>1.5){A.st='on';A.t=0;A.cd=.1}else return}
 // Time to leave: the fight is over, so there is an excuse and it is gone.
 if(A.bye!=null){if((A.bye-=dt)<=0)alGo();return}
 const fight=B&&!B.dying;
 if(fight){A.had=B;A.over=0}else if(!A.hole&&!G.lab?.al){A.over=(A.over||0)+dt;if(A.had){A.had=null;alTalk('win',1,2.2)}if(A.over>2.6){A.bye=2.5;alTalk('well',1,3.2);return}}
 if(edge==1&&!A.warn){A.warn=1;alTalk('hole',1)}
 // What it notices, the urgent things first
 const way=alLane(),empty=G.rel>0||G.ammo<=0,tough=e=>e.f?.hard&&e.kind!='rock';
 if(G.lives<A.lives||G.tier<A.tier||G.armor<A.arm){alTalk('hit',T-AL.said>1.5);A.cd=min(A.cd,.1)}A.lives=G.lives;A.tier=G.tier;A.arm=G.armor;
 if(way&&T-(A.wayT??-9)>7){A.wayT=T;alTalk(way<0?'left':'right',T-AL.said>1.2,1.5)}
 if(B?.st)for(const s of B.st)if(s.landed&&!s.seen){s.seen=1;if((s.x??s.u)*A.sd>.15)alSpin()}
 if(G.dash>0&&!A.dsh){alSpin();if(random()<.3)alTalk('roll')}A.dsh=G.dash>0;
 if(G.rail&&!A.rl&&random()<.5)alTalk('rail');A.rl=!!G.rail;
 if(G.zip>0&&!A.zp)alTalk('zip');A.zp=G.zip>0;
 if(empty&&!A.em){A.cd=min(A.cd,.08);if(random()<.4)alTalk('cover')}A.em=empty;
 if(!A.six&&A.t>1.9&&T-AL.said>2.6){A.six=1;alTalk('six',1)}
 if(fight){const st=B.stage||1;if(st>A.stage)alTalk('stage');A.stage=st;if(!A.low&&st>=(B.stages||3)&&B.hp<B.max*.14){A.low=1;alTalk('low')}}
 if(A.six&&fight&&(A.idle=(A.idle??9)-dt)<0){A.idle=rnd(12,18);alTalk('boss')}
 // A long burst, then a reload. While the ship itself has to reload, it hurries. What flies at the ship comes first, then the boss.
 if((A.cd-=dt*(empty&&!A.n?2.2:1))>0)return;
 const L=G.ents.filter(e=>!isPick(e)&&!e.dead&&!tough(e)&&!e.f?.hard&&e.z>.13&&e.z<.7),nose=L.filter(e=>e.z<.5&&abs(e.u-G.u)<e.r+.16).sort((a,b)=>a.z-b.z)[0],any=L.sort((a,b)=>a.z+abs(a.u-G.u)*.4-b.z-abs(b.u-G.u)*.4)[0],tg=nose||(fight&&B.t>2&&!(B.shift>0)?B:any);
 if(!tg){A.cd=.12;return}
 if(A.n<=0)A.n=ALGUN.burst;
 A.n--;A.cd=A.n?ALGUN.gap:rnd(...ALGUN.rest);alShot(tg,A.n%2?1:-1);A.kick=1;if(nose&&nose!==A.nose){A.nose=nose;if(random()<.25)alTalk('save')}if(!A.n&&random()<.2)alTalk('rel')}
// One bullet, the same kind as the ship's own. It starts under the wing, slides into the lane of its target and can hit whatever is on its way.
function alShot(g,sd){const mz=.075,x=AL.x+sd*AL.w*.17,a=place(0,mz)[0],b=place(1,mz)[0],u=clamp((x-a)/(b-a),-1.15,1.15),tu=clamp(g.hu??g.u,-1,1),tz=max(.2,(g.vz??g.z)*(g===G.boss?1:.72)),q=place(u,mz,GUNY),dy=clamp((q[1]-AL.y+AL.w*.02)/(VW.p*q[2]),-1,6);
 G.shots.push({u,u0:u,du:(tu-u)/(1-Math.exp(-(tz-mz)*9)),k:9,z:mz+.012,mz,dy,al:1,hot:false,edge:false,w:.85,h:T*300%360+sd*60,tier:4,dmg:ALGUN.dmg,foe:ALGUN.foe,am:.02,wv:floor(G.ph/4)%WEAVE.length,fq:TAU*2*M.bpm/60/1.5,ph0:sd,pierce:0,last:null})}
// Where a point of the screen lies in the world, z ahead of the ship: the sums of place() turned round.
function alWorld(X,Y,z){const s=persp(z),C=cos(VW.tilt),S=sin(VW.tilt),a=X-vx-VW.ox,b=Y-VW.ay,p=VW.p*s;return[VW.cx+(a*C+b*S)/p,VW.hc-(VW.ay-a*S+b*C-VW.vy)/p,p]}
function drawAlly3(dt){const A=G.al,o=AL.o,on=!!A&&(G.mode=='play'||G.mode=='pause');o.visible=on;if(!on)return;
 const wide=W>H*1.05,w=wide?clamp(W*.11,96,150):clamp(W*.235,78,120),[sx,sy]=arch(G.u,22*unit),hx=vx+A.sd*(wide?min(W*.36,PW*.5):W/2-w*.60),near=clamp(1-(abs(sx-hx)-w)/(w*.6)); // it climbs out of the way when the ship comes to its side
 let x=hx+sin(T*1.3)*w*.05,y=min(sy,H-(wide?150:285))-w*(.30+.75*(A.up=lerp(A.up||0,near,1-Math.exp(-dt*5))))+sin(T*1.9)*w*.05,k=1,roll=sin(T*1.3+1.2)*.10,pitch=.16;
 // It flies with the ship: leans into its turns a moment later, dances on the bass, rolls out of the way of a blow.
 A.lean=lerp(A.lean||0,clamp(G.v,-2,2),1-Math.exp(-dt*4.5));A.dx=lerp(A.dx||0,-A.sd*(G.boss?.st?.some(s=>s.p>.3&&s.p<2.2&&max(s.u,s.u1)*A.sd>.35)?-.35:0),1-Math.exp(-dt*5));x+=A.lean*w*.09+A.dx*w;y-=w*.05*M.pulse+abs(A.lean)*w*.03;roll-=A.lean*.22;if(A.spin>0){const q=1-A.spin;roll+=-A.sd*TAU*q*q*(3-2*q);y-=sin(PI*q)*w*.22}
 if(A.st=='in'){const q=1-clamp(A.t/1.5),e=q*q;x+=A.sd*e*w*1.9;y+=e*H*.22;roll=-A.sd*(sin(PI*(1-q))*.9);k=1+e*.7}
 if(A.st=='out'){const q=clamp(A.t/2.2),e=q*q;x+=A.sd*e*w*2.2;y-=e*H*.26;roll=-A.sd*mgS(q*2.4)*1.25;k=1-.62*q;pitch+=.35*mgS(q*3)}
 A.kick=max(0,(A.kick||0)-dt*7);AL.x=x;AL.y=y;AL.w=w;const[X,Y,p]=alWorld(x,y,.07);o.position.set(X,Y,-DEPTH*.07+A.kick*.12);o.rotation.set(pitch,-A.sd*.10,roll+VW.tilt*0);o.scale.setScalar(k*w/(3.56*p));
 AL.m.uniforms.uHue.value=.08;for(const[f,s]of AL.f)f.scale.set(s,s,s*(A.st=='on'?.7+.4*M.pulse+random()*.15:1.7))}
// Radio talk: one small bubble over the wingman, kept to the edge of the screen.
function drawTalk(dt){const b=AL.bub,A=G.al;if(!b)return;if(!A||G.mode!='play'&&G.mode!='pause'){AL.bub=null;return}if(G.mode=='play')b.t+=dt;if(b.t>b.l){AL.bub=null;return}
 const wide=W>H*1.05,fs=wide?14:12.5,mw=wide?170:116;c.font=`600 ${fs}px Rajdhani,system-ui,sans-serif`;c.textAlign='left';c.textBaseline='middle';
 if(!b.ln){b.ln=[''];for(const w of b.s.split(' ')){const i=b.ln.length-1,n=b.ln[i]?b.ln[i]+' '+w:w;if(c.measureText(n).width>mw&&b.ln[i])b.ln.push(w);else b.ln[i]=n}}
 const lh=fs*1.15,w=max(...b.ln.map(l=>c.measureText(l).width))+16,h=b.ln.length*lh+9,k=min(1,b.t*7),ax=clamp(AL.x,16,W-16),x=clamp(ax-w/2,6,W-w-6),y=max(70,AL.y-AL.w*.34-h),tx=clamp(ax,x+12,x+w-12);
 c.save();c.globalAlpha=.94*min(k,clamp((b.l-b.t)*4));c.translate(tx,y+h);c.scale(.7+.3*k,.7+.3*k);c.translate(-tx,-y-h);rr(x,y,w,h,8);c.fillStyle='#0a0c16e0';c.fill();c.lineWidth=1.5;c.strokeStyle='#ffb45e';c.stroke();P();c.moveTo(tx-5,y+h);c.lineTo(tx,y+h+7);c.lineTo(tx+5,y+h);c.fillStyle='#ffb45e';c.fill();
 let n=floor(b.t*46);c.fillStyle='#fff4e2';b.ln.forEach((l,i)=>{c.fillText(l.slice(0,max(0,n)),x+8,y+5+lh*(i+.5));n-=l.length});c.restore()}
