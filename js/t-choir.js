/* ---------- TITAN: THE PALE CHOIR ----------
   Five death masks hang from cords in the dark, bone and black in turn. Each one sings its own band of the music and owns a part of the road.
   What they sing comes down the lanes. Behind every mask is a hood with a light deep inside, and that is what stays when the bone shatters.
   Five draw calls: bone (masks, thorns and the hollow behind them), cords, cloth, the lost voices that circle, and light.
   The masks are cut into real shards (every triangle is clipped to its cell), so the cracks, the gaps and the shattering are the same thing. */
const PCL=[-.8,-.4,0,.4,.8],PCH=[.0,.84,.55,.36,.64]; // the lane and the colour of each voice
// x, y, z, size, turn towards the middle
const PCP=[[-13.6,-1.9,4.5,2.95,.34],[-7.9,.5,2,3.5,.18],[0,1.5,0,4.7,0],[7.9,.7,2,3.5,-.18],[13.6,-1.7,4.5,3.05,-.34]];
/* The five faces. w: width, ch: chin, e: eye x, y, half width, half height, tilt, droop, m: mouth y, half width, curve (up is a grin), half height,
   br: brow, ck: hollow cheeks, no: nose (0 is a hole, like a skull), bk: black, o: how one eye differs from the other, th: thorns */
const PCF=[
 {w:.92,ch:.56,e:[.38,.16,.25,.15,-.42,-1.1],m:[-.62,.24,-.7,.05],br:.13,ck:.30,no:1,bk:0,o:1,th:5},
 {w:.98,ch:.50,e:[.42,.20,.27,.12,.34,1.9],m:[-.50,.56,.62,.045],br:.20,ck:.22,no:.8,bk:1,o:1,th:7},
 {w:.95,ch:.60,e:[.40,.17,.255,.185,.16,.9],m:[-.66,.36,-.30,.055],br:.20,ck:.36,no:0,bk:0,o:1,th:15},
 {w:.90,ch:.42,e:[.40,.18,.29,.10,.52,0],m:[-.60,.44,-.62,.045],br:.27,ck:.30,no:.9,bk:1,o:1,th:7},
 {w:.84,ch:.50,e:[.36,.22,.21,.21,-.2,-.4],m:[-.68,.27,.25,.05],br:.15,ck:.42,no:0,bk:0,o:.5,th:5}];
const PCdead=(i,st)=>st>=2&&i==1||st>=3&&(i==3||i==0);
const PCalive=B=>[0,1,2,3,4].filter(i=>!PCdead(i,B?.stage||1));
const PCnear=(B,u,not=[])=>{const L=PCalive(B),q=L.filter(i=>!not.includes(i));return(q.length?q:L).sort((a,b)=>abs(PCL[a]-u)-abs(PCL[b]-u))[0]};

/* ---------- geometry ---------- */
const PCgeo=(()=>{
const YT=1.36,ga=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2)-((y-cy)/ry)**2),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const seed=n=>{let s=n*9301+17;return()=>(s=(s*16807)%2147483647)/2147483647};
const wide=(f,y)=>{const q=y/YT,t=Math.sqrt(max(0,1-q*q));return f.w*(y>0?t**.8:lerp(t**.8,t**.62*lerp(1,f.ch,ss(-.05,-1.1,y)),ss(0,-.3,y)))};
const mouthY=(f,x)=>f.m[0]+f.m[2]*x*x;
// how far the point is outside the eyes, the nose and the mouth. Negative is a hole.
function hole(f,x,y){const[ex,ey,rx,ry,ti,dr]=f.e,k=x>0?f.o:1,ax=abs(x)-ex,ay=y-ey,C=cos(ti),S=sin(ti),qx=ax*C+ay*S,qy=-ax*S+ay*C-dr*(ax*ax-.02);
 let d=(hypot(qx/rx,qy/(ry*k))-1)*min(rx,ry*k);
 if(!f.no)d=min(d,(hypot((abs(x)-.062-.05*(-.16-y))/.062,(y+.16)/.15)-1)*.062);
 const[ym,mw,,mh]=f.m;return min(d,(hypot(x/mw,(y-mouthY(f,x))/mh)-1)*mh)}
function height(f,x,y){const ax=abs(x),w=wide(f,y)+1e-4,s=min(1,ax/w),[ex,ey,rx,ry,ti]=f.e;
 let z=.92*(1-s**2.3*.97)**.55*max(.05,1-(abs(y)/YT)**2.6*.9)**.5;
 const by=ey+ry+.10+(ax-ex)*sin(ti)*.8;
 z+=f.br*(ga(ax,y,ex*.9,by,.30,.085)-.55*ga(x,y,0,by-.02,.05,.10)); // brows, and the furrow between them
 z-=.34*ga(ax,y,ex,ey,rx*1.25,ry*1.25+.06);z-=.10*ga(ax,y,.74,.42,.13,.25);
 z+=.19*ga(ax,y,.60,-.10,.18,.10)-f.ck*ga(ax,y,.50,-.44,.17,.23);
 const ny=ss(.42,-.12,y)*ss(-.26,-.17,y);z+=f.no?f.no*(.10+.24*ny)*Math.exp(-((x/(.07+.05*ny))**2))*ss(.5,.3,y)*ss(-.27,-.17,y)+.07*ga(ax,y,.10,-.18,.05,.05):.13*Math.exp(-((x/.09)**2))*ss(.46,.2,y)*ss(-.10,.08,y);
 const my=mouthY(f,x),mw=f.m[1];z+=.10*ga(x,y,0,f.m[0],mw*1.1,.24);z+=.055*Math.exp(-(((abs(y-my)-f.m[3]-.045)/.035)**2))*ss(mw*1.2,mw*.7,ax); // lips
 z-=.10*Math.exp(-(((ax-.17-(-.12-y)*.55*(mw/.4))/.045)**2))*ss(-.08,-.2,y)*ss(-.85,-.5,y); // the fold beside the mouth
 z+=.15*ga(x,y,0,-1.12,.20,.11)-.05*ga(x,y,0,-.93,.18,.05);
 for(let i=0;i<3;i++)z-=.026*Math.exp(-(((y-.66-i*.13-.10*cos(x*4+i))/.022)**2))*ss(.62,.2,ax); // furrows
 return z+.018*sin(x*7.3+y*3.1)*sin(y*8.7-x*2.3)}
