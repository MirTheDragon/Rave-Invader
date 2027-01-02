
/* ---------- 2D OVERLAY: beams, sparks and words over the 3D scene ---------- */
const INK='#05010c',hs=(h,s=95,l=60)=>h<0?'#f4f8ff':`hsl(${h%360} ${s}% ${l}%)`,c=ctx;
const O=(f,w=5)=>{c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=INK;c.stroke()}};
const P=()=>c.beginPath(),rr=(x,y,w,h,r)=>{P();c.roundRect(x,y,w,h,r)};
function txt(s,x,y,size,fill){c.font=`900 ${size}px Orbitron,"Arial Black",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size*.24;c.strokeStyle=INK;c.strokeText(s,x,y);c.fillStyle=fill;c.fillText(s,x,y)}
// Effects that only exist on screen: shock rings and spark streaks, found by watching the game's own data.
const FXV={cuts:[],flash:[],rings:[],sparks:[],seen:[],boss:null,t:0,run:9,peak:new Float32Array(NB)};
const fxRing=(x,y,r,h,l=.5,w=9)=>{if(FXV.rings.length<14)FXV.rings.push({x,y,r,h,l,w,t:0})};
function fxSparks(x,y,n,v,h){for(let i=0;i<n&&FXV.sparks.length<90;i++){const a=(i+random()*.8)/n*TAU,k=v*rnd(.55,1.2);FXV.sparks.push({x,y,vx:cos(a)*k,vy:sin(a)*k,h:h+rnd(-40,40),t:0,l:rnd(.2,.42)})}}
function watchFx(dt){
 const I=TR[trip].v,F=FXV;
 let shot=null;const ms=[];for(const x of G.shots)if(!x.fx){x.fx=1;if(!shot||!x.edge)shot=x;ms.push({du:x.u0-G.u,z:x.mz,w:x.w,dy:x.dy})}if(shot&&F.flash.length<4)flare(G.u,.035,T*400,shot.hot?3.2:2.3,.13);if(shot&&F.flash.length<4)F.flash.push({u:G.u,t:0,r:random()*TAU,h:random()*360,tier:shot.tier||1,hot:shot.hot,ms});for(const f of F.flash)f.t+=dt;F.flash=F.flash.filter(f=>f.t<.16);
 for(const e of G.ents)if(e.flash===1&&e.hp>0){if(e.kind=='foe')bleed(e.u,e.z,7,.6,.8);const[x,y,k]=place(e.u,e.z);fxSparks(x,y,6,(160+260*k)*unit,e.hue);fxRing(x,y,46*k*unit,e.hue+180,.25,6)}
 if(F.seen.length)for(const e of F.seen)if(e.hp<=0&&e.dead){if(e.kind=='foe'){bleed(e.u,e.z,26,1,1.15);splat(e.u,e.z);flare(e.u,e.z,e.hue,3.4,.35)}const[x,y,k]=place(e.u,e.z),s=(.35+k)*unit;
  fxRing(x,y,95*s,e.hue,.45,13*s);if(I>.5)fxRing(x,y,150*s,e.hue+140,.65,7*s);fxSparks(x,y,11,430*s,e.hue+60)}
 F.seen.length=0;for(const e of G.ents)if(e.kind=='foe'||e.kind=='rock')F.seen.push(e);
 const B=G.boss;if(B&&B.flash===1){const u=B.hu??B.u;bleed(u,B.z,5,.9,1.2);const[x,y]=place(u,B.z);fxSparks(x+rnd(-30,30)*unit,y+rnd(-30,30)*unit,7,340*unit,T*300)}
 if(F.boss&&!B&&F.boss.hp<=0){bleed(F.boss.u,F.boss.z,130,1.9,1.9);for(const d of[-.6,0,.6])splat(F.boss.u+d,F.boss.z-.1,1.4);flare(F.boss.u,F.boss.z,T*90,6,1);const[x,y]=place(F.boss.u,F.boss.z);for(let i=0;i<5;i++)fxRing(x,y,(120+i*75)*unit,i*70,.6+i*.14,18-i*2);fxSparks(x,y,34,720*unit,T*200)}F.boss=B;
 for(const k of F.cuts)k.t+=dt;F.cuts=F.cuts.filter(k=>k.t<.24);
 for(const p of F.rings)p.t+=dt;F.rings=F.rings.filter(p=>p.t<p.l);
 for(const p of F.sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-3*dt;p.vx*=k;p.vy*=k}F.sparks=F.sparks.filter(p=>p.t<p.l);
}
function drawFx(){
 for(const k of FXV.cuts){const p=k.t/.24,r=k.r*(.5+p),w=14*unit*(1-p),C=cos(k.a),S=sin(k.a);P();c.moveTo(k.x-C*r,k.y-S*r);c.lineTo(k.x-S*w,k.y+C*w);c.lineTo(k.x+C*r,k.y+S*r);c.lineTo(k.x+S*w,k.y-C*w);c.closePath();c.globalAlpha=1-p*p;c.fillStyle='#f4ffe0';c.fill();c.lineWidth=2;c.strokeStyle='#7ff0ff';c.stroke()}c.globalAlpha=1;
 c.lineCap='round';
 for(const p of FXV.rings){const k=p.t/p.l,q=1-(1-k)*(1-k),r=max(.1,p.r*q),w=max(.6,p.w*(1-k));c.globalAlpha=1-k;P();c.arc(p.x,p.y,r,0,TAU);c.lineWidth=w+3;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle=hs(p.h<0?-1:p.h+k*90,100,66);c.stroke()}
 for(const p of FXV.sparks){const k=1-p.t/p.l,l=.055;c.globalAlpha=min(1,k*1.6);P();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*l,p.y-p.vy*l);c.lineWidth=5*k*unit+1;c.strokeStyle=hs(p.h,100,64);c.stroke();P();c.arc(p.x,p.y,(2.6*k+.6)*unit,0,TAU);c.fillStyle='#fff';c.fill()}
 c.globalAlpha=1}
// A blast is a rainbow comet: a head of pure colour with a second colour inside it, a long tail that runs through every colour, and strands coiling round it.
const BLAST=9;
function drawShot(s){
 const n=s.edge?max(4,BLAST-3):BLAST,len=(.1+(s.tier||1)*.012)*(s.edge?.6:1),k0=(s.w||1)*(s.hot?6.4:4.6)*(1+((s.tier||1)-1)*.06),pt=[];
 for(let i=0;i<=n;i++){const z=max(s.mz??0,s.z-len*i/n);pt.push(place(fan(s,z),z,(GUNY+(s.dy||0))*clamp(1-(z-(s.mz||0))*(s.dy?3:6))))}
 c.lineCap='round';const line=(off,w,l,sh,e=1)=>{for(let i=n;i>0;i-=e){const p=pt[i],q=pt[max(0,i-e)],f=1-i/(n+1),dx=q[0]-p[0],dy=q[1]-p[1],L=hypot(dx,dy)||1,o=off?sin(T*30-i*1.1)*off*k0*2*unit:0,o2=off?sin(T*30-(i-e)*1.1)*off*k0*2*unit:0;
   P();c.moveTo(p[0]-dy/L*o*p[2],p[1]+dx/L*o*p[2]);c.lineTo(q[0]-dy/L*o2*q[2],q[1]+dx/L*o2*q[2]);c.lineWidth=max(1,w*k0*unit*q[2]*(.25+.75*f));c.strokeStyle=hs(s.h+sh+i*38-T*500+3600*9,100,l);c.stroke()}};
 c.globalAlpha=.42;line(0,3.6,52,0,3);c.globalAlpha=1;line(0,1.9,54,0);line(0,.6,62,70,3);
 // each strand is one stroke in one colour: drawing them in pieces cost more than the rest of the shot
 if(!s.edge)for(const o of[1,-1]){P();for(let i=n;i>=0;i--){const p=pt[i],q=pt[max(0,i-1)],r=pt[min(n,i+1)],dx=q[0]-r[0],dy=q[1]-r[1],L=hypot(dx,dy)||1,a=sin(T*30-i*1.1)*o*k0*2*unit*p[2],X=p[0]-dy/L*a,Y=p[1]+dx/L*a;i<n?c.lineTo(X,Y):c.moveTo(X,Y)}c.lineWidth=max(1,.5*k0*unit*(pt[0][2]+pt[n][2])*.5);c.strokeStyle=hs(s.h+(o>0?120:240)-T*500+3600*9,100,60);c.stroke()}
 const[x,y,k]=pt[0],r=max(1.6,k0*k*unit);P();c.arc(x,y,r*1.5,0,TAU);c.fillStyle=hs(s.h+T*500,100,55);c.fill();P();c.arc(x,y,r*.85,0,TAU);c.fillStyle=hs(s.h+T*500+70,100,64);c.fill();P();c.arc(x,y,r*.3,0,TAU);c.fillStyle='#fff';c.fill()}
// Muzzle flash: petals of colour that open at the nose of the ship.
function drawFlash(){for(const f of FXV.flash){for(const m of f.ms){const k=f.t/.16,[x,y]=place(G.u+m.du,m.z,GUNY+(m.dy||0)),R=(f.tier==1?17:12)*(m.w||1)*unit*(.5+k*.9)*(f.hot?1.35:1);c.globalAlpha=1-k;
  for(let i=0;i<9;i++){const a=i/9*TAU+f.r,w=.2;P();c.moveTo(x,y);c.lineTo(x+cos(a-w)*R*.55,y+sin(a-w)*R*.55);c.lineTo(x+cos(a)*R*(i%2?1:1.5),y+sin(a)*R*(i%2?1:1.5));c.lineTo(x+cos(a+w)*R*.55,y+sin(a+w)*R*.55);c.closePath();c.fillStyle=hs(i*40+f.h,100,62);c.fill()}
  P();c.arc(x,y,R*.26,0,TAU);c.fillStyle=hs(f.h+T*500,100,78);c.fill()}}c.globalAlpha=1}
// Lightning: while it lasts, sparks run round the ship, and an arc over it shows how much is left.
function drawZip(){if(!(G.zip>0)||G.mode=='over')return;const[x,y]=arch(G.u,24*unit),k=G.zip/ZIP.t,w=SHS*VW.p*1.15;c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<4;i++){const a=(floor(T*14+i*.7)*2.4+i*1.57)%TAU,n=5;P();for(let j=0;j<=n;j++){const b=a+j*.2,r=w*(.8+.3*random()),X=x+cos(b)*r,Y=y+sin(b)*r*.5;j?c.lineTo(X,Y):c.moveTo(X,Y)}c.globalAlpha=.55*min(1,G.zip*2);c.lineWidth=5*unit;c.strokeStyle='#ffd21f';c.stroke();c.globalAlpha=min(1,G.zip*2);c.lineWidth=1.8*unit;c.strokeStyle='#fffbe0';c.stroke()}
 c.globalAlpha=.9;P();c.arc(x,y-w*.15,w*1.05,-PI/2-.75*k,-PI/2+.75*k);c.lineWidth=3.5*unit;c.strokeStyle=G.zip<1.5&&T*8%2<1?'#fff':'#ffd21f';c.stroke();c.globalAlpha=1}
// Warning lines: whatever really comes down the road draws a thin red line from itself to the row of the ship. Only the ship's own lane and the one on
// each side show them (LNW is a lane), so the warning never covers more than three lanes, arrows included. Arrows run along it towards the ship, as wide as the thing itself. In the lanes beside
// the ship the line is fainter: do not go there now. The closest thing in a lane speaks for the lane.
// It is all pixels: a grid that lies on the road, WLZ holds its rows. Colors run through the reds, rows slip sideways on the beat, and loose pixels flicker
// beside the line. It dives under the ship and ends a little behind it.
const WLR=[0,0,0],LNW=.28,WLU=.025,WLZ=Array.from({length:88},(_,j)=>-.115+.0032*j+.000125*j*j),WLC=['#8c0020','#d6002c','#ff1433','#f02a24','#b8164a','#e8303a'],
 wlh=(a,b,s)=>{const v=sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-floor(v)};
function drawWarn(){
 if(G.mode!='play')return;const sp=pace(),low=-19*unit*6/Ra,to=.05,best=new Map(),I=TR[trip].v;
 for(const e of G.ents){if(isPick(e)||e.dead||e.under||e.touched||e.hold||e.z<to+.05)continue;const du=e.u-G.u,d=abs(du)-e.r-HITW,t=e.z/(sp*e.spd),own=d<.03,n=own?0:Math.sign(du)*max(1,Math.round(abs(du)/LNW));
  if(abs(du)>1.5*LNW||t>(own?1.65:1.35))continue;const o=best.get(n);if(!o||t<o.t)best.set(n,{t,e,own,w:clamp(((own?1.65:1.35)-t)*4)})}
 // The arrows stream towards the ship one after another, faster the closer the danger. Their way adds up, so that a change of speed never makes them jump.
 {const o=best.get(0),dt=clamp(T-WLR[2],0,.05);WLR[2]=T;WLR[0]=(WLR[0]+dt*(46+(o?clamp(1.3-o.t)*22:0)))%5040;WLR[1]=(WLR[1]+dt*36)%5040}
 if(!best.size)return;const[sx,sy]=arch(G.u,22*unit),sr=SHS*VW.p*1.05,tick=floor(T*11);
 for(const[n,{t,e,own,w}]of best){const hot=clamp(1.3-t),far=own?1:.75,half=max(1,Math.round(clamp(e.r*.95,.03,.115)/WLU)),thick=half>3?2:1,gap=half+(own?13:16),run=WLR[own?0:1]|0,B=WLC.map(()=>[]);
  let p0=null,q0=null;for(let j=0;j<WLZ.length&&WLZ[j]<min(e.z,.44);j++){const p=place(e.u,WLZ[j],low),q=place(e.u+WLU,WLZ[j],low);
   if(p0){const slip=wlh(j>>1,n,tick)<(.03+.18*M.pulse)*I?(wlh(j>>1,n+9,tick)<.5?-1:1):0,arrow=i=>((j-abs(i)+run)%gap+gap)%gap<thick;
    for(let i=-half-2;i<=half+2;i++){if(abs(e.u+i*WLU-G.u)>1.5*LNW)continue; // never wider than three lanes
     const core=i==0,ar=abs(i)<=half&&arrow(i),loose=!core&&!ar&&wlh(j,i,tick)<(abs(i)<3?.045:.014)*(.4+.6*I);if(!core&&!ar&&!loose||wlh(j,i,3)<(WLZ[j]-.34)*9)continue; // far out it dissolves into pixels
    
     const g=.07,l=i+slip-.5+g,r=i+slip+.5-g,X=(a,b,k)=>a[0]+(b[0]-a[0])*k,Y=(a,b,k)=>a[1]+(b[1]-a[1])*k,cx=X(p0,q0,i),cy=Y(p0,q0,i);
     if(((cx-sx)/sr)**2+((cy-sy)/(sr*(cy>sy?.5:.62)))**2<1)continue; // under the ship
     // waves of red run towards the ship, with a hot pixel here and there
     const v=.5+.5*sin(j*.3+T*(9+5*hot)+abs(i)*.8),k=loose?(wlh(i,j,tick)<.5?0:4):wlh(j,i,tick+3)<.06*I?5:ar?abs(i)<2?5:2+floor(v*2.99):floor(v*1.99);
     B[k].push(X(p0,q0,l),Y(p0,q0,l),X(p0,q0,r),Y(p0,q0,r),X(p,q,r),Y(p,q,r),X(p,q,l),Y(p,q,l))}}
   p0=p;q0=q}
  B.forEach((b,k)=>{if(!b.length)return;P();for(let i=0;i<b.length;i+=8){c.moveTo(b[i],b[i+1]);c.lineTo(b[i+2],b[i+3]);c.lineTo(b[i+4],b[i+5]);c.lineTo(b[i+6],b[i+7]);c.closePath()}c.globalAlpha=w*far*[.6,.62,1,.95,.6,.72][k];c.fillStyle=WLC[k];c.fill()})}
 c.globalAlpha=1}
function draw(){
 const I=TR[trip].v,dt=clamp(T-FXV.t,0,.05);FXV.t=T;watchFx(dt);draw3(dt);warmStep(dt);
 // Leaving part of the last frame behind makes the ghost trails.
 c.globalCompositeOperation='destination-out';c.globalAlpha=1;c.fillStyle=`rgba(0,0,0,${trip==0?1:trip==1?.6:.4})`;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
 const q=G.shake*14*I,sx=rnd(-q,q),sy=rnd(-q,q);{ // the whole picture breathes a little on the beat
  const f=VW.f,r=(G.u*2.2-G.v*1.3)*f*(.4+.6*I);FXV.roll=lerp(FXV.roll||0,r,1-Math.exp(-dt*7)); // the chase view banks into turns
  const rad=abs(FXV.roll)*PI/180,z=`rotate(${FXV.roll.toFixed(2)}deg) scale(${(1+M.pulse*.014*I+q*.004+sin(rad)*max(W/H,H/W)).toFixed(4)})`;cv.style.transform=z;{const g=abs(VW.tilt),b=cos(g)+sin(g)*max(W/H,H/W);bg.style.transform=`rotate(${(VW.tilt*180/PI+FXV.roll).toFixed(1)}deg) scale(${(b*(1.06+.02*HA.hit[3]*I)).toFixed(3)})`}glc.style.transform=q>.3?`${z} translate(${sx}px,${sy}px)`:z}
 c.save();c.translate(sx,sy);const B=G.boss;
 drawWarn();drawBooms2();for(const s of G.shots)drawShot(s);drawFlash();drawStray(dt);drawWeapons2();drawWing2();drawZip();drawStun();drawTough();drawDog();drawHard();drawDrain();
 drawBossBar(B);
 drawFx();drawLens(dt);
 for(const p of G.parts){c.globalAlpha=1-p.t/p.l;c.fillStyle=hs(p.h+p.t*200,100,65);const r=p.r;c.save();c.translate(p.x,p.y);c.rotate(p.t*8);P();p.k==0?c.arc(0,0,r,0,TAU):p.k==1?c.rect(-r,-r*.4,r*2,r*.8):(c.moveTo(0,-r),c.lineTo(r,r),c.lineTo(-r,r));c.fill();c.restore()}c.globalAlpha=1;
 // Every word of the game stands in one column at the very top, the newest first. Nothing is written over the road.
 {const b0=banner.t>0&&WARN.t<=0,y0=G.mode!='play'?60:B?.def?.drive||B?.def?.survive||G.sling?b0?(COLW<600?126:116):82:B?b0?(COLW<600?92:82):50:WARN.t>0?66:b0?(COLW<600?62:50):20;G.wy=lerp(G.wy??y0,y0,min(1,dt*12));(G.mode=='menu'||G.mode=='pause'||G.mode=='paused'?[]:G.texts.slice(-3)).reverse().forEach((p,i)=>{const k=min(1,p.t*8);c.save();c.globalAlpha=clamp((p.l-p.t)*3)*(1-i*.3);c.translate(W/2,G.wy+(B&&G.mode=='play'?HBAR.dy:0)+i*16);c.scale(k,k);txt(p.s,0,0,i?10.5:12.5,hs(p.h,90,80));c.restore()})}
 if(G.mode=='play'){
  {const w=162,x=COLX+min(COLW*.28,150)-w/2,y=H-140-(KEYS.on?22:0),k=1-G.dodge/DODGE.rest;rr(x-2,y-2,w+4,8,4);c.fillStyle=INK;c.fill();rr(x,y,max(4,w*k),4,2);c.fillStyle=k<1?'#4a6f9c':'#7ff0ff';c.fill()} // the dodge, charging
  drawDefences(dt);
  // One quiet line under the score. The middle of the screen belongs to the game.
  if(banner.t>0&&WARN.t<=0){c.globalAlpha=clamp((1.9-banner.t)*6)*clamp(banner.t*2)*.9;const y=(B?.def?.drive||B?.def?.survive||G.sling?80:B?46:18)+(B?HBAR.dy:0);txt(banner.a,W/2,y,14,'#fff');if(banner.b){const w=banner.b.split(' '),m=COLW<600&&banner.b.length>24?Math.ceil(w.length/2):99;txt(w.slice(0,m).join(' '),W/2,y+16,10,'#aeb6d6');if(w.length>m)txt(w.slice(m).join(' '),W/2,y+28,10,'#aeb6d6')}c.globalAlpha=1}}
 drawTalk(dt);lnFlash(dt);
 if(G.voy?.ice)drawIce();
 c.restore()}
