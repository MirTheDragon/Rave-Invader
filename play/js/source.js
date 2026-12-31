/* ---------- SOURCES: music that plays on this same device ----------
   System music: the computer's own sound, taken through the browser's screen sharing. Only Chrome and Edge on a computer can do it, and only
   where the page is allowed to: a page inside another page usually is not. No browser on a phone can.
   There is no room noise in it. Bluetooth speakers play late, so the picture can be held back to match: M.lag, in milliseconds. */
const outLag=c=>clamp((c.outputLatency||c.baseLatency||0)+M.lag/1000,0,.9);
// Sound from the computer is taken before it leaves the machine, and the browser can't tell how late it is heard: there only the player's setting counts.
function lagSet(){if(M.late&&M.mic&&M.kind!='mic')M.late.delayTime.value=clamp(M.lag/1000,0,.9)}
const sysCan=()=>{const d=navigator.mediaDevices,p=document.featurePolicy||document.permissionsPolicy;return!!d?.getDisplayMedia&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)&&/Chrome\//.test(navigator.userAgent)&&(!p||p.allowsFeature('display-capture'))};
async function sysOn(){
 wakeCtx();const s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:1,width:320},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},systemAudio:'include',windowAudio:'system',selfBrowserSurface:'exclude',monitorTypeSurfaces:'include'});
 if(!s.getAudioTracks().length){s.getTracks().forEach(t=>t.stop());throw new Error('no sound')}
 for(const t of s.getVideoTracks())t.enabled=false;earOn('sys',new MediaStream(s.getTracks()),M.ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())))}
/* The start screen: Play means the game's own music, always. The mic is the second button, on a computer its own sound is the third. */
const SRCN={mic:'your own music, heard by the mic',sys:'this computer’s sound',game:'the game’s music'};
let busy=false,deaf=false; // deaf: the ear could not be opened, so the next Play goes ahead without it
const say2=s=>$('msg').textContent=s,phone=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),
 srcOk=()=>SRC=='game'||deaf||M.mic&&M.kind==SRC;
function srcPaint(){$('gol').textContent=SRC=='game'?'':`with ${SRCN[SRC]}`;$('smic').lastChild.textContent=SRC=='mic'?'Use the game’s music':'Play with mic';$('sys').lastChild.textContent=SRC=='sys'?'Game’s music':'Computer’s sound'}
async function tryMic(){store.set('ri-mic',Date.now());try{await micOn();return true}catch{return false}finally{store.set('ri-mic',0)}} // allowing the mic can reload the page, so the next load knows why
// Opens the ear for k. True when the game can start right away.
async function listenTo(k){
 if(busy)return false;const was=SRC;SRC=k;deaf=false;if(k!='game')TUNE.stop();if(M.mic&&M.kind!=k)micOff();
 if(srcOk()){srcPaint();return true}busy=true;let ok=false,note='';
 {if(k=='sys'){if(sysCan()){say2('In the window that opens, pick the whole screen and switch on sharing its audio.');try{await sysOn();ok=true}catch{note='The computer’s sound wasn’t shared, so I listen through the mic instead.'}}else note='This page can’t hear the computer directly, so I listen through the mic instead.'}
  if(!ok){say2('Allow the mic, so the game can hear your music.');ok=await tryMic();if(ok&&k=='sys')SRC='mic';
   if(!ok){deaf=true;note='The mic is blocked here, so I can’t hear your music. The game stays silent. Press Play and tap the beat button in time with your music, or open the game in Chrome and allow the mic.'}}}
 busy=false;srcPaint();if(note)say2(note);return ok}
function makeSources(){
 const lag=$('lag'),show=()=>{$('lagv').textContent=`${M.lag} ms`;lag.value=M.lag};show();lag.oninput=()=>{M.lag=+lag.value;store.set('ri-lag',M.lag);show();lagSet()};
 $('sys').hidden=phone||!sysCan();
 for(const[id,k]of[['smic','mic'],['sys','sys']])$(id).onclick=async()=>{if(await listenTo(SRC==k?'game':k))resume()};
 $('go').onclick=async()=>{if(srcOk()||await listenTo(SRC))resume()};
 srcPaint();setTimeout(TUNE.warm,900)}
