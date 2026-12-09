import { checkAdmin } from './_admin.js';
import { kv, kvReady, LEADS, leadKey } from './_kv.js';

/*
  /api/leads: the admin inbox of messages left in the blueprint chat (stored by /api/lead).
    GET                      the latest 300 leads, newest first
    PATCH  { key, status?, note? }   status is new, talking, won or lost; note is the admin's own note
    DELETE ?key=…            removes one lead
  Every call needs the admin password as Authorization: Bearer …
*/

const STATUSES = ['new', 'talking', 'won', 'lost'];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function guard(request) {
  const who = await checkAdmin(request);
  if (who === 'locked') return json({ ok: false, reason: 'locked' }, 429);
  if (who !== 'ok') return json({ ok: false, reason: 'auth' }, 401);
  if (!kvReady()) return json({ ok: false, reason: 'no_storage' }, 503);
  return null;
}

const validKey = (k) => typeof k === 'string' && /^[a-z0-9-]{6,40}$/i.test(k);

export async function GET(request) {
  const stop = await guard(request);
  if (stop) return stop;
  const [keys] = (await kv(['LRANGE', LEADS, '0', '299'])) || [];
  if (!Array.isArray(keys)) return json({ ok: false, reason: 'storage' }, 502);
  if (!keys.length) return json({ ok: true, leads: [] });
  const [raws] = (await kv(['MGET', ...keys.map(leadKey)])) || [];
  const leads = (raws || [])
    .map((r) => {
      try {
        return r ? JSON.parse(r) : null;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  return json({ ok: true, leads });
}

export async function PATCH(request) {
  const stop = await guard(request);
  if (stop) return stop;
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, reason: 'bad_request' }, 400);
  }
  if (!validKey(body?.key)) return json({ ok: false, reason: 'bad_request' }, 400);
  const [raw] = (await kv(['GET', leadKey(body.key)])) || [];
  if (!raw) return json({ ok: false, reason: 'gone' }, 404);
  const lead = JSON.parse(raw);
  if (STATUSES.includes(body.status)) lead.status = body.status;
  if (typeof body.note === 'string') lead.adminNote = body.note.slice(0, 2000);
  lead.updatedAt = new Date().toISOString();
  await kv(['SET', leadKey(body.key), JSON.stringify(lead)]);
  return json({ ok: true, lead });
}

export async function DELETE(request) {
  const stop = await guard(request);
  if (stop) return stop;
  const key = new URL(request.url).searchParams.get('key');
  if (!validKey(key)) return json({ ok: false, reason: 'bad_request' }, 400);
  await kv(['LREM', LEADS, '0', key], ['DEL', leadKey(key)]);
  return json({ ok: true });
}
