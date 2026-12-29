import { inPoly } from './mesh.js';
// 실제 도쿄 지도(Overture/OSM)를 푼다. 좌표는 미터, x 동쪽, z 남쪽.
export const CS = 256, NX = 32, NZ = 24, X0 = -4096, Z0 = -3072;
export const B = []; // {p:[[x,z]], h, mh, t, lm, k, f:[], cx, cz, r, cell}
export const cells = []; export let roads = [], cross = [], rails = [], areas = [], trees = [];
export async function loadCity(bytes) {
  const s = new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))); const buf = await s.arrayBuffer(); const d = new DataView(buf); let o = 0;
  const u8 = () => d.getUint8(o++), u16 = () => { const v = d.getUint16(o, true); o += 2; return v; }, i16 = () => { const v = d.getInt16(o, true); o += 2; return v; };
  const va = () => { let r = 0, m = 1, b; do { b = u8(); r += (b & 127) * m; m *= 128; } while (b & 128); return r & 1 ? -(r + 1) / 2 : r / 2; };
  const path = (n) => { let x = i16(), z = i16(); const p = [[x / 4, z / 4]]; for (let i = 1; i < n; i++) { x += va(); z += va(); p.push([x / 4, z / 4]); } return p; };
  for (let c = 0; c < NX * NZ; c++) {
    const n = u16(), ids = []; for (let i = 0; i < n; i++) {
      const m = u8(), h = u16() / 10, mh = u8(), tl = u8(), k = u8() / 255, p = path(m), f = []; for (let j = 0; j < m; j += 4) { const v = u8(); for (let q = 0; q < 4 && j + q < m; q++) f.push(v >> (2 * q) & 3); }
      let cx = 0, cz = 0, r = 0; for (const q of p) { cx += q[0] / m; cz += q[1] / m; } for (const q of p) r = Math.max(r, Math.hypot(q[0] - cx, q[1] - cz));
      ids.push(B.length); B.push({ p, h, mh, t: tl & 15, lm: tl >> 4, k, f, cx, cz, r, cell: c, slot: i, hp: 1, dead: false, id: B.length });
    } cells.push({ ids, roads: [], cross: [], rails: [], areas: [], trees: [], x: X0 + (c % NX) * CS, z: Z0 + Math.floor(c / NX) * CS });
  }
  const put = (it, key, pad) => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const q of it.p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); } const i0 = Math.max(0, Math.floor((a - pad - X0) / CS)), i1 = Math.min(NX - 1, Math.floor((c + pad - X0) / CS)), j0 = Math.max(0, Math.floor((b - pad - Z0) / CS)), j1 = Math.min(NZ - 1, Math.floor((e + pad - Z0) / CS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cells[j * NX + i][key].push(it); };
  for (let n = u16(); n--;) { const m = u16(), c = u8(), w = u8() / 4, l = u8(), r = { c, w, l, p: path(m) }; r.i = roads.length; roads.push(r); put(r, 'roads', w / 2 + 6); }
  for (let n = u16(); n--;) { const m = u8(), r = { p: path(m) }; cross.push(r); put(r, 'cross', 4); }
  for (let n = u16(); n--;) { const m = u16(), l = u8(), r = { l, p: path(m) }; rails.push(r); put(r, 'rails', 8); }
  // 선로를 따라 길게 덮은 낮은 역 건물은 승강장 지붕이다: 기둥 위에 띄워 전철이 밑으로 지나간다
  { const run = new Map(); for (const r of rails) if (!r.l) for (let j = 1; j < r.p.length; j++) { const a = r.p[j - 1], e = r.p[j], L = Math.hypot(e[0] - a[0], e[1] - a[1]); for (let s = 0; s < L; s += 4) { const x = a[0] + (e[0] - a[0]) * s / L, z = a[1] + (e[1] - a[1]) * s / L; near(x, z, 1, (b) => { if (b.h < 13 && inPoly(b.p, x, z)) run.set(b, (run.get(b) || 0) + 4); }); } } for (const [b, l] of run) if (l > 14 || b.h < 6.5) { b.h = Math.max(6.6, Math.min(b.h, 8.5)); b.mh = 5.2; b.can = 1; } }
  // 고가 선로 바로 밑 건물은 지붕을 선로 아래로 낮춘다(전철이 지붕을 뚫지 않게)
  for (const r of rails) if (r.l > 0) { const y = 5.5 + r.l * 2; for (let j = 1; j < r.p.length; j++) { const a = r.p[j - 1], e = r.p[j], L = Math.hypot(e[0] - a[0], e[1] - a[1]); for (let s = 0; s < L; s += 4) { const x = a[0] + (e[0] - a[0]) * s / L, z = a[1] + (e[1] - a[1]) * s / L; near(x, z, 2, (b) => { if (b.h > y - 1.3 && b.h < y + 2.2 && Math.hypot(b.cx - x, b.cz - z) < b.r + 2) { let hit = false; for (const [u, v] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) hit ||= inPoly(b.p, x + u, z + v); if (hit) b.h = Math.max(3, y - 1.3); } }); } } }
  for (let n = u16(); n--;) { const k = u8(), g = u8(), R = []; for (let i = 0; i < g; i++) R.push(path(u16())); const r = { k, R, p: R[0] }; areas.push(r); put(r, 'areas', 0); }
  for (let n = u16(); n--;) { const x = i16() / 4, z = i16() / 4; trees.push([x, z]); const c = cellAt(x, z); if (c) c.trees.push([x, z]); }
}
export const cellIx = (x, z) => { const i = Math.floor((x - X0) / CS), j = Math.floor((z - Z0) / CS); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
export const cellAt = (x, z) => { const i = cellIx(x, z); return i < 0 ? null : cells[i]; };
export function near(x, z, r, fn) { const i0 = Math.floor((x - r - 60 - X0) / CS), i1 = Math.floor((x + r + 60 - X0) / CS), j0 = Math.floor((z - r - 60 - Z0) / CS), j1 = Math.floor((z + r + 60 - Z0) / CS); for (let j = Math.max(0, j0); j <= Math.min(NZ - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(NX - 1, i1); i++) { const c = cells[j * NX + i]; for (const id of c.ids) { const b = B[id]; if (!b.dead && Math.hypot(b.cx - x, b.cz - z) < r + b.r) fn(b); } if (c.vs) for (const b of c.vs) if (!b.dead && Math.hypot(b.cx - x, b.cz - z) < r + b.r) fn(b); } }
