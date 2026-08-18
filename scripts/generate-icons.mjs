// يولّد أيقونات التطبيق بدون أي مكتبات خارجية.
//   node scripts/generate-icons.mjs
//   HASAD_SYMBOL=sunrise node scripts/generate-icons.mjs
// الرموز المتاحة: rings (الافتراضي) | sunrise | pillars | sprout
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

const rad = (d) => (d * Math.PI) / 180;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// لوحة الأيقونة
const C = {
  habits: '#93E24B',   // العادات
  fitness: '#FF7A59',  // اللياقة
  water: '#4CC9F0',    // الماء
  xp: '#FFD24B',       // نقاط الخبرة
  light: '#F4FBEF',    // البرعم والشمس
  field: '#2F7D57',
  fieldDeep: '#1F5C3E',
};

// ---- أشكال أوّلية داخل مربع الوحدة؛ كل شكل يعرّف حدوده ودالة انتماء ولونه ----

function circle(cx, cy, r, color) {
  return { color, x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r,
    test: (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r };
}

// قوس بأطراف مدوّرة. الزاوية ٠ عند الأعلى وتزيد مع عقارب الساعة
function arc(cx, cy, r, w, a0, a1, color) {
  const hw = w / 2;
  const at = (a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
  const [sx, sy] = at(a0), [ex, ey] = at(a1);
  const span = a1 - a0;
  return { color, x0: cx - r - hw, y0: cy - r - hw, x1: cx + r + hw, y1: cy + r + hw,
    test: (x, y) => {
      if ((x - sx) ** 2 + (y - sy) ** 2 <= hw * hw) return true;
      if ((x - ex) ** 2 + (y - ey) ** 2 <= hw * hw) return true;
      const d = Math.hypot(x - cx, y - cy);
      if (d < r - hw || d > r + hw) return false;
      let rel = ((Math.atan2(x - cx, cy - y) * 180) / Math.PI - a0) % 360;
      if (rel < 0) rel += 360;
      return rel <= span;
    } };
}

function roundRect(x, y, w, h, r, color) {
  const xr = x + w, yb = y + h;
  return { color, x0: x, y0: y, x1: xr, y1: yb,
    test: (px, py) => {
      if (px < x || px > xr || py < y || py > yb) return false;
      const cx = Math.min(Math.max(px, x + r), xr - r);
      const cy = Math.min(Math.max(py, y + r), yb - r);
      return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
    } };
}

function flattenCubic(p0, c1, c2, p1, steps) {
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    out.push([
      u ** 3 * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * p1[0],
      u ** 3 * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * p1[1],
    ]);
  }
  return out;
}

function polygon(poly, color) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  return { color, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys),
    test: (x, y) => {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    } };
}

// خط بسماكة ثابتة وأطراف مدوّرة؛ pts إمّا نقطتان (مستقيم) أو أربع (منحنى بيزيه)
function stroke(pts, width, color) {
  const hw = width / 2;
  const line = pts.length === 2 ? [pts[0], pts[1]] : flattenCubic(pts[0], pts[1], pts[2], pts[3], 48);
  const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]);
  return { color, x0: Math.min(...xs) - hw, y0: Math.min(...ys) - hw,
    x1: Math.max(...xs) + hw, y1: Math.max(...ys) + hw,
    test: (x, y) => {
      for (let i = 0; i < line.length - 1; i++) {
        const [ax, ay] = line[i], [bx, by] = line[i + 1];
        const dx = bx - ax, dy = by - ay;
        const len2 = dx * dx + dy * dy;
        let t = len2 ? ((x - ax) * dx + (y - ay) * dy) / len2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - (ax + t * dx), ey = y - (ay + t * dy);
        if (ex * ex + ey * ey <= hw * hw) return true;
      }
      return false;
    } };
}

