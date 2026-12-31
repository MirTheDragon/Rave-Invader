/* ---------- SOURCES: music that plays on this same device ----------
   System music: the computer's own sound, taken through the browser's screen sharing. Only Chrome and Edge on a computer can do it, and only
   where the page is allowed to: a page inside another page usually is not. No browser on a phone can.
   Music files: the player picks songs, the game plays them and reads them directly. This works everywhere.
   Either way there is no room noise. Bluetooth speakers play late, so the picture can be held back to match: M.lag, in milliseconds. */
const outLag=c=>clamp((c.outputLatency||c.baseLatency||0)+M.lag/1000,0,.9);
// Sound from the computer is taken before it leaves the machine, and the browser can't tell how late it is heard: there only the player's setting counts.
function lagSet(){if(M.late&&M.mic&&M.kind!='mic')M.late.delayTime.value=M.kind=='file'?outLag(M.ctx):clamp(M.lag/1000,0,.9)}
const sysCan=()=>{const d=navigator.mediaDevices,p=document.featurePolicy||document.permissionsPolicy;return!!d?.getDisplayMedia&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)&&/Chrome\//.test(navigator.userAgent)&&(!p||p.allowsFeature('display-capture'))};
async function sysOn(){
 wakeCtx();const s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:1,width:320},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},systemAudio:'include',windowAudio:'system',selfBrowserSurface:'exclude',monitorTypeSurfaces:'include'});
 if(!s.getAudioTracks().length){s.getTracks().forEach(t=>t.stop());throw new Error('no sound')}
 for(const t of s.getVideoTracks())t.enabled=false;earOn('sys',new MediaStream(s.getTracks()),M.ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())))}
const FILES={list:[],i:0,el:null,node:null,buf:null,n:0,
 async on(list){wakeCtx();FILES.list=list;FILES.i=0;if(M.mic)micOff();TUNE.stop();if(!FILES.gate)FILES.gate=M.ctx.createGain();FILES.gate.disconnect();FILES.gate.connect(M.ctx.destination);
  let ok=false;for(let k=0;k<list.length&&!ok;k++)ok=await FILES.play(k);if(!ok)throw new Error('no song');earOn('file',null,FILES.gate);FILES.gate.connect(M.ctx.destination)},
 // A normal player first. Where the page may not load one, the song is unpacked into memory instead.
 async play(i){FILES.halt();FILES.i=i;const f=FILES.list[i],run=++FILES.n,next=()=>{if(run==FILES.n&&M.kind=='file')FILES.skip()};if(!f)return false;
  try{const a=FILES.el=new Audio();a.src=FILES.url=URL.createObjectURL(f);FILES.node=M.ctx.createMediaElementSource(a);FILES.node.connect(FILES.gate);await a.play();a.onended=next;return true}catch{FILES.halt()}
  try{const b=await M.ctx.decodeAudioData(await f.arrayBuffer());if(run!=FILES.n)return false;const s=FILES.buf=M.ctx.createBufferSource();s.buffer=b;s.connect(FILES.gate);s.onended=next;s.start();return true}catch{return false}},
 async skip(){for(let k=1;k<=FILES.list.length;k++)if(await FILES.play((FILES.i+1)%FILES.list.length))return;micOff();TUNE.play()},
 halt(){if(FILES.el){FILES.el.onended=null;FILES.el.pause();FILES.node?.disconnect();URL.revokeObjectURL(FILES.url);FILES.el=FILES.node=null}if(FILES.buf){FILES.buf.onended=null;try{FILES.buf.stop()}catch{}FILES.buf.disconnect();FILES.buf=null}},
 stop(){FILES.n++;FILES.halt();FILES.gate?.disconnect()}};
/* The one question on the start screen. An answer is remembered, turns the right ear on, and starts the game. */
const SRCN={mic:'your own music, heard by the mic',sys:'this computer’s sound',file:'songs from your files',game:'the game’s music'};
let busy=false,deaf=false; // deaf: the ear could not be opened, so the next Play goes ahead without it
const say2=s=>$('msg').textContent=s,phone=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),
 srcOk=()=>SRC=='game'||deaf||M.mic&&M.kind==SRC;
function srcPaint(){for(const k in SRCN)$({mic:'smic',sys:'sys',file:'files',game:'nomic'}[k]).setAttribute('aria-pressed',SRC==k);
 $('go').hidden=!SRC;$('gol').textContent=SRC?`with ${SRCN[SRC]}`:'';$('ask').textContent=SRC?'Change the music':'What are you listening to?';
 $('song').hidden=SRC!='game';$('song').innerHTML=`${TUNE.on&&TUNE.clear?'Playing':'Song'}: ${TUNE.name()}<small>Tap for the next song</small>`;
 $('lagb').hidden=!(M.mic&&M.kind!='mic')}
async function tryMic(){store.set('ri-mic',Date.now());try{await micOn();return true}catch{return false}finally{store.set('ri-mic',0)}} // allowing the mic can reload the page, so the next load knows why
const pickSongs=()=>new Promise(ok=>{const f=$('pickf');f.onchange=()=>{const l=[...f.files];f.value='';ok(l)};f.oncancel=()=>ok([]);f.click()});
// Opens the ear for k. True when the game can start right away.
async function listenTo(k){
 if(busy)return false;const was=SRC;SRC=k;deaf=false;if(k!='game')TUNE.stop();if(M.mic&&M.kind!=k)micOff();store.set('ri-src',k);
 if(srcOk()){srcPaint();return true}busy=true;let ok=false,note='';
 if(k=='file'){const l=await pickSongs();if(l.length){say2('Loading');try{await FILES.on(l);ok=true}catch{note='That file didn’t play. Try an mp3.'}}else{SRC=was;store.set('ri-src',was);note='No songs picked.'}}
 else{if(k=='sys'){if(sysCan()){say2('In the window that opens, pick the whole screen and switch on sharing its audio.');try{await sysOn();ok=true}catch{note='The computer’s sound wasn’t shared, so I listen through the mic instead.'}}else note='This page can’t hear the computer directly, so I listen through the mic instead.'}
  if(!ok){say2('Allow the mic, so the game can hear your music.');ok=await tryMic();if(ok&&k=='sys'){SRC='mic';store.set('ri-src','mic')}
   if(!ok){deaf=true;note='The mic is blocked here, so I can’t hear your music. The game stays silent. Press Play and tap the beat button in time with your music, or open the game in Chrome and allow the mic.'}}}
 busy=false;srcPaint();if(note)say2(note);return ok}
function makeSources(){
 const lag=$('lag'),show=()=>{$('lagv').textContent=`${M.lag} ms`;lag.value=M.lag};show();lag.oninput=()=>{M.lag=+lag.value;store.set('ri-lag',M.lag);show();lagSet()};
 if(phone)$('sys').hidden=true;if(!SRCN[SRC]||phone&&SRC=='sys')SRC='game';
 for(const[id,k]of[['smic','mic'],['sys','sys'],['files','file'],['nomic','game']])$(id).onclick=async()=>{if(k=='file'&&M.mic&&M.kind=='file')micOff();if(await listenTo(k))resume()};
 $('go').onclick=async()=>{if(srcOk()||await listenTo(SRC))resume()};
 $('song').onclick=()=>{TUNE.next();srcPaint()};srcPaint();setTimeout(TUNE.warm,900)}
