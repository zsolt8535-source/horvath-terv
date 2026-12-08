/* Nyitófilm két fotóból. 1) A házfotó egyben, tiszta közelítéssel (semmi nem torzul).
   2) Amikor már csak az oromfal, a tető és az ég látszik, a kamera az ablak elé fordul.
   3) Átmegy az ablakon a padlásfotóba. A fotó kamerája: forras/kalib.mjs */
(()=>{
const gy=document.documentElement,film=document.getElementById('film'),cv=document.getElementById('vaszon');
const kint=document.querySelector('.kint'),bent=document.querySelector('.bent'),le=document.querySelector('.le'),arny=document.querySelector('.arny');
const kell=new URLSearchParams(location.search);
if(matchMedia('(prefers-reduced-motion:reduce)').matches||kell.has('allo')){gy.classList.add('nyugi');return}
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,depth:true,powerPreference:'high-performance'});
if(!gl||!window.KEPEK){gy.classList.add('nyugi');return}

const P=[2914.96651,-.05797,2.44484,.01167,-3.99746,.21133,-7.39402],W=3.14627,HR=1.06823,HH=2.41358,EV=.12239,OV=.09497;
const CEL=[0,1.548,1.56]; // a középső padlásablak alsó üvege
const forg=(a,b,c)=>{const A=Math.cos(a),B=Math.cos(b),C=Math.cos(c),S=Math.sin(a),T=Math.sin(b),U=Math.sin(c);
 const x=[[B,0,T],[S*T,A,-S*B],[-A*T,S,A*B]];return [[0,1,2].map(j=>C*x[0][j]-U*x[1][j]),[0,1,2].map(j=>U*x[0][j]+C*x[1][j]),x[2]]};
const mul=(R,d)=>R.map(r=>r[0]*d[0]+r[1]*d[1]+r[2]*d[2]);
const vissza=(R,c)=>[0,1,2].map(j=>R[0][j]*c[0]+R[1][j]*c[1]+R[2][j]*c[2]);
const R0=forg(P[1],P[2],P[3]),C0=P.slice(4);
const pont=(u,v,n,k)=>{const d=vissza(R0,[(u-1200)/P[0],(800-v)/P[0],-1]),t=(k-(n[0]*C0[0]+n[1]*C0[1]+n[2]*C0[2]))/(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]);return [0,1,2].map(i=>C0[i]+d[i]*t)};
const legyezo=p=>{const o=[];for(let i=2;i<p.length;i++)o.push(...p[0],...p[i-1],...p[i]);return o};
const sik=(pts,n,k)=>legyezo(pts.map(([u,v])=>pont(u,v,n,k)));
const mk=HH-HR,ms=W/2+EV,tn=[0,ms,-mk],tk=ms*HR+mk*EV; // tetősík: y*ms - z*mk
const ORM=-.0;
const haz=[
 ...sik([[2100,480],[2146,506],[2152,512],[2220,585],[2285,657],[2335,717],[2373,764],[2371,780],[2339,781],[2337,1078],[2190,1078]],[1,0,0],.16),           // toldalék
 ...sik([[1474,292],[1531,252],[1592,300],[1590,352],[1586,400],[1478,410]],[0,0,1],W/2),             // szellőzőtorony
 ...sik([[838,738],[1146,428],[2040,281],[1990,420],[1800,657]],tn,tk),                                // tető
 ...sik([[838,733],[1800,654],[1800,1049],[770,1062],[770,960],[850,905],[880,895],[880,765],[838,757]],[0,0,1],0) // homlokzat
];
const orom=sik([[1797,1062],[1797,692],[1762,694],[1764,650],[2016,268],[2042,276],[2252,735],[2216,745],[2214,1078],[1990,1078],[1950,1062]],[1,0,0],ORM);
const HT=26,hat=legyezo([[-9000,-5200],[12600,-5200],[12600,4200],[-9000,4200]].map(([u,v])=>{const d=vissza(R0,[(u-1200)/P[0]*HT,(800-v)/P[0]*HT,-HT]);return d.map((x,i)=>x+C0[i])}));
const uveg=[[1.112,1.50,1.364,1.80],[1.440,1.463,1.680,1.796],[1.768,1.503,2.014,1.808]];
const RA3=.034,uv3=uveg.flatMap(([a,b,c,d])=>legyezo([[0,b-RA3,a-RA3],[0,b-RA3,c+RA3],[0,d+RA3,c+RA3],[0,d+RA3,a-RA3]])); // ráhagyás az életlen szélnek

