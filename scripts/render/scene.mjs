// Builds a 3D scene for a sample listing from what the listing says: type,
// building type, bedrooms, features and stage. Units are metres; the street
// runs along x, the camera stands in +z and buildings sit around z <= 0.
import { buildBvh, rng } from './tracer.mjs';

const linear = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
const mat = (hex, extra = {}) => ({ colour: linear(hex), ...extra });

const PAINT = ['#e8dcc2', '#f1ede4', '#d9a679', '#cfd6c9', '#e6c98f', '#c9d2da', '#b98d78', '#ece3d4'];
const ROOF = ['#7d3326', '#363c42', '#244a3c', '#5b3a2a', '#2f4660', '#8a5a3a'];
const CAR = ['#c9ccd0', '#1d2733', '#7e1f1f', '#e8e8e6', '#33474f'];

/** Sun position and sky for a few times of day. */
const LIGHT = [
  { sun: [0.55, 0.62, 0.56], sunColour: [3.4, 3.1, 2.7], zenith: [0.17, 0.33, 0.72], horizon: [0.68, 0.76, 0.87], cloudCover: 0.5 },
  { sun: [-0.62, 0.5, 0.6], sunColour: [3.5, 2.9, 2.2], zenith: [0.2, 0.36, 0.68], horizon: [0.82, 0.78, 0.74], cloudCover: 0.56 },
  { sun: [0.3, 0.8, 0.52], sunColour: [3.2, 3.1, 2.9], zenith: [0.14, 0.3, 0.74], horizon: [0.62, 0.73, 0.88], cloudCover: 0.46 },
  { sun: [0.72, 0.34, 0.6], sunColour: [3.9, 2.6, 1.55], zenith: [0.19, 0.3, 0.58], horizon: [0.95, 0.72, 0.52], cloudCover: 0.54 },
  { sun: [-0.4, 0.68, 0.62], sunColour: [2.5, 2.45, 2.4], zenith: [0.42, 0.5, 0.64], horizon: [0.76, 0.78, 0.8], cloudCover: 0.38 },
];

function builder() {
  const tris = [];
  const tri = (a, b, c, m) => tris.push({ a, b, c, m });
  const quad = (a, b, c, d, m) => {
    tri(a, b, c, m);
    tri(a, c, d, m);
  };
  const box = (x0, y0, z0, x1, y1, z1, m) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], m);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], m);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], m);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], m);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], m);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], m);
  };
  /** Upright cylinder or cone. */
  const post = (x, z, y0, y1, r0, r1, m, sides = 10, lean = 0) => {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2, b = ((i + 1) / sides) * Math.PI * 2;
      const p0 = [x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], p1 = [x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0];
      const q0 = [x + lean + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], q1 = [x + lean + Math.cos(b) * r1, y1, z + Math.sin(b) * r1];
      quad(p0, p1, q1, q0, m);
      tri([x + lean, y1, z], q0, q1, m);
    }
  };
  /** A convex outline in x-y, given depth along z. */
  const extrude = (points, z0, z1, m) => {
    for (let i = 1; i < points.length - 1; i++) {
      tri([...points[0], z1], [...points[i], z1], [...points[i + 1], z1], m);
      tri([...points[0], z0], [...points[i + 1], z0], [...points[i], z0], m);
    }
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      quad([...p, z0], [...q, z0], [...q, z1], [...p, z1], m);
    });
  };
  return { tris, tri, quad, box, post, extrude };
}

