// 시간대(해 질 녘·비 오는 밤·새벽)와 하늘. 하늘을 한 장 구워 모든 재질의 환경광·반사에 쓴다.
import * as THREE from 'three';
import { U, NOISE } from './glsl.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sd = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
// 대표 디테일 / 이러면 망한다
export const MOODS = {
  // 해 질 녘: 거인의 긴 그림자가 골목을 덮는다 / 온통 주황색이면 망한다(그늘은 푸르게)
  dusk: { sun: sd(-1.05, 0.40), sunC: V(4.7, 3.05, 1.72), zen: V(.15, .36, .86), hor: V(1.05, .58, .42), low: V(.27, .34, .52), cloud: V(1.25, .62, .46), amb: 1.0, night: .34, wet: 0.12, fogC: V(.50, .38, .42), fog: [560, 2500, .5], glow: .5, exp: 1.0, cov: .5, rain: 0, gain: V(1.0, 1.0, 1.0), sat: 1.16 },
  // 비 오는 밤: 젖은 길에 간판 색이 길게 번진다 / 검게 뭉개지면 망한다
  night: { sun: sd(0.7, 0.95), sunC: V(.24, .36, .62), zen: V(.035, .055, .115), hor: V(.15, .13, .20), low: V(.10, .085, .13), cloud: V(.16, .13, .19), amb: 1.75, night: .80, wet: 1, fogC: V(.085, .085, .14), fog: [480, 2100, 1], glow: 1.0, exp: 1.12, cov: .8, rain: 1, gain: V(.98, 1.0, 1.05), sat: 1.12 },
  // 새벽: 샛별이 뜬 분홍빛 공기, 낮은 해가 유리벽에 걸린다 / 낮처럼 하얗게 뜨면 망한다
  dawn: { sun: sd(1.15, 0.30), sunC: V(3.5, 2.35, 2.05), zen: V(.30, .46, .86), hor: V(1.25, .86, .92), low: V(.50, .50, .72), cloud: V(1.4, .86, .88), amb: 1.42, night: .30, wet: .5, fogC: V(.66, .58, .74), fog: [420, 2100, .5], glow: .42, exp: 1.02, cov: .42, rain: 0, gain: V(1.0, .985, 1.04), sat: 1.1 },
  // 아침: 해가 떠올라 부서진 거리까지 금빛이 든다
  morn: { sun: sd(1.05, 0.42), sunC: V(5.4, 3.7, 2.1), zen: V(.24, .52, 1.05), hor: V(1.35, .98, .74), low: V(.52, .52, .60), cloud: V(1.5, 1.05, .78), amb: 1.25, night: .12, wet: .4, fogC: V(.78, .66, .60), fog: [460, 2200, .4], glow: .2, exp: 1.02, cov: .36, rain: 0, gain: V(1.02, 1.0, .98), sat: 1.14 },
};
export const cur = { rain: 0, exp: 1, gain: V(1, 1, 1), sat: 1 };
let rt, scene, cam, mat;
export function initEnv(r) {
  rt = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false });
  mat = new THREE.ShaderMaterial({
    uniforms: { zen: { value: V(0, 0, 0) }, hor: { value: V(0, 0, 0) }, low: { value: V(0, 0, 0) }, cl: { value: V(0, 0, 0) }, sun: { value: V(0, 1, 0) }, sc: { value: V(0, 0, 0) }, cov: { value: .5 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: NOISE + `varying vec2 v;uniform vec3 zen,hor,low,cl,sun,sc;uniform float cov;
    float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn3(p);p=p*2.07+9.;a*=.5;}return s;}
    void main(){float th=v.y*3.14159,ph=(v.x-.5)*6.28318;vec3 d=vec3(cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
    float y=d.y;float sd=max(dot(d,sun),0.);vec3 c=mix(hor,zen,pow(clamp(y,0.,1.),.42));vec3 side=mix(low,hor,.35+.65*pow(sd*.5+.5,2.));c=mix(side,c,smoothstep(-.02,.35,y));
    vec2 q=d.xz/(max(y,.03)+.16);float n=f3(vec3(q*1.4,1.));float n2=f3(vec3(q*1.4+sun.xz*.22,1.));float m=smoothstep(1.-cov*.95,1.-cov*.95+.32,n+.18)*smoothstep(.0,.16,y);
    vec3 cc=mix(cl,zen*1.3+low*.4,clamp((n2-n)*3.+.45,0.,1.));c=mix(c,cc,m*.85);
    c+=sc*(pow(sd,900.)*9.*(1.-m)+pow(sd,24.)*.22+pow(sd,5.)*.05);
    if(y<0.)c=mix(low*.55,c,smoothstep(-.12,0.,y));gl_FragColor=vec4(c,1.);}`, depthTest: false, depthWrite: false });
  scene = new THREE.Scene(); cam = new THREE.Camera(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; scene.add(m);
  U.uSky.value = rt.texture; bake.r = r;
}
function bake() { const r = bake.r, o = r.getRenderTarget(); r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(o); }
const lerp = (a, b, k) => a + (b - a) * k;
let st = null, lastBake = -9;
export function setMood(a, b = a, k = 0, now = 0, force) {
  const A = MOODS[a], B = MOODS[b], u = mat.uniforms, key = a + b;
  const dir = A.sun.clone().lerp(B.sun, k).normalize(); if (dir.y < .25) { dir.y = .25; dir.normalize(); }
  U.uSun.value.copy(dir); U.uSunC.value.lerpVectors(A.sunC, B.sunC, k);
  u.zen.value.lerpVectors(A.zen, B.zen, k); u.hor.value.lerpVectors(A.hor, B.hor, k); u.low.value.lerpVectors(A.low, B.low, k); u.cl.value.lerpVectors(A.cloud, B.cloud, k);
  u.sun.value.copy(dir); u.sc.value.copy(U.uSunC.value); u.cov.value = lerp(A.cov, B.cov, k);
  U.uAmb.value = lerp(A.amb, B.amb, k); U.uNight.value = lerp(A.night, B.night, k); U.uWet.value = lerp(A.wet, B.wet, k);
  U.uFogC.value.lerpVectors(A.fogC, B.fogC, k); U.uFog.value.set(lerp(A.fog[0], B.fog[0], k), lerp(A.fog[1], B.fog[1], k), lerp(A.fog[2], B.fog[2], k), 0);
  U.uGlowK.value = lerp(A.glow, B.glow, k); cur.rain = lerp(A.rain, B.rain, k); cur.exp = lerp(A.exp, B.exp, k); cur.sat = lerp(A.sat, B.sat, k); cur.gain.lerpVectors(A.gain, B.gain, k);
  if (force || key !== st || now - lastBake > .5) { st = key; lastBake = now; bake(); }
}
