import type { Language } from '../i18n/translations';
import type { T } from './i18n';
import type { Activity, Area, AreaAsk, AreaFile, AreaNote, AreaStep, ClientRequest, Doc, Milestone, Product, Workspace } from './types';

/*
  A client's area as the CRM keeps it (areas/{lead}), turned into the workspace the client pages draw.
  Nothing here is stored: the CRM is the source, this is only a view of it.
*/

export const AREA_STEPS: AreaStep[] = ['brief', 'build', 'check', 'live'];
export const STEP_PCT: Record<AreaStep, number> = { brief: 10, build: 50, check: 85, live: 100 };
const STATUS = { brief: 'planned', build: 'building', check: 'review', live: 'live' } as const;
const PARTS = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'] as const;
const iso = (ms: number) => new Date(ms).toISOString();
const size = (n: number) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`);

/** a phone as digits with the country code: the same as in the CRM (src/area.ts) and its service (area.js) */
export function normPhone(v: string) {
  let d = v.replace(/\D/g, '').replace(/^00/, '');
  if (d.startsWith('9720')) d = '972' + d.slice(4);
  else if (d.startsWith('0')) d = '972' + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = '972' + d;
  return d.length >= 10 && d.length <= 15 ? d : '';
}
/** the name of the logins/{key} document for what the client typed; '' when it is neither a phone nor an email */
export async function loginKey(v: string) {
  const m = v.trim().toLowerCase();
  const s = m.includes('@') ? `m:${m}` : normPhone(v) && `p:${normPhone(v)}`;
  if (!s) return '';
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** the client's last answer since the work was last put up for approval */
export function answerOf(a: Area, asks: AreaAsk[]): AreaAsk | undefined {
  const since = a.times.check || 0;
  return asks.filter((x) => (x.type === 'approve' || x.type === 'changes') && x.at >= since).sort((x, y) => y.at - x.at)[0];
}

export interface AreaData { id: string; area: Area; notes: AreaNote[]; asks: AreaAsk[]; files: AreaFile[]; readAt: number }

export function toWorkspace({ id, area: a, notes, asks, files, readAt }: AreaData, lang: Language, t: T, team: Workspace['team']): Workspace {
  const at = AREA_STEPS.indexOf(a.step), stepName = (s: AreaStep) => t(`step_${s}`);
  const products: Product[] = a.items.map((i, k) => ({
    id: `it${k}`, part: (PARTS as readonly string[]).includes(i.part) ? (i.part as Product['part']) : 'website', name: i.name,
    address: '', status: STATUS[a.step], progress: STEP_PCT[a.step], phase: stepName(a.step), metricLabel: '', metric: [], uptime: 0, lastDeploy: a.times.live ? iso(a.times.live) : '',
  }));
  const ans = answerOf(a, asks);
  const milestones: Milestone[] = AREA_STEPS.map((s, i) => ({
    id: s, productId: '', title: stepName(s), body: t(`stepBody_${s}`), due: s === 'live' && a.due ? `${a.due}T12:00:00` : '',
    status: i < at || a.step === 'live' ? 'done' : i > at ? 'next' : s === 'check' ? 'review' : 'now',
    ...(a.live && (s === 'check' ? a.step === 'check' : s === 'live' && a.step === 'live') ? { link: a.live } : {}),
    ...(s === 'check' && ans ? { answer: { kind: ans.type === 'approve' ? 'approved' : 'changes', note: ans.body, at: iso(ans.at) } as const } : {}),
  }));
  const docs: Doc[] = files.map((f) => ({ id: f.id, title: f.name, kind: 'file', status: f.by === 'client' ? 'uploaded' : 'ready', size: size(f.size), at: iso(f.at), from: f.by === 'client' ? 'client' : 'team', summary: '' }));
  const q = a.quote;
  if (q && (q.signed || !q.over)) docs.push({ id: 'quote', title: t('quoteDoc'), kind: 'contract', status: q.signed ? 'signed' : 'to_sign', size: nis(q.total), at: iso(q.at || a.since), from: 'team', summary: '', href: `https://crm.brytech.pro/q/${q.token}`, ...(q.signed ? { signedBy: q.by, signedAt: iso(q.signAt || q.at) } : {}) });
  const requests: ClientRequest[] = asks.filter((x) => (x.type === 'request' || x.type === 'changes') && x.state !== 'cancelled').sort((x, y) => y.at - x.at)
    .map((x) => ({ id: x.id, title: x.title || stepName('check'), body: x.body, type: x.kind || 'change', urgent: !!x.urgent, productId: '', status: x.state === 'done' ? 'done' : x.state === 'planned' ? 'progress' : 'new', at: iso(x.at) }));
  const act: (Omit<Activity, 'id' | 'at'> & { ms: number })[] = [
    ...AREA_STEPS.filter((s) => a.times[s]).map((s) => ({ ms: a.times[s]!, kind: 'milestone' as const, text: stepName(s) })),
    ...a.payments.map((p) => ({ ms: p.at, kind: 'invoice' as const, text: t('payGot', { x: nis(p.amount) }) })),
    ...files.map((f) => ({ ms: f.at, kind: 'doc' as const, text: f.name })),
    ...asks.filter((x) => x.type !== 'file').map((x) => ({ ms: x.at, kind: x.type === 'meet' ? ('meeting' as const) : ('request' as const), text: x.type === 'approve' ? t('approve') : x.type === 'changes' ? t('requestChanges') : x.type === 'meet' ? `${t('bookCall')}${x.title ? `: ${x.title}` : ''}` : x.title })),
    ...(q?.signed ? [{ ms: q.signAt || q.at, kind: 'doc' as const, text: `${t('ds_signed')}: ${t('quoteDoc')}` }] : []),
  ];
  const who = (by?: string) => (by === 'danil' ? team[1]?.name : by === 'boris' ? team[0]?.name : '') || 'BryTech';
  return {
    id, cloud: a, createdAt: iso(a.since || 0), lang, credentials: { username: a.phone || a.email, hash: '', salt: '' },
    business: { name: a.name, contact: a.contact || a.name, email: a.email, phone: a.phone, city: a.city, market: 'Israel', plan: '' },
    team, products, milestones, docs, invoices: [], requests,
    messages: notes.map((n) => ({ id: n.id, from: n.me ? 'team' : 'client', name: n.me ? who(n.by) : a.contact || a.name, text: n.text, at: iso(n.at), read: n.me ? n.at <= readAt : false })),
    meetings: asks.filter((x) => x.type === 'meet' && x.when).map((x) => ({ id: x.id, at: iso(x.when!), minutes: 30, topic: x.title || t('bookCall'), status: x.state === 'cancel' || x.state === 'cancelled' ? 'cancelled' : 'booked' })),
    activity: act.sort((x, y) => y.ms - x.ms).slice(0, 60).map(({ ms, ...x }, i) => ({ ...x, id: `ac${i}`, at: iso(ms) })),
    checklist: (['logo', 'photos', 'services', 'hours', 'texts'] as const).map((k) => ({ id: k, label: t(`need_${k}`), done: !a.need.includes(k) })),
    settings: { currency: 'ILS', notifyEmail: false, notifyMessenger: false },
  };
}
/** whole shekels, as the CRM keeps them */
export const nis = (n: number) => `₪${Math.round(n || 0).toLocaleString('en-US')}`;
