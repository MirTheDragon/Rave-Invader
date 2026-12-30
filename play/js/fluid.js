/* ---------- FLUID: the blood on the road is a small live simulation ----------
   A 192 x 512 sheet laid along the road. Each cell holds thickness (r) and velocity (g sideways, b ahead).
   Thickness pushes outwards, velocity carries it, the road drags it past, and the beat stirs it. */
const FL={on:false,a:null,b:null,q:[],w:16.8,l:90,near:9,tex:{value:null}};
const GOO=`vec3 goo(float t){t=clamp(t,0.,1.);return mix(mix(vec3(.08,.38,1.),vec3(.08,1.,.5),smoothstep(0.,.48,t)),vec3(1.,.95,.22),smoothstep(.45,.95,t));}`;
const gooHue=()=>rnd(56,212); // the same yellow to green to blue, for drops and the lens
function makeFluid(){
 const x=R3.extensions;if(!(x.has('EXT_color_buffer_float')||x.has('EXT_color_buffer_half_float')))return;
 const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false};
 FL.a=new THREE.WebGLRenderTarget(192,512,o);FL.b=new THREE.WebGLRenderTarget(192,512,o);
 FL.m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uS:{value:null},uDt:{value:0},uScr:{value:0},uT:{value:0},uB:{value:0},uI:{value:Array.from({length:8},()=>new THREE.Vector4())},uP:{value:new Float32Array(8)}},
 vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D uS;uniform float uDt,uScr,uT,uB;uniform vec4 uI[8];uniform float uP[8];
 const vec2 Z=vec2(16.8,90.),X=vec2(1./192.,1./512.);
 vec4 s(vec2 p){vec2 k=step(vec2(0.),p)*step(p,vec2(1.));return texture2D(uS,p)*k.x*k.y;}
 void main(){vec2 p=u+vec2(0.,uScr/Z.y);vec4 c=s(p);p-=c.gb*uDt/Z;c=s(p);
  vec4 l=s(p-vec2(X.x,0.)),r=s(p+vec2(X.x,0.)),d=s(p-vec2(0.,X.y)),t=s(p+vec2(0.,X.y)),av=(l+r+d+t)*.25;vec2 h=X*Z*2.;
  float div=(r.g-l.g)/h.x+(t.b-d.b)/h.y;vec2 v=mix(c.gb,av.gb,.12);float q=mix(c.r,av.r,.006);
  v-=vec2((r.r-l.r)/h.x,(t.r-d.r)/h.y)*uDt*5.;
  vec2 w=vec2((u.x-.5)*Z.x,u.y*Z.y-9.);v.x-=sin(w.x/16.)*q*uDt*3.; // runs slowly towards the middle of the trough
  v+=vec2(sin(w.y*1.9+uT*1.7)*cos(w.x*2.3),cos(w.x*2.1-uT*1.3)*sin(w.y*1.4))*uDt*min(q,1.)*(3.+uB*26.); // stirred by the beat
  v*=exp(-uDt*1.3);q*=exp(-clamp(div,-9.,9.)*uDt)*exp(-uDt*.55);q=max(0.,q-uDt*.07);
  for(int i=0;i<8;i++){vec4 I=uI[i];if(I.w>0.){vec2 e=w-vec2(I.x*6.,I.y);float a=atan(e.y,e.x),R=I.z*(1.+.35*sin(a*3.+I.x*40.)+.4*pow(abs(sin(a*4.5+I.y*9.)),4.));float g=exp(-dot(e,e)/(R*R));q+=I.w*g;v+=e/(length(e)+.05)*g*uP[i];}}
  gl_FragColor=vec4(min(q,2.6),clamp(v,-16.,16.),1.);}`});
 FL.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FL.s=new THREE.Scene();const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),FL.m);m.frustumCulled=false;FL.s.add(m);
 for(const t of[FL.a,FL.b]){R3.setRenderTarget(t);R3.clear()}const gl2=R3.getContext(),ok=gl2.checkFramebufferStatus(gl2.FRAMEBUFFER)==gl2.FRAMEBUFFER_COMPLETE;R3.setRenderTarget(null);FL.on=ok;FL.tex.value=FL.a.texture}
// a: angle on the road, z: distance ahead, r: size, w: thickness, p: outward push
const pour=(a,z,r,w,p)=>{if(FL.on&&FL.q.length<90)FL.q.push([a,z,r,w,p])};
function flowFluid(dt,v){
 if(!FL.on||dt<=0)return;const u=FL.m.uniforms;for(let i=0;i<8;i++){const q=FL.q.shift();if(q){u.uI.value[i].set(q[0],q[1],q[2],q[3]);u.uP.value[i]=q[4]}else u.uI.value[i].w=0}
 for(const q of FL.q)q[1]-=v*dt;
 u.uS.value=FL.a.texture;u.uDt.value=min(dt,.018);u.uScr.value=v*dt;u.uT.value=T;u.uB.value=M.pulse*TR[trip].v;
 R3.setRenderTarget(FL.b);R3.render(FL.s,FL.cam);R3.setRenderTarget(null);[FL.a,FL.b]=[FL.b,FL.a];FL.tex.value=FL.a.texture}
