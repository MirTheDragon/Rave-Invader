/* ---------- THE HOME WORLD: everything around the launch ----------
   The coast around the pad, the launch tower with its crane, the shipyard station the ship passes on its way out, and the defence platforms above the planet.
   launch.js moves them and films them. YD.seed gives the same world every time. */
const YD={},ydR=(()=>{let s=7;return(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*(s/2147483647)}})();
// a square lattice mast: legs, rings and crossed struts. x, z: where. w: half width. n floors of h
function ydMast(a,x,z,w,n,h,y0=0,t=.3){for(const i of[-w,w])for(const j of[-w,w])a(FL3.box,[x+i,y0+n*h/2,z+j],[0,0,0],[t,n*h,t],0);
 for(let k=0;k<=n;k++){const y=y0+k*h;for(const s of[-w,w]){a(FL3.box,[x,y,z+s],[0,0,0],[w*2,t*.7,t*.7],0);a(FL3.box,[x+s,y,z],[0,0,0],[t*.7,t*.7,w*2],0);if(k<n){const L=hypot(w*2,h),q=Math.atan2(h,w*2);for(const d of[1,-1]){if(d<0&&k%3)continue;a(FL3.box,[x,y+h/2,z+s],[0,0,q*d],[L,t*.42,t*.42],0);a(FL3.box,[x+s,y+h/2,z],[q*d,0,0],[t*.42,t*.42,L],0)}}}}}
// small machinery scattered over a cylinder's skin
function ydGreeb(a,r,y0,y1,n,s=1){for(let i=0;i<n;i++){const t=ydR()*TAU,y=ydR(y0,y1),k=ydR();a(FL3.box,[cos(t)*r,y,sin(t)*r],[0,-t,0],[ydR(.05,.16)*s,ydR(.2,1.1)*s,ydR(.12,.5)*s],k<.12?2:k<.5?1:k<.8?4:0)}}
const YDT={x:-10,w:2.5,h:4,n:8};
function ydTower(){return dyKit(a=>{const{x:X,w,h,n}=YDT,T=n*h;ydMast(a,X,0,w,n,h,0,.44);
 a(FL3.box,[X,T/2,0],[0,0,0],[1.9,T,1.9],1);for(const s of[-1,1])a(FL3.box,[X+s*1.0,T/2,1.0],[0,0,0],[.09,T,.09],2); // lift shaft with light rails
 for(let i=1;i<n;i++){const y=i*h;a(FL3.box,[X,y,0],[0,0,0],[w*2.1,.13,w*2.1],0);a(FL3.box,[X+w+.5,y,0],[0,0,0],[1.1,.15,w*2.3],0);a(FL3.box,[X+w+1,y+.55,0],[0,0,0],[.06,.06,w*2.3],4);
  for(let k=0;k<2;k++){const sd=ydR()<.5?-1:1,b=[ydR(.9,2.3),ydR(1,2.4),ydR(.9,2)];a(FL3.box,[X+ydR(-1.6,1),y+b[1]/2+.1,sd*(w+b[2]/2-.3)],[0,0,0],b,ydR()<.5?0:1)}}
 for(const[x,z,r]of[[X-w-.5,1.5,.24],[X-w-.5,.6,.16],[X-w-.5,-.5,.35]]){a(FL3.cyl,[x,T/2,z],[0,0,0],[r,T,r],4);for(let i=1;i<7;i++)a(FL3.cyl,[x,i*T/7,z],[0,0,0],[r*1.35,.28,r*1.35],1)}
 a(FL3.box,[X,T+.2,0],[0,0,0],[6.2,.4,6.2],0);a(FL3.cyl,[X,T+1.1,0],[0,0,0],[1.5,1.8,1.5],1); // the crane turns on this
 // a slim mast behind, joined to the tower, and three tall lightning masts around the pad
 ydMast(a,-2.5,-12,1.4,7,3.8,0,.30);for(const y of[13,24])a(FL3.box,[-6.2,y,-6.8],[0,.95,0],[10.5,.34,.9],0);
 for(const[x,z]of[[21,-19],[-27,-17],[-24,18]]){ydMast(a,x,z,.9,9,4,-4,.20);a(FL3.cyl,[x,37,z],[0,0,0],[.16,10,.16],0);a(FL3.oct,[x,42.4,z],[0,0,0],[.35,.7,.35],2)}
 // the pad: a raised concrete table with a flame trench
 a(new THREE.CylinderGeometry(1,1.45,1,8),[0,-2.8,0],[0,PI/8,0],[23,5.2,23],0);a(FL3.box,[0,-.1,0],[0,0,0],[6.2,.3,30],1);a(FL3.box,[0,.05,0],[0,0,0],[6.6,.35,6.6],4);
 for(const x of[-1,1])for(const z of[-1,1]){a(FL3.box,[x*2.9,.9,z*2.9],[z*.3,0,-x*.3],[.6,2.2,.6],0);a(FL3.box,[x*3.3,1.7,z*3.3],[0,PI/4,0],[.24,.24,.24],2)}
 for(let i=0;i<8;i++){const t=i/8*TAU+PI/8;for(const y of[.35,.95])a(FL3.box,[cos(t)*20.4,y,sin(t)*20.4],[0,-t,0],[.07,.07,15],1);for(let k=-3;k<=3;k++)a(FL3.box,[cos(t)*20.4-sin(t)*k*2.3,.4,sin(t)*20.4+cos(t)*k*2.3],[0,-t,0],[.08,1.1,.08],1)}})}
