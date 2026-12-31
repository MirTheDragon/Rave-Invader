/* ---------- GAME ---------- */
// Bullets in the magazine, and hits the armour takes, for each form.
const CLIPS=[0,12,13,15,18,20,23,26,30],ARMOR=[0,0,0,0,0,1,1,2,1],clip=()=>CLIPS[G.tier],MAXL=5,NAMES=['They heard you','Teeth in the dark','Feeding time','It opens','No light left','The walls breathe','Nothing sleeps here','Pressure','Marrow','They know your name','Still bleeding','Three throats'];
const YAY=['KILL','SEVERED','GUTTED','ERASED','BURNED','BROKEN','SILENCED'];
// Gun tiers, like Mario: a power pickup climbs one, a hit drops one. dmg is what each shot does to a boss.
// One shot leaves each barrel, so the fan comes from the number of guns alone: a single gun fires dead straight, and every gun more widens it.
const TIERS=[null,...[['Pulse',1],['Twin Fang',.72],['Annihilator',.64],['Godkiller',.6],['Red Choir',.96],['Marrow Storm',.84],['Event Horizon',1.28],['Last Choir',1.35]].map(([n,dmg],i)=>({n,dmg,cool:.16,du:Array.from({length:i+1},(_,k)=>(k-i/2)*.2)}))],MAXT=TIERS.length-1;
let auto=store.get('ri-auto')=='1';
// Everything a new run starts from. begin() applies it whole, so nothing leaks from the last run.
// q: spawn rows waiting for their beat. rest: quiet beats left between waves. ph: a smooth copy of M.pos that the foes dance to.
const fresh=()=>({mode:'menu',score:0,lives:4,wave:1,left:32,len:32,combo:0,ammo:CLIPS[1],armor:0,tier:1,rel:0,relT:1,relAuto:false,relTry:false,cool:0,u:0,v:0,hit:0,frenzy:0,slow:0,shield:0,dash:0,dir:1,inv:0,dodge:0,shake:0,stop:0,flow:0,mercy:0,mis:[],misT:0,rail:null,railT:0,railC:0,
 boss:null,bossDone:false,wait:0,rest:0,q:[],lastPat:'',bars:[],picks:0,trial:null,seen:{},pw:0,boost:0,ph:M.pos,near:0,zip:0,regen:0,alW:0,voy:null,fall:null,sling:null,al:null,gaps:[],world:null,lab:null,universe:1,heat:0,vhit:0,def:{shd:0,pdc:0,warp:0},ents:[],clouds:[],shots:[],parts:[],texts:[]});
const G={...fresh(),best:+(store.get('ri-best')||0)};
const IN={l:0,r:0,x:0,fire:false};
function begin(from){
 TUNE.mute=false;TUNE.play(); Object.assign(G,fresh(),{mode:'play',mix:from?.wave!=null?null:[]},from||{});G.ammo=clip();G.armor=ARMOR[G.tier];PLC.wave=0;PLC.warned=0;WARN.t=0;G.len=waveLen(G.wave);if(from?.left==null)G.left=G.len;IN.fire=false;IN.x=IN.l=IN.r=0;
 $('menu').hidden=true;$('hud').hidden=$('pads').hidden=false;say(`Wave ${G.wave}`,NAMES[(G.wave-1)%NAMES.length]);hud()}
let banner={t:0,a:'',b:''};const say=(a,b='')=>banner={t:1.9,a,b};
const pop=(x,y,s,h,z=1)=>{const o=G.texts.find(p=>p.s==s);if(o){o.t=min(o.t,.15);return}if(G.texts.length>4)G.texts.shift();G.texts.push({s,h,t:0,l:1.15})};
function burst(x,y,s,n,hue){for(let i=0;i<n*.5&&G.parts.length<70;i++){const a=random()*TAU,v=rnd(60,330)*(.4+s);G.parts.push({x,y,vx:cos(a)*v,vy:sin(a)*v,t:0,l:rnd(.4,.9),h:hue+rnd(-60,60),r:rnd(3,9)*(.5+s),k:floor(random()*3)})}}
const isPick=e=>e.kind!='foe'&&e.kind!='rock';
const foePool=()=>min(FOES.length,1+G.wave*3); // a few new faces every wave
function pickFoe(){const n=foePool(),i=random()<.4?floor(rnd(max(0,n-3),n)):floor(random()*n);return FOES[min(i,FOES.length-1)]}
function spawn(kind,u=rnd(-.95,.95),z=1.05,extra){
 const e={kind,u0:u,u,z,t:rnd(0,5),t0:0,hue:rnd(0,360),spd:1,r:.17,sz:1,flash:0,hp:1,pts:15,side:random()<.5?-1:1,sway:1,gap:9};
 if(kind=='foe'){e.f=extra||(G.mode=='play'?pickFoe():pick(FOES));e.hp=e.f.hp+(G.mode=='play'&&G.tier>1?Math.round(G.flow*min(4,1+G.wave*.35)+G.heat*3):0);e.pts=e.f.pts;e.spd=rnd(.9,1.1)}
 else if(kind=='rock'){e.sz=rnd(.75,1.45);e.r=.15*e.sz;e.hp=e.sz>1.2?2:1;e.spin=rnd(-2.5,2.5);e.face=random()<.35;e.bump=Array.from({length:9},()=>rnd(.8,1.15));e.spd=rnd(1,1.3)}
 else{e.r=.27;e.spd=.85;
  if(kind=='power')e.spd=.8;
  if(kind=='shield')e.path=e=>sin(G.ph*PI/4)*.5; // the shield floats from side to side
  if(kind=='slow'){e.spd=.6;e.path=e=>sin(e.t0*5)*.1}} // the slow field takes its time and wobbles
 e.r*=KU;G.ents.push(e);return e}
// Only two pickups exist: guns, and lightning, which makes everything faster for a while. Health comes back by itself. Power also has its own schedule in onNewBeat().
const ZIP={t:7,pace:1.5,fire:2},REGEN={t:40,wait:5,to:4},boltOK=()=>!(G.zip>0)&&!G.ents.some(e=>e.kind=='bolt'),gift=()=>G.tier<MAXT&&(random()<.65||!boltOK())?'power':'bolt',treatKind=()=>G.tier<MAXT&&random()<(G.tier>3?.17:.1)?'power':random()<.13&&boltOK()?'bolt':null;
const treat=(u,z)=>{const k=treatKind();if(k)spawn(k,u,z)};

/* Encounters. A pattern returns rows, one per beat. A row is a list of [kind, u, props].
   The ship needs about a quarter of the arch, so every row keeps at least one lane open. */
