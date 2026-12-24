import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider, browserLocalPersistence, browserSessionPersistence, connectAuthEmulator, createUserWithEmailAndPassword, getAuth, reauthenticateWithCredential,
  setPersistence, signInWithEmailAndPassword, signOut, updatePassword, type User,
} from 'firebase/auth';
import { Bytes, addDoc, collection, connectFirestoreEmulator, doc, getDoc, getFirestore, onSnapshot, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import type { Area, AreaAsk, AreaFile, AreaNote, Invite } from './types';
import { OFF, dropInvite, getCloud, setCloud, setFlag } from './cloud';
import { loginKey } from './cloudView';

/*
  The client area's side of the CRM database (Firebase project brytech-crm). The key only names the project; what a
  client may read and write is decided by the CRM's firestore.rules: their own area, their files, their conversation.
*/
const app = initializeApp({ apiKey: 'AIzaSyBKSkPL3ggVYvgDk4guODCVjbNhCZd_i40', authDomain: 'brytech-crm.firebaseapp.com', projectId: 'brytech-crm', appId: '1:94934582745:web:df1a28c9087a1955d2c5c8' }, 'area');
const auth = getAuth(app);
const db = getFirestore(app);
if (import.meta.env.DEV && import.meta.env.VITE_EMU) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const code = (e: unknown) => String((e as { code?: string })?.code || '');
const READ = (id: string) => `brytech.area.read.${id}`;

/* ------------------------------------------------------------------ live data */

let stops: (() => void)[] = [];
function stop() {
  stops.forEach((f) => f());
  stops = [];
}
const closed = () => {
  stop();
  setCloud({ ...OFF, status: 'closed' });
};

async function watch(user: User) {
  stop();
  setCloud({ ...OFF, status: 'loading' });
  const own = await getDoc(doc(db, 'owners', user.uid));
  const id = own.exists() ? String(own.data().id) : '';
  if (!id) return closed();
  let readAt = 0;
  try {
    readAt = Number(localStorage.getItem(READ(id))) || 0;
  } catch {
    /* ignore */
  }
  setCloud({ id, readAt });
  let talk = '';
  let first = true;
  stops.push(
    onSnapshot(
      doc(db, 'areas', id),
      (s) => {
        const area = s.exists() ? (s.data() as Area) : null;
        setCloud({ area, status: area ? 'ready' : 'wait' });
        if (first) {
          first = false;
          updateDoc(doc(db, 'access', id), { lastAt: Date.now() }).catch(() => {});
        }
        if (area?.talk && area.talk !== talk) {
          talk = area.talk;
          stops.push(onSnapshot(collection(db, 'pub', talk, 'notes'), (n) => setCloud({ notes: n.docs.map((d) => ({ ...(d.data() as AreaNote), id: d.id })).sort((a, b) => a.at - b.at) }), () => {}));
        }
      },
      closed,
    ),
    onSnapshot(collection(db, 'areas', id, 'asks'), (s) => setCloud({ asks: s.docs.map((d) => ({ ...(d.data() as AreaAsk), id: d.id })) }), () => {}),
    onSnapshot(query(collection(db, 'leads', id, 'files'), where('share', '==', true)), (s) => setCloud({ files: s.docs.map((d) => ({ ...(d.data() as AreaFile), id: d.id })).sort((a, b) => b.at - a.at) }), () => {}),
  );
}
const open = (user: User) => watch(user).catch(() => setCloud({ status: 'broken' }));

/** a visit after an earlier sign-in on this device */
export async function resume() {
  await auth.authStateReady();
  if (auth.currentUser) return open(auth.currentUser);
  setFlag(false);
  setCloud(OFF);
}

/* ------------------------------------------------------------------ signing in */

export type CloudSignIn = 'ok' | 'wrong' | 'many' | 'net';
const why = (e: unknown): CloudSignIn => (code(e) === 'auth/too-many-requests' ? 'many' : /invalid|wrong|not-found|disabled/.test(code(e)) ? 'wrong' : 'net');

export async function signIn(login: string, password: string, remember: boolean): Promise<CloudSignIn> {
  try {
    const key = await loginKey(login);
    const at = key ? await getDoc(doc(db, 'logins', key)) : null;
    if (!at?.exists()) return 'wrong';
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const { user } = await signInWithEmailAndPassword(auth, String(at.data().mail), password);
    setFlag(true, remember);
    void open(user);
    return 'ok';
  } catch (e) {
    return why(e);
  }
}

export async function leave() {
  stop();
  setFlag(false);
  setCloud(OFF);
  await signOut(auth).catch(() => {});
}

/** the invitation behind a link; null when it was used, replaced or is out of date */
export async function readInvite(token: string): Promise<Invite | null> {
  try {
    const s = await getDoc(doc(db, 'invites', token));
    return s.exists() ? (s.data() as Invite) : null;
  } catch (e) {
    if (code(e) === 'permission-denied') return null;
    throw e;
  }
}

/** The client chose a password: make the account and take the access, all at once. */
export async function claim(token: string, inv: Invite, password: string): Promise<'ok' | 'used' | 'net'> {
  try {
    await setPersistence(auth, browserLocalPersistence);
    let user: User;
    try {
      user = (await createUserWithEmailAndPassword(auth, inv.mail, password)).user;
    } catch (e) {
      // the account was made but the connection dropped before the next step: carry on from there
      if (code(e) !== 'auth/email-already-in-use') throw e;
      user = (await signInWithEmailAndPassword(auth, inv.mail, password)).user;
    }
    const at = Date.now();
    const b = writeBatch(db);
    b.update(doc(db, 'access', inv.id), { uid: user.uid, mail: inv.mail, next: '', claimedAt: at, lastAt: at });
    b.set(doc(db, 'owners', user.uid), { id: inv.id, at });
    for (const k of inv.keys) b.set(doc(db, 'logins', k), { mail: inv.mail, id: inv.id, at });
    b.delete(doc(db, 'invites', token));
    await b.commit();
    dropInvite();
    setFlag(true, true);
    void open(user);
    return 'ok';
  } catch (e) {
    return code(e) === 'permission-denied' || why(e) === 'wrong' ? 'used' : 'net';
  }
}

export async function changePassword(current: string, next: string): Promise<CloudSignIn> {
  try {
    const u = auth.currentUser!;
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, current));
    await updatePassword(u, next);
    return 'ok';
  } catch (e) {
    return why(e);
  }
}

