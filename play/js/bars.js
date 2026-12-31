/* ---------- SPECTROGRAM and MUSIC BARS ----------
   The road is a real spectrogram, 40 Hz to 9 kHz in 128 steps, folded in the middle: low notes at both edges, high notes in the centre.
   The newest sound is at the ship and runs away from it, four seconds long. The landscape under the road reads the same picture. */
const HIST={w:128,n:256,rate:60,row:0,acc:0,data:new Uint8Array(128*256),line:new Float32Array(128),raw:new Float32Array(128),top:new Float32Array(128).fill(-70),low:new Float32Array(128).fill(-90),hi:-50,gm:new Float32Array(128).fill(1.6),tex:null,u:null};
const HGLSL=`uniform sampler2D uH;uniform float uHo;float spec(float d,float x){return texture2D(uH,vec2(clamp(x,.004,.996),fract(uHo-clamp(d,0.,125.)/128.))).r;}float fold(float a){return clamp(1.-abs(a)/${(1.3*WK).toFixed(4)},.03,.97);}float hist(float d,float b){return spec(d,(b+.5)/32.);}`;
function makeHist(){const t=HIST.tex=new THREE.DataTexture(HIST.data,HIST.w,HIST.n,THREE.RedFormat);t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;HIST.u={uH:{value:t},uHo:{value:0}}}
// One line of the picture, straight from the analyser and not smoothed. Every note finds its own loud and quiet level within seconds, so a whisper and a
// wall of speakers both fill the road. Highs are lifted 3 dB an octave, as music falls off that way.
function specLine(dt){const L=HIST.line,N=HIST.w;
 if((M.mic||TUNE.live())&&M.an&&M.fft&&!M.silent){const hz=M.ctx.sampleRate/M.an.fftSize,E=M.fft.length-2;let top=-120;
  for(let i=0;i<N;i++){const a=40*225**(i/N)/hz,b=40*225**((i+1)/N)/hz;let d=-120;if(b-a<1.5){const j=min(E,floor(a));d=lerp(max(-120,M.fft[j]),max(-120,M.fft[j+1]),a-j)}else for(let j=floor(a);j<b&&j<E;j++)d=max(d,M.fft[j]);
   d+=i/N*24.7;HIST.raw[i]=d;top=max(top,d)}
  HIST.hi=top>HIST.hi?lerp(HIST.hi,top,.3):max(-105,HIST.hi-dt*4);
  for(let i=0;i<N;i++){const d=HIST.raw[i];HIST.top[i]=d>HIST.top[i]?lerp(HIST.top[i],d,.35):HIST.top[i]-dt*5;HIST.low[i]=d<HIST.low[i]?lerp(HIST.low[i],d,.10):HIST.low[i]+dt*4;
   const hi=max(HIST.top[i]+1,HIST.hi-46),lo=max(min(HIST.low[i]+4,hi-9),hi-28),q=clamp((d-lo)/(hi-lo));
   // every note has its own curve too, so that each strip of the road is as busy as the next: high notes in the middle move as much as the bass at the edges
   L[i]=q**HIST.gm[i];HIST.gm[i]=clamp(HIST.gm[i]+(L[i]-.27)*dt*3,.45,3.2)}
  return}
 // Nothing to hear (no mic, or it is blocked): it draws a make-believe track that keeps the tapped beat and fills the whole range:
 // a falling kick, a bass line, chords that change every bar, a running arpeggio in three octaves, a lead, claps and hats.
 const ps=M.pos,p=((ps%1)+1)%1,k=max(M.bass,Math.exp(-p*5)),bar=floor(ps/4),root=[0,-3,-5,2][bar&3],st=floor(ps*4),sp=ps*4-st,env=Math.exp(-sp*2.2),up=.75+.25*sin(ps*PI/16);
 const g=(i,c,w,a)=>a*Math.exp(-(((i-c)/w)**2)),kc=5+16*Math.exp(-p*16),bs=19+root*.8+[0,0,5,3][st&3]*.8,oct=16.4;
 const ch=[0,3,7,10].map(n=>44+(root+n)*1.37),ar=52+(root+[0,7,12,3,10,7,15,12][st&7])*1.37,ld=70+(root+[12,10,7,15][floor(ps/2)&3])*1.37+sin(ps*9)*.6,clap=(floor(ps)&1)*Math.exp(-p*7),hat=Math.exp(-(((ps*2+.5)%1+1)%1)*4),sh=Math.exp(-sp*5);
 for(let i=0;i<N;i++){let x=g(i,kc,5,k)+g(i,bs,2.4,(1-.6*k)*(.2+.7*env))+g(i,bs+13,3,(1-.6*k)*(.12+.6*env));for(const c of ch)x+=g(i,c,1.7,(.12+.5*p)*up)+g(i,c+oct,1.7,.1+.3*p);
  for(let o=0;o<3;o++)x+=g(i,ar+o*oct,1.8,env*(.75-.14*o));x+=g(i,ld,2,.6)+g(i,ld+oct,2,.4)+g(i,84,13,clap*(.55+.35*random()))+g(i,118,11,hat*(.55+.4*random()))+g(i,104,8,sh*.45*random())+.05*random();
  L[i]=lerp(L[i],clamp(x),x>L[i]?.8:.35)}}
