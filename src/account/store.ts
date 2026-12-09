import { useSyncExternalStore } from 'react';
import type { Language } from '../i18n/translations';
import type { Credentials, Session, Workspace } from './types';
import { checkPassword, hashPassword, newSalt } from './crypto';
import { DEMO_CREDENTIALS, DEMO_ID, demoWorkspace, uid } from './seed';

/*
  The client-area store. Data lives in this browser (localStorage), is shared live between open tabs
  (BroadcastChannel), and is read through one hook. Swapping in a server later means replacing load/persist.
*/

const KEY = 'brytech.account.v1';
const SESSION_KEY = 'brytech.account.session';
const LOCK_KEY = 'brytech.account.lock';

interface State {
  workspaces: Workspace[];
  adminCred?: Credentials;
}

/** The studio admin. Only the hash of the password ships with the site. */
const ADMIN_CREDENTIALS: Credentials = {
  username: 'admin',
  salt: '+I3kIp3mgWZCfn+koHDhHQ==',
  hash: 'Hox5F7AVYTjmVscZckQksqoZpI1HjF0AwcCAVoV/FlU=',
};

let state: State = { workspaces: [] };
let session: Session | null = null;
let version = 0;
const listeners = new Set<() => void>();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('brytech-account') : null;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? (JSON.parse(raw) as State) : { workspaces: [] };
    if (!Array.isArray(state.workspaces)) state = { workspaces: [] };
  } catch {
    state = { workspaces: [] };
  }
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    session = raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    session = null;
  }
}

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  channel?.postMessage('changed');
  emit();
}

let started = false;
function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  load();
  channel?.addEventListener('message', () => {
    load();
    emit();
  });
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === SESSION_KEY) {
      load();
      emit();
    }
  });
}

/* ------------------------------------------------------------------ reading */

export function useAccount() {
  start();
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
    () => 0,
  );
  return { state, session };
}

export function getWorkspace(id: string | undefined): Workspace | undefined {
  return state.workspaces.find((w) => w.id === id);
}

/* ------------------------------------------------------------------ writing */

export function updateWorkspace(id: string, fn: (w: Workspace) => Workspace | void) {
  state = {
    ...state,
    workspaces: state.workspaces.map((w) => {
      if (w.id !== id) return w;
      const copy = structuredClone(w);
      const out = fn(copy);
      return out || copy;
    }),
  };
  persist();
}

export function addWorkspace(w: Workspace) {
  state = { ...state, workspaces: [w, ...state.workspaces] };
  persist();
}

export function removeWorkspace(id: string) {
  state = { ...state, workspaces: state.workspaces.filter((w) => w.id !== id) };
  persist();
}

export function ensureDemo(lang: Language, reset = false) {
  const has = state.workspaces.some((w) => w.id === DEMO_ID);
  if (has && !reset) return;
  const fresh = demoWorkspace(lang);
  state = { ...state, workspaces: has ? state.workspaces.map((w) => (w.id === DEMO_ID ? fresh : w)) : [...state.workspaces, fresh] };
  persist();
}

export function usernameTaken(username: string, exceptId?: string) {
  const u = username.trim().toLowerCase();
  if (u === DEMO_CREDENTIALS.username || u === ADMIN_CREDENTIALS.username) return true;
  return state.workspaces.some((w) => w.id !== exceptId && w.credentials.username.toLowerCase() === u);
}

export async function makeCredentials(username: string, password: string): Promise<Credentials> {
  const salt = newSalt();
  return { username: username.trim().toLowerCase(), salt, hash: await hashPassword(password, salt) };
}

/* ------------------------------------------------------------------ sessions */

function setSession(s: Session | null, remember = false) {
  session = s;
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    if (s) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
  emit();
}

export function signOut() {
  setAdminKey(null);
  setSession(null);
}

