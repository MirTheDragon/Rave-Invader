/* ---------- THE LAST DROP ----------
   A mini boss: a killer comet. A cracked black rock with a furious molten face, a fire of all colours streaming off it, and a ring of rubble that jumps
   on the beat. It swings across the road on the beat, throws rubble, drags its tail over the road, and now and then comes down itself.
   The rock is baked once. aD: the direction from the middle, before the bumps, on which the shader draws the face. */
function buildComet(){const out=new THREE.Group(),g=new THREE.Group();out.add(g);
 const H=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},N3=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),f=mgS(x-i),q=mgS(y-j),r=mgS(z-k);let s=0;for(let a=0;a<8;a++)s+=H(i+(a&1),j+(a>>1&1),k+(a>>2))*(a&1?f:1-f)*(a&2?q:1-q)*(a&4?r:1-r);return s};
 const ico=new THREE.IcosahedronGeometry(1,34),P=ico.attributes.position,D=P.array.slice();
 for(let i=0;i<P.count;i++){const x=D[i*3],y=D[i*3+1],z=D[i*3+2],f=mgS((z-.1)/.4),s=x<0?-1:1,ax=abs(x);
  let r=1+.34*(N3(x*1.7+5,y*1.7,z*1.7)-.5)+.20*(N3(x*4+9,y*4,z*4)-.5)+.09*(N3(x*10,y*10+3,z*10)-.5);
  const ex=ax-.38,ey=y-.16-.42*ex,eye=Math.exp(-((ex/.24)**2+(ey/.16)**2)),brow=Math.exp(-(((ax-.34)/.30)**2+((y-.40-.46*(ax-.34))/.085)**2)),nose=Math.exp(-((x/.10)**2+((y-.02)/.16)**2)),mo=Math.exp(-((x/.46)**4+((y+.34+.10*ax)/.15)**2)),chin=Math.exp(-((x/.34)**2+((y+.66)/.14)**2)),chk=Math.exp(-(((ax-.60)/.14)**2+((y+.12)/.16)**2));
  r+=f*(-.20*eye+.26*brow+.05*nose-.17*mo+.16*chin+.10*chk);P.setXYZ(i,x*r,y*r,z*r)}
 ico.setAttribute('aD',new THREE.BufferAttribute(D,3));
 const U={...common(),uOp:{value:0},uMad:{value:0},uV:{value:new THREE.Vector2()},uK:{value:1}},NZ=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
 const rock=new THREE.Mesh(ico,mat({uniforms:U,vertexShader:`attribute vec3 aD;varying vec3 vP,vO,vD;uniform float uOp,uBeat;void main(){vO=position;vD=aD;vec3 p=position;float f=smoothstep(.0,.5,aD.z);p.y-=uOp*.24*smoothstep(-.30,-.44,aD.y)*f;p.z-=uOp*.10*smoothstep(-.30,-.6,aD.y)*f;p*=1.+.03*uBeat;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 vP,vO,vD;uniform float uOp,uMad;${GLSL_LIT}${NZ}void main(){${FACE}vec3 d=normalize(vD);float fr=smoothstep(.12,.4,d.z),ax=abs(d.x);
   float a=n3(d*3.1+2.),b=n3(d*7.3),cr=1.-abs(a*.65+b*.35-.5)*2.,ck=smoothstep(.955,.995,cr),ck2=smoothstep(.89,.99,cr)*smoothstep(.35,.60,n3(d*2.3+7.));
   vec3 c=rgbLit(n,v,uHue+.06,vec3(.052,.040,.055)*(.6+.9*b))*.42+vec3(1.,.42,.12)*pow(1.-max(dot(n,v),0.),2.)*.55;
   vec3 lava=mix(vec3(1.,.16,.02),vec3(1.,.78,.25),ck);c+=lava*ck2*(.35+1.0*uBeat+.6*uMad)*(1.-fr*.75);
   // the eyes: slanted, narrow, white hot, with a slit that looks at the ship
   vec2 e=vec2(ax-.36,d.y-.155);e=vec2(e.x*.92+e.y*.40,e.y*.92-e.x*.40);float el=length(e/vec2(.25,.125+.03*uMad)),lid=smoothstep(.02,-.01,e.y-.065);float eye=smoothstep(1.,.86,el)*lid*fr,rim=smoothstep(1.55,1.,el)*fr;
   c=mix(c,vec3(.02,.0,.01),rim*.8);vec3 ec=mix(vec3(1.,.20,.02),vec3(1.,.95,.55),smoothstep(1.,.1,el));ec=mix(ec,vec3(.05,0.,.02),smoothstep(.042,.028,abs(e.x+.02)*(1.+2.*abs(e.y)/.12))*step(el,.93));c=mix(c,ec*(1.15+.5*uBeat),eye);c+=vec3(1.,.25,.04)*smoothstep(2.6,1.,el)*(1.-eye)*fr*.45;
   // the mouth: a crooked grin full of broken rock, with the furnace behind it
   float my=d.y+.34+.10*ax-.05*sin(d.x*5.),mw=smoothstep(.66,.60,ax),op=.12+.12*uOp,mh=op*sqrt(max(0.,1.-pow(ax/.66,2.5)))+.012;
   float sw=abs(fract(d.x*5.+.25)-.5)*2.,sl=abs(fract(d.x*4.3+.6)-.5)*2.,up=mh-my,lo=my+mh;float in_=smoothstep(0.,.012,min(up,lo))*mw*fr,t1=step(up,(.03+.13*(1.-sw))*(1.-ax)),t2=step(lo,(.03+.11*(1.-sl))*(1.-ax));
   vec3 fu=mix(vec3(1.,.13,.02),vec3(1.,.86,.40),smoothstep(.55,0.,ax)*(.6+.4*n3(vec3(d.xy*9.,uT*2.))))*(1.1+.6*uBeat);vec3 th=vec3(.10,.075,.08)+vec3(1.,.4,.1)*.35*max(0.,.6-min(up,lo)*5.);c=mix(c,mix(fu,th,max(t1,t2)),in_);c+=vec3(1.,.3,.05)*smoothstep(.09,0.,max(-min(up,lo),0.))*(1.-in_)*mw*fr*.4;
   c+=uHurt*.5;gl_FragColor=vec4(c,1.);}`}));rock.frustumCulled=false;g.add(rock);
 // the fire: a sheet behind the rock. Flames stream away from where it is going, up and back, through all the colours
 const fire=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:U,vertexShader:`varying vec2 q;void main(){q=position.xy*4.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*4.6,-.35,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec2 uV;uniform float uK,uMad;${GLSL_LIT}${NZ}void main(){vec2 T=normalize(uV),N=vec2(-T.y,T.x);float r=length(q),s=dot(q,T),w=dot(q,N);float cone=.98+.10*max(s,0.),x=abs(w)/cone,al=clamp((s+.6)/5.0,0.,1.);
   float n=n3(vec3(w*2.2,s*1.1-uT*5.5,uT*.7)),m=n3(vec3(w*5.,s*2.4-uT*9.,uT*1.3+4.)),f=n*.62+m*.38;
   float tail=smoothstep(1.15,.25,x+al*1.05+(f-.5)*1.25)*smoothstep(-.7,.1,s)*step(0.,1.-al);float halo=smoothstep(1.55,1.0,r+(f-.5)*.55)*.9;float k=max(tail,halo);
   vec3 c=mix(vec3(1.,.86,.50),vec3(1.,.36,.06),smoothstep(.0,.25,al+.10*x));c=mix(c,warm(fract(al*1.15+f*.25-uT*.08)),smoothstep(.12,.42,al));c*=k*(.75+.55*f)*(1.+.45*uBeat+.3*uMad);c+=hue2(uHue+al*2.+w*.3)*pow(max(0.,1.-abs(fract(w*1.7+f)-.5)*5.),2.)*tail*.35;c*=uK;gl_FragColor=vec4(c,clamp(k*.72*uK,0.,1.));}`}));fire.frustumCulled=false;fire.renderOrder=-.4;g.add(fire);
 // the rubble
 const rb=new THREE.Mesh(instanced(new THREE.DodecahedronGeometry(1,0).toNonIndexed(),26,i=>[i/26*TAU+H(i,1,2)*.2,1.55+H(i,3,1)*.75,.05+.13*H(i,5,5)**2,H(i,7,3)],4),mat({uniforms:U,vertexShader:`attribute vec4 aI;varying vec3 vP;varying float vK;uniform float uT,uBeat,uK;void main(){float a=aI.x+uT*(.5+.5*aI.w),r=aI.y*(1.+.12*uBeat*step(.5,aI.w));vec3 p=position*aI.z*uK;float s=uT*(1.+3.*aI.w),c1=cos(s),s1=sin(s);p.xy=mat2(c1,-s1,s1,c1)*p.xy;p.yz=mat2(c1,s1,-s1,c1)*p.yz;p+=vec3(cos(a)*r,sin(a)*r*.38+cos(a)*r*.25,sin(a)*r*.8);vK=aI.w;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 vP;varying float vK;${GLSL_LIT}void main(){${FACE}vec3 c=rgbLit(n,v,uHue+vK,vec3(.07,.05,.06))+vec3(1.,.35,.08)*max(0.,-n.x*.4-n.y*.6)*.8;gl_FragColor=vec4(c,1.);}`}));rb.frustumCulled=false;g.add(rb);let lt=T,lu=0;
 return{obj:out,update(t,b,hue,hurt,B){B??={u:0,stage:1,dying:0,st:[]};const dt=clamp(T-lt,0,.1),dy=clamp(B.dying||0);lt=T;const v=dt?(B.u-lu)/dt:0;lu=B.u;U.uBeat.value=b;U.uHue.value=hue/360;U.uHurt.value=hurt*.6;U.uK.value=max(.001,1-dy);
  const op=B.st?.some(s=>s.p>.55&&s.p<2)?1:.15+.35*b;U.uOp.value=lerp(U.uOp.value,op,1-Math.exp(-dt*9));U.uMad.value=(B.stage||1)-1;const w=U.uV.value;w.x=lerp(w.x,-clamp(v*1.3,-1.6,1.6),1-Math.exp(-dt*5));w.y=1;
  g.scale.setScalar((B.stage>1?2.6:2.3)*max(.001,1-dy*dy)*(B.shift>0?1+.05*sin(B.shift*40):1));rock.rotation.set(.10+.08*sin(t*1.1),clamp(v*.18,-.4,.4)-(B.u||0)*.25,-clamp(v*.12,-.3,.3)+.05*sin(t*1.7)+dy*6)}}}