function runHist(dt){HIST.acc=min(HIST.acc+dt*HIST.rate,8);if(HIST.acc>=1)specLine(dt);
 while(HIST.acc>=1){HIST.acc--;HIST.row=(HIST.row+1)%HIST.n;for(let i=0;i<HIST.w;i++)HIST.data[HIST.row*HIST.w+i]=255*HIST.line[i];HIST.tex.needsUpdate=true}HIST.u.uHo.value=(HIST.row+HIST.acc-.5)/HIST.n}

/* The bars of the road: an equaliser you fly over. Row after row of blocks stands in the road, bass at both edges, high notes in the middle, and each
   one rises and falls with its own note. The newest sound is nearest, and runs away from the ship as a wave. They are lower near the ship.
   They only show the music, nothing collides with them. Drawn far to near and from the edges in, without depth, so that they never hide a monster. */
const CELL={L:2.8,N:30,C:12,W:.104*WK};let CELLS;
// Ship and monsters are drawn after them (inFront), so a bar never covers one.
const inFront=o=>(o.traverse(q=>{for(const m of[q.material].flat())if(m&&!m.transparent){m.transparent=true;m.needsUpdate=true}}),o);
function makeCells(){
 const box=new THREE.BoxGeometry(1,1,1);box.translate(0,.5,0);const {L,N,C,W}=CELL;
 CELLS=add3(instanced(box,N*C*2,i=>{const r=N-1-floor(i/(C*2)),k=i%(C*2),j=C-1-(k>>1);return[(k%2?1:-1)*(j+.5)*W,r,j/(C-1),0]},4),mat({transparent:true,depthWrite:false,uniforms:{...common(),...HIST.u,uRoad:U3.uRoad,uBp:U3.uBp,uClr:U3.uClr,uGap:GP.u.uGap},vertexShader:`#define WCELL ${W.toFixed(4)}
#define IWK ${(1/WK).toFixed(4)}
attribute vec4 aI;uniform vec4 uGap[4];uniform float uRoad,uBp,uBeat,uBass;varying vec3 vO,vP,vN2;varying float vV,vA,vY,vE,vF,vR,vZ;${BEND}${HGLSL}
 float now(float d,float x){return max(max(spec(d,x),spec(d+1.,x)*.94),max(spec(d+2.5,x)*.72,spec(d+5.,x)*.42));}
 float hit(float x){return exp(-3.2*fract(x));}
 // the pulse that runs over the bars on the beat, the same on both sides. It changes every eight beats.
 float wave(float r,float a){float k=mod(floor(uBp/8.),5.);
  if(k<.5)return hit(uBp*.5-r/14.);                              // rows, one after another into the distance
  if(k<1.5)return hit(uBp*.5-r/14.-a*.75);                       // arrow heads
  if(k<2.5)return hit(uBp*.5-(1.-a)*.9);                         // from the middle out to both edges
  if(k<3.5)return hit(uBp*.5-length(vec2(a*4.2,mod(r,9.)-4.5))/6.); // rings
  return hit(uBp)*step(.5,mod(floor(a*4.)+floor(r/3.)+floor(uBp),2.));}  // checkers
 void main(){float ex=max(0.,aI.z*11.-6.5),ax=aI.x+sign(aI.x)*ex*ex*.05*WCELL,rr=abs(aI.x)*IWK,rg=smoothstep(.72,1.12,rr);float d=(aI.y+1.-fract(uRoad/${L.toFixed(2)}))*${L.toFixed(2)}-5.,x=fold(aI.x),e=smoothstep(.25,1.05,abs(aI.x)*${(1/WK).toFixed(4)}),t=d*.34,v=max(now(t,x),now(t,x+.022)*.9);
  float g0=wave(max(0.,d)/3.6,min(1.,abs(aI.x)*${(1/WK).toFixed(4)}/1.2))*(.35+.65*uBass);v=clamp(v*(.80+.45*g0)+g0*.17,0.,1.);
  float up=.30+.70*smoothstep(0.,12.,d),ht=.05+pow(v,1.1)*mix(4.2,4.6,e)*up;ht=ht*(1.+.34*rg)+rg*(.10+.22*g0);ht*=mix(.24,1.,pow(clamp(abs(aI.x)*${(1/WK).toFixed(4)}/.92,0.,1.),1.6));vV=v;vE=e;vR=abs(aI.x)*${(1/WK).toFixed(4)};vZ=d;vF=mix(.45,1.,smoothstep(0.,14.,d))*mix(1.,.72,smoothstep(25.,60.,d));vA=smoothstep(-5.,-1.5,d)*smoothstep(${(L*N).toFixed(1)},${(L*N*.7).toFixed(1)},d);
  float a=ax+position.x*${(W*.70).toFixed(4)}*(1.+.11*ex),z=d+position.z*-1.0;vec3 B=bendF(z);float fall=0.;for(int i=0;i<4;i++){vec4 g=uGap[i];if(g.y>.01)fall=max(fall,smoothstep(1.06,.80,max(abs(aI.x-g.x)/g.y,abs(d+.5-g.z)/g.w)));}vA*=1.-fall;vec3 S=surf(a+B.z,position.y*ht-fall*4.);vec4 m=modelViewMatrix*vec4(roadP(S.xy,z),-z,1.);
  vO=position+vec3(.5,0.,.5);vY=position.y*ht;vN2=normal;vP=m.xyz;gl_Position=projectionMatrix*m;if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec3 vO,vP,vN2;varying float vV,vA,vY,vE,vF,vR,vZ;uniform float uClr;${GLSL_LIT}vec3 heat(float v){vec3 s=mix(vec3(.10,.07,.34),vec3(.42,.08,.52),smoothstep(.04,.3,v));s=mix(s,vec3(.96,.30,.20),smoothstep(.34,.62,v));s=mix(s,vec3(1.,.74,.26),smoothstep(.58,.82,v));return mix(s,vec3(1.,.97,.82),smoothstep(.82,1.,v));}
 void main(){float top=step(.5,vN2.y);vec2 q=top>.5?vO.xz:abs(vN2.z)>.5?vO.xy:vO.zy;vec2 w=fwidth(q),e=min(q,1.-q)/max(w,1e-4);float g=top>.5?1.-smoothstep(.8,2.2,min(e.x,e.y)):1.-smoothstep(.8,2.2,min(e.x,(1.-q.y)/max(w.y,1e-4)));
  // the side is lit in steps like a level meter, and hotter the higher it goes
  float seg=smoothstep(.10,.22,fract(vY*2.6)),fw=clamp(fwidth(vY)*2.6,0.,1.);vec3 k=heat(vV),kh=heat(min(vV,.18+vY*.27));{float r=smoothstep(.72,1.06,vR);float kk=abs(fract(vZ*.011-uT*.06+(1.2-vR)*.65+vY*.025)*2.-1.);kk=mix(kk*.95,.74+(kk-.5)*.52,smoothstep(.42,.58,kk));vec3 rb=warm(kk)*(.75+.45*uBeat);k=mix(k,rb,r);kh=mix(kh,rb,r);}vec3 c=vec3(.010,.012,.022)+k*(top*(.12+.55*vV)+g*(.10+.42*vV))+(1.-top)*kh*mix(seg,.8,fw)*(.05+.30*vV);${FACE}c+=shotL(vP,n)*.22;c*=vF;
  gl_FragColor=vec4(c,vA*mix(.22,mix(.70,.82,vE),smoothstep(.05,.4,vV))*(1.-uClr*.72*(1.-smoothstep(.72,.95,vR))));}`}));CELLS.renderOrder=-1.8}

