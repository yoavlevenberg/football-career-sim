// Smooth solids from distance functions: f(x, y, z) is negative inside.
// mesh() walks a grid, keeps the cells the surface passes through and joins them.
import { BufferAttribute, BufferGeometry } from 'three';

const { abs, max, min, sqrt, hypot } = Math;
export const clamp = (v, a, b) => max(a, min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Union and intersection with a soft joint of width k.
export const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const cut = (a, b, k) => -join(-a, -b, k);

export function limb(x, y, z, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
  return hypot(px - dx * t, py - dy * t, pz - dz * t) - mix(ra, rb, t);
}
export function egg(x, y, z, cx, cy, cz, rx, ry, rz) {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = sqrt(a * a + b * b + c * c);
  if (k < 1e-4) return -min(rx, ry, rz);
  return (k * (k - 1)) / hypot(a / rx, b / ry, c / rz);
}

const BLOCK = 6;
// `twin` halves the work for a shape that is the same on both sides of x = 0.
export function mesh(f, from, hi, size, twin = false) {
  const n = from.map((v, i) => Math.ceil((hi[i] - v) / size / BLOCK) * BLOCK + 1), [nx, ny, nz] = n;
  const at = (i, j, k) => i + nx * (j + ny * k), d = new Float32Array(nx * ny * nz).fill(1);
  const lo = [twin ? (-size * (nx - 1)) / 2 : from[0], from[1], from[2]];
  const X = (i) => lo[0] + i * size, Y = (j) => lo[1] + j * size, Z = (k) => lo[2] + k * size;
  // Most of the grid is far from the surface: one look per block is enough there.
  const reach = BLOCK * size * 0.87 * 1.7;
  const near = [];
  for (let k = 0; k < nz - 1; k += BLOCK) for (let j = 0; j < ny - 1; j += BLOCK) for (let i = 0; i < nx - 1; i += BLOCK) {
    const c = f(X(i + BLOCK / 2), Y(j + BLOCK / 2), Z(k + BLOCK / 2)), far = abs(c) > reach;
    if (far && c > 0) continue;
    if (!far) near.push([i, j, k]);
    for (let c2 = k; c2 <= k + BLOCK; c2++) for (let b = j; b <= j + BLOCK; b++) for (let a = i; a <= i + BLOCK; a++) {
      const q = at(a, b, c2); if (d[q] !== 1) continue;
      const other = twin ? d[at(nx - 1 - a, b, c2)] : 1;
      d[q] = far ? -1 : other !== 1 ? other : f(X(a), Y(b), Z(c2));
    }
  }
  const cell = new Map(), pos = [], idx = [];
  const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (const [bi, bj, bk] of near) for (let k = bk; k < bk + BLOCK; k++) for (let j = bj; j < bj + BLOCK; j++) for (let i = bi; i < bi + BLOCK; i++) {
    let m = 0;
    for (let c = 0; c < 8; c++) { const o = corners[c]; v[c] = d[at(i + o[0], j + o[1], k + o[2])]; if (v[c] < 0) m++; }
    if (!m || m === 8) continue;
    let x = 0, y = 0, z = 0, hits = 0;
    for (const [a, b] of edges) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]), p = corners[a], q = corners[b];
      x += mix(p[0], q[0], t); y += mix(p[1], q[1], t); z += mix(p[2], q[2], t); hits++;
    }
    cell.set(at(i, j, k), pos.length / 3);
    pos.push(X(i + x / hits), Y(j + y / hits), Z(k + z / hits));
  }
  const quad = (a, b, c, e, flip) => { if (a === undefined || b === undefined || c === undefined || e === undefined) return; if (flip) idx.push(a, b, c, a, c, e); else idx.push(a, c, b, a, e, c); };
  for (const q of cell.keys()) {
    const s = d[q] < 0, X1 = 1, Y1 = nx, Z1 = nx * ny;
    if (s !== d[q + X1] < 0) quad(cell.get(q), cell.get(q - Y1), cell.get(q - Y1 - Z1), cell.get(q - Z1), s);
    if (s !== d[q + Y1] < 0) quad(cell.get(q), cell.get(q - Z1), cell.get(q - Z1 - X1), cell.get(q - X1), s);
    if (s !== d[q + Z1] < 0) quad(cell.get(q), cell.get(q - X1), cell.get(q - X1 - Y1), cell.get(q - Y1), s);
  }
  const normal = new Float32Array(pos.length), e = size * 0.4;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1;
    normal[i] = a / l; normal[i + 1] = b / l; normal[i + 2] = c / l;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setIndex(idx);
  return g;
}
