/* ---------- LAUNCH: how every run begins ----------
   The first ship stands on top of a three-stage rocket on a flat, sunny coast: sea, lagoons, launch pads down the beach. Three, two, one, liftoff past the
   tower, the climb, the boosters and stages falling away, past the defence platforms and along the shipyard, and then the warp that throws it
   into the game. A tap or any key skips it. Previews never show it. The world around it is built in yard.js.
   The rocket stays at the origin; the ground sinks away below it. LN.t is the clock, LNT the cuts. */
const LN={t:0,on:false,fl:0,s:null},LNT={fire:3.0,off:3.9,chase:7.2,cloud:10.4,maxq:14.0,strat:14.4,boost:16.4,meso:18.7,sep1:19.8,turn:21.6,sep2:25.0,sep3:28.8,dock:33.3,warp:35.7,end:37.5},LNA=7,LNP=24.2;
const lnH=t=>.5*LNA*max(0,t-LNT.off)**2,// Height: one unit is 3.75 km. Seconds against height, so that every layer of air gets its time on the screen.
 LNK=[[4.7,0],[7.2,.18],[10.4,.32],[12.2,1.30],[13.6,2.7],[16.4,8],[18.7,15],[21.6,25],[25,48],[29,90],[38,96]],
 lnCurve=t=>{const K=LNK,n=K.length,sl=i=>(K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]),m=i=>i<=0?0:i>=n-1?0:2/(1/sl(i-1)+1/sl(i));if(t<=K[0][0])return 0;for(let i=0;i<n-1;i++)if(t<K[i+1][0]){const h=K[i+1][0]-K[i][0],x=(t-K[i][0])/h,x2=x*x,x3=x2*x;return(2*x3-3*x2+1)*K[i][1]+(x3-2*x2+x)*h*m(i)+(3*x2-2*x3)*K[i+1][1]+(x3-x2)*h*m(i+1)}return K[n-1][1]},
 lnAlt=t=>t<LNT.off?.02:.02+.005*min(lnH(t),200)+lnCurve(t),LNKM=3.75,LNDECK=2.4,
 LNAIR=[[0,'Troposphere'],[12,'Stratosphere'],[50,'Mesosphere'],[85,'Thermosphere'],[260,'Low orbit']];