/* The landscape: a field of blocks far below the road, never higher than its edge. */
let LAND;function makeTowers(){
 const box=new THREE.BoxGeometry(1,1,1);box.translate(0,-.5,0);const NX=16,NZ=20,uV={value:1};
 const g=instanced(box,NX*NZ,i=>{const k=i%NX,j=k>>1;return[(k%2?1:-1)*(8.5+j*5.6),floor(i/NX)/NZ,min(31,j*3+floor(random()*2)),random()]},4);
 LAND=add3(g,mat({uniforms:{...common(),...HIST.u,uRoad:U3.uRoad,uV},vertexShader:`attribute vec4 aI;uniform float uRoad,uV;varying vec2 vU;varying float vH,vT,vD;varying vec3 vP;${BEND}${HGLSL}
 void main(){float L=130.,z=mod(aI.y*L+uRoad,L)-L+10.,b=hist(-z+abs(aI.x)*.5,aI.z),s=smoothstep(-118.,-84.,z),out1=(abs(aI.x)-8.5)*.1;
  float top=-12.5-out1+b*(8.5+out1)-aI.w*1.5-(1.-uV)*40.;vec3 p=position*vec3(4.9*s,26.,5.6*s),w=vec3(aI.x+p.x,top+p.y,z+p.z);w.xy+=bendF(-z).xy;
  vec4 m=modelViewMatrix*vec4(w,1.);vP=m.xyz;vU=uv;vH=b;vT=normal.y;vD=-position.y*26.;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying vec2 vU;varying float vH,vT,vD;varying vec3 vP;${GLSL_LIT}void main(){vec2 e=min(vU,1.-vU);float w=fwidth(vU.x)*1.5,g=1.-smoothstep(.02,.02+w,vT>.5?min(e.x,e.y):e.x),top=step(.5,vT);
  vec3 k=mix(vec3(.30,.42,.75),hue2(uT*.02),.14);float seg=step(.25,fract(vD*.8))*exp(-vD*.42);
  vec3 c=k*(top*(.06+vH*vH*1.3)+g*(.34+vH*.6)*exp(-vD*.2)+(1.-top)*seg*(.04+vH*.5));${FACE}c+=shotL(vP,n)*.15;gl_FragColor=vec4(c*smoothstep(-122.,-80.,vP.z),1.);}`}));LAND.uV=uV}

