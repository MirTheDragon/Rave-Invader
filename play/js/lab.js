/* ---------- PREVIEWS ----------
   A menu of its own for every place and every boss, each playable at once. A preview ends back here, so the next one is a tap away.
   G.lab is the preview being played, LAB the choices that hold for all of them. */
const LAB={tier:clamp(+(store.get('ri-lab-tier')||6),1,MAXT),safe:store.get('ri-lab-safe')=='1',wild:false,tab:0,last:null};
const LABPN={battle:'Fleet battle',quarry:'Black hole quarry',ring:'Ringworld',dyson:'Dyson swarm',relay:'Relay',warworlds:'War worlds',hole:'Black hole',pulsar:'Neutron star',star:'Star',unmaker:'Deconstructor',kerr:'Spinning black hole',deep:'Open dark'};
const LABS=(()=>{const P=JUMP.map(([n,,,w],i)=>({n:i?n:WORLDNAMES[0],i,place:1,w:w||i==0})),B=TITANS.map((d,i)=>({n:d.name,i,d})),o=B.filter(b=>!b.d.mini);
 {const i=o.findIndex(b=>b.d.survive);o.splice(i+1,0,{...o[i],n:o[i].n+', 10% left: final boss',vp:.10})}
 for(const k in ASC.of){const i=o.findIndex(b=>b.d.type==k);o.splice(i+1,0,{...o[i],n:o[i].n+': second form',two:1})}
 return[['Places',P.filter(p=>!p.w)],['Planets',P.filter(p=>p.w)],['Mini bosses',B.filter(b=>b.d.mini)],['Giant bosses',o.filter(b=>!SHIPS.has(b.d.type))],['Warships',o.filter(b=>SHIPS.has(b.d.type))],['Harder enemies',Object.keys(HK).map(k=>({n:HK[k].name,foe:k}))],
  // from one place to the next: the way past it, the jump, and the way in
  ['Ways in and out',ROUTE.slice(0,16).map((r,i)=>[r,i+1]).filter(([r])=>!alHole(1+ROUTE.indexOf(r))).map(([r,w])=>{const n=ROUTE[w%ROUTE.length],N=r=>r[0]=='orbit'?WORLDNAMES[r[1]]:LABPN[r[0]];return{n:`${N(r)} to ${N(n)}`,tr:w}})],
  ['Songs',Object.keys(OSTN).map(k=>({n:OSTN[k],song:k}))],
  // every way to meet the wingman. They need no lost lives: the wingman comes after two seconds
  ['Wingman',[[b=>b.d.mini,'a small boss'],[b=>!b.d.mini&&!SHIPS.has(b.d.type),'a giant boss'],[b=>SHIPS.has(b.d.type),'a warship']].map(([f,n])=>({...B.find(b=>f(b)&&!b.d.survive&&!b.d.drive),n:'Rescue from '+n,ally:1})).concat({n:'Leaving with an excuse',ally:1,al:'bye'},{n:'To the black hole',ally:1,al:'hole',w:8,l:16},{n:'To the spinning black hole',ally:1,al:'hole',w:13,l:80},{n:'Radio check: every line',ally:1,al:'talk'})]]})();
// A preview needs the music question answered too. Without an answer it waits on the start screen, and starts as soon as there is one.
// The wingman previews: a call after two seconds, and what each of them wants to show.
function labAlly(dt){const k=G.lab.al,A=G.al;G.alT+=dt;if(!A){if(k=='hole'){if(G.alW==G.wave)labEnd('The wingman turned back before the event horizon');return}if(!G.alIn&&G.alT>2){G.alIn=1;if(G.boss)G.boss.helped=1;allyCall()}else if(G.alIn&&k=='bye')labEnd('The wingman only stays for boss fights');return}
 if(A.st!='on')return;if(k=='bye'&&A.t>4&&A.bye==null){A.bye=2.5;alTalk('well',1,3.2)}
 if(k=='talk'){A.six=1;A.idle=99;if(!AL.bub){const L=Object.values(ALSAY).flat(),i=G.alN=(G.alN??-1)+1;if(i>=L.length)return labEnd('Radio check: done');AL.bub={s:L[i],t:0,l:1.9}}}}