// how much a point follows the jaw: a tear between the lips, a slow stretch in the cheeks
function jaw(f,x,y){const[ym,mw,,mh]=f.m,q=Math.sqrt(max(0,1-(x/mw)**2)),my=mouthY(f,x),h=max(.004,mh*q);return lerp(ss(ym+.3,ym-.42,y),clamp((my+h-y)/(2*h)),q**.5)}
// cracks are not straight: the cells are cut in a space that is shaken a little
const warp=(x,y)=>[x+.045*sin(y*17+x*5)+.02*sin(y*41+x*13)+.05*sin(y*5.3+1),y+.045*sin(x*19-y*6)+.02*sin(x*37+y*17)+.05*sin(x*4.7+2)];
const bag=()=>({p:[],n:[],H:[],S:[],Q:[],i:[]});
/* one mask into the bag. id: which uniforms move it. Shards: Q = middle of the shard and a random number, S = distance to the crack, material, id, black */
function mask(k,f,id,nx,ny,cells,sd){const R=seed(sd),ys=[];for(let j=0;j<=ny;j++)ys.push(-cos(j/ny*PI)*YT*.998);
 const[ym,mw,mc,mh]=f.m;if(cells)for(const q of[-1.5,-1.02,-.6,0,.6,1.02,1.5])ys.push(ym+q*mh);ys.sort((a,b)=>a-b);
 const V=[],row=nx+1,Z=(x,y)=>height(f,x,y);
 for(const y0 of ys)for(let i=0;i<=nx;i++){const s=sin((i/nx-.5)*PI*.94)/sin(PI*.47),w=wide(f,y0),x=s*w,y=y0+mc*x*x*Math.exp(-(((y0-ym)/.22)**2)),e=.012,z=Z(x,y);
  const ax=abs(x),n=nrm3(Z(x-e,y)-Z(x+e,y),Z(x,y-e)-Z(x,y+e),2*e);if(abs(s)>.97){n[0]=lerp(n[0],Math.sign(s),.5)}
  let ao=0;for(let q=0;q<8;q++){const a=q*PI/4;for(const r of[.09,.2])ao+=Z(x+cos(a)*r,y+sin(a)*r)}ao=clamp(1-max(0,ao/16-z+.035)*6.5,.06,1);
  let st=0;const[ex,ey,rx,ry]=f.e;for(const q of[-.10,.02,.12]){const c=ex+q+.02*sin(y*9+q*30+x*2);st=max(st,Math.exp(-(((ax-c)/.022)**2))*ss(ey-ry*.5,ey-ry-.05,y)*ss(ey-1.2-q*2,ey-.45,y))} // black tears
  V.push([x,y,z,...n,hole(f,x,y),clamp((y-mouthY(f,x))/mh,-2,2),ao,jaw(f,x,y),st,...warp(x,y)])}
 function nrm3(a,b,c){const l=hypot(a,b,c);return[a/l,b/l,c/l]}
 const C=[],D=[];if(cells)for(let t=0;t<1500&&C.length<cells;t++){const y=lerp(-YT,YT,R()),x=(R()*2-1)*wide(f,y);if(C.every(c=>hypot(c[0]-x,c[1]-y)>.09+.34*R()*R()+.12*max(0,y))){C.push([x,y,height(f,x,y),R()]);D.push(warp(x,y))}}else C.push([0,0,.3,.5]);
 const memo=new Map(),put=(v,c,key,ed)=>{let q=key?memo.get(key):null;if(q!=null)return q;q=k.p.length/3;k.p.push(v[0],v[1],v[2]);k.n.push(v[3],v[4],v[5]);k.H.push(v[6],v[7],v[8],v[9]);k.S.push(ed,v[10],id,f.bk);k.Q.push(...C[c]);if(key)memo.set(key,q);return q};
 const side=(v,a,b)=>{const A=D[a],B=D[b],dx=B[0]-A[0],dy=B[1]-A[1],l=hypot(dx,dy);return((A[0]+B[0])/2-v[11])*dx/l+((A[1]+B[1])/2-v[12])*dy/l}; // over 0: on the side of a
 const edge=(v,c,L)=>{let m=9;for(const q of L)if(q!=c)m=min(m,side(v,c,q));return m};
 const cut=(P,a,b)=>{const O=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=side(p,a,b),e=side(q,a,b);if(d>=0)O.push(p);if(d*e<0){const t=d/(d-e);O.push(p.map((v,j)=>v+(q[j]-v)*t))}}return O};
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<nx;i++){const a=j*row+i,q=[[a,a+1,a+row+1],[a,a+row+1,a+row]];for(const T3 of q){const P=T3.map(i=>V[i]);
  if(P.every(v=>v[6]<-.03&&abs(v[7])>=2))continue;const cx=(P[0][11]+P[1][11]+P[2][11])/3,cy=(P[0][12]+P[1][12]+P[2][12])/3,L=(cells?D:C).map((c,i)=>[hypot(c[0]-cx,c[1]-cy),i]).sort((a,b)=>a[0]-b[0]).slice(0,9).map(v=>v[1]);
  if(!cells){k.i.push(...T3.map(i=>put(V[i],0,i+1+'',1)));continue}
  for(const c of L.slice(0,4)){let O=P;for(const b of L)if(b!=c&&O.length)O=cut(O,c,b);if(O.length<3)continue;const I=O.map(v=>{const n=T3.find(i=>V[i]===v);return put(v,c,n!=null?c+'_'+n:null,max(0,edge(v,c,L)))});
   const M0=O[0].map((_,j)=>O.reduce((s,v)=>s+v[j],0)/O.length),de=edge(M0,c,L); // a point in the middle where a corner would otherwise read as all crack
   if(de>.012&&de>1.6*O.reduce((s,v)=>s+max(0,edge(v,c,L)),0)/O.length){const m=put(M0,c,null,de);for(let t=0;t<I.length;t++)k.i.push(m,I[t],I[(t+1)%I.length])}else for(let t=1;t<I.length-1;t++)k.i.push(I[0],I[t],I[t+1])}}}
 // thorns: a nimbus of bone round the skull
 if(cells)for(let i=0;i<f.th*2;i++){const q=(i+.5)/(f.th*2),a=lerp(-.25,PI+.25,q)+(R()-.5)*.1,up=sin(a),y=clamp(up,-.4,1)*YT*.93,w=wide(f,y)*.93,x=cos(a)*w/max(.35,Math.sqrt(max(0,1-(y/YT)**2)))*Math.sqrt(max(.02,1-(y/YT)**2)),l=(f.th>9?.95:.50)*(.45+R()*.7)*(.55+.75*max(0,up))*(i%2?1:.55)*(f.bk&&abs(q-.5)>.17&&abs(q-.5)<.3?2.4:1),r=(f.th>9?.052:.040)+.03*R(),z=.08+R()*.2,cv=Math.sign(cos(a))*(f.bk?-.35:.22);
  tubeInto(k,t=>[x+cos(a)*l*t-cv*l*t*t*.7,y+(up*.8+.25)*l*t+.25*l*t*t,z-.25*l*t],t=>r*(1-t)**.8+.002,6,5,t=>[1,2.5,.35+.65*t,0],[3+t0(R),0,id,f.bk],[x,y,z,.2+.8*R()])}
 // the hollow behind the mask. S.x under 0 marks it.
 if(cells){const b=k.p.length/3,n=12,m=10;for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const y=-cos(j/n*PI)*YT*.94,s=i/m*2-1,x=s*wide(f,y)*.93;k.p.push(x,y,-.1-.75*Math.sqrt(max(0,1-s*s))*Math.sqrt(max(0,1-(y/YT)**2)));k.n.push(-s*.7,-y*.5,.6);k.H.push(1,0,1,ss(ym+.3,ym-.42,y));k.S.push(-1,0,id,f.bk);k.Q.push(0,0,0,1)}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=b+j*(m+1)+i;k.i.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}}}
