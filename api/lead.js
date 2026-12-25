/*
  POST /api/lead — a message left in the site's system blueprint, delivered to the studio's Telegram.

  Set two environment variables in the Vercel project (Settings → Environment Variables):
    TELEGRAM_BOT_TOKEN  the token @BotFather gives for the studio's bot
    TELEGRAM_CHAT_ID    the chat the bot writes to (your own user id, or a group's id)
  Without them the function answers 503 and the site falls back to opening WhatsApp with the same message,
  so no lead is lost while the bot is not set up.

  Each lead is also stored for the admin inbox (/account/admin/leads) when Upstash Redis is connected
  (see api/_kv.js). It counts as delivered when Telegram or the storage took it.

  Spam guards: a hidden honeypot field, a minimum time to fill the form, length limits,
  an origin check and a small per-address rate limit.
*/

import { kv, kvReady, LEADS, leadKey } from './_kv.js';

const ORIGINS = /^(https:\/\/(www\.)?brytech\.pro|https:\/\/[a-z0-9-]+\.vercel\.app|http:\/\/localhost(:\d+)?)$/i;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

/** The text the studio receives. Labels in English; the visitor's own words stay as they wrote them. */
export function formatLead(d) {
  const sum = (n) => ({ ILS: '₪', UAH: '₴' }[d.cur] || '$') + Math.round(n).toLocaleString('en-US');
  const lines = [
    `New blueprint ${d.id || ''} · ${d.lang.toUpperCase()}`,
    '',
    `Name: ${d.name || '—'}`,
    `Reach on ${d.channel}: ${d.contact}`,
    d.time ? `Best time: ${d.time}` : '',
    '',
    `Business: ${d.biz}`,
    d.pains.length ? `Slows them down: ${d.pains.join('; ')}` : '',
    d.parts.length ? `Parts: ${d.parts.join(', ')}${d.custom ? ' + custom system' : ''}` : d.custom ? 'Parts: custom system' : '',
    d.total ? `List price (not shown to them): ${sum(d.total)}${d.cur === 'USD' ? '' : ' before VAT'} · ${d.days} working days` : '',
    d.numbers.length ? `Their numbers: ${d.numbers.join(' · ')}${d.loss ? ` · slipping away ≈ ${sum(d.loss)} a month` : ''}` : '',
    d.visits ? `Visits a week ${d.visits} · average ${sum(d.price)} · missed ${d.missed} · missed visits ≈ ${sum(d.loss)} a month` : '',
    '',
    'Message:',
    d.message,
    '',
    d.transcript.length ? 'Chat:' : '',
    ...d.transcript.map((m) => `${m.role === 'me' ? '›' : '‹'} ${m.text.slice(0, 400)}`),
    '',
    d.page ? `From ${d.page}` : '',
  ];
  return lines
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
    .join('\n')
    .slice(0, 4000);
}

export function parseLead(body) {
  const list = (v, n) => (Array.isArray(v) ? v.slice(0, n).map((x) => str(x, 120)).filter(Boolean) : []);
  return {
    id: str(body.id, 16),
    lang: str(body.lang, 4) || 'en',
    biz: str(body.biz, 120) || '—',
    pains: list(body.pains, 8),
    parts: list(body.parts, 8),
    // the visitor's own figures with their labels, e.g. "Patients a week: 60"
    numbers: list(body.numbers, 4),
    total: num(body.total),
    // a range such as "5-7"; the currency is missing in messages from before the switch to shekels
    days: str(String(body.days ?? ''), 12),
    cur: ['ILS', 'UAH'].includes(body.cur) ? body.cur : 'USD',
    visits: num(body.visits),
    price: num(body.price),
    missed: num(body.missed),
    loss: num(body.loss),
    custom: Boolean(body.custom),
    mode: body.mode === 'talk' ? 'talk' : 'guided',
    transcript: Array.isArray(body.transcript)
      ? body.transcript
          .slice(-30)
          .map((m) => ({ role: m && m.role === 'bot' ? 'bot' : 'me', text: str(m && m.text, 1400) }))
          .filter((m) => m.text)
      : [],
    message: str(body.message, 2000),
    name: str(body.name, 80),
    channel: str(body.channel, 20) || 'whatsapp',
    channelId: ['whatsapp', 'telegram', 'email', 'call'].includes(body.channelId) ? body.channelId : '',
    contact: str(body.contact, 120),
    time: str(body.time, 40),
    page: str(body.page, 120),
    hp: str(body.hp, 200),
    elapsed: num(body.elapsed),
  };
}

export async function POST(request) {
  const origin = request.headers.get('origin') || '';
  if (origin && !ORIGINS.test(origin)) return json({ ok: false, reason: 'origin' }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, reason: 'bad_request' }, 400);
  }
  const d = parseLead(body || {});

  // bots fill the hidden field or submit in under three seconds: answer as if all went well
  if (d.hp || d.elapsed < 3000) return json({ ok: true });
  if (d.message.length < 2 || d.contact.length < 3) return json({ ok: false, reason: 'missing' }, 422);

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return json({ ok: false, reason: 'rate' }, 429);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if ((!token || !chat) && !kvReady()) return json({ ok: false, reason: 'not_configured' }, 503);

  const [stored, sent] = await Promise.all([store(d), token && chat ? telegram(token, chat, d) : false]);
  if (!stored && !sent) return json({ ok: false, reason: 'delivery' }, 502);
  return json({ ok: true });
}

/** Saves the lead for the admin inbox. True when it was stored. */
export async function store(d) {
  if (!kvReady()) return false;
  const key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const { hp, elapsed, ...rest } = d;
  const lead = { ...rest, key, status: 'new', receivedAt: new Date().toISOString() };
  const out = await kv(['SET', leadKey(key), JSON.stringify(lead)], ['LPUSH', LEADS, key], ['LTRIM', LEADS, '0', '999']);
  return Boolean(out && out[0] === 'OK');
}

async function telegram(token, chat, d) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: formatLead(d), disable_web_page_preview: true }),
    });
    return r.ok;
  } catch {
    return false;
  }
}
