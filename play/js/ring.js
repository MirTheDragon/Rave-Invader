/* ---------- THE RINGWORLD ----------
   A world built as a thin band round a small sun. Nothing in it moves: the ring and its sun stand still, and the ship flies one unbroken line round them (approved by
   Mir as a drawing, tools/ringworld-plan.html): in from afar, along the dark outer side, a long climb over the wall, low over the land for as long as the wave or the
   boss lasts, then up to the star, half round it, and out through the other side of the ring. */
const RWL=6400,RRAD=RWL/TAU,RSC=.42, // once round in ring units, so that the ground closes without a seam; its radius; its size in the picture
RIT=[4,4,8],ROT=[4,5],RINGT=16, // seconds: arrival, outer side, over the rim; up to the star, slingshot; the whole way in
RWV=`uniform mat4 uM;uniform float uW,uT,uBeat,uBass,uC;const float RR=1018.5916;
 // t: angle round the ring from the lowest point, x: across, h: over the ground. The sun is at the origin
 vec3 rl(float t,float x,float h){return vec3(x,-cos(t)*(RR-h),-sin(t)*(RR-h));}vec3 rw(float t,float x,float h){return (uM*vec4(rl(t,x,h),1.)).xyz;}
 // everything here lies behind the road, however the road bends
 vec4 far(vec3 p){vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);float d=max(q.w,0.);q.z=q.w*(.998+.0019*d/(d+260.));return q;}`,
// how high the land is: seas, plains, and mountains that leave a valley in the middle for the ship
RWH=`uniform vec2 uHt;float hraw(vec2 p){return mix(.60,uHt.x+uHt.y*(texture2D(uN,p*.00125).g*.60+texture2D(uN,p*.005).g*.29+texture2D(uN,p*.02).g*.11),smoothstep(127.,104.,abs(p.x)));}
 float lift(float ht,float x){float e=clamp((ht-.50)/.24,0.,1.4);return e*(.35+.45*e)*(7.+36.*smoothstep(16.,74.,abs(x)))*smoothstep(127.,108.,abs(x));}`;
const RWHULL=`  // the rim: a wall of machine with lights along its top
  if(gl_FrontFacing||q.z>.05){float pan=mh(floor(vec2(s/10.,q.z/3.2))),se=max(smoothstep(.45,.49,abs(fract(s/10.)-.5)),smoothstep(.42,.48,abs(fract(q.z/3.2)-.5)));c=vec3(.10,.115,.14)*(.5+.7*pan)*(1.-.6*se*(1.-fw))*(.35+.8*day)+vec3(.35,.8,1.)*smoothstep(.9,.0,abs(q.z-20.))*(.35+.9*uBands[int(mod(floor(s/20.),32.))])+lamp*step(.86,pan)*.18+windows(vec2(s*.35,q.z*.42),3.,vec3(.55,.78,1.),uBeat)*1.5;}
  else{ // the outer side: ribs, pipes, plates and the lights of the docks
   vec2 a=vec2(s/12.8,q.x/11.5),i=floor(a),f2=abs(fract(a)-.5);float pan=mh(i),big=abs(fract(s/160.)-.5),rib=smoothstep(.44,.47,big),pipe=smoothstep(5.,1.,abs(abs(q.x)-72.))+smoothstep(4.,1.,abs(q.x));
    c=vec3(.085,.10,.125)*(.45+.8*pan)*(1.-.55*smoothstep(.43,.49,max(f2.x,f2.y))*(1.-fw))+vec3(.12,.14,.17)*rib+vec3(.09,.07,.06)*pipe;
    c+=vec3(.35,.8,1.)*smoothstep(.485,.497,big)*(.5+1.4*uBands[int(mod(floor(s/160.),32.))])+vec3(1.,.55,.2)*smoothstep(1.2,.3,abs(abs(q.x)-72.))*step(.5,fract(s/64.-uT*.8))*(.5+.8*uBeat)+windows(vec2(s*.12,q.x*.15),5.,vec3(1.,.72,.4),uBeat)*.7;}
`;
// The noise is new on every start. This measures it, and sets the level of the sea and the height of the peaks, so that every world gets its share of water, green land and snow
function ringLevel(){const im=CO.u.uN.value.image,n=im.width,D=im.data||(()=>{const e=im.getContext?im:Object.assign(document.createElement('canvas'),{width:n,height:n});if(!im.getContext)e.getContext('2d').drawImage(im,0,0);return e.getContext('2d').getImageData(0,0,n,n).data})(),fl=im.data&&!(im.data instanceof Uint8Array||im.data instanceof Uint8ClampedArray)?1:255,
  g=(x,y)=>{x=(x%1+1)%1*n;y=(y%1+1)%1*n;const i=floor(x),j=floor(y),a=x-i,b=y-j,q=(i,j)=>D[((j%n)*n+i%n)*4+1]/fl;return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)},V=[];
 for(let i=0;i<4000;i++){const x=(i*.618%1-.5)*200,y=i*1.6;V.push(g(x*.00125,y*.00125)*.60+g(x*.005,y*.005)*.29+g(x*.02,y*.02)*.11)}V.sort((a,b)=>a-b);const a=V[1520],b=V[3860],k=.245/(b-a);return new THREE.Vector2(.5-a*k,k)}
