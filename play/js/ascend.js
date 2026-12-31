/* ---------- SECOND FORMS ----------
   Three creatures and one ship don't stay dead: Gravemother, The Longwyrm, The Hollow God, and The Sum, whose cubes fly apart around a small, quick
   sphere (its body is in fleet.js). When the last bar is empty they stop, shake, burst, and stand up again as something worse, with one bar more on top. B.two: which form this is (1: the second). B.asc: the change, 0 to 1. */
const ASC={t:3.4,mesh:{},of:{
 widow1:{name:'The Winged Grave',line:'She was only the shell',hue:.62},
 wyrm:{name:'The Twin Wyrm',line:'One skin, two worms',hue:.45},
 god:{name:'The Black Sun',line:'It was never hollow',hue:.55},
 cube:{name:'The Remainder',line:'Something small was left over',hue:.40,own:1}}};
const ascOf=B=>B.def&&!B.def.mini&&!B.pack&&ASC.of[B.type];
function ascend(B){const A=ascOf(B);B.two=1;B.asc=0;B.hp=B.max=segSum(B);B.stage=B.stages=3;B.mad=true;B.shift=ASC.t;B.st=[];B.busy=6;B.beat=0;B.last=null;B.stun=0;B.lwC=null;G.stop=.14;G.shake=1;say(B.name+' is dead','Is it?');for(const e of G.ents)if(!isPick(e)&&!e.f?.hard){e.dead=1;const[x,y,q]=place(e.u,e.z);burst(x,y,q*.5,4,e.hue)}}
function ascStep(B,dt){if(!B.two||B.asc>=1)return;const w=B.asc,A=ascOf(B);B.asc=min(1,B.asc+dt/ASC.t);G.shake=max(G.shake,.2+.35*B.asc);
 if(floor(w*14)!=floor(B.asc*14)&&B.asc<.62){const[x,y]=place(clamp(B.u+rnd(-.5,.5),-1,1),min(.95,B.z),rnd(1,8));burst(x,y,.7,9,rnd(0,360));fxSparks(x,y,8,500*unit,rnd(0,360));flare(B.u,B.z,A.hue*360,5,.3)}
 if(w<.62&&B.asc>=.62){voidBurst(B,3);B.name=A.name+(B.wild?' Unchained':'');B.born=1;say(A.name,A.line);voidDrop(B,2);gapEdges(B)}}