// The crane on top of the tower, turning about its own foot. It hangs over the rocket along +x until the countdown starts
function ydCrane(){return dyKit(a=>{a(FL3.box,[0,3,0],[0,0,0],[4.2,2.3,3],4);a(FL3.box,[1.6,3,1.55],[0,0,0],[1.4,1.1,.1],2);
 for(let i=0;i<9;i++){const x=2.8+i*1.7;for(const s of[-.6,.6]){a(FL3.box,[x,4.1,s],[0,0,0],[1.7,.2,.2],4);a(FL3.box,[x,5.4,s*.4],[0,0,0],[1.7,.17,.17],4);a(FL3.box,[x,4.75,s*.7],[0,0,i%2?.65:-.65],[2.1,.11,.11],4)}}
 a(FL3.box,[-4.3,4.4,0],[0,0,0],[5,.5,1.6],4);a(FL3.box,[-6.2,3.6,0],[0,0,0],[1.8,1.8,2],1);a(FL3.cyl,[10.2,1.9,0],[0,0,0],[.05,4.4,.05],1);a(FL3.box,[10.2,-.4,0],[0,0,0],[.9,.7,.9],1);a(FL3.box,[17.6,4.4,0],[0,0,0],[.35,.35,1.4],2)})}
// White buildings: the tall assembly hall, tanks, a water tower, and more launch pads with rockets down the beach
function ydSite(){return dyKit(a=>{const G0=-5,{box,cyl,sph}=FL3;
 {const x=-240,z=-34;a(box,[x,G0+34,z],[0,0,0],[62,68,70],0);a(box,[x+4,G0+24,z],[0,0,0],[70,48,54],0);for(const s of[-1,1]){a(box,[x+s*15,G0+30,z+35.2],[0,0,0],[13,56,.8],1);a(box,[x+31.3,G0+30,z+s*17],[0,0,0],[.8,56,13],1)}a(box,[x,G0+63,z+35.3],[0,0,0],[50,3,.8],2);a(box,[x+66,G0+7,z+16],[0,0,0],[54,14,26],0);a(box,[x+66,G0+8,z+29.2],[0,0,0],[48,4,.6],1)}
 for(let i=0;i<3;i++){const x=46+i*13,z=-28-i*5;a(sph,[x,G0+7,z],[0,0,0],[5.2,5.2,5.2],0);for(let k=0;k<5;k++){const t=k/5*TAU;a(cyl,[x+cos(t)*4,G0+3,z+sin(t)*4],[0,0,0],[.3,6,.3],1)}}
 {const x=-46,z=-34;a(cyl,[x,G0+11,z],[0,0,0],[1.1,22,1.1],0);a(sph,[x,G0+25,z],[0,0,0],[5.4,4.6,5.4],0);a(cyl,[x,G0+25,z],[0,0,0],[5.5,.6,5.5],2)}
 for(const[x,z,k]of[[-120,-88,1],[165,-96,1.1],[300,-104,1],[470,-112,1.2],[-420,-100,1.2],[680,-122,1.2]]){a(cyl,[x,G0+1.5,z],[0,0,0],[17*k,3,17*k],4);a(cyl,[x,G0+16*k,z],[0,0,0],[2*k,26*k,2*k],0);a(FL3.cone,[x,G0+32*k,z],[0,0,0],[2*k,6*k,2*k],1);for(const s of[-1,1])a(cyl,[x+s*3*k,G0+10*k,z],[0,0,0],[1*k,15*k,1*k],0);a(box,[x-9*k,G0+20*k,z],[0,0,0],[5*k,40*k,5*k],1);for(let i=0;i<4;i++)a(box,[x-5*k,G0+(9+i*7)*k,z],[0,0,0],[6*k,.9*k,1.4*k],4)}
 for(let i=0;i<16;i++){const t=i*2.4,r=75+i*13,x=cos(t)*r,z=Math.abs(sin(t))*r*.9+34;a(box,[x,G0+2,z],[0,ydR(0,3),0],[ydR(8,18),ydR(4,8),ydR(7,14)],i%4?0:4)}})}

