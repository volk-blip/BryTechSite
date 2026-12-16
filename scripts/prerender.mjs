// Writes a static HTML file for every page in every language, from the client build (dist)
// and the server build (dist-ssr). Run after both builds: see "build" in package.json.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.(m?js)$/.test(f));
const { render, headHtml, allPages, href, ORIGIN } = await import(pathToFileURL(path.join(ssrDir, entry)).href);

// Inline the site stylesheet (about 14 KB compressed): the first paint no longer waits for a second request.
// Later pages are rendered in the browser, so nothing is lost by not caching it separately.
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(
  /<link rel="stylesheet" crossorigin href="\/assets\/(index-[^"]+\.css)">/,
  (_, file) => `<style>${fs.readFileSync(path.join(dist, 'assets', file), 'utf8')}</style>`,
);

const FONT_PRELOAD = {
  en: ['sora-latin'],
  ru: ['sora-latin', 'onest-cyrillic'],
  uk: ['sora-latin', 'onest-cyrillic'],
  he: ['sora-latin', 'heebo-hebrew'],
};

function page(lang, view, body) {
  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const preload = FONT_PRELOAD[lang]
    .map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin />`)
    .join('\n    ');
  return template
    .replace('<html lang="en" dir="ltr">', `<html lang="${lang}" dir="${dir}">`)
    .replace('<!--preload-->', preload)
    .replace('<!--seo-->', headHtml(lang, view))
    .replace('<!--app-->', body);
}

function fileFor(urlPath) {
  if (urlPath === '/') return 'index.html';
  return `${urlPath.slice(1)}.html`;
}

let count = 0;
for (const { lang, route } of allPages()) {
  const urlPath = href(route, lang);
  const html = page(lang, route, render(urlPath));
  const out = path.join(dist, fileFor(urlPath));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  count++;
}

// the client area: an empty shell the app fills in (never indexed)
fs.writeFileSync(path.join(dist, 'app.html'), page('en', 'account', ''));

// sitemap with every language version linked to the others
const today = new Date().toISOString().slice(0, 10);
const routes = [...new Set(allPages().map((p) => p.route))].filter((r) => r !== 'credits');
const langs = [...new Set(allPages().map((p) => p.lang))];
const prio = { home: '1.0', systems: '0.9', pricing: '0.9', studio: '0.7', contact: '0.8', privacy: '0.2', terms: '0.2', accessibility: '0.3' };
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
for (const r of routes) {
  for (const l of langs) {
    xml += `  <url>\n    <loc>${ORIGIN}${href(r, l)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r === 'home' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${prio[r] || '0.5'}</priority>\n`;
    for (const a of langs) xml += `    <xhtml:link rel="alternate" hreflang="${a}" href="${ORIGIN}${href(r, a)}" />\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${href(r, 'en')}" />\n  </url>\n`;
  }
}
xml += '</urlset>\n';
fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml);

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${count} pages, app shell and sitemap`);
