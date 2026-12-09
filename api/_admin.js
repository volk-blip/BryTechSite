/*
  Checks the studio admin's password on the server, with the same PBKDF2-SHA256 hash the client area ships
  (src/account/store.ts, ADMIN_CREDENTIALS). ADMIN_SALT and ADMIN_HASH in the Vercel project override it.
  Five wrong passwords from one address lock it out for ten minutes.
*/

const SALT = () => process.env.ADMIN_SALT || '+I3kIp3mgWZCfn+koHDhHQ==';
const HASH = () => process.env.ADMIN_HASH || 'Hox5F7AVYTjmVscZckQksqoZpI1HjF0AwcCAVoV/FlU=';
const ROUNDS = 120_000;
const fails = new Map();

async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(salt, 'base64'), iterations: ROUNDS }, key, 256);
  return Buffer.from(bits).toString('base64');
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** 'ok', 'wrong' or 'locked' for the password in the request's Authorization: Bearer header. */
export async function checkAdmin(request) {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const f = fails.get(ip);
  if (f && f.until > now) return 'locked';
  const auth = request.headers.get('authorization') || '';
  const pass = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (pass && pass.length <= 200 && same(await hash(pass, SALT()), HASH())) {
    fails.delete(ip);
    return 'ok';
  }
  const n = (f && f.until && f.until <= now ? 0 : f?.n || 0) + 1;
  fails.set(ip, n >= 5 ? { n: 0, until: now + 10 * 60 * 1000 } : { n, until: 0 });
  if (fails.size > 5000) fails.clear();
  return 'wrong';
}