/* The coast: flat green land with lagoons, a beach, surf, and the open sea out to the horizon. Bushes near the pad give it scale. */
function ydCoast(par,UU){const HZ='vec3(.70,.82,.91)',m=o=>mat({transparent:true,uniforms:UU,...o}),pl=new THREE.PlaneGeometry(8000,8000);pl.rotateX(-PI/2);
 const f=new THREE.Mesh(pl,m({depthWrite:false,vertexShader:`varying vec3 w,l;void main(){l=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec3 w,l;uniform float uCf,uT,uBeat,uTh,uS;uniform sampler2D uN;float sg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
 void main(){vec2 p=l.xz;float r=length(p),D=length(w-cameraPosition),a=texture2D(uN,p*.0011).g,b=texture2D(uN,p*.0062+.3).g,e=mix(.5,texture2D(uN,p*.041).g,smoothstep(700.,60.,D)),g=mix(.5,texture2D(uN,p*.31).g,smoothstep(110.,10.,D));
  float sh=p.y+128.+110.*(a-.5)+16.*(b-.5);// how far from the water line, sea below 0
  vec3 c=mix(vec3(.15,.23,.09),vec3(.36,.38,.19),smoothstep(.35,.65,b*.6+e*.4))*(.72+.56*e)*(.8+.4*g);
  c=mix(c,vec3(.12,.18,.08),smoothstep(.55,.62,e)*.6);
  float lg=smoothstep(.535,.555,texture2D(uN,p*.0021+.61).g+.10*(b-.5))*smoothstep(52.,75.,r)*smoothstep(8.,30.,sh);
  vec3 v=normalize(w-cameraPosition),wt=mix(vec3(.05,.24,.33),${HZ},.12+.70*pow(1.-abs(v.y),5.));c=mix(c,vec3(.62,.58,.42),smoothstep(0.,.5,lg)*.6);c=mix(c,wt*vec3(.95,1.05,1.),smoothstep(.45,.9,lg));
  // concrete round the pad, the wide gravel way to the assembly hall, and the road along the beach
  float cr=sg(p,vec2(-20.,6.),vec2(-205.,-8.)),rd=min(abs(p.y+62.-14.*sin(p.x*.006)),sg(p,vec2(8.,20.),vec2(60.,900.)));
  c=mix(c,vec3(.62,.60,.55)*(.85+.3*g),smoothstep(6.8,6.,cr)*(1.-.45*smoothstep(1.2,.6,cr)));c=mix(c,vec3(.36,.37,.38),smoothstep(2.4,1.8,rd));c=mix(c,vec3(.64,.63,.60)*(.82+.24*e+.12*g),smoothstep(39.,37.5,r+3.*(e-.5)));
  c=mix(c,vec3(.93,.86,.70)*(.88+.2*e),smoothstep(26.,12.,sh+10.*(e-.5)));
  if(sh<3.){float dp=clamp(-sh/420.,0.,1.),wv=texture2D(uN,p*.017+vec2(0.,uT*.010)).g-texture2D(uN,p*.023-vec2(uT*.008,0.)).g,su=.5+.5*sin(sh*.42+uT*1.1+6.*(b-.5)+4.*(e-.5));
   vec3 s=mix(vec3(.16,.62,.64),vec3(.025,.20,.42),pow(dp,.45));s=mix(s,${HZ},.62*pow(1.-abs(v.y),6.))+vec3(.9,.95,1.)*smoothstep(.10,.30,wv)*.28;s=mix(s,vec3(1.),smoothstep(.80,.96,su)*smoothstep(-46.,-6.,sh)*.8);c=mix(c,s,smoothstep(1.5,-1.5,sh));}
  c+=vec3(1.,.55,.2)*uTh*exp(-r*r*.0016)*.5;c=mix(c,${HZ},1.-exp(-D*D*5.5e-7));gl_FragColor=vec4(c,uCf);}`}));f.position.y=-5;f.frustumCulled=false;f.renderOrder=-5;par.add(f);
 const N=900,B=[];while(B.length<N){const r=40+230*ydR()**1.4,t=ydR()*TAU,x=cos(t)*r,z=sin(t)*r;if(z<-72||abs(z)<14&&x<0)continue;B.push([x,z,ydR(.7,2.4),ydR()])}
 const o=new THREE.Mesh(instanced(new THREE.IcosahedronGeometry(1,1),N,i=>B[i],4),m({transparent:false,vertexShader:`attribute vec4 aI;varying vec3 n,w;varying float k,h;void main(){vec3 s=aI.z*vec3(1.3,aI.w>.86?2.3:.85,1.2);n=normal;k=aI.w;h=position.y;vec3 p=position*(1.+.22*sin(position.x*7.+aI.x)*cos(position.z*6.+aI.y));w=(modelMatrix*vec4(vec3(aI.x,-5.+aI.z*.4,aI.y)+p*s,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec3 n,w;varying float k,h;void main(){vec3 c=mix(vec3(.13,.22,.08),vec3(.27,.33,.13),k)*(.55+.45*h+.75*max(dot(normalize(n),normalize(vec3(-.45,.8,.55))),0.));float D=length(w-cameraPosition);gl_FragColor=vec4(mix(c,${HZ},1.-exp(-D*D*5.5e-7)),1.);}`}));o.frustumCulled=false;o.renderOrder=-4;par.add(o)}

