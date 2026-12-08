/* Password hashing in the browser: PBKDF2-SHA256, 120k rounds, a random salt per account. */

const ROUNDS = 120_000;

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function newSalt(): string {
  return b64(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(salt), iterations: ROUNDS }, key, 256);
  return b64(bits);
}

/** Constant-time compare of two base64 hashes. */
export function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function checkPassword(password: string, cred: { hash: string; salt: string }): Promise<boolean> {
  return sameHash(await hashPassword(password, cred.salt), cred.hash);
}

/** A readable random password for new client accounts, e.g. "lumen-7Kq4-wave". */
export function generatePassword(): string {
  const words = ['amber', 'cedar', 'delta', 'ember', 'frost', 'harbor', 'ivory', 'jade', 'lumen', 'maple', 'nova', 'onyx', 'pearl', 'quartz', 'river', 'sage', 'tide', 'violet', 'wave', 'zinc'];
  const r = crypto.getRandomValues(new Uint32Array(4));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const mid = Array.from({ length: 4 }, (_, i) => chars[(r[i] >>> 8) % chars.length]).join('');
  return `${words[r[0] % words.length]}-${mid}-${words[r[1] % words.length]}`;
}