titan({mini:1,grow:0,type:'metronome',name:'The Last Drop',line:'The dinosaurs heard it coming too',wave:9,hw:.4,hp:.62,h:4.6,vz:.52,steady:0,stages:2,breed:1e9,build:buildComet,
 move:(B,ph)=>B.rush?B.rush.s.u:.8*sin(ph*PI/(B.stage>1?6:8)),armor:B=>B.rush?1.6:1,
 // when it comes down itself it hangs over the road for a moment, and that is the time to hit it
 step(B,dt){const s=B.st.find(s=>s.rush&&s.p>=0&&!s.dead);if(s)B.rush={s};else if(B.rush&&B.vz>.48)B.rush=null;let z=.52;if(B.rush){const q=B.rush.s;z=q.dead?.52:q.p<1?.52+.14*q.p:q.p<2?lerp(.66,.07,(q.p-1)**1.6):.11}B.vz=lerp(B.vz??.52,z,1-Math.exp(-dt*(s?16:1.5)))},
 atk:[{n:'RUBBLE',run(B,k){const n=3+Math.round(k*2)+(B.stage>1?1:0);for(let i=0;i<n;i++)strike(B,{u:i%2?MNaway():lane(),w:.12,delay:i*1.3,warn:2.9,fly:.7,hold:.3,hue:.03+.05*i,tall:1.4});return 5+n*1.3}},
  {n:'IMPACT',run(B,k){const u=clamp(lane(),-.8,.8);strike(B,{rush:1,kind:'none',u,w:.25,warn:3.2,fly:1,hold:1.1,hue:.05,onland:()=>{const[x,y]=arch(u,20*unit);fxRing(x,y,300*unit,24,.7,12);fxSparks(x,y,26,700*unit,30)}});if(B.stage>1)for(const s of MNs)strike(B,{u:clamp(u+s*.62,-.95,.95),w:.10,delay:3.6,warn:2.6,fly:.7,hold:.3,hue:.09});return B.stage>1?11:8.5}},
  {n:'BURNING TAIL',run(B,k){const d=flip();strike(B,{u:d*.95,u1:-d*.95,w:.13,warn:3.3,fly:.7,hold:3.2-k*.6,hue:.08,tall:1.1});if(B.stage>1)strike(B,{u:-d*.95,u1:d*.95,w:.13,delay:5,warn:3.3,fly:.7,hold:3-k*.6,hue:.85,tall:1.1});return B.stage>1?13:8}}]});