/* A warship in three states: k 0 bare ribs, 1 half plated, 2 finished. It lies along z, nose at -z, about 30 long. */
function ydHull(a,k,X,Y,Z,s=1){const n=19,W=t=>s*(t<.14?1.2+t*13:t<.72?3.0-(t-.14)*.4:2.8+(t-.72)*3.2)*.95,HT=t=>s*(t<.2?.7+t*6:1.9+.5*sin((t-.2)*4)),z=t=>Z+s*(t-.5)*30;
 for(let i=0;i<n;i++){const t=i/(n-1),w=W(t),h=HT(t);if(k<2&&(k<1||t<.55)){for(const e of[-1,1]){a(FL3.box,[X+e*w,Y,z(t)],[0,0,e*.18],[.20*s,h*1.7,.24*s],0);a(FL3.box,[X+e*w*.5,Y+h,z(t)],[0,0,-e*.22],[w*1.02,.18*s,.22*s],0);a(FL3.box,[X+e*w*.5,Y-h,z(t)],[0,0,e*.22],[w*1.02,.18*s,.22*s],0)}}
  if(i<n-1&&(k==2||k==1&&t>=.5)){const t2=t+.5/(n-1),w2=W(t2),h2=HT(t2),L=30*s/(n-1);a(FL3.box,[X,Y,z(t2)],[0,0,0],[w2*2,h2*1.1,L*1.02],i%4==1?1:0);a(FL3.box,[X,Y+h2*.72,z(t2)],[0,0,0],[w2*1.35,h2*.6,L*1.02],0);a(FL3.box,[X,Y-h2*.7,z(t2)],[0,0,0],[w2*1.2,h2*.55,L*1.02],1);if(i%3==0)for(const e of[-1,1])a(FL3.box,[X+e*w2,Y+.1,z(t2)],[0,0,0],[.12,.22*s,L*.8],2)}}
 a(FL3.box,[X,Y,Z],[0,0,0],[.5*s,.5*s,29*s],4);if(k){a(FL3.box,[X,Y+3.1*s,Z+7.5*s],[0,0,0],[1.7*s,2.4*s,3.4*s],0);a(FL3.box,[X,Y+3.9*s,Z+5.7*s],[0,0,0],[1.5*s,.3*s,.12],2);for(const e of[-1,0,1]){a(FL3.cyl,[X+e*2*s,Y,Z+15.6*s],[PI/2,0,0],[.95*s,1.8*s,.95*s],1);a(FL3.cyl,[X+e*2*s,Y,Z+16.5*s],[PI/2,0,0],[.7*s,.2,.7*s],3)}}
 if(k==2)for(const e of[-1,1]){a(FL3.box,[X+e*4.2*s,Y-.3*s,Z+8*s],[0,e*.5,0],[4.6*s,.3*s,3*s],0);a(FL3.cyl,[X+e*1.2*s,Y+2.3*s,Z-4*s],[PI/2,0,0],[.16*s,5*s,.16*s],4)}}
