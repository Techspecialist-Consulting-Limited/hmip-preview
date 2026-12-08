// Minimal baseline JPEG encoder, so rendering needs no packages.
const ZIGZAG = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
const LUMA = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const CHROMA = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99];

// Standard Huffman tables (ITU T.81, annex K).
const DC_L = [[0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
const DC_C = [[0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
const hexBytes = (s) => s.match(/../g).map((h) => parseInt(h, 16));
const AC_L = [[0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125], hexBytes('01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9fa')];
const AC_C = [[0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 119], hexBytes('000102031104052131061241510761711322328108144291a1b1c109233352f0156272d10a162434e125f11718191a262728292a35363738393a434445464748494a535455565758595a636465666768696a737475767778797a82838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae2e3e4e5e6e7e8e9eaf2f3f4f5f6f7f8f9fa')];

function codes([counts, symbols]) {
  const table = [];
  let code = 0;
  let k = 0;
  counts.forEach((n, i) => {
    for (let j = 0; j < n; j++) table[symbols[k++]] = [code++, i + 1];
    code <<= 1;
  });
  return table;
}

const COS = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => (u ? 0.5 : Math.SQRT1_2 / 2) * Math.cos(((2 * x + 1) * u * Math.PI) / 16)));

export function encodeJpeg(rgb, width, height, quality = 86) {
  const scale = quality < 50 ? 5000 / quality : 200 - quality * 2;
  const tables = [LUMA, CHROMA].map((t) => t.map((v) => Math.max(1, Math.min(255, Math.floor((v * scale + 50) / 100)))));
  const out = [];
  const word = (v) => out.push(v >> 8, v & 255);
  const segment = (marker, body) => {
    out.push(0xff, marker);
    word(body.length + 2);
    out.push(...body);
  };
  out.push(0xff, 0xd8);
  segment(0xe0, [74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  tables.forEach((t, i) => segment(0xdb, [i, ...ZIGZAG.map((z) => t[z])]));
  segment(0xc0, [8, height >> 8, height & 255, width >> 8, width & 255, 3, 1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1]);
  [[0x00, DC_L], [0x10, AC_L], [0x01, DC_C], [0x11, AC_C]].forEach(([id, t]) => segment(0xc4, [id, ...t[0], ...t[1]]));
  segment(0xda, [3, 1, 0x00, 2, 0x11, 3, 0x11, 0, 63, 0]);

  const huff = [[codes(DC_L), codes(AC_L)], [codes(DC_C), codes(AC_C)]];
  let buffer = 0;
  let filled = 0;
  const bits = (value, length) => {
    for (let i = length - 1; i >= 0; i--) {
      buffer = (buffer << 1) | ((value >> i) & 1);
      if (++filled === 8) {
        out.push(buffer);
        if (buffer === 0xff) out.push(0);
        buffer = filled = 0;
      }
    }
  };
  const magnitude = (v) => (v === 0 ? 0 : 32 - Math.clz32(Math.abs(v)));

  const block = new Float64Array(64);
  const temp = new Float64Array(64);
  const zz = new Int32Array(64);
  const previous = [0, 0, 0];
  for (let by = 0; by < height; by += 8) {
    for (let bx = 0; bx < width; bx += 8) {
      for (let c = 0; c < 3; c++) {
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            const i = (Math.min(by + y, height - 1) * width + Math.min(bx + x, width - 1)) * 3;
            const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
            block[y * 8 + x] = c === 0 ? 0.299 * r + 0.587 * g + 0.114 * b - 128 : c === 1 ? -0.168736 * r - 0.331264 * g + 0.5 * b : 0.5 * r - 0.418688 * g - 0.081312 * b;
          }
        }
        for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) {
          let s = 0;
          for (let x = 0; x < 8; x++) s += block[y * 8 + x] * COS[u][x];
          temp[y * 8 + u] = s;
        }
        const table = tables[c ? 1 : 0];
        for (let k = 0; k < 64; k++) {
          const at = ZIGZAG[k], u = at % 8, v = at >> 3;
          let s = 0;
          for (let y = 0; y < 8; y++) s += temp[y * 8 + u] * COS[v][y];
          zz[k] = Math.round(s / table[at]);
        }
        const [dc, ac] = huff[c ? 1 : 0];
        const diff = zz[0] - previous[c];
        previous[c] = zz[0];
        let size = magnitude(diff);
        bits(...dc[size]);
        if (size) bits(diff < 0 ? diff + (1 << size) - 1 : diff, size);
        let run = 0;
        for (let k = 1; k < 64; k++) {
          if (!zz[k]) {
            run++;
            continue;
          }
          while (run > 15) {
            bits(...ac[0xf0]);
            run -= 16;
          }
          size = magnitude(zz[k]);
          bits(...ac[(run << 4) | size]);
          bits(zz[k] < 0 ? zz[k] + (1 << size) - 1 : zz[k], size);
          run = 0;
        }
        if (run) bits(...ac[0]);
      }
    }
  }
  if (filled) bits((1 << (8 - filled)) - 1, 8 - filled);
  out.push(0xff, 0xd9);
  return Uint8Array.from(out);
}
