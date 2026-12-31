/* ---------- NO FREEZE WHEN A BOSS APPEARS ----------
   The first picture of a new boss made the graphics chip build its materials, up to a second of standstill. Now the next one is made ready
   during the flight before it: built, its materials handed over to be prepared in the background, then drawn once into a tiny hidden picture. */
const WARM={done:new Set(),q:[],now:null,t:0,rt:null,wave:-1};
function warmList(){const L=[],w=G.wave,add=t=>{if(t&&BOSS3D[t]&&!WARM.done.has(t)&&!WARM.q.includes(t)&&WARM.now?.k!=t)L.push(t)};
 const at=v=>{add(bossOf(v));if(routeOf(v)[0]=='relay')WPSMALL.forEach(add)};if(G.lab){if(!G.boss)at(w);return L}at(w);if(G.left<20)at(w+1);return L}
function warmStep(dt){if(!R3||G.mode!='play'||G.stop>0||G.boss)return;const W=WARM;
 if((W.t-=dt)>0)return;W.t=.25;
 if(W.now){const n=W.now;if(!n.ok&&n.w++<24)return;W.now=null;
  // one tiny picture, so that shapes and materials are already on the chip
  W.rt??=new THREE.WebGLRenderTarget(8,8);const old=R3.getRenderTarget(),fr=[];n.b.obj.traverse(o=>{fr.push([o,o.frustumCulled]);o.frustumCulled=false});n.b.obj.visible=true;n.b.obj.position.set(0,-400,-60);S3.add(n.b.obj);const vis=[];for(const o of S3.children)if(o!==n.b.obj&&o.visible&&!o.isLight){o.visible=false;vis.push(o)}
  try{R3.setRenderTarget(W.rt);R3.render(S3,cam)}catch{}R3.setRenderTarget(old);for(const o of vis)o.visible=true;for(const[o,f]of fr)o.frustumCulled=f;S3.remove(n.b.obj);
  const key='boss-'+n.k;(pool.get(key)||pool.set(key,[]).get(key)).push(n.b);W.done.add(n.k);return}
 W.q.push(...warmList());const k=W.q.shift();if(!k||W.done.has(k)||pool.get('boss-'+k)?.length){if(k)W.done.add(k);return}
 const b=BOSS3D[k](),n=W.now={k,b,w:0,ok:0};inFront(b.obj);b.obj.visible=true;if(R3.compileAsync)R3.compileAsync(b.obj,cam,S3).then(()=>n.ok=1,()=>n.ok=1);else{R3.compile(b.obj,cam,S3);n.w=20}}
