/*
  POST /api/lead — a message left in the site's system blueprint, delivered to the studio's Telegram.

  Set two environment variables in the Vercel project (Settings → Environment Variables):
    TELEGRAM_BOT_TOKEN  the token @BotFather gives for the studio's bot
    TELEGRAM_CHAT_ID    the chat the bot writes to (your own user id, or a group's id)
  Without them the function answers 503 and the site falls back to opening WhatsApp with the same message,
  so no lead is lost while the bot is not set up.

  Spam guards: a hidden honeypot field, a minimum time to fill the form, length limits,
  an origin check and a small per-address rate limit.
*/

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

/** The text Boris receives. Labels in English; the visitor's own words stay as they wrote them. */
export function formatLead(d) {
  const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const lines = [
    `New blueprint ${d.id || ''} · ${d.lang.toUpperCase()}`,
    '',
    `Name: ${d.name || '—'}`,
    `Reach on ${d.channel}: ${d.contact}`,
    d.time ? `Best time: ${d.time}` : '',
    '',
    `Business: ${d.biz}`,
    d.pains.length ? `Slows them down: ${d.pains.join('; ')}` : '',
    d.parts.length ? `Parts: ${d.parts.join(', ')}` : '',
    d.total ? `Price: ${usd(d.total)} · ${d.days} working days` : '',
    d.visits ? `Visits a week ${d.visits} · average ${usd(d.price)} · missed ${d.missed} · missed visits ≈ ${usd(d.loss)} a month` : '',
    '',
    'Message:',
    d.message,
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
    total: num(body.total),
    days: num(body.days),
    visits: num(body.visits),
    price: num(body.price),
    missed: num(body.missed),
    loss: num(body.loss),
    message: str(body.message, 2000),
    name: str(body.name, 80),
    channel: str(body.channel, 20) || 'whatsapp',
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
  if (!token || !chat) return json({ ok: false, reason: 'not_configured' }, 503);

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: formatLead(d), disable_web_page_preview: true }),
    });
    if (!r.ok) return json({ ok: false, reason: 'delivery' }, 502);
    return json({ ok: true });
  } catch {
    return json({ ok: false, reason: 'delivery' }, 502);
  }
}
