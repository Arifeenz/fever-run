// Joins the files in src/ into one index.html. Run: node build.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const parts = readdirSync(new URL('src/', root)).sort();
const page = parts
  .map((name) => readFileSync(new URL(`src/${name}`, root), 'utf8').replace(/\r\n/g, '\n'))
  .join('')
  .replaceAll(' ๆ', '\u00a0ๆ'); // keep the Thai repeat mark on the same line as its word

writeFileSync(new URL('index.html', root), page);
console.log(`index.html: ${parts.length} files, ${(Buffer.byteLength(page) / 1024).toFixed(0)} KB`);
