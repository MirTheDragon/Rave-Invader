/* ---------- THE WORLD EATER ----------
   A war machine the size of a planet, and planets are what it eats. It is met by chance, out in real space, and rarely. It comes in as a closed ball full
   of small spikes, swallows a world on the way, and fights with its mouth. Then it unfolds: the shell opens like a flower round the furnace inside,
   rings of light rise out of it, one more with every stage, and every ring carries more guns. Its spikes are horns: they glow and sound on the beat.
   Four stages, one bar for each. Everything is drawn in the shader; the parts share one function (op) that opens the shell. */
const EA={g:null,R:1,rare:.055,from:6}; // rare: chance that a boss from wave 6 on is this one
const EAV=`uniform float uX,uT,uBeat,uBass,uDy;uniform float uHit[9],uNote[12];
 vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
 // the shell in petals. s.x: the angle of its middle round the mouth, s.y: 0 front row, 1 back row. A front petal folds back over its hinge
 vec3 op(vec3 p,vec2 s,bool dir){float br=.02*uBeat;p=rZ(p,-s.x);if(s.y<.5){vec3 h=vec3(.95,0.,.31);if(!dir)p-=h;float a=uX*1.02+uDy*.9;p=vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));if(!dir)p+=h+vec3(.34*uX+br+uDy*1.6,0.,-.10*uX);}
  else if(!dir)p+=vec3(.20*uX+br+uDy*1.1,0.,-.26*uX-uDy);return rZ(p,s.x);}`;
const EAF=MGN+`varying vec3 vP,vN,vO;varying vec4 vK;uniform float uX,uFire,uDy,uSt;uniform float uBands[32],uHit[9];
 vec3 lit(vec3 n,vec3 v,vec3 al,float sp){vec3 L1=normalize(vec3(-.55,.62,.55)),L2=normalize(vec3(.75,.1,-.35));float d=max(dot(n,L1),0.),b=pow(max(dot(n,L2)*.5+.5,0.),3.);vec3 c=al*(vec3(1.,.86,.70)*d*1.25+vec3(.25,.42,.80)*b*.55+vec3(.055,.06,.085));
  c+=sp*(vec3(1.,.85,.6)*pow(max(dot(reflect(-L1,n),v),0.),22.)*.8+vec3(.45,.65,1.)*pow(1.-max(dot(n,v),0.),3.)*.35);return c;}
 float grit(vec4 a,vec4 b){return .42+.75*a.g*a.g+.45*b.b;}
 // colour that runs through the trenches like current: along the plates, faster on the bass
 vec3 flow(vec3 o,float a,float th){float s=a*2.+th*.55-uT*.11;float w=pow(.5+.5*sin(th*7.+sin(a*25.13)*2.6-uT*2.6),4.);return clamp(abs(fract(s+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.)*(.05+1.1*w*(.45+.8*uBeat)+.10*uBass);}
 vec3 fire(float k){return mix(vec3(.75,.06,.01),mix(vec3(1.,.42,.08),vec3(1.,.92,.70),smoothstep(.55,1.1,k)),smoothstep(.0,.6,k))*k;}`;