const t0=R=>R()*.01;
function tubeInto(k,at,rad,n,s,H,S,Q){const b=k.p.length/3;for(let i=0;i<=n;i++){const t=i/n,p=at(t),q=at(t+.02),d=V3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),a=V3(0,0,1).cross(d).normalize(),c=d.clone().cross(a);for(let j=0;j<s;j++){const g=j/s*TAU,x=a.x*cos(g)+c.x*sin(g),y=a.y*cos(g)+c.y*sin(g),z=a.z*cos(g)+c.z*sin(g),r=rad(t);k.p.push(p[0]+x*r,p[1]+y*r,p[2]+z*r);k.n.push(x,y,z);k.H.push(...H(t));k.S.push(...S);k.Q.push(...Q)}}
 for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=b+i*s+j,c=b+i*s+(j+1)%s;k.i.push(a,c,a+s,c,c+s,a+s)}}
function done(k){for(let i=1;i<k.p.length;i+=3)if(k.p[i]>.42)k.p[i]=.42+(k.p[i]-.42)*.74;for(let i=1;i<k.Q.length;i+=4)if(k.Q[i]>.42)k.Q[i]=.42+(k.Q[i]-.42)*.74;const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',k.p,3],['normal',k.n,3],['aH',k.H,4],['aS',k.S,4],['aQ',k.Q,4]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(k.i);return g}
// Bone skin: a tile with the slopes of pits and scratches, fine cracks and stains.
function skin(){const N=256,h=new Float32Array(N*N),D=new Uint8Array(N*N*4),R=seed(5),G=[8,17].map(n=>({n,c:Array.from({length:n*n},()=>[R(),R(),R()])})),cr=new Float32Array(N*N);
 const wor=(g,x,y)=>{const X=floor(x*g.n),Y=floor(y*g.n);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=g.c[((Y+j+g.n)%g.n)*g.n+(X+i+g.n)%g.n],d=hypot((X+i+c[0])-x*g.n,(Y+j+c[1])-y*g.n);if(d<a){b=a;a=d;id=c[2]}else if(d<b)b=d}return[a,b-a,id]};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,wx=u+.018*sin(v*TAU*3)+.01*sin(v*TAU*7+u*TAU*2),wy=v+.018*sin(u*TAU*2+1)+.01*sin(u*TAU*9),a=wor(G[0],wx,wy),b=wor(G[1],wy,wx),i=y*N+x;
  const c=clamp(1-a[1]*9)*(a[2]>.35?1:.2),p=clamp(1-b[0]*3.2)*(b[2]>.6?1:0);cr[i]=clamp(c+.5*clamp(1-b[1]*7)*(b[2]>.7?1:0));h[i]=-c*.9-p*.8+.25*sin(u*TAU*5+sin(v*TAU*4)*2)*sin(v*TAU*6)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,X=y*N+(x+1)%N,Y=((y+1)%N)*N+x;D[i*4]=clamp(.5+(h[i]-h[X])*.8)*255;D[i*4+1]=clamp(.5+(h[i]-h[Y])*.8)*255;D[i*4+2]=cr[i]*255;D[i*4+3]=clamp(.6+h[i]*.45)*255}
 const t=new THREE.DataTexture(D,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
return()=>{const G={skin:skin(),head:[]},all=bag();PCF.forEach((f,i)=>{mask(all,f,i,30,38,44,11+i*7);const h=bag();mask(h,f,0,26,32,30,11+i*7);G.head.push(done(h))});G.bone=done(all);
 {const k=bag();mask(k,PCF[2],0,10,14,0,3);const g=done(k),n=30,a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=random();const q=new THREE.InstancedBufferGeometry();q.index=g.index;for(const s in g.attributes)q.setAttribute(s,g.attributes[s]);q.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));q.instanceCount=n;G.lost=q}
 // cords: between neighbours, and up into the dark. aA = along, round, from, to. aB = where they start and end on the two masks. aC = random
 {const p=[],A=[],B=[],C=[],I=[],cord=(a,b,s,e,th)=>{const o=p.length/3,n=13,m=4,r=[random(),random(),random(),th];for(let i=0;i<=n;i++)for(let j=0;j<m;j++){p.push(0,0,0);A.push(i/n,j/m,a,b);B.push(...s,...e);C.push(...r)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=o+i*m+j,y=o+i*m+(j+1)%m;I.push(x,y,x+m,y,y+m,x+m)}};
  for(let i=0;i<4;i++)for(let j=0;j<9;j++){const q=j/8*2-1;cord(i,i+1,[rnd(.62,.8),q*.95+rnd(-.1,.1)],[-rnd(.62,.8),clamp(q*.8+rnd(-.35,.35),-1,1)],rnd(.05,.17)*(j%4==0?1.7:1))}
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)cord(i,-1,[rnd(-.6,.6),rnd(.8,1.1)],[rnd(-3.5,3.5),rnd(13,20)],rnd(.05,.15));
  const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',p,3],['aA',A,4],['aB',B,4],['aC',C,4]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(I);G.cord=g}
 {const g=new THREE.PlaneGeometry(2,1,2,12);g.translate(0,.5,0);const per=34;G.cloth=instanced(g,5*per,i=>[floor(i/per),((i%per)+random())/per,random(),random()],4)}
 // light: aT = kind, mask, number. Kinds: 0 eye, 1 mouth, 2 ring of sound, 3 the scream on its way to the road, 4 the glow behind it all
 {const p=[],A=[],I=[],card=(t,m,n,rows=1)=>{const b=p.length/3;for(let j=0;j<=rows;j++)for(const x of[-1,1]){p.push(x,j/rows*2-1,0);A.push(t,m,n)}for(let j=0;j<rows;j++){const q=b+j*2;I.push(q,q+1,q+3,q,q+3,q+2)}};
  card(4,2,0);for(let i=0;i<5;i++){card(0,i,-1);card(0,i,1);card(1,i,0);for(let j=0;j<4;j++)card(2,i,j/4);card(3,i,0,12)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);G.light=g}
 return G}})();