export function makeScene(listing, view, index) {
  const random = rng(index * 131 + 7);
  const detail = rng(index * 977 + view);
  const pick = (list, offset = 0) => list[(index + offset) % list.length];
  const { tris, tri, quad, box, post, extrude } = builder();

  const m = {
    paint: mat(pick(PAINT, index % 3), { tex: 'plaster' }),
    accent: mat(pick(PAINT, index % 5 + 3), { tex: 'plaster' }),
    trim: mat('#f3f1ea', { tex: 'plaster' }),
    base: mat('#8f8578', { tex: 'plaster' }),
    roof: mat(pick(ROOF, index % 4), { tex: 'roof', gloss: 0.04, rough: 0.35 }),
    fascia: mat('#e9e6de'),
    glass: mat('#16212b', { gloss: 0.16, rough: 0.015 }),
    frame: mat(index % 2 ? '#2c2f33' : '#e8e6e0'),
    bars: mat('#26282b', { gloss: 0.05, rough: 0.3 }),
    door: mat(index % 3 ? '#4a2a18' : '#2b2f33', { tex: 'wood', gloss: 0.04, rough: 0.2 }),
    block: mat('#9b958a', { tex: 'block' }),
    concrete: mat('#a9a49a', { tex: 'plaster' }),
    wall: mat(['#d8d0bf', '#c8b49a', '#d5d5cf'][index % 3], { tex: 'plaster' }),
    gate: mat(['#1f2a26', '#2a2a2e', '#3b241c'][index % 3], { gloss: 0.06, rough: 0.25 }),
    paving: mat(index % 2 ? '#a39a8c' : '#9d7f6c', { tex: 'paving' }),
    soil: mat('#9c6540', { tex: 'soil' }),
    grass: mat('#57702f', { tex: 'leaf' }),
    dryGrass: mat('#8f8a45', { tex: 'leaf' }),
    road: mat('#4a4a4c', { tex: 'asphalt' }),
    kerb: mat('#b9b4a8', { tex: 'plaster' }),
    trunk: mat('#6a533c', { tex: 'wood' }),
    leaf: mat('#3c5a24', { tex: 'leaf' }),
    leaf2: mat('#52702a', { tex: 'leaf' }),
    tank: mat('#17181a', { gloss: 0.05, rough: 0.4 }),
    steel: mat('#8d9096', { gloss: 0.2, rough: 0.2 }),
    tyre: mat('#121213'),
  };

  // ---- planting ----
  function leaves(cx, cy, cz, rx, ry, rz, count, size, material) {
    for (let i = 0; i < count; i++) {
      let x, y, z;
      do {
        x = random() * 2 - 1;
        y = random() * 2 - 1;
        z = random() * 2 - 1;
      } while (x * x + y * y + z * z > 1);
      const p = [cx + x * rx, cy + y * ry, cz + z * rz];
      const j = () => (random() - 0.5) * size * 2;
      tri(p, [p[0] + j(), p[1] + j(), p[2] + j()], [p[0] + j(), p[1] + j(), p[2] + j()], i % 3 ? material : m.leaf2);
    }
  }
  const tree = (x, z, h) => {
    post(x, z, 0, h * 0.55, h * 0.035, h * 0.022, m.trunk, 8);
    leaves(x, h * 0.68, z, h * 0.34, h * 0.3, h * 0.34, 2600, h * 0.05, m.leaf);
  };
  const shrub = (x, z, r) => leaves(x, r * 0.8, z, r, r, r, 420, r * 0.2, m.leaf);
  function palm(x, z, h) {
    const lean = (random() - 0.5) * 0.9;
    for (let i = 0; i < 8; i++) {
      post(x + (lean * i * i) / 64, z, (h * i) / 8, (h * (i + 1)) / 8, 0.2 - i * 0.008, 0.18 - i * 0.008, m.trunk, 9, (lean * (2 * i + 1)) / 64);
    }
    const top = [x + lean, h, z];
    for (let f = 0; f < 13; f++) {
      const a = (f / 13) * Math.PI * 2 + random() * 0.4;
      const length = 2.6 + random() * 0.9;
      const lift = 0.5 + random() * 1.3;
      let prev = top;
      for (let s = 1; s <= 16; s++) {
        const k = s / 16;
        const p = [top[0] + Math.cos(a) * length * k, top[1] + lift * k * 2 - (lift + 1.2) * k * k * 1.6, top[2] + Math.sin(a) * length * k];
        const w = 0.62 * (1 - k * 0.75);
        for (const side of [-1, 1]) {
          tri(prev, p, [(prev[0] + p[0]) / 2 - Math.sin(a) * w * side, (prev[1] + p[1]) / 2 - 0.22, (prev[2] + p[2]) / 2 + Math.cos(a) * w * side], m.leaf);
        }
        prev = p;
      }
    }
  }
  const tufts = (x0, x1, z0, z1, count, height, material) => {
    for (let i = 0; i < count; i++) {
      const x = x0 + random() * (x1 - x0), z = z0 + random() * (z1 - z0);
      for (let b = 0; b < 5; b++) {
        const lx = (random() - 0.5) * 0.28, lz = (random() - 0.5) * 0.28;
        tri([x - 0.025, 0, z], [x + 0.025, 0, z], [x + lx, height * (0.4 + random()), z + lz], material);
      }
    }
  };

  // ---- building parts ----
  function window(x, y, w, h, z, bars) {
    box(x - 0.07, y - 0.07, z, x + w + 0.07, y + h + 0.07, z + 0.07, m.frame);
    box(x, y, z + 0.05, x + w, y + h, z + 0.08, m.glass);
    box(x + w / 2 - 0.025, y, z + 0.07, x + w / 2 + 0.025, y + h, z + 0.1, m.frame);
    box(x, y + h * 0.68, z + 0.07, x + w, y + h * 0.68 + 0.045, z + 0.1, m.frame);
    box(x - 0.14, y - 0.15, z, x + w + 0.14, y - 0.07, z + 0.16, m.trim);
    box(x - 0.14, y + h + 0.09, z, x + w + 0.14, y + h + 0.17, z + 0.28, m.trim);
    if (bars) for (let k = 1; k < 7; k++) box(x + (w * k) / 7 - 0.008, y, z + 0.11, x + (w * k) / 7 + 0.008, y + h, z + 0.125, m.bars);
  }
  /** Windows on a side wall, facing -x or +x. */
  function sideWindow(x, y, z0, w, h, dir) {
    box(Math.min(x, x + dir * 0.07), y - 0.07, z0 - 0.07, Math.max(x, x + dir * 0.07), y + h + 0.07, z0 + w + 0.07, m.frame);
    box(Math.min(x + dir * 0.05, x + dir * 0.09), y, z0, Math.max(x + dir * 0.05, x + dir * 0.09), y + h, z0 + w, m.glass);
    box(Math.min(x, x + dir * 0.18), y - 0.15, z0 - 0.12, Math.max(x, x + dir * 0.18), y - 0.07, z0 + w + 0.12, m.trim);
  }
  const door = (x, y, w, h, z) => {
    box(x - 0.1, y, z, x + w + 0.1, y + h + 0.1, z + 0.06, m.trim);
    box(x, y, z + 0.04, x + w, y + h, z + 0.09, m.door);
    box(x + w - 0.16, y + h * 0.45, z + 0.09, x + w - 0.11, y + h * 0.55, z + 0.14, m.steel);
    box(x - 0.35, 0, z, x + w + 0.35, y, z + 0.9, m.concrete);
  };
  const airCon = (x, y, z) => {
    box(x, y, z, x + 0.8, y + 0.55, z + 0.3, m.fascia);
    post(x + 0.55, z + 0.31, y + 0.28, y + 0.29, 0.18, 0.18, m.bars, 10);
  };

  function hipRoof(x0, x1, z0, z1, y, pitch = 0.42) {
    const o = 0.65;
    const [a, b, c, d] = [x0 - o, x1 + o, z0 - o, z1 + o];
    const depth = d - c;
    const rise = (depth / 2) * pitch;
    const inset = Math.min(depth / 2, (b - a) / 2 - 0.2);
    const r0 = [a + inset, y + rise, (c + d) / 2], r1 = [b - inset, y + rise, (c + d) / 2];
    quad([a, y, d], [b, y, d], r1, r0, m.roof);
    quad([b, y, c], [a, y, c], r0, r1, m.roof);
    tri([a, y, c], [a, y, d], r0, m.roof);
    tri([b, y, d], [b, y, c], r1, m.roof);
    box(a, y - 0.18, d - 0.06, b, y + 0.02, d, m.fascia);
    box(a, y - 0.18, c, b, y + 0.02, c + 0.06, m.fascia);
    box(a, y - 0.18, c, a + 0.06, y + 0.02, d, m.fascia);
    box(b - 0.06, y - 0.18, c, b, y + 0.02, d, m.fascia);
    quad([a, y - 0.04, c], [b, y - 0.04, c], [b, y - 0.04, d], [a, y - 0.04, d], m.fascia);
  }

  function waterTank(x, z) {
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) post(x + dx, z + dz, 0, 6.2, 0.07, 0.07, m.steel, 6);
    for (const y of [2, 4.1, 6.1]) {
      box(x - 0.87, y, z - 0.87, x + 0.87, y + 0.08, z - 0.8, m.steel);
      box(x - 0.87, y, z + 0.8, x + 0.87, y + 0.08, z + 0.87, m.steel);
    }
    box(x - 1, 6.2, z - 1, x + 1, 6.3, z + 1, m.steel);
    post(x, z, 6.3, 8.1, 0.92, 0.92, m.tank, 18);
    post(x, z, 8.1, 8.4, 0.92, 0.3, m.tank, 18);
  }

  function car(x, z, colour) {
    const paint = mat(colour, { gloss: 0.1, rough: 0.04 });
    const w = 1.75;
    extrude([[x, 0.38], [x + 4.4, 0.38], [x + 4.42, 0.72], [x + 4.2, 0.86], [x + 0.2, 0.95], [x, 0.8]], z - w / 2, z + w / 2, paint);
    extrude([[x + 0.75, 0.9], [x + 3.3, 0.86], [x + 2.6, 1.46], [x + 1.25, 1.48]], z - w / 2 + 0.1, z + w / 2 - 0.1, paint);
    extrude([[x + 0.98, 0.98], [x + 1.88, 0.97], [x + 1.88, 1.39], [x + 1.34, 1.4]], z - w / 2 + 0.09, z + w / 2 - 0.09, m.glass);
    extrude([[x + 1.98, 0.97], [x + 3.04, 0.96], [x + 2.56, 1.38], [x + 1.98, 1.39]], z - w / 2 + 0.09, z + w / 2 - 0.09, m.glass);
    for (const wx of [x + 0.85, x + 3.55]) {
      for (const side of [z - w / 2 - 0.02, z + w / 2 - 0.2]) {
        const ring = (r) => [...Array(16).keys()].map((i) => [wx + Math.cos((i / 16) * Math.PI * 2) * r, 0.34 + Math.sin((i / 16) * Math.PI * 2) * r]);
        extrude(ring(0.34), side, side + 0.22, m.tyre);
        extrude(ring(0.19), side - 0.01, side + 0.23, m.steel);
      }
    }
    box(x + 4.34, 0.62, z - 0.7, x + 4.44, 0.74, z - 0.35, m.fascia);
    box(x + 4.34, 0.62, z + 0.35, x + 4.44, 0.74, z + 0.7, m.fascia);
  }

  /** Front boundary wall with a gate, the usual edge of a Nigerian compound. */
  function compoundWall(z, gateX, gateWidth, height) {
    for (const [x0, x1] of [[-40, gateX], [gateX + gateWidth, 40]]) {
      box(x0, 0, z, x1, height, z + 0.22, m.wall);
      box(x0, height, z - 0.05, x1, height + 0.1, z + 0.27, m.trim);
      for (let x = x0 + 0.1; x < x1; x += 3.4) box(x, 0, z - 0.06, Math.min(x + 0.34, x1), height + 0.28, z + 0.28, m.wall);
    }
    for (const x of [gateX - 0.35, gateX + gateWidth]) {
      box(x, 0, z - 0.12, x + 0.35, height + 0.7, z + 0.34, m.trim);
      box(x + 0.07, height + 0.7, z - 0.05, x + 0.28, height + 0.95, z + 0.27, m.accent);
    }
    // Open leaves, swung inwards, so the house can be seen.
    for (const [x, dir] of [[gateX + 0.02, 1], [gateX + gateWidth - 0.1, -1]]) {
      for (let k = 0; k < 11; k++) box(x + dir * 0.015 * k, 0.12, z - 0.15 - k * 0.17, x + dir * 0.015 * k + 0.07, height + 0.25, z - 0.05 - k * 0.17, m.gate);
      box(x, 0.25, z - 1.85, x + 0.07 + 0.12, 0.34, z - 0.1, m.gate);
      box(x, height, z - 1.85, x + 0.07 + 0.12, height + 0.09, z - 0.1, m.gate);
    }
  }

  // ---- ground, street and surroundings ----
  quad([-300, -0.02, -300], [300, -0.02, -300], [300, -0.02, 300], [-300, -0.02, 300], m.soil);
  const surroundings = (streetZ) => {
    quad([-60, 0.01, streetZ], [60, 0.01, streetZ], [60, 0.01, streetZ + 1.1], [-60, 0.01, streetZ + 1.1], m.soil);
    box(-60, -0.02, streetZ + 1.1, 60, 0.12, streetZ + 1.35, m.kerb);
    quad([-60, 0.02, streetZ + 1.35], [60, 0.02, streetZ + 1.35], [60, 0.02, streetZ + 8.5], [-60, 0.02, streetZ + 8.5], m.road);
    tufts(-22, 22, streetZ + 0.15, streetZ + 1.05, 260, 0.14, m.grass);
    // Neighbouring houses and a tree line give the street depth.
    for (let i = 0; i < 9; i++) {
      const x = -56 + i * 14 + random() * 4;
      if (Math.abs(x) < 15) continue;
      const z = -9 - random() * 10;
      const h = 3.2 + (i % 2) * 3;
      const body = mat(PAINT[(i + index) % PAINT.length], { tex: 'plaster' });
      box(x - 4, 0, z - 6, x + 4, h, z, body);
      for (let f = 0; f < (h > 4 ? 2 : 1); f++) for (const wx of [-2.9, -0.7, 1.5]) box(x + wx, 1 + f * 3, z, x + wx + 1.3, 2.3 + f * 3, z + 0.05, m.glass);
      const roof = mat(ROOF[(i + index + 2) % ROOF.length], { tex: 'roof' });
      quad([x - 4.5, h, z + 0.5], [x + 4.5, h, z + 0.5], [x + 1.5, h + 2, z - 3], [x - 1.5, h + 2, z - 3], roof);
      tri([x - 4.5, h, z + 0.5], [x - 1.5, h + 2, z - 3], [x - 4.5, h, z - 6.5], roof);
      tri([x + 4.5, h, z + 0.5], [x + 4.5, h, z - 6.5], [x + 1.5, h + 2, z - 3], roof);
    }
    for (let i = 0; i < 16; i++) tree(-75 + i * 10 + random() * 5, -30 - random() * 16, 6 + random() * 5);
  };

  const type = listing.type;
  const kind = type === 'Land' ? 'land' : type === 'Commercial property' ? 'commercial' : type === 'Apartment' ? 'flats' : (listing.buildingType ?? 'Detached').toLowerCase();
  const has = (a) => listing.amenities.includes(a);
  const unfinished = listing.completion === 'Under construction';
  const bedrooms = listing.bedrooms ?? 3;
  let width = 12;
  let top = 6;
  const FLOOR = 3.1;
  const PLINTH = 0.35;

  /** One block: walls, plinth, floor bands and windows on the front and sides. */
  function shell(x0, x1, z0, z1, floors, paint) {
    const h = floors * FLOOR + PLINTH;
    box(x0, 0, z0, x1, PLINTH, z1 + 0.05, m.base);
    box(x0, PLINTH, z0, x1, h, z1, paint);
    for (let f = 1; f <= floors; f++) box(x0 - 0.06, PLINTH + f * FLOOR - 0.14, z0 - 0.06, x1 + 0.06, PLINTH + f * FLOOR, z1 + 0.06, m.trim);
    for (let f = 0; f < floors; f++) {
      for (let z = z0 + 1.4; z < z1 - 2; z += 3) {
        sideWindow(x0, PLINTH + f * FLOOR + 0.95, z, 1.3, 1.3, -1);
        sideWindow(x1, PLINTH + f * FLOOR + 0.95, z, 1.3, 1.3, 1);
      }
    }
    return h;
  }
  /** Bays of a front elevation: windows, with a door in the given bay. */
  function front(x0, x1, z, floors, bays, doorBay, skip = () => false) {
    const bay = (x1 - x0) / bays;
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < bays; i++) {
        if (skip(f, i)) continue;
        const cx = x0 + bay * (i + 0.5);
        const y = PLINTH + f * FLOOR;
        if (f === 0 && i === doorBay) door(cx - 0.65, PLINTH, 1.3, 2.3, z);
        else {
          const w = Math.min(1.8, bay - 0.8) * (f === 0 ? 1 : 0.92);
          window(cx - w / 2, y + 0.95, w, 1.35, z, f === 0);
        }
      }
    }
  }

  if (kind === 'bungalow') {
    width = 7.5 + bedrooms * 1.8;
    const w = width / 2;
    const h = shell(-w, w, -9, 0, 1, m.paint);
    front(-w, w, 0, 1, bedrooms + 2, 1 + (index % 2));
    hipRoof(-w, w, -9, 0, h + 0.05);
    box(w - 3.6, h - 0.3, 0, w, h - 0.15, 2.2, m.trim);
    for (const x of [w - 3.5, w - 0.3]) box(x, 0, 1.9, x + 0.22, h - 0.3, 2.12, m.accent);
    top = h + 2.2;
  } else if (kind === 'detached') {
    width = 8 + bedrooms * 1.5;
    const w = width / 2;
    const wing = index % 2 ? 1 : -1;
    const h = shell(-w, w, -9, 0, 2, m.paint);
    // A projecting wing with its own roof breaks up the front.
    const a = wing > 0 ? w - 5.4 : -w;
    shell(a, a + 5.4, 0, 1.8, 2, m.accent);
    front(a, a + 5.4, 1.8, 2, 2, -1);
    const [b0, b1] = wing > 0 ? [-w, w - 5.4] : [-w + 5.4, w];
    front(b0, b1, 0, 2, Math.max(2, Math.round((b1 - b0) / 2.7)), wing > 0 ? Math.max(1, Math.round((b1 - b0) / 2.7)) - 1 : 0);
    hipRoof(-w, w, -9, 0, h + 0.05);
    hipRoof(a + 0.1, a + 5.3, -3, 1.8, h + 0.08, 0.5);
    // Balcony over the entrance.
    const bay = (b1 - b0) / Math.max(2, Math.round((b1 - b0) / 2.7));
    const dx = wing > 0 ? b1 - bay : b0;
    box(dx, PLINTH + FLOOR - 0.05, 0, dx + bay, PLINTH + FLOOR + 0.1, 1.5, m.trim);
    for (let x = dx; x <= dx + bay - 0.03; x += 0.16) box(x, PLINTH + FLOOR + 0.1, 1.42, x + 0.035, PLINTH + FLOOR + 1.05, 1.47, m.bars);
    box(dx, PLINTH + FLOOR + 1.05, 1.4, dx + bay, PLINTH + FLOOR + 1.13, 1.5, m.bars);
    for (const x of [dx + 0.05, dx + bay - 0.27]) box(x, 0, 1.2, x + 0.22, PLINTH + FLOOR - 0.05, 1.42, m.trim);
    airCon(b0 + 0.1, PLINTH + FLOOR + 0.2, 0);
    top = h + 2.4;
  } else if (kind === 'semi-detached') {
    width = 15;
    const h = shell(-7.5, 7.5, -9, 0, 2, m.paint);
    box(-0.12, PLINTH, 0, 0.12, h, 0.35, m.trim);
    for (const [x0, doorBay] of [[-7.5, 2], [0, 0]]) {
      front(x0, x0 + 7.5, 0, 2, 3, doorBay, (f) => unfinished && f === 1 && x0 === 0);
      const dx = x0 + (doorBay === 2 ? 5 : 0);
      box(dx + 0.2, PLINTH + 2.5, 0, dx + 2.3, PLINTH + 2.68, 1.2, m.accent);
    }
    top = h + 2.4;
    if (unfinished) {
      hipRoof(-7.5, 0, -9, 0, h + 0.05);
      box(0.02, PLINTH + FLOOR, -9.02, 7.52, h + 0.02, 0.02, m.block);
      for (const x of [1, 3.4, 5.8]) box(x, PLINTH + FLOOR + 0.95, 0.03, x + 1.4, PLINTH + FLOOR + 2.3, 0.04, m.tyre);
    } else hipRoof(-7.5, 7.5, -9, 0, h + 0.05);
  } else if (kind === 'terraced') {
    const units = 4;
    const unit = bedrooms >= 4 ? 5.2 : 4.6;
    width = units * unit;
    for (let u = 0; u < units; u++) {
      const x0 = -width / 2 + u * unit;
      const step = u % 2 ? 0.6 : 0;
      const raw = unfinished && u >= 2;
      const h = shell(x0 + 0.02, x0 + unit - 0.02, -9, step, 2, raw ? m.block : u % 2 ? m.accent : m.paint);
      front(x0, x0 + unit, step, 2, 2, u % 2, () => raw && u === 3);
      box(x0 + (u % 2 ? unit / 2 : 0) + 0.15, PLINTH + 2.5, step, x0 + (u % 2 ? unit : unit / 2) - 0.15, PLINTH + 2.66, step + 0.9, m.trim);
      if (raw && u === 3) {
        for (const x of [x0 + 0.5, x0 + 2.6]) box(x, PLINTH + 1, step + 0.01, x + 1.4, PLINTH + 2.3, step + 0.02, m.tyre);
        for (const x of [x0 + 0.5, x0 + 2.6]) box(x, PLINTH + FLOOR + 1, step + 0.01, x + 1.4, PLINTH + FLOOR + 2.3, step + 0.02, m.tyre);
      } else {
        box(x0, h, step - 0.2, x0 + unit, h + 0.5, step + 0.12, m.trim);
        hipRoof(x0 + 0.5, x0 + unit - 0.5, -8.5, step - 0.8, h + 0.35, 0.36);
      }
      top = h + 2;
    }
  } else if (kind === 'flats') {
    const floors = 3 + (index % 3 === 0 ? 1 : 0);
    width = 11 + bedrooms * 1.6;
    const w = width / 2;
    const h = shell(-w, w, -10, 0, floors, m.paint);
    box(-1.25, 0, -0.2, 1.25, h + 0.4, 0.45, m.accent);
    door(-0.7, PLINTH, 1.4, 2.4, 0.45);
    for (let f = 1; f < floors; f++) window(-0.45, PLINTH + f * FLOOR + 0.9, 0.9, 1.5, 0.45, false);
    for (const [x0, x1] of [[-w, -1.25], [1.25, w]]) {
      for (let f = 0; f < floors; f++) {
        const y = PLINTH + f * FLOOR;
        const half = (x1 - x0) / 2;
        window(x0 + half * 0.5 - 0.65, y + 0.95, 1.3, 1.35, 0, f === 0);
        // Glazed door onto a balcony.
        box(x0 + half * 1.5 - 0.82, y + 0.08, 0, x0 + half * 1.5 + 0.82, y + 2.37, 0.06, m.frame);
        box(x0 + half * 1.5 - 0.75, y + 0.12, 0.04, x0 + half * 1.5 + 0.75, y + 2.3, 0.08, m.glass);
        if (f) {
          box(x0 + half + 0.15, y - 0.12, 0, x1 - 0.15, y + 0.06, 1.35, m.trim);
          for (let x = x0 + half + 0.2; x < x1 - 0.2; x += 0.15) box(x, y + 0.06, 1.28, x + 0.03, y + 1, 1.32, m.bars);
          box(x0 + half + 0.15, y + 1, 1.26, x1 - 0.15, y + 1.08, 1.36, m.bars);
          airCon(x0 + 0.15, y + 0.25, 0);
        }
      }
    }
    hipRoof(-w, w, -10, 0, h + 0.05, 0.36);
    top = h + 2.2;
  } else if (kind === 'commercial') {
    width = 15;
    const h = shell(-7.5, 7.5, -9, 0, 2, m.paint);
    box(-7.7, h, -9.2, 7.7, h + 0.75, 0.2, m.accent);
    box(-7.6, h + 0.75, -9.1, 7.6, h + 0.86, 0.1, m.trim);
    for (let i = 0; i < 4; i++) {
      const x = -7.2 + i * 3.65;
      box(x, PLINTH, 0, x + 3.3, PLINTH + 2.55, 0.06, m.frame);
      for (let k = 0; k < 3; k++) box(x + 0.1 + k * 1.06, PLINTH + 0.1, 0.04, x + 1.06 + k * 1.06, PLINTH + 2.42, 0.08, m.glass);
      window(x + 0.55, PLINTH + FLOOR + 0.95, 2.1, 1.35, 0, false);
    }
    box(-7.6, PLINTH + 2.62, 0, 7.6, PLINTH + 2.78, 1.7, m.trim);
    box(-7.6, PLINTH + 2.78, 1.55, 7.6, PLINTH + 3.45, 1.7, mat(pick(ROOF, 1), { tex: 'plaster' }));
    for (const x of [-7.4, -2.5, 2.4, 7.2]) post(x, 1.5, 0, PLINTH + 2.65, 0.07, 0.07, m.steel);
    top = h + 1.2;
  }

  if (kind === 'land') {
    surroundings(10);
    // Beacons at the corners, a half-built boundary and rough grass.
    const corners = [[-9, 7], [9, 7], [9, -9], [-9, -9]];
    for (const [x, z] of corners) {
      box(x - 0.2, 0, z - 0.2, x + 0.2, 0.75, z + 0.2, m.trim);
      box(x - 0.21, 0.55, z - 0.21, x + 0.21, 0.76, z + 0.21, mat('#a8322a'));
    }
    box(-9.4, 0, -10.2, 9.4, 1.5, -10, m.block);
    box(9.4, 0, -10.2, 9.6, 1.5, -1, m.block);
    tufts(-8.8, 8.8, -9, 6.8, 900, 0.34, m.grass);
    tufts(-14, 14, -9, 8, 700, 0.24, m.dryGrass);
    for (let i = 0; i < 14; i++) shrub(-9 + random() * 18, -9 + random() * 5, 0.25 + random() * 0.4);
    box(-3.5, 0, -6, -1.5, 0.7, -4.6, m.block);
    palm(-11.5, -6, 7.5);
    tree(12.5, -8, 7);
    top = 3.5;
  } else if (kind === 'commercial') {
    surroundings(9);
    quad([-14, 0.015, 0], [14, 0.015, 0], [14, 0.015, 10], [-14, 0.015, 10], m.paving);
    car(-6.8, 5, pick(CAR));
    if (view === 1) car(2.2, 6.2, pick(CAR, 3));
    palm(-10.8, 2, 8);
    tree(11.5, -3, 7);
    shrub(8.4, 1.5, 0.6);
  } else {
    const wallZ = 7.5;
    surroundings(wallZ + 0.3);
    const gateWidth = 4.4;
    const gateX = index % 2 ? -Math.min(width / 2, 7) : Math.min(width / 2, 7) - gateWidth;
    compoundWall(wallZ, gateX, gateWidth, has('Security') ? 1.65 : 1.2);
    // Drive and forecourt.
    quad([-width / 2 - 1.5, 0.015, 0], [width / 2 + 1.5, 0.015, 0], [width / 2 + 1.5, 0.015, wallZ], [-width / 2 - 1.5, 0.015, wallZ], m.paving);
    quad([gateX, 0.03, wallZ], [gateX + gateWidth, 0.03, wallZ], [gateX + gateWidth, 0.03, wallZ + 1.7], [gateX, 0.03, wallZ + 1.7], m.paving);
    if (has('Security')) {
      const x = gateX + (index % 2 ? gateWidth + 0.4 : -2.4);
      box(x, 0, wallZ - 2.2, x + 2, 2.6, wallZ - 0.3, m.paint);
      box(x + 0.5, 0.9, wallZ - 0.3, x + 1.5, 1.9, wallZ - 0.26, m.glass);
      box(x - 0.25, 2.6, wallZ - 2.45, x + 2.25, 2.8, wallZ - 0.05, m.roof);
    }
    if (has('Parking') && !unfinished) {
      car(index % 2 ? width / 2 - 5.2 : -width / 2 + 0.6, 4.4, pick(CAR));
      if (bedrooms >= 5) car(-2, 4.6, pick(CAR, 2));
    }
    if (has('Borehole water')) waterTank((index % 2 ? 1 : -1) * (width / 2 + 2.6), -4);
    if (has('Staff quarters')) {
      const x = (index % 2 ? -1 : 1) * (width / 2 + 3.5);
      const h = shell(x - 2.4, x + 2.4, -7, -2, 1, m.paint);
      front(x - 2.4, x + 2.4, -2, 1, 2, 0);
      hipRoof(x - 2.4, x + 2.4, -7, -2, h);
    }
    if (unfinished) {
      for (let x = width / 2 - 5; x <= width / 2 + 0.2; x += 1.7) {
        post(x, 1.4, 0, 6.8, 0.05, 0.05, m.trunk, 6);
        post(x, 2.3, 0, 6.8, 0.05, 0.05, m.trunk, 6);
      }
      for (const y of [2.2, 4.3, 6.4]) box(width / 2 - 5.2, y, 1.3, width / 2 + 0.3, y + 0.07, 2.4, m.trunk);
      for (let i = 0; i < 40; i++) {
        const x = -width / 2 + (i % 8) * 0.47, y = Math.floor(i / 8) * 0.23;
        box(x, y, 4.2, x + 0.44, y + 0.2, 4.4, m.block);
      }
    }
    // Planting, kept to the edges so the building reads clearly.
    const side = index % 2 ? 1 : -1;
    palm(side * (width / 2 + 1.8), 2.5, 7 + detail() * 2);
    tree(-side * (width / 2 + 5), -6, 7.5);
    for (let i = 0; i < 5; i++) shrub(-width / 2 + 0.4 + i * 0.55, 0.9, 0.3);
    shrub(width / 2 - 0.4, 1, 0.45);
    leaves(-side * (width / 2 + 0.9), 0.5, 5.8, 0.8, 0.6, 0.8, 500, 0.12, m.leaf);
  }

  // ---- camera ----
  // View 1 is the whole property from across the street; view 2 looks down from the other side,
  // so the compound, parking and water tank can be seen.
  const turn = (index % 2 ? -1 : 1) * (view === 1 ? 1 : -1);
  const fov = 40;
  const span = (kind === 'land' ? 24 : width + (view === 1 ? 8 : 6)) / (2 * Math.tan((fov * Math.PI) / 360));
  // Tall blocks need the second camera further back and aimed higher, or the roof is cut off.
  const tall = view === 2 && kind !== 'land' && top > 9;
  const distance = Math.max(span, view === 1 ? 24 : 27) * (tall ? 1.3 : 1);
  const angle = (view === 1 ? 0.3 : 0.62) * turn;
  const eye = view === 1 ? (kind === 'land' ? 4.2 : 4) : kind === 'land' ? 11 : top + 5;
  const camera = {
    from: [Math.sin(angle) * distance, eye, Math.cos(angle) * distance],
    to: [0, kind === 'land' ? 0.6 : top * (view === 1 ? 0.52 : tall ? 0.42 : 0.28), view === 1 ? 0 : 1],
    fov,
  };

  const light = LIGHT[(index + (view === 2 ? 1 : 0)) % LIGHT.length];
  const length = Math.hypot(...light.sun);
  const env = { ...light, sun: light.sun.map((v) => v / length), cloud: [0.86, 0.87, 0.9], cloudSeed: index * 3.7, exposure: 0.66 };
  return { bvh: buildBvh(tris), camera, env };
}