const LANES=[-.84,-.42,0,.42,.84],COLS=[-.93,-.62,-.31,0,.31,.62,.93],NC=COLS.length,flip=()=>random()<.5?-1:1;
// A better gun draws a thicker swarm, so that power is felt without emptying the screen.
// Flow is how well it is going, 0 to 1: mostly the ship's form, the rest combo. It sets speed, crowding and the camera.
// So a hit slows everything down, and form 1 is always a place to recover.
const flowTo=()=>clamp([0,0,.18,.34,.48,.57,.65,.72,.78][G.tier]+min(.28,G.combo*.007));
// Stars, fleets and the swarm are long flights, so that there is time to be part of them.
const waveLen=w=>w%4==0&&(!G.mix||['orbit','deep','hole'].includes(routeOf(w)[0]))?16:({star:72,battle:64,dyson:64,pulsar:64,relay:144,unmaker:64,ring:64,quarry:72,kerr:80,warworlds:64})[routeOf(w)[0]]||32;
const hard=()=>min(1,(G.wave-1)/5+.25)*(.2+.8*G.flow);
const rockRow=(gap,wide=0)=>COLS.flatMap((u,i)=>abs(i-gap)<=wide?[]:[['rock',u,{sz:.95,r:.14,hp:1}]]);
const PATS={
 lanes(){const f=pickFoe(),r=[],d=flip();let i=d>0?0:4;const every=G.wave<3?2:1;
  for(let b=0;b<8;b++){if(b%every||b==7){r.push([]);continue}const row=[['foe',LANES[i],{f,sway:.35}]];
   if(random()<hard()*.7)row.push(['foe',LANES[(i+2)%5],{f,sway:.35}]);r.push(row);i=(i+d+5)%5}return r},
 zigzag(){const f=pickFoe(),r=[],two=random()<hard()*.7,path=()=>sin(G.ph*PI/3)*(two?.3:.6);
  for(let b=0;b<8;b++)r.push(b%2&&G.wave<3||b==7?[]:two?[['foe',-.5,{f,path,sway:0}],['foe',.5,{f,path,sway:0}]]:[['foe',0,{f,path,sway:0}]]);return r},
 pincer(){const f=pickFoe(),r=[];for(let b=0;b<8;b++){if(b%2||b==6&&G.wave<3){r.push(b%4==3&&random()<hard()?[['rock',0,{sz:.9,r:.135,hp:1}]]:[]);continue}
   const close=b%4==0,k=e=>clamp((.95-e.z)*1.5);
   r.push([-1,1].map(s=>['foe',s*(close?.95:.12),{f,sway:0,path:e=>k(e)*s*(close?-.48:.55)}]))}return r},
 conga(){const f=pickFoe(),r=[],n=min(4,2+floor(G.wave/3)),amp=rnd(.5,.7)*flip();
  for(let b=0;b<8;b++)r.push(b<n+1?[0,.5].map(h=>{const lag=(b+h)*.55;return['foe',0,{f,sway:0,late:h,path:()=>sin(G.ph*PI/5-lag)*amp}]}):[]);return r},
 // Loose asteroids of every size, with monsters flying among them. A winding lane through the middle of it stays free.
 field(){const r=[],f=pickFoe();let g=1+floor(random()*(NC-2));
  for(let b=0;b<8;b++){if(b==7){r.push([]);break}const row=[],free=COLS.map((u,i)=>i).filter(i=>i!=g).sort(()=>random()-.5),n=b%2?2:G.wave<3?3:4;
   free.slice(0,n).forEach((i,j)=>{const late=rnd(0,.5),u=clamp(COLS[i]+rnd(-.05,.05),-1,1);if(!j&&b%2==0)row.push(['foe',u,{f,sway:.1,late:late+.2}]);else{const sz=rnd(.6,1.35);row.push(['rock',u,{sz,r:.14*sz,hp:1,late}])}});
   r.push(row);if(b%2)g=clamp(g+flip(),0,NC-1)}return r},
 shower(){const r=[],wide=G.wave<4?1:0;let g=floor(random()*NC);
  for(let b=0;b<8;b++){if(b%2){r.push([]);continue}r.push(rockRow(g,wide));g=clamp(g+(g==0?1:g==NC-1?-1:flip()),0,NC-1)}
  const k=treatKind();r[7]=k?[[k,COLS[g],{path:null}]]:[];return r}};
const PURE={shower:1,field:1},NCL=9; // patterns that no extra rocks are added to, and the most fragment clouds at once
const UNLOCK=['lanes','zigzag','field','pincer','shower','conga'];
function nextPattern(){
 const a=UNLOCK.slice(0,min(6,2+G.wave)).filter(k=>k!=G.lastPat);let k=pick(a);
 if(G.wave>1&&G.wave<6&&!G.seen[UNLOCK[G.wave]])k=UNLOCK[G.wave]; // show off this wave's new trick first
 // With live sound, most patterns are what the last eight beats sounded like.
 const echo=k!='field'&&(G.wave==1||G.seen[k])&&random()<.7&&echoRows();if(echo)k='echo';
 G.lastPat=k;const first=!G.seen[k];G.seen[k]=1;G.q=echo||PATS[k]();
 if(echo&&first)say('It learned the song','The music sends them now');
 if(first&&k=='field')say('Asteroid field','Blow them up next to the monsters');if(first&&k=='shower')say('Debris field','Find the gap');if(first&&k=='conga')say('The procession','Leave none alive');
 const grp={n:0,k:0};for(const row of G.q)for(const s of row)if(s[0]=='foe'){s[2].grp=grp;grp.n++}}
const zBeat=()=>pace()*60/M.bpm; // how far things fly in one beat
// More guns meet harder targets, and staying at the last form hardens them further. Without this a full ship just clears the road.
const toughen=()=>G.mode=='play'?Math.round(max(0,G.tier-3)*1.2+G.heat*10):0;
function sendRow(row,z=1.05,from){for(const[kind,u,p]of row){
 const e=spawn(kind,u,z,p.f);if(!isPick(e))e.spd=1;Object.assign(e,p);if(kind=='rock')e.hp+=toughen();else if(kind=='foe')e.hp+=toughen()*.6;if(p.r)e.r=p.r*KU;if(p.late)e.z+=p.late*zBeat();if(from!=null){e.from=from;e.shot=G.boss?.type}
 }}

