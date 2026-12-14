import { ae, Ue, Ht, Rc, Uc, d3, xE, ii, Zo, I3, Cg, Cr, Nt } from './chunks.js';
export const AF = `float linearstep(float begin,float end,float t){return clamp((t-begin)/(end-begin),0.0,1.0);}`;
export const PF = `float luma(float color){return color;}float luma(vec3 color){return dot(color,vec3(0.299,0.587,0.114));}float luma(vec4 color){return dot(color.rgb,vec3(0.299,0.587,0.114));}vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.0,-1.0/3.0,2.0/3.0,-1.0);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}vec4 rgb2hsv(vec4 c){return vec4(rgb2hsv(c.rgb),c.a);}vec3 hsv2rgb(vec3 c){vec3 rgb=clamp(abs(mod(c.x*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return c.z*mix(vec3(1.),rgb,c.y);}vec4 hsv2rgb(vec4 c){return vec4(hsv2rgb(c.rgb),c.a);}vec4 rgbshift(sampler2D tex,vec2 uv,float angle,float amount){vec2 offset=amount*vec2(cos(angle),sin(angle));vec4 cr=texture2D(tex,uv+offset);vec4 cga=texture2D(tex,uv);vec4 cb=texture2D(tex,uv-offset);return vec4(cr.r,cga.g,cb.b,cga.a);}vec3 colorpalette(float t,vec3 a,vec3 b,vec3 c,vec3 d){return a+b*cos(6.28318*(c*t+d));}vec4 colorpalette(float t,vec4 a,vec4 b,vec4 c,vec4 d){return a+b*cos(6.28318*(c*t+d));}float brightnessContrast(float color,float brightness,float contrast){return(color-0.5)*contrast+0.5+brightness;}vec3 brightnessContrast(vec3 color,float brightness,float contrast){return(color-0.5)*contrast+0.5+brightness;}vec4 brightnessContrast(vec4 color,float brightness,float contrast){return vec4(brightnessContrast(color.rgb,brightness,contrast),color.a);}vec3 saturation(vec3 color,float adjustment){const vec3 W=vec3(0.2125,0.7154,0.0721);vec3 intensity=vec3(dot(color,W));return mix(intensity,color,adjustment);}vec4 saturation(vec4 color,float adjustment){return vec4(saturation(color.rgb,adjustment),color.a);}vec3 vibrance(vec3 color,float v){float average=(color.r+color.g+color.b)/3.0;float mx=max(color.r,max(color.g,color.b));float amt=(mx-average)*(-v*3.0);return mix(color.rgb,vec3(mx),amt);}vec4 vibrance(vec4 color,float v){return vec4(vibrance(color.rgb,v),color.a);}`;
export const _a = `#define sinlayer(frX, frY, frZ) val += sin(dot(p, vec3(frX, frY, frZ)));
float sinenoise1(vec3 p){float val=0.0;sinlayer(1.5,3.4598,1.234);sinlayer(3.12,-3.234,4.221);sinlayer(0.355,2.3,-1.375);sinlayer(-0.156,-3.34,-0.4566);sinlayer(-4.1235,-0.485,-1.45);sinlayer(2.54,-0.879,-2.123);return val/6.0;}`;
export const mF = `uvec2 _pcg3d16(uvec3 p){uvec3 v=p*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v.x+=v.y*v.z;v.y+=v.z*v.x;return v.xy;}uvec2 _pcg4d16(uvec4 p){uvec4 v=p*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v.x+=v.y*v.w;v.y+=v.z*v.x;return v.xy;}vec3 _gradient3d(uint hash){vec3 g=vec3(uvec3(hash)&uvec3(0x80000,0x40000,0x20000));return g*(1.0/vec3(0x40000,0x20000,0x10000))-1.0;}vec4 _gradient4d(uint hash){vec4 g=vec4(uvec4(hash)&uvec4(0x80000,0x40000,0x20000,0x10000));return g*(1.0/vec4(0x40000,0x20000,0x10000,0x8000))-1.0;}vec3 BitangentNoise3D(vec3 p){const vec2 C=vec2(1.0/6.0,1.0/3.0);
const vec4 D=vec4(0.0,0.5,1.0,2.0);vec3 i=floor(p+dot(p,C.yyy));vec3 x0=p-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=i+32768.5;uvec2 hash0=_pcg3d16(uvec3(i));uvec2 hash1=_pcg3d16(uvec3(i+i1));uvec2 hash2=_pcg3d16(uvec3(i+i2));uvec2 hash3=_pcg3d16(uvec3(i+1.0));vec3 p00=_gradient3d(hash0.x);vec3 p01=_gradient3d(hash0.y);vec3 p10=_gradient3d(hash1.x);vec3 p11=_gradient3d(hash1.y);vec3 p20=_gradient3d(hash2.x);vec3 p21=_gradient3d(hash2.y);vec3 p30=_gradient3d(hash3.x);vec3 p31=_gradient3d(hash3.y);vec4 m=clamp(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0,1.0);vec4 mt=m*m;vec4 m4=mt*mt;mt=mt*m;vec4 pdotx=vec4(dot(p00,x0),dot(p10,x1),dot(p20,x2),dot(p30,x3));vec4 temp=mt*pdotx;vec3 gradient0=-8.0*(temp.x*x0+temp.y*x1+temp.z*x2+temp.w*x3);gradient0+=m4.x*p00+m4.y*p10+m4.z*p20+m4.w*p30;pdotx=vec4(dot(p01,x0),dot(p11,x1),dot(p21,x2),dot(p31,x3));temp=mt*pdotx;vec3 gradient1=-8.0*(temp.x*x0+temp.y*x1+temp.z*x2+temp.w*x3);gradient1+=m4.x*p01+m4.y*p11+m4.z*p21+m4.w*p31;return cross(gradient0,gradient1)*3918.76;}vec3 BitangentNoise4D(vec4 p){const vec4 F4=vec4(0.309016994374947451);
const vec4 C=vec4(0.138196601125011,0.276393202250021,0.414589803375032,-0.447213595499958);vec4 i=floor(p+dot(p,F4));vec4 x0=p-i+dot(i,C.xxxx);vec4 i0;vec3 isX=step(x0.yzw,x0.xxx);vec3 isYZ=step(x0.zww,x0.yyz);i0.x=isX.x+isX.y+isX.z;i0.yzw=1.0-isX;i0.y+=isYZ.x+isYZ.y;i0.zw+=1.0-isYZ.xy;i0.z+=isYZ.z;i0.w+=1.0-isYZ.z;vec4 i3=clamp(i0,0.0,1.0);vec4 i2=clamp(i0-1.0,0.0,1.0);vec4 i1=clamp(i0-2.0,0.0,1.0);vec4 x1=x0-i1+C.xxxx;vec4 x2=x0-i2+C.yyyy;vec4 x3=x0-i3+C.zzzz;vec4 x4=x0+C.wwww;i=i+32768.5;uvec2 hash0=_pcg4d16(uvec4(i));uvec2 hash1=_pcg4d16(uvec4(i+i1));uvec2 hash2=_pcg4d16(uvec4(i+i2));uvec2 hash3=_pcg4d16(uvec4(i+i3));uvec2 hash4=_pcg4d16(uvec4(i+1.0));vec4 p00=_gradient4d(hash0.x);vec4 p01=_gradient4d(hash0.y);vec4 p10=_gradient4d(hash1.x);vec4 p11=_gradient4d(hash1.y);vec4 p20=_gradient4d(hash2.x);vec4 p21=_gradient4d(hash2.y);vec4 p30=_gradient4d(hash3.x);vec4 p31=_gradient4d(hash3.y);vec4 p40=_gradient4d(hash4.x);vec4 p41=_gradient4d(hash4.y);vec3 m0=clamp(0.6-vec3(dot(x0,x0),dot(x1,x1),dot(x2,x2)),0.0,1.0);vec2 m1=clamp(0.6-vec2(dot(x3,x3),dot(x4,x4)),0.0,1.0);vec3 m02=m0*m0;vec3 m03=m02*m0;vec2 m12=m1*m1;vec2 m13=m12*m1;vec3 temp0=m02*vec3(dot(p00,x0),dot(p10,x1),dot(p20,x2));vec2 temp1=m12*vec2(dot(p30,x3),dot(p40,x4));vec4 grad0=-6.0*(temp0.x*x0+temp0.y*x1+temp0.z*x2+temp1.x*x3+temp1.y*x4);grad0+=m03.x*p00+m03.y*p10+m03.z*p20+m13.x*p30+m13.y*p40;temp0=m02*vec3(dot(p01,x0),dot(p11,x1),dot(p21,x2));temp1=m12*vec2(dot(p31,x3),dot(p41,x4));vec4 grad1=-6.0*(temp0.x*x0+temp0.y*x1+temp0.z*x2+temp1.x*x3+temp1.y*x4);grad1+=m03.x*p01+m03.y*p11+m03.z*p21+m13.x*p31+m13.y*p41;return cross(grad0.xyz,grad1.xyz)*81.0;}`;
export const pF = `float lerpCoefFPS(float t,float dt){return 1.0-exp2(log2(1.0-t)*dt);}float frictionFPS(float t,float dt){return exp2(log2(t)*dt);}float lerpFPS(float x,float y,float t,float dt){return mix(x,y,lerpCoefFPS(t,dt));}`;
export const yd = `mat3 rotateX(float angle){float s=sin(angle);float c=cos(angle);return mat3(1.0,0.0,0.0,0.0,c,s,0.0,-s,c);}mat3 rotateY(float angle){float c=cos(angle);float s=sin(angle);return mat3(c,0.0,-s,0.0,1.0,0.0,s,0.0,c);}mat3 rotateZ(float angle){float c=cos(angle);float s=sin(angle);return mat3(c,s,0.0,-s,c,0.0,0.0,0.0,1.0);}mat4 rotation3D(vec3 axis,float angle){axis=normalize(axis);float s=sin(angle);float c=cos(angle);float oc=1.0-c;return mat4(oc*axis.x*axis.x+c,oc*axis.x*axis.y-axis.z*s,oc*axis.z*axis.x+axis.y*s,0.0,oc*axis.x*axis.y+axis.z*s,oc*axis.y*axis.y+c,oc*axis.y*axis.z-axis.x*s,0.0,oc*axis.z*axis.x-axis.y*s,oc*axis.y*axis.z+axis.x*s,oc*axis.z*axis.z+c,0.0,0.0,0.0,0.0,1.0);}vec3 rotate3D(vec3 v,vec3 axis,float angle){mat4 m=rotation3D(axis,angle);return(m*vec4(v,1.0)).xyz;}vec4 quatNormalize(vec4 q){float len=length(q);if(len==0.0)return vec4(vec3(0.0),1.0);return q/len;}vec4 quatFromAxisAngle(vec3 axis,float angle){float sn=sin(angle*0.5);float cs=cos(angle*0.5);return vec4(axis*sn,cs);}vec4 quatFromUnitVectors(vec3 v1,vec3 v2){float r=dot(v1,v2)+1.0;if(r<1e-6)return quatNormalize(abs(v1.x)>abs(v1.z)? vec4(-v1.y,v1.x,0.0,0.0): vec4(0.0,-v1.z,v1.y,0.0));vec4 q=vec4(cross(v1,v2),r);return q/length(q);}vec3 applyQuat(vec3 vec,vec4 quat){vec3 t=2.0*cross(quat.xyz,vec);return vec+quat.w*t+cross(quat.xyz,t);}`;
export const lF_vs = `
                ${ae}
                ${Nt}
                ${Ue}
                ${yd}

                attribute vec3 centr;
                attribute vec3 rand;

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vFalloff;
                varying float vFalloff2;
                varying float vFade;
                varying float vGlow;
                varying float vFirstRingMask;
                varying vec2 vGlowPos;

                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vUv = uv;
                    vPos = (modelViewMatrix * vec4(position, 1.0)).xyz;

                    vec3 pos = position;
                    vec3 translation = getMatrixTranslation(modelMatrix);
                    float firstRingMask = falloff(translation.y, -1.66, -1.661, 0.01, 0.5);
                    vFirstRingMask = 1.0 - firstRingMask;
                    float camFactor = 1.0 - (1.0 - clamp(-cameraPosition.z * 0.8, 0.0, 1.0));

                    // rotate based on camera distance
                    float dist = distance(cameraPosition, translation);

                    vFalloff = falloffsmooth(dist, 14.0, 2.0, 13.0, 0.75);
                    float glowFalloff = 1.0 - smoothstep(0.2, 0.4, 1.0 - vFalloff);

                    vec3 scaledCentr = centr * 0.3;
                    vec3 axis = normalize(rand * 2.0 - 1.0);
                    float angle = 0.5 * smoothstep(1.5, 12.0, -vPos.z) + firstRingMask * camFactor * 0.5;
                    pos -= scaledCentr;
                    pos = rotate3D(pos, axis, angle);
                    pos += scaledCentr;

                    pos += centr * glowFalloff * mix(0.075, 0.15, rand.z);
                    pos += rand.y * centr * glowFalloff * sin(rand.x * 5.0 + time * 0.5 + (centr.x + centr.y + centr.z) * 15.0) * 0.05;

                    // additional push based on camera coming into view

                    pos += centr * camFactor * 0.15 * firstRingMask;

                    float spinFalloff = falloffsmooth(dist, 8.0, 2.0, 5.0, 0.5);
                    float spinFalloff2 = falloffsmooth(dist, 10.0, 2.0, 8.0, 0.5);

                    float angle1 = spinFalloff * 3.14159 * 0.3;
                    pos.xz = rotate(pos.xz, angle1);

                    float angle2 = spinFalloff2 * 3.14159 * 0.3 + translation.y * 0.25 + 1.5;
                    pos.xy = rotate(pos.xy, angle2);

                    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
                    vGlowPos = rotate(worldPos.xz, -time * 0.5 + translation.y * 2.2);

                    // fade in as camera approaches
                    vFade = falloffsmooth(dist, 2.0, 16.0, 9.0, 0.5);

                    // make first ring fully visible
                    vFade = min(1.0, vFade);

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const lF_fs = `
                ${ae}
                ${Ue}
                ${_a}

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vFalloff;
                varying float vFalloff2;
                varying float vGlow;
                varying float vFade;
                varying float vFirstRingMask;

                uniform sampler2D tMap;
                uniform sampler2D tGlow;
                uniform float uAlpha;
                uniform vec3 uColor1;
                uniform vec3 uColor2;

                void main() {
                    float alpha = 1.0;

                    vec3 color = texture2D(tMap, vUv).rgb;

                    // background gradient
                    vec2 screenUv = gl_FragCoord.xy / resolution;
                    float diagonalGradient = (screenUv.x + screenUv.y) * 0.5;
                    diagonalGradient *= sinenoise1(vec3(screenUv, time * 0.614)) * 0.5 + 0.5;
                    diagonalGradient *= sinenoise1(vec3(screenUv * 2.0, time * 0.17)) * 0.5 + 0.5;
                    vec3 bg = mix(uColor1, uColor2, diagonalGradient);
                    bg *= 1.1;

                    color = mix(bg, color, vFade * 0.95);

                    // darken as camera approaches
                    // color *= vFalloff;

                    // reveal as camera enters igloo entry
                    // color *= vFalloff2;

                    // emissive
                    float falloff = 1.0 - vFalloff;
                    float glowFalloff = smoothstep(0.2, 0.4, falloff);
                    float n1 = sinenoise1(vPos + time * 0.5 + color.r * 5.0) * 0.5 + 0.5;
                    n1 = n1 * 0.5 + 0.5;
                    float camFactor = pow(1.0 - clamp(-cameraPosition.z, 0.0, 1.0), 4.0);
                    color += texture2D(tGlow, vUv).r * vec3(0.5, 0.7, 1.0) * n1 * glowFalloff * 0.8 * camFactor;
                    // vec3 blue = vec3(0.5, 0.7, 1.0) * vFirstRingMask;
                    // float glowModulation = pow(length(vGlowPos - vec2(0.0, 0.5)), 3.0);
                    // color += blue * vGlow * 5.0 * glowFalloff * glowModulation;
                    // color += color * blue * smoothstep(0.9, 1.0, falloff) * glowModulation * 0.5;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const hF_vs = `
                ${ae}
                ${yd}

                attribute float animationmask;
                attribute float iteration;
                attribute float glow;

                uniform float uRotationTime;

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vPosOriginal;
                varying float vGlow;

                void main() {
                    vUv = uv;
                    vGlow = glow;
                    vPosOriginal = position;

                    vec3 pos = position;

                    float t = uRotationTime;


                    // pos.y -= animationmask * 0.015;

                    // animate individual pieces
                    vec3 axis = normalize(vec3(0.0, 0.5, 1.0));
                    axis = rotate3D(axis, vec3(0.0, 1.0, 0.0), t * 1.25 + iteration * 1.2);
                    float angle = 0.03 * animationmask;
                    pos = rotate3D(pos, axis, angle);

                    pos.y -= sin(iteration - t) * 0.01 * animationmask;
                    pos.y -= animationmask * 0.04;

                    // pos.y -= (sin(time + iteration * 0.2) * 0.5 + 0.5) * animationmask * 0.05;
                    // pos.y -= animationmask * 0.03;

                    vPos = pos;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const hF_fs = `
                ${ae}
                ${Ue}
                ${_a}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vPosOriginal;
                varying float vGlow;

                uniform sampler2D tMap;
                uniform sampler2D tPerlin;
                uniform float uAlpha;
                uniform vec3 uColor1;
                uniform vec3 uColor2;

                void main() {
                    float posLen = length(vPos.xz);
                    // baked texture
                    vec3 color = texture2D(tMap, vUv).rgb;
                    color *= mix(0.65, 1.0, vPos.x * 0.5 + 0.5);
                    color += (vPos.x + 1.0) * 0.02;

                    // background gradient
                    vec2 screenUv = gl_FragCoord.xy / resolution;
                    float diagonalGradient = (screenUv.x + screenUv.y) * 0.5;
                    diagonalGradient *= sinenoise1(vec3(screenUv, time * 0.614)) * 0.5 + 0.5;
                    diagonalGradient *= sinenoise1(vec3(screenUv * 2.0, time * 0.17)) * 0.5 + 0.5;
                    vec3 bg = mix(uColor1, uColor2, diagonalGradient);

                    // add a bit of smokeyness to lower part
                    // float perlin = texture2D(tPerlin, vPos.xz * 18.0 + vec2(-time * 0.4, -time * 0.2)).r * 0.08;
                    float depth = smoothstep(0.06, -0.2, vPos.y);

                    // composite final color from baked texture and background gradient
                    float radialGradient = smoothstep(1.4, 1.6, posLen);
                    // color = mix(color, bg, clamp(radialGradient, 0.0, 1.0));

                    // animate alpha on scroll
                    float alpha = falloffsmooth(posLen * 3.0, 0.0, 6.0, 3.0, uAlpha);

                    // fade to distance
                    alpha *= smoothstep(1.99, 1.3, posLen);
                    // float alpha = 1.0;

                    // radial alpha
                    // alpha *= radialGradient;
                    // alpha *= 1.0 - pow(radialGradient, 2.0);

                    // fake shadow
                    float shadow = min(1.0, length(vPos * 1.5 + vec3(1.15, 0.0, -0.55)));
                    shadow = pow(shadow, 2.0);
                    shadow += sin(time * 3.3 + vPos.z * 5.0) * 0.1 + 0.1;
                    shadow += sin(time * 3.1 + vPos.x * 4.0) * 0.1 + 0.1;
                    shadow = mix(0.5, 1.0, shadow);
                    color *= mix(vec3(0.5, 0.7, 1.0) * 0.1, vec3(1.0), shadow);

                    vec3 blue = vec3(0.5, 0.7, 1.0);
                    blue *= 1.0 - radialGradient;
                    float glowModulation = smoothstep(0.087, -0.1, vPosOriginal.y);
                    float animatedGlow = smoothstep(0.087, 0.05, vPosOriginal.y);
                    animatedGlow *= sin(vPos.z * 5.0 + posLen * 10.0 - time * 0.75) * 0.5 + 0.5;
                    // glowModulation = pow(glowModulation, 4.0);
                    color += blue * glowModulation;
                    color += blue * animatedGlow;




                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const uF_vs = `
                ${ae}
                ${Nt}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vNormal;
                varying vec3 vEye;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    // for fresnel
                    vNormal = normalMatrix * normal;
                    vEye = -(modelViewMatrix * vec4(position, 1.0)).xyz;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const uF_fs = `
                ${ae}
                ${Ue}
                ${_a}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vNormal;
                varying vec3 vEye;

                uniform float uAlpha;
                uniform sampler2D tTriangles;

                void main() {

                    vec2 uv = vUv;

                    // correct aspect for cylinder
                    uv.x *= 2.0;

                    vec3 pos = vPos;
                    float t = time * 0.5;

                    // animated noise
                    float noise = sinenoise1(pos * 4.0 + vec3(0.0, t * 0.45, -t * 0.13)) * 0.5 + 0.5;
                    noise *= sinenoise1(pos * 2.0 + vec3(t * 0.3, -t * 0.27, t * 0.2)) * 0.5 + 0.5;
                    noise = sin(noise * 15.0 - t * 7.0) * 0.5 + 0.5;
                    noise = pow(noise, 4.0);

                    // triangle texture, distorted with above noise
                    float triangles = texture2D(tTriangles, uv * 6.0 + vec2(noise * 0.05)).r;

                    // fade at top, edges, slight fresnel
                    float fresnel = 1.0 - max(0.0, dot(normalize(vNormal), normalize(vEye)));
                    float softedge = 1.0 - smoothstep(0.65, 0.99, fresnel);
                    fresnel = mix(fresnel, 1.0, 0.25);
                    float fadetop = 1.0 - smoothstep(0.5, 1.0, vUv.y);

                    // composite final alpha
                    float alpha = (noise * triangles * 2.0 + noise * 0.03) * fresnel * softedge * fadetop;

                    // animate on scroll
                    alpha *= uAlpha;

                    vec3 color = vec3(1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const dF_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = pos;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const dF_fs = `
                ${ae}
                ${Ue}
                ${_a}

                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tDotPattern;
                uniform float uAlpha;
                uniform vec3 uColor1;
                uniform vec3 uColor2;

                float hash12(vec2 p) {
                    vec3 p3  = fract(vec3(p.xyx) * .1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }

                void main() {
                    // background color gradient
                    vec2 screenUv = gl_FragCoord.xy / resolution;
                    float ramp = (screenUv.x + screenUv.y) * 0.5;
                    ramp *= sinenoise1(vec3(screenUv, time * 0.614)) * 0.5 + 0.5;
                    ramp *= sinenoise1(vec3(screenUv * 2.0, time * 0.17)) * 0.5 + 0.5;
                    vec3 color = mix(uColor1, uColor2, ramp);
                    color *= 1.1;

                    // dot pattern
                    vec2 dotUv = vUv * vec2(200.0, 100.0);
                    float dots = texture2D(tDotPattern, dotUv).r;
                    float dotid = hash12(floor(dotUv));
                    float dotfade = 1.0 - abs(fract(dotid + time * 0.1) - 0.5) * 2.0;
                    color += dots * dotfade * 2.0;

                    // animate on scroll
                    // float alpha = falloffsmooth(length(vPos.xz), 0.0, 10.1, 2.0, uAlpha);
                    // color *= alpha;

                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const fF_vs = `
                ${ae}

                attribute float rand;

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying float vRand;

                void main() {
                    vUv = uv;

                    vec3 pos = position;

                    vPos = pos;
                    vRand = rand;

                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const fF_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vRand;

                uniform sampler2D tMap;
                uniform float uAlpha;

                void main() {

                    float alpha = texture2D(tMap, vUv).r;

                    // fade by height
                    alpha *= clamp(vPos.y * 2.0, 0.0, 1.0);

                    // animate fade
                    alpha *= sin(time * 2.0 + vRand * 10.0 + (vPos.x * 2.0 + vPos.z * 2.0)) * 0.5 + 0.5;

                    // fade in on scroll
                    float transition = falloffsmooth(length(vPos.xz), 0.0, 10.0, 3.0, uAlpha);
                    alpha *= transition;
                    alpha *= 0.7;

                    alpha *= uAlpha;

                    vec3 color = vec3(1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const fF_vs2 = `
                ${ae}

                attribute float rand;

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying float vRand;

                void main() {
                    vUv = uv;

                    vec3 pos = position;

                    vPos = pos;
                    vRand = rand;

                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const fF_fs2 = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vRand;

                uniform sampler2D tMap;
                uniform float uAlpha;

                void main() {

                    float alpha = texture2D(tMap, vUv).r;

                    // animate fade
                    alpha *= sin(time * 2.0 + vRand * 10.0 + (vPos.x * 2.0 + vPos.z * 2.0 + vPos.y)) * 0.5 + 0.5;
                    alpha *= 0.25;

                    alpha *= uAlpha;

                    vec3 color = vec3(1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const EF_vs = `
                ${ae}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    // fade in as camera enters igloo
                    float depth = -(modelViewMatrix * vec4(position, 1.0)).z;
                    vFalloff = 1.0 - smoothstep(2.0, 15.0, depth);
                    vFalloff *= smoothstep(0.5, 2.0, depth);

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const EF_fs = `
                ${ae}
                ${Ue}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tWind;

                void main() {
                    vec2 uv = vUv * vec2(0.25, 0.5);
                    uv.x += vPos.z * 0.1;
                    float t = time * 0.15;

                    // layer to create organic smoke
                    float value = texture2D(tWind, uv * 3.0 + vec2(-t, t * 0.7)).r;
                    value *= texture2D(tWind, uv * 4.0 + vec2(-t, t * 0.7)).r;
                    value *= texture2D(tWind, uv * 6.0 + vec2(-t, t * 0.7)).r;

                    // fade at inner and outer part of mesh
                    float fade = 1.0;
                    fade *= smoothstep(0.0, 0.2, vUv.y);
                    fade *= smoothstep(1.0, 0.5, vUv.y);
                    fade *= 1.0 - abs((vUv.x - 0.5) * 2.0);
                    // fade *= 1.0 - smoothstep(1.0, 0.3, vUv.y);
                    value *= fade;

                    // fade by depth
                    value *= vFalloff;

                    // convert to linear(ish)
                    float alpha = value;
                    alpha *= 2.75;
                    alpha = pow(alpha, 3.0);
                    alpha = min(1.0, alpha);

                    vec3 color = vec3(0.85, 0.9, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const SF_vs = `
                ${ae}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = pos;

                    // fade in as camera enters igloo
                    vFalloff = 1.0 - clamp(cameraPosition.y - 1.0, 0.0, 4.0) / 4.0;
                    vFalloff = smoothstep(0.0, 1.0, vFalloff);

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const SF_fs = `
                ${ae}
                ${Ue}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tWind;

                void main() {
                    vec2 uv = vUv * vec2(1.0, 0.25);
                    uv.x += uv.y;
                    float t = time * 0.05;

                    // layer to create organic smoke
                    float value = texture2D(tWind, uv * 3.0 + vec2(-t, t * 0.7)).r;
                    value *= texture2D(tWind, uv * 4.0 + vec2(-t, t * 0.7)).r;
                    value *= texture2D(tWind, uv * 6.0 + vec2(-t, t * 0.7)).r;

                    // fade at inner and outer part of mesh
                    float fade = 1.0;
                    fade *= smoothstep(0.0, 0.2, vUv.y);
                    fade *= smoothstep(1.0, 0.9, vUv.y);
                    // fade *= 1.0 - smoothstep(1.0, 0.3, vUv.y);
                    value *= fade;

                    // convert to linear(ish)
                    float alpha = value;
                    alpha = pow(alpha, 3.0);
                    alpha *= 3.0;
                    // alpha *= vFalloff;

                    vec3 color = vec3(0.85, 0.9, 1.0);
                    // color = vec3(1.0, 0.0, 0.0);
                    // alpha = 1.0;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const MF_vs = `
                ${ae}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    // fade in as camera enters igloo
                    float depth = -(modelViewMatrix * vec4(position, 1.0)).z;
                    vFalloff = 1.0 - smoothstep(2.0, 4.0, depth);
                    vFalloff *= smoothstep(0.4, 1.0, depth);

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const MF_fs = `
                ${ae}
                ${Ue}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tWind;

                void main() {
                    vec2 uv = vUv * vec2(0.25, 0.5);
                    uv.x += uv.y;
                    float t = -time * 0.075;

                    // layer to create organic smoke
                    float wind = texture2D(tWind, uv * 3.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 4.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 6.0 + vec2(-t, t * 0.7)).r;

                    float value = wind;

                    // fade at inner and outer part of mesh
                    float fade = 1.0;
                    fade *= smoothstep(0.3, 0.4, vUv.x);
                    fade *= smoothstep(0.6, 0.5, vUv.x);
                    value *= fade;

                    float glowMask = smoothstep(0.3, 0.45, vUv.x) * smoothstep(0.8, 0.4, vUv.x);
                    value += glowMask * 0.3;
                    value += pow(glowMask, 2.0) * wind * 0.2;

                    // fade by depth
                    value *= vFalloff;

                    // convert to linear(ish)
                    float alpha = value;
                    alpha *= 1.7;
                    alpha = pow(alpha, 4.0);
                    alpha = min(1.0, alpha);

                    // fade in when scene transitions in
                    float camFactor = pow(1.0 - clamp(-cameraPosition.z, 0.0, 1.0), 4.0);
                    alpha *= camFactor;

                    vec3 color = vec3(0.65, 0.8, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const bF_vs = `
                ${ae}
                ${Nt}
                ${Ue}

                attribute float glow;

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying float vFalloff;
                varying float vFalloff2;
                varying float vFade;
                varying float vGlow;
                varying float vDist;
                varying vec2 vGlowPos;

                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vUv = uv;
                    vGlow = glow;
                    vPos = position;

                    vec3 pos = position;
                    vec3 translation = getMatrixTranslation(modelMatrix);

                    // rotate based on camera distance
                    float dist = distance(cameraPosition, translation);

                    float spinFalloff = falloffsmooth(dist, 8.0, 2.0, 5.0, 0.5);
                    float spinFalloff2 = falloffsmooth(dist, 10.0, 2.0, 8.0, 0.5);

                    float firstRingMask = falloff(translation.y, -4.5, -4.51, 0.01, 0.5);

                    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
                    float depth = -mvPos.z;
                    vFalloff = smoothstep(3.5, 2.3, depth);


                    // falloff = smoothstep(0.0, 1.0, falloff);
                    // falloff = pow(falloff, 2.0);

                    // idle rotation
                    // pos.xy = rotate(pos.xy, -time * 0.1);

                    float angle1 = spinFalloff * 3.14159 * 0.25 * (1.0 - firstRingMask);
                    pos.xz = rotate(pos.xz, angle1);

                    float angle2 = spinFalloff2 * 3.14159 * 0.25 + translation.y * 0.5;
                    pos.xy = rotate(pos.xy, angle2);

                    // // fade in as camera enters igloo
                    // vec3 iglooEntrance = vec3(0.0, 0.0, 1.0);
                    // vFalloff2 = 1.0 - clamp(cameraPosition.y - 1.0, 0.0, 4.0) / 4.0;
                    // vFalloff2 = smoothstep(0.0, 1.0, vFalloff2);

                    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
                    vWorldPos = worldPos.xyz;
                    vGlowPos = rotate(worldPos.xz, -time * 0.5 + translation.y * 2.2);

                    gl_Position = projectionMatrix * mvPos;
                }
            `;
export const bF_fs = `
                ${ae}
                ${Ue}
                ${_a}
                ${Zo}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying float vFalloff;

                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                void main() {
                    float alpha = 1.0;

                    float y = length(vUv - 0.5) * 2.0;

                    float circleMask = 1.0 - step(0.98, y);
                    float radialMask = smoothstep(0.5, 1.0, y);
                    float circleEdgeMask = smoothstep(0.9, 0.85, y);

                    float noise = texture2D(tNoise, vUv * 0.25 + vec2(vWorldPos.y)).r;
                    noise *= texture2D(tNoise, vUv * 0.8 + vec2(vWorldPos.y)).r;
                    noise = sin(noise * 13.0 + time - y * 10.0) * 0.5 + 0.5;
                    float mask = aastep(0.2, noise) * (1.0 - noise * 0.75);

                    // float n1 = aastep(0.1, noise) * (1.0 - pow(noise, 2.0));
                    // alpha = max(alpha, n1);

                    float triangles = texture2D(tTriangles, vUv * 2.0 + noise * 0.04).r * 4.0;

                    // shape effect
                    alpha = triangles * mask;
                    alpha += pow(mask, 5.0) * 0.5;
                    alpha += radialMask * 0.5;
                    alpha *= circleMask;
                    alpha = min(1.0, alpha);

                    // clip to circle
                    alpha *= circleEdgeMask;

                    alpha *= smoothstep(0.45 - vFalloff * 0.25, 0.75 - vFalloff * 0.3, length(vUv - 0.5));
                    float camFactor = (1.0 - clamp(-cameraPosition.z * 8.0, 0.0, 1.0));
                    alpha *= camFactor;

                    // fade as camera appears
                    // alpha *= 1.0 - pow(vFalloff, 2.0);

                    vec3 color = vec3(0.7, 0.8, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const TF_vs = `
                ${ae}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = position;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const TF_fs = `
                ${ae}
                ${Ue}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tWind;

                void main() {
                    vec2 screenUv = gl_FragCoord.xy / resolution;

                    vec2 uv = vUv * vec2(0.5, 1.0);
                    uv.x -= uv.y;
                    float t = -time * 0.075;

                    // layer to create organic smoke
                    float wind = texture2D(tWind, uv * 1.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 2.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 3.0 + vec2(-t, t * 0.7)).r;

                    float value = wind;

                    // fade at inner and outer part of mesh
                    float fade = 1.0;
                    fade *= smoothstep(0.135, 0.25, vUv.x);
                    fade *= smoothstep(1.0, 0.3, vUv.x);
                    value *= fade;

                    float glowMask = smoothstep(0.3, 0.45, vUv.x) * smoothstep(0.8, 0.4, vUv.x);
                    // value += glowMask * 0.3;
                    // value += pow(glowMask, 2.0) * wind * 0.2;

                    // fade by depth
                    // value *= vFalloff;

                    // convert to linear(ish)
                    float alpha = value;
                    alpha *= 1.8;
                    alpha = pow(alpha, 2.0);
                    alpha += pow(screenUv.x, 2.0) * fade * 0.2;

                    // inner circle
                    float innerCircle = smoothstep(0.0, 0.1, vUv.x) * smoothstep(0.4, 0.1, vUv.x);
                    alpha += innerCircle * fade * 0.4 * screenUv.x;
                    alpha += innerCircle * wind * screenUv.x;

                    vec3 color = vec3(0.9, 0.95, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const IF_vs = `
                ${ae}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    vPos = position;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const IF_fs = `
                ${ae}
                ${Ue}

                varying float vFalloff;
                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tWind;
                uniform float uAlpha;

                void main() {
                    vec2 screenUv = gl_FragCoord.xy / resolution;

                    vec2 uv = vUv * vec2(0.5, 1.0);
                    uv.x -= uv.y;
                    float t = time * 0.05 + 0.5;

                    // layer to create organic smoke
                    float wind = texture2D(tWind, uv * 1.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 2.0 + vec2(-t, t * 0.7)).r;
                    wind *= texture2D(tWind, uv * 3.0 + vec2(-t, t * 0.7)).r;

                    float value = wind;

                    // fade at inner and outer part of mesh
                    float fade = 1.0;
                    fade *= smoothstep(0.4, 0.5, vUv.x);
                    fade *= smoothstep(1.0, 0.4, vUv.x);
                    value *= fade;

                    float glowMask = smoothstep(0.3, 0.45, vUv.x) * smoothstep(0.8, 0.4, vUv.x);
                    // value += glowMask * 0.3;
                    // value += pow(glowMask, 2.0) * wind * 0.2;

                    // fade by depth
                    // value *= vFalloff;

                    // convert to linear(ish)
                    float alpha = value;
                    alpha *= 3.0;
                    alpha = pow(alpha, 3.0);
                    alpha += pow(screenUv.x, 2.0) * fade * 0.15;

                    // animation
                    alpha *= uAlpha;

                    vec3 color = vec3(0.9, 0.95, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const BF_vs = `
            ${ae}

            attribute vec3 random;

            varying vec2 vUv;
            varying float vLightFalloff;

            uniform float uRotation;

            void main() {
                vUv = uv;
                float t = time * 0.1;
                vec3 pos = position;
                pos.x += sin(t * 0.4 + position.z * 2.5) * 0.75;
                pos.y += sin(t * 0.2 + position.x * 2.5) * 0.75;
                pos.z += sin(t * 0.2 + position.y * 2.5) * 0.75;

                // pos.x = max(0.22, pos.x);
                // pos.z = max(0.22, pos.z);

                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

                // scale larger with screen gradient
                vec2 ndc = gl_Position.xy / gl_Position.w;
                float size = mix(7.0, 12.0, random.x);
                gl_PointSize = size * resolution.y * 0.002;

                // random flicker
                vLightFalloff = sin(time * 1.8 + random.y * 22.43) * 0.4 + 0.6;
                vLightFalloff *= smoothstep(0.2, 0.24, length(pos.xz));
                vLightFalloff *= 1.25;
            }
        `;
export const BF_fs = `
            ${ae}

            varying vec2 vUv;
            varying float vLightFalloff;

            uniform float uAlpha;

            void main() {
                vec2 uv = gl_PointCoord.xy;
                uv.y = 1.0 - uv.y;

                float circularGrad = 1.0 - clamp(length(uv - 0.5) * 2.0, 0.0, 1.0);
                circularGrad *= pow(uv.x, 2.0);
                circularGrad = pow(circularGrad, 2.0);

                vec3 color = vec3(1.0);
                float alpha = circularGrad * vLightFalloff;
                alpha *= uAlpha;

                gl_FragColor = vec4(color, alpha);
            }
        `;
export const CF_vs = `
                ${ae}
                ${Cg}

                attribute vec3 random;

                varying vec3 vWorldPos;
                varying vec3 vMvPos;
                varying vec3 vRandom;
                varying float vFalloff;
                varying float vAngle;
                varying float vAlpha;

                uniform sampler2D tNoise;

                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vRandom = random;
                    vAngle = random.y * 3.14 * 2.0 + mix(0.5, 0.2, random.x);
                    vAngle -= time * mix(0.5, 1.0, random.x * 1.3);

                    vec3 pos = position;

                    float t = time;
                    t *= mix(0.2, 1.0, random.x);

                    pos.y -= mix(0.4, 0.7, fract(random.x + random.z + random.y)) * time;

                    float angle = t * 0.5 + pos.y;
                    pos.x += sin(angle) * 0.4;
                    pos.z += cos(angle) * 0.4;
                    pos.xz = rotate(pos.xz, t * 0.5);


                    pos = treadmill(pos, vec3(3.0, 4.0, 3.0));

                    vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;

                    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
                    vMvPos = mvPos.xyz;

                    // fade at ends
                    vAlpha = 1.0;
                    vAlpha *= smoothstep(8.0, 0.0, -vWorldPos.y);
                    vAlpha *= smoothstep(0.0, 2.0, -vWorldPos.y);

                    // circular gradient fade
                    vAlpha *= 1.0 - min(1.0, length(vWorldPos.xz) * 0.5);

                    // fade near camera
                    vAlpha *= smoothstep(0.5, 1.0, -vMvPos.z);

                    // fade far from camera
                    vAlpha *= smoothstep(0.0, 2.0, -vMvPos.z);

                    vAlpha *= sin(time + random.x + random.z * 13.0) * 0.5 + 0.5;
                    vAlpha *= 0.3;

                    gl_Position = projectionMatrix * mvPos;
                    // gl_PointSize = resolution.y / mix(75.0, 125.0, random.z);
                    float size = 50.0;
                    gl_PointSize = size / length(mvPos.xyz) * (resolution.y / 1300.0);
                }
            `;
export const CF_fs = `
                ${ae}
                ${Ue}

                varying vec3 vWorldPos;
                varying vec3 vNoise;
                varying vec3 vMvPos;
                varying vec3 vRandom;
                varying float vFalloff;
                varying float vAngle;
                varying float vAlpha;

                uniform sampler2D tNumbers;

                uniform float uProgress;
                uniform float uAlpha;

                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vec2 uv = gl_PointCoord.xy;

                    vec3 color = vec3(1.0);
                    float alpha = vAlpha;

                    // circle shape
                    float circularGrad = 1.0 - length(uv - 0.5) * 2.0;
                    alpha *= circularGrad;

                    uv -= 0.5;
                    uv = rotate(uv, vAngle);
                    uv += 0.5;

                    float squish = pow(1.0 - abs(uv.x - 0.5), floor(vRandom.y * 3.0 + 2.0));
                    alpha *= squish;
                    alpha = clamp(alpha, 0.0, 1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const DF_vs = `
                ${ae}

                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const DF_fs = `
                ${ae}
                ${_a}
                ${Uc}
                ${PF}
                ${Rc}

                uniform sampler2D tDiffuse;

                uniform sampler2D tBlue;
                uniform vec2 uBlueOffset;

                uniform sampler2D tScroll;
                uniform float uRingProximity;
                uniform vec3 uSquareAttr;

                varying vec2 vUv;

                void main() {
                    vec2 uv = vUv;
                    vec3 scene;

                    vec3 noise = getNoise(tBlue, gl_FragCoord.xy, uBlueOffset).rgb;

                    if (uRingProximity > 0.0) {

                        // main distortion
                        uv -= 0.5;
                        uv.x *= aspect;
                        float angle = atan(uv.y, uv.x);
                        float dist = length(uv);

                        const float bluramount = 0.3;

                        float angle1 = angle + bluramount * (noise.r - 0.5) * uRingProximity;
                        vec2 newUv1 = vec2(cos(angle1), sin(angle1)) * dist;
                        newUv1.x /= aspect;
                        newUv1 += 0.5;

                        // squares
                        float dispSquares = texture2D(tScroll, newUv1 * 1.5 + uSquareAttr.rg).g * 2.0 - 1.0;
                        newUv1 += dispSquares * 0.01 * uSquareAttr.b * uRingProximity;

                        // read color
                        scene = texture2D(tDiffuse, newUv1).rgb;

                        // highlight only when not already white
                        if (length(scene) < length(vec3(1.0))) {
                            scene = rgb2hsv(scene);
                            scene.g += 0.05 * uRingProximity;
                            scene.b += 0.075 * uRingProximity;
                            scene = hsv2rgb(scene);
                        }

                    } else {
                        scene = texture2D(tDiffuse, uv).rgb;
                    }

                    vec3 sceneColor = scene;

                    // glare
                    float diagonalGradient = pow(vUv.x * vUv.y, 2.0);
                    sceneColor += diagonalGradient * (sinenoise1(vec3(vUv.x * aspect, vUv.y, time * 0.5)) * 0.4 + 0.4) * vec3(0.8, 0.9, 1.0) * noise.b * 2.0;

                    gl_FragColor = vec4(clamp(sceneColor, 0.0, 1.0), 1.0);
                }
            `;
export const oF_vs = `
                ${ae}

                varying vec2 vUv;


                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vUv = uv;

                    vec3 pos = position;
                    pos.xz = rotate(pos.xz, -time * 0.2);

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const oF_fs = `
                ${ae}

                varying vec2 vUv;

                void main() {

                    vec3 color = vec3(2.0);

                    // draw ring
                    float dist = length(vUv - 0.5);
                    float alpha = smoothstep(0.5, 0.3, dist);
                    alpha *= smoothstep(0.3, 0.4, dist);
                    alpha *= smoothstep(0.03, 0.1, abs(vUv.x - 0.5));
                    // alpha *= smoothstep(0.04, 0.09, abs(vUv.y - 0.5));

                    // subtle animation
                    alpha *= mix(1.0, 0.8, sin(time * 2.0 + dist + vUv.x * 2.0 + vUv.y) * 0.5 + 0.5);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const wF_vs = `
                    ${ae}

                    attribute vec4 rand;
                    attribute vec2 texuv;
                    uniform sampler2D tTexture1;
                    uniform sampler2D tTexture2;

                    uniform float uSize;

                    varying float vShadow;
                    varying float vVel;
                    varying float vY;

                    void main() {
                        vec4 posData = texture2D(tTexture1, texuv);
                        vec4 velData = texture2D(tTexture2, texuv);

                        vec3 pos = posData.xyz;
                        vec4 vPos = modelViewMatrix * vec4(pos, 1.0);
                        float size = uSize;

                        vShadow = posData.w;
                        vVel = velData.w;
                        vY = posData.y;

                        gl_Position = projectionMatrix * vPos;
                        gl_PointSize = size / length(vPos.xyz) * (resolution.y / 1300.0);
                    }
                `;
export const wF_fs = `
                    ${ae}
                    ${Zo}
                    ${Ht}
                    ${yd}
                    ${AF}

                    uniform vec3 uColorLight;
                    uniform vec3 uColorDark;
                    uniform vec3 uColorInitial;
                    uniform vec3 uColorFast;

                    uniform vec3 uLightPos;

                    uniform float uVisible;
                    uniform float uAlpha;
                    uniform float uInitialGlow;

                    varying float vShadow;
                    varying float vVel;
                    varying float vY;

                    void main() {
                        float alpha = step(length(gl_PointCoord.xy - 0.5), 0.5) * uVisible;
                        if (alpha < 0.001) discard;

                        // calculate normal
                        vec2 uv = 2.0 * gl_PointCoord.xy - 1.0;
                        vec3 n = vec3(uv, sqrt(1.0 - clamp(dot(uv, uv), 0.0, 1.0)));
                        n.y = 1.0 - n.y;

                        // calculate light direction
                        float lightShadow = max(0.0, dot(normalize(rotateY(3.1416) * uLightPos), normalize(n)));
                        float ramp = lightShadow * vShadow;

                        // base color
                        vec3 color = mix(uColorDark, uColorLight, ramp);

                        // highlight color for velocity
                        color = mix(color, uColorFast, pow(fit(vVel, 0.003, 0.005, 0.0, 1.0), 2.0));

                        // poor's man motion blur
                        alpha *= max(uInitialGlow, pow(fit(vVel, 0.002, 0.007, 1.0, 0.0), 2.0) * 0.5 + 0.5);

                        // we do a blending trick here. the initial hidden state requires: alpha 0, uInitialGlow 1 and color white
                        // alpha must be animated first and the color used will be
                        vec3 fadeInColor = mix(vec3(1.0), uColorInitial, linearstep(0.0, 1.0, uAlpha));
                        color = mix(color, fadeInColor, uInitialGlow);

                        gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha * uAlpha);
                    }
                `;
export const wF_vs2 = `
                    attribute vec4 rand;
                    varying vec4 vRand;
                    void main() {
                        vRand = rand;
                        gl_Position = vec4(position, 1.0);
                    }
                `;
export const wF_fs2 = `

                    varying vec4 vRand;

                    #define outPos pc_fragColor
                    uniform sampler2D tTexture1;

                    layout(location = 1) out highp vec4 outVel;
                    uniform sampler2D tTexture2;

                    uniform sampler2D tOrig;
                    uniform sampler2D tVel;

                    uniform mat4 uProjMatrix;
                    uniform mat4 uViewMatrix;
                    uniform mat4 uModelMatrix;

                    uniform float uCubeSize;
                    uniform vec3 uLightPos;
                    uniform float uRotation;
                    uniform float uAdditionalNoise;
                    uniform float uShowNoise;
                    uniform float uInteractForce;

                    #ifdef GL_FRAGMENT_PRECISION_HIGH
                        precision highp sampler3D;
                    #else
                        precision mediump sampler3D;
                    #endif
                    uniform sampler3D tVolume;
                    uniform float uVolumeScale;

                    ${ae}
                    ${pF}
                    ${mF}
                    ${yd}

                    void main() {
                        ivec2 uv = ivec2(gl_FragCoord.xy);
                        vec4 currentPos = texelFetch(tTexture1, uv, 0);
                        vec4 currentVel = texelFetch(tTexture2, uv, 0);
                        float positionLimit = uCubeSize * 0.5;

                        // constant rotation
                        mat3 rotMatrix = rotateY(uRotation);

                        // sample volume
                        vec3 samplePos = rotMatrix * (currentPos.xyz / uCubeSize) * uVolumeScale + 0.5;

                        vec4 volData = texture(tVolume, samplePos);
                        vec3 grad = normalize(volData.rgb * 2.0 - 1.0) * rotMatrix;
                        float dist = (volData.a * 2.0 - 1.0) * 2.0;

                        // velocity

                        // fluid sim interaction
                        float pushForce = 0.0005;
                        vec4 wPos = uModelMatrix * vec4(currentPos.xyz, 1.0);
                        vec4 vPos = uViewMatrix * wPos;
                        vec4 posProjected = uProjMatrix * vPos;
                        vec2 uvScreen = (posProjected.xy / posProjected.w + 1.0) * 0.5;
                        vec3 vel = texture2D(tVel, uvScreen).xyz;
                        vec3 up = vec3(uViewMatrix[0][1], uViewMatrix[1][1], uViewMatrix[2][1]);
                        vec3 right = vec3(uViewMatrix[0][0], uViewMatrix[1][0], uViewMatrix[2][0]);
                        vec3 disp = right * vel.x + up * vel.y;
                        currentVel.xyz += disp * pushForce * dtRatio * uInteractForce;
                        float invFluidStrength = 1.0 - length(vel) * 0.65 * uInteractForce;

                        float additionalNoise = max(uAdditionalNoise, uShowNoise);

                        // add curl noise
                        float force1 = 0.0002 * (0.7 + 0.3 * vRand.z) + 0.0004 * additionalNoise;
                        currentVel.xyz += BitangentNoise4D(vec4((currentPos.xyz) * 7.0, time * (1.0 + 0.7 * vRand.y))) * force1 * dtRatio;

                        // towards origanl position
                        vec4 origPos = texelFetch(tOrig, uv, 0);
                        vec3 toOrig = origPos.xyz - currentPos.xyz;
                        currentVel.xyz += (origPos.xyz - currentPos.xyz) * 0.001 * dtRatio * invFluidStrength;

                        // towards the surface
                        float force2 = 0.0015 * (0.7 + 0.3 * vRand.w);
                        float signForce = mix(0.0, -0.3, sign(dist) + 1.0);
                        currentVel.xyz += grad * force2 * signForce * dtRatio * invFluidStrength;

                        // friction
                        currentVel.xyz *= frictionFPS(0.9, dtRatio);

                        // position

                        // add vel to position
                        currentPos.xyz += currentVel.xyz * dtRatio;

                        // clamp position to a cube -> switch to cylinder
                        currentPos.y = clamp(currentPos.y, -0.34, 0.35);
                        currentPos.xz = normalize(currentPos.xz) * clamp(length(currentPos.xz), 0.0, 0.275);

                        // https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering
                        vec3 lightPos = normalize(uLightPos);
                        float wrap = 0.25;
                        float dp = dot(lightPos, grad);
                        float wrapDiffuse = max(0.0, (dp + wrap) / (1.0 + wrap));

                        // bounce
                        dp = -dp;
                        wrapDiffuse += max(0.0, dp) * 0.1;

                        // particles inside the volume are dark
                        // currentPos.a = lerpFPS(currentPos.a, mix(wrapDiffuse * 0.2, wrapDiffuse, smoothstep(-0.05, -0.001, dist)), 0.2, dtRatio);
                        float targetShadow = mix(wrapDiffuse * 0.2, wrapDiffuse, smoothstep(-0.05, -0.001, dist));
                        currentPos.a = mix(targetShadow, currentPos.a, additionalNoise);

                        // save the length of the velocity interpolated for emissiviness
                        currentVel.a = lerpFPS(currentVel.a, length(currentVel.xyz), 0.035, dtRatio);

                        outVel = currentVel;
                        outPos = currentPos;
                    }
                `;
export const k3_vs = `
                ${ae}

                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const k3_fs = `
                ${ae}
                ${Uc}

                varying vec2 vUv;

                uniform float uProgress;
                uniform vec3 uColor1;
                uniform vec3 uColor2;
                uniform sampler2D tPerlin;
                uniform sampler2D tDotPattern;
                uniform sampler2D tBlue;
                uniform vec2 uBlueOffset;

                float hash12(vec2 p) {
                    vec3 p3  = fract(vec3(p.xyx) * .1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }

                float quadraticInOut(float t) {
                    float p = 2.0 * t * t;
                    return t < 0.5 ? p : -p + (4.0 * t) - 1.0;
                }

                void main() {
                    vec2 screenUv = vUv;
                    screenUv.x *= aspect;
                    screenUv *= 0.3;

                    float t = time * 0.075;

                    vec2 offset1 = vec2(-t, t * 0.25);
                    vec2 offset2 = vec2(t, -t * 0.5);

                    // match scroll
                    offset1.y -= uProgress * 0.25;
                    offset1.y -= uProgress * 0.4;

                    // perlin noise
                    float perlin = texture2D(tPerlin, screenUv + offset1).r;
                    perlin += texture2D(tPerlin, screenUv * 0.5 + offset2).r;
                    perlin *= 0.5;
                    vec3 color = mix(uColor1, uColor2, perlin);

                    // dot pattern
                    vec2 dotUv = screenUv * 45.0;
                    dotUv += vec2(0.0, -uProgress * 10.0);
                    float dots = texture2D(tDotPattern, dotUv).r;
                    float dotid = hash12(floor(dotUv));
                    float dotfade = 1.0 - abs(fract(dotid + time * 0.1) - 0.5) * 2.0;
                    color += dots * dotfade;

                    // blue noise to prevent banding
                    vec4 noise = getNoise(tBlue, gl_FragCoord.xy, uBlueOffset);
                    color += noise.rgb * 0.05;

                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const z3_vs = `
                ${ae}

                attribute vec3 centr;

                varying vec2 vUv;
                varying float vAlpha;

                uniform float uProgress;
                uniform sampler2D tPerlin;

                void main() {
                    // text animated in screen space, not world space
                    vec3 localpos = position - centr;
                    vec3 offset = centr;
                    offset.x /= aspect;

                    float depth = offset.z * 0.5 + 0.5;

                    // scale
                    localpos.x /= aspect;
                    localpos *= 2.5;
                    localpos *= mix(1.0, 2.0, depth);

                    // match scroll
                    offset.y = fract((offset.y * 0.5 + 0.5) + uProgress * 1.25 * depth) * 2.0 - 1.0;

                    // spread apart
                    offset *= 1.7;

                    vec3 pos = localpos + offset;

                    // fade
                    vAlpha = texture2D(tPerlin, pos.xz * 3.0 + time * 0.075 + offset.z * 10.0).r;
                    vAlpha = smoothstep(0.1, 0.6, vAlpha);

                    vUv = uv;
                    gl_Position = vec4(pos, 1.0);
                    // gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const z3_fs = `
                ${ae}
                ${Uc}

                varying vec2 vUv;
                varying float vAlpha;

                uniform float uProgress;
                uniform vec3 uColor1;
                uniform sampler2D tMap;

                float hash12(vec2 p) {
                    vec3 p3  = fract(vec3(p.xyx) * .1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }

                void main() {
                    vec2 uv = vUv;

                    float alpha = texture2D(tMap, uv).r * vAlpha * 1.2;
                    vec3 color = vec3(1.0);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const rF_vs = `
                ${ae}

                attribute vec3 color;
                attribute vec3 centr;
                attribute float primrand;

                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tNoise;
                uniform float uProgress;

                mat4 rotation3D(vec3 axis, float angle) {
                    axis = normalize(axis);
                    float s = sin(angle);
                    float c = cos(angle);
                    float oc = 1.0 - c;

                    return mat4(oc * axis.x * axis.x + c, oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,
                                oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c, oc * axis.y * axis.z - axis.x * s,  0.0,
                                oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,  0.0,
                                0.0, 0.0, 0.0, 1.0);
                }

                void main() {
                    vUv = uv;
                    vPos = position;

                    // construct a static viewMatrix, to ignore camera position
                    mat4 viewMatrixCopy = viewMatrix;
                    viewMatrixCopy[0] = vec4(1.0, 0.0, 0.0, 0.0);
                    viewMatrixCopy[1] = vec4(0.0, 1.0, 0.0, 0.0);
                    viewMatrixCopy[2] = vec4(0.0, 0.0, 1.0, 0.0);
                    viewMatrixCopy[3] = vec4(0.0, 0.0, -5.0, 1.0);

                    // rotate with scroll
                    vec3 customPos = position;
                    customPos -= centr;
                    customPos = (rotation3D(vec3(0.0, 0.0, 1.0), uProgress * 5.0 * mix(0.1, 0.5, primrand) + time * 0.2 * primrand) * vec4(customPos, 1.0)).xyz;
                    // responsive x offset
                    vec3 offset = centr * vec3(clamp(aspect * 0.5, 0.65, 1.0), 1.0, 1.0);
                    offset.y -= 5.0;
                    customPos += offset;

                    // translate with scroll
                    customPos.y += uProgress * 10.0;

                    gl_Position = projectionMatrix * viewMatrixCopy * modelMatrix * vec4(customPos, 1.0);

                }
            `;
export const rF_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;

                uniform sampler2D tMap;

                uniform float uProgress;
                uniform float uAlpha;

                void main() {
                    vec3 color = vec3(1.0);
                    float alpha = texture2D(tMap, vUv).r;

                    // idle animation
                    float idleAnimation = sin((vPos.x + vPos.y) * 5.0 + time * 3.0) * 0.5 + 0.5;
                    idleAnimation *= cos(vPos.y * 10.0 + alpha * 3.0 + time * 2.0) * 0.5 + 0.5;
                    idleAnimation *= sin(vPos.y * 2.0 + time * 2.0) * 0.5 + 0.5;
                    alpha = idleAnimation * 0.9 * alpha + 0.1 * alpha;
                    alpha *= 0.65;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const N3_vs = `
                ${ae}

                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const N3_fs = `
                ${ae}

                uniform sampler2D tDiffuse;

                varying vec2 vUv;

                ${xE}

                uniform sampler3D tLUT;
                uniform float uLUTSize;
                uniform float uLUTIntensity;

                vec3 hash32(vec2 p) {
                    vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
                    p3 += dot(p3, p3.yxz+33.33);
                    return fract((p3.xxy+p3.yzz)*p3.zyx);
                }

                void main() {
                    vec2 uv = vUv;

                    // get scene applying color correction
                    vec4 scene = texture2D(tDiffuse, uv);
                    vec3 sceneColor = apply3DLUTTetrahedral(scene.rgb, tLUT, uLUTSize, uLUTIntensity);

                    gl_FragColor = vec4(sceneColor, 1.0);
                }
            `;
