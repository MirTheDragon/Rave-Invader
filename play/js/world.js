
/* ---------- BACKGROUND: six worlds, one small shader each ---------- */
let trip=+(store.get('ri-trip')??(matchMedia('(prefers-reduced-motion:reduce)').matches?0:2));
const TR=[{n:'Mellow',v:.3},{n:'Wavy',v:.65},{n:'Full',v:1}];if(!TR[trip])trip=2;
// R size, V vanishing point, T time, Z travel, B bass, M mid, H high, D tone, I trip, W drop, K beat ring radius, Q beat ring strength, C hue base and spread, X how far this world has opened.
const FS_HEAD=`precision highp float;uniform vec2 R,V,C;uniform float T,Z,B,M,H,D,I,W,K,Q,X;
#define TAU 6.2831853
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 hue(float h){vec3 k=clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);return k*k*(3.-2.*k)*.94+.06;}
vec3 pal(float t){return hue(C.x+C.y*sin(TAU*t)+D*.12+W*T*.12);}
// Shadows go to deep violet, never to brown.
vec3 ink(vec3 c,float v){return mix(vec3(.13,.0,.33),c,ss(.0,1.,v));}
float band(float x,float w){float f=abs(fract(x)-.5);return 1.-ss(w*.5,w*.5+.09,f);}
float hash(float n){return fract(sin(n*91.345)*4758.545);}
`;
const FS_TAIL=`
void main(){vec2 p=(gl_FragCoord.xy-V)/min(R.x,R.y);float r=length(p)+.004,a=atan(p.y,p.x);
 float open=X*3.-r,A=X>=1.?1.:ss(0.,.55,open);if(A<=0.)discard;
 vec3 c=world(p,r,a);
 // Drop: rainbow rays turn around the vanishing point.
 if(W>.01){float y=sin(a*9.+T*1.6+sin(r*4.-T)*.8);c=mix(c,hue(a/TAU*2.+r*.4-T*.25),W*.62*ss(-.12,.12,y)*ss(.05,.3,r));float lo=min(c.r,min(c.g,c.b)),hi=max(c.r,max(c.g,c.b))+.001;c=mix(c,(c-lo*.8)*hi/(hi-lo*.8),W*ss(.02,.3,hi-lo));}
 // Beat: a soft ring rolls outwards. It moves light around instead of flashing the screen.
 float g=(r-K)/(.05+K*.09);g=exp(-g*g)*Q;c+=hue(C.x+.08+r*.1)*g*.34;
 // Stars: long thin streaks with round heads.
 float n=floor(a/TAU*46.),j=hash(n),f=fract(.55/r+Z*(.5+j*.6)+j*9.),dx=(fract(a/TAU*46.)-.5-(j-.5)*.5)*TAU/46.*r;
 float w=(.0018+.006*min(r,1.))*(1.-.8*f)*ss(0.,.07,f);
 c+=(1.-ss(w*.4,w+.0008,abs(dx)))*(1.-ss(.05,.42,f))*step(.5,hash(n+7.))*ss(.06,.3,r)*(.3+H*.6);
 // A calm glow hides the point where everything meets.
 c=mix(c,pal(T*.05+.1)*.8+.15,.75*exp(-r*r*260.));
 c=max(c,0.);c=c/(1.+.13*c*c);
 c*=.88-.1*ss(.5,1.3,r);c*=1.-.6*ss(.62,1.15,abs(p.x)); // big shapes far out to the sides of a wide window stay faint, the stars fill that sky
 c*=1.+.42*max(0.,min(c.r,c.g)-c.b); // yellow stays lemon, not mustard
 if(X<1.)c+=hue(C.x+.4)*(1.-ss(0.,.3,abs(open-.35)))*.45;
 c=mix(vec3(dot(c,vec3(.3,.5,.2)))*vec3(.8,.85,1.15),c,.2)*.6; // the world stays near black and white, so that monsters, blood and guns own the colour
 gl_FragColor=vec4(c,A);}`;