/* ------------------------------------------------------------------ what the client does */

export type NewAsk = Partial<Pick<AreaAsk, 'title' | 'body' | 'kind' | 'urgent' | 'part' | 'when'>> & { type: AreaAsk['type'] };
const askDoc = (a: NewAsk) => ({ ...a, title: (a.title || '').slice(0, 200), body: (a.body || '').slice(0, 2000), at: Date.now(), state: 'new' });
const asksCol = () => collection(db, 'areas', getCloud().id, 'asks');

export const ask = async (a: NewAsk) => void (await addDoc(asksCol(), askDoc(a)));
export const cancelMeet = (id: string) => updateDoc(doc(asksCol(), id), { state: 'cancel' });
export async function send(text: string) {
  const talk = getCloud().area?.talk;
  if (!talk) throw new Error('no conversation yet');
  await addDoc(collection(db, 'pub', talk, 'notes'), { me: false, text: text.slice(0, 1000), at: Date.now(), seen: false });
}
export function markRead() {
  const { id, notes, readAt } = getCloud();
  const last = notes.reduce((m, n) => (n.me ? Math.max(m, n.at) : m), 0);
  if (last <= readAt) return;
  try {
    localStorage.setItem(READ(id), String(last));
  } catch {
    /* ignore */
  }
  setCloud({ readAt: last });
}

// a file is kept in pieces, because one database document holds at most 1 MB
const PIECE = 9e5;
export const MAX_UPLOAD = 5e6;
export async function upload(f: File) {
  const data = new Uint8Array(await f.arrayBuffer());
  const parts = Math.max(1, Math.ceil(data.length / PIECE));
  const ref = doc(collection(db, 'leads', getCloud().id, 'files'));
  const b = writeBatch(db);
  b.set(ref, { name: f.name.slice(0, 200), size: data.length, parts, mime: (f.type || '').slice(0, 100), by: 'client', at: Date.now(), share: true });
  for (let n = 0; n < parts; n++) b.set(doc(ref, 'parts', String(n)), { data: Bytes.fromUint8Array(data.slice(n * PIECE, (n + 1) * PIECE)) });
  b.set(doc(asksCol()), askDoc({ type: 'file', title: f.name }));
  await b.commit();
}
export async function download(id: string) {
  const { files, id: lead } = getCloud();
  const f = files.find((x) => x.id === id);
  if (!f) throw new Error('no file');
  const docs = await Promise.all(Array.from({ length: f.parts }, (_, n) => getDoc(doc(db, 'leads', lead, 'files', id, 'parts', String(n)))));
  // always a download, never opened as a page of this site
  const url = URL.createObjectURL(new Blob(docs.map((d) => (d.data()!.data as Bytes).toUint8Array() as Uint8Array<ArrayBuffer>)));
  Object.assign(document.createElement('a'), { href: url, download: f.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