/* Bosses. An attack is announced on one beat (boss.tell) and fired over the next three. */
const BOSSES=[
{type:'ball',name:'The Oculus',line:'It has already seen you',bye:'BLINDED',atk:[
 B=>{const d=flip();return['SHATTER',[[-.8,0,.8],[],B.mad?[-.4,.4]:[d*.4]]]},
 B=>{const u=G.u,d=u>0?-1:1;return['FIXED GAZE',[[u],B.mad?[u+d*.45]:[],[u]]]}]},
{type:'hole',name:'The Last Horizon',line:'It pulls. Fly against it.',bye:'COLLAPSED',atk:[
 B=>['ACCRETION',[COLS.filter((_,i)=>i%2),[],B.mad?COLS.filter((_,i)=>i%2==0&&i!=2):[-.62,0,.62]]],
 B=>{const u=G.u;return['TIDE',[[u],[u-.34,u+.34],B.mad?[u-.17,u+.17]:[u]]]}]},
{type:'sub',name:'Subwoofer Maw',line:'It swallows sound',bye:'RUPTURED',atk:[
 B=>{const g=floor(random()*NC),g2=clamp(g+flip(),0,NC-1),w=g=>COLS.filter((_,i)=>i!=g);return['PRESSURE WALL',[w(g),[],B.mad?w(g2):[]]]},
 B=>['CRUSHING JAWS',[[-.9,-.5,.5,.9],[],B.mad?[-.25,.25]:[0]]]]},
{type:'hydra',name:'Strobe Hydra',line:'Three heads. One hunger.',bye:'BEHEADED',atk:[
 B=>{const d=flip();return['THREE THROATS',B.mad?[[-.7*d,0],[],[.7*d,0]]:[[-.7*d],[0],[.7*d]]]},
 B=>['STROBE LASH',[[0],[0],[0]],{path:()=>sin(G.ph*PI/3)*.6}]]}];
// Which boss ends which wave, smallest to biggest. To take one out, delete its entry. After wave 16 it starts again, and from then on the titans come back unchained.
const RUN=[,'','ball','ripjaw','widow1','cube','hive','litany','void','throne','mandate','uninvited','gate','vesper','concord','queen','god',
 'brood','hydra','wreck','choir','twins','scourge','metronome','void','shell','conductor','echo','wyrm','vesper','sub','leech','god'],bossOf=w=>G.mix?mixAt(w).b:w==1?'':routeOf(w)[0]=='relay'&&!G.lab?.d?WPBIG[floor(w/6)%2]:RUN[(w-1)%32+1]||'ball';
function startBoss(){
 const type=bossOf(G.wave),t=titanOf(type);if(type=='void')return startFall();if(t)return titanStart(t);
 const d=BOSSES.find(d=>d.type==type)||BOSSES[0],hp=(95+G.wave*11)*(d.type=='hydra'?.7:1)*(1+max(0,G.tier-3)*.18+G.heat*.7);
 for(const e of G.ents)if(isMother(e))e.gone=1;
 G.boss={type:d.type,name:d.name,u:0,u0:0,z:.95,t:0,hp,max:hp,flash:0,mad:false,stage:1,stages:G.wave>12?4:3,shift:0,tell:null,beat:0,q:[],i:0};G.q=[];G.bossDone=true;say(d.name,d.line)}
function bossBeat(B){
 if(B.def)return titanBeat(B);
 const d=BOSSES.find(d=>d.type==B.type)||BOSSES[0],b=B.beat++;
 if(b<3||B.shift>0)return;const s=(b-3)%(B.stage>2?4:5),last=s==0;
 if(s==0){const[name,rows,p]=d.atk[B.i++%d.atk.length](B);B.q=rows;B.p=p||{};B.tell={name,us:rows[0].map(u=>clamp(u,-1,1)),rows};
  for(const u of B.tell.us){const[a,q]=arch(clamp(u,-1,1),24*unit);burst(a,q,.15,5,0)}}
 else if(B.q.length){B.tell=null;const row=B.q.shift(),whip=!!B.p.path,f=whip&&pickFoe();
  sendRow(row.map(u=>[whip?'foe':'rock',clamp(u,-1,1),{sz:.9,r:whip?.15:.13,hp:1,sway:0,f,...B.p}]),B.z,B.u)}
 // From stage 3 it also hunts the ship between its attacks.
 if(B.stage>2&&s==3)sendRow([['rock',clamp(G.u+rnd(-.12,.12),-1,1),{sz:.9,r:.13,hp:1}]],B.z,B.u);
 if(B.type=='hole')wreckBeat(B,b);
 if(B.type=='hole'&&B.stage>1&&b%12==11)sendDrone(rnd(-.6,.6),B.z);
 if(b%30==29)treat(rnd(-.6,.6),B.z);
 if(b>110){B.hp-=B.max/40;B.flash=.6;if(b==111)say('It is bleeding out','Finish it');if(B.hp<=0&&B.stage>=B.stages)bossDown(B)}} // a fight always ends, even for a pacifist
// Shipwrecks drift out of the hole between its attacks.
const wreckBeat=(B,b)=>{if(b%9==6)sendWreck(rnd(-.8,.8),B.z,B.u);if(B.stage>2&&b%9==1)sendWreck(clamp(G.u+rnd(-.2,.2),-.8,.8),B.z,B.u)};
function bossDown(B){
 if(G.boss!==B)return;const d=BOSSES.find(d=>d.type==B.type)||BOSSES[0],[x,y]=place(B.u,B.z);G.boss=null;
 burst(x,y,1.4,60,0);burst(x,y,.8,30,180);G.score+=500+G.wave*50;G.shake=.8;G.stop=.05;G.ammo=clip();G.rel=0;
 for(const e of G.ents)if(!isPick(e)){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.6,5,e.hue)}
 if(B.type=='hole'||B.def?.survive&&!G.trial){if(B.won)G.lives=min(MAXL,G.lives+2);G.ents=G.ents.filter(isPick);hud();return startVoyage(B.def?5.5:0)}
 if(B.def?.drive){startSling(true);return hud()}if(B.mid){G.bossDone=false;say(`${B.name} is gone`,'The far galaxy is close');spawn(gift(),0,.6);return hud()}say(`${B.name} is dead`,'More are coming');spawn(gift(),0,.6);hud()}

