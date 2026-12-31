/* ---------- BOSS HEALTH ----------
   Second forms (ascend.js) have a white bar over a red one. Bars at the top, one under the other. The upper one has to go before the one under it: creatures have one, warships an orange hull over a red
   core, The Sum a green shield over both. That Which Waits has one green bar, and its last form white over purple over blue. */
const SHIPS=new Set(['cube','hive','litany','throne','concord','mandate','uninvited','queen','wreck','scourge']);
const HB={red:['#ff5a5f','#e0102c','#5a0614'],orange:['#ffc06a','#ff7a10','#6a2c00'],blue:['#a6d8ff','#1f86ff','#062a66'],green:['#a8ffc0','#16d860','#04491f'],purple:['#d9a6ff','#9a2cff','#33085e'],white:['#ffffff','#dfe6f5','#5d6478']};
const layersOf=B=>B.def?.survive?B.ev?['blue','purple','white']:['green']:B.two?['red','white']:B.type=='cube'?['red','orange','green']:B.def?.warp?B.def.mini?['blue']:['purple','blue']:SHIPS.has(B.type)?['red','orange']:['red'];

/* That Which Waits, as the player left it. p: how much of the green bar is left. n: meetings, won: how often its last form was killed.
   Its wounds stay from one meeting to the next, also between games. A ship at its last form that hits it without a pause from the first beat
   to the last takes about a third in one meeting, so three are the least it can take, and weaker ships need more. When the green bar is empty it
   stops pretending: the last form comes at once, with a white, a purple and a blue bar, each one deeper than the one before. That fight has
   no clock. It ends with one of the two dead, and after a win the creature is whole again the next time round. */
const VOID=(()=>{let v;try{v=JSON.parse(store.get('ri-void')||'null')}catch{}return{p:clamp(+(v?.p??1)||0),n:+v?.n||0,won:+v?.won||0}})();
const VOIDPOOL=8800,VOIDBAR=[3700,2800,2100],VOIDTURN=4.4; // damage in the green bar; in the blue, purple and white one; seconds of the change
const VOIDEQ=[1,3.2,2.8,2.4,2,1.6,1.35,1.15,1]; // a weak ship's shots count for more in here, so that it can hold on and get somewhere
const voidSave=()=>store.set('ri-void',JSON.stringify(VOID)),voidReal=()=>!G.lab;
function voidStart(B){B.vp=voidReal()?VOID.p:G.lab.vp??1;B.max=1;B.hp=B.vp;B.len=B.left;if(B.vp<=0){B.hp=B.vp=.001;return voidLast(B)}if(B.vp<.97)say(B.name,`${Math.ceil(B.vp*100)}% of it is left`)}
// Its last form. B.vk: the bars left under the one that B.hp stands for
function voidLast(B){B.ev=1;B.vk=2;B.hp=1;B.near=.1;B.left=B.len;B.stage=2;B.mad=true;B.st=[];B.busy=4;B.name='What It Was Hiding';say(B.name,'This one can be killed')}
function voidBurst(B,n){const[x,y]=place(B.u,min(.95,B.z),2);for(let i=0;i<n;i++)fxRing(x,y,(260+190*i)*unit,[0,275,205][i%3],.8+i*.25,13);fxSparks(x,y,40,900*unit,205);flare(B.u,B.z,275,9,1);G.shake=1;for(const e of G.ents)if(!isPick(e)&&!e.f?.hard&&e.z>.05){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,e.hue)}}
const voidDrop=(B,n)=>{for(let i=0;i<n;i++)spawn(i==0&&boltOK()&&random()<.4?'bolt':'power',clamp((i-(n-1)/2)*.62+rnd(-.1,.1),-.85,.85),.8-.12*i)};
function voidHit(B,dmg){B.took=(B.took||0)+dmg;
 if(!B.ev){B.vp=B.hp=max(0,B.vp-dmg/VOIDPOOL);if(voidReal()){VOID.p=B.vp;if(T-(B.saved||0)>2||!B.vp){B.saved=T;voidSave()}}if(!B.vp){B.turn=0;B.shift=VOIDTURN;B.st=[];B.near=.1;G.stop=.12;voidBurst(B,1);say('It stops pretending','')}return}
 B.hp-=dmg/VOIDBAR[B.vk];if(B.hp>0)return;
 if(B.vk>0){B.vk--;B.hp=1;B.stage=3;B.wild=B.vk?0:1;B.shift=2;B.st=[];B.busy=4;B.near=.15;G.stop=.1;voidBurst(B,2);voidDrop(B,3);say(B.name,B.vk?'Its white life is gone':'One life left. Blue.');return}
 B.hp=0;B.won=1;B.dying=.001;B.st=[];G.stop=.2;G.score+=10000;voidBurst(B,3);say('It is dead','Nothing waits in the dark anymore');if(voidReal()){VOID.p=1;VOID.won++;voidSave()}}
