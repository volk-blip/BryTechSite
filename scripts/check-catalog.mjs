// Fails the build when the chat's price list (api/_catalog.js) and the site's (src/site/content.ts) disagree.
import fs from 'node:fs';
import { PACKAGES, PARTS, WEBSITE_WITH_ANY } from '../api/_catalog.js';

const src = fs.readFileSync(new URL('../src/site/content.ts', import.meta.url), 'utf8');
const pair = (a, b) => [+a, +b];
const parts = [...src.matchAll(/\{ id: '(\w+)', price: (\d+), days: \[(\d+), (\d+)\] \}/g)].map((m) => [m[1], +m[2], pair(m[3], m[4])]);
// "lite" packages (Start) are chosen on the page only, so the chat does not list them
const packs = [...src.matchAll(/\{ id: '(\w+)', parts: \[([^\]]+)\], price: (\d+), saves: \d+, days: \[(\d+), (\d+)\] \}/g)].map((m) => [m[1], m[2].match(/\w+/g), +m[3], pair(m[4], m[5])]);
const deal = +(src.match(/WEBSITE_WITH_ANY = (\d+)/) || [])[1];
const site = JSON.stringify({ parts, packs, deal });
const chat = JSON.stringify({ parts: PARTS.map((p) => [p.id, p.price, p.days]), packs: PACKAGES.map((p) => [p.id, p.parts, p.price, p.days]), deal: WEBSITE_WITH_ANY });
if (site !== chat || !parts.length || !packs.length) {
  console.error('api/_catalog.js is out of step with src/site/content.ts:\n site ' + site + '\n chat ' + chat);
  process.exit(1);
}
console.log('catalog in step');
