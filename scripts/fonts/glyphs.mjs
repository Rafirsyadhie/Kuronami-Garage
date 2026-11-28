import fs from 'node:fs/promises';
import path from 'node:path';

// Hiragana, katakana, CJK ideographs and full-width forms.
const JP = /[ぁ-ゖァ-ヺー一-鿿々〆]/u;

/** Every Japanese character that appears in src/ (components and data). */
export async function collectJapanese(root) {
  const found = new Set();
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(p);
      else if (/\.(tsx?|json|css)$/.test(entry.name)) {
        for (const ch of await fs.readFile(p, 'utf8')) if (JP.test(ch)) found.add(ch);
      }
    }
  }
  await walk(path.join(root, 'src'));
  return found;
}
