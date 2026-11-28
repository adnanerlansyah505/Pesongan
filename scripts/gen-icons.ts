import { deflateSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Generates the PWA icon set without any image dependency.
 *
 * The mark is a bowl with steam on the brand orange, drawn with plain pixel
 * math and encoded as PNG by hand. Replace the generated files with real
 * artwork when the brand is finalised — the manifest only cares about size.
 */

const BRAND = { r: 0xe2, g: 0x68, b: 0x3a };
const INK = { r: 0xff, g: 0xfd, b: 0xf8 };

const OUT_DIR = join(process.cwd(), 'public', 'icons');

/* ---------------------------------- PNG ---------------------------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);

  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);

  return Buffer.concat([length, typeAndData, crc]);
}

function encodePng(width: number, height: number, rgba: Buffer): Buffer {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);

  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* -------------------------------- Drawing -------------------------------- */

function drawIcon(size: number, options: { rounded: boolean; padding: number }): Buffer {
  const pixels = Buffer.alloc(size * size * 4, 0);

  const radius = options.rounded ? size * 0.22 : 0;

  const set = (x: number, y: number, colour: { r: number; g: number; b: number }, alpha = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const index = (y * size + x) * 4;
    pixels[index] = colour.r;
    pixels[index + 1] = colour.g;
    pixels[index + 2] = colour.b;
    pixels[index + 3] = alpha;
  };

  // Rounded background.
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let inside = true;
      if (radius > 0) {
        const cx = x < radius ? radius : x > size - radius - 1 ? size - radius - 1 : x;
        const cy = y < radius ? radius : y > size - radius - 1 ? size - radius - 1 : y;
        inside = (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
      }
      if (inside) set(x, y, BRAND);
    }
  }

  const scale = size / 512;
  const pad = options.padding * size;

  // Steam.
  const steam = [
    { x: 206, y: 196, r: 17 },
    { x: 256, y: 168, r: 17 },
    { x: 306, y: 196, r: 17 },
  ];

  for (const puff of steam) {
    const cx = puff.x * scale;
    const cy = puff.y * scale + pad * 0.4;
    const r = puff.r * scale * (1 - options.padding * 0.6);
    for (let y = Math.floor(cy - r); y <= cy + r; y += 1) {
      for (let x = Math.floor(cx - r); x <= cx + r; x += 1) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r ** 2) set(x, y, INK);
      }
    }
  }

  // Bowl: a half disc with a rim above it.
  const bowlCx = 256 * scale;
  const bowlCy = 300 * scale + pad * 0.3;
  const bowlR = 122 * scale * (1 - options.padding * 0.6);

  for (let y = Math.floor(bowlCy); y <= bowlCy + bowlR; y += 1) {
    for (let x = Math.floor(bowlCx - bowlR); x <= bowlCx + bowlR; x += 1) {
      if ((x - bowlCx) ** 2 + (y - bowlCy) ** 2 <= bowlR ** 2) set(x, y, INK);
    }
  }

  const rimHalfWidth = 136 * scale * (1 - options.padding * 0.6);
  const rimThickness = Math.max(2, 20 * scale * (1 - options.padding * 0.6));

  for (let y = Math.floor(bowlCy - rimThickness / 2); y <= bowlCy + rimThickness / 2; y += 1) {
    for (let x = Math.floor(bowlCx - rimHalfWidth); x <= bowlCx + rimHalfWidth; x += 1) {
      set(x, y, INK);
    }
  }

  return encodePng(size, size, pixels);
}

/* ---------------------------------- Main --------------------------------- */

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const targets = [
    { file: 'icon-192.png', size: 192, rounded: true, padding: 0 },
    { file: 'icon-512.png', size: 512, rounded: true, padding: 0 },
    { file: 'maskable-512.png', size: 512, rounded: false, padding: 0.08 },
  ];

  for (const target of targets) {
    const png = drawIcon(target.size, { rounded: target.rounded, padding: target.padding });
    await writeFile(join(OUT_DIR, target.file), png);
    console.log(`  wrote public/icons/${target.file} (${target.size}x${target.size})`);
  }

  // Browser tab icon, served by Next from the app directory.
  const favicon = drawIcon(512, { rounded: true, padding: 0 });
  await writeFile(join(process.cwd(), 'src', 'app', 'icon.png'), favicon);
  console.log('  wrote src/app/icon.png');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