// The body swells, tears at .62 and stands there bigger. It shivers all the while.
const ascScale=B=>{if(!B.two)return 1;const a=B.asc;return a<.62?1-.22*mgS(a/.62)+.03*sin(T*70)*a:lerp(.78,1.16,1-(1-(a-.62)/.38)**4)};
// Attacks of their own. The usual ones of the third stage stay.
const ASCATK={
 // The Remainder: it carries its blows down the road itself, one after the other, or splits the road by numbers
 cube:[{n:'CARRY THE ONE',run(B,k){const n=4+Math.round(k*2);let u=lane();for(let i=0;i<n;i++){strike(B,{u,w:.12,delay:i*1.15,warn:2.1,fly:.5,hold:.25,hue:.38,tall:1.2});u=clamp(u+(u>0?-1:1)*rnd(.28,.55),-.88,.88)}B.darts=n;return 4+n*1.15}},
  {n:'LONG DIVISION',run(B,k){let g=clamp(G.u,-.5,.5);for(let i=0;i<3;i++){strikeWall(B,g,.25,{kind:'wave',hue:.42,tall:1.8,delay:i*2.5,warn:2.3,fly:.8,hold:.25});g=clamp(g>0?g-rnd(.45,.8):g+rnd(.45,.8),-.72,.72)}return 11}},
  {n:'PRIME LANES',run(B,k){const d=flip();[-.8,-.45,.1,.62].forEach((u,i)=>strike(B,{u:d*u,w:.10,delay:i*.8,warn:2.2,fly:.5,hold:.3,hue:.33+.03*i}));strike(B,{u:-d*.95,u1:d*.2,w:.12,delay:4.6,warn:2.5,fly:.6,hold:1.8,hue:.46});return 10}}],
 widow1:[{n:'WINGBEAT',run(B,k){const d=G.u>0?1:-1;for(let i=0;i<2;i++){const s=i%2?-d:d;strike(B,{u:s*.95,u1:-s*.05,w:.17,kind:'wave',hue:.75,tall:2.4,delay:i*3.4,warn:2.8,hold:1.8})}return 9}},
  {n:'STORM OF LEGS',run(B,k){for(let i=0;i<4;i++)GM_leg(B,i%2?lead(.35):lane(),{delay:i*1.5});return 9.5}}],
 wyrm:[{n:'BOTH AT ONCE',run(B,k){const u=clamp(lane(),-.5,.5),s=u>0?-1:1;LWs(B,'sub',{u,w:.18,warn:2.5});LWs(B,'sub',{u:u+s*.5,w:.18,delay:1.2,warn:2.5});LWs(B,'sub',{u:u-s*.3,w:.18,delay:2.6,warn:2.5});LWs(B,'main',{u:clamp(u+s*.45,-.55,.55),w:.44,delay:4.4,warn:2.8,fly:1.2,hold:.5});return 9.5}}],
 god:[{n:'ECLIPSE',run(B,k){let g=clamp(G.u,-.6,.6);for(let i=0;i<3;i++){g=clamp(g+(g>0?-1:1)*rnd(.45,.7),-.7,.7);strikeWall(B,g,.24,{kind:'wave',hue:.6,tall:2.4,delay:i*2.7,warn:2.4,hold:.35})}return 12}},
  {n:'BLACK RAYS',run(B,k){const d=flip();for(let i=0;i<5;i++)strike(B,{u:d*(-.84+.42*i),w:.13,kind:'beam',hue:.58,delay:i*.95,warn:2.6,hold:.3});return 9.5}}]};
const atksOf=B=>B.two&&B.born?ASC.of[B.type].own?ASCATK[B.type]:[...B.def.atk,...ASCATK[B.type],...ASCATK[B.type]]:B.def.atk;