/* Music bars: slabs lying flat in the road that rise and fall with the bassline. While one is up it stops shots and breaks whatever flies into
   it from behind, so monsters can hide behind it and so can the ship. Each sinks flat before it reaches the player. */
const NBAR=8,BARW=.17;let BARM;
function makeBars(){
 const box=new THREE.BoxGeometry(1,1,1,6,1,1);box.translate(0,.5,0);const uB={value:Array.from({length:NBAR},()=>new THREE.Vector4(0,999,0,0))};
 BARM=add3(instanced(box,NBAR,i=>[i],1),mat({transparent:true,uniforms:{...common(),uB},vertexShader:`attribute float aI;uniform vec4 uB[${NBAR}];varying vec3 vO,vP,vN2;varying float vU2,vY,vL,vS;${BEND}
 void main(){vec4 b=uB[int(aI+.5)];vU2=fract(b.w);vL=floor(b.w)/100.;vS=smoothstep(112.,70.,b.y);float ht=.12+b.z0*3.;vec3 B=bendF(b.y);vec3 S=surf(b.x+position.x*${(BARW*2*.86).toFixed(3)}+B.z,position.y*ht);
  vec4 m=modelViewMatrix*vec4(roadP(S.xy,b.y),-b.y+position.z*1.5,1.);vO=vec3(position.x+.5,position.y,position.z+.5);vY=position.y*ht;vN2=normal;vP=m.xyz;gl_Position=projectionMatrix*m;if(b.y>900.)gl_Position=vec4(2.,2.,2.,1.);}`.replace('b.z0','b.z'),
 fragmentShader:`varying vec3 vO,vP,vN2;varying float vU2,vY,vL,vS;${GLSL_LIT}void main(){vec2 q=abs(vN2.z)>.5?vO.xy:abs(vN2.y)>.5?vO.xz:vO.zy;vec2 e=min(q,1.-q)/fwidth(q);float g=1.-smoothstep(1.2,2.6,min(e.x,e.y));
  vec3 k=mix(vec3(.55,.72,1.),vec3(1.,.34,.2),vU2);float seg=step(.3,fract(vY*2.6))*step(vY,3.*vL+.15)*step(.08,abs(fract(q.x*3.)-.5)*1.+.0);
  vec3 c=vec3(.012,.016,.03)+k*(g*(.75+.3*uBeat)+seg*(.18+.4*vL)+step(.5,vN2.y)*(.12+vU2*.5));${FACE}c+=shotL(vP,n)*.4;gl_FragColor=vec4(c,(.72+.28*g)*vS);}`}));BARM.renderOrder=-1.5;BARM.uB=uB}
