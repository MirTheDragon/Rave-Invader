/* ---------- THE WINGMAN ----------
   A form 4 pilot who comes in at the side of the screen when a ship of form 1 or 2 is about to lose a boss fight. It fires short bursts and reloads for long.
   It stays on until the ship is strong again, and always veers off before a black hole. It never flies into one.
   G.al: {st: in, on, out, sd: side of the screen, t: time in this state, n: shots left in the burst, cd, talk}. Its place is set in screen pixels, so it can never cover the road ahead. */
const AL={o:null,m:null,f:[],x:0,y:0,shots:[],bub:null,said:-99},HOLES={quarry:1,hole:1,kerr:1},alHole=w=>!!HOLES[routeOf(w)[0]],
 ALGUN={burst:6,gap:.085,rest:[2.7,3.5],dmg:2.7,foe:1.5},
 ALSAY={hello:['Did someone call in the fleet?'],six:['I got your 6.'],boss:['This guy is no joke.','Aim for the big one.','Keep moving. I keep shooting.'],stage:['Now it is angry.','That hurt it. Again!'],low:['It is bleeding. Finish it!'],hit:['Stay with me!','Shake it off, pilot.'],rel:['Reloading.','Changing mags. Cover me.'],win:['Scratch one monster.','Drinks are on you.'],
  hole:['Black hole approaching. This guy is no joke.'],bye:['You are on your own in there. Good luck.'],well:['You are flying fine now. See you around.'],fly:['Still with you.','Nice flying.']};
function makeAlly(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(shapes[4].slice(),3));g.setAttribute('aS',SH.g.attributes.aS);g.setIndex(SH.g.index);
 const U={...common(),uL:{value:4},uGrow:{value:0},uArm:{value:0},uIce:{value:0},uHue:{value:.08},uHurt:{value:0}};AL.m=mat({side:THREE.DoubleSide,uniforms:U,vertexShader:SH.m.vertexShader,fragmentShader:SH.m.fragmentShader.replace('gl_FragColor=vec4(c,1.);','c+=vec3(.40,.30,.20)*(.22+.78*max(0.,dot(n,normalize(vec3(-.3,.85,.45)))));gl_FragColor=vec4(c,1.);')});
 const o=AL.o=new THREE.Group(),h=new THREE.Mesh(g,AL.m);h.frustumCulled=false;o.add(h);
 const fl=new THREE.ConeGeometry(.15,1,8);fl.rotateX(PI/2);fl.translate(0,0,.5);const fm=litMat(`c=mix(vec3(1.),vec3(1.,.55,.15),smoothstep(0.,.5,vO.z));`),F=FORMS[4];
 for(const[x,s]of F.flame){const a=abs(x)/F.span,f=new THREE.Mesh(fl,fm);f.position.set(x,F.y(a),lerp(F.lead(a),F.tail(a),.96));f.frustumCulled=false;o.add(f);AL.f.push([f,s])}
 // At the side of the screen the road stands higher than the wingman and would hide it: its depth is pressed to the very front, in its own order.
 for(const m of[AL.m,fm]){m.vertexShader=m.vertexShader.replace(/\}\s*$/,'gl_Position.z=(gl_Position.z+gl_Position.w)*.02-gl_Position.w;}');m.needsUpdate=true}
 o.visible=false;S3.add(o)}