const WORLDS=[
{n:'Kaleido tunnel',hue:[.88,.13],fs:` // bass: tunnel rings, mid: how far the mirrors swirl, high: neon veins
vec3 world(vec2 p,float r,float a){
 a+=I*((.2+M*.35)*sin(r*4.-T*.5)+.2*sin(T*.23));
 float s=TAU/8.,k=abs(mod(a+T*.06,s)-s*.5),d=.42/r+Z;vec2 q=vec2(k*4.+.35*I*sin(d*1.3+T*.4),d);
 float w=sin(q.x*3.+sin(d*2.+T*.3)*1.6)+sin(d*3.14159-q.x*2.)+.8*sin(length(vec2(q.x,sin(d*.8)*1.6))*4.-T*.7);
 vec3 c=ink(pal(w*.16+T*.03),.66+.3*w);
 c=mix(c,hue(C.x+.45+w*.06+D*.2),band(w*.8,.12+H*.22)*.9);
 float g=abs(fract(d*.5)-.5);
 return mix(c,ink(pal(.25+T*.03),.35),(1.-ss(.03+B*.1,.07+B*.13,g))*(1.-ss(.3,.6,r)));}`},
{n:'Lava lamp',hue:[.02,.13],fs:` // bass: blobs swell, mid: the oil wobbles, high: wet shine
vec3 world(vec2 p,float r,float a){
 vec2 q=p+I*(.03+M*.07)*vec2(sin(p.y*7.+T),cos(p.x*7.-T*.8));float f=0.,g=0.;
 for(int i=0;i<5;i++){float n=float(i),t=fract(Z*.09+n*.2),an=n*2.4+floor(Z*.09+n*.2)*1.7+T*.05;
  vec2 o=vec2(cos(an),sin(an)*1.15-.25)*t*1.5;float z=(.05+t*.25)*(1.+B*.3)*ss(0.,.12,t)*(1.-ss(.86,1.,t));
  vec2 e=q-o;f+=z*z/(dot(e,e)+.004);g+=z*z/(dot(e-z*vec2(-.3,.35),e-z*vec2(-.3,.35))+.002);}
 float oil=sin(q.x*4.+T*.4+sin(q.y*3.-T*.3)*2.)+sin(q.y*5.-T*.5+q.x*2.);
 vec3 back=ink(hue(.74+D*.1+.09*oil+W*T*.1),.62+.2*oil);
 back=mix(back,hue(.55+D*.1),band(oil*.7+T*.06,.05)*.55);
 float m=ss(.78,.9,f);vec3 b=pal(f*.22-T*.06);b=mix(b,hue(.13),ss(1.6,4.5,f));b=mix(b*.75+vec3(.05,0.,.1),b,ss(.85,1.5,f));
 vec3 c=mix(back,b,m);
 c=mix(c,hue(.9+D*.2),(1.-ss(.0,.16,abs(f-.86)))*.9);
 return c+m*ss(7.,20.,g)*(.25+H*.75)*vec3(1.,.95,.85);}`},
{n:'Neon canyon',hue:[.54,.1],fs:` // bass: towers rise, mid: the sun melts, high: grid lines burn
vec3 world(vec2 p,float r,float a){
 p.x+=I*.12*sin(T*.35)*p.y;float bend=I*.5*sin(T*.21);
 float df=.3/max(-p.y,.0004),dw=.62/max(abs(p.x),.0004),d=min(df,dw);
 bool fl=df<dw;float v=d*2.6+Z*1.2,id=floor(v*.5)+.5*sign(p.x),y=p.y*d;
 float top=.12+(.3+hash(id)*.8)*(.45+B*.75);
 float far=exp(-d*.16),lw=.035+d*.012;vec3 c;
 vec3 line=hue(C.x+H*.1+D*.15+v*.01+W*T*.12);
 if(!fl&&y>top){ // sky and sun
  float s=length(p*vec2(1.,1.1));vec2 q=p;q.x+=I*M*.05*sin(p.y*40.+T*3.);s=length(q);
  c=mix(hue(.86+D*.1),vec3(.16,.02,.5),ss(.0,.75,p.y+abs(p.x)*.3));
  float cut=ss(-.15,.15,sin(p.y*75.-T*1.5)+.4+p.y*5.);
  c=mix(c,mix(hue(.93),hue(.14),ss(-.05,.2,p.y)),(1.-ss(.2,.212,s))*max(cut,.15));
  c+=hue(.9)*.3*exp(-abs(s-.2)*14.);
 }else{
  float u=fl?(p.x*d+bend*d*.04)*5.:y*4.;
  vec2 g=abs(fract(vec2(u,v))-.5);
  float gl=max(ss(.5-lw-.05,.5-lw*.4,g.x),ss(.5-lw-.05,.5-lw*.4,g.y));
  float cell=hash(id+floor(u)*7.3);
  vec3 body=fl?mix(vec3(.12,.0,.42),hue(.76+D*.1),.38+.22*sin(v*.8+u*1.3)):hue(.72+.22*hash(id)+D*.1)*.62;
  if(!fl)body=mix(body,hue(.12+cell*.3+D*.2),step(.5,cell)*ss(.32,.2,max(g.x,g.y))*(.35+.6*M));
  c=mix(body,line*(.85+H*.5),gl*(.55+H*.45));
  c=mix(c,line,(1.-ss(.0,.05,abs(y-top)))*(fl?0.:1.));
  c=mix(hue(.88+D*.1)*.95,c,ss(0.,.55,far));
 }return c;}`},
{n:'Mandala bloom',hue:[.5,.2],fs:` // bass: petals open, mid: petals sharpen, high: beads light up
vec3 world(vec2 p,float r,float a){
 float t0=Z*.55,f=fract(t0),n0=floor(t0);vec3 c=pal(.1*n0)*.8;float sh=0.;
 for(int i=4;i>=0;i--){float n=float(i),t=(n+f)/5.,id=n0-n,o=mod(id,2.)*2.-1.;
  float R1=t*t*2.3+.02,k=o*(T*.13+r*.5*I*sin(T*.2))+a,m=6.+2.*mod(id,3.);
  float w=abs(cos(k*m*.5)),e=R1*(.62+(.2+B*.22)*pow(w,.5+M*.9));
  float in1=1.-ss(e-.008,e,r),x=r/e;
  vec3 b=pal(id*.21+x*.18);b=mix(b*.5+vec3(.12,0.,.3),b,ss(.25,.85,x));
  b=mix(b,hue(C.x+.45+id*.13+D*.2),(1.-ss(.03,.09,abs(x-.8)))*.95);
  b=mix(b,hue(C.x+.6+id*.13),ss(.93,.96,x));
  vec2 dv=vec2((fract(k*m/TAU+.5)-.5)*TAU/m,x-.6);dv.y*=1.;float dd=length(dv*vec2(.6,1.));
  b=mix(b,vec3(1.,.97,.85),(1.-ss(.03+H*.03,.045+H*.035,dd))*(.35+H*.65));
  c=mix(c*(1.-.45*(1.-ss(e,e+.09*R1+.001,r))),b,in1);}
 return c;}`},
{n:'Hyperspace ribbons',hue:[.68,.2],fs:` // bass: ribbons get fat, mid: they twist, high: their edges glow
vec3 world(vec2 p,float r,float a){
 float d=.35/r;vec3 c=mix(vec3(.05,.0,.24),vec3(.2,.0,.5),.5+.5*sin(a*3.+d+T*.2));
 for(int i=0;i<4;i++){float n=float(i),k=2.+mod(n,2.);
  float an=a*k+n*1.9+d*(.7+n*.25)*I*(.6+M*.7)*(mod(n,2.)*2.-1.)+T*(.25+n*.07)+sin(r*3.-T*.6+n)*(.3+M*.5);
  float w=.24+B*.24+.12*sin((d+Z)*2.+n*2.),x=abs(sin(an*.5))/w,fl=.5+.5*sin((d+Z)*4.+n*1.7);
  float on=1.-ss(.9,1.,x);
  vec3 b=pal(n*.23+T*.03+.05*fl);b=mix(b*.6+vec3(.1,0.,.2),b*1.05,fl);
  b=mix(b,b*.35+.65,(1.-ss(.0,.16,abs(x-.45)))*.35);
  b=mix(b,hue(C.x+.4+n*.17+D*.2),ss(.68,.78,x)*(.55+H*.45));
  c=mix(c*(1.-.5*(1.-ss(.9,1.7,x))),b,on);}
 return c;}`},
{n:'Melting stripes',hue:[.94,.15],fs:` // bass: drips sag, mid: the melt swirls, high: glossy edges
vec3 world(vec2 p,float r,float a){
 vec2 q=p;float am=I*(.55+M*.6);
 for(int i=1;i<4;i++){float n=float(i);q+=am*.16/n*vec2(sin(q.y*2.6*n+T*.5+n),cos(q.x*3.1*n-T*.4));}
 float sag=(.1+B*.22)*sin(q.x*15.+sin(q.x*6.+T*.2)*2.);
 float s=q.y*3.6+sag*(1.+ss(.2,-.8,p.y))+abs(q.x)*1.4+Z*.75,id=floor(s),f=fract(s);
 vec3 c=mod(id,2.)<.5?pal(id*.115+.1):hue(C.x+.42+.16*sin(id*1.3)+D*.2);
 c=mix(c,c*.5+vec3(.1,0.,.22),ss(.55,1.,f));
 c=mix(c,vec3(1.,.96,.98),(1.-ss(.03,.08+H*.04,abs(f-.2)))*(.3+.6*H)*ss(-.2,.6,sin(q.x*11.+id)));
 float e=min(f,1.-f);return mix(vec3(.17,.0,.36),c,ss(.03,.075,e));}`}];