const PF=680,PT=.567,PA=.15,PH=[.34,1.60,1.56],RA=forg(PA,Math.PI/2,0);
const mix0=(a,b,k)=>a+(b-a)*k,pad=[],padUv=[],NX=90,NY=68;
{const h=.5,cs=Math.cos(PT),sn=Math.sin(PT);
 const sug=(x,y)=>{const dx=(x-900)/PF,dy=(675-y)/PF;return [dx,sn-dy*cs,cs+dy*sn]}; // oldal, le, előre
 const tal=(x,y)=>{const s=sug(x,y),t=h/s[1];return [s[0]*t,s[2]*t]};
 const g1=tal(560,440),g2=tal(1300,500),ir=[g2[0]-g1[0],g2[1]-g1[1]],l=Math.hypot(...ir),n=[-ir[1]/l,ir[0]/l]; // az eresz vonala
 const e0=n[0]*g1[0]+n[1]*g1[1];
 const mely=(x,y)=>{const s=sug(x,y);const f=s[1]>.02?h/s[1]:60;
  const a=n[0]*s[0]+n[1]*s[2]-s[1];const r=a>.02?(e0-h)/a:60;
  const k=7,z=-Math.log(Math.exp(-k*Math.min(f,6))+Math.exp(-k*Math.min(r,6)))/k;return Math.exp(mix0(Math.log(Math.min(3.2,Math.max(.25,z))),Math.log(1.45),.78))};
 window.__mely=mely;
 const cs2=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=i/NX*1800,y=j/NY*1350,z=mely(x,y),d=vissza(RA,[(x-900)/PF*z,(675-y)/PF*z,-z]);cs2.push([d[0]+PH[0],d[1]+PH[1],d[2]+PH[2],i/NX,j/NY])}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;for(const q of [a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1])pad.push(...cs2[q])}
 var TETO=cs2.slice(NX+1,2*NX+2).map(p=>p.slice(0,3)),ALJA=cs2.slice((NY-1)*(NX+1),NY*(NX+1)).map(p=>p.slice(0,3)); // a padlásfotó felső és alsó széle
 const z=1.25;var LAMPA=vissza(RA,[(243-900)/PF*z,(675-65)/PF*z,-z]).map((v,i)=>v+PH[i]);}

const FEJ=`#version 300 es
precision highp float;
uniform mat3 uR;uniform vec3 uC;uniform vec4 uK;uniform vec2 uV;uniform float uT;`;
const VET=`vec4 vetit(vec3 X){vec3 c=uR*(X-uC);float d=-c.z;return vec4(2.*(uK.y*d+uK.x*c.x)/uV.x-d,d-2.*(uK.z*d-uK.x*c.y)/uV.y,(d*80.004-2.*80.*.004)/(80.-.004),d);}`;
const ZAJ=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float zj(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float szemcse(){return (hs(gl_FragCoord.xy*.37+fract(uT)*7.)-.5)*.022;}`;
const FOTO=`uniform mat3 uR0;uniform vec3 uC0;vec2 foto(vec3 X){vec3 c=uR0*(X-uC0);return vec2(1200.+${P[0].toFixed(3)}*c.x/-c.z,800.-${P[0].toFixed(3)}*c.y/-c.z);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'b');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return {p,u}};
const VS=FEJ+VET+`in vec3 a;in vec2 b;out vec3 X;out vec2 q;void main(){X=a;q=b;gl_Position=vetit(a);}`;
const KULSO=prog(VS,FEJ+FOTO+ZAJ+`in vec3 X;in vec2 q;out vec4 o;uniform sampler2D s;uniform float uX;uniform int uM;
void main(){vec2 p=foto(X);if((uR0*(X-uC0)).z>-.3)p=vec2(1200.,3000.);
 if(uM==0)o=vec4(texture(s,vec2((p.x+600.)/3600.,(p.y+1200.)/2500.)).rgb+szemcse(),1.);
 else{if(X.x<-.004)discard;o=vec4(texture(s,p/vec2(2400.,1600.)).rgb*uX+szemcse(),1.);}}`);
