/* ---------- GORE: glowing blood, yellow to green to blue ----------
   Drops live in road coordinates (angle, height, distance), so they follow every bend.
   When one lands it pours into the fluid on the road (or flattens into a splat on phones that cannot run it). */
const NG=260,GO={mesh:null,i:0,a:new Float32Array(NG),h:new Float32Array(NG),z:new Float32Array(NG),va:new Float32Array(NG),vh:new Float32Array(NG),vz:new Float32Array(NG),r:new Float32Array(NG),t:new Float32Array(NG).fill(9),hit:new Uint8Array(NG),o:null,c:null};
function makeGore(){
 const m=mat({uniforms:common(),vertexShader:`varying vec3 vP;varying vec3 vC;varying vec3 vN;void main(){vC=instanceColor;vec3 q=position;
  if(length(instanceMatrix[1].xyz)<.05){float a=atan(q.z,q.x),f=vC.r*9.+vC.g*17.;q.xz*=.8+.3*sin(a*3.+f)+.42*pow(abs(sin(a*3.5+f*2.)),4.);}
  vec4 p=modelViewMatrix*instanceMatrix*vec4(q,1.);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vP=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vP;varying vec3 vC;varying vec3 vN;${GLSL_LIT}void main(){vec3 n=normalize(vN),v=normalize(-vP);float s=pow(max(dot(reflect(-normalize(vec3(.3,.8,.5)),n),v),0.),18.);gl_FragColor=vec4(vC*(.75+.35*max(n.y,0.)+uBeat*.25)+vC*pow(1.-max(dot(n,v),0.),2.)*.7+s*.8,1.);}`});
 GO.mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,18,4),m,NG);GO.o=new THREE.Object3D();GO.o.rotation.order='ZYX';GO.c=new THREE.Color();GO.mesh.frustumCulled=false;
 for(let i=0;i<NG;i++){GO.mesh.setColorAt(i,GO.c);GO.o.scale.setScalar(0);GO.o.updateMatrix();GO.mesh.setMatrixAt(i,GO.o.matrix)}S3.add(GO.mesh)}
function bleed(u,z,n,power=1,size=1){
 if(!GO.mesh)return;n=Math.round(n*(.4+.6*TR[trip].v));
 for(let k=0;k<n;k++){const i=GO.i=(GO.i+1)%NG,an=random()*TAU,s=rnd(.3,1)*power;
  GO.a[i]=u*SPAN;GO.h[i]=.75;GO.z[i]=DEPTH*max(z,0);GO.va[i]=cos(an)*s*1.25;GO.vh[i]=rnd(2,9)*power;GO.vz[i]=sin(an)*s*9;GO.r[i]=rnd(.045,.165)*size*(random()<.12?1.6:1);GO.t[i]=0;GO.hit[i]=0;
  GO.c.setHSL(gooHue()/360,1,.58);GO.mesh.setColorAt(i,GO.c)}
 GO.mesh.instanceColor.needsUpdate=true;if(n>=9)spatter(u,z,n)}
function drawGore(dt,v){
 if(!GO.mesh)return;const o=GO.o;
 for(let i=0;i<NG;i++){if(GO.t[i]>8)continue;const t=GO.t[i]+=dt;
  if(GO.hit[i]){GO.z[i]-=v*dt}else{GO.vh[i]-=21*dt;GO.a[i]+=GO.va[i]*dt;GO.h[i]+=GO.vh[i]*dt;GO.z[i]+=(GO.vz[i]-v*.35)*dt;if(GO.h[i]<.03&&GO.vh[i]<0){if(FL.on){pour(GO.a[i],GO.z[i],GO.r[i]*1.7,.62,1.6);GO.t[i]=6}else{GO.hit[i]=1;GO.h[i]=.03;GO.r[i]*=1.9}}}
  if(t>5||GO.z[i]<-9||abs(GO.a[i])>1.95){GO.t[i]=9;o.scale.setScalar(0);o.updateMatrix();GO.mesh.setMatrixAt(i,o.matrix);continue}
  const z=GO.z[i],a=GO.a[i],Q=road(a,GO.h[i],z),q=GO.r[i]*clamp((5-t)*1.5)*(GO.hit[i]?1:nearK(z));
  o.position.set(Q[0],Q[1],-z);o.rotation.z=a*LEAN+rollAt(z);
  if(GO.hit[i])o.scale.set(q*1.2,.035,q*1.5);else{const st=1+min(1.4,abs(GO.vh[i])*.12);o.scale.set(q/st**.5,q*st,q/st**.5)}
  o.updateMatrix();GO.mesh.setMatrixAt(i,o.matrix)}
 GO.mesh.instanceMatrix.needsUpdate=true}

