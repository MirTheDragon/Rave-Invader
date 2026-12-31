// Bakes the far clouds of the launch: real light marching through 3D clouds, once, here. cc -O3 -march=native -ffast-math -fopenmp sky.c -lm -o sky; ./sky pano|storm W H
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define N 128
typedef struct{float x,y,z;}V;typedef struct{V c;float r,q;}S;typedef struct{float A,s,w;S*p;int n;float x0,x1,y1,z0,z1;float seed;int storm;}C;
static float *W1,*PN;static unsigned long long rs=88172645463325252ULL;
static float R(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (rs>>40)/16777216.f;}static float RR(float a,float b){return a+(b-a)*R();}
static float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static void mk(){W1=malloc(4*N*N*N);PN=malloc(4*N*N*N);
 // inverted cellular noise, three sizes, tiles
 int F[3]={6,12,24};float wt[3]={.62,.27,.11};memset(W1,0,4*N*N*N);
 for(int o=0;o<3;o++){int f=F[o];V*P=malloc(sizeof(V)*f*f*f);for(int i=0;i<f*f*f;i++)P[i]=(V){R(),R(),R()};
 #pragma omp parallel for
 for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){float X=(x+.5f)*f/N,Y=(y+.5f)*f/N,Z=(z+.5f)*f/N,b=9;int a=X,c=Y,d=Z;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){V q=P[((d+k+f)%f*f+(c+j+f)%f)*f+(a+i+f)%f];float u=a+i+q.x-X,v=c+j+q.y-Y,w=d+k+q.z-Z,t=u*u+v*v+w*w;if(t<b)b=t;}W1[(z*N+y)*N+x]+=wt[o]*(1-cl(sqrtf(b),0,1));}free(P);}
 // smooth noise
 memset(PN,0,4*N*N*N);int G[4]={4,8,16,32};float g[4]={.5,.27,.15,.08};for(int o=0;o<4;o++){int f=G[o];float*P=malloc(4*f*f*f);for(int i=0;i<f*f*f;i++)P[i]=R();
 #pragma omp parallel for
 for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){float X=(float)x*f/N,Y=(float)y*f/N,Z=(float)z*f/N;int a=X,b=Y,c=Z;X-=a;Y-=b;Z-=c;X=X*X*(3-2*X);Y=Y*Y*(3-2*Y);Z=Z*Z*(3-2*Z);
 #define Q(i,j,k) P[((c+k)%f*f+(b+j)%f)*f+(a+i)%f]
 float v=(1-Z)*((1-Y)*((1-X)*Q(0,0,0)+X*Q(1,0,0))+Y*((1-X)*Q(0,1,0)+X*Q(1,1,0)))+Z*((1-Y)*((1-X)*Q(0,0,1)+X*Q(1,0,1))+Y*((1-X)*Q(0,1,1)+X*Q(1,1,1)));PN[(z*N+y)*N+x]+=g[o]*v;}free(P);}}
static inline float tex(const float*T,float x,float y,float z){x=(x-floorf(x))*N;y=(y-floorf(y))*N;z=(z-floorf(z))*N;int a=x,b=y,c=z;x-=a;y-=b;z-=c;a&=N-1;b&=N-1;c&=N-1;int a1=(a+1)&(N-1),b1=(b+1)&(N-1),c1=(c+1)&(N-1);
 #define T3(i,j,k) T[((k)*N+(j))*N+(i)]
 float p=T3(a,b,c)*(1-x)+T3(a1,b,c)*x,q=T3(a,b1,c)*(1-x)+T3(a1,b1,c)*x,r=T3(a,b,c1)*(1-x)+T3(a1,b,c1)*x,s=T3(a,b1,c1)*(1-x)+T3(a1,b1,c1)*x;p+=(q-p)*y;r+=(s-r)*y;return p+(r-p)*z;}
