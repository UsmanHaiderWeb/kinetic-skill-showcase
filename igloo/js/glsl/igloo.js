import { ae, Ue, Ht, Rc, Uc, d3, xE, ii, Zo, I3, Cg, Cr, Nt } from './chunks.js';
export const f3_vs = `
                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const f3_fs = `
                ${ae}
                ${Ht}
                ${Ue}
                ${Rc}
                ${Uc}

                #define CA_ITERATIONS 5
                ${d3}

                uniform sampler2D tScene1;
                uniform sampler2D tScene2;
                uniform sampler2D tScroll;
                uniform sampler2D tBlue;
                uniform vec2 uBlueOffset;
                uniform float uProgress;
                uniform float uProgressVel;

                uniform sampler2D tDetail;
                uniform sampler2D tCubes;
                uniform sampler2D tFrost;
                uniform bool uInCubes;
                uniform float uDetailProgress;
                uniform float uDetailProgress2;

                varying vec2 vUv;

                void main() {

                    vec3 color = vec3(0.0);

                    /*
                    // horizontal cut effect that reacts to velocity
                    float slope = 0.15 * uProgressVel * aspect * step(0.0, uProgress);
                    float inclination = mix(1.0 - vUv.x, vUv.x, step(slope, 0.0));
                    float cut = aastep(vUv.y + inclination * abs(slope), fit(uProgress, 0.0, 1.0, 0.0, 1.0 + abs(slope)));
                    */

                    if (uProgress > 0.0) {
                        // cut
                        vec2 uvTex = vUv - 0.5;
                        uvTex.x *= aspect;
                        uvTex += 0.5;
                        vec3 scrollTex = texture2D(tScroll, uvTex * 1.0).rgb;

                        // slope displacement
                        float slopeDisp = (scrollTex.b * 2.0 - 1.0) * 0.4;
                        float slope = -0.2 * aspect * step(0.0, uProgress);
                        float inclination = mix(1.0 - vUv.x + slopeDisp, vUv.x + slopeDisp, step(slope, 0.0));
                        float incProgress = fit(uProgress, 0.0, 1.0, 0.0, 1.0 + abs(slope));

                        // cromatic aberration
                        float cutDiagonalBlur = falloff(vUv.y + inclination * abs(slope), 0.0, 1.0, 2.0, incProgress);

                        // tech displacement
                        float cutDiagonalDisplacement = falloff(vUv.y + inclination * abs(slope), 0.0, 1.0, 0.9, incProgress);
                        float cutDisp = falloff(scrollTex.g, 0.0, 1.0, 1.0, cutDiagonalDisplacement);

                        // ice cut
                        float cutDiagonal = falloff(vUv.y + inclination * abs(slope), 0.0, 1.0, 0.2, incProgress);
                        float cut = falloff(scrollTex.r, 0.0, 1.0, 2.0, cutDiagonal);

                        // vars
                        const float parallaxY = 0.4;
                        const float displacement = 0.025;

                        // add blue noise to hide the seams from the chromatic aberration
                        vec4 noise = getNoise(tBlue, gl_FragCoord.xy, uBlueOffset);

                        // mix with optimization to save texture reads
                        vec3 scene1 = vec3(0.0);
                        vec3 scene2 = vec3(0.0);
                        float modulator = 12.0 * smoothstep(1.0, 0.7, abs(vUv.x * 2.0 - 1.0)) * smoothstep(1.0, 0.7, abs(vUv.y * 2.0 - 1.0));
                        if (cut < 1.0) scene1 = chromatic_aberration(tScene1, vUv - vec2(0.0, parallaxY * power2In(uProgress) + displacement * cutDisp), modulator, cutDiagonalBlur * noise.r).rgb;
                        if (cut > 0.0) scene2 = chromatic_aberration(tScene2, vUv + vec2(0.0, parallaxY * power2In(1.0 - uProgress) + displacement * (1.0 - cutDisp)), modulator, (1.0 - cutDiagonalBlur) * noise.g).rgb;
                        color = clamp(mix(scene1, scene2, cut), vec3(0.0), vec3(1.0));

                    } else {
                        // detail overlay
                        if (uInCubes && uDetailProgress > 0.0) {
                            if (uDetailProgress < 1.0 || uDetailProgress2 < 1.0) {
                                // normalized uv
                                vec2 uvTex = vUv - 0.5;
                                uvTex.x *= aspect;
                                uvTex += 0.5;

                                // transition
                                float transition = fit(uDetailProgress, 0.4, 1.0, 0.0, 1.0);

                                // blue noise to hide the seams from the chromatic aberration
                                vec4 noise = getNoise(tBlue, gl_FragCoord.xy, uBlueOffset);
                                float modulator = 8.0 * smoothstep(1.0, 0.5, abs(vUv.x * 2.0 - 1.0)) * smoothstep(1.0, 0.5, abs(vUv.y * 2.0 - 1.0));

                                // tech displacement
                                vec2 techDisp = uvTex - 0.5;
                                techDisp *= 0.1;
                                float tTech = texture(tScroll, techDisp).g * 2.0 - 1.0;
                                float dispTechStr = 0.005;
                                vec2 dispTech = vec2(1.0, 0.0) * tTech * dispTechStr;

                                // ice displacement
                                vec2 uvDisp = uvTex - 0.5;
                                uvDisp *= 5.0;
                                uvDisp *= (1.0 - uDetailProgress);
                                float tDisp = texture(tFrost, uvDisp).r * 2.0 - 1.0;
                                float dispStr = 0.1;
                                vec2 disp = vec2(1.0, 0.0) * tDisp * dispStr;
                                disp += vec2(0.0, 1.0) * tDisp * dispStr;

                                vec3 scene;
                                if (transition < 1.0) {
                                    vec2 sceneIceDisp = disp * power1In(fit(uDetailProgress, 0.1, 0.9, 0.0, 1.0));
                                    vec2 sceneTechDisp = dispTech * power4Out(uDetailProgress);
                                    scene = chromatic_aberration(tCubes, vUv + sceneIceDisp + sceneTechDisp, modulator, power2Out(uDetailProgress) * noise.r).rgb;
                                }

                                vec3 detail;
                                if (transition > 0.0) {
                                    vec2 detailIceDisp = disp * fit(uDetailProgress, 0.1, 0.9, 1.0, 0.0);
                                    vec2 detailTechDisp = dispTech * fit(uDetailProgress2, 0.7, 1.0, 1.0, 0.0);
                                    detail = chromatic_aberration(tDetail, vUv + detailIceDisp + detailTechDisp, modulator, power2Out(1.0 - uDetailProgress2) * noise.r).rgb;
                                }

                                // mix both scenes
                                color = mix(scene, detail, transition);
                            } else {
                                color = texture2D(tDetail, vUv).rgb;
                            }
                        } else {
                            color = texture2D(tScene1, vUv).rgb;
                        }
                    }

                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const p3_vs = `
                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const p3_fs = `
                ${ae}

                uniform sampler2D tScene;
                uniform float uIntro;
                uniform vec3 uColor;

                varying vec2 vUv;

                void main() {
                    vec4 scene = texture2D(tScene, vUv);
                    vec3 color = scene.rgb;

                    // final overlay
                    color = mix(uColor, color, uIntro);

                    // color
                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const m3_vs = `
                ${ae}

                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `;
export const m3_fs = `
                ${ae}

                uniform sampler2D tDiffuse;

                varying vec2 vUv;

                ${xE}

                uniform sampler3D tLUT;
                uniform float uLUTSize;
                uniform float uLUTIntensity;
                uniform float uGradientAlpha;

                vec3 hash32(vec2 p) {
                    vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
                    p3 += dot(p3, p3.yxz+33.33);
                    return fract((p3.xxy+p3.yzz)*p3.zyx);
                }

                void main() {
                    vec2 uv = vUv;

                    // apply rgb shift
                    // float offset = 0.08 * length(vUv - 0.5);
                    // offset = pow(offset, 2.0);
                    // float r = texture2D(tDiffuse, uv + vec2(-offset, offset)).r;
                    // float g = texture2D(tDiffuse, uv).g;
                    // float b = texture2D(tDiffuse, uv + vec2(offset, -offset)).b;
                    // vec3 scene = vec3(r, g, b);

                    vec3 scene = texture2D(tDiffuse, uv).rgb;
                    float gradient = mix(0.8, 1.0, (uv.x + uv.y) * 0.5);
                    gradient = mix(1.0, gradient, uGradientAlpha);
                    scene *= gradient;

                    vec3 sceneColor = apply3DLUTTetrahedral(scene.rgb, tLUT, uLUTSize, uLUTIntensity);

                    // film grain
                    // vec3 noise = hash32(uv * 1000.0 + time);
                    // noise *= 2.0;
                    // noise -= 1.0;
                    // sceneColor += noise * 0.05;

                    gl_FragColor = vec4(sceneColor, 1.0);
                }
            `;
export const g3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vec3 pos = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const g3_fs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;

                uniform vec3 uColor1;
                uniform vec3 uColor2;
                uniform vec3 uIntroColor;
                uniform float uProgress;

                void main() {

                    // light to dark gradient
                    vec2 screenUv = gl_FragCoord.xy / resolution;
                    float grad = (screenUv.x + screenUv.y) * 0.5;
                    grad = pow(grad, 2.0);
                    vec3 color1 = uColor1;
                    vec3 color2 = uColor2;
                    vec3 color = mix(color2, color1, grad);

                    // intro animation
                    color = mix(uIntroColor, color, uProgress);

                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const v3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vec3 pos = position;
                    vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const v3_fs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying vec3 vNormal;

                uniform sampler2D tWind;
                uniform float uAlpha;

                void main() {
                    vec2 uv = vUv;
                    uv.x *= 2.0;

                    // wind
                    float t = time * 0.15;

                    if (vWorldPos.x > 6.0) {
                        t += 0.914;
                    }
                    float wind = texture2D(tWind, uv + vec2(-t, t * 0.4)).r;
                    wind *= texture2D(tWind, uv * 1.25 + vec2(-t, 0.75)).r;
                    wind *= texture2D(tWind, uv * 0.5 + vec2(-t, -t * 0.35)).r;
                    wind *= 8.0;

                    vec3 color = vec3(1.0);

                    float alpha = wind;
                    alpha *= 1.0 - vUv.y;
                    alpha *= smoothstep(0.0, 0.1, vUv.y);
                    alpha *= smoothstep(0.0, 0.5, vUv.x);
                    alpha *= smoothstep(1.0, 0.8, vUv.x);
                    alpha *= uAlpha;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const y3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying vec3 vMouseGlow;

                uniform vec3 uMousePos;
                uniform float uProgress;
                uniform float uProgress2;
                uniform sampler2D tNoise;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    vec3 pos = position;

                    // approximate light glow based on igloo interaction
                    vMouseGlow = (1.0 - clamp(distance(uMousePos, vWorldPos.xyz * vec3(1.0, 0.0, 1.0)), 0.0, 5.0) / 5.0) * vec3(0.5, 0.7, 1.0) * smoothstep(-0.5, 2.0, uMousePos.y);
                    vMouseGlow *= 1.0 - clamp(length(vWorldPos.xyz), 0.0, 9.0) / 9.0;
                    vMouseGlow *= 2.0;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const y3_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying vec3 vMouseGlow;
                varying vec3 vNormal;

                uniform sampler2D tMap;
                uniform sampler2D tWind;
                uniform sampler2D tGroundGlow;
                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                uniform vec3 uMousePos;
                uniform float uProgress;
                uniform float uProgress2;
                uniform float uTriangleAlpha;
                uniform float uAlpha;

                void main() {
                    float alpha = 1.0;

                    vec3 terrainColor = texture2D(tMap, vUv).rgb;

                    // ground glow based on mouse position
                    vec3 glow = texture2D(tGroundGlow, vUv).rgb;
                    float glowStrength = (sin(vPos.x - time * 1.0 + 3.2) * 0.5 + 0.5);
                    terrainColor += glow * glowStrength * terrainColor.r;
                    terrainColor += vMouseGlow * terrainColor.r;

                    // wind
                    float t = time;
                    float radialGrad = 1.0 - smoothstep(1.0, 0.8, length(vPos) * 0.2);
                    float verticalGrad = (1.0 - clamp(vPos.y * 0.3 + 1.1, 0.0, 1.0));
                    float wind = texture2D(tWind, vWorldPos.xz * 0.15 + vUv * 0.1 + vec2(-t * 0.15, -t * 0.15)).r;
                    wind *= texture2D(tWind, vWorldPos.xz * 0.17 + vUv * 0.1 + vec2(-t * 0.15, -t * 0.15)).r;
                    wind *= verticalGrad;
                    terrainColor = mix(terrainColor, vec3(1.0), wind * 4.0);

                    vec3 color = terrainColor;

                    // intro animation
                    if (uProgress2 < 1.0) {
                        // reduce alpha to zero so we can composite layers onto it
                        alpha *= 0.0;

                        // create input textures and values
                        float noise = texture2D(tNoise, vWorldPos.xz * 0.07).r;
                        float triangles = texture2D(tTriangles, vWorldPos.xz * 0.25).r;
                        vec3 blue = vec3(0.3, 0.45, 1.0);
                        float inputGradient = length(vWorldPos.xz);
                        inputGradient += noise * 3.5;

                        // terrain layer
                        vec3 terrainShockwaveColor = vec3(0.0);
                        float terrainShockwaveAlpha = 0.0;
                        float terrainFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 8.0, uProgress2);
                        float terrainFalloff2 = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 3.0, uProgress2);
                        terrainShockwaveColor += terrainFalloff * triangles * blue * 3.0;
                        terrainShockwaveColor += terrainFalloff2 * blue;
                        terrainShockwaveAlpha += falloff(inputGradient, -0.1, 31.9, 0.1, uProgress2);

                        // triangle layer
                        vec3 triangleShockwaveColor = vec3(0.0);
                        float triangleShockwaveAlpha = 0.0;
                        float triangleFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 10.0, uProgress);
                        triangleShockwaveColor += blue;
                        triangleShockwaveAlpha += falloff(inputGradient, 1.0, 33.0, 0.1, uProgress);
                        triangleShockwaveAlpha *= triangleFalloff;
                        triangleShockwaveAlpha *= triangles;

                        // composite layers
                        color += terrainShockwaveColor;
                        alpha += terrainShockwaveAlpha;

                        color += triangleShockwaveColor * (1.0 - terrainShockwaveAlpha);
                        alpha += triangleShockwaveAlpha * (1.0 - terrainShockwaveAlpha);
                    }

                    // fade at edges
                    alpha *= 1.0 - smoothstep(0.8, 1.0, length(vPos.xz) * 0.1085);

                    // color safety
                    alpha = clamp(alpha, 0.0, 1.0);
                    color = clamp(color, vec3(0.0), vec3(1.0));

                    // global fade
                    alpha *= uAlpha;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const _3_x = e => `
                ${ae}
                ${Ue}

                varying vec3 vColor;
                varying vec3 vCentr;
                varying vec3 vWorldPos;

                uniform float uProgress;
                uniform float uAlpha;

                ${e.fragmentShader}
            `;
export const _3_x2 = `
                    float intro_gradientInput = length(vWorldPos);
                    float intro_shockwave = falloff(intro_gradientInput, 0.0, 20.0, 5.0, uProgress);

                    float alpha = uAlpha;
                    alpha *= intro_shockwave;

                    float idleAnimation = sin(vColor.r * 13.0 + time * 6.0) * 0.5 + 0.5;
                    alpha *= idleAnimation;

                    gl_FragColor.a = alpha;
            `;
export const E3_x = e => `
                ${ae}
                ${Ue}

                varying vec3 vColor;
                varying vec3 vCentr;
                varying vec3 vWorldPos;

                uniform float uProgress;
                uniform float uAlpha;
                uniform float uScrollAlpha;
                uniform float uIntroMaterialize;

                ${e.fragmentShader}
            `;
export const E3_x2 = `
                    // intro materialize effect

                    float alpha = mix(uAlpha, 1.0, uScrollAlpha);
                    float idleAnimation = sin(vWorldPos.y * 6.0 + time * 5.0) * 0.5 + 0.5;
                    idleAnimation *= cos(vWorldPos.z * 6.0 + time * 5.0) * 0.5 + 0.5;
                    idleAnimation *= sin(vWorldPos.x * 6.0 + time * 5.0) * 0.5 + 0.5;
                    idleAnimation = idleAnimation * 0.8 + 0.2;
                    alpha *= idleAnimation;

                    // materialize effect
                    alpha *= falloffsmooth(vWorldPos.y, 3.5, 0.1, 2.0, uIntroMaterialize);

                    gl_FragColor.a = alpha;
            `;
export const S3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;
                varying vec4 vMvPos;

                uniform float uProgress;
                uniform float uProgress2;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vMvPos = modelViewMatrix * vec4(position, 1.0);
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    vec3 pos = position;

                    // intro displacement
                    float maxDist = 32.0;
                    float worldLen01 = clamp(length(vWorldPos.xz), 0.0, maxDist) / maxDist;
                    float wave2 = smoothstep(0.0 + uProgress, 0.5 + uProgress, worldLen01);
                    wave2 = pow(wave2, 20.0);
                    // pos.y += wave2;

                    gl_Position = projectionMatrix * vMvPos;
                }
            `;
export const S3_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec4 vMvPos;
                varying vec3 vWorldPos;

                uniform vec3 uColor1;
                uniform vec3 uColor2;
                uniform sampler2D tMap;
                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                uniform float uProgress;
                uniform float uProgress2;
                uniform float uTriangleAlpha;
                uniform float uAlpha;

                void main() {
                    // fog gradient
                    vec2 screenUv = gl_FragCoord.xy / resolution;
                    float grad = (screenUv.x + screenUv.y) * 0.5;
                    grad = pow(grad, 2.0);
                    vec3 color1 = uColor1;
                    vec3 color2 = uColor2;
                    vec3 fogColor = mix(color2, color1, grad);

                    vec3 color = texture2D(tMap, vUv).rgb;
                    float alpha = 1.0;

                    float distanceFog = clamp(-vMvPos.z * 0.005, 0.0, 1.0);
                    float fog = clamp(1.0 - vWorldPos.y * 0.05 - 0.5, 0.0, 1.0);
                    fog += distanceFog * 0.75;

                    // intro animation
                    if (uProgress2 < 1.0) {
                        vec3 originalColor = color;

                        // create input textures and values
                        float noise = texture2D(tNoise, vWorldPos.xz * 0.07).r;
                        float triangles = texture2D(tTriangles, vWorldPos.xz * 0.25).r;
                        vec3 blue = vec3(0.3, 0.45, 1.0);
                        float inputGradient = length(vWorldPos.xz);
                        inputGradient += noise * 3.5;

                        // mask background mountains from effects, so they're always visible
                        float backgroundMountainsMask = smoothstep(32.0, 36.0, inputGradient);
                        float invBackgroundMountainsMask = 1.0 - backgroundMountainsMask;

                        // reduce alpha to zero so we can composite layers onto it
                        alpha = backgroundMountainsMask * uAlpha;

                        // terrain layer
                        vec3 terrainShockwaveColor = vec3(0.0);
                        float terrainShockwaveAlpha = 0.0;
                        float terrainFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 8.0, uProgress2);
                        float terrainFalloff2 = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 3.0, uProgress2);
                        terrainShockwaveColor += terrainFalloff * triangles * blue * 3.0;
                        terrainShockwaveColor += terrainFalloff2 * blue;
                        terrainShockwaveAlpha += falloff(inputGradient, -0.1, 31.9, 0.1, uProgress2);

                        // triangle layer
                        vec3 triangleShockwaveColor = vec3(0.0);
                        float triangleShockwaveAlpha = 0.0;
                        float triangleFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 10.0, uProgress);
                        triangleShockwaveColor += blue;
                        triangleShockwaveAlpha += falloff(inputGradient, 1.0, 33.0, 0.1, uProgress);
                        triangleShockwaveAlpha *= triangleFalloff;
                        triangleShockwaveAlpha *= triangles;

                        // composite layers
                        color += terrainShockwaveColor * invBackgroundMountainsMask;
                        alpha += terrainShockwaveAlpha * invBackgroundMountainsMask;

                        color += triangleShockwaveColor * (1.0 - terrainShockwaveAlpha) * invBackgroundMountainsMask;
                        alpha += triangleShockwaveAlpha * (1.0 - terrainShockwaveAlpha) * invBackgroundMountainsMask;

                        // prevent snapping color at end of animation
                        float endmix = smoothstep(0.8, 1.0, uProgress2);
                        color = mix(color, originalColor, endmix);
                    }

                    // fade at edges
                    alpha = clamp(alpha, 0.0, 1.0);
                    alpha *= 1.0 - smoothstep(0.7, 0.9, length(vPos.xz) * 0.1085);

                    color = clamp(color, vec3(0.0), vec3(1.0));

                    // fog
                    color = mix(color, fogColor * 1.1 + smoothstep(0.5, 1.0, color.r), fog);

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const M3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;

                uniform float uProgress;
                uniform float uProgress2;
                uniform sampler2D tNoise;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    vec3 pos = position;

                    // intro displacement
                    // float maxDist = 32.0;
                    // float noise = texture2D(tNoise, vWorldPos.xz * 0.07).r;
                    // float worldLen01 = clamp(length(vWorldPos.xz), 0.0, maxDist) / maxDist;
                    // worldLen01 += noise * 0.1;
                    // float wave2 = smoothstep(0.0 + uProgress, 0.5 + uProgress, worldLen01);
                    // wave2 = pow(wave2, 35.0);
                    // pos.y += wave2 * smoothstep(0.1, 0.15, worldLen01) * 0.5;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const M3_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;

                uniform sampler2D tMap;
                uniform sampler2D tWind;
                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                uniform float uProgress;
                uniform float uProgress2;
                uniform float uTriangleAlpha;
                uniform float uAlpha;

                float hash12(vec2 p) {
                    vec3 p3  = fract(vec3(p.xyx) * .1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }

                void main() {
                    vec3 color = texture2D(tMap, vUv).rgb;
                    float alpha = 1.0;

                    // wind
                    float t = time;
                    float wind = texture2D(tWind, vWorldPos.xz * 0.1 + vWorldPos.xy * 0.1 + vec2(-t * 0.25, -t * 0.3)).r;
                    float verticalGrad = (1.0 - clamp(vPos.y * 0.5 + 0.75, 0.0, 1.0));
                    wind *= texture2D(tWind, vWorldPos.xz * 0.15 + vWorldPos.xy * 0.15 + vec2(-t * 0.18, -t * 0.225)).r;
                    wind *= verticalGrad;
                    wind *= color.r;
                    wind *= 2.0;
                    color += wind;

                    // intro animation
                    if (uProgress2 < 1.0) {
                        // reduce alpha to zero so we can composite layers onto it
                        alpha *= 0.0;

                        // create input textures and values
                        float noise = texture2D(tNoise, vWorldPos.xz * 0.07).r;
                        float triangles = texture2D(tTriangles, vWorldPos.xz * 0.25).r;
                        vec3 blue = vec3(0.3, 0.45, 1.0);
                        float inputGradient = length(vWorldPos.xz);
                        inputGradient += noise * 3.5;

                        // terrain layer
                        vec3 terrainShockwaveColor = vec3(0.0);
                        float terrainShockwaveAlpha = 0.0;
                        float terrainFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 8.0, uProgress2);
                        float terrainFalloff2 = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 3.0, uProgress2);
                        terrainShockwaveColor += terrainFalloff * triangles * blue * 3.0;
                        terrainShockwaveColor += terrainFalloff2 * blue;
                        terrainShockwaveAlpha += falloff(inputGradient, -0.1, 31.9, 0.1, uProgress2);

                        // triangle layer
                        vec3 triangleShockwaveColor = vec3(0.0);
                        float triangleShockwaveAlpha = 0.0;
                        float triangleFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 10.0, uProgress);
                        triangleShockwaveColor += blue;
                        triangleShockwaveAlpha += falloff(inputGradient, 1.0, 33.0, 0.1, uProgress);
                        triangleShockwaveAlpha *= triangleFalloff;
                        triangleShockwaveAlpha *= triangles;

                        // composite layers
                        color += terrainShockwaveColor;
                        alpha += terrainShockwaveAlpha;

                        color += triangleShockwaveColor * (1.0 - terrainShockwaveAlpha);
                        alpha += triangleShockwaveAlpha * (1.0 - terrainShockwaveAlpha);
                    }

                    // fade at edges
                    alpha = clamp(alpha, 0.0, 1.0);
                    alpha *= 1.0 - smoothstep(0.85, 1.0, length(vPos.xz) * 0.1085);

                    alpha *= uAlpha;

                    color = clamp(color, vec3(0.0), vec3(1.0));

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const b3_vs = `
                ${ae}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;

                uniform float uProgress;
                uniform float uProgress2;
                uniform sampler2D tNoise;

                void main() {
                    vUv = uv;
                    vPos = position;
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    vec3 pos = position;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const b3_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying vec3 vWorldPos;

                uniform sampler2D tMap;
                uniform sampler2D tWind;
                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                uniform float uProgress;
                uniform float uProgress2;
                uniform float uTriangleAlpha;
                uniform float uAlpha;

                float hash12(vec2 p) {
                    vec3 p3  = fract(vec3(p.xyx) * .1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }

                void main() {
                    vec3 color = texture2D(tMap, vUv).rgb;
                    float alpha = 1.0;

                    // wind
                    float t = time;
                    float wind = texture2D(tWind, vWorldPos.xz * 0.1 + vWorldPos.xy * 0.1 + vec2(-t * 0.25, -t * 0.3)).r;
                    float verticalGrad = (1.0 - clamp(vPos.y * 0.5 + 0.75, 0.0, 1.0));
                    wind *= texture2D(tWind, vWorldPos.xz * 0.15 + vWorldPos.xy * 0.15 + vec2(-t * 0.18, -t * 0.225)).r;
                    wind *= verticalGrad;
                    wind *= color.r;
                    wind *= 2.0;
                    color += wind;

                    // intro animation
                    if (uProgress2 < 1.0) {
                        // reduce alpha to zero so we can composite layers onto it
                        alpha *= 0.0;

                        // create input textures and values
                        float noise = texture2D(tNoise, vWorldPos.xz * 0.07).r;
                        float triangles = texture2D(tTriangles, vWorldPos.xz * 0.25).r;
                        vec3 blue = vec3(0.3, 0.45, 1.0);
                        float inputGradient = length(vWorldPos.xz);
                        inputGradient += noise * 3.5;

                        // terrain layer
                        vec3 terrainShockwaveColor = vec3(0.0);
                        float terrainShockwaveAlpha = 0.0;
                        float terrainFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 8.0, uProgress2);
                        float terrainFalloff2 = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 3.0, uProgress2);
                        terrainShockwaveColor += terrainFalloff * triangles * blue * 3.0;
                        terrainShockwaveColor += terrainFalloff2 * blue;
                        terrainShockwaveAlpha += falloff(inputGradient, -0.1, 31.9, 0.1, uProgress2);

                        // triangle layer
                        vec3 triangleShockwaveColor = vec3(0.0);
                        float triangleShockwaveAlpha = 0.0;
                        float triangleFalloff = 1.0 - falloffsmooth(inputGradient, 0.0, 32.0, 10.0, uProgress);
                        triangleShockwaveColor += blue;
                        triangleShockwaveAlpha += falloff(inputGradient, 1.0, 33.0, 0.1, uProgress);
                        triangleShockwaveAlpha *= triangleFalloff;
                        triangleShockwaveAlpha *= triangles;

                        // composite layers
                        color += terrainShockwaveColor;
                        alpha += terrainShockwaveAlpha;

                        color += triangleShockwaveColor * (1.0 - terrainShockwaveAlpha);
                        alpha += triangleShockwaveAlpha * (1.0 - terrainShockwaveAlpha);
                    }

                    // fade at edges
                    alpha = clamp(alpha, 0.0, 1.0);
                    alpha *= 1.0 - smoothstep(0.3, 0.48, length(vPos.xz));

                    alpha *= uAlpha;

                    color = clamp(color, vec3(0.0), vec3(1.0));

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const T3_vs = `
                ${ae}

                attribute vec3 color;

                varying vec3 vWorldPos;

                uniform sampler2D tNoise;

                void main() {
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = resolution.y / 100.0;

                }
            `;
export const T3_fs = `
                ${ae}
                ${Ue}

                varying vec3 vWorldPos;

                uniform sampler2D tNumbers;

                uniform float uProgress;
                uniform float uAlpha;

                void main() {
                    // scale uvs to match a single character of the spritesheet
                    vec2 uv = gl_PointCoord.xy;
                    uv.y = 1.0 - uv.y;
                    uv.y /= 32.0;
                    uv.y += 1.0 / 32.0;

                    // animate spritesheet character offset
                    float offset = length(vWorldPos);
                    float progress = uProgress * 4.0;
                    progress = floor(progress * 12.0 - offset) / 32.0;
                    progress = clamp(progress, 0.0, 1.0);
                    uv.y += progress;

                    // sample numbers texture with offset uvs
                    float numbers = texture2D(tNumbers, uv).r;
                    float alpha = 1.0;

                    // intro animation
                    float gradientInput = length(vWorldPos);
                    float shockwave = falloff(gradientInput, 0.0, 20.0, 5.0, uProgress);
                    alpha *= shockwave;

                    vec3 color = vec3(numbers);
                    alpha *= 0.5;

                    gl_FragColor = vec4(color, alpha);
                }
            `;
export const B3_vs = `
                    ${ae}

                    uniform float uCount;

                    attribute vec4 rand;
                    attribute vec2 texuv;
                    uniform sampler2D tTexture1;
                    uniform sampler2D tTexture2;
                    uniform vec3 uMousePos;

                    varying vec2 vUv;
                    varying vec3 vNormal;
                    varying vec4 vRandom;
                    varying vec3 vPos;
                    varying vec4 vMvPos;
                    varying float vAlpha;
                    flat varying float vIndex;

                    mat2 rotateAngle(float a) {
                        float s = sin(a);
                        float c = cos(a);
                        mat2 m = mat2(c, s, -s, c);
                        return m;
                    }

                    const float PI = 3.14159;
                    const float HALF_PI = PI * 0.5;
                    const float TWO_PI = PI * 2.0;

                    void main() {
                        float index = float(gl_InstanceID);
                        vIndex = index;

                        vUv = uv;
                        vRandom = rand;

                        vec3 pos = position;
                        pos *= mix(0.85, 1.15, step(rand.x, 0.5));

                        // rotation value from fluid sim
                        // float interactionRotation = texture2D(tTexture2, texuv).a * 5.0;

                        // curl upwards
                        // mat2 rot = rotateAngle(0.25 * sin(uv.y * 3.5 + time + rand.z * 12.0 + rand.y + rand.x + interactionRotation * 3.0) + 0.2 * (1.0 - pow(1.0 - position.z, 2.0)));
                        // pos.yz = rot * pos.yz;

                        // random rotation angle
                        mat2 rot0 = rotateAngle(time * mix(0.75, 1.25, rand.z) + rand.z * 3.14 * 2.0);
                        mat2 rot1 = rotateAngle((rand.y + rand.z + rand.x) * 3.14 * 2.0);
                        mat2 rot2 = rotateAngle(rand.x * 3.14 * 2.0);
                        pos.xy = rot0 * pos.xy;
                        pos.zx = rot1 * pos.zx;
                        pos.yz = rot2 * pos.yz;

                        // vec3 norm = normal;
                        // norm.xy = rot0 * norm.xy;
                        // norm.zx = rot1 * norm.zx;
                        // norm.yz = rot2 * norm.yz;
                        // vNormal = normalize(normalMatrix * norm);

                        vec3 offset = texture2D(tTexture1, texuv).xyz;

                        pos += offset;

                        vPos = pos;
                        vMvPos = modelViewMatrix * vec4(pos, 1.0);

                        vAlpha = sin(time + pos.z * 0.25) * 0.5 + 0.5;

                        gl_Position = projectionMatrix * vMvPos;
                    }
                `;
export const B3_fs = `
                    ${ae}
                    ${Zo}
                    ${I3}
                    ${Ue}

                    uniform float uAlpha;

                    varying vec2 vUv;
                    varying vec3 vPos;
                    varying vec4 vMvPos;
                    varying float vAlpha;

                    void main() {
                        float value = 1.0 - min(10.0, length(vPos)) / 10.0;
                        vec3 color = vec3(mix(0.75, 1.0, value));
                        float alpha = 1.0;

                        // fade near bounds
                        vec3 bounds = vec3(25.0, 10.0, 25.0);
                        alpha *= 1.0 - min(bounds.x, abs(vPos.x)) / bounds.x;
                        alpha *= 1.0 - min(bounds.y, abs(vPos.y)) / bounds.y;
                        alpha *= 1.0 - min(bounds.z, abs(vPos.z)) / bounds.z;

                        // fade near camera
                        alpha *= smoothstep(length(vMvPos), 0.5, 1.0);

                        // fade near ground
                        alpha *= smoothstep(0.0, 2.0, vPos.y);

                        // fade near igloo
                        alpha *= smoothstep(0.5, 1.0, min(6.0, length(vPos)) / 6.0);

                        // shape
                        float circularGrad = 1.0 - length(vUv - 0.5) * 2.0;
                        alpha *= circularGrad;

                        alpha *= uAlpha;
                        alpha = clamp(alpha, 0.0, 1.0);

                        gl_FragColor = vec4(color, alpha);
                    }
                `;
export const B3_vs2 = `
                    varying vec2 vUv;

                    void main() {
                        vUv = uv;
                        gl_Position = vec4(position, 1.0);
                    }
                `;
export const B3_fs2 = `
                    #define outPos pc_fragColor
                    uniform sampler2D tTexture1;

                    layout(location = 1) out highp vec4 outVel;
                    uniform sampler2D tTexture2;

                    uniform mat4 uProjMatrix;
                    uniform mat4 uViewMatrix;
                    uniform mat4 uModelMatrix;
                    uniform sampler2D tVel;

                    varying vec2 vUv;

                    ${ae}
                    ${Cg}

                    void main() {
                        ivec2 uv = ivec2(gl_FragCoord.xy);
                        vec4 currentPos = texelFetch(tTexture1, uv, 0);
                        vec4 currentVel = texelFetch(tTexture2, uv, 0);

                        // add some velocity so leaves fall
                        currentVel.x += (sin(time * 0.2 + currentPos.w * 15.6547) + sign(currentPos.w - 0.5) * 2.0) * 0.00075 * dtRatio;
                        currentVel.x += 0.0025 * dtRatio;
                        currentVel.y -= 0.004 * mix(0.5, 0.8, fract(currentPos.w * 31.342)) * dtRatio;
                        currentVel.z += 0.0025 * dtRatio;

                        // add fluid sim interaction
                        // const float pushForce = 0.0035;
                        // vec4 wPos = uModelMatrix * vec4(currentPos.xyz, 1.0);
                        // vec4 vPos = uViewMatrix * wPos;
                        // vec4 posProjected = uProjMatrix * vPos;
                        // vec2 uvScreen = (posProjected.xy / posProjected.w + 1.0) * 0.5;
                        // vec2 vel = texture2D(tVel, uvScreen).xy;

                        /*
                        // since the camera is on -z, there's no need to calculate up and right vectors of camera
                        vec3 up = vec3(uViewMatrix[0][1], uViewMatrix[1][1], uViewMatrix[2][1]);
                        vec3 right = vec3(uViewMatrix[0][0], uViewMatrix[1][0], uViewMatrix[2][0]);
                        vec3 disp = (right * vel.x + up * vel.y);
                        */
                        // currentVel.xy += vel * pushForce * dtRatio;

                        // store rotation in alpha
                        // currentVel.a += length(vel) * pushForce * 1.75 * dtRatio;

                        // friction
                        currentVel.xyz *= exp2(log2(0.9) * dtRatio);

                        // add vel to position
                        currentPos.xyz += currentVel.xyz * dtRatio;

                        // treadmill position
                        currentPos.xyz = treadmill(currentPos.xyz, vec3(25.0, 10.0, 25.0));

                        outVel = currentVel;
                        outPos = currentPos;
                    }
                `;
export const P3_vs = `
                ${ae}
                ${Rc}

                attribute float progress;
                uniform float uSize;

                flat varying float vProgress;

                void main() {
                    vProgress = progress;
                    vec4 viewPos = modelViewMatrix * vec4(position, 1.0);
                    float size = uSize * progress;

                    gl_Position = projectionMatrix * viewPos;
                    gl_PointSize = size / length(viewPos.xyz) * (resolution.y / 1300.0);
                }
            `;
export const P3_fs = `
                ${ae}
                ${Zo}
                ${Cr}

                uniform vec3 uColor;

                flat varying float vProgress;

                void main() {
                    if (vProgress < 0.001) discard;
                    vec2 uv = rotateUV(gl_PointCoord.xy, mix(1.3, 0.0, vProgress));
                    uv = uv * 2.0 - 1.0;

                    const float size = 0.125;
                    float shape = 1.0 - aastep(size, abs(uv.x)) * aastep(size, abs(uv.y));

                    gl_FragColor = vec4(uColor, shape * 0.5);
                }
            `;
export const D3_vs = `
                ${ae}
                ${Nt}
                ${Rc}

                attribute float progress;
                attribute ivec2 nums;
                attribute int side;
                flat varying ivec2 vNums;
                flat varying float vProgress;
                flat varying int vSide;

                uniform float uSize;
                varying vec2 vUv;

                void main() {
                    vUv = uv;
                    vSide = side;
                    vProgress = progress;
                    vNums = nums;

                    vec3 left = getViewLeft();
                    vec3 up = getViewUp();

                    float size = uSize;
                    vec4 pos = instanceMatrix * billboardModelMatrix() * vec4(position * size * power1In(progress), 1.0);

                    // detect side
                    vec4 projPos = projectionMatrix * viewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
                    float screenSide = -sign(projPos.x / projPos.w);

                    pos.xyz += left * screenSide * uSize * 1.75;
                    pos.xyz += up * 1.0 * uSize;

                    gl_Position = projectionMatrix * viewMatrix * pos;
                }
            `;
export const D3_fs = `
                ${ae}
                ${ii}

                flat varying float vProgress;
                flat varying int vSide;
                flat varying ivec2 vNums;

                uniform sampler2D tNums;
                uniform vec3 uColor;
                varying vec2 vUv;

                void main() {

                    float numStep = 1.0 / 10.0;
                    float num = float(vSide < 0 ? vNums.x : vNums.y);

                    vec2 uv = vec2(numStep * vUv.x + num * numStep, vUv.y);
                    float a = msdf(tNums, uv);

                    gl_FragColor = vec4(uColor, a);
                }
            `;
export const U3_vs = `
                ${ae}

                /* BATCHING */
                attribute float batchId;
                uniform sampler2D batchingTexture;
                mat4 getBatchingMatrix(const in float i) {
                    int size = textureSize(batchingTexture, 0).x;
                    int j = int(i) * 4;
                    int x = j % size;
                    int y = j / size;
                    vec4 v1 = texelFetch(batchingTexture, ivec2(x, y), 0);
                    vec4 v2 = texelFetch(batchingTexture, ivec2(x + 1, y), 0);
                    vec4 v3 = texelFetch(batchingTexture, ivec2(x + 2, y), 0);
                    vec4 v4 = texelFetch(batchingTexture, ivec2(x + 3, y), 0);
                    return mat4(v1, v2, v3, v4);
                }

                uniform sampler2D tOptions;
                vec4 getOptions(const in float i) {
                    int size = textureSize(tOptions, 0).x;
                    int x = int(i) % size;
                    int y = int(i) / size;
                    return texelFetch(tOptions, ivec2(x, y), 0);
                }

                // attribute vec3 rand;
                attribute float emission;

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vDisplacement;
                varying float vBounce;
                varying float vEmission;

                vec2 rotate(vec2 v, float a) {
                    float s = sin(a);
                    float c = cos(a);
                    mat2 m = mat2(c, s, -s, c);
                    return m * v;
                }

                void main() {
                    vUv = uv;
                    vEmission = emission;

                    mat4 batchingMatrix = getBatchingMatrix(batchId);
                    vec3 pos = (getBatchingMatrix(batchId) * vec4(position, 1.0)).xyz;
                    vPos = pos;

                    vec4 options = getOptions(batchId);
                    vDisplacement = options.r;
                    vBounce = options.g;

                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `;
export const U3_fs = `
                ${ae}
                ${Ue}

                varying vec2 vUv;
                varying vec3 vPos;
                varying float vDisplacement;
                varying float vEmission;
                varying float vBounce;

                uniform sampler2D tMap;
                uniform sampler2D tMapExploded;
                uniform sampler2D tTriangles;
                uniform sampler2D tNoise;

                uniform float uProgress;
                uniform float uIntroMaterialize;

                void main() {
                    vec3 color = texture2D(tMap, vUv).rgb;
                    vec3 exploded = texture2D(tMapExploded, vUv).rgb + 0.05;
                    vec3 blue = vec3(0.5, 0.7, 1.0);

                    // fade between 'together' lightmap and 'exploded' lightmap, based on displacement
                    float textureMix = clamp(5.0 * vDisplacement, 0.0, 1.0);
                    color = mix(color, exploded, textureMix);

                    // intro animation
                    if (uIntroMaterialize < 1.0) {
                        float introEmissive = 1.0 - falloffsmooth(vPos.y, 3.95, -0.4, 1.5, uIntroMaterialize);
                        if (introEmissive > 0.9999) discard;

                        float triangles = texture2D(tTriangles, vUv * 5.0).r;
                        introEmissive += clamp(introEmissive * triangles * 13.0, 0.0, 1.0);

                        color += introEmissive * blue;
                    }

                    // add emission based on displacement
                    color += pow(vEmission, 2.0) * clamp(1.0 * vDisplacement, 0.0, 1.0) * blue;

                    // add idle emission;
                    vec3 powEmission = pow(vEmission, 8.0) * blue * 0.5;
                    color += powEmission * (sin(vPos.x - time * 1.0 + 3.2) * 0.5 + 0.5);

                    // make inside of igloo glow, on faces furthest from camera
                    color += max(0.0, smoothstep(0.0, 2.0, vPos.x * 0.5 - vPos.z * 0.5)) * powEmission;

                    // add fake sss from sunlight (just a sideways gradient, but kept dark near the ground)
                    color += (vPos.x * 0.1 + 0.4) * 0.3 * min(vPos.y + 0.5, 1.0) * 0.5;

                    // color safety
                    color = clamp(color, vec3(0.0), vec3(1.0));

                    // add ground bounce
                    float verticalGrad = (1.0 - smoothstep(-1.5, 1.0, vPos.y));
                    color += (1.0 - smoothstep(-1.5, 1.0, vPos.y)) * vBounce * vec3(0.8, 0.9, 1.0) * 0.25;

                    gl_FragColor = vec4(color, 1.0);
                }
            `;
export const L3_vs = `
                ${Nt}
                ${Ue}

                attribute vec3 textWeights;
                uniform float uShow1;
                uniform float uShow2;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {

                    float tr1 = falloff(textWeights.x, 0.0, 1.0, 0.1, clamp(uShow1, 0.0, 1.0));
                    float tr2 = falloff(textWeights.x, 0.0, 1.0, 1.0, clamp(uShow2, 0.0, 1.0));

                    vUv = uv;
                    vUv.x = mod(uv.x + 0.125 * mod(floor((1.0 - tr2) * 5.753), 8.0), 1.0);
                    vAlpha = tr1;

                    gl_Position = projectionMatrix * viewMatrix * billboardModelMatrix() * vec4(position, 1.0);
                }
            `;
export const L3_fs = `
                    ${ii}
                    ${Ht}
                    ${Ue}

                    uniform sampler2D tMap;
                    uniform vec3 uColor;
                    uniform float uBlink;

                    varying vec2 vUv;
                    varying float vAlpha;

                    void main() {
                        vec2 uv = vUv;
                        float alpha = vAlpha;

                        if (uBlink < 1.0) alpha *= 0.6 + 0.4 * mod(floor(uBlink * 5.0), 2.0);

                        alpha *= msdf(tMap, uv);
                        gl_FragColor = vec4(uColor, alpha);
                    }
                `;
export const L3_vs2 = `
                ${Nt}
                ${Ue}

                attribute vec3 textWeights;
                uniform float uShow1;
                uniform float uShow2;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {

                    float tr1 = falloff(textWeights.x, 0.0, 1.0, 0.1, clamp(uShow1, 0.0, 1.0));
                    float tr2 = falloff(textWeights.x, 0.0, 1.0, 1.0, clamp(uShow2, 0.0, 1.0));

                    vUv = uv;
                    vUv.x = mod(uv.x + 0.125 * mod(floor((1.0 - tr2) * 5.753), 8.0), 1.0);
                    vAlpha = tr1;

                    gl_Position = projectionMatrix * viewMatrix * billboardModelMatrix() * vec4(position, 1.0);
                }
            `;
export const L3_fs2 = `
                    ${ii}
                    ${Ht}
                    ${Ue}

                    uniform sampler2D tMap;
                    uniform vec3 uColor;
                    uniform float uBlink;

                    varying vec2 vUv;
                    varying float vAlpha;

                    void main() {
                        vec2 uv = vUv;
                        float alpha = vAlpha;

                        if (uBlink < 1.0) alpha *= 0.6 + 0.4 * mod(floor(uBlink * 5.0), 2.0);

                        alpha *= msdf(tMap, uv);
                        gl_FragColor = vec4(uColor, alpha);
                    }
                `;
export const L3_vs3 = `
                ${Nt}
                ${Ue}

                attribute vec3 textWeights;
                uniform float uShow1;
                uniform float uShow2;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {

                    float tr1 = falloff(textWeights.x, 0.0, 1.0, 0.1, clamp(uShow1, 0.0, 1.0));
                    float tr2 = falloff(textWeights.x, 0.0, 1.0, 1.0, clamp(uShow2, 0.0, 1.0));

                    vUv = uv;
                    vUv.x = mod(uv.x + 0.125 * mod(floor((1.0 - tr2) * 5.753), 8.0), 1.0);
                    vAlpha = tr1;

                    gl_Position = projectionMatrix * viewMatrix * billboardModelMatrix() * vec4(position, 1.0);
                }
            `;
export const L3_fs3 = `
                ${ii}
                ${Ht}
                ${Ue}

                uniform sampler2D tMap;
                uniform vec3 uColor;
                uniform float uBlink;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {
                    vec2 uv = vUv;
                    float alpha = vAlpha;

                    if (uBlink < 1.0) alpha *= 0.3 + 0.7 * mod(floor(uBlink * 5.0), 2.0);

                    alpha *= msdf(tMap, uv);
                    gl_FragColor = vec4(uColor, alpha);
                }
            `;
export const L3_vs4 = `
                ${Nt}
                ${Ue}

                attribute vec3 textWeights;
                uniform float uShow1;
                uniform float uShow2;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {

                    float tr1 = falloff(textWeights.x, 0.0, 1.0, 0.1, clamp(uShow1, 0.0, 1.0));
                    float tr2 = falloff(textWeights.x, 0.0, 1.0, 1.0, clamp(uShow2, 0.0, 1.0));

                    vUv = uv;
                    vUv.x = mod(uv.x + 0.125 * mod(floor((1.0 - tr2) * 5.753), 8.0), 1.0);
                    vAlpha = tr1;

                    gl_Position = projectionMatrix * viewMatrix * billboardModelMatrix() * vec4(position, 1.0);
                }
            `;
export const L3_fs4 = `
                ${ii}
                ${Ht}
                ${Ue}

                uniform sampler2D tMap;
                uniform vec3 uColor;
                uniform float uBlink;

                varying vec2 vUv;
                varying float vAlpha;

                void main() {
                    vec2 uv = vUv;
                    float alpha = vAlpha;

                    if (uBlink < 1.0) alpha *= 0.6 + 0.4 * mod(floor(uBlink * 5.0), 2.0);

                    alpha *= msdf(tMap, uv);
                    gl_FragColor = vec4(uColor, alpha);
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
