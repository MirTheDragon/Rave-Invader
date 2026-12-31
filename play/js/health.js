/* ---------- BOSS HEALTH ----------
   Bars at the top, one under the other. The upper one has to go before the one under it. Each colour says what is being shot off, from the outside in:
point defence guns (white, the biggest warships), shields (blue), hull (yellow), armor (orange), and at the bottom flesh (red, creatures only).
   While a ship still has its point defence it shoots missiles out of the sky (weapons.js). A second form (ascend.js) gets one bar more on top.
   What lives in the galaxy warp and in black holes is something else: exotic matter (green) at the bottom, plasma (blue, key 'energy') over it. A second form gets
   warp (light purple) on top, and the third form of That Which Waits energy (white, key 'light') as well, twice, so five bars in all. def.unfold {at,hp,bar}: at that stage a boss gets one bar more on top. */
const SHIPS=new Set(['cube','hive','litany','throne','concord','mandate','uninvited','queen','wreck','scourge']);
const HB={red:['#ff5a5f','#e0102c','#5a0614'],orange:['#ffc06a','#ff7a10','#6a2c00'],blue:['#a6d8ff','#1f86ff','#062a66'],green:['#a8ffc0','#16d860','#04491f'],purple:['#d9a6ff','#9a2cff','#33085e'],white:['#ffffff','#dfe6f5','#5d6478'],
 flesh:['#ff5a5f','#e0102c','#5a0614'],armor:['#ffb45e','#ff7208','#642800'],hull:['#fff79a','#ffe000','#5e4c00'],shields:['#b4f1ff','#14b9f2','#063c58'],exotic:['#a8ffc0','#16d860','#04491f'],energy:['#9db8ff','#2456ff','#0a1a66'],light:['#ffffff','#dfe6f5','#5d6478'],pdcs:['#ffffff','#e9eef8','#5d6478'],warp:['#efe0ff','#cfa8ff','#4a2f70']};
const LAY={shell:'fa',leech:'fa',brood:'fa',metronome:'fa',gate:'fa',widow1:'fa',wyrm:'fa',god:'fa',hive:'ah',wreck:'ah',scourge:'ah',litany:'ah',uninvited:'ah',throne:'ahs',cube:'ahs',mandate:'ahs',concord:'ahs',queen:'ahsp',eater:'ahs'},LAYN={f:'flesh',a:'armor',h:'hull',s:'shields',p:'pdcs',w:'warp',x:'exotic',l:'light',e:'energy'},
 LAYS={flesh:'',armor:'Armor broken',hull:'Hull breached',shields:'Shields down',pdcs:'Point defence down',warp:'Warp field broken',light:'Energy drained',exotic:'Exotic matter gone',energy:'Plasma burnt out'},LAYT={flesh:'Flesh',armor:'Armor',hull:'Hull',shields:'Shields',pdcs:'PDCs',warp:'Warp',light:'Energy',exotic:'Exotic matter',energy:'Plasma'},
 /* HOW MUCH THERE IS. One segment is the same amount in every fight: about one second of steady fire from the ship you fly (SEGD: the damage in it, for every
    form of the ship). How the segments are spread says what the boss is made of, and how many there are says how hard it is. From the bottom bar up;
    after a stroke: the second form, or what comes on top when the boss unfolds. In black holes a colour that a boss already had keeps its size in the next form
    (only the sliver of blue at the start of That Which Waits grows). */
 SEGD=[.5,5,8.5,12.5,18.5,29,34,52.5,82.5],
 SEG=(o=>{for(const k in o)o[k]=o[k].split('/').map(s=>s.split(' ').map(Number));return o})({ripjaw:'7',ball:'8',echo:'8',twins:'9',conductor:'10',sub:'11',hydra:'12',shell:'3 6',leech:'5 5',brood:'6 3',metronome:'3 8',
  knot:'5 5',lantern:'6 4',static:'4 6',firstlight:'12 7/6',taker:'8 11/6',serpent:'15 12/9',
  choir:'20',gate:'9 13',widow1:'13 6/10 4 7',wyrm:'9 11/8 7 7',god:'16 9/12 6 8',vesper:'27/27 12 9',
  cube:'4 6 6/2 2 3 4',litany:'7 13',throne:'4 6 10',mandate:'5 8 8',uninvited:'5 12',hive:'13 6',concord:'3 6 11',queen:'7 9 8 6',wreck:'3 17',scourge:'12 8',eater:'11 12 10/8',void:'48 5/48 32 22/48 32 22 22 22'}),
 segsOf=B=>{const S=SEG[B.type]||[[10]],f=B.ev||(B.two||B.uni?1:0),L=B.unf?[...S[0],...S[1]]:S[f];return B.wild?L.map(n=>Math.round(n*1.3)):L},
 segSum=B=>segsOf(B).reduce((a,b)=>a+b,0),
 // how many segments are left, counted from the bottom, and which bar that is in
 segLeft=B=>{const L=segsOf(B),f=clamp(B.hp/B.max);return B.ev||B.uni?L.slice(0,B.vk||0).reduce((a,b)=>a+b,0)+f*L[B.vk||0]:f*segSum(B)},
 segBar=(L,p)=>{let i=0,s=0;while(i<L.length-1&&p>s+L[i]+1e-6)s+=L[i++];return[i,s]},
 layersOf=B=>B.ev>1?['exotic','energy','warp','light','light']:B.ev||B.uni?['exotic','energy','warp']:B.def?.survive?['exotic','energy']:[...(B.def?.warp?'xe':LAY[B.type]||'f')+(B.two?B.type=='cube'?'p':'h':B.unf?B.def.unfold.bar:'')].map(k=>LAYN[k]),
 // which bar is being shot at right now
 layerNow=B=>{if(!B?.def||B.pack||B.def.survive)return'';return layersOf(B)[segBar(segsOf(B),segLeft(B))[0]]};

