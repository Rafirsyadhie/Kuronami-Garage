// Adds a tiny blurred placeholder (LQIP) to every entry in src/data/images.json:
// a 20px-wide WebP as a data URI, about 140 bytes each. <Photo> paints it as
// the image background, so a soft preview shows while the real photo loads.
//
// Usage: npm run images:lqip   (also run automatically by images:fetch)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dataFile = path.join(root, 'src/data/images.json');

export async function addPlaceholders() {
  const images = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  for (const img of Object.values(images)) {
    const src = path.join(root, 'public/images/photos', `${img.id}-${img.widths[0]}.webp`);
    const buf = await sharp(src).resize(20).webp({ quality: 30 }).toBuffer();
    img.lqip = `data:image/webp;base64,${buf.toString('base64')}`;
  }
  await fs.writeFile(dataFile, JSON.stringify(images, null, 2) + '\n');
  return Object.keys(images).length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`Added placeholders to ${await addPlaceholders()} images`);
}