function onNewBeat(n){
 if(G.mode=='menu'||G.mode=='over'){if(n%2==0&&G.ents.length<7)spawn(random()<.75?'foe':'rock',pick([-1.5,-1.1,-.6,.6,1.1,1.5]));return}
 if(G.mode!='play')return;
 if(G.shield>0){const[x,y]=arch(G.u,26*unit);burst(x,y,.12,3,190)}
 // Knocked down to form 1: a fresh power drifts in close by after a few beats.
 if(G.mercy>0&&--G.mercy==0&&G.tier==1&&!G.ents.some(e=>e.kind=='power'))spawn('power',clamp(G.u+rnd(-.25,.25),-.85,.85),.7);
 for(const e of G.ents)if(isMother(e))motherBeat(e);
 dogBeat();if(G.voy)return voyageBeat(n);if(G.fall)return fallBeat(n);if(G.sling)return;if(PLC.now=='hole'&&!G.boss&&G.left>2&&n%8==4)sendWreck(rnd(-.8,.8));
 if(n%6==0&&(G.boss?G.boss.t>4&&G.boss.type!='hole':G.left>3))sendBars(n);
 if(G.boss)return bossBeat(G.boss);
 if(G.rest>0){if(--G.rest<=0)nextWave();return}
 if(G.left>0){
  G.left--;const hy=relayBeat();if(!hy)hardBeat();if(!hy&&!G.q.length&&G.left>=5&&!G.lab?.foe)nextPattern();
  const row=G.q.shift();if(row)sendRow(row);
  // On a quiet beat an aimed rock may keep campers moving. Showers stay pure so that their gap is real.
  if(row&&!row.length&&!PURE[G.lastPat]&&random()<.25+hard())sendRow([['rock',clamp(G.u+rnd(-.1,.1),-1,1),{sz:.9,r:.13,hp:1}]]);
  // From wave 4 a second hunter comes in behind the pattern. It aims at the ship, so moving is always the way out.
  // When it goes very well a third one leads the ship's own movement.
  if(!hy&&G.flow>.55&&!PURE[G.lastPat]&&random()<min(.8,G.wave*.16)*G.flow)sendRow([['rock',clamp(G.u+Math.sign(G.v||flip())*rnd(.25,.45),-1,1),{sz:.9,r:.13,hp:1,late:.25}]]);
  if(!hy&&row?.length&&!PURE[G.lastPat]&&random()<min(1,(G.wave-1)*.22+.3)*(.1+G.flow))sendRow([['rock',clamp(G.u+rnd(-.15,.15),-1,1),{sz:.9,r:.13,hp:1,late:.5}]]);
  // One power a wave. In wave 1 it comes early and close to the ship, so that everyone meets it.
  if(G.wave==1?G.left==24:G.left==(G.wave%4?22:7))spawn('power',G.wave==1?clamp(G.u+rnd(-.2,.2),-.8,.8):rnd(-.75,.75));
  if(G.left==52||G.left==88)spawn('power',rnd(-.75,.75));
  if(G.wave>1&&(G.left==13||G.left==40)&&boltOK())spawn('bolt',rnd(-.7,.7));
  // A mothership from wave 2 on, and a second one for a ship at its last form.
  if(!hy&&G.wave>1&&G.wave%4&&(G.left==48||G.left==20||G.left==9&&G.tier==MAXT)&&G.ents.filter(isMother).length<2)sendMother();
  // Staying at the last form heats things up: hunters fill the gaps, everything is tougher and a little faster. One hit cools it down.
  if(!hy&&G.heat>random())sendRow([['foe',pick(LANES),{sway:.3,late:.5}]]);
  if(!hy&&G.heat>.4&&random()<G.heat)sendRow([['rock',clamp(G.u+rnd(-.1,.1),-1,1),{sz:.9,r:.13,hp:1,late:.75}]]);
  if(!hy&&G.heat>.7&&random()<.5)sendRow([['rock',clamp(G.u+flip()*rnd(.05,.3),-1,1),{sz:1,r:.14,hp:1,late:.25}]]); // the price of armour and big magazines
  if(G.left==0){G.q=[];G.wait=0}
 }else if(!G.ents.some(e=>e.z>0)||++G.wait>24){ // the count is a safety net: a wave always ends
  if((G.lab?.place||G.lab?.foe||G.lab?.al)&&G.wave!=8&&routeOf(G.wave)[0]!='kerr')labEnd(`${G.lab.n}: flown through`);
  else if(bossOf(G.wave)&&!G.bossDone&&!G.lab?.tr)startBoss();
  else{G.rest=8;const gift=100*G.wave;G.score+=gift;G.ammo=clip();G.rel=0;say('Wave clear',`+${gift}. Do not rest.`);if(G.lives==1&&G.wave<6)G.regen=max(G.regen,.7);warnPlace(G.wave+1);hud()}}}
function nextWave(){if(G.lab&&!(G.lab.tr&&G.wave==G.lab.tr))return labEnd(`${G.lab.n}: done`);G.world=null;for(const e of G.ents)if(isMother(e))e.gone=1;G.wave++;G.left=G.len=waveLen(G.wave);if(G.mix&&routeOf(G.wave)[0]=='hole')G.left=G.len=16;G.q=[];G.wait=G.rest=0;G.bossDone=false;say(`Wave ${G.wave}`,NAMES[(G.wave-1)%NAMES.length]);hud()}
// Phones and rooms add delay, so this window is a little wider than onBeat().
const inGroove=()=>{const p=((M.pos%1)+1)%1;return onBeat()||p<.26||p>.78};
/* The guns play a groove. Every form has a few strong main guns in the middle, and each upgrade stacks weaker ones on towards the wing tips.
   The two tiers have rhythms of their own, sixteen steps to the bar, so shots interleave and never fly as one wall. Each bar has another groove.
   GUN[form]: guns from the left, each {m: main gun, k: place in its tier from the middle, sd: side, to: how far to the side its lane is}. */
const GUN=TIERS.map((_,t)=>{if(!t)return null;const m=[0,1,2,1,2,3,2,3,4][t];return Array.from({length:t},(_,i)=>{const x=i-(t-1)/2,r=abs(x),main=r<=(m-1)/2+.01,a=main?r*.13:(m-1)*.065+(r-(m-1)/2)*.17+.03;return{m:main,k:main?i-(t-m)/2:Math.round(r-(m-1)/2)-1,sd:Math.sign(x),to:Math.sign(x)*a}})}),
 FIRE=[0,1,1.55,2.15,2.9,4.9,5.8,8.7,10.8], // what a form does to a boss every .16 s, both tiers together
 SOLO=['xxx.xxx.xxx.xxx.','xx.xxx.xx.xxx.xx','xxxx.xx.xxxx.xx.','x.xxxx.xx.xxxx.x'],
 MAIN=[['x.x.x.x.x.x.x.x.','.x.x.x.x.x.x.x.x'],['x.xx.x..x.xx.x..','.x..x.xx.x..x.xx'],['xx..xx..xx..xx..','..xx..xx..xx..xx'],['x..x.xx.x..x.xx.','.xx.x..x.xx.x..x']],
 EDGE=[(s,g)=>(s-g.k)%4==0,(s,g)=>(s+g.k+8)%4==1,(s,g)=>(s-g.k*2-(g.sd>0?2:0)+16)%4==3,(s,g)=>[0,3,6,11].includes((s+g.k*2+(g.sd>0?1:0))%16)]; // out from the middle, back in, left and right by turns, syncopated
