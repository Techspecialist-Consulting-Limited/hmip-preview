// A small path tracer: triangles, a bounding-volume hierarchy, sun and sky.
// Used only to render the sample listing pictures.

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

const hash = (x, y, z) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smooth(x - ix), fy = smooth(y - iy), fz = smooth(z - iz);
  return mix(
    mix(mix(hash(ix, iy, iz), hash(ix + 1, iy, iz), fx), mix(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), fx), fy),
    mix(mix(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), fx), mix(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), fx), fy),
    fz,
  );
}
const fbm = (x, y, z) => noise(x, y, z) * 0.6 + noise(x * 3.1, y * 3.1, z * 3.1) * 0.3 + noise(x * 9.7, y * 9.7, z * 9.7) * 0.1;
const frac = (v) => v - Math.floor(v);

/** Surface colour variation: what separates a render from flat shapes. */
function shade(m, x, y, z, nx, ny) {
  switch (m.tex) {
    case 'plaster':
      // Faint weathering, darker where rain splashes the base.
      return 0.93 + fbm(x * 0.9, y * 0.5, z * 0.9) * 0.14 - (y < 0.7 ? (0.7 - y) * 0.18 : 0);
    case 'block': {
      const row = Math.floor(y / 0.225);
      const u = (Math.abs(nx) > 0.5 ? z : x) / 0.45 + (row % 2) * 0.5;
      const joint = frac(y / 0.225) < 0.09 || frac(u) < 0.03;
      return joint ? 1.25 : 0.82 + hash(Math.floor(u), row, 3) * 0.3;
    }
    case 'roof': {
      const u = (Math.abs(nx) > Math.abs(ny) * 0.2 ? z : x) / 0.26;
      return (frac(u) < 0.22 ? 0.68 : 1) * (0.9 + noise(x * 0.6, y * 0.6, z * 0.6) * 0.2);
    }
    case 'paving': {
      const row = Math.floor(z / 0.28);
      const u = x / 0.5 + (row % 2) * 0.5;
      const joint = frac(z / 0.28) < 0.08 || frac(u) < 0.04;
      return joint ? 0.68 : 0.85 + hash(Math.floor(u), row, 7) * 0.25 + (fbm(x * 0.4, 0, z * 0.4) - 0.5) * 0.25;
    }
    case 'soil':
      return 0.7 + fbm(x * 0.35, 0, z * 0.35) * 0.55 + (noise(x * 14, 0, z * 14) - 0.5) * 0.25;
    case 'asphalt':
      return 0.85 + noise(x * 22, 0, z * 22) * 0.2 + (fbm(x * 0.2, 0, z * 0.5) - 0.5) * 0.35;
    case 'leaf':
      return 0.65 + noise(x * 2.3, y * 2.3, z * 2.3) * 0.7;
    case 'wood':
      return 0.8 + noise(x * 30, y * 1.2, z * 30) * 0.35;
    default:
      return 1;
  }
}