// ورقة: قاعدتها عند (cx,cy)، بطول L وعرض W، مائلة بزاوية (موجب = نحو اليمين)
function leaf(cx, cy, L, W, angleDeg, color) {
  const a = rad(angleDeg), ca = Math.cos(a), sa = Math.sin(a);
  const place = ([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
  const base = [0, 0], tip = [0, -L];
  return polygon(
    flattenCubic(base, [W, -0.28 * L], [W * 0.72, -0.8 * L], tip, 24)
      .concat(flattenCubic(tip, [-W * 0.72, -0.8 * L], [-W, -0.28 * L], base, 24))
      .map(place),
    color
  );
}

// قطرة ماء: رأس مدبّب وقاعدة دائرية
function drop(cx, cy, r, color) {
  const top = [cx, cy - 2.05 * r];
  return polygon(
    flattenCubic(top, [cx + 0.95 * r, cy - 1.15 * r], [cx + r, cy - 0.35 * r], [cx + r, cy], 20)
      .concat(flattenCubic([cx + r, cy], [cx + r, cy + 1.3 * r], [cx - r, cy + 1.3 * r], [cx - r, cy], 20))
      .concat(flattenCubic([cx - r, cy], [cx - r, cy - 0.35 * r], [cx - 0.95 * r, cy - 1.15 * r], top, 20)),
    color
  );
}

// ومضة رباعية الأطراف — نقاط الخبرة
function spark(cx, cy, r, color) {
  const k = 0.3 * r;
  return polygon([
    [cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k],
    [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k],
  ], color);
}

// برعم صغير: ساق وورقتان، بمقياس s حول (cx,cy)
function sprout(cx, cy, s, color) {
  return [
    stroke([[cx, cy + 0.24 * s], [cx, cy + 0.18 * s], [cx, cy + 0.12 * s], [cx, cy + 0.055 * s]], 0.055 * s, color),
    leaf(cx, cy + 0.115 * s, 0.215 * s, 0.082 * s, -58, color),
    leaf(cx, cy + 0.055 * s, 0.245 * s, 0.093 * s, 58, color),
  ];
}

// ---- الرموز ----
// الترتيب مهم: الشكل اللاحق يعلو ما قبله
export const SYMBOLS = {
  // حلقات التقدّم حول برعم: العادات واللياقة والماء، والنمو في القلب
  rings: {
    bg: ['#135240', '#08281B'],
    scale: { icon: 0.80, maskable: 0.62, apple: 0.76, favicon: 0.86 },
    shapes: () => [
      arc(0.5, 0.5, 0.40, 0.092, 6, 112, C.habits),
      arc(0.5, 0.5, 0.40, 0.092, 126, 232, C.fitness),
      arc(0.5, 0.5, 0.40, 0.092, 246, 352, C.water),
      ...sprout(0.5, 0.5, 1, C.light),
    ],
  },

  // شروق فوق حقل — الصورة الحرفية لكلمة حصاد
  sunrise: {
    bg: ['#FFC46B', '#F2683F'],
    scale: { icon: 0.82, maskable: 0.62, apple: 0.78, favicon: 0.88 },
    shapes: () => [
      circle(0.50, 0.335, 0.205, C.light),
      stroke([[0.06, 0.735], [0.32, 0.625], [0.68, 0.625], [0.94, 0.735]], 0.095, C.field),
      stroke([[0.17, 0.915], [0.38, 0.815], [0.62, 0.815], [0.83, 0.915]], 0.095, C.fieldDeep),
    ],
  },

  // أركان التطبيق: العادات والماء واللياقة حول ومضة الخبرة
  pillars: {
    bg: ['#14495A', '#08222C'],
    scale: { icon: 0.86, maskable: 0.66, apple: 0.82, favicon: 0.90 },
    shapes: () => [
      leaf(0.50, 0.380, 0.30, 0.115, 0, C.habits),
      drop(0.249, 0.704, 0.105, C.water),
      roundRect(0.5635, 0.6050, 0.0688, 0.120, 0.028, C.fitness),
      roundRect(0.8700, 0.6050, 0.0688, 0.120, 0.028, C.fitness),
      roundRect(0.6423, 0.5713, 0.0688, 0.188, 0.028, C.fitness),
      roundRect(0.7910, 0.5713, 0.0688, 0.188, 0.028, C.fitness),
      roundRect(0.7073, 0.6363, 0.0888, 0.058, 0, C.fitness),
      spark(0.50, 0.545, 0.080, C.xp),
    ],
  },

  // برعم وحده على الذهبي القديم
  sprout: {
    bg: ['#DCAA45', '#B47C1A'],
    scale: { icon: 0.60, maskable: 0.46, apple: 0.58, favicon: 0.64 },
    shapes: () => sprout(0.5, 0.5, 1.9, C.light),
  },
};

// ---- التصيير ----

function inRoundedRect(x, y, r) {
  if (r <= 0) return true;
  const cx = Math.min(Math.max(x, r), 1 - r);
  const cy = Math.min(Math.max(y, r), 1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

export function render(size, { scale, radius, shapes, bg }) {
  const SS = 4; // تكبير ثم تصغير لتنعيم الحواف
  const big = size * SS;
  const list = shapes();

  const palette = [];
  const idx = new Map();
  for (const s of list) {
    if (!idx.has(s.color)) { idx.set(s.color, palette.length + 1); palette.push(hex(s.color)); }
  }

  const [bx0, by0, bx1, by1] = list.reduce(
    (b, s) => [Math.min(b[0], s.x0), Math.min(b[1], s.y0), Math.max(b[2], s.x1), Math.max(b[3], s.y1)],
    [Infinity, Infinity, -Infinity, -Infinity]
  );
  const f = scale / Math.max(bx1 - bx0, by1 - by0);
  const ox = 0.5 - ((bx0 + bx1) / 2) * f;
  const oy = 0.5 - ((by0 + by1) / 2) * f;

  // قناع الألوان — الشكل اللاحق يكتب فوق ما قبله، فلا يوجد إلغاء عند التداخل
  const mask = new Uint8Array(big * big);
  for (const s of list) {
    const c = idx.get(s.color);
    const px0 = Math.max(0, Math.floor((s.x0 * f + ox) * big));
    const px1 = Math.min(big - 1, Math.ceil((s.x1 * f + ox) * big));
    const py0 = Math.max(0, Math.floor((s.y0 * f + oy) * big));
    const py1 = Math.min(big - 1, Math.ceil((s.y1 * f + oy) * big));
    for (let py = py0; py <= py1; py++) {
      const sy = ((py + 0.5) / big - oy) / f;
      const row = py * big;
      for (let px = px0; px <= px1; px++) {
        if (s.test(((px + 0.5) / big - ox) / f, sy)) mask[row + px] = c;
      }
    }
  }

  const [bgA, bgB] = bg.map(hex);
  const acc = new Float64Array(size * size * 4);
  for (let by = 0; by < big; by++) {
    const y = (by + 0.5) / big;
    const row = by * big;
    const dst = ((by / SS) | 0) * size * 4;
    for (let bx = 0; bx < big; bx++) {
      const x = (bx + 0.5) / big;
      if (!inRoundedRect(x, y, radius)) continue;

      let r, g, b;
      const m = mask[row + bx];
      if (m) {
        [r, g, b] = palette[m - 1];
      } else {
        const t = (x + y) / 2;
        r = bgA[0] + (bgB[0] - bgA[0]) * t;
        g = bgA[1] + (bgB[1] - bgA[1]) * t;
        b = bgA[2] + (bgB[2] - bgA[2]) * t;
      }
      const i = dst + ((bx / SS) | 0) * 4;
      acc[i] += r; acc[i + 1] += g; acc[i + 2] += b; acc[i + 3] += 255;
    }
  }

  const n = SS * SS;
  const px = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const cover = acc[i * 4 + 3] / 255;
    px[i * 4] = cover ? Math.round(acc[i * 4] / cover) : 0;
    px[i * 4 + 1] = cover ? Math.round(acc[i * 4 + 1] / cover) : 0;
    px[i * 4 + 2] = cover ? Math.round(acc[i * 4 + 2] / cover) : 0;
    px[i * 4 + 3] = Math.round(acc[i * 4 + 3] / n);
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

export function encodePng(px, size) {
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

if (process.env.HASAD_PREVIEW !== '1') {
  const name = process.env.HASAD_SYMBOL || 'rings';
  const sym = SYMBOLS[name];
  if (!sym) throw new Error('رمز غير معروف: ' + name + '. المتاح: ' + Object.keys(SYMBOLS).join(', '));

  const OUT = new URL('../public/icons/', import.meta.url);
  mkdirSync(OUT, { recursive: true });

  // maskable بلا حواف مدوّرة ومقياس أصغر، لأن أندرويد يقصّها داخل دائرة
  const files = [
    ['icon-192.png', 192, sym.scale.icon, 0.2],
    ['icon-512.png', 512, sym.scale.icon, 0.2],
    ['icon-maskable-192.png', 192, sym.scale.maskable, 0],
    ['icon-maskable-512.png', 512, sym.scale.maskable, 0],
    ['apple-touch-icon.png', 180, sym.scale.apple, 0],
    ['favicon-64.png', 64, sym.scale.favicon, 0.2],
  ];

  for (const [file, size, scale, radius] of files) {
    const px = render(size, { scale, radius, shapes: sym.shapes, bg: sym.bg });
    writeFileSync(new URL(file, OUT), encodePng(px, size));
    console.log('✓', file, size + 'x' + size);
  }
  console.log('الرمز: ' + name);
}