const plays=(t,g,bar,s)=>g.m?(GUN[t].filter(q=>q.m).length<2?SOLO[bar&3][s]:MAIN[bar&3][g.k&1][s])=='x':EDGE[bar&3](s,g);
// How a bullet flies: it leaves the barrel at a slight angle, straightens into its lane, and there it weaves. One shape for each bar, two swings to the beat.
const WEAVE=[a=>sin(a),a=>2/PI*Math.asin(sin(a)),a=>Math.tanh(3*sin(a)),a=>sin(a)*(.55+.45*sin(a*.5)),a=>.7*sin(a)+.45*sin(a*2)];
const fan=(s,z)=>{const d=max(0,z-(s.mz||0));return s.u0+s.du*(1-Math.exp(-d*s.k))+(s.am?s.am*min(1,d*4.5)*WEAVE[s.wv](d*s.fq+s.ph0):0)};
function shoot(){
 if(G.rel>0||G.cool>0)return;const t=G.tier,g=TIERS[t];
 if(G.ammo<=0){if(auto)return startReload(false,true);G.cool=.3;const[x,y]=arch(G.u,70*unit);pop(x,y,BLUR?'EMPTY, PRESS R':'EMPTY, TAP TO RELOAD',0,.75);return}
 const zf=G.zip>0?ZIP.fire:1,st=floor(G.ph*4*zf);if(st==G.st)return; // lightning: the same groove at twice the speed, and the magazine lasts as long
const first=T-(G.shotT??-9)>.3,step=((st%16)+16)%16,bar=((floor(st/16)%60)+60)%60,tick=15/M.bpm;
 const L=GUN[t].filter(q=>first?q.m:plays(t,q,bar,step));G.st=st;if(!L.length)return; // the first pull of the trigger always answers at once
 G.shotT=T;const hot=inGroove(),mz=muzzles(t),nm=GUN[t].filter(q=>q.m).length,ne=t-nm;
 G.clipK=(G.clipK||0)+clamp(st-(G.st0??st-1),1,2)*tick/g.cool/zf;G.st0=st;while(G.clipK>=1&&G.ammo>0){G.clipK--;G.ammo--}
 const share=ne?.66:1,k=tick/g.cool,pm=FIRE[t]*share*k*(nm<2?16/12:2)/nm,pe=ne?FIRE[t]*(1-share)*k*4/ne:0,fk=tick/.117;
 for(const q of L){const i=GUN[t].indexOf(q),m=mz[i],e=!q.m;G.shots.push({u:G.u+m.du,u0:G.u+m.du,du:q.to-m.du,k:e?6.5:9,z:m.z+.012,mz:m.z,hot,edge:e,w:e?.56:1,h:e?T*300%360+180+q.k*40:T*300%360+i*50,tier:min(t,4),
  dmg:e?pe:pm,foe:max(1,(e?1.05:nm<2?1.5:2.1)*fk),am:t<2?.012:e?.05:.026,wv:bar%WEAVE.length,fq:TAU*2*M.bpm/60/1.5,ph0:(q.sd<0?PI:0)+(e?q.k*.9:0),pierce:e?0:clamp(t-1,0,3),last:null})}
 if(t==1&&hot){const[x,y]=arch(G.u,60*unit);burst(x,y,.2,4,T*200)}hud()}
function startReload(hot,self=false){G.rel=G.relT=hot?.22:.8;G.relAuto=self;G.relTry=false}
function reload(){
 if(G.mode!='play'||G.ammo>=clip())return;const[x,y]=arch(G.u,72*unit),hot=inGroove();
 // An automatic reload can be snapped shut by one press on the beat. Only the first press counts.
 if(G.rel>0){if(!G.relAuto||G.relTry)return;G.relTry=true;if(hot){G.rel=min(G.rel,.1);pop(x,y,'PERFECT',130,.8)}return}
 startReload(hot);if(hot)pop(x,y,'PERFECT',130,.8)}
const multi=()=>min(8,1+floor(G.combo/6));
function addCombo(){G.combo++;const n=G.combo;
 if(n%30==0){G.frenzy=max(G.frenzy,60/M.bpm*8);G.boost=max(G.boost,1.2);say('Bloodlust',`${n} combo. Double damage.`)}
 else if(n%10==0){G.railT=max(0,G.railT-1.5);const[x,y]=arch(G.u,95*unit);pop(x,y,`${n} COMBO`,130,.9)}}
// A burst asteroid leaves a cloud of fragments. It drifts slower than the traffic, so monsters behind fly into it. It cuts each one once, and sets off other asteroids. It never hurts the ship.
const CLOUD={u:.3,z:.075,life:3.2};
function moveClouds(dt,sp){
 for(const q of G.clouds){q.t+=dt;q.z-=dt*sp*(q.t<.35?1:.4);const k=1-Math.exp(-q.t*7);if(q.t<.1||q.t>CLOUD.life-.6)continue;
  for(const e of G.ents){if(e.dead||isPick(e)||e.z<.03||q.cut.has(e)||hypot((e.u-q.u)/(CLOUD.u*k*q.s+e.r*.5),(e.z-q.z)/(CLOUD.z*k*q.s))>1)continue;
   q.cut.add(e);const[a,b,s]=place(e.u,e.z);hitFoe(e,1,false,a,b,s)}}
 G.clouds=G.clouds.filter(q=>q.t<CLOUD.life&&q.z>-.1)}
function shatter(e){if(G.clouds.length>=NCL)G.clouds.shift();G.clouds.push({u:e.u,z:e.z,t:0,s:clamp(.75+e.sz*.3,.8,1.2),h:random()*9,cut:new Set([e])});flare(e.u,e.z,24,2.6,.25)}
function kill(e,x,y,s,hot){
 if(e.kind=='rock')shatter(e);
 if(e.f?.tough){boom(e.u,e.z);e.f.down?.(e);if(e.f.mother){boom(e.u-.22,e.z-.04);boom(e.u+.22,e.z-.04);G.shake=.9;G.stop=.06;say('Mothership down','');spawn(gift(),e.u,min(.6,e.z))}}
 addCombo();G.score+=e.pts*multi()*(hot?2:1);burst(x,y,s,16,e.hue);G.shake=max(G.shake,.15);
 if(G.stop<=-.2)G.stop=hot||e.f?.hp>1?.035:.018; // at most a few tiny freezes a second
 const g=e.grp;if(g&&++g.k==g.n&&g.n>=4){G.score+=200;pop(x,y+40*unit,'PACK SLAIN +200',60,1);if(G.lastPat=='conga'||random()<.12)treat(e.u,max(.3,e.z))}
 hud()}