/* That Which Waits, as the player left it. p: how much of the green bar is left. n: meetings, won: how often its last form was killed.
   Its wounds stay from one meeting to the next, also between games. A ship at its last form that hits it without a pause from the first beat
   to the last takes about a third in one meeting, so three are the least it can take, and weaker ships need more. When the green bar is empty it
   stops pretending: the second form comes at once: the green bar whole again, a massive blue one and a purple one over it. When that seems to be the end, it opens its eyes,
   and two white bars more stand on top. Its first form is one huge green bar under a sliver of blue. That fight has
   no clock. It ends with one of the two dead, and after a win the creature is whole again the next time round. */
const VOID=(()=>{let v;try{v=JSON.parse(store.get('ri-void')||'null')}catch{}return{p:clamp(+(v?.p??1)||0),n:+v?.n||0,won:+v?.won||0,f:+v?.f||0}})();
const VOIDBAR=SEG.void,VOIDPOOL=segSum({type:'void'}),VOIDTURN=4.4,VOIDDRIVE=72; // segments of every bar, by form, from the bottom up; all segments of the first form; seconds of the change; beats until the time drive is full
const VOIDEQ=[1,3.2,2.8,2.4,2,1.6,1.35,1.15,1]; // a weak ship's shots count for more in here, so that it can hold on and get somewhere
const voidSave=()=>store.set('ri-void',JSON.stringify(VOID)),voidReal=()=>!G.lab;
function voidStart(B){B.vp=voidReal()?VOID.p:G.lab.vp??1;B.max=1;B.hp=B.vp;B.len=B.left;if(B.vp<=0){B.hp=B.vp=.001;return voidReal()&&VOID.f>1||G.lab?.f>1?voidThird(B):voidLast(B)}if(B.vp<.97)say(B.name,`${Math.ceil(B.vp*100)}% of it is left`)}
// Its last form. B.vk: the bars left under the one that B.hp stands for
function voidLast(B){B.ev=1;B.vk=2;B.hp=1;B.near=.1;B.left=B.len;B.stage=2;B.mad=true;B.st=[];B.busy=4;B.name='What It Was Hiding';say(B.name,'This one can be killed')}
// The third form. Its three mouths have eyes in them, and they see
function voidThird(B){B.ev=2;B.vk=4;B.hp=1;B.near=.1;B.stage=3;B.mad=true;B.wild=0;B.st=[];B.busy=4;B.name='What Looks Back';say(B.name,'There were eyes in there all along')}
function voidBurst(B,n){const[x,y]=place(B.u,min(.95,B.z),2);for(let i=0;i<n;i++)fxRing(x,y,(260+190*i)*unit,[0,275,205][i%3],.8+i*.25,13);fxSparks(x,y,40,900*unit,205);flare(B.u,B.z,275,9,1);G.shake=1;for(const e of G.ents)if(!isPick(e)&&!e.f?.hard&&e.z>.05){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,e.hue)}}
const voidDrop=(B,n)=>{for(let i=0;i<n;i++)spawn(i==0&&boltOK()&&random()<.4?'bolt':'power',clamp((i-(n-1)/2)*.62+rnd(-.1,.1),-.85,.85),.8-.12*i)};
function voidHit(B,dmg){B.took=(B.took||0)+dmg;
 if(!B.ev){B.vp=B.hp=max(0,B.vp-dmg/VOIDPOOL);if(voidReal()){VOID.p=B.vp;if(T-(B.saved||0)>2||!B.vp){B.saved=T;voidSave()}}if(!B.vp){B.turn=0;B.shift=VOIDTURN;B.st=[];B.near=.1;G.stop=.12;voidBurst(B,1);say('It stops pretending','')}return}
 B.hp-=dmg/VOIDBAR[B.ev][B.vk];if(B.hp>0)return;
 if(B.vk>0){B.vk--;B.hp=1;B.stage=3;B.wild=B.vk?0:1;B.shift=2;B.st=[];B.busy=4;B.near=.15;G.stop=.1;voidBurst(B,2);voidDrop(B,B.ev>1?2:3);const L=layersOf(B);say(B.name,B.vk?LAYS[L[B.vk+1]]:'Only its exotic matter is left');return}
 if(B.ev<2){B.hp=.001;B.turn=0;B.shift=VOIDTURN;B.st=[];B.near=.1;G.stop=.14;if(voidReal()){VOID.f=2;voidSave()}voidBurst(B,2);say('Something is still looking at you','');return}
 B.hp=0;B.won=1;B.dying=.001;B.st=[];G.stop=.2;G.score+=10000;voidBurst(B,3);say('It is dead','Nothing waits in the dark anymore');if(voidReal()){VOID.p=1;VOID.f=0;VOID.won++;voidSave()}}
