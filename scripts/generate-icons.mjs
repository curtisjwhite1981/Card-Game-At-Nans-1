import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function segDist(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const denom = bax * bax + bay * bay || 1;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / denom));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

// Smooth vector stroke glyphs defined on normalized [0..1, 0..1] box
const STROKE_GLYPHS = {
  '5': [
    [0.86, 0.1, 0.18, 0.1],
    [0.18, 0.1, 0.16, 0.48],
    [0.16, 0.48, 0.45, 0.43],
    [0.45, 0.43, 0.72, 0.48],
    [0.72, 0.48, 0.85, 0.62],
    [0.85, 0.62, 0.82, 0.8],
    [0.82, 0.8, 0.62, 0.91],
    [0.62, 0.91, 0.34, 0.91],
    [0.34, 0.91, 0.14, 0.8],
  ],
  'J': [
    [0.34, 0.1, 0.86, 0.1],
    [0.64, 0.1, 0.64, 0.72],
    [0.64, 0.72, 0.56, 0.86],
    [0.56, 0.86, 0.38, 0.91],
    [0.38, 0.91, 0.2, 0.86],
    [0.2, 0.86, 0.14, 0.72],
  ],
  'A': [
    [0.12, 0.9, 0.5, 0.1],
    [0.5, 0.1, 0.88, 0.9],
    [0.26, 0.62, 0.74, 0.62],
  ],
  'K': [
    [0.18, 0.1, 0.18, 0.9],
    [0.84, 0.1, 0.22, 0.52],
    [0.36, 0.43, 0.86, 0.9],
  ],
  'N': [
    [0.16, 0.9, 0.16, 0.1],
    [0.16, 0.1, 0.84, 0.9],
    [0.84, 0.9, 0.84, 0.1],
  ],
  'S': [
    [0.82, 0.22, 0.64, 0.1],
    [0.64, 0.1, 0.36, 0.1],
    [0.36, 0.1, 0.18, 0.22],
    [0.18, 0.22, 0.22, 0.4],
    [0.22, 0.4, 0.76, 0.56],
    [0.76, 0.56, 0.84, 0.74],
    [0.84, 0.74, 0.68, 0.9],
    [0.68, 0.9, 0.34, 0.9],
    [0.34, 0.9, 0.16, 0.78],
  ],
};

function glyphSDF(ch, nx, ny, thickness) {
  const segs = STROKE_GLYPHS[ch];
  if (!segs) return 99;
  let d = 99;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const sd = segDist(nx, ny, s[0], s[1], s[2], s[3]);
    if (sd < d) d = sd;
  }
  return d - thickness;
}

function insideSpade(x, y) {
  if (y >= 0.42 && y <= 0.92) {
    const stemW = 0.08 + (y - 0.42) * 0.48;
    if (Math.abs(x) <= stemW) return true;
  }
  if (y >= -0.95 && y <= 0.56) {
    const ny = -y + 0.1;
    if (Math.hypot((x + 0.36) / 0.42, (ny + 0.12) / 0.42) <= 1) return true;
    if (Math.hypot((x - 0.36) / 0.42, (ny + 0.12) / 0.42) <= 1) return true;
    if (ny >= -0.1 && ny <= 1.05 && Math.abs(x) <= (1.05 - ny) * 0.68) return true;
  }
  return false;
}

function insideHeart(x, y) {
  if (Math.hypot((x + 0.35) / 0.42, (y + 0.25) / 0.4) <= 1) return true;
  if (Math.hypot((x - 0.35) / 0.42, (y + 0.25) / 0.4) <= 1) return true;
  if (y >= -0.22 && y <= 0.92) {
    const t = (y + 0.22) / 1.14;
    if (Math.abs(x) <= (1 - t) * 0.76 * (1 - 0.15 * t)) return true;
  }
  return false;
}

