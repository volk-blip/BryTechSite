// Fails the build when the chat's price list (api/_catalog.js) and the site's (src/site/content.ts) disagree.
import fs from 'node:fs';
import { PARTS, WEBSITE_WITH_ANY_USD } from '../api/_catalog.js';

const src = fs.readFileSync(new URL('../src/site/content.ts', import.meta.url), 'utf8');
const site = [...src.matchAll(/\{ id: '(\w+)', priceUsd: (\d+), days: (\d+) \}/g)].map((m) => ({ id: m[1], priceUsd: +m[2], days: +m[3] }));
const deal = +(src.match(/WEBSITE_WITH_ANY_USD = (\d+)/) || [])[1];
const a = JSON.stringify(site);
const b = JSON.stringify(PARTS.map(({ id, priceUsd, days }) => ({ id, priceUsd, days })));
if (a !== b || deal !== WEBSITE_WITH_ANY_USD) {
  console.error('api/_catalog.js is out of step with src/site/content.ts:\n site ' + a + ' $' + deal + '\n chat ' + b + ' $' + WEBSITE_WITH_ANY_USD);
  process.exit(1);
}
console.log('catalog in step');
