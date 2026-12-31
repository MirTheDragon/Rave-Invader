/* ---------- INSTALL ----------
   The button is always on the start screen. Installing itself only works from the web link: there the browser can do it (web/app.part.html adds
   the parts it needs). Anywhere else, in the one-file package or inside another app, the same window leads to that link. */
{const nav=navigator,ua=nav.userAgent,d=$('insd'),LINK='https://mirthedragon.github.io/Rave-Invader/play/',
 app=()=>['fullscreen','standalone','minimal-ui','window-controls-overlay'].some(m=>matchMedia(`(display-mode:${m})`).matches&&!document.fullscreenElement)||nav.standalone===true,
 web=()=>location.protocol=='https:'&&window.top===window&&!!document.querySelector('link[rel=manifest]'),
 ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&nav.maxTouchPoints>1,mine=ios?'iPhone':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':'Windows',
 inApp=/; wv\)|FBAN|FBAV|Instagram|Line\/|Snapchat/.test(ua),
 CH=['Open the game in <b>Chrome</b> or <b>Edge</b>.','Click the install sign at the right end of the address bar.','Press <b>Install</b>.'],
 STEP={iPhone:['Open the game in <b>Safari</b>.','Tap <b>Share</b>, the square with the arrow. It may be behind the <b>•••</b> button.','Pick <b>Add to Home Screen</b>, then <b>Add</b>.'],
  Android:['Open the game in <b>Chrome</b>.','Tap the menu <b>⋮</b> at the top right.','Tap <b>Add to Home screen</b>, then <b>Install</b>.'],
  Windows:[...CH,'It is on your desktop and in the Start menu.'],Mac:['In <b>Safari</b>: menu <b>File</b>, then <b>Add to Dock</b>.','In <b>Chrome</b> or <b>Edge</b>: click the install sign at the right end of the address bar.','Press <b>Install</b> or <b>Add</b>.']},
 /* Chrome lets a page ask only after one tap and about 30 seconds on it, counted over all visits. Until then the button counts down */
 can='onbeforeinstallprompt'in window&&!inApp&&!ios,left=()=>Math.ceil(31-performance.now()/1e3);
 let ask=null,os=mine,done=false,had=false,tick=0;
 const place=mine=='Android'?'home screen':'desktop',
 paint=()=>{const w=web(),own=os==mine,here=w&&own&&!inApp,in_=app()&&own,ok=(done||had)&&own,wait=here&&can&&!ask&&!in_&&!ok&&left()>-12;[...$('insos').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==os));
  const list='<ol>'+STEP[os].slice(here&&/Open the game/.test(STEP[os][0])&&(ios?/Safari\//:/Chrome\//).test(ua)?1:0).map(x=>`<li>${x}</li>`).join('')+'</ol>';
  const h=in_?'<p>You are playing the installed app already.</p>':ok?'<p>Installed. Look for the black hole on your '+place+'.</p>':
   ask&&own?'<p>One press, and the game sits on your '+place+' with its own icon.</p>':wait?'<p>'+(mine=='Android'?'Your phone':'Your browser')+' allows the one press install after half a minute in the game. No need to wait here: play, and press Install app later. Or do it now by hand:</p>'+list:
   (here?'':'<p>This works from the web link. Open or copy it, then:</p>')+list;
  if($('insx').innerHTML!=h)$('insx').innerHTML=h;
  const g=$('insgo');g.hidden=in_||ok||!own||here&&!ask&&!wait;g.disabled=wait;g.textContent=ask&&own?'Install now':wait?left()>0?'Ready in '+left()+' s':'Almost ready':inApp&&mine=='Android'?'Open in Chrome':'Open the web link';$('inscp').hidden=here||in_||ok;$('inscp').textContent='Copy the link';
  clearTimeout(tick);if(wait&&d.open)tick=setTimeout(paint,1000)},
 show=()=>{os=mine;if(!d.open)d.showModal();paint()},
 go=async()=>{const a=ask;ask=null;let yes=false;try{await a.prompt();yes=(await a.userChoice).outcome=='accepted'}catch{show();return}if(yes){done=true;show()}else if(d.open)d.close()};
 for(const n of['iPhone','Android','Windows','Mac']){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{os=n;paint()};$('insos').append(b)}
 /* One press: where the browser has offered it, its own question opens at once. The window is only for everything else */
 $('inst').onclick=()=>ask&&!app()?go():show();
 if(nav.getInstalledRelatedApps)nav.getInstalledRelatedApps().then(a=>{had=a.length>0}).catch(()=>{});
 $('insc').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});for(const k of['keydown','pointerdown'])d.addEventListener(k,e=>e.stopPropagation());
 $('insgo').onclick=()=>{if(ask)go();else if(inApp&&mine=='Android')location.href='intent://'+LINK.slice(8)+'#Intent;scheme=https;package=com.android.chrome;end';else open(LINK,'_blank','noopener')};
 $('inscp').onclick=async()=>{let ok=true;try{await nav.clipboard.writeText(LINK)}catch{const t=document.createElement('textarea');t.value=LINK;t.style.cssText='position:fixed;opacity:0';d.append(t);t.select();try{ok=document.execCommand('copy')}catch{ok=false}t.remove()}$('inscp').textContent=ok?'Link copied':LINK};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;done=had=false;if(d.open)paint()});addEventListener('appinstalled',()=>{ask=null;done=true;if(d.open)paint()})}