/* The shipyard: a spine 230 long, three turning wheels, four open docks on the side where the ship goes by. Origin at its middle. */
function ydStation(par,mats){const S=YD.s=new THREE.Group();par.add(S);const[m,m2]=mats,add=(g,mm,p=S)=>{const o=new THREE.Mesh(g,mm);o.frustumCulled=false;p.add(o);return o};
 add(dyKit(a=>{const hx=new THREE.CylinderGeometry(1,1,1,8);a(hx,[0,0,0],[PI/2,0,0],[5.2,230,5.2],0);for(let i=0;i<24;i++){const z=-112+i*9.7;a(hx,[0,0,z],[PI/2,.39,0],[6+ydR(0,1.4),ydR(1.4,4),6+ydR(0,1.4)],i%3?1:0);a(FL3.tor(6.6,.14,24),[0,0,z+4.6],[0,0,0],[1,1,1],i%2?2:4);for(let k=0;k<7;k++){const t=ydR()*TAU,r=5.6;a(FL3.box,[cos(t)*r,sin(t)*r,z+ydR(-4,4)],[0,0,t],[ydR(.8,3),ydR(.8,3),ydR(1.5,6)],ydR()<.55?0:1)}}
  for(const s of[-1,1]){a(FL3.box,[2,s*30,64],[0,0,0],[.6,46,26],4);a(FL3.box,[2,s*30,64],[0,0,0],[.9,46.6,.8],2);a(FL3.box,[2,s*30,-86],[0,0,0],[.6,46,20],4);a(FL3.cyl,[0,s*16,0],[0,0,0],[2,24,2],1);a(FL3.sph,[0,s*30,0],[0,0,0],[7,5,7],0);a(FL3.tor(7.2,.3,40),[0,s*30,0],[PI/2,0,0],[1,1,1],2)}
  for(const[z,r]of[[-118,9],[118,11]]){a(new THREE.CylinderGeometry(.45,1,1,24),[0,0,z],[z<0?-PI/2:PI/2,0,0],[r,9,r],1);a(FL3.tor(r*.96,.4,40),[0,0,z+(z<0?4.6:-4.6)],[0,0,0],[1,1,1],2)}
  for(let d=0;d<4;d++){const z=-81+d*50,x0=-9,x1=-26;a(FL3.box,[-7,0,z],[0,0,0],[8,3,9],1);for(let i=0;i<=6;i++){const zz=z-20+i*6.7;for(const y of[-8,8])a(FL3.box,[(x0+x1)/2,y,zz],[0,0,0],[x0-x1,.5,.5],0);a(FL3.box,[x0,0,zz],[0,0,0],[.5,16,.5],0);for(const y of[-8,8])a(FL3.box,[x1,y,zz],[0,0,0],[.9,.9,.9],i%2?2:1);if(i<6)for(const y of[-8,8]){a(FL3.box,[(x0+x1)/2,y,zz+3.35],[0,i%2?.37:-.37,0],[18,.22,.22],0);for(const x of[x0,x1])a(FL3.box,[x,y,zz+3.35],[0,0,0],[.6,.6,6.7],0)}}
   for(const y of[-8,8])a(FL3.box,[x1-.3,y+(y<0?.8:-.8),z],[0,0,0],[.2,.25,40],2);
   for(let i=0;i<4;i++){const zz=z-13+i*8.6,u=i%2?1:-1,y=u*7.6;a(FL3.box,[-17,y,zz],[0,0,0],[2.2,.9,1.4],1);a(FL3.box,[-17+u*1.1,y-u*1.6,zz],[0,0,u*.6],[.35,3.4,.35],4);a(FL3.box,[-17+u*1.4,y-u*3.7,zz],[0,0,-u*.5],[.28,2.4,.28],0)}}}),m);
 add(dyKit(a=>{[1,0,2,1].forEach((k,d)=>ydHull(a,k,-17.5,0,-81+d*50,1.12));ydHull(a,2,-44,26,-150,1.7);ydHull(a,2,-60,-22,60,1.5);ydHull(a,2,38,20,20,1.7)}),m2);
 YD.wh=[-48,8,96].map((z,i)=>{const g=new THREE.Group(),R=[24,29,22][i];g.position.set(0,0,z);S.add(g);add(dyKit(a=>{a(new THREE.TorusGeometry(R,2.0,8,72),[0,0,0]);a(FL3.tor(R+2.05,.22,72),[0,0,0],[0,0,0],[1,1,1],2);for(const s of[-1,1])a(FL3.tor(R-1.7,.3,72),[0,0,s*1.2],[0,0,0],[1,1,1],4);for(let k=0;k<6;k++){const t=k/6*TAU;a(FL3.box,[cos(t)*R/2,sin(t)*R/2,0],[0,0,t],[R,1.1,1.1],k%2?1:0)}for(let k=0;k<30;k++){const t=k/30*TAU;a(FL3.box,[cos(t)*(R+.2),sin(t)*(R+.2),0],[0,0,t],[4.6,2.2,ydR(2.5,5.6)],k%3?0:1)}}),m,g);return g});
 // welding light, and shuttles
 const w=[];for(let d=0;d<4;d++)for(let i=0;i<7;i++)w.push([-17.5+(ydR()<.5?-1:1)*ydR(1.5,4),ydR(-3,3.4),-81+d*50+ydR(-15,15),ydR()]);YD.w=w;
 const am={...MGglow,uniforms:common()};add(instanced(new THREE.PlaneGeometry(2,2),w.length,i=>w[i],4),mat({...am,vertexShader:`attribute vec4 aI;varying vec2 q;varying float k;uniform float uT,uBeat;void main(){q=position.xy;float s=fract(uT*(.5+aI.w)+aI.w*9.);k=step(s,.55)*(.4+.6*fract(sin(floor(uT*24.)*7.+aI.w*91.)*437.5))*(.5+uBeat);vec4 e=viewMatrix*modelMatrix*vec4(aI.xyz,1.);e.xy+=position.xy*(1.2+2.6*k);gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec2 q;varying float k;void main(){float r=length(q),x=exp(-abs(q.x)*22.)*exp(-abs(q.y)*3.)+exp(-abs(q.y)*22.)*exp(-abs(q.x)*3.);vec3 c=(vec3(.55,.8,1.)*(pow(max(0.,1.-r),3.)*.9+x*.6*max(0.,1.-r))+vec3(1.)*exp(-r*r*160.))*k;${MGout}}`}));
 add(instanced(new THREE.PlaneGeometry(1,1),46,i=>[ydR(-52,-24),ydR(-22,24),ydR(),ydR()<.5?-1:1],4),mat({...am,vertexShader:`attribute vec4 aI;varying vec2 q;varying float s;uniform float uT;void main(){q=position.xy;s=aI.w;float z=(fract(aI.z+aI.w*uT*.035)-.5)*260.;vec4 a=viewMatrix*modelMatrix*vec4(aI.xy,z+position.x*3.4,1.);a.y+=position.y*.42;gl_Position=projectionMatrix*a;}`,fragmentShader:`varying vec2 q;varying float s;void main(){float e=max(0.,1.-abs(q.y)*2.),t=q.x*s+.5;vec3 c=mix(vec3(1.,.35,.15),vec3(.8,.92,1.),smoothstep(.8,.95,t))*e*e*(t*t+.05)*1.1;${MGout}}`}))}