// Armour comes back one plate at a time: with a pickup.
function plate(say){if(G.armor>=ARMOR[G.tier])return false;G.armor++;if(say){pop(0,0,'ARMOR REPAIRED',40);fxRing(...arch(G.u,22*unit),100*unit,45,.5,8)}return true}
function hurt(e){
 const[x,y]=arch(G.u,20);if(G.lab&&LAB.safe){G.hit=.9;G.shake=.25;G.vhit=1;return}if(G.voy){if(G.voy.ice)return;G.vhit=1;G.hit=.45;G.shake=.3;shieldWear(e);return}if(shieldTakes())return;G.stop=.05;
 if(G.shield>0){G.shield=0;G.hit=1.2;G.shake=.3;burst(x,y,.7,20,190);pop(x,y-50,'SHIELD BROKEN',190,1);return}
 if(G.armor>0){G.armor--;G.hit=1.1;G.shake=.35;G.combo=floor(G.combo*.75);fxSparks(x,y,26,480*unit,45);fxRing(x,y,95*unit,45,.45,7);burst(x,y,.7,14,40);flare(G.u,.03,40,4,.35);pop(x,y,G.armor?'ARMOR HIT, ONE LEFT':'ARMOR GONE',40);try{navigator.vibrate?.(35)}catch{}hud();return}
 if(wingSaves(e))return;
 if(G.tier>1){G.tier--;G.pw=0;G.ammo=min(G.ammo,clip());G.hit=1.35;if(G.tier==1)G.mercy=12;G.combo=floor(G.combo/2);G.shake=.5;burst(x,y,.9,24,20);pop(x,y-50,'DEVOLVED',20,1);try{navigator.vibrate?.(50)}catch{}hud();return}
 G.lives--;G.regen=0;G.hit=1.6;G.mercy=10;G.combo=floor(G.combo/2);G.shake=.6;burst(x,y,1,30,T*100);pop(x,y-50,'HIT',340,1.2);try{navigator.vibrate?.(80)}catch{}
 hud();if(G.lives<=0)over()}
// The dodge: a fast roll of a bit more than one lane. Nothing can touch the ship while it rolls. Then it needs a long rest.
const DODGE={t:.24,inv:.45,rest:7};
function dodge(d){
 if(G.mode!='play'||G.dodge>0)return;G.dir=d;G.dash=DODGE.t;G.inv=DODGE.inv;G.dodge=DODGE.rest;
 const[x,y]=arch(G.u,22*unit);fxRing(x,y,80*unit,190,.4,7);fxSparks(x,y,12,320*unit,190);flare(G.u,.02,190,3,.4);try{navigator.vibrate?.(25)}catch{}}
// Rolling sideways into a monster cuts it in half. Asteroids are too hard to cut, so the ship flies under them.
function slice(e){const[x,y,q]=place(e.u,e.z);e.cut=G.dir;e.hp=0;e.dead=1;kill(e,x,y,q,true);G.score+=50;G.stop=max(G.stop,.05);pop(x,y-36*unit,'SLICED +50',95,1.1);
 FXV.cuts.push({x,y,a:-G.dir*.38,t:0,r:120*unit*(.4+q)});bleed(e.u,e.z,30,1.2,1.1);try{navigator.vibrate?.([12,20,30])}catch{}}
function collect(e){
 const[x,y]=place(e.u,e.z),b=60/M.bpm;e.dead=1;burst(x,y,1,20,50);
 if(e.kind=='bolt'){G.zip=ZIP.t;G.ammo=clip();G.rel=0;WPK()?say('Lightning','Triple speed. Burn through the dust'):say('Lightning','1.5x speed, 2x fire');fxRing(x,y,120*unit,52,.5,9);flare(G.u,.03,52,6,.5);try{navigator.vibrate?.([15,25,15])}catch{}}
 else if(e.kind=='shield'){G.shield=1;pop(x,y-40,'SHIELD UP',190,1.1)}
 else if(e.kind=='slow'){G.slow=b*12;pop(x,y-40,'TIME BLEEDS',270,1.1)}
 else if(G.tier<MAXT&&++G.pw<pcost()){plate();pop(x,y-40,`UPGRADE ${G.pw} OF ${pcost()}`,50,1.1);fxRing(x,y,90*unit,50,.5,8)}
 else if(G.tier<MAXT){const n0=clip();G.pw=0;G.tier++;G.boost=1.4;G.ammo=min(clip(),G.ammo+clip()-n0+6);G.armor=ARMOR[G.tier];say(FORMS[G.tier].n,(G.tier==RAIL.from?'Railgun and shield online':G.tier==MAXT?'Two fighters join you':Object.values(DEF).find(d=>d.tier==G.tier)?.say)||`${G.tier} guns, ${clip()} bullets${G.armor?', armor '+G.armor:''}`)}
 else if(wingBack()||plate(1)){G.ammo=clip();G.rel=0}
 else{G.score+=500;G.ammo=clip();G.rel=0;pop(x,y-40,'FULL POWER +500',50,1.1)}hud()}
function nearMiss(e){if(G.hit>0||isPick(e)||e.gap>e.r+HITW+.11)return;
 G.near++;addCombo();G.score+=25*multi();const[x,y]=arch(clamp(G.u+(e.u<G.u?-.12:.12),-1,1),80*unit);pop(x,y,pick(['CLOSE','GRAZED','IT MISSED'])+' +25',170,.75);hud()}
function over(why){G.mode='over';G.shots=[];G.mis=[];G.rail=null;G.railC=0;G.q=[];G.frenzy=G.slow=G.shield=0;banner.t=0;IN.fire=false;IN.x=IN.l=IN.r=0;if(G.lab)return labEnd(`${G.lab.n}: ${why||'it got you'}`);const nb=G.score>G.best;if(nb){G.best=G.score;store.set('ri-best',G.score)}
 menu(`${G.score} points, wave ${G.wave}`,(why?why+' ':'')+(nb?'Your deepest run yet. They will remember.':`Your best is ${G.best}. They are still hungry.`),'Go back in')}
