import * as T from 'three'; import { slab, join } from '../watch-dial/dial.js'; import { RIM } from '../watch-glass/rim-lines.js';
const PI = Math.PI, DIRECT = new URLSearchParams(globalThis.location?.search).has('direct');
export const G = {
  n: 1.77, top: 2.48, r: 18.15, bevel: [17.3, 1.2], round: .05, skirt: .6,
  bottom: 1.1, step: [[15.15, 1.1], [14.65, 1.39], [14.4, 1.5]],
  black: [15.15, 17.3], fillet: 15.42, hole: { at: 16.68, r: 1.03, rim: .025, shaft: .62, neck: 1.6, floor: 1.72 }, head: [1.74, 2.4],
  back: { z: -7.35, top: -7.65, r: 14.85, r1: 14.4, under: -6.96 },
  coat: { base: [.0195, .0235, .037], edge: .5, power: 5 }, backCoat: { base: [.0045, .005, .0065], edge: .4 },
};
export const real = z => G.top - (G.top - z) * G.n;
const lathe = (P, seg) => {
  const p = [], n = [], x = []; let o = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const [r0, z0, a0] = P[i], [r1, z1, a1] = P[i + 1], g = Math.atan2(r0 - r1, z1 - z0) + PI / 2 - PI / 2, t = [z0 - z1, r1 - r0], l = Math.hypot(...t) || 1, f = [t[0] / l, t[1] / l], A = P[i][3] || (a0 !== undefined ? [Math.cos(a0), Math.sin(a0)] : f), B = P[i + 1][3] || (a1 !== undefined ? [Math.cos(a1), Math.sin(a1)] : f);
    for (let j = 0; j <= seg; j++) { const w = j / seg * 2 * PI, c = Math.cos(w), s = Math.sin(w); p.push(r0 * c, r0 * s, z0, r1 * c, r1 * s, z1); n.push(A[0] * c, A[0] * s, A[1], B[0] * c, B[0] * s, B[1]); }
    for (let j = 0; j < seg; j++) { const k = o + j * 2; if (r1 > 1e-6) x.push(k, k + 1, k + 3); if (r0 > 1e-6) x.push(k, k + 3, k + 2); } o += (seg + 1) * 2;
  }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); q.setIndex(x); return q;
};
const skin = (pts, R) => {
  const o = []; pts.forEach((p, i) => {
    if (!i || i === pts.length - 1) { const a = pts[i ? i - 1 : 0], b = pts[i ? i : 1]; o.push([p[0], p[1], Math.atan2(b[0] - a[0], a[1] - b[1])]); return; }
    const u = pts[i - 1], v = pts[i + 1], d0 = [p[0] - u[0], p[1] - u[1]], d1 = [v[0] - p[0], v[1] - p[1]], l0 = Math.hypot(...d0), l1 = Math.hypot(...d1), a0 = Math.atan2(d0[0], -d0[1]), a1 = Math.atan2(d1[0], -d1[1]), t = Math.abs(a1 - a0), e = R * Math.tan(t / 2), A = [p[0] - d0[0] / l0 * e, p[1] - d0[1] / l0 * e], c = [A[0] - R * Math.cos(a0) * Math.sign(a0 - a1), A[1] - R * Math.sin(a0) * Math.sign(a0 - a1)];
    for (let k = 0; k <= 6; k++) { const w = a0 + (a1 - a0) * k / 6, s = Math.sign(a0 - a1); o.push([c[0] + s * R * Math.cos(w), c[1] + s * R * Math.sin(w), w]); }
  }); return o;
};
const outer = () => { const [r, z] = G.bevel, o = [[1e-7, G.top, PI / 2], [12.2, G.top, PI / 2]]; for (let i = 0; i <= 20; i++) { const a = i / 20 * PI / 2; o.push([r + (G.r - r) * Math.sin(a), z + (G.top - z) * Math.cos(a), Math.atan2(Math.cos(a) * (G.r - r), Math.sin(a) * (G.top - z))]); } o.push([G.r, G.skirt, 0]); return o; };
const HEAD = `
varying vec3 vGP,vGN;uniform vec3 uCoat;uniform vec2 uEdge;uniform vec4 uMix;uniform float uSide;uniform int uS,uB,uP;uniform sampler2D uRim,uKeep;uniform vec4 uCam,uRow,uRow2;uniform float uKept;uniform sampler2D uPolar;uniform float uPol;
const float W1=${RIM.w}.,PR=${RIM.rows}.,TN=${RIM.turn}.,N=${G.n.toFixed(4)},ZT=${G.top.toFixed(3)},RB0=${G.bevel[0].toFixed(3)},ZB0=${G.bevel[1].toFixed(3)},RW=${G.r.toFixed(3)},ZU=${real(G.bottom).toFixed(4)},RP=${G.black[1].toFixed(3)},RF=${G.fillet.toFixed(3)},R1=${G.step[0][0].toFixed(3)},R2=${G.step[1][0].toFixed(3)},R3=${G.step[2][0].toFixed(3)},Z2=${real(G.step[1][1]).toFixed(4)},Z3=${real(G.step[2][1]).toFixed(4)},RS=${G.hole.at.toFixed(3)},RH=${G.hole.r.toFixed(3)};
vec3 cam3(vec3 d){return normalize((viewMatrix*vec4(d,0.)).xyz);}
vec3 sky(vec3 d,float ro){
#ifdef USE_ENVMAP
vec3 l=textureCubeUV(envMap,envMapRotation*d,ro).rgb;
#else
vec3 l=vec3(.8);
#endif
return l;}
vec3 lin3(vec3 y){y=mix(y/12.92,pow((y+.055)/1.055,vec3(2.4)),step(.0405,y));return mix(y,.55-.45*log(1.-(min(y,vec3(.985))-.55)/.45),step(.55,y));}
vec3 rimRow(float i,float s,float f){return textureLod(uRim,vec2((s*(W1-1.)+.5)/W1,(i*PR+f*(PR-1.)+.5)/(PR*8.)),0.).rgb;}
vec4 rimLines(vec3 p,float rr){if(uCam.w<=0.||rr<RB0-.3)return vec4(0.);vec2 q=p.xy/rr;float W=uCam.w*smoothstep(.45,.68,dot(uCam.xy,q))*smoothstep(RB0-.02,RB0+.05,rr);if(W<=0.)return vec4(0.);
float ph=degrees(asin(clamp(uCam.x*q.y-uCam.y*q.x,-1.,1.))),f=clamp(ph*uCam.z/TN*.5+.5,0.,1.),s=p.z>ZB0?atan((rr-RB0)/(RW-RB0),(p.z-ZB0)/(ZT-ZB0))*${(83 / 127 * 2 / PI).toFixed(5)}:${(83 / 127).toFixed(4)}+(ZB0-p.z)/.9*${(44 / 127).toFixed(4)};
vec3 l=lin3(uRow.y*rimRow(uRow.x,s,f)+uRow.z*rimRow(uRow.x+1.,s,f)+uRow2.y*rimRow(uRow2.x,s,f)+uRow2.z*rimRow(uRow2.x+1.,s,f));
float az=degrees(atan(q.x,q.y)),d=abs(az-60.*floor(az/60.+.5)),w=fwidth(ph)+.12,sh=uRow.w,fs=fwidth(s)+.006,hw=3.28*sqrt(max(0.,1.-pow(clamp((s-sh+.13)/.13,0.,1.),2.5))),hd=(1.-smoothstep(hw-w,hw+w,d))*(1.-smoothstep(sh-fs,sh+fs,s)),sf=(1.-smoothstep(2.2-w,2.2+w,d))*(1.-smoothstep(.91-fs,.91+fs,s));
l=mix(l,mix(l*1.25,l,smoothstep(2.3,3.1,d)),step(sh,s)*step(s,.91));l=mix(l,vec3(.026,.026,.028)*mix(1.5,.8,smoothstep(.0,.9,s)),max(hd,sf));return vec4(l,W);}
const float VA=.7,VB=.92,RI=12.2;float polV(vec3 p,float r){if(r<=RB0)return VA*(r-RI)/(RB0-RI);if(p.z>ZB0)return mix(VA,VB,atan((r-RB0)/(RW-RB0),(p.z-ZB0)/(ZT-ZB0))*.63661977);return VB+(1.-VB)*(ZB0-p.z)/.6;}
float gS,gP,gT,gL,gQ,gH;
float ang(vec3 c){return acos(clamp(c.z,-1.,1.))*57.29578;}
float glow(vec3 d){float q=ang(cam3(d));
float k=smoothstep(22.,40.,q)*(1.-smoothstep(56.,78.,q))*.9+smoothstep(84.,118.,q)*1.15;return mix(.6,.06+1.3*k,uMix.x);}
const vec3 HALF=vec3(.43,.425,.4175);vec3 studio(vec3 d){return (.5*sky(d,.15)+HALF)*glow(d);}
vec3 edge(vec3 d){vec3 c=cam3(d),l=mix(sky(d,.2),vec3(.85),.7);float q=ang(c);
float k=smoothstep(16.,21.,q)*(1.-smoothstep(23.,30.,q))*6.+smoothstep(35.,38.,q)*(1.-smoothstep(39.,44.,q))*2.5+smoothstep(60.,84.,q)*(1.-smoothstep(88.,126.,q))*5.+smoothstep(140.,165.,q)*.03;k*=mix(1.,.07+.5*smoothstep(-.1,.95,dot(normalize(c.xy+1e-4),vec2(.45,.89))),gT)*mix(1.,.45,gL);return l*(.012+k)*vec3(1.01,1.,.99);}
vec3 softDir(vec3 d,vec3 p,out float m){vec3 c=normalize(cam3(d)+uMix.z*(viewMatrix*vec4(p,0.)).xyz*vec3(1.,1.,0.));m=mix(.1,1.,1.-smoothstep(.6,.97,c.z));return normalize((vec4(c,0.)*viewMatrix).xyz);}
vec3 soft(vec3 d,vec3 p){float m;vec3 w=softDir(d,p,m);return sky(w,.3)*m;}
float fres(float c,float n){float g=sqrt(max(0.,n*n-1.+c*c)),a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return min(1.,.5*a*a*(1.+b*b));}
float cone(vec3 p,vec3 d,float r0,float z0,float r1,float z1,float sg){float b=(r1-r0)/(z1-z0),a=r0-b*z0,A=d.x*d.x+d.y*d.y-b*b*d.z*d.z,q=a+b*p.z,B=p.x*d.x+p.y*d.y-q*b*d.z,C=p.x*p.x+p.y*p.y-q*q,D=B*B-A*C;if(D<0.)return 1e6;D=sqrt(D);float t=1e6;vec2 k=vec2(-B-D,-B+D)/A;float lo=min(z0,z1)-2e-4,hi=max(z0,z1)+2e-4;
for(int i=0;i<2;i++){float u=i==0?k.x:k.y,z=p.z+u*d.z;if(u>1e-3&&z>=lo&&z<=hi&&a+b*z>0.&&sg*(dot(p.xy+u*d.xy,d.xy)-b*(a+b*z)*d.z)>0.)t=min(t,u);}return t;}
vec2 sect(vec2 p,out float k){float a=atan(p.x,p.y);k=floor(a/1.0471976+.5);a=k*1.0471976;return RS*vec2(sin(a),cos(a));}
float pin(vec3 p,vec3 d,float wide,out vec3 nn,out float zz){float best=1e6;nn=vec3(0.);zz=0.;float A=dot(d.xy,d.xy);A=max(A,1e-5);
float pk=floor(atan(p.x,p.y)/1.0471976+.5),pd=p.y*d.x-p.x*d.y>0.?1.:-1.;for(int i=0;i<3;i++){float a=(pk+pd*float(i))*1.0471976;vec2 c=RS*vec2(sin(a),cos(a)),q=p.xy-c;float B=dot(q,d.xy),m=dot(q,q)-B*B/A;if(B<0.){float zc=p.z-B/A*d.z,rr=zc<${real(G.hole.neck).toFixed(3)}?max(wide,${G.hole.shaft.toFixed(2)}):1.;gS*=mix(1.,smoothstep(rr*mix(.99,.55,gT),rr+mix(.1,.45,gT),sqrt(max(0.,m))),step(ZU,zc)*step(zc,ZT));}if(B<0.&&m<1.03){
for(int j=0;j<2;j++){float r=j==0?1.:max(wide,${G.hole.shaft.toFixed(2)});float D=B*B-A*(dot(q,q)-r*r),t=D<0.?1e6:(-B-sqrt(D))/A,z=p.z+t*d.z;if(t>1e-3&&t<best&&z<ZT&&z>ZU&&(j==0?z>${real(G.hole.neck).toFixed(3)}:z<${real(G.hole.neck).toFixed(3)})){best=t;nn=vec3((q+t*d.xy)/r,0.);zz=z;}}
float t=(${real(G.hole.neck).toFixed(3)}-p.z)/d.z;vec2 h=q+t*d.xy;if(t>1e-3&&t<best&&d.z>0.&&dot(h,h)<1.){best=t;nn=vec3(0.,0.,-1.);zz=${real(G.hole.neck).toFixed(3)};}}}return best;}
vec3 inside(vec3 p,vec3 d){if(d.z>-.02)return vec3(.012);const float S=${(real(G.step[2][1]) - G.step[2][1]).toFixed(4)};float t=(.85+S-p.z)/d.z;vec2 h=p.xy+t*d.xy;float a=atan(h.x,h.y),k=floor(a/.5235988+.5),b=k*.5235988,u=dot(h,vec2(sin(b),cos(b))),w=abs(dot(h,vec2(cos(b),-sin(b))));
if(abs(k)<.5)w=abs(w-.66);if(t>0.&&u>11.82&&u<14.26&&w<.72)return vec3(.62,.64,.66)*mix(1.25,.7,smoothstep(.42,.28,w))*(1.-smoothstep(.5,.72,w))*smoothstep(11.8,12.4,u)*(1.-smoothstep(13.8,14.26,u))*mix(1.,.55,gL)*gQ+vec3(.016);
t=(.5+S-p.z)/d.z;h=p.xy+t*d.xy;float r=length(h);return r>13.?vec3(.016,.016,.02):vec3(.02);}
vec3 wallout(vec3 p,vec3 d,out float S){vec2 e=p.xy/length(p.xy);float dr=max(1e-3,dot(d.xy,e)),z=p.z+d.z/dr*.45,z2=p.z+d.z/dr*1.0;vec3 amb=sky(normalize(vec3(e,.6)),1.);S=smoothstep(.5,.62,z);
vec3 l=mix(mix(vec3(.004),vec3(.13,.05,.03)*amb,gT),vec3(.26,.06,.012)*amb,smoothstep(.07,.14,z));l=mix(l,vec3(.62,.66,.7)*amb*1.3,smoothstep(.19,.27,z));l=mix(l,mix(vec3(.05,.026,.018),vec3(.4,.35,.33)*amb,gT),smoothstep(.34,.43,z));return l*(1.-S);}
vec4 trace(vec3 p,vec3 d){vec3 o=vec3(0.);float w=1.,wide=0.,cov=1.;bool go=true,rp=false;
for(int i=0;i<uB&&go;i++){{float t=1e6,u,er=.15;vec3 n=vec3(0.),ed=d,eb=vec3(0.);int id=0;
if(d.z<0.){u=(ZU-p.z)/d.z;float r=length(p.xy+u*d.xy);if(u>1e-3&&r>=R1-2e-4&&r<RW+2e-4){t=u;id=3;}u=(Z3-p.z)/d.z;r=length(p.xy+u*d.xy);if(u>1e-3&&r<R3&&u<t){t=u;id=6;n=vec3(0.,0.,-1.);}}
else if(d.z>0.){u=(ZT-p.z)/d.z;if(u>1e-3&&length(p.xy+u*d.xy)<RB0){t=u;id=1;n=vec3(0.,0.,1.);}}
u=cone(p,d,RB0,ZT,RW,ZB0,1.);if(u<t){t=u;id=1;n=vec3(normalize(p.xy+u*d.xy),${((G.r - G.bevel[0]) / (G.top - G.bevel[1])).toFixed(4)});}
u=cone(p,d,RW,ZU,RW,ZB0,1.);if(u<t){t=u;id=2;n=vec3(normalize(p.xy+u*d.xy),0.);}
u=cone(p,d,R1,ZU,R2,Z2,-1.);if(u<t){t=u;id=4;n=vec3(-normalize(p.xy+u*d.xy),${((G.step[1][0] - G.step[0][0]) / (real(G.step[1][1]) - real(G.step[0][1]))).toFixed(4)});}
u=cone(p,d,R2,Z2,R3,Z3,-1.);if(u<t){t=u;id=5;n=vec3(-normalize(p.xy+u*d.xy),${((G.step[2][0] - G.step[1][0]) / (real(G.step[2][1]) - real(G.step[1][1]))).toFixed(4)});}
vec3 pn;float pz;gS=1.;u=pin(p,d,rp?0.:wide,pn,pz);if(u>t&&i>0&&!rp)w*=mix(.06,1.,gS);
if(rp){if(u<1e5)o+=w*.015;else{ed=normalize(vec3(d.xy*N,abs(d.z)));eb=vec3(w*.035*glow(ed));}go=false;}else if(u<t){if(i==0)gH+=1.;float f=1.-abs(dot(d,pn));o+=w*(vec3(.01,.01,.011)+gP*(vec3(.05,.051,.055)*smoothstep(.9,2.4,pz)+vec3(.12)*f*f*smoothstep(.2,2.3,pz)));go=false;}
else if(id==0)go=false;
else{p+=t*d;float r=length(p.xy);
if(id==3){
if(r<RF){float g=(RF-r)/(RF-R1),sl=mix(.18,.9,g);d=reflect(d,normalize(vec3(-p.xy/r*sl,-1.)));wide=1.;w*=smoothstep(.15,.5,g);}
else if(r>RP){d=reflect(d,vec3(0.,0.,-1.));rp=true;}
else{vec3 e=refract(d,vec3(0.,0.,1.),N);float kq;vec2 a=p.xy,b=p.xy+e.xy/max(.15,-e.z)*.62,cc=sect(p.xy,kq),ab=b-a;float h=clamp(dot(cc-a,ab)/max(dot(ab,ab),1e-6),0.,1.),ds=length(a+h*ab-cc);
float sm;ed=softDir(reflect(e,vec3(0.,0.,1.)),p,sm);er=.3;vec3 rk=vec3((1.+gT*(-.42*cam3(vec3(p.xy,0.)).x+.1*cam3(vec3(p.xy,0.)).y))*mix(1.,mix(1.15,.72,(r-15.5)/1.7),gT));float db=length(b-cc);float sd=smoothstep(.6,.66,ds);rk*=mix(.3,1.,smoothstep(.8,.9,db));eb=w*sd*rk*mix(.005,.024,gT)*sm;o+=w*mix(vec3(.022)*(1.-h)+.006,rk*mix(vec3(.0042,.0042,.0048),vec3(.017,.0168,.0155),gT),sd);go=false;}}
else if(id==6&&i==0){ed=reflect(d,normalize(vec3(-p.xy/r,1.)));eb=vec3(.1,.22,.42)*smoothstep(.04,.0,abs(r-14.05))*smoothstep(-.965,-.99,d.z)*glow(ed);cov=0.;go=false;}
else{if(id==4)n.z+=.75*((p.z-ZU)/(Z2-ZU)-.35);if(id==5)n.z+=.9*((p.z-Z2)/(Z3-Z2)-.5);n=normalize(n);float c=dot(d,n);if(c<0.){n=-n;c=-c;}float s2=N*N*(1.-c*c);
if(s2<1.){float ct=sqrt(1.-s2),F=fres(ct,N);vec3 q=normalize(N*d+(ct-N*c)*n);float S=1.;vec3 l=id==1?vec3(0.):id==2?wallout(p,q,S):inside(p,q);o+=w*(1.-F)*l;if(id<3){ed=q;eb=w*(1.-F)*S*glow(q)*(id==1?vec3(1.):vec3(1.75,1.7,1.67));}w*=F;if(w<.02)go=false;}
if(i>0&&id<3)w*=smoothstep(.05,.45,c);if(i>1)w*=.5;d=reflect(d,n);}}
vec3 sk=sky(ed,er);o+=eb*(er<.2?.5*sk+HALF:sk);}}return vec4(min(o,vec3(2.)),cov);}`;
const BODY = `vec3 dXg=dFdx(vGP),dYg=dFdy(vGP);float pv=polV(vGP,length(vGP.xy));vec2 dPv=vec2(dFdx(pv),dFdy(pv));vec4 kept=uKept>0.?texelFetch(uKeep,ivec2(gl_FragCoord.xy),0):vec4(0.);float rr=length(vGP.xy);vec3 gV=normalize(vGP-cameraPosition),gN=normalize(vGN);if(uSide>0.&&rr>RB0)gN=normalize(vec3(vGP.xy/rr*clamp((rr-RB0)/(RW-RB0),0.,1.)/(RW-RB0),clamp(1.-(ZT-vGP.z)/(ZT-ZB0),0.,1.)/(ZT-ZB0)));float cR=clamp(-dot(gV,gN),0.,1.);vec3 col=vec3(0.);float cov=0.;
gT=smoothstep(.015,.26,1.-abs(gV.z));gL=smoothstep(.2,.45,1.-abs(gV.z));float kk;vec2 sc=sect(vGP.xy,kk);float ds=uSide>0.?length(vGP.xy-sc):9.;
float fw=max(fwidth(ds),1e-4),hole=uSide>0.?1.-smoothstep(-fw,fw,ds-RH):0.,lip=uSide>0.?(1.-hole)*(1.-smoothstep(-fw,fw,ds-RH-${G.hole.rim.toFixed(2)})):0.;if(hole>.999)discard;
if(uKept<=0.||vGP.z<${(G.skirt + .05).toFixed(2)}||cR<.16||ds<RH+max(.15,3.*fw))kept=vec4(0.);if(uKept>=1.&&dot(kept,vec4(1.))>0.){gl_FragColor=kept;return;}
#ifdef RIM
vec4 rl=uSide>0.?rimLines(vGP,rr):vec4(0.);if(uSide>0.&&rr>12.2){gP=mix(.12,1.,smoothstep(.9,.99,gN.z));gQ=smoothstep(.45,.75,gN.z);float cap=mix(1.4,rr>RB0?.34:.85,gL);vec3 a=dXg,b=dYg;vec4 s=vec4(0.);
#ifdef DIRECT
if(uPol<=0.){
gH=0.;int ns=uS;{vec3 v=normalize(vGP-cameraPosition),e=refract(v,gN,1./N);vec2 z3=vGP.xy+e.xy*(Z3-vGP.z)/min(e.z,-.05),zu=vGP.xy+e.xy*(ZU-vGP.z)/min(e.z,-.05),ab=zu-vGP.xy;float l3=length(z3),lu=length(zu),h=clamp(dot(sc-vGP.xy,ab)/max(dot(ab,ab),1e-6),0.,1.),kq;vec2 s2=sect(zu,kq);float px=1.5*max(length(a),length(b)),dm=min(length(vGP.xy+h*ab-sc),min(length(zu-s2),length(vGP.xy-s2)));if(rl.a>.995||rr<RB0-px&&l3<13.7)ns=0;else if(rr<RB0-px&&lu>RF+px&&lu<RP-px&&dm>1.03+px)ns=1;}
for(int i=0;i<ns;i++){vec2 j=ns==1?vec2(0.):SS==1?vec2(0.):SS==2?(i==0?vec2(.25,.25):vec2(-.25,-.25)):vec2(i==0?-.125:i==1?.375:i==2?.125:-.375,i==0?-.375:i==1?-.125:i==2?.375:.125);vec3 q=vGP+a*j.x+b*j.y;vec3 v=normalize(q-cameraPosition);vec3 e=refract(v,gN,1./N);vec4 k=trace(q+e*2e-3,e);s+=vec4(sqrt(k.rgb/(1.+max(0.,max(k.r,max(k.g,k.b))-cap)/cap)),k.a);}
s/=float(max(ns,1));s.rgb*=s.rgb;{float gE=smoothstep(.46,.72,1.-abs(gV.z))*smoothstep(RB0,RB0+.12,rr)*(1.-gH/float(max(ns,1))),u=(vGP.z-ZB0)/(ZT-ZB0);vec3 cl=vec3(.56,.57,.585)*(.22+.78*smoothstep(-.25,.15,u)*(1.-.75*smoothstep(.1,.0,abs(u-.42))))*mix(1.,.35,smoothstep(.55,1.,u));s.rgb=mix(s.rgb,cl+.5*s.rgb,.85*gE);}col+=s.rgb*(1.-fres(max(cR,.02),N)*.6)*mix(1.,.62,gT);cov=s.a;}
#endif
if(uPol>0.){float v=pv;vec2 du=vec2(dot(dXg.xy,vec2(vGP.y,-vGP.x)),dot(dYg.xy,vec2(vGP.y,-vGP.x)))/(rr*rr*6.2831853);vec4 k=textureGrad(uPolar,vec2(atan(vGP.x,vGP.y)/6.2831853+.5,v),1.5*vec2(du.x,dPv.x),1.5*vec2(du.y,dPv.y));col+=k.rgb*k.rgb;cov=k.a;}}
#endif
if(uSide<0.){float q=smoothstep(${(G.back.r1 - .02).toFixed(2)},${(G.back.r1 + .03).toFixed(2)},rr);if(q>0.){vec3 e=refract(gV,gN,1./N);e=refract(e,vec3(0.,0.,1.),N);float u=clamp((rr-14.4)/.45,0.,1.),sd=.5+.5*dot(normalize(cam3(vec3(vGP.xy/rr,0.)).xy),vec2(-.35,.94));col=q*(mix(vec3(.05,.04,.028),vec3(.44,.475,.52),smoothstep(.02,.5,u))*(1.-.45*smoothstep(.72,1.,u))*mix(.45,1.15,sd)+.05*studio(reflect(gV,gN)));cov=q*.85;}}
if(lip>0.){vec3 hn=normalize(vec3((sc-vGP.xy)/ds,1.));vec3 a=refract(gV,hn,1./N);col=mix(col,(.14*studio(reflect(gV,hn))+.4*studio(reflect(a,vec3(-hn.xy,0.))))*(.35+.65*smoothstep(-.2,.9,-cam3(hn).y+.5*cam3(hn).x)),lip);cov=mix(cov,1.,lip);}
vec3 bev=vec3(0.);
#ifdef DIRECT
if(uPol<=0.&&uSide>0.&&rr>RB0-.1){vec3 a=dXg,b=dYg;for(int i=0;i<4;i++){vec3 q=vGP+a*(i==0?-.125:i==1?.375:i==2?.125:-.375)+b*(i==0?-.375:i==1?-.125:i==2?.375:.125);float w=length(q.xy);vec3 n=normalize(vec3(q.xy/w*clamp((w-RB0)/(RW-RB0),0.,1.)/(RW-RB0),sqrt(max(0.,1.-pow(clamp((w-RB0)/(RW-RB0),0.,1.),2.)))/(ZT-ZB0)));bev+=.25*sqrt(min(vec3(1.3),edge(reflect(gV,n))*uMix.w*fres(clamp(-dot(gV,n),.03,1.),N)));}bev*=bev;}
#endif
float flatTop=smoothstep(.985,.995,abs(gN.z));if(uSide<0.)flatTop=step(.98,abs(gN.z));vec3 F=mix(vec3(fres(max(cR,.03),N)),uCoat+(vec3(1.)-uCoat)*uEdge.x*pow(1.-cR,uEdge.y),flatTop);vec3 rf=(flatTop>.5?min(vec3(1.5),soft(reflect(gV,gN),vGP))*F:bev)*uMix.y;
float tq=degrees(acos(cR)),dim=uSide>0.?flatTop*.37*smoothstep(50.,70.,tq):0.;if(uSide>0.&&tq>58.&&flatTop>0.){float sd=smoothstep(-.5,.5,cam3(gN).x),A=tq<68.?mix(1.,.65,clamp((tq-60.)/8.,0.,1.)):tq<75.?mix(.65,.95,(tq-68.)/7.):mix(.95,1.6,clamp((tq-75.)/6.,0.,1.)),B=tq<70.?mix(1.,1.7,clamp((tq-60.)/10.,0.,1.)):tq<76.?mix(1.7,2.2,(tq-70.)/6.):mix(2.2,1.5,clamp((tq-76.)/6.,0.,1.));rf*=mix(1.,mix(A,B,sd),flatTop);}
cov=1.-(1.-cov)*(1.-dim);
#ifdef RIM
if(uPol<=0.){col=mix(col,rl.rgb,rl.a);cov=mix(cov,1.,rl.a);}rf*=1.-rl.a;
#endif
vec3 outgoingLight=(col+rf)*(1.-hole);float gA=cov*(1.-hole);`;
const BAKE = `vec2 w2=vPol;float pa=(w2.x-.5)*6.2831853,sn=0.,cs=1.,rr=RW,pz=ZT;vec3 gN=vec3(0.,0.,1.);vec2 e2=vec2(sin(pa),cos(pa));
if(w2.y<VA)rr=RI+(RB0-RI)*w2.y/VA;else if(w2.y<VB){float q=(w2.y-VA)/(VB-VA)*1.5707963;sn=sin(q);cs=cos(q);rr=RB0+(RW-RB0)*sn;pz=ZB0+(ZT-ZB0)*cs;gN=normalize(vec3(e2*sn/(RW-RB0),cs/(ZT-ZB0)));}else{pz=ZB0-.6*(w2.y-VB)/(1.-VB);gN=vec3(e2,0.);}
vec3 P=vec3(e2*rr,pz),gV=normalize(P-cameraPosition);float cR=-dot(gV,gN);if(cR<-.12){gl_FragColor=vec4(0.);return;}cR=clamp(cR,.005,1.);
gT=smoothstep(.015,.26,1.-abs(gV.z));gL=smoothstep(.2,.45,1.-abs(gV.z));gP=mix(.12,1.,smoothstep(.9,.99,gN.z));gQ=smoothstep(.45,.75,gN.z);float cap=mix(1.4,rr>RB0?.34:.85,gL);gH=0.;
vec4 rl=rimLines(P,rr);vec3 bev=vec3(0.);if(rr>RB0)bev=min(vec3(1.3),edge(reflect(gV,gN))*uMix.w*fres(max(.03,cR),N))*uMix.y;
vec4 k=vec4(0.);if(rl.a<.995){vec3 e=refract(gV,gN,1./N);k=trace(P+e*2e-3,e);k.rgb/=1.+max(0.,max(k.r,max(k.g,k.b))-cap)/cap;}
float gE=smoothstep(.46,.72,1.-abs(gV.z))*smoothstep(RB0,RB0+.12,rr)*(1.-gH),u=(pz-ZB0)/(ZT-ZB0);vec3 cl=vec3(.56,.57,.585)*(.22+.78*smoothstep(-.25,.15,u)*(1.-.75*smoothstep(.1,.0,abs(u-.42))))*mix(1.,.35,smoothstep(.55,1.,u));k.rgb=mix(k.rgb,cl+.5*k.rgb,.85*gE);
vec3 o=k.rgb*(1.-fres(max(cR,.02),N)*.6)*mix(1.,.62,gT)+bev;o=mix(o,rl.rgb,rl.a);gl_FragColor=vec4(sqrt(max(o,vec3(0.))),mix(k.a,1.,rl.a));`;
export const polarMaterial = U => { const m = new T.MeshPhysicalMaterial({ color: '#000', roughness: .02, metalness: 0, depthTest: false, depthWrite: false, side: T.DoubleSide }); m.name = 'polar'; m.blending = T.NoBlending; m.customProgramCacheKey = () => 'glasspolar'; m.onBeforeCompile = h => { Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP,vGN;varying vec2 vPol;').replace('#include <project_vertex>', '#include <project_vertex>\nvPol=position.xy*.5+.5;vGP=vec3(0.);vGN=vec3(0.);gl_Position=vec4(position.xy,0.,1.);'); const f = h.fragmentShader; h.fragmentShader = '#define RIM\n#define SS 1\n' + f.slice(0, f.indexOf('#include <normal_fragment_begin>')).replace('void main() {', HEAD + '\nvarying vec2 vPol;\nvoid main() {') + BAKE + '\n}'; }; return m; };
let RT; const rimTex = () => { if (!RT) { const s = atob(RIM.d), n = s.length / 3, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) a[i * 4 + j] = s.charCodeAt(i * 3 + j); a[i * 4 + 3] = 255; } RT = new T.DataTexture(a, RIM.w, RIM.rows * 8); RT.minFilter = RT.magFilter = T.LinearFilter; RT.needsUpdate = true; } return RT; };
export const glassMaterial = ({ side = 1, rim = true, samples = 4 } = {}) => {
  const m = new T.MeshPhysicalMaterial({ color: '#000', roughness: .02, metalness: 0, transparent: true, depthWrite: false }); m.name = side > 0 ? 'frontglass' : 'backglass'; m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; m.premultipliedAlpha = true;
  const U = m.userData.U = { uCoat: { value: new T.Vector3(...(side > 0 ? G.coat : G.backCoat).base) }, uEdge: { value: new T.Vector2((side > 0 ? G.coat : G.backCoat).edge, G.coat.power) }, uMix: { value: new T.Vector4(1, 1, .022, 4) }, uSide: { value: side }, uS: { value: samples }, uB: { value: 5 }, uP: { value: 3 }, uRim: { value: rimTex() }, uKeep: { value: null }, uKept: { value: 0 }, uPolar: { value: null }, uPol: { value: 0 }, uCam: { value: new T.Vector4() }, uRow: { value: new T.Vector4() }, uRow2: { value: new T.Vector4() } };
  m.customProgramCacheKey = () => `glass${side}${rim}${samples}${DIRECT}`; m.onBeforeCompile = h => { Object.assign(h.uniforms, U); h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP,vGN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP=(modelMatrix*vec4(position,1.)).xyz;vGN=mat3(modelMatrix)*normal;'); const f = h.fragmentShader, a = f.indexOf('#include <normal_fragment_begin>'), b = f.indexOf('#include <opaque_fragment>'); h.fragmentShader = (rim && side > 0 ? `#define RIM\n${DIRECT ? '#define DIRECT\n' : ''}#define SS ${samples}\n` : '') + f.slice(0, a).replace('void main() {', HEAD + '\nvoid main() {') + BODY + `
gl_FragColor=vec4(outgoingLight,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.a=gA+(1.-gA)*min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));if(dot(kept,vec4(1.))>0.)gl_FragColor=mix(gl_FragColor,kept,uKept);
}`; }; return m;
};
export const solids = () => { const B = G.back, [a, b, c] = G.step;
  const ring = P => lathe([...P, P[0]], 192); return { crystal: ring([...outer().slice(0, -1).map(p => p.slice(0, 2)), [G.r, G.bottom + .002], [a[0], a[1] + .002], b, c, [1e-7, c[1]]]), backglass: ring([[1e-7, B.under], [B.r, B.under], [B.r, B.z], [B.r1, B.top], [1e-7, B.top]]) }; };
const screwMat = (name, color, roughness, poly, mode) => { const m = new T.MeshPhysicalMaterial({ color, roughness, metalness: .85, side: mode === 2 ? T.DoubleSide : T.FrontSide }); m.name = name; m.customProgramCacheKey = () => 'screw' + mode; m.onBeforeCompile = h => { h.uniforms.uPoly = { value: poly }; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 up2;varying vec2 vLo,vUp;varying vec3 vSN;varying float vZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLo=uv;vUp=up2;vSN=normal;vZ=position.z;'); h.fragmentShader = h.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vLo,vUp;varying vec3 vSN;varying float vZ;uniform vec2 uPoly[${poly.length}];
float sdP(vec2 p){float d=1e6,s=1.;for(int i=0;i<${poly.length};i++){int j=i==0?${poly.length - 1}:i-1;vec2 a=uPoly[i],b=uPoly[j],e=b-a,w=p-a;vec2 v=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(v,v));bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`).replace('#include <opaque_fragment>', (mode === 0 ? 'outgoingLight*=(.86+.34*hs(floor(vLo*55.)))*mix(.55,1.,smoothstep(.55,.97,abs(dot(normal,normalize(vViewPosition)))));' : mode === 1 ? 'float sh=smoothstep(-.1,.05,sdP(vLo+vUp*.17));outgoingLight*=mix(.95,.05,sh)*mix(.55,1.,smoothstep(.55,.97,abs(dot(normal,normalize(vViewPosition)))))*(.86+.34*hs(floor(vLo*55.)));' : 'outgoingLight=vec3(.006)+vec3(.3,.3,.31)*smoothstep(.2,1.,normalize(vSN).y)*pow(clamp((vZ-${(G.head[1] - .3).toFixed(3)})/.3,0.,1.),2.5);'.replace('${(G.head[1] - .3).toFixed(3)}', (G.head[1] - .3).toFixed(3))) + '\n#include <opaque_fragment>'); }; return m; };
const buildScrews = (S, M, add) => {
  const P = S.screw[0].h[0].map(p => new T.Vector2(...p)), rot = [0, -14, -30, -20, 12, 43], top = G.head[1], fl = G.head[0], lv = [[0, fl], [0, top - .03, 1], [-.03, top]];
  Object.assign(M, { face: screwMat('screwface', '#3f3b41', .5, P, 0), floor: screwMat('screwfloor', '#3f3b41', .5, P, 1), side: screwMat('screwside', '#222', .4, P, 2) });
  const set = f => { const L = rot.map((a, i) => { const g = f(), p = g.attributes.position, uv = [], up = [], t = i * PI / 3, w = a * PI / 180; for (let k = 0; k < p.count; k++) { uv.push(p.getX(k), p.getY(k)); up.push(Math.sin(w), Math.cos(w)); } const u = { uv, up }; g.applyMatrix4(new T.Matrix4().makeTranslation(G.hole.at * Math.sin(t), G.hole.at * Math.cos(t), 0).multiply(new T.Matrix4().makeRotationZ(w))); return [g, u]; }), g = join(L.map(l => l[0])); g.setAttribute('uv', new T.Float32BufferAttribute(L.flatMap(l => l[1].uv), 2)); g.setAttribute('up2', new T.Float32BufferAttribute(L.flatMap(l => l[1].up), 2)); return g; };
  add('screws', set(() => slab(S.screw, lv, undefined, 'top')), M.face, 0); add('screwwalls', set(() => join([slab(S.screw, lv, undefined, 'wall'), slab(S.screw, lv, undefined, 'bevel')])), M.side, 0);
  add('screwfloor', set(() => lathe([[.93, fl, PI / 2], [1e-7, fl, PI / 2]].reverse(), 48)), M.floor, 0);
};
export const buildGlass = async ({ rim = true, samples = 4 } = {}) => {
  const root = new T.Group(), parts = {}, M = { front: glassMaterial({ side: 1, rim, samples }), back: glassMaterial({ side: -1 }) }; root.name = 'glass'; const add = (name, g, m, o) => { const x = new T.Mesh(g, m); x.name = name; x.renderOrder = o; x.castShadow = x.receiveShadow = false; root.add(x); parts[name] = x; return x; };
  add('crystal', lathe(outer(), 320), M.front, 5);
  const H = G.hole, hw = new T.MeshPhysicalMaterial({ color: '#101012', roughness: .5, metalness: 0 }); hw.name = 'holewall'; M.wall = hw; const hg = lathe([[H.r, G.top - .01], [H.r, H.floor], [.93, H.floor]], 64), I = hg.index.array; for (let i = 0; i < I.length; i += 3) { const k = I[i]; I[i] = I[i + 1]; I[i + 1] = k; } const hn = hg.attributes.normal.array; for (let i = 0; i < hn.length; i++) hn[i] *= -1;
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, o = new T.Mesh(hg, hw); o.name = 'screwhole' + i; o.position.set(H.at * Math.sin(a), H.at * Math.cos(a), 0); root.add(o); parts[o.name] = o; }
  buildScrews(await (await fetch(new URL('../watch-dial/dial-shapes.json', import.meta.url))).json(), M, add);
  const B = G.back, b = lathe(skin([[1e-7, -B.top], [B.r1, -B.top], [B.r, -B.z]], .05), 256); b.rotateX(PI); add('backglass', b, M.back, 5);
  parts.crystal.onBeforeRender = (r, sc, cam) => { const U = M.front.userData.U, e = cam.matrixWorld.elements, L = Math.hypot(e[12], e[13], e[14]), h = Math.max(1e-4, Math.hypot(e[12], e[13])), ax = e[12] / h, ay = e[13] / h, tl = Math.acos(Math.min(1, Math.max(-1, e[14] / L))) * 180 / PI, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, row = (D, o, w, v) => { let i = 0; while (i < 2 && tl > D[i + 1]) i++; const t = ss(.3, .7, (tl - D[i]) / (D[i + 1] - D[i])); v.x = o + i; v.y = w * (1 - t); v.z = w * t; }, sd = ss(-.3, .3, e[2]); U.uCam.value.set(ax, ay, Math.min(1, Math.max(-1, 2 * (e[5] * ax - e[4] * ay))), ss(56, 62, tl)); row(RIM.tilt.slice(0, 4), 0, 1 - sd, U.uRow.value); row(RIM.tilt.slice(4), 4, sd, U.uRow2.value); U.uRow.value.w = .5 + .1 * Math.min(1, Math.max(0, (tl - 61) / 14)); };
  parts.crystal.layers.enable(7); const FU = M.front.userData.U, K = { key: '', since: 0, at: 0, tex: null, has: false, few: 0, wait: 110, fade: 220 }, size = new T.Vector2(), clear = new T.Color();
  const keep = (r, scene, cam) => { r.getDrawingBufferSize(size); if (!K.tex || K.tex.image.width !== size.x || K.tex.image.height !== size.y) { K.tex?.dispose(); K.tex = new T.FramebufferTexture(size.x, size.y); K.tex.minFilter = K.tex.magFilter = T.NearestFilter; } const bg = scene.background, om = scene.overrideMaterial, a = r.getClearAlpha(), sh = r.shadowMap.autoUpdate, lay = cam.layers.mask, B = M.front.blending; r.getClearColor(clear); scene.background = null; scene.overrideMaterial = null; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); cam.layers.set(7); M.front.blending = T.NoBlending; FU.uKept.value = 0; FU.uS.value = samples; FU.uB.value = 5; r.render(scene, cam); r.copyFramebufferToTexture(K.tex); FU.uKeep.value = K.tex; M.front.blending = B; cam.layers.mask = lay; r.shadowMap.autoUpdate = sh; r.setClearColor(clear, a); scene.background = bg; scene.overrideMaterial = om; };
  const quick = (cam, few) => { FU.uS.value = Math.min(samples, few || (Math.abs(cam.matrixWorld.elements[10]) < .72 ? 2 : 1)); FU.uB.value = 3; };
  const away = (a, b, cam) => { if (!a || !b) return 1e9; let w = 0, p = 0; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) w = Math.max(w, Math.abs(a[i] - b[i])); for (const i of [12, 13, 14]) p = Math.max(p, Math.abs(a[i] - b[i])); return Math.max(w, p / Math.max(8, Math.hypot(b[12], b[13], b[14]) - 20)) * cam.projectionMatrix.elements[5] * size.y / 2; };
  const PW = 512, PH = 512, PO = { mat: polarMaterial(FU), rt: {}, key: '', since: 0, hi: false }, ps = new T.Scene(), pm = new T.Mesh(new T.PlaneGeometry(2, 2), PO.mat); pm.frustumCulled = false; ps.add(pm);
  const target = (r, w, h) => { const t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.NoColorSpace, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: r.capabilities.getMaxAnisotropy() }); t.texture.wrapS = T.RepeatWrapping; return t; };
  const polar = (r, scene, cam, hi) => { const t = PO.rt[hi ? 1 : 0] ??= target(r, hi ? 2048 : PW, hi ? 1024 : PH), k = r.getRenderTarget(); ps.environment = scene.environment; ps.environmentRotation.copy(scene.environmentRotation); ps.environmentIntensity = scene.environmentIntensity; parts.crystal.onBeforeRender(r, scene, cam); FU.uB.value = hi ? 5 : 3; FU.uPolar.value = null; r.setRenderTarget(t); r.render(ps, cam); r.setRenderTarget(k); FU.uPolar.value = t.texture; FU.uPol.value = 1; };
  const frame = (r, scene, cam, { now = performance.now() } = {}) => { if (!parts.crystal.visible || !root.visible) { PO.key = ''; return false; } const e = cam.matrixWorld.elements, V = FU.uMix.value, key = [...e.map(v => v.toFixed(4)), scene.environment?.uuid, scene.environmentRotation.x, V.x, V.y, scene.environment?.version].join(); FU.uKept.value = 0; if (key !== PO.key) { PO.key = key; PO.since = now; PO.hi = false; polar(r, scene, cam, false); return true; } if (!PO.hi) { if (now - PO.since > 150) { PO.hi = true; polar(r, scene, cam, true); } return true; } return false; };
  const prepare = (r, scene, cam) => { const t = PO.rt[0] ??= target(r, PW, PH), k = r.getRenderTarget(); ps.environment = scene.environment; r.setRenderTarget(t); const c = r.compileAsync(ps, cam); r.setRenderTarget(k); return c; };
  return { prepare, root, parts, M, frame, PO, polar, live: n => { FU.uPol.value = 0; PO.key = ''; K.key = ''; K.has = false; FU.uKept.value = 0; FU.uS.value = Math.min(samples, n || samples); FU.uB.value = 5; }, set: o => { for (const m of [M.front, M.back]) { const U = m.userData.U; if (o.coat) U.uCoat.value.set(...o.coat); if (o.edge !== undefined) U.uEdge.value.x = o.edge; if (o.crisp !== undefined) U.uMix.value.x = o.crisp; if (o.strength !== undefined) U.uMix.value.y = o.strength; if (o.samples) U.uS.value = Math.min(samples, o.samples); } } };
};