function eaterGeo(){const n8=TAU/8,out={};
 // shell: 8 petals in front, 8 behind, each with an outer skin, an inner skin and an edge between them
 {const p=[],S=[],I=[],grid=(nu,nv,f,s,k)=>{const b=p.length/3;for(let j=0;j<=nu;j++)for(let i=0;i<=nv;i++){p.push(...f(j/nu,i/nv));S.push(s[0],s[1],k,i/nv)}for(let j=0;j<nu;j++)for(let i=0;i<nv;i++){const a=b+j*(nv+1)+i,c=a+nv+1;I.push(a,c,a+1,a+1,c,c+1)}};
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a0=(i+r*.5)*n8,g=.012,t0=r?1.30:.44,t1=r?3.05:1.27,at=(t,s,R)=>{const th=lerp(t0,t1,t),w=n8/2-g/max(.15,sin(th)),a=a0+lerp(-w,w,s);return[sin(th)*cos(a)*R,sin(th)*sin(a)*R,cos(th)*R]};
   grid(14,10,(t,s)=>at(t,s,1),[a0,r],0);grid(8,6,(t,s)=>at(t,s,.90),[a0,r],1);for(const e of[0,1]){grid(10,1,(t,q)=>at(t,e,lerp(.9,1,q)),[a0,r],2);grid(1,8,(q,s)=>at(e,s,lerp(.9,1,q)),[a0,r],2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(S,4));g.setIndex(I);out.shell=g}
 // horns: small spikes all over the planet
 {const c=new THREE.ConeGeometry(1,1,7,3);c.translate(0,.5,0);out.horn=instanced(c,236,i=>{const N=236,z=.90-1.86*(i+.5)/N,th=Math.acos(z),a=(i*2.399963)%TAU,r=th<1.285?0:1,k=((Math.round((a-r*.5*n8)/n8)+r*.5)*n8);return[th,a,k,r]},4);const s=new Float32Array(236*2);for(let i=0;i<236;i++){s[i*2]=random();s[i*2+1]=i%9==0?1.75:.7+random()*.55}out.horn.setAttribute('aS',new THREE.InstancedBufferAttribute(s,2))}
 // what stands on the plates: raised armour, blocks, towers, pipes. Each sits in a cell of the pattern on the shell, so the trenches stay open between them
 {const L=[],row=(th)=>th<1.285?0:1;for(let j=2;j<15;j++){const th=(j+.5)/5;if(th<.47||th>2.99||abs(th-1.285)<.09)continue;const r=row(th);for(let i=0;i<24;i++){const a=(i+(r?.5:0))/24*TAU,cw=sin(th)*TAU/24*.5*.80,ch=.1*.80,k=(Math.round((a-r*.5*n8)/n8)+r*.5)*n8,put=(x,y,w,l,h,s,z=0)=>L.push([th+y*ch,a+x*cw/sin(th),k,r,w*cw,h,l*ch,s+z]);
   const m=random();if(m<.62)put(0,0,.96,.96,.022,random()*.9);const z=m<.62?.018:0;
   if(m<.22)for(let q=0;q<4;q++)put(rnd(-.6,.6),rnd(-.6,.6),rnd(.12,.34),rnd(.12,.34),z+rnd(.02,.05),random()*.9);else if(m<.42){put(rnd(-.3,.3),rnd(-.3,.3),.42,.36,z+.045,random()*.9);put(rnd(-.3,.3),rnd(-.3,.3),.16,.16,z+rnd(.08,.13),1+random()*.9)}else if(m<.62)for(const x of[-.55,-.18,.2,.56])put(x,0,.09,.86,z+.024,2+random()*.9);else if(m<.80)for(let q=0;q<5;q++)put(rnd(-.75,.75),rnd(-.75,.75),.1+random()*.14,.1+random()*.3,rnd(.015,.06),random()*1.9)}}
  // the inside of the petals, seen once it has unfolded: ribs across, pipes along, machines between them (height below zero: inwards)
  for(let r0=0;r0<2;r0++)for(let i=0;i<8;i++){const k=(i+r0*.5)*n8,t0=r0?1.36:.50,t1=r0?2.7:1.22;for(let th=t0;th<t1;th+=.105){const w=sin(th)*n8*.42;L.push([th,k,k,r0,w,-.045,.012,.3+random()*.6]);for(let q=0;q<4;q++)if(random()<.75)L.push([th+.05,k+rnd(-.8,.8)*w/sin(th),k,r0,rnd(.012,.045),-rnd(.03,.11),rnd(.012,.034),(random()<.25?1:0)+random()*.95])}for(const s of[-.62,-.2,.24,.66])for(let th=t0+.05;th<t1;th+=.2)L.push([th,k+s*n8*.45,k,r0,.010,-.034,.092,2.5+random()*.45])}
  const b=new THREE.BoxGeometry(2,1,2);b.translate(0,.5,0);out.kit=instanced(b,L.length,i=>L[i].slice(0,4),4);out.kit.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(q=>q.slice(4))),4))}
 // the furnace, its throat, and teeth in three wheels
 {const k=VSkit();k.grid(30,48,(t,s)=>{const th=.42+t*2.7,a=s*TAU;return[sin(th)*cos(a)*.66,sin(th)*sin(a)*.66,cos(th)*.66,s,0]},0);
  k.grid(18,64,(t,s)=>{const a=s*TAU,r=lerp(.44,.13,t**.8),z=lerp(.93,.10,t);return[cos(a)*r,sin(a)*r,z,s,0]},1);k.grid(4,64,(t,s)=>{const a=s*TAU,r=.13*(1-t);return[cos(a)*r,sin(a)*r,.10,s,0]},2);
  k.tube(t=>[cos(t*TAU)*.45,sin(t*TAU)*.45,.90],()=>.030,72,8,3);k.tube(t=>[cos(t*TAU)*.40,sin(t*TAU)*.40,.925],()=>.014,72,6,3);for(let i=0;i<48;i++){const a=i/48*TAU,m=i%4==0;k.tube(t=>[cos(a)*(.395+t*(m?.13:.10)),sin(a)*(.395+t*(m?.13:.10)),.945-t*.03],()=>m?.017:.009,2,4,3,0,i/48)}
  for(let w=0;w<3;w++){const n=[14,12,10][w],R=[.43,.36,.28][w],z=[.90,.72,.50][w],L=[.24,.20,.17][w];for(let i=0;i<n;i++){const a=i/n*TAU;k.tube(t=>[cos(a)*(R-t*L*.86),sin(a)*(R-t*L*.86),z+t*.10-t*t*.05],t=>(.036-.004*w)*(1-t)**.8+.002,7,5,4,w,i/n)}}
  out.core=k.end()}
 // three rings of light and a plain one it always wears
 {const k=VSkit();[[1.30,.030],[1.50,.045],[1.74,.045],[2.0,.05]].forEach(([r,w],i)=>{const seg=140;k.grid(seg,8,(t,s)=>{const a=t*TAU,b=s*TAU,h=(i?.095:.05)*sin(b),q=w*cos(b);return[cos(a)*(r+q),sin(a)*(r+q),h,s,i]},0);
   if(i)for(let j=0;j<24;j++){const a=(j+.5)/24*TAU;k.ball(cos(a)*r,sin(a)*r,0,.040,.040,.075,1,j/24,i,6)}});out.rings=k.end()}
 // a gun: a block, two barrels, a breech that glows
 {const k=VSkit();k.ball(0,0,-.05,.11,.085,.13,0,0,0,8);for(const s of[-1,1]){k.tube(t=>[s*.042,0,.02+t*.44],t=>.026*(t>.86?1.35:1),8,7,0,0,0);k.tube(t=>[s*.042,0,.455+t*.02],t=>.022*(1-t*.5),2,7,1,0,0)}k.tube(t=>[cos(t*TAU)*.115,sin(t*TAU)*.09,-.02],()=>.016,20,5,1,0,0);out.gun=k.end()}
 return out}
