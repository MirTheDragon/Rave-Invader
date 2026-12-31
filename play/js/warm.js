/* ---------- NO FREEZE WHEN SOMETHING NEW APPEARS ----------
   The first picture of a new thing makes the graphics chip build its materials and take in its shape: up to a second of standstill, on every arrival at a
   new place and with every new boss. So everything is made ready before it is needed, one piece per frame: its materials are handed over to be prepared in
   the background, and once they are done it is drawn into a tiny hidden picture. First the next boss, then all places (they are built when the game
   loads, but hidden), then the enemies. It starts in the menu and goes on during the launch. */
const WARM={done:new Set(),q:[],wait:[],t:0,rt:null,skip:0,place:0,seen:new WeakSet(),HEADS:{gate:()=>[LGtongue,LGjaw],vesper:()=>[VSbarb,VSdive],void:()=>[VDclaw,VDcurtain,VDshriek,VDswarm],widow1:()=>[GM.net,GM.egg],wyrm:()=>[LW.spines],choir:()=>PCheads}};
function warmList(){const L=[],w=G.wave,add=t=>{if(t&&BOSS3D[t]&&!WARM.done.has(t)&&!L.includes(t))L.push(t)};
 const at=v=>{add(bossOf(v));if(routeOf(v)[0]=='relay')WPSMALL.forEach(add)};if(G.mode!='play')return L;if(G.lab){if(!G.boss)at(w);return L}at(w);if(G.left<20)at(w+1);return L}
// Every piece of a thing, also the parts that are hidden for now. A shape and material that went through already are left out.
function warmPieces(obj,out){obj.traverse(o=>{if(o.material&&o.geometry&&!WARM.seen.has(o)){WARM.seen.add(o);out.push({o,s:0})}})}
function warmBoss(k){const W=WARM,L=[];W.done.add(k);
 if(!pool.get('boss-'+k)?.length){const b=BOSS3D[k]();inFront(b.obj);b.obj.visible=true;warmPieces(b.obj,L);const key='boss-'+k;(pool.get(key)||pool.set(key,[]).get(key)).push(b)}
 // the heads of its blows and what grows out of its second form
 for(const f of W.HEADS[k]?.()||[])L.push({make:()=>{if(TI.pool.get(f)?.length)return null;const h=f();inFront(h.obj);h.obj.visible=false;S3.add(h.obj);TI.pool.set(f,[h]);TI.heads.push(h);return h.obj}});
 if(ASC.of[k]&&!ASC.of[k].own)L.push({make:()=>ASC.mesh[k]?null:(ASC.mesh[k]=ascMake(k)).obj});return L}
const warmFoe=(key,build)=>({make:()=>{if(pool.get(key)?.length)return null;const b=build();inFront(b.obj);b.key=key;(pool.get(key)||pool.set(key,[]).get(key)).push(b);return b.obj}});
// Hidden parents, culling and empty rows of copies would keep a piece out of the tiny picture. A layer of its own keeps everything else out.
const WL=9;
function warmDraw(o){const W=WARM,up=[],m=o.layers.mask,fc=o.frustumCulled,g=o.geometry,n=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?g.instanceCount:null,old=R3.getRenderTarget(),cm=cam.layers.mask;let top=o;
 for(let p=o;p;p=p.parent){up.push([p,p.visible]);p.visible=true;top=p}const own=top!==S3;if(own)S3.add(top);
 W.rt??=new THREE.WebGLRenderTarget(8,8,{samples:BLUR?4:2});o.layers.set(WL);o.frustumCulled=false;if(n===0)o.isInstancedMesh?o.count=1:g.instanceCount=1;cam.layers.set(WL);
 try{R3.setRenderTarget(W.rt);R3.render(S3,cam)}catch{}R3.setRenderTarget(old);cam.layers.mask=cm;o.layers.mask=m;o.frustumCulled=fc;if(n===0)o.isInstancedMesh?o.count=0:g.instanceCount=0;
 if(own)S3.remove(top);for(const[p,v]of up)p.visible=v}
function warmTick(){const W=WARM;if(!R3||W.skip-->0)return;const t0=performance.now();for(let n=G.mode=='play'?2:4;n--&&performance.now()-t0<3;)warmOne();
 W.skip=min(6,floor((performance.now()-t0)/4))} // a piece that took long is followed by a rest
function warmOne(){const W=WARM;
 if(!W.wait.length&&!W.q.length&&W.place<9){const L=W.q;
  if(!W.place++){if(G.mode=='menu'&&!LN.s)makeLaunch();if(LN.s)warmPieces(LN.s,L);warmPieces(S3,L);if(!APP)L.push({make:()=>{if(APP)return null;APP=buildHole();APP.obj.visible=false;S3.add(APP.obj);return APP.obj}})}
  else{W.place=9;L.push(warmFoe('rock',buildRock),...['power','bolt'].map(k=>warmFoe(k,()=>buildPick(k))),...[...FOES,...Object.values(HK),MOTHER,DRONE,FIGHTER,ACE,SEEKER,LAYER,BOLT,HOOP,RAY,LASH,NOVA,WISP,ARC,DUST,YOUNG,MICRO,WRECK].filter(f=>f?.build).map(f=>warmFoe(f.n,()=>f.build())))}}
 const i=W.wait.findIndex(p=>p.s==2||p.f<=0);for(const p of W.wait)p.f--;
 if(i>=0)warmDraw(W.wait.splice(i,1)[0].o);
 else if(W.wait.length<4&&W.q.length){const p=W.q.shift();if(p.make){const o=p.make(),L=[];if(o)warmPieces(o,L);W.q.unshift(...L)}
  else{p.s=1;p.f=90;W.wait.push(p);const one={traverse:f=>f(p.o),traverseVisible(){}};if(W.par??=R3.extensions.has('KHR_parallel_shader_compile'))R3.compileAsync(one,cam,S3).then(()=>p.s=2,()=>p.s=2);else{R3.compile(one,cam,S3);p.f=20}}}}
function warmStep(dt){if(!R3||T<1.2||G.boss&&!WARM.wait.length||G.stop>0||G.mode=='pause')return;const W=WARM;
 if((W.t-=dt)<=0){W.t=.25;for(const k of warmList())W.q.unshift(...warmBoss(k))}warmTick()}
// The launch draws its own scene and never comes by here, so it gets its own clock.
{const go=()=>{requestAnimationFrame(go);if(LN.on&&LN.t>.5&&(WARM.q.length||WARM.wait.length||WARM.place<9))warmTick()};addEventListener('load',()=>requestAnimationFrame(go))}