function menu(stat,msg,go){$('stat').textContent=stat;$('msg').textContent=msg;$('got').textContent=go;srcPaint();{const q=$('qr');$('go').after(q);q.hidden=G.mode!='pause';$('more').hidden=!q.hidden} // friends can scan it while the game waits
 $('menu').hidden=false;$('hud').hidden=$('pads').hidden=true}
const livesHud=()=>{const l=$('lives'),k=G.lives<REGEN.to&&G.lives>0?floor(G.regen*20)*5:-1,s=G.lives+'/'+k;if(l.k==s)return;l.k=s;l.textContent='♥'.repeat(max(0,G.lives));if(k>=0){const i=document.createElement('i');i.textContent='♥';i.style.setProperty('--k',k+'%');l.append(i)}};
function pause(){if(G.mode!='play')return;G.mode='pause';IN.fire=false;IN.x=IN.l=IN.r=0;if(G.lab)return labOpen(`${G.lab.n}: paused`);menu(`${G.score} points`,'Paused. They are waiting.','Continue')}
function hud(){$('score').textContent=G.score;$('combo').textContent=G.combo>=6?`Combo x${min(8,1+floor(G.combo/6))}`:'';livesHud();$('lives').setAttribute('aria-label',`${G.lives} lives`);$('tier').dataset.t=G.tier;[...$('arm').children].forEach((e,i)=>{e.hidden=i>=ARMOR[G.tier];e.className=i<G.armor?'on':''});[...$('tier').children].forEach((e,i)=>{e.classList.toggle('on',i<G.tier);e.classList.toggle('part',i==G.tier&&G.pw>0);e.style.setProperty('--p',`${100-100*G.pw/max(1,pcost())}%`)});$('tier').setAttribute('aria-label',`Gun tier ${G.tier}, ${TIERS[G.tier].n}`)}
// The magazine: one bullet for each shot, stacked beside the gun stick. Fired ones jump out, and a reload stacks them up again.
let magK='';const MAGE=[];function magHud(){const n=clip(),k=G.rel>0?floor(n*(1-G.rel/G.relT)):G.ammo,key=n+'/'+k;if(key==magK)return;magK=key;const m=$('mag');
 while(MAGE.length<CLIPS[MAXT]){const e=document.createElement('i');m.append(e);MAGE.push(e)}
 MAGE.forEach((e,i)=>{const w=i>=n?'no':i<k?'':'out';if(e.className!=w)e.className=w});const e=G.rel>0?0:clamp((.62-k/n)/.5);m.style.setProperty('--mk',Math.round(e*100)+'%');m.classList.toggle('low',G.rel<=0&&k<=max(2,n*.2));m.setAttribute('aria-label',`${k} of ${n} bullets`)}
let pill='';function hudLive(){railHud();magHud();livesHud();
 const s=M.mic?(n=>M.silent?`${n} hears silence`:M.conf>.2?`${n} ${Math.round(M.bpm)} BPM`:`${n} listening`)({mic:'Mic',sys:'System',file:'Music'}[M.kind]):TUNE.live()?(TUNE.mute?'Music off':TUNE.name()):M.taps.length>2?`${Math.round(M.bpm)} BPM, tap to sync`:SRC=='game'?'Music on':'Tap the beat';if(s!=pill)$('tap').textContent=pill=s;
 const need=!auto&&G.ammo<=0&&G.rel<=0;if(need!=MAGE.need){MAGE.need=need;$('rtap').hidden=!need;$('mag').classList.toggle('empty',need);$('reload').classList.toggle('need',need);gunLabel()}$('reload').firstElementChild.style.transform=`scaleX(${G.rel>0?1-G.rel/G.relT:0})`}