// which gun shows from which stage: 4, 10, 18
const EAG=[];for(const[r,i,n,f]of[[1.50,1,4,2],[1.74,2,6,3],[2.0,3,8,4]])for(let j=0;j<n;j++)EAG.push([r,i,(j+.5)/n,f]);
function buildEater(){const G0=EA.g??=eaterGeo(),R=12.4,u={uX:{value:0},uDy:{value:0},uFire:{value:0},uSt:{value:1},uN:CO.u.uN,uE:{value:0},uRg:{value:V3(0,0,0)}},U=()=>({...common(),...u}),obj=new THREE.Group(),body=new THREE.Group();obj.add(body);
 const mesh=(g,o,ro=0)=>{const m=new THREE.Mesh(g,mat({side:THREE.DoubleSide,uniforms:U(),...o}));m.frustumCulled=false;m.renderOrder=ro;body.add(m);return m},V=`varying vec3 vP,vN,vO;varying vec4 vK;`,END=`vec4 e=modelViewMatrix*vec4(p,1.);vP=e.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*e;`;
 const M=[mesh(G0.shell,{vertexShader:EAV+V+`attribute vec4 aK;void main(){vec3 p=position,n=normalize(position);if(aK.z>.5&&aK.z<1.5)n=-n;vO=p;vK=aK;if(aK.z<.5)p*=1.+.006*uBass;p=op(p,aK.xy,false);n=op(n,aK.xy,true);${END}}`,
  fragmentShader:GLSL_LIT+EAF+`void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.&&vK.z>1.5)n=-n;vec3 o=normalize(vO);float th=acos(clamp(o.z,-1.,1.)),a=atan(o.y,o.x)/6.28318;
   // plates in three sizes, trenches between them, and light down in the trenches
   vec2 g1=vec2(a*24.+(vK.y<.5?.5:0.),th*5.),i1=floor(g1),f1=fract(g1);float h1=mh(i1);vec2 g2=vec2(a*24.*3.,th*15.)+h1*7.,i2=floor(g2),f2=fract(g2);float h2=mh(i2+3.);vec2 e1=min(f1,1.-f1)/max(fwidth(g1),1e-4),e2=min(f2,1.-f2)/max(fwidth(g2),1e-4);
   float t1=1.-smoothstep(.8,2.2,min(e1.x,e1.y)),t2=(1.-smoothstep(.4,1.4,min(e2.x,e2.y)))*step(.35,h1);vec4 N=tri(o*1.4,o),N2=tri(o*5.,o);
   vec3 al=mix(vec3(.40,.125,.022),vec3(.115,.115,.13),step(.50,h1));al=mix(al,vec3(.52,.19,.035),step(.88,h2)*.8);al*=grit(N,N2);al=mix(al,vec3(.12,.05,.02),smoothstep(.50,.66,tri(o*vec3(9.,2.5,9.),o).r)*.65);al*=1.-.75*t1-.5*t2;al*=.75+.4*h2;
   vec3 c;if(vK.z<.5){c=lit(normalize(n+(N2.rgb-.5)*.28),v,al,.55+.5*h1);float win=step(.80,h2)*step(.45,h1)*smoothstep(.40,.15,abs(f2.x-.5))*smoothstep(.20,.05,abs(f2.y-.5));c+=vec3(1.,.62,.22)*win*(.35+.65*uBands[int(h2*31.)])*1.1;c+=flow(o,a,th)*(t1*1.0+t2*.22*step(.6,h2));
    c+=vec3(1.,.35,.06)*exp(-max(th-.44,0.)*9.)*(.35+.5*uFire+.2*uBeat);}
   else{vec2 q=vec2(a*48.,th*12.);float rb=smoothstep(.36,.46,abs(fract(q.x)-.5))+smoothstep(.36,.46,abs(fract(q.y)-.5));c=lit(n,v,(vec3(.075,.07,.08)+vec3(.20,.065,.015)*rb)*grit(N,N2),.4)+vec3(1.,.30,.05)*(.03+.10*uX)*(.3+.7*N.g)*(.7+.4*uBeat)*(1.-.5*rb)+flow(o,a,th)*rb*.30;if(vK.z>1.5){float ln=step(.30,abs(fract(th*30.)-.5));c=lit(n,v,vec3(.17,.10,.06)*(.5+.7*ln),.6)+flow(o,a,th)*(1.-ln)*(.35+.7*uX);}}
   c+=vec3(1.)*uHurt*.16*pow(1.-abs(dot(n,v)),1.5)+shotL(vP,n)*.03;if(uDy>0.&&N.b*.6+N2.g*.5<uDy*1.1)discard;gl_FragColor=vec4(min(c,vec3(1.3)),1.);}`}),
 mesh(G0.kit,{vertexShader:EAV+V+`attribute vec4 aI,aS;varying vec3 vL;void main(){vec3 d=vec3(sin(aI.x)*cos(aI.y),sin(aI.x)*sin(aI.y),cos(aI.x)),s=vec3(-sin(aI.y),cos(aI.y),0.),w=cross(s,d);vec3 l=position;float tp=1.-.16*l.y;vec3 p=d*((aS.y<0.?.905:.992)+l.y*aS.y)+(s*l.x*aS.x+w*l.z*aS.z)*tp,n=normalize(d*normal.y*sign(aS.y)+s*normal.x+w*normal.z);
   vO=d;vL=vec3(l.x*aS.x,l.y*aS.y,l.z*aS.z);vK=vec4(aS.w,aI.w,l.y,normal.y);p=op(p,aI.zw,false);n=op(n,aI.zw,true);${END}}`,
  fragmentShader:GLSL_LIT+EAF+`varying vec3 vL;void main(){vec3 n=normalize(vN),v=normalize(-vP),o=normalize(vO);float th=acos(clamp(o.z,-1.,1.)),a=atan(o.y,o.x)/6.28318,k=fract(vK.x),ty=floor(vK.x);vec4 N=tri(o*3.+vL*2.,o),N2=tri(o*9.+vL*6.,o);
   vec3 al=mix(vec3(.36,.11,.02),vec3(.13,.13,.15),step(.36,k));al=mix(al,vec3(.055,.055,.065),step(.80,k));al*=grit(N,N2)*(.72+.42*vK.z);vec2 q=vL.xz*60.;float gr=vK.w>.5?1.-(1.-smoothstep(.03,.10,abs(fract(q.x*.5)-.5)))*.5*step(.5,k):1.;al*=gr;
   vec3 c=lit(normalize(n+(N2.rgb-.5)*.22),v,al,.5+.5*k);float w=step(.5,fract(vL.y*95.))*step(.35,mh(floor(vec2((vL.x+vL.z)*85.,vL.y*95.))+k*31.));if(vK.w<.5&&ty<1.5)c+=vec3(1.,.50,.14)*w*step(.45,k)*(.25+.75*uBands[int(k*31.)])*.9;
   if(ty>.5&&ty<1.5)c+=vec3(1.,.12,.04)*smoothstep(.93,1.,vK.z)*(.3+uBeat);if(ty>1.5)c+=flow(o,a+k*.1,th)*.55*smoothstep(.6,1.,vK.z)*step(.5,k);c+=flow(o,a,th)*.35*(1.-smoothstep(.0,.45,vK.z))*(1.-abs(vK.w));
   c+=vec3(1.)*uHurt*.16*pow(1.-abs(dot(n,v)),1.5)+shotL(vP,n)*.03;if(uDy>0.&&N.b*.6+N2.g*.5<uDy*1.1)discard;gl_FragColor=vec4(min(c,vec3(1.3)),1.);}`}),
 mesh(G0.horn,{vertexShader:EAV+V+`attribute vec4 aI;attribute vec2 aS;void main(){float b=uHit[int(aS.x*5.99)+2]*.55+.45*uBeat;vec3 d=vec3(sin(aI.x)*cos(aI.y),sin(aI.x)*sin(aI.y),cos(aI.x)),s=normalize(cross(d,vec3(.13,.31,.94))),w=cross(s,d);float L=(.125*aS.y)*(1.+.16*b),r=.026*mix(1.,aS.y,.55);vec3 l=position;
   vec3 p=d*(.985+l.y*L)+(s*l.x+w*l.z)*r,n=normalize((s*l.x+w*l.z)*1.6+d*.35);vO=vec3(l.y,aS.x,b);vK=aI;p=op(p,aI.zw,false);n=op(n,aI.zw,true);${END}}`,
  fragmentShader:GLSL_LIT+EAF+`void main(){vec3 n=normalize(vN),v=normalize(-vP);float y=vO.x,b=vO.z,rg=smoothstep(.30,.5,abs(fract(y*5.)-.5));vec3 c=lit(n,v,mix(vec3(.16,.15,.17),vec3(.42,.16,.03),rg*.7),.9);float k=smoothstep(.25,1.,y);c+=mix(vec3(1.,.20,.03),vec3(1.,.80,.42),k)*(k*(.45+2.2*b)+.8*b*(1.-rg));c+=vec3(1.)*uHurt*.2;if(uDy>.75)discard;gl_FragColor=vec4(min(c,vec3(1.35)),1.);}`}),
 mesh(G0.core,{vertexShader:EAV+V+`attribute vec4 aK;uniform float uE;void main(){vec3 p=position,n=normal;vO=p;vK=aK;if(aK.x>3.5){float s=aK.z<.5?1.:aK.z<1.5?-1.4:1.9;float a=uT*.35*s+uE*uT*0.;p=rZ(p,a);n=rZ(n,a);p.xy*=1.+.16*uE+.05*uBeat;}else if(aK.x>.5)p.xy*=1.+.10*uE;p*=1.-uDy*uDy;${END}}`,
  fragmentShader:GLSL_LIT+EAF+`uniform float uE;void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float K=vK.x;vec3 c;
   if(K<.5){vec3 o=normalize(vO);vec4 A=tri(o*1.3+uT*.02,o),B=tri(o*4.-uT*.05,o);float cr=pow(max(0.,1.-abs(A.g-.5)*7.),2.)+.7*pow(max(0.,1.-abs(B.r-.5)*9.),2.);c=lit(n,v,vec3(.10,.085,.09),.5)+fire(cr*(.55+.5*uBeat)+.15*uX+.10*uSt*B.b);}
   else if(K<1.5){float t=vK.y,a=vK.z;float rb=smoothstep(.34,.48,abs(fract(t*9.)-.5)),sp=texture2D(uN,vec2(a*3.+t*.8,t*1.2-uT*.35)).g;c=lit(n,v,vec3(.20,.15,.12)*(1.-.6*rb),.4)+fire(t*t*1.1*(.5+sp)+uFire*(.25+.9*t)*(.6+.8*sp));}
   else if(K<2.5)c=fire(.95+.35*uBeat+.6*uFire);else if(K<3.5)c=lit(n,v,vec3(.34,.13,.03),1.)+vec3(1.,.4,.08)*(.12+.5*uFire+.2*uBeat);
   else{float y=vK.y;c=lit(n,v,vec3(.36,.33,.30),1.2)+vec3(1.,.35,.06)*(.14+.6*uFire)*(1.-.4*vK.w);}
   c+=vec3(1.)*uHurt*.15;gl_FragColor=vec4(min(c,vec3(1.35)),1.);}`}),
 mesh(G0.rings,{vertexShader:EAV+V+`attribute vec4 aK;uniform vec3 uRg;void main(){float i=aK.w,k=i<.5?1.:i<1.5?uRg.x:i<2.5?uRg.y:uRg.z;vec3 p=position,n=normal;vO=vec3(aK.y,aK.z,i);vK=vec4(aK.x,k,atan(p.y,p.x)/6.28318,0.);
   float s=i<.5?.25:i<1.5?.5:i<2.5?-.42:.35;p=rZ(p,uT*s);n=rZ(n,uT*s);float tl=i<.5?1.32:i<1.5?1.05+.18*sin(uT*.4):i<2.5?-.95+.16*sin(uT*.33):.35+.22*sin(uT*.27);p=rX(p,tl);n=rX(n,tl);if(i>1.5&&i<2.5){p=rZ(p,.7);n=rZ(n,.7);}p*=mix(.55,1.,k)*(1.+uDy*.8)*(1.+.012*uBeat);${END}if(k<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:GLSL_LIT+EAF+`void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;float i=vO.z,a=vK.z;vec3 h=i<.5?vec3(1.,.5,.15):i<1.5?vec3(1.,.46,.10):i<2.5?vec3(1.,.16,.12):vec3(.75,.35,1.);vec3 c;
   if(vK.x>.5)c=h*(.7+1.1*uHit[int(vO.x*5.99)+2]);else{float ed=smoothstep(.55,.95,abs(vO.y*2.-1.)),st=step(.28,fract(a*48.))*step(.62,abs(sin(vO.y*6.2832))),bd=uBands[int(abs(fract(a*2.)-.5)*2.*31.)],tr=pow(fract(a*3.-uT*.6*(i<1.5?1.:-1.)),6.);c=lit(n,v,(step(.12,fract(a*24.))*.6+.4)*mix(vec3(.12,.12,.135),vec3(.34,.11,.025),step(.6,mh(vec2(floor(a*24.),i)))),.9);if(i>.5)c+=h*st*(.42+1.4*bd*bd+.45*uBeat+1.5*tr);else c+=h*step(.7,fract(a*60.))*step(.62,abs(sin(vO.y*6.2832)))*.35;}
   if(uDy>.6)discard;gl_FragColor=vec4(min(c,vec3(1.4)),1.);}`})];
 // the guns ride on the rings, and each looks at the ship
 const gs=EAG.map(([r,i,a,f])=>{const g=new THREE.Mesh(G0.gun,mat({side:THREE.DoubleSide,uniforms:{...U(),uG:{value:0}},vertexShader:V+`attribute vec4 aK;void main(){vec3 p=position,n=normal;vO=p;vK=aK;${END}}`,fragmentShader:GLSL_LIT+EAF+`uniform float uG;void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;vec3 c=lit(n,v,vec3(.34,.30,.28),1.1);if(vK.x>.5)c=mix(vec3(1.,.40,.08),vec3(1.,.95,.8),uG)*(.6+.5*uBeat+1.2*uG);else c+=vec3(1.,.5,.15)*uG*.35;c+=vec3(1.)*uHurt*.15;gl_FragColor=vec4(min(c,vec3(1.4)),1.);}`}));g.frustumCulled=false;g.visible=false;body.add(g);return{g,r,i,a,f,k:0,h:0}});
 // the world it eats on the way in, and what is left of it on the way down
 const world=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),mat({uniforms:{...U(),uB:{value:0}},vertexShader:V+EAV+`uniform float uB;uniform sampler2D uN;void main(){vec3 p=position,n=normalize(position);vO=p;vK=vec4(0.);float k=texture2D(uN,p.xy*.35+p.z*.2).g;p+=n*uB*uB*(k*1.6-.2);p.xy*=1.-.7*uB;p.z+=uB*uB*-2.2*(1.-k);${END}}`,
  fragmentShader:GLSL_LIT+EAF+`uniform float uB;void main(){vec3 n=normalize(vN),v=normalize(-vP),o=normalize(vO);vec4 A=tri(o*.8,o),B=tri(o*3.,o);if(B.g*.6+A.b*.5<uB*1.15-.1)discard;float ld=smoothstep(.48,.53,A.g*.7+B.g*.3);vec3 al=mix(vec3(.03,.12,.30),mix(vec3(.10,.24,.08),vec3(.42,.34,.20),B.b),ld);al=mix(al,vec3(.85),smoothstep(.56,.70,tri(o*1.3+vec3(uT*.01),o).b)*.8);
   vec3 c=lit(n,v,al,.3*(1.-ld))+vec3(.3,.6,1.)*pow(1.-max(dot(n,v),0.),3.)*.6;c+=fire(uB*1.5*smoothstep(.12,.0,B.g*.6+A.b*.5-uB*1.15+.1)+uB*.25);gl_FragColor=vec4(min(c,vec3(1.3)),1.);}`}));world.frustumCulled=false;world.visible=false;obj.add(world);
 let x=0,fi=0,lt=T;const rg=[0,0,0],Q=V3(0,0,0);
 return{obj,update(t,b,h,hurt,B){B??={t:9,stage:2,st:[],u:0};const dt=clamp(T-lt,0,.1),st=B.dying?4:B.stage||1,dy=clamp(B.dying||0),ez=k=>1-Math.exp(-dt*k);lt=T;if(B.t<.1){x=0;rg.fill(0);for(const o of gs)o.k=0}
  x=lerp(x,st<2?0:st<3?.62:st<4?.82:1,ez(1.5));const hot=(B.st||[]).some(s=>s.maw&&s.p>.35&&s.p<2.3);fi=lerp(fi,hot?1:B.t>1.2&&B.t<4.4?.8:0,ez(hot?6:2.5));
  u.uX.value=x+(B.shift>0?.05*sin(B.shift*50):0);u.uDy.value=dy;u.uFire.value=fi;u.uE.value=fi;u.uSt.value=st;for(let i=0;i<3;i++){rg[i]=lerp(rg[i],st>=i+2?1:0,ez(1.7));u.uRg.value.setComponent(i,rg[i])}for(const m of M)m.material.uniforms.uHurt.value=hurt;
  const k=R*(1+.02*(M_BASS()))*(!FLAT?.92:1.12);body.scale.setScalar(k);body.rotation.set(.10+.06*sin(t*.4),.16*sin(t*.31)-(B.u||0)*.2,0);M[0].rotation.z=M[1].rotation.z=t*.07;M[2].rotation.z=t*.07;M[3].rotation.z=-t*.05;
  for(const o of gs){const on=st>=o.f;o.k=lerp(o.k,on?1:0,ez(2.2));o.g.visible=o.k>.03&&dy<.6;if(!o.g.visible)continue;const S=[.25,.5,-.42,.35][o.i],tl=[0,1.05+.18*sin(T*.4),-.95+.16*sin(T*.33),.35+.22*sin(T*.27)][o.i],a=o.a*TAU+T*S,r=o.r*lerp(.55,1,rg[o.i-1]);let X=cos(a)*r,Y=sin(a)*r,Z=0;[Y,Z]=[Y*cos(tl)-Z*sin(tl),Y*sin(tl)+Z*cos(tl)];if(o.i==2)[X,Y]=[X*cos(.7)-Y*sin(.7),X*sin(.7)+Y*cos(.7)];
   const s=(B.st||[]).find(s=>s.gun!=null&&s.p>=0&&s.p<1.6&&s.gun%max(1,gs.filter(q=>st>=q.f).length)==gs.indexOf(o));o.h=lerp(o.h,s?s.p<1?.25+.5*s.p:1:0,ez(14));o.g.material.uniforms.uG.value=o.h;o.g.material.uniforms.uHurt.value=hurt;o.g.position.set(X,Y,Z+.06-.08*(s&&s.p>1?1:0));o.g.scale.setScalar(1.25*o.k);o.g.rotation.set(.22,-X*.14+(s?(s.u*3-X)*.06:0),0)}
  // the meal
  {const a=clamp((B.t-.7)/3.2),v=B.t>.5&&B.t<4&&!B.dying;world.visible=v;if(v){const q=a*a*(3-2*a);Q.set(lerp(-19,0,q)*(!FLAT?.7:1),lerp(10,0,q**1.4)+2*sin(q*PI),lerp(22,R*.55,q));world.position.copy(Q);world.scale.setScalar(4.6*(1-.55*mgS((a-.6)/.4)));world.rotation.set(.3,t*.5,.2);world.material.uniforms.uB.value=mgS((a-.52)/.48)}}
 }}}
const M_BASS=()=>M.bass||0;
const eaGun=(B,i,o)=>strike(B,{kind:'beam',tall:1.5,hue:.07,w:.125,warn:2.6,hold:.32,gun:i,...o});
titan({type:'eater',rare:1,name:'The World Eater',line:'It has just had breakfast',h:16,vz:1.3,steady:.8,hw:.62,hp:2.1,stages:4,unfold:{at:2,bar:'p'},escape:112,breed:15,grow:.25,build:buildEater,move:(B,ph)=>sin(ph*PI/28)*.22,
 step(B){if(B.jobs?.length&&G.ph>=B.jobs[0][0])B.jobs.shift()[1]();if(B.stage>1&&B.said!=B.stage&&!(B.shift>0)){B.said=B.stage;say(['','','It unfolds','Another ring','All of its guns'][B.stage],['','','The shell was only the lid','More guns on it','This is what it looks like awake'][B.stage])}},
 atk:[
 {n:'THE FURNACE',run(B,k){const d=G.u>0?1:-1;strike(B,{maw:1,kind:'beam',tall:3.4,hue:.05,u:d*.88,u1:-d*.12,w:.21,warn:3.4,fly:1,hold:2.6});if(B.stage>2)eaGun(B,1,{u:-d*.8,delay:4.2});return 8.5}},
 {n:'CRUMBS',run(B,k){for(let i=0;i<2+(k>.4);i++){const g=clamp(G.u+flip()*rnd(.2,.5),-.75,.75);(B.jobs??=[]).push([G.ph+i*2.4,()=>sendRow([-.8,-.4,0,.4,.8].filter(u=>abs(u-g)>.28).map(u=>['rock',clamp(u+rnd(-.08,.08),-1,1),{sz:rnd(.7,1.1),r:.13,hp:2}]),.95,B.u)])}return 8}},
 {n:'SPIKES',run(B,k){const n=4+Math.round(k);for(let i=0;i<n;i++)eaGun(B,i,{u:i%2?lead(.35):clamp(lane()+flip()*.3,-.92,.92),delay:i*1.3});return 4+n*1.3}},
 {n:'RING SHOCK',from:2,run(B,k){let g=clamp(G.u+flip()*.4,-.65,.65);const n=B.stage>2?3:2;for(let i=0;i<n;i++){strikeWall(B,g,.25,{kind:'wave',hue:[.07,.0,.78][i],tall:2.4,delay:i*2.7,warn:2.7});g=clamp(g+(g>0?-1:1)*rnd(.4,.65),-.7,.7)}return 5+n*2.7}},
 {n:'BROADSIDE',from:2,run(B,k){const d=flip(),n=B.stage+2;for(let i=0;i<n;i++)eaGun(B,i,{u:d*lerp(-.86,.86,i/(n-1)),delay:i*.95,hold:.4});return 5+n}},
 {n:'EVERY GUN IN TIME',from:3,run(B,k){for(let i=0;i<4;i++){const a=i%2?.62:.2;for(const s of[-1,1])eaGun(B,i*2+(s>0),{u:s*a,w:.13,delay:i*2.1,hue:i%2?.0:.08})}return 11}},
 {n:'LAST SUPPER',from:4,run(B,k){const d=G.u>0?1:-1;strike(B,{maw:1,kind:'beam',tall:3.6,hue:.03,u:d*.92,u1:d*.12,w:.22,warn:3.2,hold:2.2});strike(B,{maw:1,kind:'beam',tall:3.6,hue:.09,u:-d*.92,u1:-d*.12,w:.22,delay:4.6,warn:3,hold:2.2});for(let i=0;i<3;i++)eaGun(B,i,{u:lane(),delay:9+i*1.2});return 14}},
 ]});