const bg=$('bg'),gl=bg.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});let U=null;
const PROGS=[];
function buildWorld(i){
 const pr=gl.createProgram();
 for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS_HEAD+WORLDS[i].fs+FS_TAIL]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
  if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.error(WORLDS[i].n,gl.getShaderInfoLog(h));return PROGS[i]=null}gl.attachShader(pr,h)}
 gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);const u={};for(const n of'RVCTZBMHDIWKQX')u[n]=gl.getUniformLocation(pr,n);
 return PROGS[i]={pr,u}}
function initGL(){if(!gl)return;U=null;PROGS.length=0;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 if(buildWorld(0))U=PROGS}
initGL();bg.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null});bg.addEventListener('webglcontextrestored',initGL);
// Smoothed music for everything on screen: beats swell instead of strobing, and rings never start more than 3 times a second.
const VIBE={b:0,m:0,h:0,d:.5,w:0,t:0,z:0,ring:9,now:0,next:1,open:1,n:0};let bgScale=.42; // soft patterns: more pixels don't show
function drawWorld(i,x){const g=PROGS[i]||PROGS[0],u=g.u,v=VIBE,I=TR[trip].v,h=WORLDS[i].hue;
 gl.useProgram(g.pr);gl.uniform2f(u.R,bg.width*COLW/W,bg.height);gl.uniform2f(u.V,vx/W*bg.width,(1-VW.vy/H)*bg.height);gl.uniform2f(u.C,h[0]+sin(v.t*.07)*.05,h[1]);
 const a=.35+.65*I;for(const[k,n]of[['T',v.t],['Z',v.z],['B',v.b*a],['M',v.m*a],['H',v.h*a],['D',v.d-.5],['I',I],['W',v.w*a],['K',v.ring*2.1],['Q',v.ring<1?min(1,v.ring*7)*(1-v.ring)*a:0],['X',x]])gl.uniform1f(u[k],n);
 if(x<1)gl.enable(gl.BLEND);else gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3)}
