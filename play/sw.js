/* Rave Invader as an app. It keeps one copy of the game, which is a single file, so the app starts at once and also without a network.
   At every start it asks for the newest version number first: a newer game is fetched and shown right away, and only when that fails or takes
   too long the kept copy opens. So an installed app never stays behind. */
const RAW='https://raw.githubusercontent.com/MirTheDragon/rave-invader/gh-pages/play/',PAGE=new URL('index.html',self.registration.scope).href,BOX='rave-invader';
// The update number always has three parts and stands in a comment before the version that players see: 5.5 on the screen, 5.5.1 here
const num=v=>[...v.split('.'),0,0].slice(0,3).reduce((a,b)=>a*1000+ +b,0),verOf=t=>(t.match(/id="ep">Version ([0-9.]+)</)||[])[1];
const late=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('late')),ms))]);
const get=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error(r.status);return r.text()};
async function kept(){const r=await(await caches.open(BOX)).match(PAGE);return r?{r,v:r.headers.get('x-version')||'0'}:null}
async function load(want){let best=null;for(const u of[RAW+'index.html',PAGE]){try{const t=await get(u),v=verOf(t);if(v&&t.includes('</html>')&&(!best||num(v)>num(best.v)))best={t,v};if(best&&(!want||num(best.v)>=num(want)))break}catch{}}
 const old=await kept();if(!best||old&&num(old.v)>=num(best.v))return old;
 await(await caches.open(BOX)).put(PAGE,new Response(best.t,{headers:{'content-type':'text/html; charset=utf-8','x-version':best.v}}));return kept()}
async function page(req){const old=await kept();
 if(!old)return fetch(req);
 try{const v=(await late(get(RAW+'version.txt'),2500)).trim();if(/^[0-9.]+$/.test(v)&&num(v)>num(old.v)){const n=load(v);n.catch(()=>{});return(await late(n,9000)).r}}catch{}
 return(await kept()).r}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(load().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.mode=='navigate'&&e.request.method=='GET'&&(u.href.split(/[?#]/)[0]==PAGE||u.href.split(/[?#]/)[0]==self.registration.scope))e.respondWith(page(e.request))});
