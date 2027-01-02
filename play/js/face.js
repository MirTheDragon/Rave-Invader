/* ---------- THE MENU'S COLORS AS A PICTURE ----------
   Some phone browsers darken every website by themselves, the bright menu too, and a page can't switch that off. They leave pictures and canvases
   alone. So on Android the start screen and the pause screen are painted on a canvas: what the style sheet says is read, painted, and the real
   keys lie on top without colors of their own. They still take the taps, the focus and the screen reader. */

if(MPIC.on){
 const m=$('menu'),mk=()=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.className='facec';m.prepend(c);return c};
 MPIC.cv=mk();MPIC.tt=mk();
 const box=(c,r)=>{const x=c.getContext('2d'),d=min(devicePixelRatio||1,3);c.style.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;const w=Math.round(r[2]*d),h=Math.round(r[3]*d);if(c.width!=w||c.height!=h){c.width=w;c.height=h}x.setTransform(d,0,0,d,-r[0]*d,-r[1]*d);x.clearRect(r[0],r[1],r[2],r[3]);x.dpr=d;return x},
 px=parseFloat,parts=s=>s.split(/,(?![^(]*\))/).map(t=>t.trim()),
 rr2=(x,l,t,w,h,r)=>{r=max(0,min(r,w/2,h/2));x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()},
 shadows=s=>s=='none'?[]:parts(s).map(t=>{const col=t.match(/rgba?\([^)]*\)|color\([^)]*\)/)[0],n=t.replace(col,'').match(/-?[\d.]+px/g).map(px);return{col,x:n[0],y:n[1],b:n[2]||0,s:n[3]||0,in:/inset/.test(t)}}),
 shade=(x,s)=>{x.shadowColor=s?s.col:'transparent';x.shadowBlur=s?s.b*x.dpr:0;x.shadowOffsetX=s?s.x*x.dpr:0;x.shadowOffsetY=s?s.y*x.dpr:0},
 // a key: the glow around it, its color, the light edge above and the dark one below
 key=(x,e,r,cs)=>{const R=px(cs.borderTopLeftRadius)||0,sh=shadows(cs.boxShadow);
  for(const s of sh.filter(s=>!s.in).reverse()){const o=s.b?2e3:0;x.save();x.beginPath();x.rect(r.l-60,r.t-60,r.w+120,r.h+120);rr2(x,r.l,r.t,r.w,r.h,R);x.clip('evenodd');x.beginPath();rr2(x,r.l-s.s-o,r.t-s.s,r.w+2*s.s,r.h+2*s.s,R+(R?s.s:0));x.fillStyle=s.col;if(o)shade(x,{...s,x:o});x.fill();x.restore()}
  const g=/linear-gradient\(([\d.]+)deg, (.*)\)$/.exec(cs.backgroundImage);let f=cs.backgroundColor;
  if(g){const a=g[1]*PI/180,sx=Math.sin(a),sy=-Math.cos(a),k=(Math.abs(r.w*sx)+Math.abs(r.h*sy))/2,cx=r.l+r.w/2,cy=r.t+r.h/2,q=parts(g[2]);f=x.createLinearGradient(cx-sx*k,cy-sy*k,cx+sx*k,cy+sy*k);q.forEach((c,i)=>{const p=/\) ([\d.]+)%$/.exec(c);f.addColorStop(p?p[1]/100:i/(q.length-1),c.replace(/ [\d.]+%$/,''))})}
  x.beginPath();rr2(x,r.l,r.t,r.w,r.h,R);x.fillStyle=f;x.fill();
  for(const s of sh.filter(s=>s.in)){x.save();x.beginPath();rr2(x,r.l,r.t,r.w,r.h,R);x.clip();x.beginPath();x.rect(r.l-9,r.t-9,r.w+18,r.h+18);rr2(x,r.l+s.x,r.t+s.y,r.w,r.h,R);x.fillStyle=s.col;x.fill('evenodd');x.restore()}},
 num=(e,a)=>+e.getAttribute(a)||0,
 icon=(x,e,r,cs)=>{const v=e.viewBox.baseVal,k=r.w/v.width,qr=v.width==45;let o=x;
  if(qr){o=document.createElement('canvas');const n=Math.ceil(k*x.dpr);o.width=o.height=45*n;o=o.getContext('2d');o.scale(n,n)}else{x.save();x.translate(r.l,r.t);x.scale(k,k)}
  o.lineCap=o.lineJoin='round';o.lineWidth=px(cs.strokeWidth);
  for(const c of e.children){const p=new Path2D(c.getAttribute('d')||undefined);if(c.tagName=='rect')p.roundRect(num(c,'x'),num(c,'y'),num(c,'width'),num(c,'height'),num(c,'rx'));if(c.tagName=='circle')p.arc(num(c,'cx'),num(c,'cy'),num(c,'r'),0,TAU);
   const s=getComputedStyle(c);if(s.fill!='none'){o.fillStyle=s.fill;o.fill(p)}if(s.stroke!='none'){o.strokeStyle=s.stroke;o.stroke(p)}}
  if(qr){x.save();x.beginPath();rr2(x,r.l,r.t,r.w,r.h,px(cs.borderTopLeftRadius));x.clip();x.imageSmoothingEnabled=false;x.drawImage(o.canvas,r.l,r.t,r.w,r.h)}x.restore()},
 font=(x,cs)=>{x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.letterSpacing=cs.letterSpacing=='normal'?'0px':cs.letterSpacing;x.textBaseline='alphabetic';x.textAlign='left'},
 say=(x,s,l,b,cs,sh)=>{for(const o of [...sh].reverse()){x.save();shade(x,{...o,x:o.x+2e3});x.fillStyle='#000';x.fillText(s,l-2e3,b);x.restore()}x.fillStyle=cs.color;x.fillText(s,l,b)},
 // every line of a text where the browser has put it
 words=(n,at)=>{const g=document.createRange(),t=n.data,L=[];for(const w of t.matchAll(/\S+/g)){g.setStart(n,w.index);g.setEnd(n,w.index+w[0].length);const r=at(g.getClientRects()[0]);if(!r)continue;const p=L.at(-1);if(p&&Math.abs(p.r.t-r.t)<3)p.s+=' '+w[0];else L.push({s:w[0],r})}return L},
 cased=(s,cs)=>cs.textTransform=='uppercase'?s.toUpperCase():s;
 MPIC.paint=()=>{MPIC.wait=0;if(m.hidden||!m.clientWidth)return;
  m.classList.remove('face');const M0=m.getBoundingClientRect(),ox=M0.left,oy=M0.top-m.scrollTop,at=r=>r&&r.width?{l:r.left-ox,t:r.top-oy,w:r.width,h:r.height}:null,
  c0=at(m.querySelector('.card').getBoundingClientRect()),x=box(MPIC.cv,[c0.l-28,c0.t-28,c0.w+56,c0.h+46]);
  const walk=e=>{const cs=getComputedStyle(e);if(cs.display=='none')return;const r=at(e.getBoundingClientRect());if(!r)return;if(e.tagName=='svg')return icon(x,e,r,cs);
   if(e.id=='ctl'||e.tagName=='BUTTON')key(x,e,r,cs);
   for(const n of e.childNodes)if(n.nodeType==1)walk(n);else if(n.nodeType==3&&e.closest('button')&&n.data.trim()){font(x,cs);const sh=shadows(cs.textShadow),up=x.measureText('H').fontBoundingBoxAscent;for(const w of words(n,at))say(x,cased(w.s,cs),w.r.l,w.r.t+up,cs,sh)}};
  walk(m.querySelector('.card'));
  // the title: where each letter rests, it is painted anew with every beat
  const old=letters.map(s=>s.style.transform);letters.forEach(s=>s.style.transform='');
  MPIC.L=[...letters.map((s,i)=>[s,s.firstChild,i]),[$('ep').querySelector('b'),null,-1],[$('ep').querySelector('small'),null,-1]].map(([s,,i])=>{const cs=getComputedStyle(s),w=s.firstChild&&words(s.firstChild,at)[0],b=at(s.getBoundingClientRect());if(!w)return null;font(x,cs);return{i,s:cased(w.s,cs),l:w.r.l,b:w.r.t+x.measureText('H').fontBoundingBoxAscent,cy:b.t+b.h/2,cs:{fontWeight:cs.fontWeight,fontSize:cs.fontSize,fontFamily:cs.fontFamily,letterSpacing:cs.letterSpacing,color:cs.color},sm:s.tagName=='SMALL'}}).filter(Boolean);
  letters.forEach((s,i)=>s.style.transform=old[i]);const h=at($('title').getBoundingClientRect()),e=at($('ep').getBoundingClientRect());y0=max(0,min(h.t,e.t)-20);MPIC.R=[0,y0,m.clientWidth,max(h.t+h.h,e.t+e.h)+14-y0];
  // the soft black behind the letters is the costly part and hardly moves: painted once
  const g=box(MPIC.G||=document.createElement('canvas'),MPIC.R);for(const o of MPIC.L){font(g,o.cs);g.save();shade(g,{x:2e3,y:0,b:o.sm?8:o.i<0?16:26,col:'#000'});g.fillStyle='#000';g.fillText(o.s,o.l-2e3,o.b);g.restore()}
  m.classList.add('face');mo.takeRecords();MPIC.title(2,0,[])};
 MPIC.title=(d,y,tf)=>{if(m.hidden||!MPIC.R)return;const x=box(MPIC.tt,MPIC.R),g=MPIC.G,R='#ff1238d9',B='#1a7dffd9',G2='#16ff6ba6';
  if(g)x.drawImage(g,...MPIC.R);for(const o of MPIC.L){const[dy,k]=tf[o.i]||[0,1];x.save();x.translate(0,o.cy+dy);x.scale(1,k);x.translate(0,-o.cy);font(x,o.cs);
   say(x,o.s,o.l,o.b,o.cs,o.sm?[{x:-1,y:0,b:0,col:R},{x:1,y:0,b:0,col:B}]:o.i<0?[{x:-d/2,y:y/2,b:0,col:R},{x:d/2,y:-y/2,b:0,col:B},{x:0,y:d*.4,b:0,col:G2}]:[{x:-d,y,b:0,col:R},{x:d,y:-y,b:0,col:B},{x:0,y:d*.8,b:0,col:G2}]);x.restore()}};
 const ask=()=>{if(!MPIC.wait)MPIC.wait=requestAnimationFrame(MPIC.paint)},mo=new MutationObserver(ask);
 mo.observe(m,{attributes:true,attributeFilter:['class','hidden']});mo.observe(m.querySelector('.card'),{subtree:true,childList:true,characterData:true,attributes:true});
 new ResizeObserver(ask).observe(m);addEventListener('resize',ask);document.fonts?.ready.then(ask);document.fonts?.addEventListener?.('loadingdone',ask);ask()}