function makeRing(){const u=MG.r.u={uHt:{value:ringLevel()},uM:{value:new THREE.Matrix4()},uW:{value:0},uC:{value:0},uN:CO.u.uN},U={...common(),...u};
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;MG.r.o.push(o);return o};
 const LANDF=MGN+GLWIN+`varying vec3 q,w;varying float vF;uniform float uW,uT,uBeat,uBass,uC,uNear;uniform float uBands[32];`+RWH+`
 void main(){float s=q.y,ds=mod(s-uC+3200.,6400.)-3200.;if(uNear<.5&&vF>.5&&gl_FrontFacing&&ds>-56.&&ds<488.)discard;
  float D=length(cameraPosition-w),px=fwidth(q.x)+fwidth(s)*.3;vec2 p=vec2(q.x,s);vec3 c;
  // shadow panels pass before the sun: day and night run along the band
  float day=smoothstep(-.35,.35,sin(s*.0068722+uT*.03+.9));
  if(vF<.5||!gl_FrontFacing){c=vec3(0.);vec3 lamp=vec3(1.,.66,.32);float fw=clamp(px*.9,0.,1.);
   HULL
   c*=1.75;gl_FragColor=vec4(c*uW,1.);return;}
  vec4 C=texture2D(uN,p*.02),E=texture2D(uN,p*.09),R=texture2D(uN,p*.0025+vec2(.61,.27));float ht=mix(.60,uHt.x+uHt.y*(texture2D(uN,p*.00125).g*.60+texture2D(uN,p*.005).g*.29+C.g*.11),smoothstep(127.,104.,abs(p.x)))+(E.g-.5)*.016,land=smoothstep(.497,.503,ht);
  // the slope of the ground, from the two finer layers
  float e=1.6,gx=(texture2D(uN,(p+vec2(e,0.))*.02).g-C.g)*.62,gy=(texture2D(uN,(p+vec2(0.,e))*.02).g-C.g)*.62;
  float hi=smoothstep(.54,.72,ht),nearK=exp(-D*.0035);vec3 n=normalize(vec3(-vec2(gx,gy)*(9.+42.*hi)+(vec2(E.b,E.r)-.5)*.55*nearK,1.));
  float lit=max(dot(n,normalize(vec3(.55,-.45,.80))),0.),steep=smoothstep(.93,.72,n.z),wet=R.b;
  // water: deep, shallow over the shelf, a line of surf, and the sun on the waves
  float dp=smoothstep(.497,.36,ht);vec3 sea=mix(vec3(.035,.22,.25),vec3(.010,.055,.12),pow(dp,.45));sea+=vec3(.75,.85,.85)*smoothstep(.010,.0,abs(ht-.493+.003*sin(uT*.7+C.r*20.)))*.16*exp(-D*.002);sea+=vec3(1.,.86,.6)*pow(E.g*C.r*1.7,3.)*.10*exp(-D*.003)*(.4+dp);sea*=.8+.4*C.g;
  // land: beaches, fields, meadow, forest, dry hills, rock where it is steep, snow on the tops
  vec3 grass=mix(vec3(.15,.21,.05),vec3(.06,.17,.04),smoothstep(.40,.58,wet)),wood=vec3(.016,.055,.022)*(.55+1.1*E.r),dry=vec3(.25,.19,.085),rock=mix(vec3(.17,.135,.105),vec3(.21,.205,.21),hi)*(.55+.9*C.b);
  float fo=smoothstep(.47,.56,wet+(C.r-.5)*.5+(E.b-.5)*.25)*(1.-smoothstep(.62,.68,ht));
  vec3 gr=mix(grass,dry,smoothstep(.27,.15,wet+(C.g-.5)*.3));gr=mix(gr,wood,fo);
  float flat_=(1.-smoothstep(.565,.60,ht))*smoothstep(.508,.516,ht);vec2 fc=vec2(p.x+4.*sin(floor(p.y/16.)*2.4),p.y)/vec2(12.8,16.),fi=floor(fc),ff=abs(fract(fc)-.5);float fh=mh(mod(fi,400.)),fm=flat_*step(.52,mh(mod(floor(p/vec2(64.,80.)),80.)+3.7));
  vec3 crop=mix(mix(vec3(.24,.21,.06),vec3(.07,.16,.04),step(.35,fh)),vec3(.17,.105,.05),step(.72,fh))*(.8+.35*step(.5,fract((fh>.5?p.x:p.y)*.55))*(1.-clamp(px*1.5,0.,1.)));crop*=1.-.55*smoothstep(.43,.48,max(ff.x,ff.y));gr=mix(gr,crop,fm*(1.-fo*.7));
  gr=mix(gr,rock,clamp(steep*.9+smoothstep(.675,.72,ht),0.,1.));gr=mix(gr,vec3(.46,.52,.60),smoothstep(.735,.775,ht+(C.b-.5)*.09)*(1.-steep*.8)*.8);gr=mix(vec3(.38,.31,.19),gr,smoothstep(.503,.513,ht));
  // rivers wind down to the sea
  float rv=abs(R.g+(C.g-.5)*.035-.5),rw2=.0045+.004*(1.-hi);gr=mix(gr,vec3(.03,.16,.20),smoothstep(rw2+.0025,rw2,rv)*(1.-smoothstep(.64,.70,ht)));
  c=mix(sea,gr*(.22+1.15*lit),land);
  // cities: a glow from afar, streets and blocks from near, traffic on the beat
  float ct=smoothstep(.50,.62,1.02-R.g*1.02+.16*exp(-pow((abs(q.x)-44.)/22.,2.)))*land*(1.-smoothstep(.61,.66,ht)),fw=clamp(px*.9,0.,1.);vec2 b=p/4.,id=floor(b),f=abs(fract(b)-.5);float h=mh(mod(id,1600.));
  float bl=smoothstep(.46,.40,max(f.x,f.y)),on=step(.45,h)*bl;vec3 lamp=mix(vec3(1.,.62,.28),vec3(.55,.78,1.),step(.72,h));
  c=mix(c,vec3(.085,.09,.10)*(.45+.9*h),ct*.82*(1.-fw*.5));float dk=.35+.9*(1.-day);
  c*=.42+.92*day;
  c+=lamp*mix(on*step(max(f.x,f.y),.30)*(.35+.65*step(.4,fract(h*17.+floor(uT*.4+h*9.)*.31))),.22,fw)*ct*dk*(.34+.35*uBeat+.8*uOct[int(clamp(fract(h*31.)*9.,0.,8.))]);
  vec2 rd=abs(fract(p/40.)-.5)*40.;float dash=step(.5,fract(p.y/16.-uT*2.2*sign(sin(floor(p.x/40.)*2.3)))),line=smoothstep(.55+px,.2,rd.x),lx=smoothstep(.55+px,.2,rd.y);c+=(vec3(1.,.8,.5)*line*(.18+.8*dash*(1.-fw))+vec3(.5,.75,1.)*lx*.16)*ct*(.5+.5*uBeat)*(1.-.5*fw)*dk;
  // clouds and the shadows they throw
  vec2 wd=vec2(uT*.0008,.13);float cl=smoothstep(.55,.74,texture2D(uN,p*.00375+wd).g*.66+texture2D(uN,p*.0125-vec2(uT*.0015,0.)).g*.28+E.g*.06),sh=smoothstep(.55,.74,texture2D(uN,(p+vec2(16.,-12.))*.00375+wd).g*.66+C.g*.34);
  c*=1.-.45*sh;c=mix(c,vec3(.40,.44,.49)*(.10+.95*day)*(.6+.7*E.r),cl*mix(.25,.62,clamp(D/700.,0.,1.)));
  c*=1.9;c=c/(1.+.55*max(c.r,max(c.g,c.b)))*1.12;vec3 air=vec3(.20,.40,.62);float hz=1.-exp(-D*.00072);c=mix(c,air*(.12+.62*day),hz*.62);
  gl_FragColor=vec4(c*uW,1.);}`.replace('HULL',()=>RWHULL);
 // the whole ring, coarse. The last part of the width is the wall at the edge and the way down to the outer side
 add(new THREE.PlaneGeometry(1,1,44,420),mat({side:THREE.DoubleSide,uniforms:{...U,uNear:{value:0}},vertexShader:`uniform sampler2D uN;`+RWV+RWH+`varying vec3 q,w;varying float vF;void main(){float k=position.y+.5,t=k*6.2831853,v=position.x*2.,a=abs(v),x,h;vF=step(a,.8601);
   if(a<.8601){x=v/.86*127.;h=lift(hraw(vec2(x,t*RR)),x);}else{float e=(a-.86)/.14;h=24.*min(1.,e*1.6)-70.*max(0.,e-.75);x=sign(v)*(127.+(e>.62?7.:2.*e));}
   q=vec3(x,t*RR,a<.8601?0.:h);w=rw(t,x,h);gl_Position=far(w);}`,fragmentShader:LANDF}),-3.9);
 // the land round the ship, fine: its points keep to a grid that lies still, so the hills never swim
 add(new THREE.PlaneGeometry(1,1,80,172),mat({side:THREE.DoubleSide,uniforms:{...U,uNear:{value:1}},vertexShader:`uniform sampler2D uN;`+RWV+RWH+`varying vec3 q,w;varying float vF;void main(){float s=(floor(uC/3.2)-20.+floor((position.y+.5)*172.+.5))*3.2,x=position.x*254.,t=s/RR,h=lift(hraw(vec2(x,s)),x);vF=1.;q=vec3(x,s,0.);w=rw(t,x,h);gl_Position=far(w);}`,fragmentShader:LANDF}),-3.89);
 // towers: three steps and a mast, in clusters, on land only
 const tw=dyKit(a=>{const{box,cyl}=FL3;a(box,[0,.29,0],[0,0,0],[1,.58,1]);a(box,[0,.68,0],[0,0,0],[.72,.26,.72]);a(box,[0,.86,0],[0,0,0],[.44,.16,.44]);a(cyl,[0,1.06,0],[0,0,0],[.03,.32,.03],4);a(box,[0,.585,0],[0,0,0],[1.06,.012,1.06],2);a(box,[0,.815,0],[0,0,0],[.78,.012,.78],2)});
 add(instanced(tw,1300,i=>{const c=i%16,sd=c%2?1:-1,a=random()*TAU,r=Math.sqrt(random())*24,cl=i%64;return[sd*max(24,20+((cl*7)%7)*13+cos(a)*r*.8),(cl/64+.0042*sin(a)*r/24+1)%1,random(),max(.12,1-r/26)]},4),mat({uniforms:U,vertexShader:`attribute vec4 aI;attribute float aG;varying vec3 vO,vN,vW,vS;varying float vG,vA;uniform sampler2D uN;`+RWV+RWH+`
  void main(){float s=aI.y*6400.,t=s/RR,x=clamp(aI.x,-116.,116.),ht=hraw(vec2(x,s)),k=smoothstep(.503,.512,ht)*(1.-smoothstep(.60,.64,ht)),H=(8.+38.*aI.w*aI.w*smoothstep(18.,60.,abs(x))+9.*aI.w)*(.5+.75*aI.z)*k,w=(2.1+2.8*fract(aI.z*7.))*step(.01,k);vec3 n=vec3(0.,cos(t),sin(t)),f=vec3(0.,n.z,-n.y);vec3 p=position;vO=p*vec3(w,H,w);vN=vec3(1.,0.,0.)*normal.x+n*normal.y-f*normal.z;vG=aG;vA=aI.z;vS=vec3(x,s,0.);vW=(uM*vec4(rl(t,x,p.y*H+lift(ht,x))+vec3(1.,0.,0.)*p.x*w-f*p.z*w,1.)).xyz;gl_Position=far(vW);}`,
  fragmentShader:MGN+`varying vec3 vO,vN,vW,vS;varying float vG,vA;uniform float uW,uT,uBeat;uniform float uBands[32];void main(){vec3 n=normalize(vN);float day=smoothstep(-.35,.35,sin(vS.y*.0068722+uT*.03+.9)),d=max(dot(n,normalize(vec3(.35,.75,-.5))),0.);
   vec3 c=vec3(.20,.21,.24)*(.35+1.1*d*(.2+day))*(.7+.6*vA);vec2 g=abs(n.x)>.6?vO.zy:vO.xy;g*=vec2(2.,1.5);vec2 id=floor(g),f=abs(fract(g)-.5);float fw=clamp(length(fwidth(g))*1.1,0.,1.),h=mh(id+floor(vA*90.)),on=step(.52,h)*step(abs(n.y),.5);vec3 lamp=mix(vec3(1.,.66,.32),vec3(.5,.78,1.),step(.5,vA));
   if(vG<1.)c+=lamp*mix(on*step(max(f.x,f.y),.30),.2*step(abs(n.y),.5),fw)*(1.25-.75*day)*(.45+1.3*uBands[int(fract(vA*7.)*31.)]+.3*uBeat);if(vG>1.5&&vG<2.5)c=mix(lamp,vec3(1.),.3)*(.4+1.1*uBands[int(vA*31.)]);if(vG>3.5)c=vec3(1.,.16,.12)*(.3+.7*uBeat);
   vec3 air=vec3(.20,.40,.62);float hz=1.-exp(-length(cameraPosition-vW)*.0009);c=mix(c,air*(.12+.62*day),hz*.62);gl_FragColor=vec4(c*uW,1.);}`}),-3.8);
 // the sun in the middle: a ball of boiling light with a row of shadow panels round it
 add(new THREE.PlaneGeometry(2,2),mat({...MGglow,blending:THREE.NormalBlending,uniforms:U,vertexShader:RWV+`varying vec2 q;void main(){q=position.xy*4.;vec4 v=viewMatrix*vec4((uM*vec4(0.,0.,0.,1.)).xyz,1.);float d=length(v.xyz),R=92.*length(uM[0].xyz);
   vec3 f=normalize(v.xyz),r=normalize(cross(f,vec3(0.,1.,.001))),y=cross(r,f);float g=R/sqrt(max(1.-min(R*R/(d*d),.9),.1));v.xyz+=(r*position.x+y*position.y)*g*4.;gl_Position=projectionMatrix*v;float w=max(gl_Position.w,0.);gl_Position.z=gl_Position.w*(.998+.0019*w/(w+260.));}`,
  fragmentShader:MGN+`varying vec2 q;uniform float uW,uT,uBeat,uBass;void main(){float r=length(q),e=max(r-1.,0.),z=sqrt(max(0.,1.-r*r));vec3 n=vec3(q,z);float a=uT*.05;n.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xz;
   float g1=tri(n*.35+uT*.002,n).g,g2=tri(n*1.3-uT*.006,n).g,g3=tri(n*4.,n).b,k=g1*.5+g2*.35+g3*.15,core=smoothstep(1.01,.985,r);
   vec3 s=mix(vec3(1.,.36,.06),vec3(1.,.90,.62),smoothstep(.34,.66,k))*(.55+.65*z)+vec3(1.,.5,.15)*pow(1.-z,3.)*.8;s*=.95+.25*uBeat;
   float an=atan(q.y,q.x),ray=.6+.25*sin(an*7.+uT*.4+sin(an*3.-uT*.3)*2.)+.15*sin(an*17.-uT*.7);vec3 c=s*core+(1.-core)*(vec3(1.,.62,.28)*exp(-e*3.2)*(.55+.5*ray)+vec3(.7,.6,1.)*exp(-e*1.2)*.12*ray)*smoothstep(4.,2.4,r)*(.85+.35*uBass);
   float bar=step(.33,abs(fract(q.x*.8+uT*.05)-.5))*smoothstep(.13,.11,abs(q.y+.12*q.x-.02))*smoothstep(1.9,1.8,abs(q.x));c*=1.-.94*bar;c*=uW;gl_FragColor=vec4(c,clamp(max(core,bar*.9*step(r,1.9))*uW+max(c.r,c.b)*(1.-core),0.,1.));}`}),-3.85)}

