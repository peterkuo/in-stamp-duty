// Custom minimalist deed-and-seal icon for in-stamp-duty (#f5f3ec & #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.04;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Document sheet outline with pitched roof notch at top-left
      const dLeft = distToSegment(u, v, n * 0.24, n * 0.20, n * 0.24, n * 0.80);
      const dBottom = distToSegment(u, v, n * 0.24, n * 0.80, n * 0.72, n * 0.80);
      const dRight = distToSegment(u, v, n * 0.72, n * 0.80, n * 0.72, n * 0.34);
      const dTop = distToSegment(u, v, n * 0.24, n * 0.20, n * 0.58, n * 0.20);
      const dFold = distToSegment(u, v, n * 0.58, n * 0.20, n * 0.72, n * 0.34);
      // Horizontal lines representing deed clauses
      const dLine1 = distToSegment(u, v, n * 0.34, n * 0.40, n * 0.60, n * 0.40);
      const dLine2 = distToSegment(u, v, n * 0.34, n * 0.53, n * 0.52, n * 0.53);
      // Stamp seal circle + outer ring at bottom-right
      const sealDist = Math.hypot(u - n * 0.67, v - n * 0.67);
      const isSealRing = sealDist < n * 0.145 && sealDist > n * 0.085;
      const isSealCore = sealDist <= n * 0.055;
      const isDoc = Math.min(dLeft, dBottom, dRight, dTop, dFold) < stroke * 0.9 ||
        Math.min(dLine1, dLine2) < stroke * 0.7;

      let color = 0x2f5746;
      if (isDoc) color = 0xf5f3ec;
      if (isSealRing || isSealCore) color = 0xd9a441;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