const LAP=prog(FEJ+`in vec3 a;void main(){gl_Position=vec4(a.xy,0.,1.);}`,FEJ+ZAJ+`out vec4 o;uniform sampler2D s;uniform vec4 uLp;uniform float uAl;
void main(){vec2 p=uLp.xy+vec2(gl_FragCoord.x,uV.y-gl_FragCoord.y)*uLp.z;float e=1.;vec2 m=p;
 if(p.x<240.){float u=max(0.,p.x+215.)/455.;m.x=240.*pow(u,1.9);e=mix(.42,1.,smoothstep(-.1,1.,u));}
 if(p.y>1592.){m.y=3184.-p.y;e*=mix(1.,.45,smoothstep(1592.,1860.,p.y));} // a fotó alja alatt tükrözött hó
 vec2 g=vec2(2400.,1600.);vec3 c=textureGrad(s,m/g,vec2(uLp.z,0.)/g,vec2(0.,uLp.z)/g).rgb*e;
 float al=uAl*smoothstep(0.,150.,p.y);o=vec4((c+szemcse())*al,al);}`);
const OROM=prog(VS,FEJ+FOTO+ZAJ+`in vec3 X;in vec2 q;out vec4 o;uniform sampler2D s;uniform float uN,uG,uB,uO,uX;
float doboz(vec2 p,vec4 r,float e){vec2 a=smoothstep(r.xy-e,r.xy+e,p),b=smoothstep(r.zw+e,r.zw-e,p);return a.x*a.y*b.x*b.y;}
float sdb(vec2 p,vec4 r){vec2 d=abs(p-(r.xy+r.zw)*.5)-(r.zw-r.xy)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 spl(vec2 u,float l){vec2 z=vec2(textureSize(s,int(l))),p=u*z-.5,f=fract(p);p-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;
 vec2 a=w0+w1,b=w2+w3,c=(p-.5+w1/a)/z,d=(p+1.5+w3/b)/z;
 return a.y*(a.x*textureLod(s,c,l).rgb+b.x*textureLod(s,vec2(d.x,c.y),l).rgb)+b.y*(a.x*textureLod(s,vec2(c.x,d.y),l).rgb+b.x*textureLod(s,d,l).rgb);}
void main(){vec2 w=X.zy,g=(foto(X)-vec2(1770.,260.))/vec2(500.,820.);
 vec3 c=texture(s,g).rgb;
 if(uB>.001){float l=floor(uB);c=mix(c,mix(spl(g,l),spl(g,l+1.),uB-l),min(1.,uB*2.));}
 c*=uX;
 vec4 A=vec4(${uveg[0]}),B=vec4(${uveg[1]}),C=vec4(${uveg[2]});
 float e=max(fwidth(w.x)*.8,.0006)+uB*.0055;vec4 no=vec4(-1.,-1.,1.,1.)*uB*.0030;
 float uv=max(doboz(w,A+no,e),max(doboz(w,B+no,e),doboz(w,C+no,e)));
 float yk=1.640,rk=.008;float rac=doboz(w,vec4(1.,yk-rk,2.1,yk+rk),e);
 for(int i=0;i<3;i++){vec4 r=i==0?A:(i==1?B:C);float sw=(r.z-r.x)/3.;if(w.x>r.x-.02&&w.x<r.z+.02)for(int k=1;k<3;k++)rac=max(rac,.8*doboz(w,vec4(r.x+sw*float(k)-.0034,yk,r.x+sw*float(k)+.0034,1.82),e));}
 rac=max(rac,.8*doboz(w,vec4(1.,1.7166,2.1,1.7234),e));
 float nyil=uv*(1.-rac);
 float dk=max(0.,min(sdb(w,A),min(sdb(w,B),sdb(w,C))));
 vec3 mel=vec3(1.,.66,.30);
 float lm=dot(c,vec3(.3,.5,.2))/uX;
 vec3 izz=mel*uG*(.44+1.3*min(lm,.5))*mix(1.14,.86,smoothstep(1.5,1.8,w.y));
 float nyt=mix(uv*smoothstep(.66,.46,lm+1.1*(c.b-c.r)/uX),nyil,uN),fed=1.-uO;
 vec3 k=c*(1.+mel*uG*(.24*exp(-dk*26.)+.26*exp(-dk*6.)))+mel*uG*.035*exp(-dk*18.);
 k=mix(k,vec3(.96,.80,.58),.9*uN*uv*rac);k*=mix(vec3(1.),vec3(1.12,1.,.86),uB*.22);
 o=vec4(k*(1.-nyt)+izz*nyt*fed,1.-nyt+nyt*fed);o.rgb+=szemcse()*o.a;}`);
