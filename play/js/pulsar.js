/* ---------- NEUTRON STAR ----------
   A dead star no bigger than a city, spinning so fast that it looks still. Two lighthouse beams stand on it at a slant and sweep
   the road, one of them on every beat. Around it: the cage of its magnetic field, a wind of hot rings, and the shell of the star it was. */
const PU={o:[],a:0,sp:0};
function makePulsar(){
 const u=PU.u={uP:{value:V3(0,24,-90)},uA:{value:V3(0,1,0)},uX:{value:V3(1,0,0)},uW:{value:0},uF:{value:0},uSpin:{value:0},uCt:CO.u.uCt,uN:CO.u.uN},U={...common(),...u};
 const HD=`uniform vec3 uP,uA,uX;uniform float uW,uF,uSpin,uT,uBeat,uBass;uniform float uBands[32];`,V=`uniform sampler2D uN;`+HD;
 const add=(g,m,ro)=>{const o=add3(g,m);o.renderOrder=ro;o.visible=false;PU.o.push(o);return o};
 // the shell of the old star: torn gas far away on all sides
 const sg=new THREE.SphereGeometry(1,40,24);
 add(sg,mat({side:THREE.BackSide,depthWrite:false,transparent:true,premultipliedAlpha:true,uniforms:U,vertexShader:`varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*vec3(190.,120.,190.)+vec3(0.,10.,-10.),1.);}`,
 fragmentShader:V+`varying vec3 o;vec4 tri(vec3 p,vec3 n){vec3 w=n*n;w*=w;w/=w.x+w.y+w.z;return texture2D(uN,p.yz)*w.x+texture2D(uN,p.zx)*w.y+texture2D(uN,p.xy)*w.z;}
 void main(){vec3 n=normalize(o);vec4 a=tri(n*.62+vec3(0.,uT*.003,0.),n),b=tri(n*1.7+a.g*.5,n);float web=pow(a.b,1.6)*1.1+pow(b.b,2.)*.8,cl=smoothstep(.42,.9,a.g);
  vec3 c=vec3(.80,.16,.10)*web*cl+vec3(.10,.42,.50)*web*(1.-cl)*.8+vec3(.10,.05,.20)*cl*.5;c*=.85*(.8+.3*uBass);c+=vec3(.35,.5,1.)*uF*.03;gl_FragColor=vec4(c*uW,min(1.,max(c.r,max(c.g,c.b))*uW));}`}),-3);
 // the star itself
 add(new THREE.SphereGeometry(1,48,32),mat({uniforms:U,vertexShader:HD+`varying vec3 n,o,w;void main(){n=position;float c=cos(uSpin),s=sin(uSpin);o=vec3(position.x*c-position.z*s,position.y,position.x*s+position.z*c);w=uP+position*6.5*uW;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:V+`varying vec3 n,o,w;void main(){vec3 v=normalize(cameraPosition-w);float mu=max(dot(n,v),0.),pl=pow(abs(dot(n,uA)),18.);vec4 a=texture2D(uN,vec2(atan(o.z,o.x)*.32,o.y*.6));
  float cr=smoothstep(.55,.95,a.b),band=.85+.15*sin(o.y*40.);vec3 c=mix(vec3(.16,.30,.72),vec3(.72,.86,1.),mu*.8+.2*a.r)*band;c+=vec3(.6,.85,1.)*cr*.6+vec3(1.)*pl*1.2+vec3(.45,.7,1.)*pow(1.-mu,2.5)*1.3;gl_FragColor=vec4(c*uW,1.);}`}),-2.6);
 // field lines: a cage of dipole arcs with sparks running along them
 const NL=26,g=new THREE.PlaneGeometry(1,2,48,1);g.translate(.5,0,0);
 add(instanced(g,NL*2,i=>[i%NL/NL*TAU,[1.7,2.7,4.1,6.2][i%4]+(i>=NL?.5:0),random(),i],4),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U,
 vertexShader:`attribute vec4 aI;varying vec3 q;`+HD+`vec3 at(float t){float th=.12+t*2.9,r=6.5*aI.y*pow(sin(th),2.)+1.;vec3 y=normalize(uA),x=normalize(cross(y,vec3(.01,0.,1.))),z=cross(x,y);float a=aI.x+uSpin*.35;return uP+(y*cos(th)+(x*cos(a)+z*sin(a))*sin(th))*r*(1.+.05*uBeat);}
 void main(){float t=position.x;vec3 p=at(t),d=normalize(at(t+.01)-p),b=normalize(cross(d,cameraPosition-p));float D=length(cameraPosition-p);p+=b*position.y*max(.10,D*.0022);q=vec3(t,position.y,aI.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:HD+`varying vec3 q;void main(){float e=1.-abs(q.y),run=pow(fract(q.x*2.-uT*(.6+q.z)+q.z*7.),9.);vec3 c=(mix(vec3(.18,.35,1.),vec3(.7,.3,1.),q.z)*.42+vec3(.8,.95,1.)*run*1.1)*e*sin(q.x*3.1416)*uW*(.55+.5*uBass);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),-2.4);
 // the wind: rings of hot gas round its waist, rolling outwards on the beat
 const rg=new THREE.RingGeometry(.16,1,96,10);
 add(rg,mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U,vertexShader:HD+`varying vec2 q;void main(){q=position.xy;vec3 y=normalize(vec3(.35,1.,.28)),x=normalize(cross(y,vec3(0.,0.,1.))),z=cross(x,y);gl_Position=projectionMatrix*viewMatrix*vec4(uP+(x*position.x+z*position.y)*58.,1.);}`,
 fragmentShader:V+`varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);vec4 n=texture2D(uN,vec2(a*.4775+r*.6-uT*.05,r*1.4-uT*.09));float w=pow(.5+.5*sin(r*34.-uT*7.+n.g*5.),4.);vec3 c=mix(vec3(.55,.8,1.),vec3(.62,.16,.75),smoothstep(.2,.85,r))*(w*.6+n.b*.7)*smoothstep(1.,.35,r)*smoothstep(.16,.24,r)*.62*uW;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),-2.5);
 // the two beams. Each is a long cone seen as a sheet of light that always faces the viewer
 const bg2=new THREE.PlaneGeometry(1,2,40,1);bg2.translate(.5,0,0);
 add(instanced(bg2,6,i=>[i%2?-1:1,floor(i/2)],2),mat({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U,vertexShader:`attribute vec2 aI;varying vec3 q;`+HD+`void main(){float t=position.x*position.x,l=4.+t*230.;vec3 d=uA*aI.x,p=uP+d*l;vec3 b=normalize(cross(d,cameraPosition-p)+vec3(1e-4));float k=aI.y;
  p+=b*position.y*(.7+l*(k<.5?.028:k<1.5?.07:.15));q=vec3(position.x,position.y,k);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:HD+`varying vec3 q;void main(){float e=pow(1.-abs(q.y),q.z<.5?1.2:2.4),n=.75+.25*sin(q.x*q.x*90.-uT*60.);vec3 k=q.z<.5?vec3(.9,.97,1.):q.z<1.5?vec3(.35,.62,1.):vec3(.45,.25,1.);vec3 c=k*e*n*(q.z<.5?.75:.34)*pow(1.-q.x,.8)*smoothstep(0.,.03,q.x)*uW*(1.+.6*uF);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`}),2)}
function drawPulsar(dt,I,w){for(const o of PU.o)o.visible=w>.01;if(w<=.01)return;const u=PU.u,k=w*w*(3-2*w)*max(.03,mgS(arK()*1.1)),q=PLC.q;
 // it comes from far ahead, hangs over the road, and slides off to the side as the road swings round it
 const n=k*(.25+.75*min(1,q*3)),b=bend(80);const x=b[0]*.6+24*sin(q*4.4+.5),y=max(b[1]*.6,-6)+lerp(17,12.5,n),z=-lerp(170,78,n);PU.x=lerp(PU.x??x,x,min(1,dt*1.5));PU.y=lerp(PU.y??y,y,min(1,dt*1.5));{const o=u.uP.value.set(PU.x,PU.y,z);if(!PLC.lv)PLC.sx=PU.x;orbit(o,15)}
 // half a turn on every beat: the axis leans, so that a beam comes down over the road each time
 const f=G.ph-floor(G.ph),ease=f+.10*sin(TAU*f),a=(floor(G.ph)+ease)*PI;PU.sp+=dt*24;u.uSpin.value=PU.sp%TAU;const L=.42;
 const d=V3(-u.uP.value.x*.9,-u.uP.value.y-3,-u.uP.value.z).normalize();u.uA.value.set(sin(a)*cos(L),-sin(L)*cos(a),cos(a)*cos(L)).addScaledVector(d,.0).normalize();
 const hit=Math.exp(-Math.pow((f>.5?f-1:f)*7,2));u.uW.value=k;u.uF.value=hit*I;
 if(G.mode=='play'&&k>.7){const n=floor(G.ph);if(n!=PU.n){PU.n=n;flare(G.u+rnd(-.5,.5),.12,215,3.2*I,.28);flare(rnd(-.8,.8),.4,225,4*I,.3)}}}