/* On the glass: a few drops fly out of the wound straight at the viewer, burst on the screen, and the airflow drags them off: outwards from the point
   the ship flies to, faster the faster it goes, slowed by their own drag. Small, sharp, gone in a moment, and never in the middle. */
const LENS=[];
function spatter(u,z,n){if(G.mode!='play'||z>.85||trip==0)return;const[x,y]=place(u,z,.8),k=min(5,1+floor(n/11)+(random()<.5?1:0));
 for(let i=0;i<k&&LENS.length<22;i++){const a=-PI/2+rnd(-1.95,1.95),e=rnd(.62,.97),ex=cos(a),ey=sin(a),R=min(W/2/max(.05,abs(ex)),H/2/max(.05,abs(ey)))*e;
  LENS.push({x0:x,y0:y,x1:W/2+ex*R,y1:H*.5+ey*R,t:-random()*.12,l:rnd(.20,.38),r:rnd(2.6,7)*(.7+.5*unit)*(random()<.18?1.45:1),h:gooHue(),s:random()*9,v:0,d:0,hit:0,w:rnd(.8,1.3)})}}
function drawLens(dt){if(!LENS.length)return;const X=vx+VW.ox*.4,Y=VW.vy,air=(130+1150*VW.spd)*(G.mode=='pause'?0:1);c.lineCap='round';
 for(const p of LENS){p.t+=G.mode=='pause'?0:dt;if(p.t<0)continue;
  if(!p.hit){const k=p.t/p.l;if(k>=1){p.hit=1;p.t=0;p.x=p.x1;p.y=p.y1;continue}const q=k*k,x=lerp(p.x0,p.x1,q),y=lerp(p.y0,p.y1,q),q2=max(0,k-.045)**2,xb=lerp(p.x0,p.x1,q2),yb=lerp(p.y0,p.y1,q2);c.globalAlpha=1;c.strokeStyle=hs(p.h,100,56);c.lineWidth=max(1,p.r*(.2+.8*q));P();c.moveTo(xb,yb);c.lineTo(x,y);c.stroke();continue}
  // held for a moment by the glass, then the wind wins. Drag grows with the square of its speed
  const go=clamp((p.t-.10)*4),D=hypot(p.x-X,p.y-Y)||1,dx=(p.x-X)/D,dy=(p.y-Y)/D;p.v=max(0,p.v+(air*go*p.w-p.v*abs(p.v)*.0030)*dt);p.x+=dx*p.v*dt;p.y+=dy*p.v*dt;p.d+=p.v*dt;p.r-=dt*(.7+p.v*.010);
  if(p.r<.8||p.t>2.4||p.x<-40||p.y<-40||p.x>W+40||p.y>H+40){p.dead=1;continue}
  const st=1+min(2.6,p.v*.007),r=p.r,A=Math.atan2(dy,dx),im=min(1,p.t*14),L=min(p.d,34+p.v*.10);c.globalAlpha=.92*clamp((2.4-p.t)*3);
  // the wet track it leaves, breaking up into beads
  c.fillStyle=hs(p.h-14,100,42);if(L>3){P();c.moveTo(p.x-dy*r*.42,p.y+dx*r*.42);c.lineTo(p.x-dx*L,p.y-dy*L);c.lineTo(p.x+dy*r*.42,p.y-dx*r*.42);c.fill();for(let i=1;i<4;i++){const q=L*(1+.22*i)+sin(p.s+i)*4,b=r*(.30-.06*i);if(q<p.d+6&&b>.4){P();c.arc(p.x-dx*q+dy*sin(p.s*i)*r*.4,p.y-dy*q-dx*sin(p.s*i)*r*.4,b,0,TAU);c.fill()}}}
  c.save();c.translate(p.x,p.y);c.rotate(A);c.scale(st,1/Math.sqrt(st));const blob=(m)=>{P();for(let i=0;i<=20;i++){const a=i/20*TAU,q=r*m*(.80+.20*sin(a*3+p.s)+.34*im*(1-min(1,p.v/220))*pow4(sin(a*3.5+p.s*2)));i?c.lineTo(cos(a)*q,sin(a)*q):c.moveTo(cos(a)*q,sin(a)*q)}c.closePath()};
  blob(1.12);c.fillStyle=hs(p.h-26,100,24);c.fill();blob(.94);c.fillStyle=hs(p.h,100,54);c.fill();P();c.ellipse(-r*.22,-r*.26,r*.26,r*.15,-.5,0,TAU);c.fillStyle='#fffffbe0';c.fill();c.restore()}
 c.globalAlpha=1;for(let i=LENS.length;i--;)if(LENS[i].dead)LENS.splice(i,1)}
const pow4=x=>{x*=x;return x*x};