// The change, and the last form's slow bleeding after a very long fight
function voidStep(B,dt){if(B.turn!=null){const was=B.turn;B.turn+=dt;B.near=.1;G.shake=max(G.shake,.25+.12*B.turn);if(floor(was*5)!=floor(B.turn*5)&&!B.turned){const[x,y]=place(B.u+rnd(-.4,.4),B.z,rnd(1,6));burst(x,y,.8,9,rnd(180,280))}
  if(!B.turned&&B.turn>=VOIDTURN*.5){B.turned=1;voidBurst(B,3);B.ev?voidThird(B):voidLast(B);voidDrop(B,3)}if(B.turn>=VOIDTURN){B.turn=null;B.turned=0}}
 B.drive=min(1,(B.drive||0)+(B.t>2?dt*M.bpm/60/VOIDDRIVE:0));driveReady(B);B.left=B.len*(B.ev?(B.vk+B.hp)/VOIDBAR[B.ev].length:1-B.drive)}
/* THE WAY OUT of both black holes. The time drive charges by itself. Full, it does not leave on its own: a button comes up, and the player may stay
   and fight for as long as they like. When the boss dies the drive fires by itself. */
function driveReady(B){if(B.drive<1||B.ready||B.dying||B.shift>0)return;B.ready=1;say('Time drive full','Escape, or stay and finish it');const[x,y]=arch(G.u,22*unit);fxRing(x,y,150*unit,190,.8,8)}
function escape(){const B=G.boss;if(G.mode!='play'||!B?.ready||B.dying||B.flee||G.sling||B.shift>0)return;B.ready=0;B.st=[];if(B.def.survive){B.dying=.001;return voidDone(B)}if(B.def.escape)return flee(B);
 B.fled=1;alive(B).sort((a,b)=>a.i-b.i).forEach((p,i)=>p.sl=i);B.dying=.001;startSling(false)}
