// Draws the pictures used by the sample listings (public/images/dev). They are
// original synthetic illustrations, so no real property is shown as for sale.
// Run: node scripts/make-illustrations.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/images/dev/', import.meta.url));
mkdirSync(out, { recursive: true });

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const poly = (points, fill, extra = '') => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">${body}</svg>`;

/** Mixes a hex colour towards black (negative) or white (positive). */
function shade(hex, amount) {
  const to = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + to * t).toString(16).padStart(2, '0')).join('');
}

const SKIES = [
  ['#a9c8e0', '#e9eef0'],
  ['#b9cfd9', '#f1ece2'],
  ['#94bcdd', '#dfeaf0'],
  ['#c3ccd6', '#eef0ee'],
  ['#d8c3b0', '#f3e9dc'],
];

function backdrop(sky, seed) {
  const [top, bottom] = SKIES[sky];
  let trees = '';
  for (let i = 0; i < 26; i++) {
    const x = i * 49 + ((seed * 37 + i * 53) % 30);
    const r = 34 + ((seed * 13 + i * 29) % 30);
    trees += circle(x, 612 - (r % 24), r, i % 3 ? '#8da58c' : '#7f9a82');
  }
  return (
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` +
    rect(0, 0, 1200, 900, 'url(#sky)') +
    trees +
    rect(0, 610, 1200, 290, '#b9a98c')
  );
}

function palm(x, y, h) {
  const top = y - h;
  const fronds = [[-120, 30], [-90, -35], [-30, -70], [40, -65], [100, -25], [118, 38]]
    .map(([dx, dy]) => `<path d="M${x},${top} Q${x + dx * 0.5},${top + dy - 30} ${x + dx},${top + dy + 14} Q${x + dx * 0.45},${top + dy + 4} ${x},${top} Z" fill="#4f6f4a"/>`)
    .join('');
  return `<path d="M${x - 9},${y} Q${x - 2},${y - h / 2} ${x - 5},${top} L${x + 5},${top} Q${x + 9},${y - h / 2} ${x + 11},${y} Z" fill="#7d654a"/>` + fronds;
}
const shrub = (x, y, r) => circle(x, y - r * 0.6, r, '#587a50') + circle(x + r * 0.9, y - r * 0.4, r * 0.7, '#6a8a5c') + circle(x - r * 0.8, y - r * 0.35, r * 0.65, '#4c6c47');

function glazing(x, y, w, h, frame = '#f7f5ef') {
  return (
    rect(x - 7, y - 7, w + 14, h + 14, frame) +
    rect(x, y, w, h, '#3f5566') +
    poly([[x, y], [x + w * 0.55, y], [x + w * 0.2, y + h], [x, y + h]], '#58728a') +
    rect(x + w / 2 - 2, y, 4, h, frame) +
    rect(x - 12, y + h + 7, w + 24, 8, shade(frame, -0.12))
  );
}
const door = (x, y, w, h, colour = '#5b3a29') => rect(x - 7, y - 7, w + 14, h + 7, '#f1eee6') + rect(x, y, w, h, colour) + circle(x + w - 14, y + h / 2, 4, '#d9b65c');

/** A block with a lit front, a shaded side and a hipped or flat roof. */
function block({ x, ground, w, h, depth, wall, roof, flat }) {
  const top = ground - h;
  const rise = depth * 0.32;
  let body = poly([[x + w, top], [x + w + depth, top - rise], [x + w + depth, ground - rise * 0.4], [x + w, ground]], shade(wall, -0.2));
  body += rect(x, top, w, h, wall) + rect(x, ground - 24, w, 24, shade(wall, -0.28));
  if (flat) {
    body += rect(x - 8, top - 26, w + 16, 30, shade(wall, -0.1)) + poly([[x + w + 8, top - 26], [x + w + depth + 6, top - rise - 24], [x + w + depth + 6, top - rise + 2], [x + w + 8, top + 4]], shade(wall, -0.3));
  } else {
    const peak = Math.min(150, w * 0.2);
    body += poly([[x - 30, top + 6], [x + w * 0.2, top - peak], [x + w * 0.8, top - peak], [x + w + 28, top + 6]], roof);
    body += poly([[x + w * 0.8, top - peak], [x + w * 0.8 + depth, top - peak - rise * 0.5], [x + w + depth + 22, top - rise + 4], [x + w + 28, top + 6]], shade(roof, -0.25));
    body += rect(x - 30, top + 2, w + 58, 10, shade(roof, -0.35));
  }
  return body;
}

function wall(colour, gateAt = 700) {
  let body = rect(0, 708, 1200, 52, colour) + rect(0, 702, 1200, 10, shade(colour, 0.35));
  for (let x = 40; x < 1200; x += 150) body += rect(x, 692, 28, 68, shade(colour, -0.08)) + rect(x - 4, 686, 36, 10, shade(colour, 0.3));
  body += rect(gateAt, 696, 210, 64, '#2f3b36');
  for (let x = gateAt + 12; x < gateAt + 200; x += 22) body += rect(x, 701, 6, 54, '#506058');
  return body;
}
const road = (drive) => rect(0, 760, 1200, 140, '#8d8a84') + rect(0, 760, 1200, 12, '#cfc7b4') + (drive ? poly([[drive, 760], [drive + 210, 760], [drive + 300, 900], [drive - 40, 900]], '#c3bba9') : '');

function car(x, y, colour) {
  return (
    `<path d="M${x + 12},${y - 40} L${x + 48},${y - 44} L${x + 78},${y - 76} L${x + 168},${y - 76} L${x + 204},${y - 44} L${x + 246},${y - 36} L${x + 250},${y - 10} L${x},${y - 10} L${x},${y - 32} Z" fill="${colour}"/>` +
    poly([[x + 86, y - 68], [x + 122, y - 68], [x + 122, y - 44], [x + 62, y - 44]], '#bcd0da') +
    poly([[x + 130, y - 68], [x + 164, y - 68], [x + 190, y - 44], [x + 130, y - 44]], '#bcd0da') +
    circle(x + 56, y - 10, 24, '#222') + circle(x + 56, y - 10, 10, '#9a9a9a') + circle(x + 196, y - 10, 24, '#222') + circle(x + 196, y - 10, 10, '#9a9a9a')
  );
}

const G = 700;
const exterior = {
  bungalow: ({ paint, roof }) =>
    block({ x: 250, ground: G, w: 620, h: 220, depth: 130, wall: paint, roof }) +
    glazing(300, 540, 120, 90) + glazing(465, 540, 90, 90) + door(610, 540, 80, 136) + glazing(735, 540, 90, 90),
  detached: ({ paint, roof }) =>
    block({ x: 270, ground: G, w: 580, h: 370, depth: 150, wall: paint, roof }) +
    [320, 465, 700].map((x) => glazing(x, 375, 95, 100)).join('') + glazing(320, 535, 110, 100) + glazing(465, 535, 95, 100) +
    rect(590, 512, 230, 18, shade(roof, -0.1)) + rect(600, 530, 16, 170, '#f4f1ea') + rect(792, 530, 16, 170, '#f4f1ea') + door(662, 545, 84, 131),
  semi: ({ paint, roof }) =>
    block({ x: 220, ground: G, w: 680, h: 350, depth: 140, wall: paint, roof }) + rect(556, 350, 8, 326, shade(paint, -0.18)) +
    [262, 432].flatMap((x) => [x, x + 340]).map((x) => glazing(x, 395, 100, 100)).join('') +
    glazing(262, 552, 110, 90) + glazing(750, 552, 110, 90) + door(445, 545, 76, 131) + door(602, 545, 76, 131),
  terrace: ({ paint, roof }) =>
    [0, 1, 2, 3].map((i) => {
      const x = 130 + i * 220;
      const colour = i % 2 ? shade(paint, -0.07) : paint;
      return block({ x, ground: G, w: 220, h: 340 + (i % 2) * 22, depth: i === 3 ? 110 : 0, wall: colour, roof }) +
        glazing(x + 36, 405, 66, 90) + glazing(x + 128, 405, 60, 90) + glazing(x + 30, 555, 78, 82) + door(x + 134, 550, 58, 126);
    }).join(''),
  flats: ({ paint, roof }) =>
    block({ x: 240, ground: G, w: 640, h: 470, depth: 150, wall: paint, roof }) +
    [275, 415, 555].map((y) => [285, 450, 700].map((x) => glazing(x, y, 90, 82)).join('') + rect(268, y + 96, 290, 8, '#f4f1ea') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => rect(276 + i * 25, y + 66, 5, 30, '#5b6660')).join('') + rect(268, y + 62, 290, 7, '#5b6660')).join('') +
    rect(576, 250, 76, 450, shade(paint, -0.1)) + door(588, 590, 52, 86) + [300, 420, 520].map((y) => rect(594, y, 40, 52, '#3f5566')).join(''),
  commercial: ({ paint, roof }) =>
    block({ x: 180, ground: G, w: 760, h: 320, depth: 140, wall: paint, flat: true }) +
    [230, 380, 530, 680, 820].map((x) => glazing(x, 420, 80, 90)).join('') + rect(200, 528, 720, 40, roof) +
    [220, 400, 580, 760].map((x) => rect(x, 580, 140, 112, '#394d5c') + poly([[x, 580], [x + 80, 580], [x + 30, 692], [x, 692]], '#526b80') + rect(x + 68, 580, 5, 112, '#e8e6df')).join(''),
};

function houseScene(kind, o) {
  const flatsOrShop = kind === 'commercial';
  return svg(
    backdrop(o.sky, o.seed) +
      (o.seed % 2 ? palm(95, 705, 330) : palm(1105, 705, 300)) +
      rect(0, G - 4, 1200, 70, '#c8bda4') +
      exterior[kind](o) +
      shrub(o.seed % 2 ? 1080 : 130, 705, 52) +
      shrub(o.seed % 3 ? 190 : 1010, 708, 34) +
      (flatsOrShop ? road(0) + car(250, 800, o.roof) + car(660, 800, '#d8d8d4') : wall(o.fence, o.gate) + road(o.gate) + (o.seed % 3 ? car(o.gate > 500 ? 210 : 760, 835, ['#e4e2dc', '#35465a', '#8f2f2b'][o.seed % 3]) : '')),
  );
}

function landScene(o) {
  let blocks = '';
  for (let x = 90; x < 1130; x += 90) blocks += rect(x, 556, 84, 56, '#a8a39a') + rect(x, 556, 84, 8, '#c2beb5');
  let grass = '';
  for (let i = 0; i < 150; i++) {
    const x = (i * 211 + o.seed * 17) % 1200;
    const y = 640 + ((i * 97) % 240);
    grass += `<path d="M${x},${y} l6,-22 l4,18 l8,-28 l2,28 l9,-16 l1,20 Z" fill="${i % 3 ? '#7c8f55' : '#99a066'}"/>`;
  }
  const beacons = [[170, 690], [1030, 690], [330, 640], [870, 640]].map(([x, y]) => rect(x, y - 54, 26, 54, '#f3f1ea') + rect(x, y - 54, 26, 16, '#b23a2e')).join('');
  return svg(backdrop(o.sky, o.seed) + blocks + rect(0, 612, 1200, 288, '#b4926a') + grass + `<polygon points="183,688 343,640 883,640 1043,688" fill="none" stroke="#f3f1ea" stroke-width="5" stroke-dasharray="18 14"/>` + beacons + palm(95, 640, 280) + shrub(1090, 650, 48) + road(0));
}

function interior(kind, o) {
  const walls = shade(o.paint, 0.55);
  let body = rect(0, 0, 1200, 900, walls) + rect(0, 0, 1200, 50, '#fbfaf7') + poly([[0, 640], [1200, 640], [1200, 900], [0, 900]], o.floor);
  for (let i = -6; i <= 6; i++) body += `<path d="M${600 + i * 110},640 L${600 + i * 260},900" stroke="${shade(o.floor, -0.12)}" stroke-width="3"/>`;
  body += rect(0, 632, 1200, 14, '#fbfaf7');
  const [top, bottom] = SKIES[o.sky];
  const view = (x, y, w, h) => rect(x - 12, y - 12, w + 24, h + 24, '#fbfaf7') + rect(x, y, w, h * 0.65, top) + rect(x, y + h * 0.65, w, h * 0.35, bottom) + circle(x + w * 0.2, y + h * 0.9, h * 0.18, '#7f9a82') + circle(x + w * 0.5, y + h * 0.95, h * 0.2, '#6a8a5c') + rect(x, y + h * 0.9, w, h * 0.1, '#8da58c') + rect(x + w / 3, y, 8, h, '#fbfaf7') + rect(x + (w * 2) / 3, y, 8, h, '#fbfaf7');

  if (kind === 'commercial') {
    body += view(110, 170, 980, 470);
    body += rect(330, 560, 540, 26, '#6b5440') + rect(350, 586, 18, 190, '#4d3d2f') + rect(832, 586, 18, 190, '#4d3d2f');
    return svg(body + [200, 600, 1000].map((x) => rect(x - 2, 50, 4, 60, '#555') + poly([[x - 50, 150], [x - 20, 108], [x + 20, 108], [x + 50, 150]], o.roof)).join(''));
  }
  const left = o.seed % 2 === 0;
  body += view(left ? 120 : 620, 180, 460, 360);
  const sx = left ? 560 : 130;
  body += rect(sx, 520, 500, 120, o.sofa, 'rx="26"') + rect(sx - 30, 580, 560, 110, shade(o.sofa, -0.08), 'rx="22"') + rect(sx + 20, 540, 220, 90, shade(o.sofa, 0.12), 'rx="18"') + rect(sx + 260, 540, 220, 90, shade(o.sofa, 0.12), 'rx="18"') + rect(sx, 690, 18, 34, '#3a3029') + rect(sx + 482, 690, 18, 34, '#3a3029');
  body += `<ellipse cx="${sx + 260}" cy="790" rx="360" ry="78" fill="${shade(o.sofa, 0.62)}"/>`;
  body += rect(sx + 130, 738, 260, 22, '#7a5a3f', 'rx="6"') + rect(sx + 148, 760, 14, 62, '#5d4430') + rect(sx + 358, 760, 14, 62, '#5d4430');
  const px = left ? 1110 : 1080;
  body += poly([[px - 38, 600], [px + 38, 600], [px + 26, 680], [px - 26, 680]], '#b56a45') + shrub(px - 4, 606, 52);
  body += rect(sx + 170, 250, 160, 190, '#fbfaf7') + rect(sx + 186, 266, 128, 158, shade(o.roof, 0.25)) + circle(sx + 250, 335, 38, '#e8c87a');
  return svg(body);
}

const paints = ['#efe3cc', '#e6e2da', '#d9b99b', '#f0eee8', '#c9d3c4', '#e9d3a8', '#cfd8de'];
const roofs = ['#8b3f2f', '#3d4348', '#2f5d4a', '#6d4a35', '#44576b'];
const floors = ['#c8a57c', '#b9b3a8', '#a87f5c', '#d5ccbd'];
const sofas = ['#3f6b5a', '#8a5a44', '#4a5a76', '#9a8f7c'];
const fences = ['#d8cdb8', '#c9c4ba', '#cdb097'];

const listings = {
  'hm-101': 'flats', 'hm-102': 'terrace', 'hm-103': 'detached', 'hm-104': 'flats', 'hm-105': 'semi', 'hm-106': 'bungalow',
  'hm-107': 'bungalow', 'hm-108': 'detached', 'hm-109': 'flats', 'hm-110': 'bungalow', 'hm-111': 'terrace', 'hm-112': 'semi',
  'hm-113': 'flats', 'hm-114': 'flats', 'hm-115': 'terrace', 'hm-116': 'land', 'hm-117': 'commercial',
};

Object.entries(listings).forEach(([id, kind], i) => {
  const o = {
    seed: i + 1,
    sky: i % SKIES.length,
    paint: paints[(i * 3) % paints.length],
    roof: roofs[(i * 2) % roofs.length],
    floor: floors[i % floors.length],
    sofa: sofas[(i * 3) % sofas.length],
    fence: fences[i % fences.length],
    gate: i % 2 ? 220 : 790,
  };
  writeFileSync(`${out}${id}-1.svg`, kind === 'land' ? landScene(o) : houseScene(kind, o));
  if (kind !== 'land') writeFileSync(`${out}${id}-2.svg`, interior(kind, o));
});
console.log('Illustrations written to public/images/dev');