async function labPlay(p){if(p.song){if(SRC!='game'&&!await listenTo('game'))return;LAB.last=null;TUNE.pick(p.song);srcPaint();$('labstat').textContent=`Playing: ${p.n}`;return labPaint()}
 if(!srcOk()){if(!SRC){LAB.next=p;$('lab').hidden=true;menu('',`Pick what you are listening to, then ${p.n} starts.`,'Play');$('ask').scrollIntoView({block:'center'});return}if(!await listenTo(SRC)){$('labstat').textContent=$('msg').textContent;return}}labStart(p)}
function labStart(p){LAB.last=p;LAB.next=null;G.alIn=0;G.alN=AL.bub=null;$('lab').hidden=true;if(p.tr){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;begin({wave:p.tr,left:18});G.len=18}else if(p.foe){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;begin({wave:max(9,HK[p.foe].from),left:90,world:1});G.len=90;G.hkT=2}else if(p.al){PLC.warp=0;PLC.next=null;PLC.wave=0;PLC.quick=1;BHsky=0;const l=p.l||(p.al=='talk'?140:60);begin({wave:p.w||3,left:l,...p.w?{}:{world:1}});G.len=l}else if(p.place)jump(p.i);else tryTitan(p.i,LAB.wild&&p.d.type!='void'?24:undefined);
 if(p.two&&G.boss){G.boss.t=2;ascend(G.boss)}G.lab=p;G.tier=p.ally?2:LAB.tier;if(p.ally){G.lives=2;G.alT=0}G.ammo=clip();G.armor=ARMOR[G.tier];if(p.d){if(G.boss&&LAB.wild&&!p.d.survive){G.boss.wild=1;G.boss.hp=G.boss.max*=1.35;G.boss.name=p.d.name+' Unchained'}}hud()}
function labEnd(stat){G.mode='over';G.trial=null;G.boss=null;G.voy=G.fall=G.sling=null;G.q=[];G.shots=[];G.mis=[];G.rail=null;IN.fire=false;IN.x=IN.l=IN.r=0;labOpen(stat)}
function labOpen(stat=''){$('labstat').textContent=stat;$('menu').hidden=true;$('lab').hidden=false;$('hud').hidden=$('pads').hidden=true;labPaint();$('lab').scrollTop=0}
function labClose(){LAB.next=null;$('lab').hidden=true;if(G.mode=='pause'){G.mode='over';G.boss=null}G.lab=null;G.trial=null;menu('','','Play')}
function labPaint(){const L=$('lab'),on=G.lab&&G.mode=='pause';$('labgo').hidden=!on;{const q=$('qr');L.append(q);q.hidden=!on}$('labre').hidden=!LAB.last;if(LAB.last)$('labre').textContent=`Play ${LAB.last.n} again`;
 $('labship').textContent=`Ship form ${LAB.tier}`;$('labsafe').textContent=`Ship can be hurt: ${LAB.safe?'No':'Yes'}`;$('labsafe').setAttribute('aria-pressed',LAB.safe);$('labwild').textContent=`Bosses: ${LAB.wild?'Unchained':'Normal'}`;$('labwild').setAttribute('aria-pressed',LAB.wild);$('labwild').hidden=LAB.tab<2||LAB.tab>4;
 [...$('labtabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==LAB.tab));
 $('lablist').replaceChildren(...LABS[LAB.tab][1].map(p=>{const b=document.createElement('button');b.textContent=p.n;if(p==LAB.last||p.song&&TUNE.on&&TUNE.cur==p.song)b.className='last';b.onclick=()=>labPlay(p);return b}))}
LABS.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{LAB.tab=i;labPaint()};$('labtabs').append(b)});
const labTier=d=>{LAB.tier=clamp(LAB.tier+d,1,MAXT);store.set('ri-lab-tier',LAB.tier);if(G.lab&&G.mode=='pause'){G.tier=LAB.tier;G.ammo=clip();G.armor=ARMOR[G.tier]}labPaint()};
$('labless').onclick=()=>labTier(-1);$('labmore').onclick=()=>labTier(1);
$('labsafe').onclick=()=>{LAB.safe=!LAB.safe;store.set('ri-lab-safe',LAB.safe?'1':'0');labPaint()};$('labwild').onclick=()=>{LAB.wild=!LAB.wild;labPaint()};
$('labgo').onclick=()=>{$('lab').hidden=true;G.mode='play';TUNE.play();$('hud').hidden=$('pads').hidden=false};$('labre').onclick=()=>labPlay(LAB.last);
$('labback').onclick=labClose;$('labopen').onclick=()=>{if(G.mode=='pause'){G.mode='over';G.boss=null}labOpen()};