// a defence platform: an armoured disk with three long guns that keep watch
const ydGun=()=>dyKit(a=>{const hx=new THREE.CylinderGeometry(1,1.25,1,8);a(hx,[0,0,0],[0,0,0],[5,1.6,5],0);a(hx,[0,1.4,0],[0,.39,0],[3.4,1.6,3.4],1);a(hx,[0,-1.6,0],[PI,0,0],[3,2,3],1);a(FL3.cyl,[0,-5,0],[0,0,0],[.6,6,.6],4);a(FL3.tor(6.1,.16,40),[0,0,0],[PI/2,0,0],[1,1,1],2);
 for(let i=0;i<3;i++){const x=(i-1)*1.5;a(FL3.box,[x,2.5,1],[0,0,0],[1.1,1.3,3],0);a(FL3.cyl,[x,2.6,-5],[PI/2,0,0],[.26,10,.26],4);a(FL3.cyl,[x,2.6,-9.8],[PI/2,0,0],[.42,1.2,.42],1);a(FL3.box,[x,3.2,-1],[0,0,0],[.2,.1,2.6],2)}
 for(let i=0;i<8;i++){const t=i/8*TAU;a(FL3.box,[cos(t)*5.4,0,sin(t)*5.4],[0,-t,0],[1.8,1.1,1.5],i%2?0:1)}for(const s of[-1,1]){a(FL3.box,[s*11,-.2,0],[0,0,0],[9,.14,4.4],4);a(FL3.box,[s*11,-.1,0],[0,0,0],[9,.1,.2],2)}});