/** Builds a flat bounding-volume hierarchy over the triangles, splitting by surface area. */
export function buildBvh(tris) {
  const n = tris.length;
  const order = new Int32Array(n).map((_, i) => i);
  const lows = tris.map((t) => [0, 1, 2].map((a) => Math.min(t.a[a], t.b[a], t.c[a])));
  const highs = tris.map((t) => [0, 1, 2].map((a) => Math.max(t.a[a], t.b[a], t.c[a])));
  const mid = tris.map((_, i) => [0, 1, 2].map((a) => (lows[i][a] + highs[i][a]) / 2));
  const bounds = [];
  const kids = [];
  const BINS = 12;
  const empty = () => ({ lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], n: 0 });
  const grow = (box, lo, hi, count = 1) => {
    for (let a = 0; a < 3; a++) {
      if (lo[a] < box.lo[a]) box.lo[a] = lo[a];
      if (hi[a] > box.hi[a]) box.hi[a] = hi[a];
    }
    box.n += count;
  };
  const area = ({ lo, hi }) => {
    const x = hi[0] - lo[0], y = hi[1] - lo[1], z = hi[2] - lo[2];
    return x * y + y * z + z * x;
  };

  function node(from, to) {
    const index = kids.length;
    const all = empty(), centres = empty();
    for (let i = from; i < to; i++) {
      grow(all, lows[order[i]], highs[order[i]]);
      grow(centres, mid[order[i]], mid[order[i]]);
    }
    for (let a = 0; a < 3; a++) bounds.push(all.lo[a] - 1e-4);
    for (let a = 0; a < 3; a++) bounds.push(all.hi[a] + 1e-4);
    kids.push([0, 0, from, to - from]);
    if (to - from <= 4) return index;

    let best = { cost: Infinity, axis: -1, bin: 0 };
    for (let axis = 0; axis < 3; axis++) {
      const extent = centres.hi[axis] - centres.lo[axis];
      if (extent < 1e-9) continue;
      const bins = Array.from({ length: BINS }, empty);
      for (let i = from; i < to; i++) {
        const t = order[i];
        grow(bins[Math.min(BINS - 1, Math.floor(((mid[t][axis] - centres.lo[axis]) / extent) * BINS))], lows[t], highs[t]);
      }
      const right = Array(BINS);
      let sweep = empty();
      for (let i = BINS - 1; i > 0; i--) {
        if (bins[i].n) grow(sweep, bins[i].lo, bins[i].hi, bins[i].n);
        right[i] = sweep.n ? area(sweep) * sweep.n : Infinity;
      }
      sweep = empty();
      for (let i = 0; i < BINS - 1; i++) {
        if (bins[i].n) grow(sweep, bins[i].lo, bins[i].hi, bins[i].n);
        const cost = sweep.n ? area(sweep) * sweep.n + right[i + 1] : Infinity;
        if (cost < best.cost) best = { cost, axis, bin: i };
      }
    }

    let split = (from + to) >> 1;
    const axis = best.axis < 0 ? 0 : best.axis;
    if (best.axis >= 0) {
      const lo = centres.lo[axis], extent = centres.hi[axis] - lo;
      let i = from, j = to - 1;
      while (i <= j) {
        if (Math.min(BINS - 1, Math.floor(((mid[order[i]][axis] - lo) / extent) * BINS)) <= best.bin) i++;
        else {
          const swap = order[i];
          order[i] = order[j];
          order[j--] = swap;
        }
      }
      if (i > from && i < to) split = i;
    }
    const left = node(from, split);
    const right = node(split, to);
    kids[index] = [left, right, axis, 0];
    return index;
  }
  node(0, n);

  const data = new Float64Array(n * 12);
  const mats = new Array(n);
  order.forEach((source, i) => {
    const t = tris[source];
    const e1 = [t.b[0] - t.a[0], t.b[1] - t.a[1], t.b[2] - t.a[2]];
    const e2 = [t.c[0] - t.a[0], t.c[1] - t.a[1], t.c[2] - t.a[2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
    const len = Math.hypot(nx, ny, nz) || 1;
    data.set([...t.a, ...e1, ...e2, nx / len, ny / len, nz / len], i * 12);
    mats[i] = t.m;
  });
  return { box: Float64Array.from(bounds), kids: Int32Array.from(kids.flat()), data, mats };
}

const stack = new Int32Array(128);
let hitT = 0;
let hitTri = -1;

function intersect(bvh, ox, oy, oz, dx, dy, dz, max, any) {
  const { box, kids, data } = bvh;
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
  let top = 0;
  stack[top++] = 0;
  hitT = max;
  hitTri = -1;
  while (top) {
    const n = stack[--top];
    const b = n * 6;
    let t0 = (box[b] - ox) * ix, t1 = (box[b + 3] - ox) * ix;
    let near = Math.min(t0, t1), far = Math.max(t0, t1);
    t0 = (box[b + 1] - oy) * iy;
    t1 = (box[b + 4] - oy) * iy;
    near = Math.max(near, Math.min(t0, t1));
    far = Math.min(far, Math.max(t0, t1));
    t0 = (box[b + 2] - oz) * iz;
    t1 = (box[b + 5] - oz) * iz;
    near = Math.max(near, Math.min(t0, t1));
    far = Math.min(far, Math.max(t0, t1));
    if (far < near || far < 0 || near > hitT) continue;
    const k = n * 4;
    const count = kids[k + 3];
    if (!count) {
      // The nearer child goes on top, so the first hit found prunes the rest.
      const axis = kids[k + 2];
      const forward = (axis === 0 ? dx : axis === 1 ? dy : dz) > 0;
      stack[top++] = kids[forward ? k + 1 : k];
      stack[top++] = kids[forward ? k : k + 1];
      continue;
    }
    for (let i = kids[k + 2], end = i + count; i < end; i++) {
      const p = i * 12;
      const e1x = data[p + 3], e1y = data[p + 4], e1z = data[p + 5];
      const e2x = data[p + 6], e2y = data[p + 7], e2z = data[p + 8];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-12 && det < 1e-12) continue;
      const inv = 1 / det;
      const tx = ox - data[p], ty = oy - data[p + 1], tz = oz - data[p + 2];
      const u = (tx * px + ty * py + tz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
      const v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (t > 1e-4 && t < hitT) {
        hitT = t;
        hitTri = i;
        if (any) return true;
      }
    }
  }
  return hitTri >= 0;
}

function sky(env, dx, dy, dz, out) {
  const up = Math.max(0, dy);
  const k = Math.pow(1 - up, 3);
  let r = env.zenith[0] + (env.horizon[0] - env.zenith[0]) * k;
  let g = env.zenith[1] + (env.horizon[1] - env.zenith[1]) * k;
  let b = env.zenith[2] + (env.horizon[2] - env.zenith[2]) * k;
  if (dy > 0.01) {
    const scale = 1.4 / (dy + 0.12);
    const c = fbm(dx * scale + env.cloudSeed, dz * scale, env.cloudSeed * 0.3);
    const cover = Math.max(0, Math.min(1, (c - env.cloudCover) * 3.2)) * Math.min(1, dy * 7);
    r += (env.cloud[0] - r) * cover;
    g += (env.cloud[1] - g) * cover;
    b += (env.cloud[2] - b) * cover;
  }
  const glow = Math.pow(Math.max(0, dx * env.sun[0] + dy * env.sun[1] + dz * env.sun[2]), 90) * 0.5;
  out[0] = r + env.sunColour[0] * glow * 0.2;
  out[1] = g + env.sunColour[1] * glow * 0.2;
  out[2] = b + env.sunColour[2] * glow * 0.2;
}

const skyOut = [0, 0, 0];

function radiance(scene, ox, oy, oz, dx, dy, dz, random, out) {
  const { bvh, env } = scene;
  let tr = 1, tg = 1, tb = 1;
  let r = 0, g = 0, b = 0;
  let haze = 0;
  for (let bounce = 0; bounce < 4; bounce++) {
    if (!intersect(bvh, ox, oy, oz, dx, dy, dz, 1e9, false)) {
      sky(env, dx, dy, dz, skyOut);
      r += tr * skyOut[0];
      g += tg * skyOut[1];
      b += tb * skyOut[2];
      break;
    }
    const t = hitT;
    const p = hitTri * 12;
    const m = bvh.mats[hitTri];
    let nx = bvh.data[p + 9], ny = bvh.data[p + 10], nz = bvh.data[p + 11];
    if (nx * dx + ny * dy + nz * dz > 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    ox += dx * t;
    oy += dy * t;
    oz += dz * t;
    if (bounce === 0 && t > 45) haze = 1 - Math.exp(-(t - 45) / 420);
    ox += nx * 1e-3;
    oy += ny * 1e-3;
    oz += nz * 1e-3;

    if (m.gloss) {
      const cos = -(dx * nx + dy * ny + dz * nz);
      const fresnel = m.gloss + (1 - m.gloss) * Math.pow(1 - cos, 5);
      if (random() < fresnel) {
        const d = 2 * (dx * nx + dy * ny + dz * nz);
        dx -= d * nx;
        dy -= d * ny;
        dz -= d * nz;
        const rough = m.rough ?? 0.02;
        dx += (random() - 0.5) * rough;
        dy += (random() - 0.5) * rough;
        dz += (random() - 0.5) * rough;
        const l = Math.hypot(dx, dy, dz);
        dx /= l;
        dy /= l;
        dz /= l;
        continue;
      }
    }

    const s = shade(m, ox, oy, oz, nx, ny);
    tr *= Math.min(0.92, m.colour[0] * s);
    tg *= Math.min(0.92, m.colour[1] * s);
    tb *= Math.min(0.92, m.colour[2] * s);

    // Direct sunlight, with a small spread so shadow edges are soft.
    const sx = env.sun[0] + (random() - 0.5) * 0.025;
    const sy = env.sun[1] + (random() - 0.5) * 0.025;
    const sz = env.sun[2] + (random() - 0.5) * 0.025;
    const lambert = nx * sx + ny * sy + nz * sz;
    if (lambert > 0 && !intersect(bvh, ox, oy, oz, sx, sy, sz, 1e9, true)) {
      r += tr * env.sunColour[0] * lambert;
      g += tg * env.sunColour[1] * lambert;
      b += tb * env.sunColour[2] * lambert;
    }

    // Cosine-weighted bounce.
    const a = random() * Math.PI * 2;
    const z = random() * 2 - 1;
    const q = Math.sqrt(1 - z * z);
    dx = nx + q * Math.cos(a);
    dy = ny + q * Math.sin(a);
    dz = nz + z;
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
  }
  if (haze) {
    r += (env.horizon[0] - r) * haze;
    g += (env.horizon[1] - g) * haze;
    b += (env.horizon[2] - b) * haze;
  }
  out[0] += r;
  out[1] += g;
  out[2] += b;
}

const aces = (x) => Math.max(0, Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));

/** Renders rows [y0, y1) to 8-bit RGB. The camera keeps verticals vertical, as an architectural lens does. */
export function render(scene, width, height, y0, y1, samples, seed) {
  const { camera, env } = scene;
  const [px, py, pz] = camera.from;
  let fx = camera.to[0] - px, fz = camera.to[2] - pz;
  const fl = Math.hypot(fx, fz);
  fx /= fl;
  fz /= fl;
  const rx = -fz, rz = fx;
  const half = Math.tan((camera.fov * Math.PI) / 360);
  const shift = (camera.to[1] - py) / fl;
  const pixels = new Uint8Array(width * (y1 - y0) * 3);
  const out = [0, 0, 0];
  const grid = Math.ceil(Math.sqrt(samples));
  for (let y = y0; y < y1; y++) {
    const random = rng(seed + y * 1009 + 17);
    for (let x = 0; x < width; x++) {
      out[0] = out[1] = out[2] = 0;
      for (let s = 0; s < samples; s++) {
        const u = ((x + ((s % grid) + random()) / grid) / width) * 2 - 1;
        const v = 1 - ((y + (Math.floor(s / grid) + random()) / grid) / height) * 2;
        const h = u * half;
        const w = v * half * (height / width) + shift;
        let dx = fx + rx * h, dy = w, dz = fz + rz * h;
        const l = Math.hypot(dx, dy, dz);
        dx /= l;
        dy /= l;
        dz /= l;
        radiance(scene, px, py, pz, dx, dy, dz, random, out);
      }
      const vignette = 1 - 0.12 * (((x / width - 0.5) ** 2 + (y / height - 0.5) ** 2) * 2);
      const i = ((y - y0) * width + x) * 3;
      for (let c = 0; c < 3; c++) {
        const value = aces((out[c] / samples) * env.exposure) * vignette;
        pixels[i + c] = Math.round(Math.pow(value, 1 / 2.2) * 255);
      }
    }
  }
  return pixels;
}
