import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// CRC32 implementation
const crc32Table = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crc32Table[i] = c;
}
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crc32Table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function writeUInt32BE(buf, offset, value) {
  buf[offset] = (value >>> 24) & 0xFF;
  buf[offset + 1] = (value >>> 16) & 0xFF;
  buf[offset + 2] = (value >>> 8) & 0xFF;
  buf[offset + 3] = value & 0xFF;
}

function createPNG(size, colorHex) {
  const c = parseInt(colorHex.slice(1), 16);
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  
  const header = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR
  const ihdrData = Buffer.alloc(13);
  writeUInt32BE(ihdrData, 0, size);
  writeUInt32BE(ihdrData, 4, size);
  ihdrData[8] = 8;
  ihdrData[9] = 2;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = Buffer.concat([Buffer.from('IHDR'), ihdrData]);
  const ihdrCRC = Buffer.alloc(4);
  writeUInt32BE(ihdrCRC, 0, crc32(ihdrChunk));
  const ihdrLen = Buffer.alloc(4);
  writeUInt32BE(ihdrLen, 0, 13);
  
  // IDAT
  const rawData = Buffer.alloc(size * size * 3 + size);
  let offset = 0;
  for (let y = 0; y < size; y++) {
    rawData[offset++] = 0;
    for (let x = 0; x < size; x++) {
      rawData[offset++] = r;
      rawData[offset++] = g;
      rawData[offset++] = b;
    }
  }
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = Buffer.concat([Buffer.from('IDAT'), compressed]);
  const idatCRC = Buffer.alloc(4);
  writeUInt32BE(idatCRC, 0, crc32(idatChunk));
  const idatLen = Buffer.alloc(4);
  writeUInt32BE(idatLen, 0, compressed.length);
  
  // IEND
  const iendChunk = Buffer.from('IEND');
  const iendCRC = Buffer.alloc(4);
  writeUInt32BE(iendCRC, 0, crc32(iendChunk));
  const iendLen = Buffer.alloc(4);
  writeUInt32BE(iendLen, 0, 0);
  
  return Buffer.concat([
    header,
    ihdrLen, ihdrChunk, ihdrCRC,
    idatLen, idatChunk, idatCRC,
    iendLen, iendChunk, iendCRC,
  ]);
}

const publicDir = path.join(process.cwd(), 'public');
const iconsDir = path.join(publicDir, 'icons');
fs.mkdirSync(iconsDir, { recursive: true });

const bgColor = '#0b0b0c';

fs.writeFileSync(path.join(publicDir, 'favicon.ico'), createPNG(32, bgColor));
fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), createPNG(192, bgColor));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), createPNG(512, bgColor));
fs.writeFileSync(path.join(iconsDir, 'icon-maskable-512.png'), createPNG(512, bgColor));
fs.writeFileSync(path.join(publicDir, 'og.png'), createPNG(1200, bgColor));

console.log('PNG icons generated');