/* ---------- shaders ---------- */
// uA: place and size of a mask, uB: its turn and how far the mouth is open, uC: shattered, damage, charge, band. uG, uR: the same for the hood, which stays behind.
const PCU=`uniform vec4 uA[5],uB[5],uC[5],uG[5],uE[5];uniform float uT,uBeat,uDie,uId;
vec3 pcR(vec3 p,vec3 r){float c=cos(r.z),s=sin(r.z);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);c=cos(r.x);s=sin(r.x);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);c=cos(r.y);s=sin(r.y);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);return p;}
vec3 pcK(vec3 p,vec3 k,float a){float c=cos(a);return p*c+cross(k,p)*sin(a)+k*dot(k,p)*(1.-c);}`;
const PCV=`attribute vec4 aH,aS,aQ;varying vec3 vP,vN,vO;varying vec4 vH,vS,vC,vE;`;
const PCBV=`${PCU}${PCV}uniform float uSplit;
void main(){int i=int(aS.z+.5);vec4 A=uA[i],B=uB[i],C=uC[i];bool in1=aS.x<-.5;vec3 p=position,n=normal;vO=p;float g=1.;
 if(in1){A=uG[i];p.y-=B.w*.68*aH.w;p.xy*=1.-.12*C.x;p*=1.-uDie*uDie;}
 else{float r=aQ.w,r2=fract(r*7.31),fl=clamp(C.x*1.7-r*.6,0.,1.);vec3 q=(p-aQ.xyz)*(1.-.10*C.y*C.y-.02*C.z),k=normalize(vec3(r2-.5,r-.5,.3)),o=normalize(vec3(aQ.xy,.5));
  float bit=step(r2,.32),a=(C.y*.16+C.z*.05*sin(uT*31.+r*40.))*(r2-.5)*2.; // some pieces stay, and drift round the hole
  a+=fl*(bit>.5?.9+.5*sin(uT*.5+r*30.):6.*(.4+r));q=pcK(q,k,a);n=pcK(n,k,a);
  p=aQ.xyz+q+o*(C.y*C.y*.05+C.z*uBeat*.015);p.y-=B.w*.68*aH.w;p.x+=sign(aQ.x)*uSplit*step(1.5,aS.z)*step(aS.z,2.5)*(.13+.12*(aQ.y*.5+.5)); // the great one splits down the middle
  if(bit>.5){float w=uT*(.12+.1*r)+r*20.;p+=fl*vec3(o.xy*(.28+.45*r)+vec2(cos(w),sin(w))*.09,.3*sin(w*1.7));}
  else{p+=fl*(o*(1.5+2.6*r)+vec3(0.,.8-3.8*fl*fl,1.6*r));g=1.-fl*fl*fl;p=mix(aQ.xyz+o*4.,p,1.);}
  if(r2>.955-.09*C.y*C.y*step(aS.x,2.)&&aS.x<2.)g*=1.-smoothstep(.3,.6,C.y); // pieces that have fallen out
  p=mix(p-q,p,g);}
 p=A.xyz+pcR(p*A.w,B.xyz);n=pcR(n,B.xyz);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;vH=aH;vS=aS;vS.z+=uId;vC=vec4(C.y,C.z,C.w,B.w);if(in1)vC.x=C.x;vE=uE[i];gl_Position=projectionMatrix*e;}`;
const PCLV=`${PCU}${PCV}attribute vec4 aI; // the lost voices: small masks on long slow rounds
void main(){float a=aI.x*6.2832+uT*(.10+.10*aI.y)*(aI.w>.5?1.:-1.),R=9.+13.*aI.z,s=(.26+.5*aI.y*aI.y)*(1.-uDie);vec3 r=vec3(.3*sin(uT*.7+aI.x*20.),.9*sin(a)+.3*sin(uT*.5+aI.z*9.),.5*sin(uT*.6+aI.w*20.));
 vec3 c=vec3(cos(a)*R,-.5+sin(a*2.+aI.w*6.)*3.+(aI.w-.5)*13.,sin(a)*7.+1.-uDie*3.);c.y+=uBeat*.15;vO=position;vec3 p=c+pcR(position*s-vec3(0.,aH.w*.4*s*(.5+.5*sin(uT*2.+aI.x*30.)),0.),r);vec4 e=modelViewMatrix*vec4(p,1.);
 vP=e.xyz;vN=normalMatrix*pcR(normal,r);vH=aH;vS=vec4(1.,aS.y,aI.x*5.,step(.6,aI.z));vC=vec4(0.,0.,.2,.5);vE=uE[2];gl_Position=projectionMatrix*e;}`;
