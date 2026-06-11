// Generates maskable PNG placeholder icons (192/512) — the VEKTOR "V" mark on a
// graphite full-bleed field. Pure Node (zlib only), no image deps. Run once:
//   node scripts/gen-icons.mjs
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const BG = [10, 11, 13]; // #0a0b0d
const MINT = [47, 224, 168]; // #2fe0a8

const segs = [
  [0.293, 0.293, 0.5, 0.707],
  [0.5, 0.707, 0.707, 0.293],
];

function distToSeg(px, py, [ax, ay, bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function makePng(size) {
  const half = 0.085; // stroke half-width (normalized)
  const raw = Buffer.alloc(size * (size * 4 + 1));
  let o = 0;
  for (let y = 0; y < size; y++) {
    raw[o++] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;
      let d = Infinity;
      for (const s of segs) d = Math.min(d, distToSeg(nx, ny, s));
      // anti-aliased coverage across one pixel width
      const aa = 1 / size;
      const cov = Math.max(0, Math.min(1, (half - d) / aa + 0.5));
      raw[o++] = Math.round(BG[0] + (MINT[0] - BG[0]) * cov);
      raw[o++] = Math.round(BG[1] + (MINT[1] - BG[1]) * cov);
      raw[o++] = Math.round(BG[2] + (MINT[2] - BG[2]) * cov);
      raw[o++] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  const out = `public/icons/icon-${size}.png`;
  writeFileSync(out, makePng(size));
  console.log("wrote", out);
}
