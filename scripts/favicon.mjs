// Render a still of the {6,4} Poincaré-disk tiling to PNG (same fold as HyperbolicDisk.astro).
// Writes fav<tag>-{32,64,180,256}.png into <outDir>. The site icon was made with:
//   WEDGE=0.04 node scripts/favicon.mjs <outDir> 0.4483 0.2588 -0.2618
// (centred on a corner where four tiles meet), then copied to public/ as
// favicon-32.png, favicon-64.png and apple-touch-icon.png (the 180px one).
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const [, , outDir, wx = "0", wy = "0", rot = "0", tag = ""] = process.argv;
const W = [Number(wx), Number(wy)], ROT = Number(rot);

const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i + 1, i + 3), 16) / 255);
const INK = hex("#1b1a17"), PAPER = hex("#ebe6db"), LINE = hex("#8b867b");
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sstep = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

const P = 6, Q = 4;
const a = Math.PI / P, b = Math.PI / Q;
const sa = Math.sin(a), cb = Math.cos(b);
const d = 1 / Math.sqrt(1 - (sa * sa) / (cb * cb));
const r = (d * sa) / cb;
const n = [-Math.sin(a), Math.cos(a)];

function shade(x0, y0, px) {
  const c = Math.cos(ROT), s = Math.sin(ROT);
  const x = x0 * c - y0 * s, y = x0 * s + y0 * c;
  // Möbius move by W, then rotate
  const [wxv, wyv] = W;
  const denx = 1 - (wxv * x + wyv * y), deny = -(wxv * y - wyv * x);
  const dd = denx * denx + deny * deny;
  let scale = (1 - wxv * wxv - wyv * wyv) / dd;
  const nx = x - wxv, ny = y - wyv;
  let zx = (nx * denx + ny * deny) / dd, zy = (ny * denx - nx * deny) / dd;

  let tri = 0, poly = 0;
  for (let i = 0; i < 200; i++) {
    let moved = false;
    if (zy < 0) { zy = -zy; tri++; moved = true; }
    const k = zx * n[0] + zy * n[1];
    if (k > 0) { zx -= 2 * k * n[0]; zy -= 2 * k * n[1]; tri++; moved = true; }
    const vx = zx - d, vy = zy, l2 = vx * vx + vy * vy;
    if (l2 < r * r) { const f = (r * r) / l2; zx = d + vx * f; zy = vy * f; scale *= f; tri++; poly++; moved = true; }
    if (!moved) break;
  }
  let col = mix(PAPER, INK, poly % 2);
  col = mix(col, mix(INK, PAPER, 0.5), (tri % 2) * Number(process.env.WEDGE ?? 0.07));
  const pxf = px * scale;
  const edge = Math.abs(Math.hypot(zx - d, zy) - r) / pxf;
  col = mix(col, LINE, (1 - sstep(0.35, 1.25, edge)) * 0.5);
  col = mix(col, mix(INK, PAPER, 0.5), sstep(0.1, 0.45, pxf));
  return col;
}

function render(size) {
  const SS = 8, out = Buffer.alloc(size * size * 4);
  const ringW = Number(process.env.RING ?? 0.7) * Math.max(1, size / 48) * (2 / size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let R = 0, G = 0, B = 0, A = 0;
    for (let sj = 0; sj < SS; sj++) for (let si = 0; si < SS; si++) {
      const x = ((i + (si + 0.5) / SS) / size) * 2 - 1;
      const y = 1 - ((j + (sj + 0.5) / SS) / size) * 2;
      const r0 = Math.hypot(x, y);
      if (r0 > 1) continue;
      let col;
      if (r0 > 1 - ringW) col = INK;
      else { const k = 1 / (1 - ringW); col = shade(x * k, y * k, (2 / size) * k); }
      R += col[0]; G += col[1]; B += col[2]; A += 1;
    }
    const o = (j * size + i) * 4, N = SS * SS;
    if (A) { out[o] = Math.round((R / A) * 255); out[o + 1] = Math.round((G / A) * 255); out[o + 2] = Math.round((B / A) * 255); }
    out[o + 3] = Math.round((A / N) * 255);
  }
  return png(size, out);
}

function png(w, rgba) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(w, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * w);
  for (let y = 0; y < w; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

for (const s of [32, 64, 180, 256]) writeFileSync(`${outDir}/fav${tag}-${s}.png`, render(s));
