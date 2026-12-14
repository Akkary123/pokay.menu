// Turns the supplied POKAY logo (on white) into transparent navy and white variants.
import sharp from 'sharp';
const [src, outDir] = process.argv.slice(2);
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let minX = W, minY = H, maxX = 0, maxY = 0;
const ink = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  const a = Math.max(0, Math.min(1, (255 - Math.min(r, g, b)) / 200));
  const x = i % W, y = (i / W) | 0;
  if (x < 20 || x > W - 20) continue; // skip frame line at the edges
  ink[i] = a;
  if (a > 0.3) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
}
const pad = 4; minX -= pad; minY -= pad; maxX += pad; maxY += pad;
const w = maxX - minX + 1, h = maxY - minY + 1;
const navy = Buffer.alloc(w * h * 4), white = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const si = (y + minY) * W + (x + minX), di = (y * w + x) * 4;
  const r = data[si * 3], g = data[si * 3 + 1], b = data[si * 3 + 2], a = ink[si];
  const orange = r > b + 18 && r > g + 8;
  const col = orange ? [206, 121, 85] : [27, 52, 71];
  navy.set([...col, Math.round(a * 255)], di);
  white.set([...(orange ? col : [255, 255, 255]), Math.round(a * 255)], di);
}
await sharp(navy, { raw: { width: w, height: h, channels: 4 } }).png().toFile(outDir + '/pokay-navy.png');
await sharp(white, { raw: { width: w, height: h, channels: 4 } }).png().toFile(outDir + '/pokay-white.png');
console.log('logo', w, h);