// Out of a fight in open space: the drive throws the ship past the boss, which stays behind, and the way goes on without it. No reward
function flee(B){B.flee=.001;G.inv=max(G.inv,2.6);G.boost=max(G.boost,2.2);G.shake=1;for(const e of G.ents)if(!isPick(e))e.dead=1;const[x,y]=arch(G.u,22*unit);for(let i=0;i<4;i++)fxRing(x,y,(160+150*i)*unit,-1,.5+.2*i,9);flare(G.u,.03,190,8,.8);say('Time drive','You leave it behind, hungry')}
function fleeStep(B,dt){B.flee+=dt/1.7;G.shake=max(G.shake,.5*(1-B.flee));if(B.flee<1)return;G.boss=null;G.ammo=clip();G.rel=0;flare(0,.5,190,9,1);if(G.trial)return titanDone(false);if(B.mid)G.bossDone=false;hud()}
function escHud(){const b=$('esc'),on=G.mode=='play'&&!!G.boss?.ready&&!G.boss.dying&&!G.boss.flee&&!G.sling;if(b.hidden==on)b.hidden=!on}
$('esc').addEventListener('pointerdown',e=>{e.preventDefault();escape()});$('esc').addEventListener('click',()=>escape());
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='x'&&!e.repeat&&G.mode=='play')escape()});
const voidDone=B=>{if(voidReal()){VOID.n++;voidSave()}say('It lets you go',B.ev?'It will be waiting, just as you left it':`${Math.max(1,Math.ceil(B.vp*100))}% of it is left. Its wounds stay.`)};

const HBAR={B:null,top:0,t:0,born:0,low:0,dy:0,rows:[],sp:[]};
/* One row for every bar, one under the other. The row on top goes first, the ones below it wait. When the fight starts, and again when a last
   form comes, they slowly open one after the other, so that the player sees how much there is. An empty bar shatters into sparkles from one end to the other, and the ones below it move up.
   It has a small canvas of its own, so that it stands still when the picture banks and shakes. */
const HBH=78,HBMX=46,HBMY=64,HBOPEN=[.35,.85,1.5]; // height of the bars; room beside and below them for the sparkles; seconds before the first row, between two rows, and for one row to open
// A bar breaks: its pieces wait for the crack to reach them, then fly apart, twinkle and go out
function barShatter(x,y,w,h,C){const S=HBAR.sp,n=Math.round(w/4.5),cw=w/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++)S.push({x:x+(i+.5)*cw,y:y+h*(.25+.5*j),vx:rnd(-34,50),vy:rnd(-24,46),w:cw*rnd(.55,1),h:h*rnd(.35,.55),r:0,vr:rnd(-11,11),t:-.26*i/n,l:rnd(.55,1.15),c:random()<.3?C[0]:C[1]});
 for(let i=0;i<n*1.6;i++){const u=random();S.push({x:x+u*w,y:y+random()*h,vx:rnd(-70,85),vy:rnd(-30,80),st:rnd(1.2,3.4),t:-.26*u-random()*.12,l:rnd(.5,1.5),ph:random()*9,c:random()<.55?'#fff':C[0]})}}