const alTalk=(k,force,l=2.7)=>{if(!force&&T-AL.said<6.5)return;AL.said=T;AL.bub={s:pick(ALSAY[k]),t:0,l}};
function alGo(){const A=G.al;A.st='out';A.t=0;A.n=0}
function allyCall(){G.al={st:'in',sd:G.u>0?-1:1,t:0,n:0,cd:.5,k:0,lives:G.lives,stage:G.boss?.stage||1};AL.shots=[];AL.bub=null;alTalk('hello',1);AL.said=T}
function stepAlly(dt){
 if(G.lab?.ally){labAlly(dt);if(G.mode!='play')return}
 let A=G.al;const B=G.boss,away=G.voy||G.fall||G.sling;
 if(!A){if(B&&!B.dying&&!B.helped&&B.t>3&&G.tier<3&&G.lives<=2&&!away&&!alHole(G.wave)&&!B.def?.survive&&!B.def?.drive&&B.type!='hole'){B.helped=1;allyCall()}return}
 A.t+=dt;
 for(const s of AL.shots){s.t+=dt/.17;const g=s.tg;if(g.dead||g.dying||g!==G.boss&&!G.ents.includes(g)){s.dead=1;continue}
  if(s.t>=1){s.dead=1;const[x,y,q]=place(g.hu??g.u,g.z);if(g===G.boss)hitBoss(g,ALGUN.dmg,g.hu??g.u,38);else hitFoe(g,ALGUN.foe,false,x,y,q)}}
 AL.shots=AL.shots.filter(s=>!s.dead);
 if(A.st=='out'){if(A.t>2.2)G.al=null;return}
 if(A.st=='in'){if(A.t>1.5){A.st='on';A.t=0;A.next=2.2;A.cd=.1}}
 if(away)return alGo();
 if(A.st!='on')return;
 // Time to leave: a black hole is next, or the ship can look after itself again.
 if(A.bye!=null){if((A.bye-=dt)<=0)alGo();else if(A.last&&A.bye<2.6){A.last=0;alTalk('bye',1,2.5)}return}
 if(!B&&(alHole(G.wave)||G.rest>0&&alHole(G.wave+1))){A.bye=5.4;A.last=1;alTalk('hole',1);return}
 if(!B&&G.tier>=4){A.bye=2.4;alTalk('well',1,2.6);return}
 if(!A.six&&A.t>1.9){A.six=1;alTalk('six',1)}
 if(G.lives<A.lives)alTalk('hit');A.lives=G.lives;
 if(B&&!B.dying){A.had=B;const st=B.stage||1;if(st>A.stage&&A.had===B)alTalk('stage');A.stage=st;if(!A.low&&st>=(B.stages||3)&&B.hp<B.max*.14){A.low=1;alTalk('low')}}
 else if(A.had){A.had=null;A.low=0;A.stage=1;alTalk('win',1)}
 if(A.six&&(A.idle=(A.idle??9)-dt)<0){A.idle=rnd(13,20);alTalk(B?'boss':'fly')}
 // A short burst, then a long reload.
 if((A.cd-=dt)>0)return;
 const E=G.ents.filter(e=>!isPick(e)&&!e.dead&&!e.f?.hard&&e.z>.1&&e.z<.6).sort((a,b)=>abs(a.u-G.u)+a.z-abs(b.u-G.u)-b.z)[0],tg=B&&!B.dying&&B.t>2&&!(B.shift>0)&&(A.k%3||!E)?B:E;
 if(!tg){A.cd=.15;return}
 if(A.n<=0){A.n=ALGUN.burst;A.k++;A.tg=tg}
 const t=A.tg&&!A.tg.dead&&(A.tg===G.boss||G.ents.includes(A.tg))?A.tg:tg;A.n--;A.cd=A.n?ALGUN.gap:rnd(...ALGUN.rest);
 AL.shots.push({tg:t,t:0,s:A.n%2?1:-1,x:AL.x,y:AL.y});A.kick=1;if(!A.n&&random()<.25)alTalk('rel')}