// The change, and the last form's slow bleeding after a very long fight
function voidStep(B,dt){if(B.turn!=null){const was=B.turn;B.turn+=dt;B.near=.1;G.shake=max(G.shake,.25+.12*B.turn);if(floor(was*5)!=floor(B.turn*5)&&!B.ev){const[x,y]=place(B.u+rnd(-.4,.4),B.z,rnd(1,6));burst(x,y,.8,9,rnd(180,280))}
  if(!B.ev&&B.turn>=VOIDTURN*.5){voidBurst(B,3);voidLast(B);voidDrop(B,3)}if(B.turn>=VOIDTURN)B.turn=null}
 if(B.ev)B.left=B.len*(B.vk+B.hp)/3}
const voidDone=B=>{if(voidReal()){VOID.n++;voidSave()}say('It lets you go',`${Math.max(1,Math.ceil(B.vp*100))}% of it is left. Its wounds stay.`)};

const HBAR={B:null,top:0,t:0,born:0,low:0,dy:0,rows:[]};
/* One row for every bar, one under the other. The row on top goes first, the ones below it wait. When the fight starts, and again when a last
   form comes, they slowly open one after the other, so that the player sees how much there is. A bar that is gone folds into a thin line.
   It has a small canvas of its own, so that it stands still when the picture banks and shakes. */