function drawShatter(c,dt){const S=HBAR.sp;if(!S.length)return;c.save();for(const p of S){p.t+=dt;if(p.t>0){const d=Math.exp(-dt*2.1);p.vx*=d;p.vy=p.vy*d+95*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.st)p.r+=p.vr*dt}const k=p.t<=0?1:1-p.t/p.l;if(k<=0||p.st&&p.t<=0)continue;
  c.save();c.translate(p.x,p.y);c.fillStyle=p.t>-.03&&p.t<.09?'#fff':p.c;if(p.st){const q=p.st*(.35+.65*abs(sin(p.t*15+p.ph)))*(.4+.6*k);c.globalAlpha=min(1,k*1.8);c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(0,-q*1.7);c.lineTo(q*.3,-q*.3);c.lineTo(q*1.7,0);c.lineTo(q*.3,q*.3);c.lineTo(0,q*1.7);c.lineTo(-q*.3,q*.3);c.lineTo(-q*1.7,0);c.lineTo(-q*.3,-q*.3);c.fill();c.globalAlpha*=.28;c.beginPath();c.arc(0,0,q*2.1,0,TAU);c.fill()}
  else{c.rotate(p.r);c.globalAlpha=min(1,k*1.6)*(p.t>0?.6+.4*sin(p.t*24+p.x):1);const s=p.t>0?.35+.65*k:1;c.fillRect(-p.w*s/2,-p.h*s/2,p.w*s,p.h*s)}c.restore()}c.restore();HBAR.sp=S.filter(p=>p.t<p.l)}