// Where a point of the screen lies in the world, z ahead of the ship: the sums of place() turned round.
function alWorld(X,Y,z){const s=persp(z),C=cos(VW.tilt),S=sin(VW.tilt),a=X-vx-VW.ox,b=Y-VW.ay,p=VW.p*s;return[VW.cx+(a*C+b*S)/p,VW.hc-(VW.ay-a*S+b*C-VW.vy)/p,p]}
function drawAlly3(dt){const A=G.al,o=AL.o,on=!!A&&(G.mode=='play'||G.mode=='pause');o.visible=on;if(!on)return;
 const wide=W>H*1.05,w=wide?clamp(W*.11,96,150):clamp(W*.235,78,120),[sx,sy]=arch(G.u,22*unit),hx=vx+A.sd*(wide?min(W*.36,PW*.5):W/2-w*.60),near=clamp(1-(abs(sx-hx)-w)/(w*.6)); // it climbs out of the way when the ship comes to its side
 let x=hx+sin(T*1.3)*w*.05,y=min(sy,H-(wide?150:285))-w*(.30+.75*(A.up=lerp(A.up||0,near,1-Math.exp(-dt*5))))+sin(T*1.9)*w*.05,k=1,roll=sin(T*1.3+1.2)*.10,pitch=.16;
 if(A.st=='in'){const q=1-clamp(A.t/1.5),e=q*q;x+=A.sd*e*w*1.9;y+=e*H*.22;roll=-A.sd*(sin(PI*(1-q))*.9);k=1+e*.7}
 if(A.st=='out'){const q=clamp(A.t/2.2),e=q*q;x+=A.sd*e*w*2.2;y-=e*H*.26;roll=-A.sd*mgS(q*2.4)*1.25;k=1-.62*q;pitch+=.35*mgS(q*3)}
 A.kick=max(0,(A.kick||0)-dt*7);AL.x=x;AL.y=y;AL.w=w;const[X,Y,p]=alWorld(x,y,.07);o.position.set(X,Y,-DEPTH*.07+A.kick*.12);o.rotation.set(pitch,-A.sd*.10,roll+VW.tilt*0);o.scale.setScalar(k*w/(3.56*p));
 AL.m.uniforms.uHue.value=.08;for(const[f,s]of AL.f)f.scale.set(s,s,s*(A.st=='on'?.7+.4*M.pulse+random()*.15:1.7))}
function drawAlly2(){if(!G.al)return;c.lineCap='round';for(const s of AL.shots){const g=s.tg,[tx,ty]=place(g.hu??g.u,g.z),gx=s.x+s.s*AL.w*.15,gy=s.y-AL.w*.10,a=clamp(s.t),b=max(0,a-.34),r=(1-.6*a)*unit;
  for(const[w,l]of[[7,50],[2.6,90]]){P();c.moveTo(lerp(gx,tx,b),lerp(gy,ty,b));c.lineTo(lerp(gx,tx,a),lerp(gy,ty,a));c.lineWidth=max(1.2,w*r);c.strokeStyle=hs(34,100,l);c.globalAlpha=l>60?1:.6;c.stroke()}
  if(s.t<.45){P();c.arc(gx,gy,9*unit*(1-s.t*2),0,TAU);c.fillStyle='#ffe2b0';c.globalAlpha=.9;c.fill()}}c.globalAlpha=1}
// Radio talk: one small bubble over the wingman, kept to the edge of the screen.
function drawTalk(dt){const b=AL.bub,A=G.al;if(!b)return;if(!A||G.mode!='play'&&G.mode!='pause'){AL.bub=null;return}if(G.mode=='play')b.t+=dt;if(b.t>b.l){AL.bub=null;return}
 const wide=W>H*1.05,fs=wide?14:12.5,mw=wide?170:116;c.font=`600 ${fs}px Rajdhani,system-ui,sans-serif`;c.textAlign='left';c.textBaseline='middle';
 if(!b.ln){b.ln=[''];for(const w of b.s.split(' ')){const i=b.ln.length-1,n=b.ln[i]?b.ln[i]+' '+w:w;if(c.measureText(n).width>mw&&b.ln[i])b.ln.push(w);else b.ln[i]=n}}
 const lh=fs*1.15,w=max(...b.ln.map(l=>c.measureText(l).width))+16,h=b.ln.length*lh+9,k=min(1,b.t*7),ax=clamp(AL.x,16,W-16),x=clamp(ax-w/2,6,W-w-6),y=max(70,AL.y-AL.w*.34-h),tx=clamp(ax,x+12,x+w-12);
 c.save();c.globalAlpha=.94*min(k,clamp((b.l-b.t)*4));c.translate(tx,y+h);c.scale(.7+.3*k,.7+.3*k);c.translate(-tx,-y-h);rr(x,y,w,h,8);c.fillStyle='#0a0c16e0';c.fill();c.lineWidth=1.5;c.strokeStyle='#ffb45e';c.stroke();P();c.moveTo(tx-5,y+h);c.lineTo(tx,y+h+7);c.lineTo(tx+5,y+h);c.fillStyle='#ffb45e';c.fill();
 let n=floor(b.t*46);c.fillStyle='#fff4e2';b.ln.forEach((l,i)=>{c.fillText(l.slice(0,max(0,n)),x+8,y+5+lh*(i+.5));n-=l.length});c.restore()}
