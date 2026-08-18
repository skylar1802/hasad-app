// يولّد أيقونات التطبيق (حرف «ح») بدون أي مكتبات خارجية.
// التشغيل: node scripts/generate-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

const GOLD_TOP = [0xdc, 0xaa, 0x45];
const GOLD_BOT = [0xb4, 0x7c, 0x1a];
const CREAM = [0xf7, 0xf2, 0xe7];

// مسار حرف «ح»: منحنيات بيزيه مع سماكة متغيّرة (شعور الخط العربي).
// كل عنصر: [نقطة البداية, ضابط ١, ضابط ٢, النهاية, سماكة البداية, سماكة النهاية]
const HAA = [
  // الذراع العلوية: طرف مدبّب يميل لأعلى ثم خط شبه مستقيم نحو اليسار
  [[0.90, 0.275], [0.72, 0.315], [0.53, 0.325], [0.375, 0.355], 0.013, 0.050],
  // الرُّكبة والانعطاف نزولًا على اليسار
  [[0.375, 0.355], [0.235, 0.390], [0.145, 0.515], [0.170, 0.645], 0.050, 0.072],
  // قاع الكأس عميق ومسحوب نحو اليمين
  [[0.170, 0.645], [0.195, 0.790], [0.415, 0.860], [0.635, 0.790], 0.072, 0.040],
  // ذيل قصير صاعد ومدبّب
  [[0.635, 0.790], [0.715, 0.760], [0.760, 0.730], [0.780, 0.685], 0.040, 0.014],
];

function cubic(p0, c1, c2, p1, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0],
    a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1],
  ];
}

// يبني قناع الحرف بدقّة عالية عبر رصف أقراص على طول المسار
function buildGlyphMask(big, scale) {
  const mask = new Uint8Array(big * big);
  const STEPS = 1400;

  for (const [p0, c1, c2, p1, r0, r1] of HAA) {
    for (let s = 0; s <= STEPS; s++) {
      const t = s / STEPS;
      const [ux, uy] = cubic(p0, c1, c2, p1, t);
      const ur = r0 + (r1 - r0) * t;

      // من فضاء الحرف إلى فضاء الأيقونة
      const cx = (0.5 + (ux - 0.5) * scale) * big;
      const cy = (0.5 + (uy - 0.5) * scale) * big;
      const rad = ur * scale * big;
      const r2 = rad * rad;

      const x0 = Math.max(0, Math.floor(cx - rad));
      const x1 = Math.min(big - 1, Math.ceil(cx + rad));
      const y0 = Math.max(0, Math.floor(cy - rad));
      const y1 = Math.min(big - 1, Math.ceil(cy + rad));

      for (let y = y0; y <= y1; y++) {
        const dy = y + 0.5 - cy;
        const span = r2 - dy * dy;
        if (span <= 0) continue;
        const half = Math.sqrt(span);
        const from = Math.max(x0, Math.ceil(cx - half - 0.5));
        const to = Math.min(x1, Math.floor(cx + half - 0.5));
        mask.fill(1, y * big + from, y * big + to + 1);
      }
    }
  }
  return mask;
}

// مربع بحواف دائرية
function inRoundedRect(x, y, r) {
  if (r <= 0) return true;
  if (x < r && y < r) return (x - r) ** 2 + (y - r) ** 2 <= r * r;
  if (x > 1 - r && y < r) return (x - (1 - r)) ** 2 + (y - r) ** 2 <= r * r;
  if (x < r && y > 1 - r) return (x - r) ** 2 + (y - (1 - r)) ** 2 <= r * r;
  if (x > 1 - r && y > 1 - r) return (x - (1 - r)) ** 2 + (y - (1 - r)) ** 2 <= r * r;
  return true;
}

// scale = حجم الحرف نسبةً للأيقونة، radius = استدارة الحواف
function render(size, { scale, radius }) {
  const SS = 4; // تكبير ثم تصغير لتنعيم الحواف
  const big = size * SS;
  const mask = buildGlyphMask(big, scale);
  const acc = new Float64Array(size * size * 4);

  for (let by = 0; by < big; by++) {
    const y = (by + 0.5) / big;
    const row = by * big;
    const dst = ((by / SS) | 0) * size * 4;
    for (let bx = 0; bx < big; bx++) {
      const x = (bx + 0.5) / big;
      if (!inRoundedRect(x, y, radius)) continue;

      let r, g, b;
      if (mask[row + bx]) {
        [r, g, b] = CREAM;
      } else {
        const t = (x + y) / 2;
        r = GOLD_TOP[0] + (GOLD_BOT[0] - GOLD_TOP[0]) * t;
        g = GOLD_TOP[1] + (GOLD_BOT[1] - GOLD_TOP[1]) * t;
        b = GOLD_TOP[2] + (GOLD_BOT[2] - GOLD_TOP[2]) * t;
      }

      const i = dst + ((bx / SS) | 0) * 4;
      acc[i] += r;
      acc[i + 1] += g;
      acc[i + 2] += b;
      acc[i + 3] += 255;
    }
  }

  const n = SS * SS;
  const px = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const a = acc[i * 4 + 3] / n;
    const cover = a > 0 ? acc[i * 4 + 3] / 255 : 0; // عدد العيّنات المعبّأة
    px[i * 4] = cover ? Math.round(acc[i * 4] / cover) : 0;
    px[i * 4 + 1] = cover ? Math.round(acc[i * 4 + 1] / cover) : 0;
    px[i * 4 + 2] = cover ? Math.round(acc[i * 4 + 2] / cover) : 0;
    px[i * 4 + 3] = Math.round(a);
  }
  return px;
}

// ---- ترميز PNG ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(px, size) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(size * stride);
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0; // filter: none
    px.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const OUT = new URL('../public/icons/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const files = [
  ['icon-192.png', 192, { scale: 0.78, radius: 0.2 }],
  ['icon-512.png', 512, { scale: 0.78, radius: 0.2 }],
  ['icon-maskable-192.png', 192, { scale: 0.60, radius: 0 }],
  ['icon-maskable-512.png', 512, { scale: 0.60, radius: 0 }],
  ['apple-touch-icon.png', 180, { scale: 0.74, radius: 0 }],
  ['favicon-64.png', 64, { scale: 0.82, radius: 0.2 }],
];

for (const [name, size, opts] of files) {
  writeFileSync(new URL(name, OUT), encodePng(render(size, opts), size));
  console.log('✓', name, `${size}x${size}`);
}
