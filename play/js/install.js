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
  Windows:[...CH,'It is on your desktop and in the Start menu.'],Mac:['In <b>Safari</b>: menu <b>File</b>, then <b>Add to Dock</b>.','In <b>Chrome</b> or <b>Edge</b>: click the install sign at the right end of the address bar.','Press <b>Install</b> or <b>Add</b>.']};
 let ask=null,os=mine,done=false;
 const paint=()=>{const w=web(),own=os==mine;[...$('insos').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==os));
  $('insx').innerHTML=app()&&own?'<p>You are playing the installed app already.</p>':done&&own?'<p>Installed. Look for the black hole on your '+(mine=='Android'?'home screen':'desktop')+'.</p>':
   ask&&own?'<p>One press, and the game sits on your '+(mine=='Android'?'home screen':'desktop')+' with its own icon.</p>':
   (w&&!inApp?'':'<p>This works from the web link. Open or copy it, then:</p>')+'<ol>'+STEP[os].slice(w&&own&&!inApp&&/Open the game/.test(STEP[os][0])&&(mine!='iPhone'||/Safari\//.test(ua))&&(mine=='iPhone'||/Chrome\//.test(ua))?1:0).map(x=>`<li>${x}</li>`).join('')+'</ol>';
  const g=$('insgo');g.hidden=own&&(app()||done)||w&&!ask&&!inApp||!own;g.textContent=ask&&own?'Install now':'Open the web link';$('inscp').hidden=w&&own&&!inApp;$('inscp').textContent='Copy the link'};
 for(const n of['iPhone','Android','Windows','Mac']){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{os=n;paint()};$('insos').append(b)}
 $('inst').onclick=()=>{os=mine;paint();d.showModal()};$('insc').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});for(const k of['keydown','pointerdown'])d.addEventListener(k,e=>e.stopPropagation());
 $('insgo').onclick=async()=>{if(!ask){open(LINK,'_blank','noopener');return}const a=ask;ask=null;try{await a.prompt();await a.userChoice}catch{}paint()};
 $('inscp').onclick=async()=>{let ok=true;try{await nav.clipboard.writeText(LINK)}catch{const t=document.createElement('textarea');t.value=LINK;t.style.cssText='position:fixed;opacity:0';d.append(t);t.select();try{ok=document.execCommand('copy')}catch{ok=false}t.remove()}$('inscp').textContent=ok?'Link copied':LINK};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;done=false;if(d.open)paint()});addEventListener('appinstalled',()=>{ask=null;done=true;if(d.open)paint()})}
