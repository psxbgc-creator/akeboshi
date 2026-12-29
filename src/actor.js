// 거인의 몸: 꼭짓점 색을 가진 조각 메시를 뼈로 움직인다. 사람 동작(모캡)을 섞고 꼬리·피격·발 높이는 계산으로 더한다.
import * as THREE from 'three'; import { U, LIGHT, NOISE } from './glsl.js';
export const clips = {}; let BONES; const gun = async (b) => { const a = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const n = new Uint32Array(a, 0, 1)[0]; return [JSON.parse(new TextDecoder().decode(new Uint8Array(a, 4, n))), a, 4 + n]; };
export async function loadClips(bytes) { const [h, buf, o0] = await gun(bytes); let o = o0; BONES = h.bones; const nb = BONES.length; for (const c of h.clips) { const a = new Int16Array(buf, o, nb * 4 * c.f), q = new Float32Array(nb * 4 * c.f); for (let b = 0; b < nb; b++) for (let k = 0; k < 4; k++) { let s = 0; for (let f = 0; f < c.f; f++) { s += a[(b * 4 + k) * c.f + f]; q[(f * nb + b) * 4 + k] = s / 32767; } } o += nb * 8 * c.f; const p = new Int16Array(buf, o, 3 * c.f), P = new Float32Array(3 * c.f); for (let k = 0; k < 3; k++) for (let f = 0; f < c.f; f++) P[f * 3 + k] = p[k * c.f + f] / 4096; o += 6 * c.f + 2 * ((3 * c.f) % 2); clips[c.n] = { ...c, q, P, T: (c.f - 1) * c.dt, dz: P[(c.f - 1) * 3 + 2] }; } }
export async function loadBody(bytes) {
  const [h, buf, o0] = await gun(bytes); let o = o0; const { nv, nf } = h, g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, o, nf * 3), 1)); o += nf * 12; const p = new Int16Array(buf, o, nv * 3), F = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) F[i] = p[i] / 32767 * h.sc; o += nv * 6 + (nv % 2) * 2; const at = (n, s, C, norm) => { g.setAttribute(n, new THREE.BufferAttribute(new C(buf, o, nv * s), s, norm)); o += nv * s; };
  g.setAttribute('position', new THREE.BufferAttribute(F, 3)); at('normal', 4, Int8Array, true); at('aC', 4, Uint8Array, true); at('aE', 4, Uint8Array, true); at('aB', 4, Uint8Array, false); at('aW', 4, Uint8Array, true); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return { ...h, g };
}
const VS = (nb) => /* glsl */`attribute vec4 aC,aE,aB,aW;uniform vec4 uB[${nb * 3}];varying vec3 vW,vN,vR,vC,vE;varying vec2 vM;
void main(){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<4;i++){float w=aW[i];if(w<.003)continue;int k=int(aB[i]+.5)*3;a+=uB[k]*w;b+=uB[k+1]*w;c+=uB[k+2]*w;}
vec4 p=vec4(position,1.);vW=vec3(dot(a,p),dot(b,p),dot(c,p));vec3 n=normal.xyz;vN=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));vR=position;vC=aC.rgb*aC.rgb;vE=aE.rgb*aE.rgb;vM=vec2(aC.a,aE.a);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const OV = (nb) => VS(nb).replace('void main(){', 'uniform float uOW;void main(){').replace(/\}$/, 'vec4 cn=projectionMatrix*viewMatrix*vec4(vN,0.);vec2 d=cn.xy*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);float L=length(d);if(L>1e-5)gl_Position.xy+=cn.xy/L*uOW*gl_Position.w;vec4 far=projectionMatrix*viewMatrix*vec4(vW+normalize(vW-uCamP)*11.,1.);gl_Position.z=far.z/far.w*gl_Position.w;}').replace('void main(){', 'uniform vec3 uCamP;void main(){');
const OF = /* glsl */`precision highp float;${NOISE}uniform vec3 uOC;uniform float uDis;varying vec3 vR;void main(){if(uDis>0.){float d=vn3(vR*9.)*.7+vn3(vR*30.)*.3+(.5-vR.y*.25)*.4;if(d<uDis)discard;}gl_FragColor=vec4(uOC,1.);}`;
const FS = /* glsl */`precision highp float;${LIGHT}
uniform float uKey,uEm,uHit,uDmg,uDis,uSkin,uChg;uniform vec3 uEmC,uRim,uHitC;varying vec3 vW,vN,vR,vC,vE;varying vec2 vM;
void main(){vec3 N=normalize(vN),V=normalize(uCamP-vW);vec3 q=vR*vec3(1.);float n1=vn3(q*46.),n2=vn3(q*150.);
 if(uDis>0.){float d=vn3(q*9.)*.7+vn3(q*30.)*.3+(.5-vR.y*.25)*.4;if(d<uDis)discard;}
 vec3 g=vec3(vn3(q*150.+vec3(1.3,0.,0.))-n2,vn3(q*150.+vec3(0.,1.3,0.))-n2,vn3(q*150.+vec3(0.,0.,1.3))-n2);N=normalize(N+(g-N*dot(g,N))*uSkin);
 vec3 a=vC*(.86+.28*n1);float ro=clamp(vM.x+(n2-.5)*.18,.06,1.),me=vM.y;
 float dm=smoothstep(1.-uDmg*.62,1.08-uDmg*.5,vn3(q*7.)*.65+vn3(q*21.)*.35);a=mix(a,a*.18,dm*.8);ro=mix(ro,.9,dm*.7);
 ro=mix(ro,ro*.45,uWet*.7*smoothstep(-.3,.6,N.y));a*=1.-.18*uWet;
 vec3 e=vE*uEmC*uEm*(1.+uChg*3.*smoothstep(.2,.9,vn3(q*8.+vec3(0.,-uTime*2.4,0.))));
 float fr=pow(1.-max(dot(N,V),0.),3.);vec3 em=e+uRim*fr*(.35+.65*max(N.y,0.));
 if(uDis>0.){float d=vn3(q*9.)*.7+vn3(q*30.)*.3+(.5-vR.y*.25)*.4;em+=uEmC*7.*smoothstep(.09,.0,d-uDis);}
 em+=a*(1.-me*.6)*(max(dot(N,normalize(vec3(-.35,.55,.75))),0.)*uKey*mix(.25,1.25,uNight)*(vec3(.95,.92,.98)+uSunC*.12)+uKey*.10);
 vec3 c=shade(vW,N,a,ro,me,mix(.55,1.,smoothstep(-.6,.5,N.y)),em);c=mix(c,uHitC,uHit*(.25+.75*fr));gl_FragColor=vec4(fogIt(c,vW),1.);}`;
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3(), Ya = new THREE.Vector3(0, 1, 0);
export class Actor {
  constructor(body, height, o = {}) {
    Object.assign(this, { body, o, x: 0, y: 0, z: 0, yaw: 0, up: new THREE.Quaternion(), tilt: new THREE.Quaternion(), ground: 1, layers: [], q: new Float32Array(body.N.length * 4), root: new THREE.Vector3(), t: 0, spin: 0 });
    const nb = this.nb = body.N.length; let top = 0; body.g.computeBoundingBox(); top = body.g.boundingBox.max.y; this.s = height / (o.ref || top); this.leg = body.O.slice(2, 4).reduce((a, v) => a + Math.hypot(...v), 0); this.ix = Object.fromEntries(body.N.map((n, i) => [n, i])); this.map = body.N.map((n) => BONES.indexOf(n));
    this.W = Array.from({ length: nb }, () => new THREE.Vector3()); this.G = Array.from({ length: nb }, () => new THREE.Quaternion()); for (let i = 0; i < nb; i++) this.q[i * 4 + 3] = 1;
    this.add = {}; // 뼈마다 더하는 회전
    this.tail = body.N.map((n, i) => (n.startsWith('Tail') ? i : -1)).filter((i) => i >= 0); this.tp = this.tail.map(() => new THREE.Vector3()); this.tv = this.tail.map(() => new THREE.Vector3()); this.tail0 = false;
    const B = this.B = Array.from({ length: nb * 3 }, () => new THREE.Vector4()); const u = this.u = { ...U, uB: { value: B }, uEm: { value: o.em ?? 1 }, uEmC: { value: new THREE.Vector3(1, 1, 1) }, uRim: { value: new THREE.Vector3(...(o.rim || [0, 0, 0])) }, uHit: { value: 0 }, uHitC: { value: new THREE.Vector3(3, 3, 3.4) }, uDmg: { value: 0 }, uDis: { value: 0 }, uSkin: { value: o.skin ?? .5 }, uChg: { value: 0 }, uKey: { value: o.key ?? .62 }, uOC: { value: new THREE.Vector3(...(o.ol || [1, 1, 1])) }, uOW: { value: o.ow ?? .0040 } }; this.em0 = o.em ?? 1;
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS(nb), fragmentShader: FS }), sm = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS(nb), fragmentShader: 'uniform float uDis;varying vec3 vR;void main(){if(uDis>.98)discard;gl_FragColor=vec4(1.);}' }); this.mesh = new THREE.Mesh(body.g, m); this.ol = new THREE.Mesh(body.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: OV(nb), fragmentShader: OF, side: THREE.BackSide })); this.ol.frustumCulled = false; this.mesh.add(this.ol); this.sh = new THREE.Mesh(body.g, sm); this.mesh.frustumCulled = this.sh.frustumCulled = false; this.cur = null; this.play(o.idle || 'idle', { fade: 0 });
  }
  addTo(R) { R.scene.add(this.mesh); R.shadow.add(this.sh); return this; } remove(R) { R.scene.remove(this.mesh); R.shadow.remove(this.sh); } show(v) { this.mesh.visible = this.sh.visible = v; }
  // 동작 재생. from/to: 초, rate: 속도, hold: 끝에서 멈춤
  play(n, o = {}) { const c = clips[n]; const L = { c, n, t: o.from || 0, rate: o.rate ?? 1, from: o.from || 0, to: o.to || c.T, w: 0, fade: o.fade ?? .16, loop: c.loop, warp: o.warp, root: o.root ?? 0, pz: 0 }; if (L.fade <= 0) { this.layers.length = 0; L.w = 1; } this.layers.push(L); if (this.layers.length > 4) this.layers.shift(); this.cur = L; return L; }
  loop(n, rate, fade = .22) { if (this.cur.n !== n) { const ph = this.cur.loop ? this.cur.t / this.cur.c.T : 0; this.play(n, { rate, fade }); this.cur.t = ph * this.cur.c.T; } this.cur.rate = rate; }
  get done() { return !this.cur.loop && this.cur.t >= this.cur.to - .001; }
  update(dt) {
    this.t += dt; const nb = this.nb, q = this.q, s = this.s; let rx = 0, ry = 0, rz = 0, first = true; this.moveZ = 0;
    for (const L of this.layers) { L.w = L.fade <= 0 ? 1 : Math.min(1, L.w + dt / L.fade); }
    let k0 = 0; for (let i = 0; i < this.layers.length; i++) if (this.layers[i].w >= 1) k0 = i; if (k0) this.layers.splice(0, k0);
    for (const L of this.layers) {
      const c = L.c, r = L.warp ? L.warp(L.t) : L.rate; const t0 = L.t; L.t += dt * r; if (L.loop) L.t = ((L.t % c.T) + c.T) % c.T; else L.t = Math.max(L.from, Math.min(L.to, L.t)); const f = L.t / c.dt, i = Math.min(c.f - 2, f | 0), a = Math.min(1, f - i), w = first ? 1 : L.w * L.w * (3 - 2 * L.w), A = i * this.bn * 4;
      const P = c.P, z = P[i * 3 + 2] * (1 - a) + P[i * 3 + 5] * a; if (L === this.cur && !L.loop) { if (t0 > L.from) this.moveZ = (z - L.pz) * this.leg * s * L.root; L.pz = z; }
      const zz = L.loop ? z - c.dz * L.t / c.T : z * (1 - L.root), px = P[i * 3] * (1 - a) + P[i * 3 + 3] * a, py = P[i * 3 + 1] * (1 - a) + P[i * 3 + 4] * a; rx += (px - rx) * w; ry += (py - ry) * w; rz += (zz - rz) * w;
      for (let b = 0; b < nb; b++) { const m = this.map[b]; if (m < 0) continue; const j = (i * 23 + m) * 4, k = (j + 92), Q = c.q; let x = Q[j] + (Q[k] - Q[j]) * a, y = Q[j + 1] + (Q[k + 1] - Q[j + 1]) * a, zq = Q[j + 2] + (Q[k + 2] - Q[j + 2]) * a, ww = Q[j + 3] + (Q[k + 3] - Q[j + 3]) * a; const e = b * 4; if (!first) { const d = q[e] * x + q[e + 1] * y + q[e + 2] * zq + q[e + 3] * ww < 0 ? -1 : 1; x = q[e] + (x * d - q[e]) * w; y = q[e + 1] + (y * d - q[e + 1]) * w; zq = q[e + 2] + (zq * d - q[e + 2]) * w; ww = q[e + 3] + (ww * d - q[e + 3]) * w; } const l = 1 / Math.hypot(x, y, zq, ww); q[e] = x * l; q[e + 1] = y * l; q[e + 2] = zq * l; q[e + 3] = ww * l; }
      first = false;
    }
    this.root.set(rx, ry, rz); this.pose(dt);
  }
  pose(dt) {
    const { nb, q, s, W, G, body } = this, O = body.O, leg = this.leg; qa.setFromAxisAngle(Ya, this.yaw).multiply(this.tilt); const Q0 = this.Q0 || (this.Q0 = new THREE.Quaternion()); Q0.copy(qa);
    const add = this.add; for (let b = 0; b < nb; b++) { const e = b * 4, p = body.P[b]; if (this.map[b] < 0) { G[b].copy(p >= 0 ? G[p] : Q0); W[b].set(...O[b]).multiplyScalar(s).applyQuaternion(G[p]).add(W[p]); continue; } qb.set(q[e], q[e + 1], q[e + 2], q[e + 3]); if (add[body.N[b]]) qb.multiply(add[body.N[b]]); if (p < 0) { G[b].copy(Q0).multiply(qb); W[b].copy(this.root).multiplyScalar(leg * s).applyQuaternion(Q0); W[b].x += this.x; W[b].y += this.y; W[b].z += this.z; } else { G[b].copy(G[p]).multiply(qb); W[b].set(...O[b]).multiplyScalar(s).applyQuaternion(G[p]).add(W[p]); } }
    if (this.ground > 0) { let lo = 1e9; for (let b = 0; b < nb; b++) { const n = body.N[b]; if (n.startsWith('Tail')) continue; const r = n.includes('Toe') || n.includes('Foot') ? body.low[b] : body.rad[b] * .8; lo = Math.min(lo, W[b].y - r * s); } const d = (this.y - lo) * this.ground; for (const w of W) w.y += d; }
    if (this.tail.length) this.tailSim(dt);
    const B = this.B, X = body.X; for (let b = 0; b < nb; b++) { const g = G[b], x = g.x, y = g.y, z = g.z, w = g.w, a = B[b * 3], c = B[b * 3 + 1], d = B[b * 3 + 2]; a.set((1 - 2 * (y * y + z * z)) * s, 2 * (x * y - w * z) * s, 2 * (x * z + w * y) * s, 0); c.set(2 * (x * y + w * z) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z - w * x) * s, 0); d.set(2 * (x * z - w * y) * s, 2 * (y * z + w * x) * s, (1 - 2 * (x * x + y * y)) * s, 0); const p = X[b]; a.w = W[b].x - (a.x * p[0] + a.y * p[1] + a.z * p[2]); c.w = W[b].y - (c.x * p[0] + c.y * p[1] + c.z * p[2]); d.w = W[b].z - (d.x * p[0] + d.y * p[1] + d.z * p[2]); }
  }
  // 꼬리: 골반을 따라가려는 힘 + 관성 + 무게. 끝으로 갈수록 늦게 따라온다
  tailSim(dt) {
    const { tail, tp, tv, W, G, body, s, o } = this, n = tail.length, st = o.tailStiff ?? 30, sw = this.swing || 0; dt = Math.min(dt, .033); const base = G[body.P[tail[0]]]; 
    if (!this.tail0) { this.tail0 = true; tail.forEach((b, i) => { tp[i].copy(W[b]); tv[i].set(0, 0, 0); }); this.tEnd = W[tail[n - 1]].clone(); }
    const pts = [W[body.P[tail[0]]].clone()]; const f = new THREE.Quaternion().copy(base); const yawAdd = (i) => Math.sin(this.t * 1.5 - i * .55) * (o.tailWag ?? .10) + sw * .30;
    let prev = null; const ends = this.ends || (this.ends = tail.map(() => new THREE.Vector3())), ev = this.ev || (this.ev = tail.map(() => new THREE.Vector3())); const init = !this.endInit; this.endInit = true;
    W[tail[0]].set(...body.O[tail[0]]).multiplyScalar(s).applyQuaternion(base).add(pts[0]); G[tail[0]].copy(base); const cq = new THREE.Quaternion(), par = new THREE.Quaternion().copy(base);
    for (let i = 0; i < n; i++) { const b = tail[i], a = W[b], O = i < n - 1 ? va.set(...body.O[tail[i + 1]]) : va.set(...body.O[b]).multiplyScalar(.8); const L = O.length() * s; const rest = vb.copy(O).normalize(); qa.setFromAxisAngle(Ya, yawAdd(i)); const want = rest.clone().applyQuaternion(qa).applyQuaternion(par).multiplyScalar(L).add(a); const e = ends[i], v = ev[i]; if (init) e.copy(want); const k = st * (1 - .06 * i); v.addScaledVector(want.clone().sub(e), k * dt * 1.0); v.y -= (o.tailG ?? 8) * dt; v.multiplyScalar(Math.exp(-dt * (o.tailDamp ?? 5))); e.addScaledVector(v, dt); const d = e.clone().sub(a).normalize(); const wd = want.clone().sub(a).normalize(); const ang = d.angleTo(wd); if (ang > .75) d.lerp(wd, 1 - .75 / ang).normalize(); e.copy(a).addScaledVector(d, L); const fl = body.rad[b] * s * .7; if (e.y < fl) { e.y = fl; if (v.y < 0) v.y = 0; } d.copy(e).sub(a).normalize(); const r0 = rest.applyQuaternion(par); cq.setFromUnitVectors(r0, d); G[b].copy(cq).multiply(par); par.copy(G[b]); if (i < n - 1) W[tail[i + 1]].copy(e); }
    this.tip = ends[n - 1];
  }
  bone(n, out = new THREE.Vector3()) { return out.copy(this.W[this.ix[n]]); }
  // 뼈 기준 위치(조각 좌표 단위)
  at(n, x, y, z, out = new THREE.Vector3()) { const b = this.ix[n]; return out.set(x, y, z).multiplyScalar(this.s).applyQuaternion(this.G[b]).add(this.W[b]); }
  twist(n, x, y, z) { const e = new THREE.Euler(x, y, z); (this.add[n] || (this.add[n] = new THREE.Quaternion())).setFromEuler(e); }
}
Actor.prototype.bn = 23;
