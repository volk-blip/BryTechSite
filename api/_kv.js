/*
  A tiny client for Upstash Redis over its REST API, where the site keeps the leads the admin inbox shows.
  Vercel → Storage → Upstash (Redis) → Connect to this project sets KV_REST_API_URL and KV_REST_API_TOKEN
  (or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN). Without them every call returns null.
*/

const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

export const kvReady = () => Boolean(URL_() && TOKEN());

/** Runs several commands in one round trip. Returns their results, or null when storage is not set up or fails. */
export async function kv(...commands) {
  if (!kvReady()) return null;
  try {
    const r = await fetch(`${URL_().replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${TOKEN()}`, 'content-type': 'application/json' },
      body: JSON.stringify(commands),
    });
    if (!r.ok) return null;
    const out = await r.json();
    return Array.isArray(out) ? out.map((x) => (x && 'result' in x ? x.result : null)) : null;
  } catch {
    return null;
  }
}

export const LEADS = 'bt:leads';
export const leadKey = (key) => `bt:lead:${key}`;
