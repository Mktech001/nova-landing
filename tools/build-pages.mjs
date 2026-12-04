#!/usr/bin/env node
/**
 * Build a clean static bundle for a static host (Cloudflare Pages, Netlify,
 * Vercel, or any plain file server).
 *
 *   node tools/build-pages.mjs --base-url https://mktech-ng.pages.dev
 *
 * Copies only the public site files into `dist/`, rewrites the canonical /
 * Open Graph / JSON-LD origin to the new host, and adds Cloudflare `_headers`.
 * Source files are never modified, so GitHub Pages keeps working unchanged.
 */
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'dist');

const ORIGIN = 'https://mktech001.github.io/nova-landing';

/** Root-level files that belong to the published site. */
const ROOT_FILES = [
  '404.html',
  'about.html',
  'admin.html',
  'contact.html',
  'index.html',
  'portfolio.html',
  'product.html',
  'services.html',
  'shop.html',
  'robots.txt',
  'sitemap.xml',
  'script.js',
  'styles.css'
];

/** Directories copied wholesale. `skip` lists paths relative to the copy root. */
const DIRS = [
  { from: 'assets', to: 'assets', skip: ['assets/products/README.md'] },
  { from: 'data', to: 'data', skip: ['data/README.md'] }
];

const TEXT_EXT = new Set(['.html', '.xml', '.txt', '.js', '.css', '.json']);

function arg(name) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return undefined;
  return process.argv[i + 1];
}

const baseUrl = (arg('base-url') || process.env.SITE_URL || '').replace(/\/+$/, '');

if (!baseUrl) {
  console.error('Missing --base-url, e.g. --base-url https://mktech-ng.pages.dev');
  process.exit(1);
}
if (!/^https?:\/\/[^/]+$/.test(baseUrl)) {
  console.error('--base-url must be an origin with no trailing slash: ' + baseUrl);
  process.exit(1);
}

async function walk(dirPath, relPrefix = '', skip = []) {
  const entries = await readdir(path.join(root, dirPath), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = relPrefix ? relPrefix + '/' + entry.name : entry.name;
    if (skip.includes(rel)) continue;
    const from = dirPath + '/' + entry.name;
    if (entry.isDirectory()) {
      files.push(...(await walk(from, rel, skip)));
    } else if (entry.isFile()) {
      files.push({ from, to: rel });
    }
  }
  return files;
}

async function collect() {
  const files = ROOT_FILES.map((name) => ({ from: name, to: name }));
  for (const dir of DIRS) {
    files.push(...(await walk(dir.from, dir.to, dir.skip)));
  }
  return files;
}

const HEADERS = `# Cloudflare Pages headers for the MK Tech site.
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/data/products.json
  Cache-Control: public, max-age=300

/data/projects.json
  Cache-Control: public, max-age=300
`;

let rewritten = 0;
let copied = 0;

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const file of await collect()) {
  const source = path.join(root, file.from);
  const target = path.join(outDir, file.to);
  await mkdir(path.dirname(target), { recursive: true });

  if (TEXT_EXT.has(path.extname(file.to).toLowerCase())) {
    const original = await readFile(source, 'utf8');
    const updated = original.split(ORIGIN).join(baseUrl);
    if (updated !== original) rewritten += 1;
    await writeFile(target, updated, 'utf8');
  } else {
    await copyFile(source, target);
  }
  copied += 1;
}

await writeFile(path.join(outDir, '_headers'), HEADERS, 'utf8');

// `_headers` is Cloudflare-specific; other hosts ignore an unknown file.
await writeFile(
  path.join(outDir, '_redirects'),
  '# Cloudflare Pages redirects. The site is fully static with relative links.\n',
  'utf8'
);

const { size } = await statDir(outDir);

console.log('Built dist/');
console.log('  base url : ' + baseUrl);
console.log('  files    : ' + copied);
console.log('  rewritten: ' + rewritten);
console.log('  size     : ' + (size / 1024 / 1024).toFixed(2) + ' MB');
console.log('\nNext: npx wrangler pages deploy dist --project-name <name>');

async function statDir(dir) {
  let size = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      size += (await statDir(full)).size;
    } else {
      size += (await stat(full)).size;
    }
  }
  return { size };
}