const HITW=.038; // the ship's half width on the arch, a little kinder than it looks
// Speed of everything that flies in. It follows the tempo, so rows land in time at any BPM.
const pace=()=>(G.zip>0?WPK()?3:ZIP.pace:1)*min(.62+.08*G.heat,(.06*G.heat+.19+.2*G.flow+min(.22,(G.wave-1)*.025)*(.3+.7*G.flow))*(.9+M.fast*.25)*clamp(M.bpm/128,.85,1.12)*(G.slow>0?.55:1)); // the cap keeps over a second and a half between seeing and meeting
function step(dt){
 if(G.voy?.ice&&(dt=freeze(dt))==null)return;
 const play=G.mode=='play';
 // Hit-stop: G.stop counts real time and below zero it is the time since the last freeze.
 if(play){const frozen=G.stop>0;G.stop-=dt;if(frozen)dt*=.12}
 G.ph+=dt*M.bpm/60;const off=M.pos-G.ph;G.ph+=abs(off)>4?off:off*min(1,dt*3);
 if(M.drop&&play){G.frenzy=60/M.bpm*8;G.boost=2.4;say('The drop','Double damage');G.shake=.4}
 for(const k of['hit','frenzy','cool','slow'])G[k]=max(0,G[k]-dt);G.shake=max(0,G.shake-dt*1.3);banner.t-=dt;
 if(G.rel>0&&(G.rel-=dt)<=0){G.rel=0;G.ammo=clip();hud()}
 if(play){const x=clamp(IN.x+IN.r-IN.l,-1,1);G.v=G.dash>0?G.dir*1.8:lerp(G.v,x*2.1,1-Math.exp(-dt*14));G.dash-=dt;G.inv=max(0,G.inv-dt);
  if(G.dodge>0&&(G.dodge-=dt)<=0){G.dodge=0;const[a,b]=arch(G.u,22*unit);fxRing(a,b,60*unit,190,.45,5)}
  G.heat=G.tier==MAXT&&!G.voy?min(1,G.heat+dt/18):max(0,G.heat-dt/4);if(G.boss?.type=='hole'&&G.boss.t>2)G.u+=clamp(G.boss.u-G.u,-1,1)*dt*(.15+.2*G.boss.stage);
  G.u+=G.v*dt;if(abs(G.u)>1){G.u=clamp(G.u,-1,1);G.v=0}if(auto&&G.ammo<=0&&G.rel<=0)startReload(false,true);if(IN.fire)shoot()}
 if(play){const w=flowTo();G.flow=lerp(G.flow,w,1-Math.exp(-dt*(w<G.flow?3.5:.55)))}
 const sp=pace();if(play){G.zip=max(0,G.zip-dt);if(G.hit>0)G.calm=0;else G.calm=(G.calm||0)+dt;if(G.lives<REGEN.to&&G.calm>REGEN.wait&&(G.regen+=dt/REGEN.t)>=1){G.regen=0;G.lives++;pop(0,0,'+1 LIFE',340);const[a,b]=arch(G.u,22*unit);fxRing(a,b,90*unit,340,.6,6);hud()}stepBars(dt,sp);microPull(dt);G.boost=max(0,G.boost-dt);stepWing(dt);stepAlly(dt);stepGaps(dt);stepRail(dt);if(G.voy)stepVoyage(dt);if(G.fall)stepFall(dt);if(G.sling)stepSling(dt);defences(dt)}
 for(const e of G.ents){
  e.t+=dt;e.t0+=dt;e.flash=max(0,e.flash-dt*6);const z0=e.z;if(e.f?.ai&&play)e.f.ai(e,dt,sp);else if(e.f?.mother){e.hold=1;e.z=lerp(e.z,e.gone?1.6:.56,1-Math.exp(-dt*(e.gone?.7:1.1)));if(e.gone&&e.z>1.3)e.dead=1}else e.z-=dt*sp*e.spd*(play?1:.8)*(e.f===WRECK?lockRate():1);if(e.hunt&&e.z>.12)e.u0=lerp(e.u0,G.u,min(1,dt*.7));
  const base=e.from==null?e.u0:lerp(e.from,e.u0,1-(1-min(1,e.t0*1.8))**2),u=base+(e.path?e.path(e):0)+(e.f?e.f.sway(e.t)*e.sway:0)*min(1,e.t0);e.u=play?clamp(u,-1,1):u;
  if(play&&G.inv>0&&e.kind=='foe'&&!e.f.hard&&!e.dead&&e.z<.15&&e.z>-.05&&abs(e.u-G.u)<e.r+.1)slice(e);
  // An asteroid the ship rolls at lifts clear, and stays clear, so the ship always makes it out the other side.
  if(play&&G.inv>0&&e.kind=='rock'&&!e.under&&e.z<.15&&e.z>-.05&&abs(e.u-G.u)<e.r+.1){e.under=1;const[a,b]=arch(G.u,70*unit);pop(a,b,'UNDER',190,.9)}
  if(play&&e.z<.05&&z0>-.05){const d=abs(e.u-G.u);
   if(isPick(e)){if(d<e.r+.06)collect(e)}
   else if(e.dead){}else{e.gap=min(e.gap,d);if(d<e.r+HITW&&e.f?.soft&&burning()){e.dead=1;const[a,b,q]=place(e.u,max(.02,e.z));burst(a,b,q*.6,6,50);fxSparks(a,b,14,520*unit,50);G.score+=e.f.pts}else if(d<e.r+HITW&&G.hit<=0&&G.inv<=0&&!e.under&&!e.touched){if(e.f?.hard){e.touched=1;const[a,b]=arch(G.u,20*unit);burst(a,b,.8,18,200)}else e.dead=1;hurt(e);if(G.mode!='play')break}
    else if(e.z<=-.05)nearMiss(e)}}
  if(e.z<-.16)e.dead=1}
 if(play)moveClouds(dt,sp);if(G.mode=='play'){moveBoss(dt);moveShots(dt);arms(dt)}
 G.ents=G.ents.filter(e=>!e.dead);G.shots=G.shots.filter(e=>!e.dead);
 for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.vx*=1-dt}G.parts=G.parts.filter(p=>p.t<p.l);
 for(const p of G.texts)p.t+=dt;G.texts=G.texts.filter(p=>p.t<p.l)}
function moveBoss(dt){
 const B=G.boss;if(!B)return;if(B.def)return titanStep(B,dt);const ph=B.t*M.bpm/60;B.t+=dt;B.flash=max(0,B.flash-dt*6);
 // The ball glides, the sub thumps on the spot, the hydra hops between lanes.
 const g=1+((B.stage||1)-1)*.18;B.shift=max(0,(B.shift||0)-dt);
 const u=B.type=='sub'?sin(ph*PI/12)*.35*g:B.type=='hydra'?[0,.6,0,-.6][floor(ph/3)%4]:B.type=='hole'?sin(ph*PI/14)*.4:sin(ph*PI/8*g)*.7;
 B.u=lerp(B.u,u,1-Math.exp(-dt*(B.type=='hydra'?7:9)));B.z=lerp(B.z,(B.type=='hole'?.88:.42)-(B.type=='sub'?M.pulse*.05:0),min(1,dt*(B.t<2?1.6:6)));
 const n=B.stages||3,st=B.stage||1,cut=B.max*(1-st/n);
 // A stage always ends at its own mark, so no burst of fire can skip one. While it changes, nothing hurts it.
 if(st<n&&B.hp<=cut){B.hp=cut;B.stage=st+1;B.mad=true;B.shift=1.3;B.q=[];B.tell=null;B.beat=0;G.shake=.6;
  for(const e of G.ents)if(!isPick(e)){e.dead=1;const[a,b,q]=place(e.u,e.z);burst(a,b,q*.5,4,e.hue)}
  splat(B.u-.4,B.z-.1,1.2);splat(B.u+.4,B.z-.1,1.2);bleed(B.u,B.z,60,1.6,1.5);flare(B.u,B.z,B.stage*90,5,.9);say(B.name,`Stage ${B.stage} of ${n}`);treat(B.u,B.z)}}
function moveShots(dt){
 for(const s of G.shots){
  const z0=s.z;s.z+=dt*1.5;s.u=fan(s,s.z);const B=G.boss,dmg=(s.hot?2:1)*(G.frenzy>0?2:1);
  // Foes in front of the boss soak up the shot first, and a raised music bar stops it before it gets to anything behind.
  const wall=barAt(s.u,z0,s.z);
  for(const e of G.ents){if(e.dead||isPick(e)||e===s.last||wall&&e.z>wall.z)continue;
   if(z0<=e.z+.02&&s.z>=e.z-.02&&abs(s.u-e.u)<e.r+.07){if(s.pierce-->0)s.last=e;else s.dead=1;const[x,y,q]=place(e.u,e.z);hitFoe(e,dmg*s.foe,s.hot,x,y,q);break}}
  if(wall&&!s.dead){s.dead=1;const[x,y,q]=place(s.u,wall.z,1);burst(x,y,q*.35,3,200)}
  if(B&&!s.dead&&z0<=B.z+.03&&s.z>=B.z-.03&&bossD(B,s.u)<bossW(B,B.type=='hole'?.6:.34)){s.dead=1;hitBoss(B,dmg*s.dmg,s.u,s.h)}
  if(s.z>1.1||abs(s.u)>1.2)s.dead=1}}