function makeLaunch(){
 const s=LN.s=new THREE.Scene(),cy=new THREE.CylinderGeometry(1,1,1,36),cn=(a,b)=>new THREE.CylinderGeometry(a,b,1,36),U=common(),
  u=LN.u={uX:{value:V3(1,0,0)},uY:{value:V3(0,1,0)},uZ:{value:V3(0,0,1)},uAlt:{value:.02},uGo2:{value:0},uH:{value:0},uS:{value:-1},uWp:{value:0},uTh:{value:0},uVac:{value:0},uCf:{value:1},uMist:{value:0},uPf:{value:0},uDt:{value:0},uBo:{value:1},uDay:{value:1},uN:CO.u.uN};
 LN.cam=new THREE.PerspectiveCamera(55,1,.1,4500);
 const add=(p,g,m,ro=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ro;p.add(o);return o},UU={...U,...u};
 // sky and Earth, solved for every pixel, so that the climb from the pad to orbit is one move
 add(s,new THREE.PlaneGeometry(2,2),mat({depthTest:false,depthWrite:false,uniforms:UU,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 q;uniform vec3 uX,uY,uZ;uniform float uAlt,uGo2,uT,uBeat,uBass,uWp,uDt,uDay;uniform sampler2D uN;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 d=normalize(uX*q.x+uY*q.y+uZ),S=normalize(mix(vec3(.30,.045,-1.),vec3(-.45,.8,.55),uDay));float R=1700.,a=uAlt,b=d.y*(R+a),c=a*(2.*R+a),D=b*b-c,su=max(dot(d,S),0.);vec3 col=vec3(0.);
  float hm=b<0.?-D/(2.*R):a;
  if(b<0.&&D>0.){float t=c/(-b+sqrt(D));vec3 p=d*t,n=normalize(vec3(0.,R+a,0.)+p);vec2 g=p.xz+vec2(0.,-uGo2);float fw=t/max(.05,-dot(n,d));
   vec4 A=texture2D(uN,g*.0016),B=texture2D(uN,g*.0058+.3),C=texture2D(uN,g*.024),E=texture2D(uN,g*.11);float sea=smoothstep(.40,.34,B.g*.7+A.g*.3),fa=smoothstep(900.,160.,fw),fb=smoothstep(260.,40.,fw);
   float day=smoothstep(-.05,.16,dot(n,S)),cl=smoothstep(.56,.84,texture2D(uN,g*.0032+vec2(uT*.0004,0.)).g*.6+B.b*.25+C.g*.25)*smoothstep(1.,14.,a);
   // sectors with walls of light between them, blocks inside, and foundries that never go out
   float w1=smoothstep(.10,.0,A.r)*.8,w2=smoothstep(.20,.04,B.r)*fa,w3=smoothstep(.22,.06,C.r)*fb,bl=step(.5,hh(floor(g*.55)))*fb;vec3 s2=mix(vec3(.085,.088,.10),vec3(.16,.125,.10),B.g)*(.55+.7*C.g)*(.8+.35*bl)*(1.-.5*w2);s2=mix(s2,vec3(.012,.03,.07),sea);
   float nt=1.-day,ld=1.-sea,pu=.75+.5*uBeat;vec3 li=mix(vec3(1.,.55,.20),vec3(.35,.75,1.),smoothstep(.55,.7,A.b))*(w1+w2*.28+w3*.12)*ld;vec2 ci=floor(g*1.3);li+=vec3(1.,.75,.42)*step(.66,hh(ci))*smoothstep(.5,.1,length(fract(g*1.3)-.5))*fb*.8*ld;
   
   for(int j=0;j<3;j++){float f=j==0?.022:j==1?.075:.25,fd=j==0?smoothstep(1500.,300.,fw):j==1?smoothstep(520.,120.,fw):smoothstep(150.,30.,fw);vec2 q2=g*f,id=floor(q2),e=abs(fract(q2)-.5);float h=hh(id+float(j)*17.),px=fw*f*.0016;float ln=smoothstep(.47-px,.5,max(e.x,e.y));li+=(mix(vec3(1.,.58,.24),vec3(.40,.78,1.),step(.78,h))*ln*(.35+.8*h)+vec3(1.,.70,.38)*step(.70,h)*(.10+.30*hh(floor(q2*7.)))*step(e.x,.36)*step(e.y,.36))*fd*ld*(j==0?.9:.7);s2*=1.-.25*ln*fd;}
   li+=vec3(1.,.28,.05)*pow(smoothstep(.60,.90,B.b*.6+C.b*.4),2.)*1.7*ld*(.7+.6*uBass);
   col=s2*(.10+2.0*day)+li*(.22+.95*nt)*pu*smoothstep(3.,16.,a);
   col=mix(col,vec3(.66,.58,.54)*(.05+1.0*day)+vec3(1.,.42,.18)*.22*pow(su,6.)+li*.18*nt,cl*.7);
   float gz=1.-max(-dot(n,d),0.),hz=pow(gz,mix(5.,3.2,smoothstep(0.,30.,a)));vec3 hc=mix(vec3(.16,.30,.72),vec3(1.,.48,.18),pow(su,8.)*.85)*(.22+1.0*day+.7*pow(su,5.));col=mix(col,hc,clamp(hz,0.,.92));col=mix(col,vec3(.70,.82,.91),uDay*smoothstep(2.6,.8,a));}
  else{float H=mix(3.2,5.,smoothstep(0.,40.,a)),den=exp(-max(hm,0.)/H)*(b>0.?.18+.82*exp(-d.y*4.5)*1.:1.);
   vec3 sky=mix(vec3(.055,.13,.42),vec3(.25,.50,1.),smoothstep(.3,1.,den))*(.34+.55*su)+vec3(1.,.42,.13)*pow(su,7.)*exp(-max(d.y,0.)*7.)*1.1;sky*=1.+2.4*smoothstep(1.2,3.2,a)*smoothstep(22.,7.,a);col=sky*den;
   // day: deep blue above, pale at the horizon, small fair weather clouds over the sea. It darkens as the air gets thin
   if(uDay>0.){float up=max(d.y,0.),th=exp(-max(hm,0.)/H);vec3 dc=mix(vec3(.15,.38,.78),vec3(.70,.82,.91),exp(-up*3.6));if(a<1.6&&d.y>.01){vec2 g=d.xz/(d.y+.09);float cn=texture2D(uN,g*.11+uT*.0006).g*.62+texture2D(uN,g*.37+.3).g*.38,cc=smoothstep(.53,.68,cn)*smoothstep(.02,.12,d.y);dc=mix(dc,mix(vec3(.74,.81,.90),vec3(1.),smoothstep(.55,.72,cn)),cc*.85*smoothstep(1.6,.6,a)*smoothstep(.72,.34,d.y));}
    dc+=vec3(1.,.93,.78)*(pow(su,400.)*.8+pow(su,24.)*.16);col=mix(col,dc*min(1.,th*1.25+.02),uDay);}
   vec2 e=vec2(atan(d.x,-d.z)*46.,asin(clamp(d.y,-1.,1.))*46.),i=floor(e);float h=hh(i),r=hh(i+5.5);col+=vec3(.8+.2*r,.88,1.)*step(.86,h)*smoothstep(.16*(.4+r),.0,length(fract(e)-.5-(vec2(hh(i+2.),hh(i+3.))-.5)*.6))*(1.-clamp(den*2.2,0.,1.))*(1.-uWp)*(1.-uDay*smoothstep(14.,5.,a));
   float ab=clamp(hm*.6,0.,1.);col+=(vec3(1.,.95,.85)*smoothstep(.99955,.9998,su)*3.+vec3(1.,.78,.5)*pow(su,900.)*1.1+vec3(1.,.55,.28)*pow(su,60.)*.35)*ab;
   // seen from high up the air lies in skins along the edge of the planet: rust, white, blue, silver night clouds, and the green glow at its top
   if(b<0.&&a>5.){float sk=smoothstep(0.,.35,1.-hm/a),up=sk*smoothstep(5.,13.,a)*(.45+.75*pow(su,3.)),fil=texture2D(uN,vec2(atan(d.x,-d.z)*.9,hm*.012)).g;
    col+=(vec3(1.,.40,.12)*exp(-pow((hm-1.)/1.5,2.))*.55+vec3(.85,.86,.95)*exp(-pow((hm-4.2)/1.8,2.))*.38+vec3(.14,.36,1.)*exp(-pow((hm-9.)/4.5,2.))*.55)*up;
    col+=(vec3(.50,.78,1.)*exp(-pow((hm-21.5)/1.1,2.))*smoothstep(.42,.66,fil)*.75+vec3(.22,1.,.45)*exp(-pow((hm-26.)/1.5,2.))*.42+vec3(.9,.14,.22)*exp(-pow((hm-44.)/9.,2.))*.13)*sk*smoothstep(9.,18.,a);}}
  // city haze, lit from below by the sectors
  if(a<5.){float k=smoothstep(.15,.9,a)*smoothstep(2.9,1.5,a),s=max(abs(d.y),.03),gr=b<0.&&D>0.?1.-exp(-c/(-b+sqrt(max(D,0.)))*.9):1.,tau=k*.55/s*(d.y<0.?gr:.55);col=mix(col,mix(vec3(.34,.22,.17),vec3(1.,.50,.22),pow(su,4.)*.8)*(1.-uDay)+vec3(.74,.83,.91)*uDay,(1.-exp(-tau*.42))*.80);}
  // the cloud deck: a thick layer with a lit top and a glowing belly
  if(a>.35&&a<26.){float vis=smoothstep(.35,1.,a)*smoothstep(26.,11.,a),al=0.;vec3 cc=vec3(0.);bool ab2=a>2.4;for(int j=0;j<5;j++){float fj=float(j)/4.,h=ab2?2.62-.30*fj:2.2+.30*fj,ch=(a-h)*(2.*R+a+h),dd=b*b-ch;float t=ch<0.?-b+sqrt(max(dd,0.)):b<0.&&dd>0.?-b-sqrt(dd):-1.;if(t<=0.||ch<0.&&b<0.&&D>0.)continue;
     vec2 g=(d*t).xz+vec2(0.,-uGo2);float e=smoothstep(520.,60.,t),n=texture2D(uN,g*.0075).g*.62+texture2D(uN,g*.031+.4).g*.30+(texture2D(uN,g*.13).g-.5)*.22*e;float dn=smoothstep(.40+.13*(1.-fj),.60+.10*(1.-fj),n+.03);float hgt=ab2?1.-fj:fj,sh=clamp((n-.42)*3.,0.,1.);
     vec3 lc=ab2?mix(vec3(.16,.20,.36),vec3(.80,.68,.66),.22+.70*sh*(.35+.65*hgt))+vec3(1.,.42,.12)*pow(su,6.)*.38*sh:mix(vec3(.42,.27,.20),vec3(.15,.17,.26),hgt)+vec3(1.,.5,.2)*pow(su,8.)*.4;lc=mix(lc,vec3(.62,.50,.55)+vec3(.5,.18,0.)*pow(su,4.),smoothstep(80.,500.,t)*.75);lc=mix(lc,ab2?mix(vec3(.50,.60,.76),vec3(1.,.99,.97),.25+.75*sh*(.4+.6*hgt)):mix(vec3(.60,.66,.75),vec3(.90,.93,.97),hgt),uDay);
     float w=dn*.62*(1.-al);cc+=lc*w;al+=w;}
   al*=vis;col=col*(1.-al)+cc*vis;}
  // northern lights: curtains hanging in the thin top of the air. The ship climbs up through them
  if(a>9.){float amt=smoothstep(9.,20.,a)*(1.-.55*smoothstep(55.,92.,a))*(1.-uWp)*(1.-uDay),jt=hh(gl_FragCoord.xy+fract(uT)*61.);vec3 au=vec3(0.);for(int j=0;j<9;j++){float fj=(float(j)+jt)/9.,h=26.+30.*fj*fj,ch=(a-h)*(2.*R+a+h),dd=b*b-ch;float t=ch<0.?-b+sqrt(max(dd,0.)):b<0.&&dd>0.?-b-sqrt(dd):-1.;if(t<=0.||ch<0.&&b<0.&&D>0.)continue;
     vec2 g=(d*t).xz+vec2(0.,-uGo2);vec2 wv=vec2(texture2D(uN,g*.0011+uT*.0015).g,texture2D(uN,g*.0011+.5-uT*.0012).g)-.5;float ln=texture2D(uN,(g+wv*150.)*vec2(.0021,.0009)).g,rb=smoothstep(.17,.0,abs(fract(ln*3.2)-.5))*(.45+.9*texture2D(uN,g*.021+vec2(uT*.02,0.)).g);
     au+=mix(vec3(.10,1.,.42),mix(vec3(.25,.45,1.),vec3(.85,.16,.75),fj),smoothstep(.12,.75,fj))*rb*(1.-.65*fj)*exp(-t/520.)*smoothstep(2.,16.,t);}
   col+=au*amt*(.34+.16*uBeat)*(1.-.7*pow(su,2.));}
  // shooting stars burn up in the mesosphere
  if(uDt>0.){for(int j=0;j<6;j++){float f=float(j),tm=uDt*7.4-f*.95-.25,k=tm/.75;if(k<0.||k>1.)continue;vec2 o=vec2(hh(vec2(f,3.))*2.-1.,.25+.75*hh(vec2(f,8.))),v=normalize(vec2(.8-1.6*step(.5,hh(vec2(f,1.))),-.55)),r=q-(o+v*k*.75);float al=dot(r,-v),ac=abs(r.x*v.y-r.y*v.x),L=.34*sin(3.1416*k);if(al>0.&&al<L)col+=mix(vec3(1.),vec3(.35,1.,.6),al/L)*(1.-al/L)*smoothstep(.006,.0,ac)*1.3;}}
  // the orbital ring: it stands in the sky from the pad, and in orbit it runs over the whole planet
  {vec3 N=normalize(vec3(.62,.20,.74));float dn=dot(N,d),t=-N.y*(R+a)/dn;if(t>0.&&(b>=0.||D<=0.||t<c/(-b+sqrt(D)))){vec3 p=d*t+vec3(0.,R+a,0.);float r=length(p),k=(r-(R+200.))/17.;if(k>-.12&&k<1.12){vec3 e=normalize(cross(N,vec3(0.,1.,0.)));float an=atan(dot(p,e),dot(p,cross(N,e)))*R/15.,pz=fwidth(an)*1.2,pk=fwidth(k)*1.2;
    // an open lattice: two rims, a thin rail between them, ribs and one brace in every bay
    float fa=fract(an),bay=step(.5,fract(an*.5)),far=smoothstep(.30,.05,pz);
    #define RL(x,w,px) smoothstep((w)+(px),(w),abs(x))*min(1.,(w)*2.2/max(px,.0001)+.25)
    float rim=max(RL(k-.03,.030,pk),RL(k-.97,.030,pk)),mid=RL(k-.5,.012,pk)*.7,rib=RL(fa-.5,.035,pz)*step(0.,k)*step(k,1.),br=RL(abs(fa-.5)-.5+(bay>.5?k:1.-k)*.5,.018,pz+pk*.5)*step(0.,k)*step(k,1.)*.8;
    float hub=smoothstep(.10,.05,length(vec2((fract(an/9.)-.5)*9.,(k-.5)*1.15))*.22)*far,A=max(max(rim,mid),max(max(rib,br)*far,hub));
    vec3 rc=vec3(.17,.19,.23)*(1.+1.6*su)+vec3(.45,.78,1.)*rim*(.22+.25*uBeat)+vec3(1.,.75,.45)*(hub*.5+smoothstep(.10,.02,length(vec2((fa-.5),(min(k,1.-k)-.03)*1.15)))*far*1.1);
    float hz=exp(-a*.12)*.62*exp(-max(d.y,0.)*1.6);col=mix(col,rc,A*(1.-hz)*(1.-uWp));}}}
  col*=1.-.55*uWp;gl_FragColor=vec4(min(col,vec3(1.4)),1.);}`}),-10);
 const HU1={a:[.62,.645,.70],b:[.055,.06,.08],l:[.25,.72,1],e:[1,.5,.2],t:[.26,.28,.33],sc:1.9,win:.035,seam:.42},[hull,hu]=flMat(HU1,0,{uDay:u.uDay}),[gt]=flMat({a:[.44,.43,.42],b:[.27,.28,.30],l:[1,.55,.2],t:[.60,.20,.09],sc:1.0,win:0,seam:0,lw:0},0,{uDay:u.uDay}),[wh]=flMat({a:[.80,.81,.82],b:[.30,.33,.38],l:[.2,.45,1],t:[.52,.54,.57],sc:.16,win:0,seam:0,lw:0},0,{uDay:u.uDay}),kit=f=>lnSmall(dyKit(f));
 LN.hu=hu;
 // the rocket
 const R=LN.r=new THREE.Group();s.add(R);const st=LN.st=[0,1,2,3].map(()=>{const g=new THREE.Group();R.add(g);return g});
 const bell=(a,x,y,z,r,h)=>{a(cn(r*.42,r),[x,y,z],[0,0,0],[1,h,1],1);a(cn(r*.30,r*.86),[x,y-.04,z],[0,0,0],[1,h,1],3)},band=(a,y,r,h,k)=>a(cy,[0,y,0],[0,0,0],[r,h,r],k);
 const coil=(a,y,r)=>{a(FL3.tor(r,.11,48),[0,y,0],[PI/2,0,0],[1,1,1],2);a(FL3.tor(r+.10,.20,48),[0,y-.3,0],[PI/2,0,0],[1,1,1],1);a(FL3.tor(r+.10,.20,48),[0,y+.3,0],[PI/2,0,0],[1,1,1],1)};
 add(st[0],kit(a=>{a(cn(1.72,1.95),[0,3.2,0],[0,0,0],[1,3.2,1],1);band(a,10.6,1.62,12.6,0);for(const y of[5.4,9.4,13.4])coil(a,y,1.78);a(cn(1.40,1.78),[0,17.4,0],[0,0,0],[1,1.0,1],1);band(a,17.95,1.52,.14,2);ydGreeb(a,1.66,5.4,16.4,90);
  for(let i=0;i<8;i++){const t=i/8*TAU+PI/8;a(FL3.box,[cos(t)*1.72,11,sin(t)*1.72],[0,-t,0],[.16,11.4,.14],i%2?4:2)}
  for(let i=0;i<4;i++){const t=i/4*TAU+PI/4,C=cos(t),S=sin(t);a(FL3.box,[C*2.6,2.6,S*2.6],[0,-t,.42],[2.5,3.6,.14],1);a(FL3.box,[C*3.55,1.6,S*3.55],[0,-t,.42],[.12,3.9,.20],2);bell(a,C*1.05,1.0,S*1.05,.66,1.9)}bell(a,0,.9,0,.66,1.9)}),hull);
 // four side boosters
 LN.bo=[0,1,2,3].map(i=>{const g=new THREE.Group(),t=i/4*TAU;g.userData.t=t;st[0].add(g);add(g,kit(a=>{const x=cos(t)*2.72,z=sin(t)*2.72,B=(y,r,h,k,g2=cy)=>a(g2,[x,y,z],[0,0,0],[r,h,r],k);B(7.4,.80,10.4,0);a(cn(.10,.80),[x,13.9,z],[0,0,0],[1,2.6,1],1);B(12.7,.83,.16,2);B(4.2,.84,.5,1);B(8.4,.83,.4,1);a(FL3.tor(.84,.06,32),[x,6.3,z],[PI/2,0,0],[1,1,1],2);a(cn(.62,.80),[x,1.9,z],[0,0,0],[1,.8,1],1);bell(a,x,.8,z,.56,1.5);
   for(const y of[4.2,11.4])a(FL3.box,[cos(t)*1.95,y,sin(t)*1.95],[0,-t,0],[.8,.3,.5],4);a(FL3.box,[cos(t)*3.55,7.4,sin(t)*3.55],[0,-t,0],[.10,8,.22],4);a(FL3.box,[cos(t)*3.9,2.6,sin(t)*3.9],[0,-t,.3],[1.0,2.2,.10],1)}),hull);return g});
 add(st[1],kit(a=>{a(cn(1.36,1.42),[0,18.8,0],[0,0,0],[1,1.7,1],1);band(a,24.3,1.30,9.4,0);for(const y of[20.6,24.4,27.6])coil(a,y,1.42);a(cn(1.06,1.36),[0,28.95,0],[0,0,0],[1,.5,1],1);ydGreeb(a,1.33,20,28.4,54);for(let i=0;i<3;i++){const t=i/3*TAU;bell(a,cos(t)*.62,18.4,sin(t)*.62,.52,1.6);a(FL3.box,[cos(t)*1.38,24,sin(t)*1.38],[0,-t,0],[.14,8.4,.2],2);a(FL3.sph,[cos(t+1)*1.36,21.9,sin(t+1)*1.36],[0,0,0],[.42,.62,.42],4)}}),hull);
 add(st[2],kit(a=>{a(cn(1.0,1.18),[0,29.8,0],[0,0,0],[1,1.2,1],1);band(a,33,.96,5.3,0);coil(a,31.6,1.06);band(a,35.3,1.0,.18,2);ydGreeb(a,.98,32.2,35,26,.8);for(let i=0;i<4;i++){const t=i/4*TAU;a(FL3.box,[cos(t)*1.55,33.6,sin(t)*1.55],[0,-t,0],[1.1,2.2,.06],4);a(FL3.box,[cos(t)*2.1,33.6,sin(t)*2.1],[0,-t,0],[.06,2.3,.12],2)}bell(a,0,29.5,0,.66,1.6);band(a,35.85,.96,.7,0);a(FL3.tor(.955,.028,56),[0,LNOY+.0,0],[PI/2,0,0],[1,1,1],2);a(cy,[0,LNOY+.02,0],[0,0,0],[.90,.05,.90],1);a(cn(.20,.42),[0,LNOY+.42,0],[0,0,0],[1,.8,1],1);a(cy,[0,LNOY+.84,0],[0,0,0],[.15,.08,.15],2)}),hull);
 // the claw: the skin of the top stage runs on into the hull of the ship and splits into four petals that lie on it. They open to let it go
 LN.claw=[0,1,2,3].map(i=>{const p=new THREE.Group(),t=i/4*TAU;p.position.set(cos(t)*LNC.r,LNC.y,sin(t)*LNC.r);p.rotation.y=-t;st[2].add(p);const q=new THREE.Group();p.add(q);add(q,dyKit(a=>lnPetal(a,t,i%2)),hull);return q});
 // the pad and its tower
 const P=LN.p=new THREE.Group();s.add(P);
 add(P,ydTower(),gt);LN.crane=add(P,ydCrane(),gt);LN.crane.position.set(YDT.x,YDT.n*YDT.h,0);add(P,ydSite(),wh);ydCoast(P,UU);
 LN.arm=[4.6,9.6,13.6,17.2,20.6].map((y,i)=>{const p=new THREE.Group(),L=[3.6,5.0,5.2,5.3,5.3][i];p.position.set(-6.6,y,0);P.add(p);add(p,dyKit(a=>{for(const z of[-.7,.7])for(const v of[0,1.3])a(FL3.box,[L/2,v,z],[0,0,0],[L,.18,.18],0);for(let k=0;k<7;k++)for(const z of[-.7,.7])a(FL3.box,[L*(k+.5)/7,.65,z],[0,0,k%2?.85:-.85],[1.6,.1,.1],0);a(FL3.box,[L/2,0,0],[0,0,0],[L,.08,1.4],1);a(FL3.cyl,[L/2,.5,.95],[0,0,PI/2],[.16,L,.16],4);a(FL3.box,[L-.2,.65,0],[0,0,0],[.6,1.8,1.9],1);a(FL3.box,[L+.12,.65,0],[0,0,0],[.12,1.3,1.4],2);a(FL3.box,[.3,.65,0],[0,0,0],[1.1,2.2,2.2],0)}),gt);return p});
 // in orbit: the shipyard and the platforms that guard it
 const[sm]=flMat({a:[.30,.315,.35],b:[.11,.115,.135],l:[1,.68,.32],e:[.35,.7,1],t:[.13,.15,.21],sc:.62,win:.13,seam:.12}),[s2]=flMat({a:[.34,.36,.41],b:[.13,.14,.17],l:[.3,.75,1],e:[.3,.65,1],t:[.4,.22,.10],sc:.8,win:.05,seam:.3}),[gm]=flMat({a:[.27,.28,.31],b:[.10,.10,.12],l:[1,.24,.12],t:[.20,.21,.25],sc:1,win:.04,seam:.2});
 ydStation(s,[sm,s2]);const gg=ydGun();LN.gun=[[-26,9,-250,1.5,.4],[15,-13,-330,1.7,-.3],[-46,-16,-430,2.2,.2],[30,26,-190,1.2,-.5],[-20,20,-520,1.8,.1]].map(([x,y,z,k,r])=>{const o=add(s,gg,gm);o.scale.setScalar(k);o.userData.p=[x,y,z,r];return o});
 // fire: sheets of light that always face the camera, three of them, and a glow at the nozzles
 const GLW={...MGglow,uniforms:UU},fg=new THREE.PlaneGeometry(2,1,1,24);fg.translate(0,-.5,0);
 LN.fire=add(R,instanced(fg,3,i=>[i],1),mat({...GLW,vertexShader:`attribute float aI;varying vec3 q;uniform float uTh,uVac,uT,uH,uBo;void main(){float s=-position.y,L=(aI<.5?17.:aI<1.5?11.:5.)*uTh*(1.+.12*sin(uT*37.+aI*2.)),w=.74*(aI<.5?1.35+1.9*uBo:aI<1.5?1.05+1.7*uBo:.62)*(1.+s*(aI<.5?1.6:.7)*(1.+uVac*2.5));vec3 A=normalize(mat3(modelMatrix)*vec3(0.,1.,0.)),b=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,p=b-A*s*L,x=normalize(cross(A,cameraPosition-p)+1e-4);p+=x*position.x*w;p.y=max(p.y,-uH-.02);q=vec3(position.x,s,aI);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 q;uniform float uT,uVac,uBeat,uTh;uniform sampler2D uN;vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}void main(){float e=1.-abs(q.x),n=texture2D(uN,vec2(q.x*.5+q.z*.3,q.y*.9-uT*1.9)).g,m=texture2D(uN,vec2(q.x*1.1,q.y*2.4-uT*3.4)).g;float f=pow(e,q.z<.5?1.6:1.1)*smoothstep(1.,.15,q.y+.35*(n-.5))*smoothstep(0.,.03,q.y);
  float dia=.75+.45*pow(.5+.5*cos(q.y*46.-1.),3.)*(1.-uVac);vec3 k=q.z<.5?mix(vec3(1.,.42,.10),hue(q.y*.9+uT*.15),.35):q.z<1.5?vec3(1.,.72,.34):vec3(.85,.93,1.);k=mix(k,vec3(.45,.65,1.),uVac*.65);vec3 c=k*f*(.55+.9*m)*dia*(q.z<.5?.85:1.15)*min(1.,uTh)*(.85+.3*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),6);
 LN.glow=add(R,new THREE.PlaneGeometry(2,2),mat({...GLW,vertexShader:`varying vec2 q;uniform float uTh,uVac;void main(){q=position.xy;vec4 e=viewMatrix*vec4((modelMatrix*vec4(0.,-1.,0.,1.)).xyz,1.);e.xy+=position.xy*(6.6+3.6*uVac)*uTh;gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec2 q;uniform float uTh,uBeat;void main(){float r=length(q);vec3 c=(vec3(1.,.55,.22)*pow(max(0.,1.-r),2.6)*.75+vec3(1.,.9,.75)*exp(-r*r*70.))*min(1.,uTh)*(.85+.3*uBeat);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),5);
 // smoke: rolls out over the ground, and hangs in the air where the rocket has been
 add(s,instanced(new THREE.PlaneGeometry(2,2),150,i=>[i*2.39996,random(),random(),i<84?0:1],4),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:UU,vertexShader:`attribute vec4 aI;varying vec2 q;varying vec4 k;uniform float uS,uH;void main(){q=position.xy;float a,z;vec3 p;
  if(aI.w<.5){a=uS-aI.y*2.6;float r=(3.+11.*aI.z)*(1.-exp(-max(a,0.)*.75))*1.25+1.5;z=1.1+max(a,0.)*.95;p=vec3(cos(aI.x)*r,-uH+z*.45+max(a,0.)*.35,sin(aI.x)*r);}
  else{float te=.9+aI.y*4.6;a=uS-te;z=.9+max(a,0.)*1.5;p=vec3(cos(aI.x)*.9*z*.6,-uH+${(LNA/2).toFixed(1)}*te*te*.72-1.5,sin(aI.x)*.9*z*.6);if(aI.y>.98)a=-1.;}
  if(a<=0.)z=0.;float w=aI.x+a*.25;k=vec4(a,aI.y,aI.w,clamp(1.-(p.y+uH)*0.,0.,1.));vec4 e=viewMatrix*vec4(p,1.);e.xy+=mat2(cos(w),-sin(w),sin(w),cos(w))*position.xy*z;gl_Position=projectionMatrix*e;}`,
 fragmentShader:`varying vec2 q;varying vec4 k;uniform float uT,uTh,uDay;uniform sampler2D uN;void main(){float r=length(q);vec4 n=texture2D(uN,q*.16+k.y*7.),m=texture2D(uN,q*.45+k.y*3.+uT*.01);float al=smoothstep(1.,.25,r+.9*(n.g*.55+m.g*.45-.42))*.62*smoothstep(0.,.35,k.x)*smoothstep(7.,3.5,k.x);float hot=exp(-k.x*(k.z<.5?.55:1.6));
  vec3 c=mix(mix(vec3(.10,.115,.17),vec3(.62,.66,.73),uDay),mix(vec3(.50,.47,.52),vec3(1.32,1.31,1.28),uDay),clamp(.45+q.y*.35+(m.g-.5)*2.2,0.,1.))*.75+vec3(1.,.42,.12)*hot*(.45+.9*m.g)*min(1.,uTh+.1);gl_FragColor=vec4(c*al,al);}`}),4);
 // cloud rushing past: puffs in the air around the rocket, and a veil over everything inside the deck
 LN.puf=add(s,instanced(new THREE.PlaneGeometry(2,2),70,i=>[i*2.39996,random(),random(),random()],4),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,uniforms:UU,vertexShader:`attribute vec4 aI;varying vec2 q;varying float k;uniform float uT,uPf;void main(){q=position.xy;float y=1.-fract(aI.y+uT*(.55+.25*aI.z)),z=2.5+6.*aI.w,r=7.+30.*aI.z;vec4 e=viewMatrix*vec4(cos(aI.x)*r,24.2+(y-.5)*95.,sin(aI.x)*r,1.);k=uPf*smoothstep(.5,.35,abs(y-.5))*smoothstep(3.,12.,-e.z);e.xy+=position.xy*vec2(z,z*1.7);gl_Position=projectionMatrix*e;if(uPf<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec2 q;varying float k;uniform sampler2D uN;uniform float uDay;void main(){float r=length(q),n=texture2D(uN,q*.22+k*.1).g;float al=smoothstep(1.,.1,r+.9*(n-.45))*k*.42;gl_FragColor=vec4(mix(mix(vec3(.40,.36,.44),vec3(.70,.78,.88),uDay),mix(vec3(1.,.86,.78),vec3(1.),uDay),clamp(.5+q.y*.4+(n-.5)*1.5,0.,1.))*al,al);}`}),8);
 LN.mist=add(s,new THREE.PlaneGeometry(2,2),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,depthTest:false,uniforms:UU,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 q;uniform float uMist,uT,uDay;uniform sampler2D uN;void main(){float n=texture2D(uN,q*vec2(.22,.09)+vec2(0.,uT*.55)).g*.6+texture2D(uN,q*vec2(.5,.2)+vec2(.3,uT*1.1)).g*.4,al=clamp(uMist*(.62+(n-.45)*1.9)+max(0.,uMist-.6)*.5,0.,.84);gl_FragColor=vec4(mix(mix(vec3(.44,.40,.46),vec3(.72,.79,.88),uDay),mix(vec3(.96,.84,.78),vec3(1.),uDay),clamp(.45+q.y*.25+(n-.5)*1.8,0.,1.))*al,al);}`}),9);
 // a hard white ring when a stage lets go
 LN.ring=add(R,new THREE.RingGeometry(.80,1,72,1),mat({...GLW,uniforms:{...UU,uA:{value:0}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,0.,position.y,1.);}`,fragmentShader:`varying vec2 q;uniform float uA;void main(){float r=(length(q)-.8)/.2;vec3 c=vec3(.85,.93,1.)*uA*r*r*(1.-smoothstep(.9,1.,r));gl_FragColor=vec4(c,max(c.r,c.b));}`}),7);
 // warp: the stars draw out
 const lg=new THREE.PlaneGeometry(1,2,1,1);lg.translate(.5,0,0);
 LN.str=add(s,instanced(lg,520,i=>[random()*TAU,3+46*random()**1.3,random(),random()],4),mat({...GLW,vertexShader:`attribute vec4 aI;varying vec3 q;uniform float uWp,uT;void main(){float z=150.-mod(aI.z*170.+uT*(40.+220.*uWp),170.),L=(1.+70.*aI.w)*uWp*uWp;vec3 p=cameraPosition+vec3(cos(aI.x)*aI.y,sin(aI.x)*aI.y,-(z+position.x*L));vec3 t=normalize(cross(vec3(0.,0.,1.),cameraPosition-p)+1e-4);p+=t*position.y*(.03+.0010*z);q=vec3(position.xy,aI.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.9999;}`,
 fragmentShader:`varying vec3 q;uniform float uWp;void main(){float e=1.-abs(q.y);vec3 c=mix(vec3(.45,.68,1.),vec3(1.),fract(q.z*31.))*e*pow(1.-q.x,1.3)*1.2*uWp;gl_FragColor=vec4(c,max(c.r,c.b));}`}),1)}

/* Where the skin of the claw lies. z: along the ship, nose negative. th: around it, a quarter turn is up. Up to z=.05 it is the ship's own hull,
   a hair further out; from there it swells into the round of the rocket, which it reaches at LNC.z. */
const LNC={k:1.15,z:2.6,r:.96,y:LNP-1.15*2.6},lnHull=(z,th)=>{const F=FORMS[1],X=clamp((z+1.25)/1.75,.0004)**(1/.55),x=abs(cos(th))*X,a=F.lead(x),v=clamp((z-a)/(F.tail(x)-a)),p=sin(PI*v**.72)**.75,up=sin(th)>=0;let h=F.th(x)*p;if(up&&x<.13)h+=.11*exp2((v-.42)/.13)*(1-x/.13);return[Math.sign(cos(th))*x*F.span,F.y(x)+(up?h:-.6*h)]};
function lnSkin(z,th,off=0){const R=LNC.r/LNC.k,e=mgS((z-.05)/(LNC.z-.05)),w=mgS((z-.30)/1.5),A=lnHull(min(z,.5),th),B=lnHull(min(z,.05),th),o=.034+off,x=lerp(A[0]+cos(th)*o,cos(th)*(R+off),w),y=lerp(B[1]+sin(th)*o,sin(th)*(R+off),e**.8);return V3(x*LNC.k,LNP-z*LNC.k,y*LNC.k)}
function lnPetal(a,t,top){const C=cos(t),S=sin(t),loc=p=>{p.x-=C*LNC.r;p.y-=LNC.y;p.z-=S*LNC.r;return[p.x*C+p.z*S,p.y,-p.x*S+p.z*C]},tip=top?-.10:.02,end=s=>lerp(tip,.56,abs(s)**1.35),hw=PI/4-.018,sp=v=>{const s=v*2-1;return top?s:Math.sign(s)*abs(s)**2.2},k=VSkit(),at=(u,s,off)=>loc(lnSkin(lerp(LNC.z,end(s),u),t+s*hw,off));
 k.grid(40,36,(u,v)=>at(u,sp(v),0),0);k.grid(40,36,(u,v)=>at(u,sp(v),-.035),0);const g=k.end();a(g,[0,0,0],[0,0,0],[1,1,1],0);
 const e=VSkit();e.tube(v=>at(1,v*2-1,.004),()=>.020,56,6,0);a(e.end(),[0,0,0],[0,0,0],[1,1,1],2);
 const f=VSkit();f.tube(u=>at(u*.93+.02,0,.012),u=>.045*(1-u)**.6+.008,30,6,0);for(const s of[-1,1])f.tube(u=>at(u*.80,s*.52,.004),u=>.016,22,5,0);a(f.end(),[0,0,0],[0,0,0],[1,1,1],1);a(FL3.box,[-.05,.12,0],[0,0,0],[.12,.30,.36],1)}

// The rocket is drawn 36 high and shrunk to 21: shorter and slimmer below, but the last piece keeps its size, because it has to fit the ship
const LNOY=36.21,lnY=y=>y>35.5?LNC.y+y-LNOY:y*(LNC.y+35.5-LNOY)/35.5;
function lnSmall(g){const p=g.attributes.position,a=p.array;for(let i=0;i<a.length;i+=3){const k=lerp(1,.80,mgS((35.5-a[i+1])/7));a[i]*=k;a[i+2]*=k;a[i+1]=lnY(a[i+1])}g.computeVertexNormals();return g}

function startLaunch(){if(!R3)return;if(!LN.s)makeLaunch();LN.t=0;LN.on=true;cv.style.transform=glc.style.transform='';G.mode='launch';G.tier=1;LN.s.add(ship);ship.visible=true;$('hud').hidden=$('pads').hidden=true;$('warn').hidden=true;banner.t=0;$('mag').hidden=true;LN.at=performance.now()}
function endLaunch(){if(!LN.on)return;LN.on=false;S3.add(ship);ship.rotation.set(0,0,0);G.mode='play';LN.fl=1;$('hud').hidden=$('pads').hidden=false;$('mag').hidden=false;PLC.warp=0;PLC.next=null;PLC.now='deep';PLC.quick=1;PLC.wave=0;PLC.warned=0;VW.spd=1;G.boost=max(G.boost,1.4);G.shake=.5;say(`Wave ${G.wave}`,NAMES[(G.wave-1)%NAMES.length]);hud()}
const LNSAY=[[0,''],[LNT.fire,'Ignition'],[LNT.off,'Liftoff'],[LNT.maxq,'Maximum pressure'],[LNT.maxq+1.6,'Full power'],[LNT.boost,'Boosters away'],[LNT.sep1,'Stage one away'],[LNT.sep2,'Stage two away'],[LNT.sep3,'Ship is free'],[LNT.sep3+1.8,'Orbital shipyard'],[LNT.warp,'Warp']];
function launchFrame(dt){
 const L=LN,u=L.u,t=L.t+=dt,I=TR[trip].v,sm=(a,b)=>mgS((t-a)/(b-a)),H=lnH(t);if(t>=LNT.end)return endLaunch();
 U3.uT.value=T;U3.uBeat.value=M.pulse*(.4+.6*I);U3.uBass.value=M.bass;for(const p of LIT.sp.value)p.w=0;
 // the machine
 L.crane.rotation.y=2.55*sm(.35,LNT.fire-.1);u.uDay.value=1-sm(LNT.cloud+2.4,LNT.boost+1.2);
 const flying=t>LNT.off,pitch=PI/2*(.08*sm(LNT.off+2,LNT.cloud)+.40*sm(LNT.cloud+1,LNT.turn+.4)+.52*sm(LNT.turn+.4,LNT.sep3+.6));
 const c0=cos(pitch),s0=sin(pitch);L.r.rotation.set(-pitch,0,0);L.r.position.set(0,LNP-LNP*c0,LNP*s0); // turns about the ship
 const base=[1.0,18.0,29.2].map(lnY),stage=t<LNT.sep1?0:t<LNT.sep2?1:2,since=[LNT.sep1,LNT.sep2,LNT.sep3];
 for(let i=0;i<3;i++){const a=max(0,t-since[i]),g=L.st[i];g.visible=a<4;g.position.set(0,-(a*2.2+a*a*(i<2?4.2:5)),-(i==2?a*a*7:a*a*.6));g.rotation.set(a*(.10+.05*i)*(i%2?1:-1),a*.12,a*.05)}
 L.claw.forEach(q=>q.rotation.z=-1.15*sm(LNT.sep3-.8,LNT.sep3-.05));L.arm.forEach((p,i)=>p.rotation.y=-1.7*sm(LNT.fire-1.5+i*.16,LNT.fire+.3+i*.16));
 LN.bo.forEach((g,i)=>{const a=max(0,t-LNT.boost),q=g.userData.t;g.visible=a<4;g.position.set(cos(q)*a*(2+a*5),-a*a*9,sin(q)*a*(2+a*5));g.rotation.set(-sin(q)*a*.5,0,cos(q)*a*.5*-1)});u.uBo.value=1-sm(LNT.boost-.1,LNT.boost+.15);u.uCf.value=1-sm(LNT.boost-.2,LNT.sep1+.4);
 const burn=t<LNT.fire?0:t<LNT.sep1-.12?1:t<LNT.sep1+.45?0:t<LNT.sep2-.12?.72:t<LNT.sep2+.4?0:t<LNT.sep3-.5?.40:0;u.uTh.value=lerp(u.uTh.value,burn,1-Math.exp(-dt*(burn?5:14)));u.uVac.value=sm(LNT.strat,LNT.turn+1);{const a=lnAlt(t);u.uMist.value=exp2((a-LNDECK)/.62)*(t>LNT.chase?1:0);u.uPf.value=t<LNT.chase?0:.25*sm(LNT.chase+.4,LNT.cloud)*(1-sm(LNT.maxq,LNT.strat+2))+.75*exp2((a-LNDECK)/1.0);u.uDt.value=clamp((t-LNT.meso)/7.4);LN.mist.visible=u.uMist.value>.01;LN.puf.visible=u.uPf.value>.01}
 L.fire.position.y=L.glow.position.y=base[stage]-.3;L.fire.visible=L.glow.visible=u.uTh.value>.01;L.fire.position.z=L.glow.position.z=0;
 {const a=[LNT.sep1,LNT.sep2,LNT.sep3,LNT.maxq].map(x=>t-x).find(x=>x>=0&&x<.8),i=a==null?0:t<LNT.sep1?3:t<LNT.sep2?0:t<LNT.sep3?1:2;L.ring.visible=a!=null;if(a!=null){L.ring.position.y=lnY([18,29.2,36.4,34][i]);L.ring.scale.setScalar((1.5+a*(i==2?3.5:17))*.8);L.ring.material.uniforms.uA.value=(1-a/.8)**1.5}}
 L.p.position.y=-H;L.p.visible=t<LNT.cloud+1.6;u.uH.value=H;u.uS.value=t-LNT.fire;u.uAlt.value=lnAlt(t);u.uGo2.value=t<LNT.turn?0:(t-LNT.turn)**2*.62;const wp=u.uWp.value=sm(LNT.warp-.1,LNT.warp+1.1);L.str.visible=wp>.01;
 // the yard, huge and far off, slides along the horizon
 const yz=-300+52*(t-LNT.sep3);YD.s.visible=t>LNT.sep3-1.2&&wp<.6;YD.s.scale.setScalar(1.25);YD.s.position.set(330,LNP+34,yz);YD.wh.forEach((g,i)=>g.rotation.z=T*(i%2?-.16:.2));for(const o of L.gun){const[x,y,z,r]=o.userData.p;o.visible=t>LNT.sep3-2.6&&wp<.6;o.position.set(x*1.7,LNP+y*1.4,z+76*(t-LNT.sep3)*1.25);o.rotation.set(.12*sin(T*.5+x),r+.35*sin(T*.4+z),0)}
 // the ship on top of it, nose up. Its engine wakes when it is free
 G.v=0;drawShip3(dt,I);const free=sm(LNT.sep3+.1,LNT.sep3+.8);for(const j of ship.jets||[]){j.f.scale.multiplyScalar(max(.001,free*(1+wp*.5)));}
 ship.position.set(0,LNP,-free*.5-wp*wp*.6);ship.rotation.set(PI/2-pitch+.10*free,0,free*sin(t*1.7)*.22);ship.scale.setScalar(1.15);
 // the camera: five shots
 const C=L.cam,up=V3(0,1,0);let p,q,f=55;const HH=glc.clientHeight||1,land=W>HH,k=land?1:1.35;
 if(t>=1&&t<2){const e=t-1;p=V3((land?47:32)-6*e,-H+7+4*e,(land?62:80)-7*e);q=V3(land?-10:-5,land?20:23,0);f=land?54:62}
 else if(t>=2&&t<LNT.fire-.1){const e=t-2;p=V3(6.2-1.1*e,-H+1.2,8.0-1.1*e);q=V3(0,4.6+1.6*e,0);f=land?66:78}
 else if(t<1){const e=t*.6;p=V3(lerp(2.9,1.5,e)*(land?1:.8),LNP+lerp(-2.2,-1.3,e),lerp(6.2,3.9,e)*k);q=V3(lerp(-1.2,-.5,e)*(land?1:.4),LNP+lerp(-.8,1.0,e),0);f=58}
 else if(t<LNT.chase){const e=t-LNT.fire;p=V3(15*(land?1:.62),-H+1.8,25*k);q=V3(land?-2.2:-1.4,lerp(11.5,7,mgS((e-.6)/2)),0);f=lerp(70,56,mgS(e/3))+(land?0:6)}
 else if(t>=LNT.cloud&&t<LNT.strat){const e=mgS((t-LNT.cloud)/(LNT.strat-LNT.cloud));p=V3(lerp(12,-9,e)*(land?1:.6),LNP+lerp(-36,-5,e),lerp(33,45,e)*k);q=V3(lerp(-5,3,e)*(land?1:.2),LNP+lerp(-9,-13,e),0);f=60+(land?0:8)}
 else if(t>=LNT.strat&&t<LNT.meso){const e=(t-LNT.strat)/(LNT.meso-LNT.strat);p=V3(lerp(-24,-15,e)*(land?1:.6),LNP+lerp(2,10,e),lerp(37,47,e)*k);q=V3(lerp(5,2,e)*(land?1:0),LNP+lerp(-12,-12,e),lerp(2,10,e));f=62+(land?0:8)}
 else if(t<LNT.turn){const e=t<LNT.cloud?(t-LNT.chase)/(LNT.cloud-LNT.chase):(t-LNT.meso)/(LNT.turn-LNT.meso);p=V3(lerp(2.6,1.6,e),LNP+lerp(4.0,3.0,e),lerp(3.4,4.6,e)*k);q=V3(-.3,LNP-4.5,-1.6);up.set(0,.25,-1).normalize();f=62+(land?0:10)}
 else{const e=mgS((t-LNT.turn)/(LNT.sep3+.7-LNT.turn));if(t>LNT.dock&&t<LNT.warp-.25){const g=(t-LNT.dock)/(LNT.warp-LNT.dock),z=lerp(-15,11,g);p=V3(-7.5,LNP+2.4,z);q=V3(4,LNP+1.0,z*.25);f=land?64:80}else{p=V3(lerp(land?19:15,.0,e),LNP+lerp(-1,1.55,e),(lerp(17,5.0,e)-wp*2.9)*k);q=V3(0,LNP+lerp(-9.5,.35,e),lerp(8,-9,e));f=lerp(58,55,e)+wp*wp*48+(land?0:8);if(t>LNT.sep3+.7){const g=mgS((t-LNT.sep3-.7)/2.2)*(1-wp);p.x-=2.6*g;p.y+=.5*g;q.x+=2.6*g}}}
 const sh=(t>LNT.fire&&t<LNT.sep1?(t<LNT.chase?.13:.055+.10*exp2((t-LNT.maxq)/.9)):0)*u.uTh.value+(wp*.05)+max(0,...since.map(x=>t>x&&t<x+.4?.10*(1-(t-x)/.4):0));{const z=sh*(.25+.75*I);p.x+=z*(sin(T*41)+sin(T*67))*.6;p.y+=z*(sin(T*47+1)+sin(T*73))*.6}
 C.up.copy(up);C.position.copy(p);C.lookAt(q);C.fov=f;C.aspect=W/HH;C.updateProjectionMatrix();C.updateMatrixWorld();
 const m=C.matrixWorld.elements,h=Math.tan(f*PI/360);u.uX.value.set(m[0],m[1],m[2]).multiplyScalar(h*C.aspect);u.uY.value.set(m[4],m[5],m[6]).multiplyScalar(h);u.uZ.value.set(-m[8],-m[9],-m[10]);
 R3.render(L.s,C);
 // words: small, at the very top. A white flash ends it
 c.clearRect(0,0,W,HH+2);let w='';for(const[a,n]of LNSAY)if(t>=a&&t<a+3.6)w=n;c.globalAlpha=.9;if(w)txt(w,W/2,land?26:40,land?15:14,'#dfeaff');lnScale(t,land,HH);
 if(t<LNT.fire){const n=3-floor(t),e=t%1,R=min(W,HH)*(land?.115:.15),x=land?W*.80:W/2,y=land?HH*.40:HH*.20,z=1+.55*(1-min(1,e*7))**2;c.globalAlpha=clamp(e*12)*clamp((1-e)*7);c.lineCap='butt';c.lineWidth=R*.05;c.strokeStyle='#7fd8ff44';c.beginPath();c.arc(x,y,R*1.25,0,TAU);c.stroke();c.lineWidth=R*.09;c.strokeStyle='#ffb35a';c.beginPath();c.arc(x,y,R*1.25,-PI/2,-PI/2+TAU*(1-e));c.stroke();txt(n,x,y+R*.06,R*1.45*z,'#f4f9ff')}c.globalAlpha=clamp(t*2)*(t<LNT.warp?.55:0);txt('Tap to skip',W/2,glc.clientHeight-(land?26:44),12,'#aab6d8');c.globalAlpha=1;
 L.fl=clamp((t-LNT.end+.35)/.35);lnFlash(0)}
// How high: a thin scale down the left side with the layers of the air, and the ship climbing it.
function lnScale(t,land,HH){const on=clamp((t-LNT.chase+.6)*2)*clamp((LNT.sep3+3.2-t)*1.5);if(on<=0)return;const km=lnAlt(t)*LNKM,n=LNAIR.length,x=land?34:18,y0=HH*(land?.80:.74),y1=HH*(land?.24:.30),dy=(y0-y1)/(n-.5);let i=0;while(i<n-1&&km>=LNAIR[i+1][0])i++;
 const at=k=>{let j=0;while(j<n-1&&k>=LNAIR[j+1][0])j++;const a=LNAIR[j][0],b=j<n-1?LNAIR[j+1][0]:420;return y0-dy*(j+min(1,(k-a)/(b-a))*(j<n-1?1:.5))},y=at(km);c.save();c.lineCap='round';c.globalAlpha=on*.5;c.lineWidth=2;c.strokeStyle='#8fb4ff';P();c.moveTo(x,y0);c.lineTo(x,y1);c.stroke();c.globalAlpha=on;c.strokeStyle='#ffb35a';c.lineWidth=3;P();c.moveTo(x,y0);c.lineTo(x,y);c.stroke();
 c.textAlign='left';c.textBaseline='middle';c.shadowColor='#000';c.shadowBlur=5;LNAIR.forEach(([a,s],j)=>{const Y=y0-dy*j;c.globalAlpha=on*(j==i?1:.5);P();c.moveTo(x-5,Y);c.lineTo(x+5,Y);c.lineWidth=2;c.strokeStyle=j<=i?'#ffb35a':'#8fb4ff';c.stroke();c.font=`${j==i?700:600} ${land?15:13}px Rajdhani,system-ui,sans-serif`;c.fillStyle=j==i?'#fff':'#c6d4f4';c.fillText(s,x+12,Y-dy*(j<n-1?.5:.25))});
 c.globalAlpha=on;c.fillStyle='#fff';P();c.moveTo(x+1,y-7);c.lineTo(x+6,y+5);c.lineTo(x-4,y+5);c.closePath();c.fill();c.font=`700 ${land?17:15}px Orbitron,system-ui,sans-serif`;c.fillText(`${km<10?km.toFixed(1):Math.round(km)} km`,x-6,y1-(land?20:18));c.restore()}
function lnFlash(dt){if(LN.fl<=0)return;c.globalAlpha=LN.fl**1.5*(TR[trip].v<.5?.35:.9);c.fillStyle='#e9f2ff';c.fillRect(0,0,W,glc.clientHeight+2);c.globalAlpha=1;LN.fl=max(0,LN.fl-dt*1.9)}
addEventListener('pointerdown',e=>{if(LN.on&&performance.now()-LN.at>450){e.preventDefault();endLaunch()}},true);
addEventListener('keydown',e=>{if(LN.on&&!e.repeat&&performance.now()-LN.at>450&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();endLaunch()}},true);