function drawBossBar(B){const el=$('bb'),r=clamp(devicePixelRatio||1,1,3),W0=Math.round((min(260,COLW-250)+8)*r)/r,on=!!B&&G.mode=='play';$('game').classList.toggle('boss',on);if(!on){if(!B){HBAR.dy=0;HBAR.sp=[]}return}
 if(HBAR.w!=W0*r){HBAR.w=W0*r;el.width=Math.round((W0+2*HBMX)*r);el.height=Math.round((HBH+HBMY)*r);el.style.width=W0+2*HBMX+'px';el.style.height=el.height/r+'px';HBAR.c=el.getContext('2d')}const c=HBAR.c,dt=clamp(T-HBAR.t,0,.05);HBAR.t=T;{const l=el.getBoundingClientRect().left*r,d=Math.round(l)-l;if(abs(d)>.02)el.style.marginLeft=(parseFloat(el.style.marginLeft)||0)+d/r+'px'}c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W0+2*HBMX,HBH+HBMY);c.setTransform(r,0,0,r,Math.round(HBMX*r),0);
 const surv=B.def?.survive||B.uni,form=(B.ev||0)+(B.two||0)+(B.uni||0)+(B.unf||0),pk=B.pack&&!B.uni,L=pk?B.pack.map(p=>p.s.c):layersOf(B),N=L.length,NS=segsOf(B);let R;
 if(HBAR.B!==B||HBAR.rows.length<N||HBAR.ev!=form){HBAR.B=B;HBAR.ev=form;HBAR.born=T;HBAR.top=N-1;HBAR.rows=L.map(()=>({bar:0,fl:0,sh:1}))}
 if(pk)R=B.pack.map(p=>({k:p.dying?0:clamp(p.hp/p.max),live:!p.dying,flash:p.flash>.6}));
 else{const f=clamp(B.hp/B.max),pos=segLeft(B),[i,s0]=segBar(NS,pos);
  if(i<HBAR.top){HBAR.top=i;const[x,y]=place(B.u,min(.95,B.vz??B.z),1.5);HBAR.rows[N-1-i].fl=1.6;fxRing(x,y,260*unit,i?145:28,.8,12);fxRing(x,y,170*unit,0,.6,8);G.shake=max(G.shake,.6);pop(x,y,LAYS[L[i+1]].toUpperCase(),{light:200,shields:172,hull:54,armor:28,warp:270,pdcs:200}[L[i+1]]??145)}
  R=L.map((_,q)=>{const j=N-1-q;return{k:j>i?0:j<i?1:f<=0&&!surv?0:(pos-s0)/NS[i],live:j==i,gone:j>i,flash:j==i&&B.flash>.6&&!(B.shift>0),j}});}
 R.forEach((o,q)=>o.n=pk?7:NS[o.j]);
 const w=W0-8,X=4,H=N>1?9:12,age=T-HBAR.born;let y=4;
 R.forEach((o,q)=>{const S=HBAR.rows[q],C=HB[L[pk?q:o.j]],a=(age-HBOPEN[0]-q*HBOPEN[1])/HBOPEN[2],g=mgS(a);if(a<=0)return;
  S.bar=a<1||o.k>S.bar?o.k:max(o.k,S.bar-dt*(.12+(S.bar-o.k)*1.6));S.fl=max(S.fl-dt*7,o.flash?1:0);const out=o.gone||pk&&!o.live||o.live&&o.k<=.002&&(!surv||B.shift>0||B.dying);
  const h=H*min(1,a*5),n=o.n,ww=w*g,x=Math.round((X+(w-ww)/2)*r)/r,k=o.k;
  if(out&&!S.cut){S.cut=T;if(a<1)S.sh=0;else barShatter(x,y,ww,h,C)}if(S.cut){if(T-S.cut>.34)S.sh=lerp(S.sh,0,1-Math.exp(-dt*9));y+=(h+3.5)*S.sh;return}
  c.save();c.beginPath();c.roundRect(x-2,y-2,ww+4,h+4,3.5);c.fillStyle='#05010ce6';c.fill();c.beginPath();c.roundRect(x,y,ww,h,2);c.clip();c.fillStyle=C[2];c.fillRect(x,y,ww,h);
  c.fillStyle='#fff';c.fillRect(x+ww*k,y,ww*max(0,S.bar-k),h);
  if(k>0){const G1=c.createLinearGradient(0,y,0,y+h);G1.addColorStop(0,C[0]);G1.addColorStop(.4,C[1]);c.fillStyle=G1;c.fillRect(x,y,ww*k,h);if(!o.live&&a>=1){c.fillStyle='#05010c4d';c.fillRect(x,y,ww*k,h)}}
  if(surv&&o.live){c.globalAlpha=.35;c.fillStyle=L[o.j]=='light'?'#8b95b8':'#e9f4ff';for(let j=0;j<7;j++){const t=((T*.05+j/7)%1)*ww;c.fillRect(x+min(t,ww*k),y,min(14,max(0,ww*k-t)),h)}c.globalAlpha=1}
  // the segments: every bar has the full width, so the more there is in it, the finer it is cut. Inside a bar all are equally wide
  {const gp=n>30?1.25:n>18?1.5:2,lw=max(1,Math.round(gp*min(r,2)*.7))/r;c.fillStyle='#05010ce6';for(let j=1;j<n;j++){const q=x+ww*j/n;c.fillRect(q-lw/2,y,lw,h)}}
  // the open ends of a bar that is still growing glow; a boss that changes flashes
  if(a<1){c.globalAlpha=1-g*.6;c.fillStyle='#fff';c.fillRect(x,y,4,h);c.fillRect(x+ww-4,y,4,h)}
  if(B.shift>0&&o.live&&sin(T*40)>0){c.globalAlpha=.8;c.fillStyle='#fff';c.fillRect(x,y,ww,h)}
  // where the health is going, the edge flashes white with every hit. That Which Waits loses it too slowly to see otherwise
  const on=S.fl*(sin(T*62)>-.35?1:.35),e=x+ww*k;if(on>.02&&k>0){const q=c.createLinearGradient(e-34,0,e,0);q.addColorStop(0,'#fff0');q.addColorStop(1,'#fff');c.globalAlpha=on*.85;c.fillStyle=q;c.fillRect(e-34,y,34,h)}
  c.restore();if(on>.02&&k>0){c.save();c.globalAlpha=on;c.shadowColor='#fff';c.shadowBlur=9;c.fillStyle='#fff';c.fillRect(e-1.5,y-2.5,3,h+5);c.restore()}
  // what the bar stands for, while the fight is young
  if(!pk&&LAYT[L[o.j]]&&N>1&&a>.5&&age<HBOPEN[0]+N*HBOPEN[1]+4.5){c.save();c.globalAlpha=clamp((a-.5)*3)*clamp(HBOPEN[0]+N*HBOPEN[1]+4.5-age);c.font='800 8.5px Orbitron,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#07040fcc';const s=LAYT[L[o.j]].toUpperCase();c.strokeText(s,X+w/2,y+h/2+.7);c.fillStyle='#fff';c.fillText(s,X+w/2,y+h/2+.7);c.restore()}
  y+=(h+3.5)*min(1,a*5)});drawShatter(c,dt);
 HBAR.dy=max(0,y-24);$('game').style.setProperty('--bb',HBAR.dy.toFixed(1)+'px')}