/* The flight, in radii of the ring: [angle round the ring, distance from the sun, how far to the side]. RIN ends over the land, ROUTP starts wherever the ship is by then. */
const RPT=(t,r,x)=>V3(x,-cos(t)*r,-sin(t)*r),RIN=(()=>{const L=[];for(const[f,x]of[[1.17,1.75],[1.02,1.15],[.8,.62],[.55,.26],[.28,.09]])L.push([-1.9-f,1.045/cos(f),x]);
 L.push([-1.9,1.042,.03],[-1.45,1.036,.0],[-1.0,1.036,.02],[-.74,1.036,.08],[-.52,1.028,.145],[-.30,1.008,.172],[-.08,.978,.172],[.12,.952,.155],[.32,.94,.125],[.52,.94,.075],[.70,.947,.03],[.86,.955,0],[1.03,.955,0],[1.2,.955,0]);return L})(),
 ROUTP=[[.30,.90,-.01],[.65,.745,-.03],[1.0,.56,-.05],[1.4,.385,-.07],[1.9,.25,-.09],[2.6,.185,-.11],[3.4,.195,-.15],[4.0,.30,-.23],[4.35,.52,-.40],[4.58,.92,-.70],[4.70,1.5,-1.1],[4.77,2.3,-1.65]];
// A line with a timetable: at[i] is the second at which the ship passes point ix[i]. Between those the speed changes smoothly and never jumps.
function ringLine(P,ix,at,v1,v2){const c=new THREE.CatmullRomCurve3(P,false,'centripetal'),n=P.length-1,N=500,S=[0];let a=c.getPoint(0),b=V3(0,0,0);for(let i=1;i<=N;i++){c.getPoint(i/N,b);S.push(S[i-1]+a.distanceTo(b));a.copy(b)}
 const len=u=>{const x=u*N,i=min(N-1,floor(x));return lerp(S[i],S[i+1],x-i)},Y=ix.map(i=>len(i/n)),m=at.length-1,d=[],k=[];for(let i=0;i<m;i++)d.push((Y[i+1]-Y[i])/(at[i+1]-at[i]));
 k[0]=v1??d[0];k[m]=v2??d[m-1];for(let i=1;i<m;i++)k[i]=2*d[i-1]*d[i]/(d[i-1]+d[i]);for(let i=0;i<=m;i++)k[i]=min(k[i],3*min(d[max(0,i-1)],d[min(m-1,i)]));
 return{c,n,k,at(t){t=clamp(t,0,at[m]);let i=0;while(i<m-1&&t>at[i+1])i++;const h=at[i+1]-at[i],x=(t-at[i])/h,y=(1+2*x)*(1-x)**2*Y[i]+x*(1-x)**2*h*k[i]+x*x*(3-2*x)*Y[i+1]+x*x*(x-1)*h*k[i+1];let lo=0,hi=N;while(hi-lo>1){const q=lo+hi>>1;S[q]<y?lo=q:hi=q}return(lo+clamp((y-S[lo])/(S[hi]-S[lo]||1)))/N}}}