function roundedRectSDF(x, y, hw, hh, r) {
  const qx = Math.abs(x) - hw + r;
  const qy = Math.abs(y) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function blend(buf, idx, r, g, b, a) {
  const sa = Math.max(0, Math.min(1, a / 255));
  if (sa <= 0) return;
  const da = buf[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  buf[idx] = Math.round((r * sa + buf[idx] * da * (1 - sa)) / outA);
  buf[idx + 1] = Math.round((g * sa + buf[idx + 1] * da * (1 - sa)) / outA);
  buf[idx + 2] = Math.round((b * sa + buf[idx + 2] * da * (1 - sa)) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function renderIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.74 : 1.0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x / size;
      const ny = y / size;
      const t = nx * 0.4 + ny * 0.6;
      const glow = Math.max(0, 1 - Math.hypot(nx - 0.5, ny - 0.45) / 0.48) * 0.16;
      let r = 30 * (1 - t) + 17 * t + glow * 232;
      let g = 70 * (1 - t) + 41 * t + glow * 184;
      let b = 50 * (1 - t) + 30 * t + glow * 109;

      if (!maskable) {
        const cx = x + 0.5 - size / 2;
        const cy = y + 0.5 - size / 2;
        const sdf = roundedRectSDF(cx, cy, size / 2, size / 2, size * 0.1875);
        if (sdf > 0.7) {
          buf[idx + 3] = 0;
          continue;
        }
        const aa = Math.max(0, Math.min(1, 0.7 - sdf));
        const borderSdf = Math.abs(roundedRectSDF(cx, cy, size * 0.456, size * 0.456, size * 0.148));
        if (borderSdf < size * 0.0055) {
          const ba = (1 - borderSdf / (size * 0.0055)) * 0.42;
          r = r * (1 - ba) + 216 * ba;
          g = g * (1 - ba) + 182 * ba;
          b = b * (1 - ba) + 122 * ba;
        }
        buf[idx] = Math.min(255, Math.round(r));
        buf[idx + 1] = Math.min(255, Math.round(g));
        buf[idx + 2] = Math.min(255, Math.round(b));
        buf[idx + 3] = Math.round(aa * 255);
      } else {
        buf[idx] = Math.min(255, Math.round(r));
        buf[idx + 1] = Math.min(255, Math.round(g));
        buf[idx + 2] = Math.min(255, Math.round(b));
        buf[idx + 3] = 255;
      }
    }
  }

  // Exact 5 highest cards when Spades are trump: 5S, JS, AH, AS, KS
  const cards = [
    { rank: '5', suit: 'S', angle: -26, lift: 266 },
    { rank: 'J', suit: 'S', angle: -13, lift: 274 },
    { rank: 'A', suit: 'H', angle: 0, lift: 282 },
    { rank: 'A', suit: 'S', angle: 13, lift: 274 },
    { rank: 'K', suit: 'S', angle: 26, lift: 266 },
  ];

  const pivotX = 256;
  const pivotY = 392;
  const cardW = 132;
  const cardH = 196;
  const hw = cardW / 2;
  const hh = cardH / 2;
  const cr = 14;

  const toVirtual = (px, py) => [
    (px - size / 2) / (size / 512) / scale + 256,
    (py - size / 2) / (size / 512) / scale + 256,
  ];

  for (const card of cards) {
    const rad = (-card.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const isRed = card.suit === 'H';
    const fg = isRed ? [169, 43, 36] : [24, 22, 21];
    const borderCol = isRed ? [178, 52, 44] : [196, 179, 148];
    const fillCol = isRed ? [255, 253, 248] : [252, 248, 238];

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [vx, vy] = toVirtual(x + 0.5, y + 0.5);
        const dx = vx - pivotX;
        const dy = vy - pivotY;
        const rx = dx * cos - dy * sin;
        const ry = dx * sin + dy * cos + card.lift - hh;

        const sSdf = roundedRectSDF(rx, ry - 7, hw, hh, cr);
        if (sSdf < 11 && sSdf > -2) {
          const sa = Math.max(0, 1 - Math.max(0, sSdf) / 11) * 72;
          blend(buf, (y * size + x) * 4, 8, 19, 13, sa);
        }

        const sdf = roundedRectSDF(rx, ry, hw, hh, cr);
        if (sdf > 1.0) continue;

        const cov = Math.max(0, Math.min(1, 0.8 - sdf));
        const idx = (y * size + x) * 4;
        let r = fillCol[0];
        let g = fillCol[1];
        let b = fillCol[2];
        const bw = isRed ? 3.4 : 2.6;
        if (sdf > -bw) {
          r = borderCol[0];
          g = borderCol[1];
          b = borderCol[2];
        }

        const lx = rx + hw;
        const ly = ry + hh;

        // Smooth vector corner rank
        const gx = (lx - 11) / 31;
        const gy = (ly - 13) / 38;
        if (gx >= -0.2 && gx <= 1.2 && gy >= -0.2 && gy <= 1.2) {
          const gd = glyphSDF(card.rank, gx, gy, 0.095);
          if (gd < 0.05) {
            const ga = Math.max(0, Math.min(1, (0.05 - gd) / 0.08));
            r = Math.round(r * (1 - ga) + fg[0] * ga);
            g = Math.round(g * (1 - ga) + fg[1] * ga);
            b = Math.round(b * (1 - ga) + fg[2] * ga);
          }
        }

        // Small corner suit pip
        const csx = (lx - 26.5) / 13;
        const csy = (ly - 69) / 13;
        if (card.suit === 'H' ? insideHeart(csx, csy) : insideSpade(csx, csy)) {
          r = fg[0];
          g = fg[1];
          b = fg[2];
        }

        // Large center suit pip
        const msx = (lx - 66) / 31;
        const msy = (ly - 118) / 31;
        if (card.suit === 'H' ? insideHeart(msx, msy) : insideSpade(msx, msy)) {
          r = fg[0];
          g = fg[1];
          b = fg[2];
        }

        blend(buf, idx, r, g, b, cov * 255);
      }
    }
  }

  // Smooth vector caption: "NANS" (exact identity, no apostrophe)
  const word = 'NANS';
  const charW = 28;
  const charH = 34;
  const gap = 16;
  const totalW = word.length * charW + (word.length - 1) * gap;
  const startX = 256 - totalW / 2;
  const startY = 414;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [vx, vy] = toVirtual(x + 0.5, y + 0.5);
      const gy = (vy - startY) / charH;
      if (gy < -0.25 || gy > 1.25) continue;
      for (let i = 0; i < word.length; i++) {
        const gx = (vx - (startX + i * (charW + gap))) / charW;
        if (gx >= -0.25 && gx <= 1.25) {
          const gd = glyphSDF(word[i], gx, gy, 0.1);
          if (gd < 0.05) {
            const ga = Math.max(0, Math.min(1, (0.05 - gd) / 0.08));
            blend(buf, (y * size + x) * 4, 246, 239, 226, ga * 245);
            break;
          }
        }
      }
    }
  }

  return encodePNG(size, size, buf);
}

const outDir = path.resolve('public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pwa-192x192.png'), renderIcon(192, false));
fs.writeFileSync(path.join(outDir, 'pwa-512x512.png'), renderIcon(512, false));
fs.writeFileSync(path.join(outDir, 'pwa-maskable-512x512.png'), renderIcon(512, true));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), renderIcon(180, true));
console.log('Generated smooth vector PWA PNG icons in public/');