/*
  The admin password, kept for this tab only, opens the chats stored on the server (/api/leads checks it there).
  A session restored from "keep me signed in" has no key; the Chats page then asks for the password once.
*/
const ADMIN_KEY = 'brytech.admin.key';
export function getAdminKey(): string {
  try {
    return sessionStorage.getItem(ADMIN_KEY) || '';
  } catch {
    return '';
  }
}
export function setAdminKey(key: string | null) {
  try {
    if (key) sessionStorage.setItem(ADMIN_KEY, key);
    else sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    /* ignore */
  }
}

/** Five wrong passwords lock sign-in for 30 seconds in this browser. */
export function lockedFor(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCK_KEY) || '{}') as { fails?: number; until?: number };
    return raw.until && raw.until > Date.now() ? Math.ceil((raw.until - Date.now()) / 1000) : 0;
  } catch {
    return 0;
  }
}
function noteFail() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCK_KEY) || '{}') as { fails?: number; until?: number };
    const fails = (raw.fails || 0) + 1;
    localStorage.setItem(LOCK_KEY, JSON.stringify(fails >= 5 ? { fails: 0, until: Date.now() + 30_000 } : { fails }));
  } catch {
    /* ignore */
  }
}
function clearFails() {
  try {
    localStorage.removeItem(LOCK_KEY);
  } catch {
    /* ignore */
  }
}

export type SignInResult = 'ok' | 'wrong' | 'locked';

export async function signInClient(login: string, password: string, lang: Language, remember: boolean): Promise<SignInResult> {
  start();
  if (lockedFor()) return 'locked';
  const u = login.trim().toLowerCase();
  if (u === DEMO_CREDENTIALS.username) {
    if (await checkPassword(password, DEMO_CREDENTIALS)) {
      ensureDemo(lang);
      clearFails();
      setSession({ kind: 'client', workspaceId: DEMO_ID }, remember);
      return 'ok';
    }
  } else {
    const w = state.workspaces.find((x) => x.id !== DEMO_ID && (x.credentials.username === u || x.business.email.toLowerCase() === u));
    if (w && (await checkPassword(password, w.credentials))) {
      clearFails();
      setSession({ kind: 'client', workspaceId: w.id }, remember);
      return 'ok';
    }
  }
  noteFail();
  return lockedFor() ? 'locked' : 'wrong';
}

export async function signInAdmin(login: string, password: string, lang: Language, remember: boolean): Promise<SignInResult> {
  start();
  if (lockedFor()) return 'locked';
  const cred = state.adminCred || ADMIN_CREDENTIALS;
  if (login.trim().toLowerCase() === cred.username && (await checkPassword(password, cred))) {
    clearFails();
    ensureDemo(lang);
    setAdminKey(password);
    setSession({ kind: 'admin' }, remember);
    return 'ok';
  }
  noteFail();
  return lockedFor() ? 'locked' : 'wrong';
}

export async function setAdminPassword(current: string, next: string): Promise<boolean> {
  const cred = state.adminCred || ADMIN_CREDENTIALS;
  if (!(await checkPassword(current, cred))) return false;
  state = { ...state, adminCred: await makeCredentials(cred.username, next) };
  persist();
  return true;
}

/** Admin: open a client's area as they see it; the admin session stays underneath. */
export function viewAsClient(workspaceId: string | null) {
  if (!session || (session.kind !== 'admin' && !session.asAdmin)) return;
  setSession(workspaceId ? { kind: 'client', workspaceId, asAdmin: true } : { kind: 'admin' }, Boolean(localStorage.getItem(SESSION_KEY)));
}

/* ------------------------------------------------------------------ backup */

export function exportBackup(): string {
  return JSON.stringify({ format: 'brytech-account', version: 1, exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importBackup(text: string): boolean {
  try {
    const data = JSON.parse(text);
    if (data?.format !== 'brytech-account' || !Array.isArray(data.state?.workspaces)) return false;
    state = data.state as State;
    persist();
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ helpers used by both sides */

export function logActivity(w: Workspace, kind: Workspace['activity'][number]['kind'], text: string) {
  w.activity.unshift({ id: uid('ac'), at: new Date().toISOString(), kind, text });
  w.activity = w.activity.slice(0, 60);
}

export { DEMO_ID };