const PCGLSL=`${GLSL_LIT}
vec3 pcHue(float i){float h=i<.5?${PCH[0].toFixed(2)}:i<1.5?${PCH[1]}:i<2.5?${PCH[2]}:i<3.5?${PCH[3]}:${PCH[4]};return mix(vec3(.45),hue2(h+uHue*.0),.9);}
vec3 lamp(vec3 C,vec3 L,vec3 N,vec3 V,float rim,float g){L=normalize(L);float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+V)),0.);s*=s;s*=s;s*=s;s*=s;return C*rim*(d*1.9+.04)+(C*.6+.2)*s*g;}
vec3 lamps(vec3 N,vec3 V,float p,float g){float r=pow(1.-max(dot(N,V),0.),p);return lamp(vec3(1.,.07,.12),vec3(-1.2,.15,-.1),N,V,r,g)+lamp(vec3(.10,.30,1.),vec3(1.2,.2,-.1),N,V,r,g)+lamp(vec3(.08,1.,.45),vec3(.1*sin(uT*.4),1.2,-.3),N,V,r,g*.7);}`;
const PCFS=`varying vec3 vP,vN,vO;varying vec4 vH,vS,vC,vE;uniform sampler2D uSk;uniform float uDie,uSplit;${PCGLSL}
void main(){vec3 V=normalize(-vP),N=normalize(vN),c;if(!gl_FrontFacing)N=-N;vec3 H=pcHue(vS.z);float dmg=vC.x,chg=vC.y,bnd=vC.z,op=vC.w;
 if(vS.x<-.5){ // the hollow: ribs of a throat, and light a long way in
  vec2 q=vec2(abs(vO.x)-vE.x,vO.y-vE.y),m=vec2(vO.x/(vE.w+.12),(vO.y-vE.z)/.42);float e=length(q),an=atan(m.y,m.x),r=length(m)+.07*sin(an*5.+vS.z*2.)+.04*sin(an*13.+uT*.6),live=1.-.55*dmg;
  float th=(1.-smoothstep(.3,1.25,r)),rib=.55+.45*sin(r*(15.+7.*r)-uT*5.);rib*=.6+.4*sin(an*23.+r*9.);
  c=vec3(.006,.005,.008)+H*.012*exp(-e*3.)+(H*exp(-e*e*160.)*.55+vec3(1.,.93,.85)*exp(-e*e*900.)*1.2)*live*(.6+.5*uBeat+chg*.6+uDie*5.);
  c+=th*(H*(.08+.5*op*(.35+bnd)+chg*.7)*(.12+.88*rib)*pow(max(0.,1.25-r),2.)+vec3(1.,.8,.7)*pow(max(0.,1.-r*1.5),3.)*(chg*.9+op*.15));
  if(vS.z>1.5&&vS.z<2.5){float w=.05+.03*sin(vO.y*9.+uT)+.02*sin(vO.y*23.);c+=uSplit*(H*exp(-pow(vO.x/w,2.)*.5)*.35+vec3(1.,.9,.8)*exp(-pow(vO.x/w,2.)*7.)*.6)*smoothstep(1.1,.2,abs(vO.y-.1))*(.5+.5*uBeat);}
  c+=H*.05*dmg*pow(abs(sin(vO.x*21.+sin(vO.y*7.)*2.)),6.)+lamps(N,V,3.,0.)*.02;c*=1.+2.*uDie*(1.-uDie);gl_FragColor=vec4(c,1.);return;}
 float d=vH.x,sk=0.;
 if(d<0.){if(abs(vH.y)>1.05)discard; // threads of skin across the open mouth
  float x=vO.x*17.+.35*sin(vO.x*50.),f=abs(fract(x)-.5),w=.05+.30*pow(abs(vH.y),2.5);w*=step(.42,fract(sin(floor(x)*17.3+vS.z)*437.5));if(f>w*(1.-op*.35))discard;sk=1.;d=.05;}
 vec4 t=texture2D(uSk,vO.xy*.55+vS.z*.37);float bk=vS.w,ao=vH.z;N=normalize(N+vec3((t.xy-.5)*1.1,0.));
 vec3 b=mix(vec3(.80,.74,.64),vec3(.055,.052,.066),bk)*(.45+.65*t.a);b=mix(b,vec3(.10,.045,.035),(1.-ao)*.75*(1.-bk)); // old dirt in the folds
 b*=1.-.85*vS.y*(1.-bk)-.55*t.b;b*=mix(.08,1.,smoothstep(0.,.13,d));if(sk>.5)b=vec3(.16,.03,.03);
 float key=max(dot(N,normalize(vec3(.25,.85,.32))),0.),under=max(dot(N,normalize(vec3(0.,-.75,.5))),0.)*smoothstep(1.3,-.9,vO.y);
 c=b*(key*key*.95+.05+.10*max(0.,N.z))*ao*ao;c+=(b*.8+.05)*H*under*(.10+.5*bnd*op+.75*chg)*mix(1.,ao,.6); // a cold light above, and their own song from below
 c+=lamps(N,V,2.4,mix(.05,.38,bk))*(.35+.65*ao)*.85;
 c+=H*smoothstep(.022,.0,abs(d-.008))*(.05+.15*bnd+chg*.28)*(1.-sk); // light on the edge of the holes
 if(vS.x<2.){float vr=smoothstep(-.5,.9,sin(vO.x*4.1+vS.z*2.)*sin(vO.y*3.3+vS.z*5.)+dmg*1.3+chg*.5),w=.001+.007*dmg,fw=fwidth(vS.x)+.002,cr=1.-smoothstep(w,w+fw*1.3,vS.x),big=1.-smoothstep(0.,.07,vS.x);
  c*=1.-.85*cr*vr;c+=mix(H,vec3(1.,.85,.7),.25)*vr*(cr*(.03+dmg*.45+chg*.32+uHurt*.3)+big*big*(dmg*.05+chg*.05+uHurt*.07))*(.7+.5*uBeat);}
 c+=shotL(vP,N)*(.12+.3*b);gl_FragColor=vec4(c,1.);}`;
const PCCV=`attribute vec4 aA,aB,aC;varying vec3 vP,vN;varying vec4 vK;${PCU}
vec3 en(float i,vec2 o){int k=int(i+.5);return uG[k].xyz+pcR(vec3(o,.05)*uG[k].w,uB[k].xyz);}
void main(){float t=aA.x,up=step(aA.w,-.5),k=uDie*.62;vec3 a=en(aA.z,aB.xy),b=up>.5?vec3(a.x*1.12+aB.z,aB.w,-3.+aC.x*4.):en(max(aA.w,0.),aB.zw);
 float tt=t<.5?t*(1.-k):1.-(1.-t)*(1.-k);vec3 d=b-a,p=mix(a,b,tt);float m=sin(3.1416*tt);
 p+=vec3(0.,-1.,.3)*m*(up>.5?0.:.5+1.6*aC.x)*(1.+.12*uBeat)+vec3(sin(tt*9.+aC.y*40.+uT*.7),cos(tt*7.+aC.x*40.+uT*.6),sin(tt*8.+aC.z*30.))*m*.28+vec3(0.,1.,0.)*sin(tt*26.-uT*18.)*uBeat*m*.07;p.y-=uDie*uDie*9.*m*(1.-up);
 vec3 T=normalize(d+vec3(.001)),X=normalize(cross(T,vec3(0.,0.,1.))),Y=cross(T,X);float g=aA.y*6.2832+tt*7.,e=abs(tt*2.-1.);vec3 n=X*cos(g)+Y*sin(g);
 float r=aC.w*(.5+(up>.5?(1.-t)*1.:e*e*e*2.6)+.28*sin(tt*40.+aC.y*20.))*(1.-smoothstep(.8,1.,uDie));if(uDie>0.)r*=smoothstep(0.,.12,abs(t-.5));
 vec4 q=modelViewMatrix*vec4(p+n*r,1.);vP=q.xyz;vN=normalMatrix*n;float lit=0.;vK=vec4(tt,aA.z,up,aC.z);gl_Position=projectionMatrix*q;}`;
