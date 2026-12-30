/* ---------- BOSS HEALTH ----------
   One bar at the top, in layers. The colour on top has to go before the one under it: creatures have one, warships an orange hull over a red
   core, The Sum a green shield over both. That Which Waits has one green bar, and its last form blue over purple over white. */
const SHIPS=new Set(['cube','hive','litany','throne','concord','mandate','uninvited','queen','wreck','scourge']);
const HB={red:['#ff5a5f','#e0102c','#5a0614'],orange:['#ffc06a','#ff7a10','#6a2c00'],blue:['#a6d8ff','#1f86ff','#062a66'],green:['#a8ffc0','#16d860','#04491f'],purple:['#d9a6ff','#9a2cff','#33085e'],white:['#ffffff','#dfe6f5','#5d6478']};
const layersOf=B=>B.def?.survive?B.ev?['white','purple','blue']:['green']:B.type=='cube'?['red','orange','green']:SHIPS.has(B.type)?['red','orange']:['red'];

/* That Which Waits, as the player left it. p: how much of the green bar is left. n: meetings, won: how often its last form was killed.
   Its wounds stay from one meeting to the next, also between games. A ship at its last form that hits it without a pause from the first beat
   to the last takes about a third in one meeting, so three are the least it can take, and weaker ships need more. When the green bar is empty it
   stops pretending: the last form comes at once, with a blue, a purple and a white bar, each one deeper than the one before. That fight has
   no clock. It ends with one of the two dead, and after a win the creature is whole again the next time round. */
const VOID=(()=>{let v;try{v=JSON.parse(store.get('ri-void')||'null')}catch{}return{p:clamp(+(v?.p??1)||0),n:+v?.n||0,won:+v?.won||0}})();
const VOIDPOOL=8800,VOIDBAR=[3700,2800,2100],VOIDTURN=4.4; // damage in the green bar; in the white, purple and blue one; seconds of the change
const VOIDEQ=[1,3.2,2.8,2.4,2,1.6,1.35,1.15,1]; // a weak ship's shots count for more in here, so that it can hold on and get somewhere
const voidSave=()=>store.set('ri-void',JSON.stringify(VOID)),voidReal=()=>!G.lab;
function voidStart(B){B.vp=voidReal()?VOID.p:G.lab.vp??1;B.max=1;B.hp=B.vp;B.len=B.left;if(B.vp<=0){B.hp=B.vp=.001;return voidLast(B)}if(B.vp<.97)say(B.name,`${Math.ceil(B.vp*100)}% of it is left`)}
// Its last form. B.vk: the bars left under the one that B.hp stands for
function voidLast(B){B.ev=1;B.vk=2;B.hp=1;B.near=.1;B.left=B.len;B.stage=2;B.mad=true;B.st=[];B.busy=4;B.name='What It Was Hiding';say(B.name,'This one can be killed')}
function voidBurst(B,n){const[x,y]=place(B.u,min(.95,B.z),2);for(let i=0;i<n;i++)fxRing(x,y,(260+190*i)*unit,[205,275,0][i%3],.8+i*.25,13);fxSparks(x,y,40,900*unit,205);flare(B.u,B.z,275,9,1);G.shake=1;for(const e of G.ents)if(!isPick(e)&&!e.f?.hard&&e.z>.05){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,e.hue)}}
const voidDrop=(B,n)=>{for(let i=0;i<n;i++)spawn(i==0&&G.lives<3?'heart':'power',clamp((i-(n-1)/2)*.62+rnd(-.1,.1),-.85,.85),.8-.12*i)};
function voidHit(B,dmg){B.took=(B.took||0)+dmg;
 if(!B.ev){B.vp=B.hp=max(0,B.vp-dmg/VOIDPOOL);if(voidReal()){VOID.p=B.vp;if(T-(B.saved||0)>2||!B.vp){B.saved=T;voidSave()}}if(!B.vp){B.turn=0;B.shift=VOIDTURN;B.st=[];B.near=.1;G.stop=.12;voidBurst(B,1);say('It stops pretending','')}return}
 B.hp-=dmg/VOIDBAR[B.vk];if(B.hp>0)return;
 if(B.vk>0){B.vk--;B.hp=1;B.stage=3;B.wild=B.vk?0:1;B.shift=2;B.st=[];B.busy=4;B.near=.15;G.stop=.1;voidBurst(B,2);voidDrop(B,3);say(B.name,B.vk?'Its blue life is gone':'One life left. White.');return}
 B.hp=0;B.won=1;B.dying=.001;B.st=[];G.stop=.2;G.score+=10000;voidBurst(B,3);say('It is dead','Nothing waits in the dark anymore');if(voidReal()){VOID.p=1;VOID.won++;voidSave()}}
// The change, and the last form's slow bleeding after a very long fight
function voidStep(B,dt){if(B.turn!=null){const was=B.turn;B.turn+=dt;B.near=.1;G.shake=max(G.shake,.25+.12*B.turn);if(floor(was*5)!=floor(B.turn*5)&&!B.ev){const[x,y]=place(B.u+rnd(-.4,.4),B.z,rnd(1,6));burst(x,y,.8,9,rnd(180,280))}
  if(!B.ev&&B.turn>=VOIDTURN*.5){voidBurst(B,3);voidLast(B);voidDrop(B,3)}if(B.turn>=VOIDTURN)B.turn=null}
 if(B.ev)B.left=B.len*(B.vk+B.hp)/3}
