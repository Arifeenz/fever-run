// Joins the files in src/ into one page. Run: node build.mjs
// Writes index.html (for local play) and public/ (for Vercel).
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const SITE_URL = 'https://fever-run.vercel.app/';
const at = (path) => new URL(path, import.meta.url);

const parts = readdirSync(at('src/')).sort();
const page = parts
  .map((name) => readFileSync(at(`src/${name}`), 'utf8').replace(/\r\n/g, '\n'))
  .join('')
  .replaceAll(' ๆ', '\u00a0ๆ'); // keep the Thai repeat mark on the same line as its word
writeFileSync(at('index.html'), page);

// Link previews need the full address. Vercel says which one it is, for example a custom domain.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
rmSync(at('public/'), { recursive: true, force: true });
mkdirSync(at('public/'));
writeFileSync(at('public/index.html'), host ? page.replaceAll(SITE_URL, `https://${host}/`) : page);
copyFileSync(at('cover.jpg'), at('public/cover.jpg'));

console.log(`${parts.length} files, ${(Buffer.byteLength(page) / 1024).toFixed(0)} KB, preview links: ${host ?? SITE_URL}`);