const PCCF=`varying vec3 vP,vN;varying vec4 vK;${PCGLSL}void main(){vec3 V=normalize(-vP),N=normalize(vN);float s=.6+.4*sin(vK.x*150.+vK.w*30.),f=fract(vK.x*.5-uT*.35+vK.w),pu=pow(max(0.,1.-abs(f-.5)*7.),3.);
 vec3 c=vec3(.050,.010,.013)*s*(.4+max(0.,N.y))+lamps(N,V,1.7,.35)*.62*s+pcHue(vK.y)*pu*(.10+.4*uBeat)*(1.-vK.z*.6);c+=shotL(vP,N)*.12;gl_FragColor=vec4(c,1.-vK.z*smoothstep(.45,1.,vK.x));}`;
const PCTV=`attribute vec4 aI;varying vec3 vP;varying vec4 vK;varying vec2 vF;${PCU}
void main(){int i=int(aI.x+.5);vec4 A=uG[i];float t=position.y,a=aI.y*6.2832,s=aI.z,U=sin(a);vec2 o=vec2(cos(a),U);float L=(U<-.2?2.1+2.4*s:1.+1.5*s)*(1.+.12*uC[i].w+.5*uC[i].z*step(0.,U));
 vec3 p=vec3(o.x*.72,o.y*1.05,-.28-.3*aI.w);float w=(.10+.13*aI.w)*pow(1.-t,.55)*(1.+.8*t*step(U,-.2));
 p.xy+=o*L*t*mix(.62,.34,t);p.y-=(U<-.2?.75:-.10)*L*t*t*(.6+uDie*2.);p.z-=.25*t*L;
 float q=t*4.2-uT*(.8+.5*s)+aI.w*20.;p.x+=(sin(q)*.20+sin(q*2.3+1.)*.07)*t*L*.8;p.y+=cos(q*.8)*.10*t*L*step(-.2,U);p.z+=cos(q)*.16*t*L;p.xy+=o*uBeat*.05*sin(t*7.);
 vec2 sd=normalize(vec2(o.y+cos(q)*.4,-o.x+.2));p.xy+=sd*position.x*w;p.z+=abs(position.x)*w*.8;
 p=A.xyz+pcR(p*A.w,uB[i].xyz*.7);vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vK=vec4(position.x,t,aI.x+uId,s*13.+aI.w);vF=vec2(cos(q),uC[i].z);gl_Position=projectionMatrix*e;}`;
const PCTF=`varying vec3 vP;varying vec4 vK;varying vec2 vF;${PCGLSL}uniform float uDie;void main(){float x=vK.x,t=vK.y,n=sin(x*5.+vK.w*9.+t*6.)*sin(t*23.+vK.w*31.+x*3.);
 if(abs(x)>1.-.45*t*(.5+.5*n)-.12*n||n*t>.72-uDie*1.2)discard; // torn
 float f=sin(x*7.+vK.w*5.+t*3.);vec3 N=normalize(vec3(f*.8+x*.7,.25+.2*vF.x,.75)),V=normalize(-vP);
 vec3 c=vec3(.010,.009,.013)*(1.+f)+lamps(N,V,1.5,.10)*(.30+.25*(1.-t))+pcHue(vK.z)*smoothstep(.72,1.,abs(x))*.10*(1.-t)*(1.+vF.y*3.+uBeat);c*=1.-.6*t;c+=shotL(vP,N)*.06;gl_FragColor=vec4(c,1.);}`;
const PCGV=`attribute vec3 aT;varying vec2 vU;varying vec4 vK;varying float vZ;uniform vec4 uQ[5];${PCU}
void main(){int i=int(aT.y+.5);vec4 A=uA[i],B=uB[i],C=uC[i],E=uE[i];float ty=aT.x,k=0.,on=(1.-C.x)*(1.-uDie)*step(.01,A.w);vU=position.xy;vec4 e;vec3 mo=vec3(0.,E.z-.33*B.w,.65);
 if(ty<.5){k=on*(.05+.07*uBeat+.28*C.z);e=modelViewMatrix*vec4(A.xyz+pcR(vec3(aT.z*E.x,E.y,.45)*A.w,B.xyz),1.);e.xy+=position.xy*A.w*(.20+.22*C.z)*vec2(1.7,1.);}
 else if(ty<1.5){k=on*(C.z*.45+.08*B.w*C.w);e=modelViewMatrix*vec4(A.xyz+pcR(mo*A.w,B.xyz),1.);e.xy+=position.xy*A.w*(.35+.6*C.z*(1.+uBeat*.2));}
 else if(ty<2.5){float f=fract(aT.z+uT*.55);k=on*(1.-f)*smoothstep(0.,.15,f)*B.w*(.10+.35*C.w*C.w+.3*C.z);e=modelViewMatrix*vec4(A.xyz+pcR((mo+vec3(0.,-.5*f*f,f*2.4))*A.w,B.xyz)+vec3(position.xy*vec2(1.,.8)*A.w*(.15+1.05*f),0.),1.);}
 else if(ty<3.5){float t=vU.y*.5+.5;vec3 a=A.xyz+pcR(mo*A.w,B.xyz),b=uQ[i].xyz,p=mix(a,b,t);p.y+=sin(t*3.1416)*1.2;vec4 ea=modelViewMatrix*vec4(a,1.),eb=modelViewMatrix*vec4(b,1.);e=modelViewMatrix*vec4(p,1.);vec2 d=normalize(eb.xy-ea.xy+vec2(.001));k=uQ[i].w*step(.01,A.w);e.xy+=vec2(d.y,-d.x)*position.x*mix(A.w*.30,1.3,t)*(k>.5?1.:.35);}
 else{k=1.-uDie;e=modelViewMatrix*vec4(position.x*27.,position.y*17.+1.,-9.,1.);}
 vK=vec4(ty,aT.y,k,C.w);if(k<.004)e=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*e;}`;
