// Downloads POKAY's own photos from the existing Omega menu and writes
// optimized WebP renditions into public/menu. Run: npm run images
import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const menu = JSON.parse(await readFile(new URL('src/data/menu.json', root), 'utf8'));
const out = new URL('public/menu/', root);
await mkdir(out, { recursive: true });

const jobs = [];
for (const s of menu.sections) {
  if (s.cover) jobs.push({ src: s.cover, name: `cover-${s.id}`, widths: [900, 1800] });
  for (const i of s.items) if (i.img) jobs.push({ src: i.img, name: `item-${i.id}`, widths: [640, 1280] });
}

const meta = {};
const exists = (p) => access(p).then(() => true, () => false);

async function run(job) {
  const last = new URL(`${job.name}-${job.widths.at(-1)}.webp`, out);
  const res = await fetch(menu.imageBase + job.src);
  if (!res.ok) throw new Error(`${res.status} ${job.src}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const img = sharp(buf).rotate();
  const { width, height } = await img.metadata();
  meta[job.name] = { w: width, h: height };
  if (await exists(last)) return;
  for (const w of job.widths) {
    await sharp(buf).rotate().resize({ width: Math.min(w, width), withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(fileURLToPath(new URL(`${job.name}-${w}.webp`, out)));
  }
}

let done = 0;
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const job = queue.shift();
    try { await run(job); } catch (e) { console.error('FAILED', job.name, e.message); }
    done++;
  }
}));
await writeFile(new URL('src/data/image-meta.json', root), JSON.stringify(meta, null, 1));
console.log(`processed ${done}/${jobs.length} images`);