const PADLAS=prog(VS,FEJ+ZAJ+`in vec3 X;in vec2 q;out vec4 o;uniform sampler2D s;uniform vec3 uAr;uniform float uF,uE,uW;
void main(){vec3 c=texture(s,q).rgb;float d=length((q-vec2(.135,.05))*vec2(1.333,1.))*2.35;
 float h=uF+(zj(q*5.)-.5)*.3;
 float be=smoothstep(h,h-1.3,d);be*=be;
 c.g=min(c.g,mix(c.r,c.b,.42));float l0=dot(c,vec3(.3,.5,.2));
 vec3 hid=c*vec3(.17,.20,.30)+vec3(.014,.017,.028);
 vec3 t2=mix(vec3(.80,.88,1.06),vec3(1.13,1.0,.80),smoothstep(.10,.62,l0));
 vec3 mel=c*t2*(.86+.50*smoothstep(.6,2.6,d))*uE;mel=mix(mel,mel*mel*(3.-2.*min(mel,1.)),.35);mel=mel/(1.+.10*mel*mel);
 mel+=vec3(1.,.62,.25)*.10*exp(-d*1.4);
 vec3 r=mix(hid,mel,be);
 vec3 ar=vec3(1.,.66,.30)*(.30+.92*l0);r=mix(r,ar,uW);
 vec2 sz=smoothstep(vec2(0.),vec2(.010),q)*smoothstep(vec2(1.),vec2(.990),q);r=mix(uAr,r,sz.x*sz.y);
 o=vec4(r+szemcse(),1.);}`);
const TOMB=prog(VS,FEJ+`out vec4 o;void main(){o=vec4(0.);}`);
const PEHELY=prog(FEJ+VET+`in vec4 a;uniform float uBox,uD,uKi;uniform vec3 uSz;out float al;out float mg;
void main(){vec3 v=vec3(.10+.10*a.w,-.34-.22*a.w,.06);
 vec3 p=a.xyz*uBox+v*uSz.x;p+=vec3(sin(uT*.5+a.w*40.),.0,cos(uT*.375+a.w*31.))*.05;
 p=uC+mod(p-uC,uBox)-uBox*.5;
 gl_Position=vetit(p);float d=gl_Position.w;
 float m=(.0060+.0080*a.w)*uK.x/d;
 float el=abs(1./max(d,.02)-1./uSz.y)*uSz.z*uK.x*.0085; // mélységélesség
 float ossz=min(m+el,uK.x*.09);mg=m/ossz;
 gl_PointSize=ossz*1.6+1.2*uD;
 al=min(1.,mg*mg*1.2+.03)*smoothstep(.05,.22,d)*smoothstep(uBox*.5,uBox*.36,length(p-uC))*min(1.,m*.9/uD+.25)*uKi;
}`,FEJ+ZAJ+`in float al;in float mg;out vec4 o;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);
 float e=mix(.75,.35,mg);float k=smoothstep(1.,1.-e-.25,r);
 k*=al;o=vec4(vec3(.86,.91,1.)*k,k);}`);
