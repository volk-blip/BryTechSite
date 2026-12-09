// Renders marketing/reel/reel.html to MP4 (1080x1920, 30 fps, H.264) or to still frames.
//   node marketing/reel/render.mjs --lang en --out C:/Users/Boris/Documents/BryTech/BryTech-Reel-EN.mp4
//   node marketing/reel/render.mjs --lang en --stills 1,6,10,13,15.5,18.8,21,23.5,27 --out stills/
// Needs puppeteer-core and ffmpeg-static: set REEL_TOOLS to a folder where both are installed
// (npm i puppeteer-core ffmpeg-static there), and Chrome at CHROME (default: Program Files).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const lang = arg('lang', 'en');
const out = arg('out', `BryTech-Reel-${lang.toUpperCase()}.mp4`);
const stills = arg('stills', '');
const FPS = 30;
const SECONDS = Number(arg('seconds', 30));
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const req = createRequire(process.env.REEL_TOOLS ? path.join(process.env.REEL_TOOLS, 'index.js') : import.meta.url);
const puppeteer = req('puppeteer-core');
const ffmpeg = process.env.FFMPEG || req('ffmpeg-static');

const TYPES = { '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const server = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/marketing/reel/reel.html?lang=${lang}`;

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.evaluate(() => window.ready);

if (stills) {
  fs.mkdirSync(out, { recursive: true });
  for (const s of stills.split(',').map(Number)) {
    await page.evaluate((t) => window.render(t), s);
    await page.screenshot({ path: path.join(out, `${lang}-${String(s).replace('.', '_')}.png`) });
  }
  console.log('stills in', out);
} else {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const enc = spawn(ffmpeg, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-r', String(FPS), path.resolve(out)], { stdio: ['pipe', 'ignore', 'pipe'] });
  let log = '';
  enc.stderr.on('data', (d) => (log = (log + d).slice(-2000)));
  const total = SECONDS * FPS;
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate((t) => window.render(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!enc.stdin.write(buf)) await new Promise((ok) => enc.stdin.once('drain', ok));
    if (f % 90 === 0) console.log(`frame ${f}/${total} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  enc.stdin.end();
  const code = await new Promise((ok) => enc.on('close', ok));
  if (code !== 0) console.error(log);
  console.log(code === 0 ? `wrote ${out}` : `ffmpeg failed (${code})`);
}
await browser.close();
server.close();