function drawBg(dt){
 const v=VIBE,I=TR[trip].v,go=(k,x,up,dn)=>v[k]+=(x-v[k])*(1-Math.exp(-dt*(x>v[k]?up:dn)));
 go('b',M.bass,13,4.5);go('m',M.mid,6,3);go('h',M.high,14,6);go('d',M.tone,.8,.8);go('w',G.frenzy>0?1:0,3.5,2);
 v.t=(v.t+dt*(.3+.7*I))%6000;v.z=(v.z+dt*(.22+v.b*1.05+v.w*.8)*(.25+.75*I))%4000;
 v.ring+=dt*(I<.5?.9:1.35);v.since=(v.since||0)+dt;if(M.pulse>.85&&v.since>.36){v.ring=0;v.since=0}
 if(!U){const g=ctx;g.globalCompositeOperation='destination-over';g.fillStyle=`hsl(${260+v.d*80+T*6} 90% ${22+v.b*4}%)`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';return}
 // The other worlds compile one at a time, a moment after the first picture is up.
 v.n++;if(v.n>20&&v.n%14==0&&PROGS.length<WORLDS.length)buildWorld(PROGS.length);
 const to=(max(1,G.wave)-1)%WORLDS.length;
 if(v.open>=1&&to!=v.now&&(PROGS[to]||PROGS.length>to)){v.next=to;v.open=0}
 gl.viewport(0,0,bg.width,bg.height);drawWorld(v.now,1);
 if(v.open<1){v.open=min(1,v.open+dt/2.4);if(v.open>=1)v.now=v.next;drawWorld(v.next,min(.999,v.open))}
}