const HBH=64,HBOPEN=[.35,.85,1.5]; // height of the canvas; seconds before the first row, between two rows, and for one row to open
function drawBossBar(B){const el=$('bb'),W0=min(260,W-250)+8,r=min(2,devicePixelRatio||1),on=!!B&&G.mode=='play';$('game').classList.toggle('boss',on);if(!on){if(!B)HBAR.dy=0;return}
 if(HBAR.w!=W0*r){HBAR.w=W0*r;el.width=W0*r;el.height=HBH*r;el.style.width=W0+'px';HBAR.c=el.getContext('2d')}const c=HBAR.c,dt=clamp(T-HBAR.t,0,.05);HBAR.t=T;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W0,HBH);
 const surv=B.def?.survive,L=B.pack?B.pack.map(p=>p.s.c):layersOf(B),N=L.length;let R;
 if(HBAR.B!==B||HBAR.rows.length<N||HBAR.ev!=!!(B.ev||B.two)){HBAR.B=B;HBAR.ev=!!(B.ev||B.two);HBAR.born=T;HBAR.top=N-1;HBAR.rows=L.map(()=>({bar:0,hit:0,fl:0,sh:1}))}
 if(B.pack)R=B.pack.map(p=>({k:p.dying?0:clamp(p.hp/p.max),live:!p.dying,flash:p.flash>.6}));
 else{const f=clamp(B.hp/B.max),pos=surv?(B.ev?B.vk:0)+f:f*N,i=clamp(Math.ceil(pos-1e-6)-1,0,N-1);
  if(i<HBAR.top){HBAR.top=i;const[x,y]=place(B.u,min(.95,B.vz??B.z),1.5);HBAR.rows[N-1-i-1].hit=1;fxRing(x,y,260*unit,i?145:28,.8,12);fxRing(x,y,170*unit,0,.6,8);G.shake=max(G.shake,.6);pop(x,y,B.ev?i?'ITS WHITE BAR IS GONE':'ITS PURPLE BAR IS GONE':B.two?'ITS WHITE BAR IS GONE':i==N-2&&N==3?'ITS SHIELD IS DOWN':'ITS ARMOR IS GONE',i?145:28)}
  const m=B.two?1:B.stages||1;R=L.map((_,q)=>{const j=N-1-q;return{k:j>i?0:j<i?1:f<=0&&!surv?0:pos-i,live:j==i,gone:j>i,flash:j==i&&B.flash>.6&&!(B.shift>0),j}});
  if(!surv)for(const o of R)o.marks=Array.from({length:m-1},(_,a)=>(a+1)/m*N-o.j).filter(t=>t>.02&&t<.98)}
 const w=W0-8,X=4,H=N>1?9:12,age=T-HBAR.born;let y=4;
 R.forEach((o,q)=>{const S=HBAR.rows[q],C=HB[L[B.pack?q:o.j]],a=(age-HBOPEN[0]-q*HBOPEN[1])/HBOPEN[2],g=mgS(a);if(a<=0)return;
  S.bar=a<1||o.k>S.bar?o.k:max(o.k,S.bar-dt*(.12+(S.bar-o.k)*1.6));S.hit=max(0,S.hit-dt*1.6);S.fl=max(S.fl-dt*7,o.flash?1:0);const gone=o.gone||B.pack&&!o.live;S.sh=lerp(S.sh,gone&&S.hit<=0?0:1,1-Math.exp(-dt*7));
  const h=(3+(H-3)*S.sh)*min(1,a*5),ww=w*g,x=X+(w-ww)/2,k=o.k;
  c.save();c.globalAlpha=.35+.65*S.sh;c.beginPath();c.roundRect(x-2,y-2,ww+4,h+4,3.5);c.fillStyle='#05010ce6';c.fill();c.beginPath();c.roundRect(x,y,ww,h,2);c.clip();c.fillStyle=C[2];c.fillRect(x,y,ww,h);
  c.fillStyle='#fff';c.fillRect(x+ww*k,y,ww*max(0,S.bar-k),h);
  if(k>0){const G1=c.createLinearGradient(0,y,0,y+h);G1.addColorStop(0,C[0]);G1.addColorStop(.4,C[1]);c.fillStyle=G1;c.fillRect(x,y,ww*k,h);if(!o.live&&a>=1){c.fillStyle='#05010c4d';c.fillRect(x,y,ww*k,h)}}
  if(surv&&o.live){c.globalAlpha=.35;c.fillStyle=L[o.j]=='white'?'#8b95b8':'#e9f4ff';for(let j=0;j<7;j++){const t=((T*.05+j/7)%1)*ww;c.fillRect(x+min(t,ww*k),y,min(14,max(0,ww*k-t)),h)}c.globalAlpha=1}
  for(const t of o.marks||[]){c.fillStyle='#05010cb0';c.fillRect(x+ww*t-1,y,2,h)}
  // the open ends of a bar that is still growing glow; a bar that breaks, or a boss that changes, flashes
  if(a<1){c.globalAlpha=1-g*.6;c.fillStyle='#fff';c.fillRect(x,y,4,h);c.fillRect(x+ww-4,y,4,h)}
  if(S.hit>.35&&sin(T*50)>-.3||B.shift>0&&o.live&&sin(T*40)>0){c.globalAlpha=.8;c.fillStyle='#fff';c.fillRect(x,y,ww,h)}
  // where the health is going, the edge flashes white with every hit. That Which Waits loses it too slowly to see otherwise
  const on=S.fl*(sin(T*62)>-.35?1:.35),e=x+ww*k;if(on>.02&&k>0){const q=c.createLinearGradient(e-34,0,e,0);q.addColorStop(0,'#fff0');q.addColorStop(1,'#fff');c.globalAlpha=on*.85;c.fillStyle=q;c.fillRect(e-34,y,34,h)}
  c.restore();if(on>.02&&k>0){c.save();c.globalAlpha=on;c.shadowColor='#fff';c.shadowBlur=9;c.fillStyle='#fff';c.fillRect(e-1.5,y-2.5,3,h+5);c.restore()}
  y+=(h+3.5)*min(1,a*5)});
 HBAR.dy=max(0,y-24);$('game').style.setProperty('--bb',HBAR.dy.toFixed(1)+'px')}