const voidDone=B=>{if(voidReal()){VOID.n++;voidSave()}say('It lets you go',`${Math.max(1,Math.ceil(B.vp*100))}% of it is left. Its wounds stay.`)};

const HBAR={k:1,B:null,top:0,hit:0,t:0};
// It has a small canvas of its own, so that it stands still when the picture banks and shakes.
function drawBossBar(B){const el=$('bb'),W0=min(260,W-250)+8,r=min(2,devicePixelRatio||1);$('game').classList.toggle('boss',!!B&&G.mode=='play');if(!B||G.mode!='play')return;if(HBAR.w!=W0*r){HBAR.w=W0*r;el.width=W0*r;el.height=30*r;el.style.width=W0+'px';HBAR.c=el.getContext('2d')}const c=HBAR.c;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W0,30);if(B.pack)return drawPackBars(B,c,W0);
 const L=layersOf(B),N=L.length,surv=B.def?.survive,f=clamp(B.hp/B.max),dt=clamp(T-HBAR.t,0,.05);HBAR.t=T;
 const pos=surv?(B.ev?B.vk:0)+f:f*N,i=clamp(Math.ceil(pos-1e-6)-1,0,N-1),k=f<=0&&!surv?0:pos-i;
 if(HBAR.B!==B){HBAR.B=B;HBAR.k=k;HBAR.top=i;HBAR.hit=0}
 if(i>HBAR.top){HBAR.top=i;HBAR.k=k;HBAR.hit=1} // more bars than before: its last form has come
 if(i<HBAR.top){HBAR.top=i;HBAR.k=1;HBAR.hit=1;const[x,y]=place(B.u,min(.95,B.vz??B.z),1.5);fxRing(x,y,260*unit,i?145:28,.8,12);fxRing(x,y,170*unit,0,.6,8);G.shake=max(G.shake,.6);pop(x,y,B.ev?i?'ITS BLUE BAR IS GONE':'ITS PURPLE BAR IS GONE':i==N-2&&N==3?'ITS SHIELD IS DOWN':'ITS ARMOR IS GONE',i?145:28)}
 HBAR.k=k>HBAR.k?k:max(k,HBAR.k-dt*(.12+(HBAR.k-k)*1.6));HBAR.hit=max(0,HBAR.hit-dt*2);
 const w=W0-8,x=4,y=4,h=13,rr=(a,b,q,p,o)=>{c.beginPath();c.roundRect(a,b,q,p,o)},C=HB[L[i]],bar=(c0,a,b)=>{if(b<=a)return;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c0[0]);g.addColorStop(.35,c0[1]);g.addColorStop(1,c0[1]);c.fillStyle=g;c.fillRect(x+w*a,y,w*(b-a),h)};
 c.save();rr(x-2,y-2,w+4,h+4,4);c.fillStyle='#05010ce6';c.fill();rr(x,y,w,h,2);c.clip();c.fillStyle=HB[L[max(0,i-1)]][2];c.globalAlpha=.55;c.fillRect(x,y,w,h);c.globalAlpha=1;
 if(i>0)bar(HB[L[i-1]],0,1);if(i>0){c.fillStyle='#05010c73';c.fillRect(x,y,w,h)} // the next colour waits underneath, darker
 c.fillStyle='#fff';c.globalAlpha=.8;c.fillRect(x+w*k,y,w*max(0,HBAR.k-k),h);c.globalAlpha=1;bar(C,0,k);
 if(surv){c.globalAlpha=.35;c.fillStyle=B.ev&&!i?'#8b95b8':'#e9f4ff';for(let j=0;j<7;j++){const q=((T*.05+j/7)%1)*w;c.fillRect(x+min(q,w*k),y,min(14,max(0,w*k-q)),h)}c.globalAlpha=1}
 if(B.shift>0&&sin(T*40)>0||HBAR.hit>.5){c.globalAlpha=.7;c.fillStyle='#fff';c.fillRect(x,y,w,h);c.globalAlpha=1}
 // where the health is going, the edge flashes white with every hit. That Which Waits loses it too slowly to see otherwise
 {const f2=HBAR.f=max((HBAR.f||0)-dt*7,B.flash>.6&&!(B.shift>0)?1:0),on=f2*(sin(T*62)>-.35?1:.35);if(on>.02&&k>0){const e=x+w*k,g=c.createLinearGradient(e-34,0,e,0);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');c.globalAlpha=on*.85;c.fillStyle=g;c.fillRect(e-34,y,34,h);c.globalAlpha=on;c.fillStyle='#fff';c.fillRect(e-3,y,5,h);c.globalAlpha=1;HBAR.e=[e,on]}else HBAR.e=null}
 const n=B.stages||1;if(!surv)for(let j=1;j<n;j++){const t=j/n*N-i;if(t>.02&&t<.98){c.fillStyle='#05010cb0';c.fillRect(x+w*t-1,y,2,h)}}
 c.restore();
 if(HBAR.e){const[e,on]=HBAR.e;c.save();c.globalAlpha=on;c.shadowColor='#fff';c.shadowBlur=9;c.fillStyle='#fff';c.fillRect(e-1.5,y-3,3,h+6);c.restore()}
 if(N>1)for(let j=0;j<N;j++){const q=x+w/2+(j-(N-1)/2)*15;c.globalAlpha=j<=i?1:.22;c.fillStyle=HB[L[j]][1];c.fillRect(q-5.5,y+h+4,11,3)}c.globalAlpha=1}