const FENY=prog(FEJ+VET+`in vec3 a;uniform vec3 uP;uniform float uS;out vec2 q;void main(){q=a.xy;vec4 c=vetit(uP);c.xy+=a.xy*uS*2.*uK.x/uV*1.;gl_Position=vec4(c.xy,0.,c.w);if(c.w<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
 FEJ+ZAJ+`in vec2 q;out vec4 o;uniform vec3 uSn;void main(){float r=length(q);float k=pow(max(0.,1.-r),2.6);o=vec4(uSn*k+szemcse()*.4*k,0.);}`);

const puf=(d,s1,s2)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 const st=(s1+(s2||0))*4;gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,s1,gl.FLOAT,false,st,0);if(s2){gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,s2,gl.FLOAT,false,st,s1*4)}return {v,n:d.length/(s1+(s2||0))}};
let mag=7;const vel=()=>{mag=(mag*16807)%2147483647;return mag/2147483647};
const B={hat:puf(hat,3),haz:puf(haz,3),orom:puf(orom,3),uveg:puf(uv3,3),pad:puf(pad,3,2),
 kozel:puf(Array.from({length:1300*4},vel),4),tavol:puf(Array.from({length:9000*4},vel),4),negy:puf([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3)};
const an=gl.getExtension('EXT_texture_filter_anisotropic');
const kep=n=>new Promise((j,r)=>{const i=new Image();i.onload=()=>{(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,n==='hatter'?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);j(t)})};i.onerror=r;i.src=KEPEK[n]});

const koz=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lagy=x=>{x=koz(x);return x*x*(3-2*x)},lag2=x=>{x=koz(x);return x*x*x*(x*(6*x-15)+10)},mix=(a,b,k)=>a+(b-a)*k;
const D0v=CEL.map((v,i)=>C0[i]-v),D0=Math.hypot(...D0v),i0=D0v.map(v=>v/D0);
const D1=.55,T1=.42,T2=.64,HAT=1.28; // T1: az ablak előtt, T2: bent
const wc=mul(R0,CEL.map((v,i)=>v-C0[i])),xw=1200+P[0]*wc[0]/-wc[2],yw=800-P[0]*wc[1]/-wc[2]; // az ablak helye a fotón
let vw=0,vh=0,VH=0,dpr=1; // vh: a kis képernyő (sávokkal), erre van komponálva; VH: a vászon, sávok nélkül
function kamera(t){
 const ar=vw/vh,allo=ar<.95;
 const w0=allo?1190:2560,h0=w0/ar,al=allo?1440:Math.min(1590,1128+Math.max(0,h0-1300)*.4),ky0=al-h0/2;
 const wr=Math.min(620,590*ar); // ennél szűkebb kivágáson már csak oromfal, tető és ég van
 const pw=allo?Math.min(1800,1350*ar*.97):Math.min(1760,1350*ar*.97),ph=pw/ar,px=allo?Math.max(pw/2+60,560):900,py=allo?675:ph/2+14;
 const fA=PF*vw/pw,fW=allo?1.25*vw:.80*vw;
 const w1=P[0]*vw*D1/(fW*D0),L=Math.log(w0/w1),e0=Math.log(w0/wr)/L,e=t<T1?Math.pow(t/T1,HAT):1,w=w0*Math.exp(-L*e),q=koz((e-e0)/(1-e0));
 let C,R,f,cx,cy,D;
 if(t<T1){
  const g=lag2(q*1.04),m1=-L*(1-e0),l0=Math.log(D0),l1=Math.log(D1);
  D=q>0?Math.exp((2*q**3-3*q*q+1)*l0+(3*q*q-2*q**3)*l1+(q**3-q*q)*m1):D0;f=P[0]*vw*D/(w*D0);
  const d=[mix(i0[0],-1,g),mix(i0[1],0,g),mix(i0[2],0,g)],l=Math.hypot(...d);C=CEL.map((v,i)=>v+d[i]/l*D);
  R=forg(mix(P[1],0,g),mix(P[2],Math.PI/2,g),mix(P[3],0,g));
  const k=60,u=koz((w-wr)/(w0-wr)),kx=-k*Math.log(Math.exp(-(xw-1800)/k)+Math.exp(-(2394-w/2-1800)/k))+1800,ky=yw+(ky0-yw)*u*u;
  const s=vw/w,z=mul(R,CEL.map((v,i)=>v-C[i]));cx=vw/2+(xw-kx)*s*(1-g)-f*z[0]/-z[2];cy=vh/2+(yw-ky)*s*(1-g)+f*z[1]/-z[2]}
 else{const m=HAT*L*D1/T1*(T2-T1),x0=-D1,x1=PH[0],u=koz((t-T1)/(T2-T1)),v1=.10;
  const x=(2*u**3-3*u*u+1)*x0+(u**3-2*u*u+u)*m+(-2*u**3+3*u*u)*x1+(u**3-u*u)*v1;
  const k=lag2((t-T1-.05)/(T2-T1-.03));C=[x,mix(CEL[1],PH[1],k),mix(CEL[2],PH[2],k)];D=Math.abs(x);
  R=forg(mix(0,PA,lag2((t-.51)/.19)),Math.PI/2,0);f=Math.exp(mix(Math.log(fW),Math.log(fA),lag2((t-.47)/.20)));
  const r=lag2((t-.49)/.21);cx=mix(vw/2,vw/2+(900-px)*vw/pw,r);cy=mix(vh/2,vh/2+(675-py)*vw/pw,r)}
 if(t>T2-.02){const k=lagy((t-T2+.02)/(1.02-T2));C=[C[0]+.13*k,C[1]-.012*k,C[2]+(allo?.03:.07)*k]}
 if(t>T1){let y=-1e4;for(const X of TETO){const z=mul(R,X.map((v,i)=>v-C[i]));if(z[2]>-.05)continue;const x=cx+f*z[0]/-z[2];if(x>-vw*.03&&x<vw*1.03)y=Math.max(y,cy-f*z[1]/-z[2])}
  cy-=lag2((t-T1)/.08)*(y>80?y+2:5*Math.log(1+Math.exp((y+2)/5)));
  let a=1e5;for(const X of ALJA){const z=mul(R,X.map((v,i)=>v-C[i]));if(z[2]>-.05)continue;const x=cx+f*z[0]/-z[2];if(x>-vw*.03&&x<vw*1.03)a=Math.min(a,cy-f*z[1]/-z[2])}
  const h=(VH+4)/Math.max(a,vh*.4)-1,n=1+lag2((t-T1)/.08)*(h>.5?h:.02*Math.log(1+Math.exp(h/.02)));f*=n;cx=vw/2+(cx-vw/2)*n;cy*=n}
 return {R,C,f,cx,cy,D,e,q,w,w0,wr,L,t,bel:C[0]>-.02}} // az üveg síkja előtt már csak a belső tér látszik

let T={},cel=0,t=0,elso=true,elozo=0,ido=0,latszik=true,szel=0;
const fixT=kell.has('t')?+kell.get('t'):null;
function meret(){vw=cv.clientWidth;VH=cv.clientHeight;vh=cv.parentElement.clientHeight;dpr=Math.min(devicePixelRatio||1,2);if(vw*VH*dpr*dpr>6.2e6)dpr=Math.sqrt(6.2e6/(vw*VH));
 const a=Math.round(vw*dpr),b=Math.round(VH*dpr);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}}
function rajz(){
 const k=kamera(t),q=k.q;gl.viewport(0,0,cv.width,cv.height);
 const fenyE=mix(.62,1,lagy(t/.24)),uN=lagy((q-.05)/.35),uO=lagy((q-.22)/.42),uX=mix(1,.70,lagy((q-.1)/.9)),uB=3.4*lagy((q-.25)/.80);
 const uF=mix(2.55,5.3,lag2((t-.51)/.34)),uW=1-lag2((t-.36)/.30); // meddig ér a lámpafény; mennyire arany még
 const uAr=[mix(.02,.46,uW),mix(.02,.30,uW),mix(.03,.14,uW)];
 const hasz=p=>{gl.useProgram(p.p);const u=p.u;u.uR&&gl.uniformMatrix3fv(u.uR,true,k.R.flat());u.uC&&gl.uniform3fv(u.uC,k.C);u.uK&&gl.uniform4f(u.uK,k.f*dpr,k.cx*dpr,k.cy*dpr,0);u.uV&&gl.uniform2f(u.uV,cv.width,cv.height);u.uT&&gl.uniform1f(u.uT,ido%(Math.PI*160));
  u.uR0&&gl.uniformMatrix3fv(u.uR0,true,R0.flat());u.uC0&&gl.uniform3fv(u.uC0,C0);u.uL&&gl.uniform3fv(u.uL,LAMPA);u.uF&&gl.uniform1f(u.uF,uF);u.uG&&gl.uniform1f(u.uG,fenyE);u.uN&&gl.uniform1f(u.uN,uN);u.uX&&gl.uniform1f(u.uX,uX);return u};
 const ki=(b,m=gl.TRIANGLES)=>{gl.bindVertexArray(b.v);gl.drawArrays(m,0,b.n)};
 gl.clearColor(...uAr,1);gl.clearStencil(0);gl.depthMask(true);gl.stencilMask(255);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const padlas=()=>{const u=hasz(PADLAS);gl.uniform1f(u.uE,mix(.95,1.16,lag2((t-.51)/.32)));gl.uniform1f(u.uW,uW);gl.uniform3fv(u.uAr,uAr);gl.bindTexture(gl.TEXTURE_2D,T.padlas);ki(B.pad)};
 if(k.bel){gl.disable(gl.STENCIL_TEST);padlas()}
 else{
  if(uO>0){gl.enable(gl.STENCIL_TEST);gl.colorMask(false,false,false,false);gl.depthMask(false);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);hasz(TOMB);ki(B.uveg);
   gl.colorMask(true,true,true,true);gl.depthMask(true);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.stencilFunc(gl.EQUAL,1,255);padlas();gl.stencilFunc(gl.NOTEQUAL,1,255)}
  let u=hasz(KULSO);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.uniform1i(u.uM,0);gl.bindTexture(gl.TEXTURE_2D,T.hatter);ki(B.hat);
  const lap=1-lagy((Math.log(1.5*k.wr)-Math.log(k.w))/Math.log(1.5)); // az egész fotó, amíg a kamera nem fordul
  if(lap<1){gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.bindTexture(gl.TEXTURE_2D,T.haz);gl.uniform1i(u.uM,1);ki(B.haz);gl.depthMask(false);gl.disable(gl.DEPTH_TEST)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(lap>0){u=hasz(LAP);const s=k.w/vw;gl.uniform4f(u.uLp,1200-k.cx*s,800-k.cy*s,s/dpr,0);gl.uniform1f(u.uAl,lap);gl.bindTexture(gl.TEXTURE_2D,T.haz);ki(B.negy)}
  gl.disable(gl.STENCIL_TEST);u=hasz(OROM);gl.uniform1f(u.uO,uO);gl.uniform1f(u.uB,uB);gl.bindTexture(gl.TEXTURE_2D,T.orom);ki(B.orom)
 }
 gl.disable(gl.STENCIL_TEST);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.depthMask(false);
 const feny=(p,m,s)=>{const u=hasz(FENY);gl.uniform3fv(u.uP,p);gl.uniform1f(u.uS,m);gl.uniform3fv(u.uSn,s);ki(B.negy)};
 gl.blendFunc(gl.ONE,gl.ONE);
 if(!k.bel){const g=fenyE*(1-.75*lagy((q-.3)/.7))*lagy(k.D/.5);feny([-.02,1.64,1.56],1.5,[.34*g,.19*g,.06*g])}
 const be=lagy((t-.53)/.10);if(k.bel)feny(LAMPA,.62,[.52*be,.37*be,.19*be]);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const pehely=(b,bx,m,foc,kiE)=>{const u=hasz(PEHELY);gl.uniform1f(u.uBox,bx);gl.uniform1f(u.uD,dpr);gl.uniform1f(u.uKi,kiE);gl.uniform3f(u.uSz,ido*m+40,foc,m);
  const e0=Math.log(k.w0/k.wr)/k.L,n=[0,1,2].map(i=>-(R0[2][i]+k.R[2][i])),l=Math.hypot(...n),e=n.map((v,i)=>2.2*k.L*(-R0[2][i]*Math.min(k.e,e0)+v/l*Math.max(0,k.e-e0)));gl.uniform3f(u.uC,C0[0]+e[0],C0[1]+e[1],C0[2]+e[2]);gl.uniform4f(u.uK,vw*dpr*1.05,cv.width/2,cv.height/2,0);
  ki(b,gl.POINTS)};
 const ho=k.bel?0:1-lagy((q-.06)/.30);if(ho>0){pehely(B.tavol,16,.8,5,ho);pehely(B.kozel,4.4,.9,3.4,ho)}
 const a1=1-lagy((t-.012)/.055),a2=lagy((t-.77)/.09);
 kint.style.opacity=a1.toFixed(3);kint.style.transform=`translate3d(0,${(-koz(t/.14)*vh*.045).toFixed(1)}px,0)`;kint.style.visibility=a1<.004?'hidden':'visible';
 le.style.opacity=a1.toFixed(3);le.style.visibility=a1<.004?'hidden':'visible';
 const fed=ratakar()?1-lagy((scrollY-film.offsetTop-film.offsetHeight+2*vh)/(vh*.24)):1; // a ráúszó gyapot előtt elhalványul a felirat
 bent.style.opacity=(a2*fed).toFixed(3);bent.style.transform=`translate3d(0,${((1-a2)*14).toFixed(1)}px,0)`;arny.style.opacity=lagy((t-.63)/.13).toFixed(3);
}
const ratakar=()=>film.hasAttribute('data-ratakar')?vh:0;
const SI=x=>1/(1+Math.exp(-(x-.335)/.028)),S0=SI(0),S1=SI(1),utem=x=>(x+.11*(SI(x)-S0)/(S1-S0))/1.11;
function hol(){const r=film.offsetHeight-vh-ratakar();return utem(koz((scrollY-film.offsetTop)/Math.max(1,r)))}
function kocka(m){
 requestAnimationFrame(kocka);if(!latszik&&!elso)return;
 const dt=Math.min(64,m-elozo||16);elozo=m;ido+=dt/1000;meret();
 cel=fixT??hol();const k=elso||fixT!==null?1:1-Math.exp(-dt/130);t+=(cel-t)*k;if(Math.abs(cel-t)<1e-5)t=cel;elso=false;
 rajz()}
let ut=0;const all=()=>{ut=0};for(const e of ['wheel','touchstart','keydown','pointerdown'])addEventListener(e,all,{passive:true});
le.addEventListener('click',e=>{e.preventDefault();const y0=scrollY,y1=film.offsetTop+film.offsetHeight-innerHeight-ratakar(),m0=performance.now(),en=ut=m0;
 const lep=m=>{if(ut!==en)return;const u=koz((m-m0)/6500);scrollTo(0,y0+(y1-y0)*(.35*u+.65*lagy(u)));if(u<1)requestAnimationFrame(lep)};requestAnimationFrame(lep)});
new IntersectionObserver(e=>{latszik=e[0].isIntersecting}).observe(film);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gy.classList.remove('kesz');gy.classList.add('nyugi')});
Promise.all(['haz','hatter','orom','padlas'].map(async n=>{T[n]=await kep(n)})).then(()=>{requestAnimationFrame(m=>{meret();for(const x of [.3,.40,.50,.9]){t=x;rajz()}kocka(m);gy.classList.add('kesz')});window.__film={kamera,get t(){return t}}}).catch(e=>{console.error(e);gy.classList.add('nyugi')});
})();
