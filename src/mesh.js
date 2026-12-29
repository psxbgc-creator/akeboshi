// 건물 형체를 쌓는 도구. 면을 넣을 때 법선 방향으로 앞뒤를 맞춘다.
import * as THREE from 'three';
export class MB {
  constructor(n = 60000) { this.P = new Float32Array(n * 3); this.N = new Int8Array(n * 4); this.T = new Float32Array(n * 2); this.I = new Uint8Array(n * 4); this.D = new Float32Array(n); this.X = new Uint32Array(n * 3); this.n = 0; this.x = 0; this.id = 0; this.k = [0, 0, 0, 0]; }
  grow() { for (const k of ['P', 'N', 'T', 'I', 'D', 'X']) { const a = this[k], b = new a.constructor(a.length * 2); b.set(a); this[k] = b; } }
  reset() { this.n = this.x = 0; }
  kind(k, t = this.k[1], a = this.k[2], b = this.k[3]) { this.k = [k, t, a, b]; }
  v(x, y, z, nx, ny, nz, u, w) {
    let i = this.n; if ((i + 8) * 3 > this.P.length) this.grow();
    const { P, N, T, I, D, k } = this; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 4] = nx * 127; N[i * 4 + 1] = ny * 127; N[i * 4 + 2] = nz * 127; T[i * 2] = u; T[i * 2 + 1] = w; I[i * 4] = k[0]; I[i * 4 + 1] = k[1]; I[i * 4 + 2] = k[2]; I[i * 4 + 3] = k[3]; D[i] = this.id; return this.n++;
  }
  tri(a, b, c) { if (this.x + 6 > this.X.length) { const b2 = new Uint32Array(this.X.length * 2); b2.set(this.X); this.X = b2; } this.X[this.x++] = a; this.X[this.x++] = b; this.X[this.x++] = c; }
  // a,b,c,d: [x,y,z] 둘레 순서, n: 법선, uv: [[u,v]*4]
  quad(a, b, c, d, n, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    if (!n) { let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; n = [x / l, y / l, z / l]; }
    const s = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    const q = [a, b, c, d].map((p, i) => this.v(p[0], p[1], p[2], n[0], n[1], n[2], uv ? uv[i][0] : -99, uv ? uv[i][1] : -99));
    if (s >= 0) { this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]); } else { this.tri(q[0], q[2], q[1]); this.tri(q[0], q[3], q[2]); }
  }
  // 회전된 상자. c 중심(바닥), ax 방향(단위), 크기 w(ax) h d
  box(x, y, z, ax, az, w, h, d, top = true, bot = false) {
    const bx = -az, bz = ax, hw = w / 2, hd = d / 2, p = (i, j, k) => [x + ax * i * hw + bx * j * hd, y + k * h, z + az * i * hw + bz * j * hd];
    this.quad(p(-1, 1, 0), p(1, 1, 0), p(1, 1, 1), p(-1, 1, 1), [bx, 0, bz], [[0, 0], [w, 0], [w, h], [0, h]]); this.quad(p(1, -1, 0), p(-1, -1, 0), p(-1, -1, 1), p(1, -1, 1), [-bx, 0, -bz], [[0, 0], [w, 0], [w, h], [0, h]]);
    this.quad(p(1, 1, 0), p(1, -1, 0), p(1, -1, 1), p(1, 1, 1), [ax, 0, az], [[0, 0], [d, 0], [d, h], [0, h]]); this.quad(p(-1, -1, 0), p(-1, 1, 0), p(-1, 1, 1), p(-1, -1, 1), [-ax, 0, -az], [[0, 0], [d, 0], [d, h], [0, h]]);
    if (top) this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), [0, 1, 0], [[0, 0], [w, 0], [w, d], [0, d]]);
    if (bot) this.quad(p(-1, -1, 0), p(1, -1, 0), p(1, 1, 0), p(-1, 1, 0), [0, -1, 0]);
  }
  // 회전체: prof [[r,y]...]
  lathe(x, y, z, prof, seg = 10) {
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], dr = r0 - r1, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, ny = dr / l, nr = dy / l, b = this.n;
      for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); this.v(x + c * r0, y + y0, z + s * r0, c * nr, ny, s * nr, -99, -99); this.v(x + c * r1, y + y1, z + s * r1, c * nr, ny, s * nr, -99, -99); }
      for (let i = 0; i < seg; i++) { const k = b + i * 2; this.tri(k, k + 1, k + 3); this.tri(k, k + 3, k + 2); }
    }
  }
  // 두 점을 잇는 각재
  beam(a, b, w) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; d[0] /= l; d[1] /= l; d[2] /= l;
    let u = Math.abs(d[1]) > .9 ? [1, 0, 0] : [d[2], 0, -d[0]]; const ul = Math.hypot(...u); u = u.map((q) => q / ul); const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const c = (p, i, j) => [p[0] + (u[0] * i + v[0] * j) * w / 2, p[1] + (u[1] * i + v[1] * j) * w / 2, p[2] + (u[2] * i + v[2] * j) * w / 2];
    this.quad(c(a, -1, 1), c(a, 1, 1), c(b, 1, 1), c(b, -1, 1), v); this.quad(c(a, -1, -1), c(a, 1, -1), c(b, 1, -1), c(b, -1, -1), v.map((q) => -q));
    this.quad(c(a, 1, -1), c(a, 1, 1), c(b, 1, 1), c(b, 1, -1), u); this.quad(c(a, -1, -1), c(a, -1, 1), c(b, -1, 1), c(b, -1, -1), u.map((q) => -q));
  }
  cap(poly, y, up = 1, uv = [-99, -99]) {
    if (poly.length < 3) return; const c = poly.map((p) => new THREE.Vector2(p[0], p[1])); let f; try { f = THREE.ShapeUtils.triangulateShape(c, []); } catch { return; }
    const b = this.n; for (const p of poly) this.v(p[0], y, p[1], 0, up, 0, uv[0], uv[1]);
    for (const [i, j, k] of f) { const A = poly[i], B = poly[j], C = poly[k], s = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if ((s < 0) === (up > 0)) this.tri(b + i, b + j, b + k); else this.tri(b + i, b + k, b + j); }
  }
  geom() {
    const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('aUV', new THREE.BufferAttribute(this.T.slice(0, n * 2), 2)); g.setAttribute('aI', new THREE.BufferAttribute(this.I.slice(0, n * 4), 4, true)); g.setAttribute('aId', new THREE.BufferAttribute(this.D.slice(0, n), 1));
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.X.subarray(0, this.x)) : this.X.slice(0, this.x), 1)); return g;
  }
}
// 다각형을 반평면으로 자른다: (p-o)·n >= 0 쪽을 남긴다
export function clip(poly, ox, oz, nx, nz) {
  const r = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[0] - ox) * nx + (a[1] - oz) * nz, db = (b[0] - ox) * nx + (b[1] - oz) * nz; if (da >= 0) r.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return r;
}
export const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
export const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const rng = (s) => { s = (s * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