static float dens(const C*c,float x,float y,float z,int fine){if(y<-.12f||y>c->y1||x<c->x0||x>c->x1||z<c->z0||z>c->z1)return 0;float w=c->w,m=-9,sx=c->seed;
 // slow swirl of the coordinates breaks up the balls
 float f1=.34f/w;float ux=(tex(PN,x*f1+sx,y*f1,z*f1)-.5f)*.55f*w,uy=(tex(PN,x*f1+.37f,y*f1+sx,z*f1+.6f)-.5f)*.40f*w;float X=x+ux,Y=y+uy*ss(0,.4f*w,y),Z=z+uy;
 float k=0;for(int i=0;i<c->n;i++){const S*s=c->p+i;float a=X-s->c.x,b=(Y-s->c.y)*s->q,d=Z-s->c.z,t=(s->r-sqrtf(a*a+b*b+d*d))/(.5f*w);if(t>m)m=t;}
 if(m<-.62f)return 0;float hy=y/(c->y1);float n=tex(W1,x*.42f/w*1.6f+sx,y*.42f/w*1.6f,z*.42f/w*1.6f)-.52f;float d=m+n*(c->storm&&y>.70f*c->y1?.45f:.95f);
 if(d<-.3f)return 0;if(fine)d+=(tex(W1,x*1.9f/w,y*1.9f/w+sx,z*1.9f/w)-.52f)*.34f+(tex(W1,x*5.3f/w+sx,y*5.3f/w,z*5.3f/w)-.5f)*.13f;
 if(c->storm){float rr=ss(1.6f,5.6f,fabsf(x-.9f)),an=ss(.70f*c->y1,.80f*c->y1,y);d-=an*rr*(.10f+1.25f*(1-tex(PN,x*.035f,y*.55f+.2f,z*.22f)*1.35f))*.62f;}
 d*=ss(-.02f,.05f,y/w+(tex(PN,x*.9f/w,sx,z*.9f/w)-.5f)*.10f);return cl(d*7.f,0,1)*(c->storm?1-.80f*ss(1.8f,5.f,fabsf(x-.9f))*ss(.68f*c->y1,.8f*c->y1,y):1);}
static V SUN={-.62f,.62f,-.48f};
static float FL;
#pragma omp threadprivate(FL)
static void ray(const C*c,float x,float yb,float yk,float*L,float*A){float fl=0; // y=yb+yk*(z)
 float w=c->w,tr=1,lum=0,ext=c->storm?8.5f:17.f/w;int n=c->storm?150:110;float dz=(c->z1-c->z0)/n;
 float dx=.0f;for(int i=0;i<n&&tr>.008f;i++){float z=c->z0+(i+.5f)*dz,y=yb+yk*z,d=dens(c,x+dx,y,z,1);if(d<=.002f)continue;
  float tau=0,st=.035f*w,p=0;for(int j=0;j<9;j++){p+=st;tau+=dens(c,x+SUN.x*p,y+SUN.y*p,z+SUN.z*p,j<5)*st;st*=1.45f;}tau*=ext;
  float s=.60f*expf(-tau)+.27f*expf(-tau*.28f)+.13f*expf(-tau*.06f);float h=cl(y/c->y1,0,1),ao=dens(c,x,y+.16f*w,z-.10f*w,0)+dens(c,x,y+.05f*w,z-.12f*w,0);float amb=(.22f+.30f*h)*(1-.30f*ao);float pw=1-.45f*expf(-tau*2.4f-d*1.2f)*0;
  float l=s*.80f*pw+amb*.62f,a=expf(-d*ext*dz);lum+=l*tr*(1-a);if(c->storm){float g=0;for(int k=0;k<3;k++){float px[3]={-.5f,.7f,.2f},py[3]={2.0f,3.3f,1.0f},ex=px[k]-x,ey=py[k]-y,ez=-.35f-z,r=sqrtf(ex*ex+ey*ey+ez*ez)+.01f,ta=0;for(int j=1;j<5;j++)ta+=dens(c,x+ex*j*.2f,y+ey*j*.2f,z+ez*j*.2f,0)*r*.2f;g+=expf(-ta*.9f)*(k==1?.8f:1)/(.25f+r*r*.8f);}fl+=g*tr*(1-a);}tr*=a;}
 *L=lum;*A=1-tr;FL=fl;}
