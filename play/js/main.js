/* On the web the game is a single file. A page that still asks for this file there is an old copy of it: send it to the newest one. */
if(/githack|github\.io/.test(location.host))(()=>{const k='ri-old',n=+(sessionStorage.getItem(k)||0);if(n>2)return;sessionStorage.setItem(k,n+1);location.replace((n?'https://mirthedragon.github.io/Rave-Invader/play/':location.pathname)+'?v=5.6.4'+(n?'.'+n:''))})();
/* ---------- LOOP ---------- */
const MPIC={on:/Android/.test(navigator.userAgent),cv:null,tt:null,L:[],wait:0};
let lastT=performance.now(),slow=0;const letters=[];
// The title tears into red, green and blue on the bass. Mellow, the reduced motion default, keeps the tear small and the letters still.
function titleFx(){
 const v=TR[trip].v,calm=trip==0,d=1.5+(M.bass*7+M.pulse*3)*v*(calm?.4:1),H=[$('title').style,$('ep').style];
 for(const h of H){h.setProperty('--d',d.toFixed(1)+'px');h.setProperty('--y',(calm?0:sin(T*1.7)*d*.35).toFixed(1)+'px')}
 const tf=[];letters.forEach((s,i)=>{const b=calm?0:M.bands[(i*5+2)%NB]*v;s.style.transform=calm?'':`translateY(${(-b*9).toFixed(1)}px) scaleY(${(1+b*.16).toFixed(3)})`;tf.push(calm?[0,1]:[-b*9,1+b*.16])});if(MPIC.on&&MPIC.title)MPIC.title(d,calm?0:sin(T*1.7)*d*.35,tf)}
// Saving power: sixty pictures a second at most, however fast the screen is, and thirty while nobody is playing.
let nextF=0;
function frame(now){
 requestAnimationFrame(frame);const every=1000/(G.mode=='play'||LN.on?60:30);if(now<nextF-4)return;nextF=max(nextF+every,now-every*.5);
 const real=(now-lastT)/1000,dt=clamp(real,.001,.05);lastT=now;T+=dt;
 const beat=music(dt,now/1000);hear(dt,beat);
 if(LN.on)launchFrame(dt);else{
 view(G.mode=='pause'?0:dt);if(beat)onNewBeat(M.last);if(G.mode!='pause')step(dt);draw();drawBg(dt);
 if(G.mode=='play')hudLive();else if(!$('menu').hidden)titleFx();
 }
 // Slow phone: give the background fewer pixels.
 if(G.mode=='play'||LN.on)slow=real<.2?lerp(slow,real,.03):slow;if(slow>.026&&bgScale>.2){bgScale*=.75;res3=max(.8,res3*.82);slow=.016;resize()}
}
for(const w of['Rave','Invader']){const d=document.createElement('div');for(const ch of w){const s=document.createElement('span');s.textContent=ch;d.append(s);letters.push(s)}$('title').append(d)}

/* ---------- CONTROLS ---------- */
const st=$('steer');let sid=null;
// Two quick taps on the same side of the steering pad roll the ship that way.
const tapd={t:-1e4,s:0};
const flick=e=>{const r=st.getBoundingClientRect(),s=e.clientX<r.left+r.width/2?-1:1;if(s==tapd.s&&e.timeStamp-tapd.t<330){tapd.t=-1e4;if(e.pointerType=='mouse')dodge(s);else{TILT.side=s;TILT.wait=setTimeout(tiltHold,TILT.hold)}}else{tapd.t=e.timeStamp;tapd.s=s}};
// Double tap and keep the second tap held: now the phone's tilt steers, until the finger lets go. How the phone is held at that moment counts as straight ahead.
// A quick double tap is the dodge.
const TILT={hold:190,full:15,side:0,wait:0,held:false,zero:null,now:0,at:-1e9,asked:false};
addEventListener('deviceorientation',e=>{if(e.gamma==null||e.beta==null)return;const r=PI/180,o=(screen.orientation?.angle??window.orientation??0),x=cos(e.beta*r)*sin(e.gamma*r),y=sin(e.beta*r),g=Math.asin(clamp(o==90?y:o==270||o==-90?-y:o==180?-x:x,-1,1))/r;TILT.now=g;TILT.at=performance.now();
 if(!TILT.held||G.mode!='play')return;TILT.zero??=g;const d=g-TILT.zero,t=abs(d)<1.2?0:clamp((d-Math.sign(d)*1.2)/TILT.full,-1,1);IN.x=t;$('knob').style.transform=`translateX(${t*st.getBoundingClientRect().width*.27}px)`});