const PCGF=`varying vec2 vU;varying vec4 vK;${PCGLSL}void main(){float r=length(vU),d=max(0.,1.-r),ty=vK.x;vec3 H=pcHue(vK.y),c;
 if(ty<1.5)c=H*d*d+vec3(1.,.95,.9)*pow(d,8.)*.6;
 else if(ty<2.5){float a=atan(vU.y,vU.x),w=r-.86+.05*sin(a*9.+uT*6.);c=H*(exp(-w*w*900.)+.25*exp(-pow(w+.12,2.)*400.));}
 else if(ty<3.5){float x=abs(vU.x),n=.5+.5*sin(vU.y*34.-uT*46.+sin(vU.x*5.)*2.);c=H*(1.-x)*(1.-x)*(.35+.65*n)+vec3(1.,.95,.9)*pow(max(0.,1.-x*1.6),4.)*.6;}
 else{float a=atan(vU.y+.1,vU.x),n=.5+.5*sin(a*17.+sin(a*7.+uT*.13)*2.+uT*.1);float m=max(0.,1.-r);vec3 L=mix(vec3(.75,.10,.20),vec3(.12,.25,.85),smoothstep(-.6,.6,vU.x));c=L*m*m*(.08+.07*n+.07*uBass)+vec3(.3,.4,.5)*pow(m,3.)*.10;c*=.8+.2*sin(r*40.-uT*3.);}
 c*=vK.z;gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;

/* ---------- the body ---------- */
let PCG=null;const PCE=()=>PCF.map(f=>new THREE.Vector4(f.e[0],f.e[1],f.m[0]-.12,f.m[1]));
const PCvec=()=>Array.from({length:5},()=>new THREE.Vector4());
function PCuni(){PCG??=PCgeo();return{...common(),uSk:{value:PCG.skin},uA:{value:PCvec()},uB:{value:PCvec()},uC:{value:PCvec()},uG:{value:PCvec()},uE:{value:PCE()},uQ:{value:PCvec()},uDie:{value:0},uSplit:{value:0},uId:{value:0}}}
function buildChoir(){
 const u=PCuni(),obj=new THREE.Group(),big=new THREE.Group(),mk=(g,v,f,o={})=>{const m=new THREE.Mesh(g,mat({uniforms:u,vertexShader:v,fragmentShader:f,side:THREE.DoubleSide,...o}));m.frustumCulled=false;big.add(m);return m};obj.add(big);big.scale.setScalar(1.1);
 mk(PCG.light,PCGV,PCGF,{transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending}).renderOrder=2;mk(PCG.bone,PCBV,PCFS);mk(PCG.lost,PCLV,PCFS);mk(PCG.cloth,PCTV,PCTF);mk(PCG.cord,PCCV,PCCF,{transparent:true});
 const S=PCP.map((_,i)=>({o:0,ch:0,sh:0,dm:0,go:0,lx:0,an:0,w:random()*9}));let last=-9,own=null;const v=V3(0,0,0);
 return{obj,update(t,beat,hue,hurt=0,B){
  const fresh=B&&B!==own||T-last>.5,dt=clamp(T-last,0,.05);own=B||own;last=T;const st=B?.stage||1,die=B?.dying||0,L=B?.st||[],e=(r)=>fresh?1:1-Math.exp(-dt*r);
  u.uHurt.value=hurt*.6;u.uDie.value=clamp((die-.25)/.7);u.uSplit.value=lerp(u.uSplit.value,st>2?1+.25*beat:0,e(3));
  for(let i=0;i<5;i++){const s=S[i],P=PCP[i],dead=PCdead(i,st);let ch=0,aim=0,off=0,ln=null;
   for(const q of L)if(q.m===i||q.all&&!dead){if(q.p==null||q.p<0)continue;const c=q.p<1?.12+.75*q.p*q.p:(q.k||0)<1?1:0;if(c>ch){ch=c;ln=q;aim=(q.x??q.u)}if(q.head&&q.p>=1&&(q.k||0)<1)off=1}
   const bnd=(M.bands[i*6]+M.bands[i*6+1]+M.bands[i*6+2]+M.bands[i*6+3])/4,sing=dead?.5:.10+.5*bnd*(.6+.4*sin(t*1.3+i*1.9));
   s.o=lerp(s.o,max(sing,ch*1.15),e(ch>s.o?14:7));s.ch=lerp(s.ch,ch,e(ch>s.ch?18:6));s.lx=lerp(s.lx,ch>.1?aim:0,e(5));
   const sh=die?clamp(die*2.6-[.3,.0,1.1,.15,.55][i],dead?.8:0,1):dead?1:0;s.sh=fresh?sh:s.sh<sh?min(sh,s.sh+dt*.75):sh;
   const hp=B?clamp(1-B.hp/(B.max||1)):0;s.dm=lerp(s.dm,dead?.55:clamp(((st-1)*.34+hp*.35)*(i==2?.65:1)+(B?.shift>0?.25:0)),e(3));
   s.go=off?1:max(0,fresh?0:s.go-dt*.8);const w=t*.55+s.w,a=st-1,tr=(s.ch*.05+(B?.shift>0?.09:0)+a*.006)*(off?0:1);
   const far=s.ch,x=P[0]*(1-.04*a)+sin(w*.7)*.25+rnd(-tr,tr)*2,y=P[1]+sin(w)*.4+beat*.12-far*.5+rnd(-tr,tr)*2-(dead?1.1:0)-(i==2?a*.8:0)-u.uDie.value**2*7,z=P[2]+far*2.6+(i==2?a*1.1:0),sz=P[3]*(1+.012*beat+(i==2?.05*a:0));
   const rx=.10+.05*sin(w*1.3)+far*.16-s.o*.10+(dead?.22:0),ry=P[4]+.10*sin(w*.6)+(ln?clamp((s.lx*8-P[0])*.02,-.4,.4)*s.ch:0),rz=.05*sin(w*.8+i)+(i-2)*-.035+(dead?(i%2?.16:-.2):0)+(floor(M.pos/2)%2?1:-1)*beat*.012;
   // a mask that has torn itself off falls to the road and comes back out of the dark
   const g=s.go,back=off?0:1-g;u.uA.value[i].set(x,y-(off?0:g*2),z-(off?0:g*5),off?0:sz*(g>0?back*back*(3-2*back):1));u.uB.value[i].set(rx,ry,rz,s.o);u.uC.value[i].set(s.sh,s.dm,s.ch,bnd);u.uG.value[i].set(x,y,z,P[3]*(i==2?1+.05*a:1));
   let k=0;if(ln&&!ln.head){k=ln.p>=1&&(ln.k||0)<1?.9:ln.p>.5&&ln.p<1?.13*(floor(ln.p*18)%2):0;const q=road((ln.x??ln.u)*SPAN,.7,46);v.set(q[0]-obj.position.x,q[1]-obj.position.y,-46-obj.position.z).applyAxisAngle(V3(0,0,1),-obj.rotation.z).divideScalar(1.1*obj.scale.x)}
   u.uQ.value[i].set(v.x,v.y,v.z,k)}
  if(B?.def)B.pc=S}}}
// A mask on its way down a lane.
const PCheads=PCF.map((_,i)=>()=>{const u=PCuni(),m=new THREE.Mesh(PCG.head[i],mat({uniforms:u,vertexShader:PCBV,fragmentShader:PCFS,side:THREE.DoubleSide})),obj=new THREE.Group(),
  c=new THREE.Mesh(PCG.cloth,mat({uniforms:u,vertexShader:PCTV,fragmentShader:PCTF,side:THREE.DoubleSide}));m.frustumCulled=c.frustumCulled=false;obj.add(m,c);u.uE.value[0].copy(u.uE.value[i]);u.uId.value=i;
 return{obj,update(k,s,beat){const hit=clamp(k-1),q=1-clamp(k),g=1+q*q*2.6,y=1.6+q**1.6*11; // it swoops down from its place in the choir, still huge
  u.uSplit.value=0;for(let j=0;j<5;j++)u.uG.value[j].set(0,y,-.5,j?0:.95*g);
  u.uA.value[0].set(rnd(-.03,.03),y+.12*sin(T*9),0,g);u.uB.value[0].set(.12-.3*sin(clamp(k)*PI),.12*sin(T*7),.16*sin(T*5+s.u*9),.5+.9*clamp(k*1.3));u.uC.value[0].set(clamp((hit-.35)*1.5),.45,.4+.3*beat,.6)}}});

/* ---------- the songs ---------- */
// One note: it reaches the ship exactly on beat o.at, counted from now, or as soon as the marking allows.
function PCnote(B,o){const K=bossK(B),fly=o.fly||1,warn=max((o.warn||3)*(1-.12*min(1,K)),1.05*M.bpm/60),at=max(o.at||0,Math.ceil(warn+fly-.05));const m=o.m??PCnear(B,o.u);return strike(B,{hue:PCH[m],...o,m,delay:max(0,at-warn-fly)})}
const PCclaw=(B,u,at,not)=>{const m=PCnear(B,u,not);PCnote(B,{u,at,m,kind:'claw',w:.17,head:PCheads[m],fly:1.35,hold:.4});return m};
titan({type:'choir',name:'The Pale Choir',line:'Five voices. Every mouth is a lane',build:buildChoir,h:9.3,vz:1.3,steady:.7,hw:.95,stages:3,breed:12,move:(B,ph)=>sin(ph*PI/24)*.10,
 brood:B=>{const L=PCalive(B);brood(B,1+B.stage,{u:L.map(i=>PCL[i])})},
 atk:[
 {n:'SOLO',run(B,k){const n=k>.9?4:k>.35?3:2;for(let i=0;i<n;i++)PCnote(B,{u:i%2?clamp(lead(.4)+(random()<.5?-.4:.4),-.9,.9):lane(),at:4+i*2,w:.19,tall:2,warn:3});return 5+n*2}},
 // one after another on the beat, like a melody that has to be danced
 {n:'CHORUS',run(B,k){const O=pick([[0,1,2,3,4],[4,3,2,1,0],[2,1,3,0,4],[0,4,1,3,2],[0,2,1,3,4]]),up=random()<.5?1:4;O.forEach((i,j)=>PCnote(B,{u:PCL[i],at:4+j,w:.185,tall:1.7,hold:.3}));
   if(k>.4)O.slice(0,k>.9?5:3).forEach((i,j)=>PCnote(B,{u:PCL[4-i],at:10+j,w:.185,tall:1.7,hold:.3}));return k>.4?14:9}},
 {n:'IT TEARS LOOSE',run(B,k){const u=lane(),a=PCclaw(B,u,4,[]);if(k>.3)PCclaw(B,clamp(-u+rnd(-.2,.2),-.85,.85),6,[a]);if(k>.8)PCnote(B,{u:lead(.4),at:8,w:.2});return k>.8?10:8}},
 // one long note that wanders. The far side stays free.
 {n:'THE LONG NOTE',run(B,k){const s=G.u>0?1:-1;PCnote(B,{u:s,u1:-s*.42,at:4,m:PCnear(B,0),w:.15,hold:2.4-.4*min(1,k),tall:2.4});if(k>.55)PCnote(B,{u:-s,u1:s*.42,at:9,m:PCnear(B,0),w:.15,hold:2.2,tall:2.4});return k>.55?13:8}},
 {n:'ALL VOICES',from:2,run(B,k){let g=clamp(G.u+rnd(-.55,.55),-.7,.7);const n=k>.7?3:2;for(let i=0;i<n;i++){const c=B.st?.length||0;strikeWall(B,g,.24,{kind:'wave',tall:2,hue:[.0,.84,.55][i],warn:3,delay:i*3,hold:.35});for(const s of B.st.slice(c))s.all=1;g=clamp(g+(g>0?-1:1)*rnd(.4,.7),-.7,.7)}return 5+n*3}},
 // two halves of the choir answer each other: 1, 3 and 5, then 2 and 4
 {n:'FUGUE',from:2,run(B,k){const n=k>.8?4:3,o=random()<.5?0:1;for(let j=0;j<n;j++)for(let i=0;i<5;i++)if(i%2==(j+o)%2)PCnote(B,{u:PCL[i],at:4+j*2,w:.15,tall:1.5,hold:.3,kind:j%2?'wave':'beam'});return 5+n*2}},
 // the sides close in, then the middle is taken as well
 {n:'REQUIEM',from:3,run(B,k){const a=PCalive(B);for(const s of[-1,1])PCnote(B,{u:s,u1:s*.42,at:4,m:PCnear(B,s),w:.15,hold:2,tall:2.4});const m=PCclaw(B,0,8,[]);PCclaw(B,random()<.5?-.7:.7,10,[m]);return 12}}]});

// Cutting the bone takes half a second, so it is done while the menu is up.
(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>{PCG??=PCgeo()},{timeout:4000});