static void add(C*c,float x,float y,float z,float r,float q){c->p=realloc(c->p,sizeof(S)*(c->n+1));c->p[c->n++]=(S){{x,y,z},r,q};}
static void box(C*c){c->x0=c->z0=9;c->x1=c->z1=c->y1=-9;for(int i=0;i<c->n;i++){S*s=c->p+i;float m=s->r+.30f*c->w,v=s->r/s->q+.12f*c->w;if(s->c.x-m<c->x0)c->x0=s->c.x-m;if(s->c.x+m>c->x1)c->x1=s->c.x+m;if(s->c.z-m<c->z0)c->z0=s->c.z-m;if(s->c.z+m>c->z1)c->z1=s->c.z+m;if(s->c.y+v>c->y1)c->y1=s->c.y+v;}}
static void cumulus(C*c,float w,float tall){c->w=w;c->n=0;c->p=0;c->seed=R();int t=3+3*R()+(w>1.4f?3:0);float wide=RR(.9f,1.7f);for(int i=0;i<t;i++){float x=RR(-wide,wide)*w*.62f,z=RR(-.5f,.5f)*w,r=RR(.24f,.40f)*w,top=tall*(1-.55f*fabsf(x)/(w*wide))*RR(.55f,1.f);float y=r*.35f;while(y<top){add(c,x,y,z,r,1);for(int k=0;k<2;k++)add(c,x+RR(-1,1)*r*.95f,y+RR(-.1f,.6f)*r,z+RR(-1,.6f)*r*.8f,r*RR(.38f,.62f),1);y+=r*.75f;x+=RR(-.25f,.25f)*w;r*=RR(.74f,.92f);if(r<.09f*w)break;}}box(c);}
int cmp(const void*a,const void*b){float d=((C*)a)->s-((C*)b)->s;return d<0?-1:d>0;}
int main(int ac,char**av){int storm=!strcmp(av[1],"storm"),W=atoi(av[2]),H=atoi(av[3]);mk();rs=ac>4?atoll(av[4])*7919+12345:1234567;for(int i=0;i<20;i++)R();
 float WX=storm?13.6f:40.84f,HY=storm?9.2f:WX*H/W,Y0=storm?0:.35f;C*c=calloc(400,sizeof(C));int n=0;
 if(storm){C*q=c;q->storm=1;q->w=2.1f;q->s=1;q->seed=.31f;q->A=5.6f;for(int i=0;i<26;i++){float t=i/25.f,y=.15f+t*4.7f;float r=1.45f-.35f*t+.12f*sinf(i*2.1f);add(q,.22f*sinf(i*.9f)+.5f*t,y,.3f*cosf(i*1.7f),r,1);if(i%2)add(q,RR(-1.5f,1.5f),y*.85f,RR(-1.4f,-.3f),RR(.55f,.95f),1);}
  for(int i=0;i<9;i++)add(q,RR(-2.9f,3.0f),RR(.25f,1.5f),RR(-1.2f,.6f),RR(.45f,.85f),1);
  add(q,.2f,5.0f,0,1.9f,2.0f);add(q,.5f,5.42f,0,3.7f,6.0f);add(q,2.6f,5.62f,.2f,3.4f,8.5f);add(q,4.3f,5.72f,.3f,2.4f,9.0f);for(int i=0;i<9;i++)add(q,.45f+RR(-1.1f,1.0f),5.70f+RR(0,.35f),RR(-1.0f,.1f),RR(.35f,.62f),1.1f);box(q);q->y1=7.3f;n=1;}
 else{for(int i=0;i<150;i++){C*q=c+n;float u=R();q->s=1.02f+2.9f*u*u*.8f+.9f*u;float big=i<16;if(big)q->s=RR(1.f,1.5f);cumulus(q,big?RR(1.0f,1.9f):RR(.35f,1.05f),big?RR(1.0f,2.7f)*(i%5==1?1.35f:1):RR(.25f,.9f));q->A=i<16?(i+RR(.1f,.9f))/16*WX:R()*WX;n++;}qsort(c,n,sizeof(C),cmp);}
 unsigned char*o=malloc(W*H*3);
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float sl=0,sa=0,sf=0;int AA=2;for(int e=0;e<AA*AA;e++){float X=(i+(e%AA+.5f)/AA)/W*WX,Y=(1-(j+(e/AA+.5f)/AA)/H)*HY+Y0;float L=0,A=0;FL=0;
  for(int k=0;k<n&&A<.99f;k++){C*q=c+k;float dx=X-q->A;if(!storm){if(dx>WX/2)dx-=WX;if(dx<-WX/2)dx+=WX;}float x=dx*q->s;if(x<q->x0||x>q->x1)continue;float ey=.25f,yb=ey+(Y-ey)*q->s-.95f,yk=(Y-ey)/13.f;if(yb+yk*q->z1<-.2f||yb+yk*q->z0>q->y1&&yb+yk*q->z1>q->y1)continue;float l,a;FL=0;ray(q,x,yb,yk,&l,&a);if(a<=0)continue;float hz=storm?1:expf(-(q->s-1)*.34f);l=l*hz+a*(1-hz)*.80f;a*=1;float fa=storm?1:1-.45f*ss(1.8f,4.2f,q->s);L+=(1-A)*l*fa;A+=(1-A)*a*fa;}
  sl+=L;sa+=A;sf+=FL;}
  sa/=4;sl/=4;o[j*W+i]=cl(sa>.004f?sl/sa:0,0,1.25f)/1.25f*255;o[W*H+j*W+i]=cl(sa,0,1)*255;o[2*W*H+j*W+i]=cl(sa>.004f?sf/4/sa*1.1f:0,0,1)*255;}
 fwrite(o,1,W*H*(storm?3:2),stdout);}
