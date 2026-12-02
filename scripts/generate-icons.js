const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Minimal pure-Node RGBA PNG generator for crisp PWA icons (192x192 & 512x512)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function createRadarPng(size) {
  const width = size;
  const height = size;
  const raw = Buffer.alloc((width * 4 + 1) * height);

  const cx = width / 2;
  const cy = height / 2;
  const rOuter = width * 0.34;
  const rInner = width * 0.22;

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Base dark gold background (#1c1604)
      let r = 28;
      let g = 22;
      let b = 4;

      // Subtle yellow ring glow
      if (Math.abs(dist - rOuter) < width * 0.018) {
        r = 250;
        g = 204;
        b = 21; // yellow-400
      } else if (Math.abs(dist - rInner) < width * 0.015) {
        r = 253;
        g = 224;
        b = 71; // yellow-300
      } else if (dist < width * 0.06) {
        r = 250;
        g = 204;
        b = 21;
      }

      // Radar sweep arm
      if (dx > 0 && dy < 0 && dist < rOuter) {
        const lineDist = Math.abs(dx + dy) / Math.SQRT2;
        if (lineDist < width * 0.02) {
          r = 254;
          g = 240;
          b = 138;
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

const pubDir = path.join(__dirname, '..', 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'pwa-192x192.png'), createRadarPng(192));
fs.writeFileSync(path.join(pubDir, 'pwa-512x512.png'), createRadarPng(512));
console.log('Generated pwa-192x192.png and pwa-512x512.png');