const BSETS=[[-.62],[.62],[0],[-.72,.72],[-.4,.4],[-.8,0],[0,.8],[-.55,0,.55]];
function sendBars(n){if(G.voy||G.bars.length>5)return;const ph=floor(random()*4);pick(BSETS).forEach((u,i)=>G.bars.push({u:clamp(u+rnd(-.06,.06),-.85,.85),z:1.05,up:0,on:false,ph:ph+i,b:pick([1,2,4,7,11]),cut:new Set()}))}
function crush(b,e){ // a bar has caught something
 if(e.dead||isPick(e)||e.hold||e.f?.hard||b.cut.has(e))return;b.cut.add(e);const[x,y,q]=place(e.u,e.z);
 if(e.f?.tough){e.hp-=4;e.flash=1;if(e.hp>0)return burst(x,y,q*.5,6,20)}
 e.hp=0;e.dead=1;G.score+=e.pts;burst(x,y,q,12,e.hue);if(e.kind=='rock')shatter(e);else bleed(e.u,e.z,24,1.1,1);if(q>.3)pop(x,y-20*unit,'CRUSHED',20,.8)}
// How loud the sound wave is at a place on the road: the bass there, or the notes of that lane.
const waveAt=(u,z)=>{const d=min(125,DEPTH*z),r=((HIST.row-Math.round(d*2))%HIST.n+HIST.n)%HIST.n*HIST.w,D=HIST.data,at=i=>D[r+i]/255,k=clamp(1-abs(u*SPAN)/(1.3*WK))*120|0;let b=0;for(let i=4;i<30;i+=4)b=max(b,at(i));return max(b,at(k))};
function stepBars(dt,sp){
  for(const b of G.bars){b.z-=dt*sp*.55;// each one is thrown up by the bass wave as it runs down the road beneath it, and sinks behind it
  const was=b.up,x=b.z>.19&&b.z<.97?clamp((waveAt(b.u,b.z)-.16)/.55):0;b.tell=0;b.up=x>b.up?min(x,b.up+dt*16):max(x,b.up-dt*5);
  if(was<.4&&b.up>=.4){b.cut.clear();flare(b.u,b.z,215,1.6,.2)}
  if(b.up>.4)for(const e of G.ents)if(abs(e.z-b.z)<.03&&abs(e.u-b.u)<BARW+e.r*.4)crush(b,e)}
 G.bars=G.bars.filter(b=>b.z>-.15)}
// The nearest raised bar that a shot at u meets between z0 and z1.
const barAt=(u,z0,z1)=>G.bars.find(b=>b.up>.4&&b.z>=z0-.005&&b.z<=z1&&abs(b.u-u)<BARW+.01);
function drawBars(){for(let i=0;i<NBAR;i++){const b=G.bars[i],v=BARM.uB.value[i];if(!b||G.mode=='menu'){v.y=999;continue}
 v.set(b.u*SPAN,DEPTH*b.z,b.up,floor(100*clamp(.25+M.bands[b.b]))+min(.95,b.up>.05?.2:(b.tell||0)*.9))}}