const tiltLive=()=>performance.now()-TILT.at<600;
async function tiltHold(){TILT.wait=0;if(sid===null||G.mode!='play')return;TILT.held=true;TILT.zero=null;IN.x=0;st.classList.add('tilt');$('dg').textContent='Tilt steers';try{navigator.vibrate?.(15)}catch{}if(tiltLive())return;
 if(!TILT.asked){TILT.asked=true;try{const p=await window.claude?.use?.('permissions');if(p)await p.request(['motion']);await window.DeviceOrientationEvent?.requestPermission?.()}catch{}}
 setTimeout(()=>{if(TILT.held&&!tiltLive()){tiltOff();pop(0,0,'NO TILT SENSOR HERE',200)}},900)}
function tiltOff(){if(!TILT.held)return;TILT.held=false;IN.x=0;$('knob').style.transform='';st.classList.remove('tilt');$('dg').textContent='Dodge x2 · hold: tilt'}
const tiltEnd=()=>{if(TILT.wait){clearTimeout(TILT.wait);TILT.wait=0;dodge(TILT.side)}tiltOff()};
const steer=e=>{const r=st.getBoundingClientRect(),x=clamp((e.clientX-r.left-r.width/2)/(r.width*.32),-1,1);IN.x=abs(x)<.08?0:x;$('knob').style.transform=`translateX(${x*r.width*.27}px)`};
st.addEventListener('pointerdown',e=>{e.preventDefault();sid=e.pointerId;flick(e);try{st.setPointerCapture(sid)}catch{}steer(e)});
st.addEventListener('pointermove',e=>{if(e.pointerId===sid&&!TILT.held)steer(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])st.addEventListener(n,e=>{if(e.pointerId===sid){sid=null;tiltEnd();IN.x=0;$('knob').style.transform=''}});
// The gun stick: hold it forward to fire. Pull it back twice from the middle, like working a bolt, to reload. A double tap anywhere on it reloads too.
const gun=$('gun'),bolt={id:null,tap:-1e4,armed:true,n:0,at:0};
const gunLabel=()=>{$('reload').querySelector('span').textContent=MAGE.need?'Tap to reload':bolt.n?'Once more':auto?'Auto':'Tap x2'};
function rack(){const t=performance.now();if(t-bolt.at>1500)bolt.n=0;bolt.at=t;bolt.n++;IN.cock=1;try{navigator.vibrate?.(18)}catch{}
 if(G.rel>0&&G.relAuto||bolt.n>1){bolt.n=0;reload()}gunLabel();setTimeout(()=>{if(bolt.n&&performance.now()-bolt.at>1450){bolt.n=0;gunLabel()}},1500)}
const gunMove=e=>{const r=gun.getBoundingClientRect(),y=clamp((e.clientY-r.top-r.height/2)/(r.height*.32),-1,1);$('bolt').style.transform=`translateY(${y*r.height*.29}px)`;
 const f=y<-.3;if(f&&!IN.fire&&G.mode=='play'){IN.fire=true;shoot()}IN.fire=f&&G.mode=='play';$('shoot').classList.toggle('on',f);
 if(y>.55&&bolt.armed){bolt.armed=false;rack()}else if(y<.25)bolt.armed=true;$('reload').classList.toggle('on',y>.55)};
const hold=()=>$('game').classList.toggle('holding',sid!==null||bolt.id!==null);
gun.addEventListener('pointerdown',e=>{e.preventDefault();if(bolt.id!==null)return;bolt.id=e.pointerId;const now=e.timeStamp;if(now-bolt.tap<360||MAGE.need&&G.mode=='play'){bolt.tap=-1e4;bolt.n=0;if(G.rel<=0)IN.cock=1;reload();gunLabel()}else bolt.tap=now;try{gun.setPointerCapture(e.pointerId)}catch{}hold();gunMove(e)});
gun.addEventListener('pointermove',e=>{if(e.pointerId===bolt.id)gunMove(e)});
const gunOff=()=>{bolt.id=null;bolt.armed=true;IN.fire=false;$('bolt').style.transform='';$('shoot').classList.remove('on');$('reload').classList.remove('on');hold()};
for(const n of['pointerup','pointercancel','lostpointercapture']){gun.addEventListener(n,e=>{if(e.pointerId===bolt.id)gunOff()});st.addEventListener(n,()=>hold())}
st.addEventListener('pointerdown',hold);
$('tap').addEventListener('pointerdown',e=>{e.preventDefault();if(!M.mic&&TUNE.live())TUNE.toggle();else if(!M.mic||M.silent)tapBeat()});
$('pause').onclick=pause;$('rtap').addEventListener('pointerdown',e=>{e.preventDefault();if(G.rel<=0)IN.cock=1;try{navigator.vibrate?.(18)}catch{}reload()});
/* THE KEYBOARD. WASD and the arrows do the same: forward fires, back reloads, the sides steer. The space bar fires too, and a tap on it reloads when the magazine is red or empty.
   #keys shows them as small keys that light up with the real ones and can be clicked. KEYS.on: this look is chosen (main menu), or the touch pads for a phone. */
const KEYS={on:false,down:new Set(),as:{arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'f',w:'f',' ':'f',arrowdown:'b',s:'b',r:'b',shift:'q',e:'g',f:'g'}};
const keyLit=(k,v)=>{const e=document.querySelector(`#keys [data-k="${k}"]`);if(e)e.classList.toggle('on',v)},keyHeld=n=>[...KEYS.down].some(k=>KEYS.as[k]==n);
const keyBack=()=>{if(G.rel<=0)IN.cock=1;reload()};
function keyDown(k){const n=KEYS.as[k];if(!n||G.mode!='play'||KEYS.down.has(k))return;KEYS.down.add(k);keyLit(k,true);
 if(n=='l')IN.l=1;else if(n=='r')IN.r=1;else if(n=='b')keyBack();else if(n=='g')railPull();else if(n=='q')dodge(IN.l?-1:IN.r?1:G.u>0?-1:1);
 else{if(k==' '&&!auto&&G.rel<=0&&G.ammo<=max(2,clip()*.2)||MAGE.need)keyBack();if(!IN.fire){IN.fire=true;if(G.rel<=0)shoot()}}}
function keyUp(k){if(!KEYS.down.delete(k))return;keyLit(k,false);const n=KEYS.as[k];if(n=='l')IN.l=keyHeld('l')?1:0;if(n=='r')IN.r=keyHeld('r')?1:0;if(n=='f'&&!keyHeld('f'))IN.fire=false}
const keysOff=()=>{for(const k of[...KEYS.down])keyUp(k)};addEventListener('blur',keysOff);
addEventListener('keydown',e=>{if(G.mode!='play'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(KEYS.as[k])keyDown(k);else if(k=='p'||k=='escape')pause();else if(k=='m')TUNE.toggle();else if(k=='n'&&TUNE.live())TUNE.next();else if(k=='t'&&!TUNE.live())tapBeat();else return;e.preventDefault()});
addEventListener('keyup',e=>keyUp(e.key.toLowerCase()));
for(const b of document.querySelectorAll('#keys [data-k]')){b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}keyDown(b.dataset.k)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keyUp(b.dataset.k))}
const tile=(id,v)=>$(id).querySelector('b').textContent=v;
function setKeys(v){KEYS.on=v;keysOff();$('game').classList.toggle('laptop',v);for(const b of $('ctl').children)b.setAttribute('aria-pressed',(b.dataset.m=='laptop')==v);$('esc').textContent=v?'Escape (X)':'Escape';$('rtap').textContent=v?'S or Space to reload':'Tap to reload';gunLabel()}
for(const b of $('ctl').children)b.onclick=()=>{setKeys(b.dataset.m=='laptop');store.set('ri-ctl',b.dataset.m)};
// A phone may keep the sound asleep until a finger has touched the page
for(const k of['pointerup','touchend','click','keydown'])addEventListener(k,()=>{if(M.ctx&&M.ctx.state!='running'&&!document.hidden&&(TUNE.on||M.mic))M.ctx.resume()},true);
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();remember();M.ctx?.suspend()}else M.ctx?.resume()});
addEventListener('resize',resize);
const setAuto=()=>{tile('auto',auto?'On':'Off');$('auto').setAttribute('aria-pressed',auto);gunLabel()};setAuto();setKeys((store.get('ri-ctl')||(BLUR?'laptop':'phone'))=='laptop');$('auto').onclick=()=>{auto=!auto;store.set('ri-auto',auto?'1':'0');setAuto()};
const setTrip=()=>tile('trip',TR[trip].n);setTrip();$('trip').onclick=()=>{trip=(trip+1)%3;store.set('ri-trip',trip);setTrip()};
const resume=()=>{TUNE.clear=false;if(G.mode=='pause'){G.mode='play';TUNE.play();$('menu').hidden=true;$('hud').hidden=$('pads').hidden=false}else if(LAB.next)labStart(LAB.next);else{begin();startLaunch()}};
if(Date.now()-(+store.get('ri-mic')||0)<20000){$('msg').textContent='Mic allowed? Tap once more to enter.'}
makeSources();
const hot=window.claude?.hot,boot=d=>{init3();resize();if(d&&d.score>0){Object.assign(G,d);G.tier=clamp(floor(d.tier)||1,1,MAXT);G.ammo=clip();G.armor=ARMOR[G.tier];G.mode='pause';menu(`${G.score} points`,'The game was updated. Your run is still here.','Continue')}requestAnimationFrame(frame)};
hot?.snapshot?.(()=>G.mode=='play'||G.mode=='pause'?{score:G.score,lives:G.lives,wave:G.wave,tier:G.tier,left:max(8,G.left)}:{});
hot?.ready?hot.ready(boot):boot(hot?.data);
window.__ri={HEAR,G,M,IN,FOES,spawn,begin};

/* Share: the QR code to hold up to a friend, and the link for the phone's own share menu. Where there is none, the link is copied. */
{const d=$('shr'),L='https://is.gd/raveinvader',b=$('shgo'),say=t=>{b.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>b.textContent='Share the link',2600)};
 $('share').addEventListener('click',()=>{if(!$('shq').firstChild)$('shq').append($('qr').querySelector('svg').cloneNode(true));b.textContent='Share the link';d.showModal()});
 $('shx').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});for(const k of['keydown','pointerdown'])d.addEventListener(k,e=>e.stopPropagation());
 const copy=async()=>{try{await navigator.clipboard.writeText(L);return true}catch{}const t=document.createElement('textarea');t.value=L;t.style.cssText='position:fixed;opacity:0';d.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok};
 b.addEventListener('click',async()=>{if(navigator.share)try{return await navigator.share({title:'Rave Invader',text:'Fly to your own music:',url:L})}catch(e){if(e.name=='AbortError')return}
  if(await copy())say('Link copied');else{getSelection().selectAllChildren($('shl'));say('Copy the link above')}})}