const RG={th:.86,v:.05,out:null,in:null},RPM=new THREE.Matrix4(),RPL=new THREE.Matrix4();
function ringPose(dt,v){const P=PLC,a=clamp(P.ar??1),l=P.lv||0,s=P.sd||1,o=V3(0,0,0),f=V3(0,0,0),up=V3(0,1,0),p=V3(0,0,0);RG.v=lerp(RG.v,clamp(v*3.6/RRAD,.03,.13),min(1,dt));
 RG.in??=ringLine(RIN.map(q=>RPT(...q)),[0,4,7.4,16],[0,RIT[0],RIT[0]+RIT[1],RINGT],null,.075*.955);
 if(!l){RG.out=null;
  if(a<1){const u=RG.in.at(a*RINGT),i=u*RG.in.n;RG.in.c.getPoint(u,p);RG.in.c.getTangent(u,f);RG.th=.86;RG.v=.075;
   // from afar the ring lies flat ahead. Then the ship rolls: the outer side runs over its head, the wall comes past at its side, and the land is its floor
   {const q=Math.hypot(p.y,p.z);up.set(0,-p.y/q,-p.z/q).lerp(V3(1,0,0),1-mgS((i-1)/3.2)).normalize()}
   const c=p.clone().negate().normalize(),m=1-mgS((i-.6)/3.4);f.lerp(c,m).normalize(); // from afar it looks at the whole ring
   const k=mgS((i-6.6)/2.6)*(1-mgS((i-12.4)/3.4)),t=Math.atan2(-p.z,-p.y);f.lerp(RPT(t+.8+.95*mgS((i-7)/3),.93,0).sub(p).normalize(),.86*k).normalize();f.lerp(V3(0,sin(t),-cos(t)),mgS((i-13)/2.9));f.addScaledVector(up,.10*mgS((i-11)/4.5)).normalize()} // on top of the wall it looks across the world
  else{RG.th=(RG.th+RG.v*dt)%TAU;const t=RG.th;p.copy(RPT(t,.955,0));f.set(0,sin(t),-cos(t));up.set(0,cos(t),sin(t));f.addScaledVector(up,.10).normalize()}
  if(RG.p&&dt>0)RG.sp=clamp(RG.p.distanceTo(p)/dt,.03,.8);
  RG.p=p.clone();RG.f=f.clone();RG.u=up.clone()}
 else{if(!RG.out){RG.p??=RPT(RG.th,.955,0);const q=RG.p,t=Math.atan2(-q.z,-q.y);RG.out=ringLine([q.clone(),...ROUTP.map(([d,r,x])=>RPT(t+d,r,x+q.x*max(0,1-d)))],[0,4,12],[0,ROT[0],ROT[0]+ROT[1]],min(RG.sp??.07,.3));RG.f??=V3(0,0,-1);RG.u??=V3(0,1,0)}
  const u=RG.out.at(l*(ROT[0]+ROT[1])),i=u*12;RG.out.c.getPoint(u,p);RG.out.c.getTangent(u,f);const c=p.clone().negate(),d=c.length();c.normalize();
  f.lerp(c,.42*mgS((i-1)/2.5)*(1-mgS((i-5.6)/2.2))).normalize();f.lerp(RG.f,1-mgS(l*7)).normalize(); // the star stays in sight on the way in
  up.copy(c).lerp(V3(1,0,0),mgS((i-1.2)/3)).normalize();up.lerp(RG.u,1-mgS(l*7)).normalize()} // it banks: the turn round the star is flown on the side
 p.x*=s;f.x*=s;up.x*=s;const pp=p;RG.r=Math.hypot(p.y,p.z);MG.r.u.uC.value=((Math.atan2(-p.z,-p.y)*RRAD)%RWL+RWL)%RWL;
 RPL.lookAt(o,f,up);RPL.setPosition(pp.multiplyScalar(RRAD));return RPM.copy(RPL).invert().premultiply(RPL.identity().makeScale(RSC,RSC,RSC))}
function drawRing(dt,v,w){const R=MG.r;for(const o of R.o)o.visible=w>.01;if(w<=.01)return;const u=R.u;u.uW.value=mgS(w*1.15);u.uM.value.copy(ringPose(dt,v))}