/* What grows out of them: wings, a second worm, a black sun. */
function ascMake(type){const G0={transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide};
 if(type=='wyrm'){const m=titanOf('wyrm').build();m.obj.scale.x=-1;return{obj:m.obj,par:0,up(B,k,b,h,hurt){m.obj.position.set(0,2.4-9*(1-k),-7);m.obj.scale.set(-.92*k,.92*k,.92*k);const F=Object.create(B);F.st=[];F.u=-B.u;m.update(T*1.07+3,b,h+150,hurt,F)}}}
 if(type=='god'){const u={...common(),uK:{value:0}},o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat({...G0,uniforms:u,vertexShader:`varying vec2 q;void main(){q=position.xy*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;uniform float uK;${GLSL_LIT}void main(){float r=length(q),a=atan(q.y,q.x),e=max(r-1.,0.);float n=.5+.25*sin(a*9.+uT*.7+sin(a*4.-uT)*2.)+.25*sin(a*23.-uT*1.3);
    float bl=pow(max(0.,cos(a*6.+uT*.25)),26.)*exp(-e*1.1)+pow(max(0.,cos(a*6.+.5236*3.-uT*.4)),60.)*exp(-e*1.7);float cor=exp(-e*(4.2-2.4*n))*(.75+.45*uBeat)+exp(-e*30.)*1.4;
    vec3 c=(mix(vec3(.55,.75,1.),hue2(uHue+a*.159+uT*.05),.35+.3*n)*cor+vec3(.85,.92,1.)*bl*(.7+.7*uBeat))*smoothstep(.985,1.01,r)*smoothstep(3.,2.1,r);float d=smoothstep(1.01,.985,r);c*=uK;gl_FragColor=vec4(c,max(d*uK,min(1.,max(c.r,max(c.g,c.b)))));}`}));
  o.frustumCulled=false;o.renderOrder=-.5;return{obj:o,par:1,up(B,k,b,h){o.position.set(0,21,-10);o.scale.setScalar(66*k*(1+.02*b));u.uK.value=min(1,k*1.4);u.uHue.value=h/360}}}
 // six wings, thin skin between long black bones, lit along the veins by the music
 const g=new THREE.PlaneGeometry(1,1,18,10);g.translate(.5,0,0);const u={...common(),uK:{value:0},uFl:{value:0}},I=instanced(g,6,i=>[i%2?1:-1,i>>1,i*.17,0],4),o=new THREE.Mesh(I,mat({...G0,uniforms:u,
  vertexShader:`attribute vec4 aI;uniform float uK,uFl,uT;varying vec2 q;varying vec3 vP;varying float vI;void main(){q=vec2(position.x,position.y*2.);vI=aI.y;float s=aI.x,x=position.x,L=(aI.y<.5?30.:aI.y<1.5?25.:15.)*uK,w=(aI.y<.5?8.5:7.)*uK,a=(aI.y<.5?.78:aI.y<1.5?.02:-.62)+uFl*(.42+.35*x)+.05*sin(uT*1.3+aI.y*2.);
   vec3 p=vec3(cos(a)*x*L-sin(a)*position.y*w,sin(a)*x*L+cos(a)*position.y*w,-3.-5.*x*x-uFl*4.*x-aI.y*.8);p.y+=-3.2*x*x*uK;p.x=s*(p.x+1.5);p.y+=5.-aI.y*1.2;vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec2 q;varying vec3 vP;varying float vI;uniform float uK;uniform float uBands[32];${GLSL_LIT}void main(){float x=q.x,y=q.y;
   float top=.95*pow(max(0.,sin(min(1.,x*1.06+.03)*3.1416*.5)),.45)*(1.-pow(x,7.)),sc=abs(fract(x*5.)-.5),bot=-top*(.35+.65*x)*(1.-.30*(1.-4.*sc*sc)*smoothstep(.1,.5,x));if(y>top||y<bot||x>.995)discard;
   float t=(y-bot)/(top-bot),f=x*5.,rib=smoothstep(.13,.02,abs(fract(f-.5+(1.-t)*.55*x)-.5)*1.)*(1.-t*.4),edge=smoothstep(.10,.0,1.-t)+smoothstep(.06,0.,t)*.7;float v=smoothstep(.16,.0,abs(sin(x*31.+sin(y*13.+x*7.)*2.2)*sin(y*17.+sin(x*21.)*1.7)));
   float hole=sin(x*17.+vI*3.)*sin(y*9.+x*5.);if(hole>.86&&x>.25)discard;float bd=uBands[int(clamp(x,0.,.96)*31.)];vec3 h=hue2(uHue+x*.45+t*.2+vI*.13-uT*.08);
   vec3 c=vec3(.015,.012,.022)+h*v*(.45+2.2*bd*bd+.7*uBeat)+h*edge*(1.1+1.2*uBeat)+mix(vec3(.25,.22,.3),h,.5)*rib*.8;c+=vec3(.6,.04,.16)*(1.-t)*.6*(.6+uBeat);float a=.80+.2*max(rib,edge);gl_FragColor=vec4(c*a,a)*min(1.,uK*1.5);}`}));
 o.frustumCulled=false;o.renderOrder=-.6;return{obj:o,par:0,up(B,k,b,h){u.uK.value=k;const f=G.ph/2;u.uFl.value=.55*sin(f*PI)+.35*b*(B.st.some(s=>s.kind=='wave'&&s.p>.5&&s.p<2)?1.6:1);u.uHue.value=h/360+T*.02}}}
function ascDraw(obj,B,b,hue,hurt){if(ASC.of[B.type].own)return;const M=ASC.mesh[B.type],on=B.two&&B.asc>=.62;if(!on){if(M)M.obj.visible=false;return}
 const m=M||(ASC.mesh[B.type]=ascMake(B.type)),p=m.par?obj.children[0]:obj;if(m.obj.parent!==p)p.add(m.obj);m.obj.visible=true;const q=(B.asc-.62)/.38,k=1-(1-q)**3;m.up(B,max(.01,k*(1-clamp((B.dying||0)*1.6))),b,hue,hurt)}
