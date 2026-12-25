import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Copy, KeyRound, MessagesSquare, RefreshCw, Search, Send, Trash2 } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { copyText } from '../../site/lib';
import type { T } from '../i18n';
import { getAdminKey, setAdminKey } from '../store';
import { Avatar, Badge, Btn, Card, Empty, Field, Seg, fmtDate, fmtTime, relDay, toast } from '../ui';
import { PageHead } from '../client/common';
import { BLUEPRINT } from '../../site/blueprint/copy';

/*
  Chats: every message left in the site's blueprint chat, read from /api/leads (Upstash Redis on the server),
  with the visitor's whole conversation, a status, a private note and a one-tap way to write back.
*/

type Status = 'new' | 'talking' | 'won' | 'lost';
const STATUSES: Status[] = ['new', 'talking', 'won', 'lost'];
const TONE: Record<Status, 'warn' | 'info' | 'ok' | 'muted'> = { new: 'warn', talking: 'info', won: 'ok', lost: 'muted' };
const LANG_LABEL: Record<string, string> = { en: 'English', ru: 'Русский', uk: 'Українська', he: 'עברית' };

export interface Lead {
  key: string;
  id: string;
  lang: string;
  biz: string;
  pains: string[];
  parts: string[];
  total: number;
  days: number | string;
  /** missing on leads from before prices moved to shekels */
  cur?: 'ILS' | 'UAH' | 'USD';
  /** the visitor's own figures with their labels (leads since 24 Dec 2026) */
  numbers?: string[];
  visits: number;
  price: number;
  missed: number;
  loss: number;
  custom?: boolean;
  mode?: 'talk' | 'guided';
  transcript?: { role: 'me' | 'bot'; text: string }[];
  message: string;
  name: string;
  channel: string;
  channelId?: string;
  contact: string;
  time: string;
  page: string;
  status: Status;
  adminNote?: string;
  receivedAt: string;
}

type Problem = 'auth' | 'locked' | 'no_storage' | 'network' | null;

/** A link that opens a reply to the visitor in the channel they chose. */
export function replyLink(l: Pick<Lead, 'contact' | 'channel' | 'channelId' | 'name' | 'lang'>): string | null {
  const c = l.contact.trim();
  const ch = (l.channelId || l.channel || '').toLowerCase();
  const digits = c.replace(/[^\d]/g, '');
  if (/@/.test(c) && /\.[a-z]{2,}$/i.test(c)) return `mailto:${c}`;
  if (ch.includes('telegram') || ch.includes('телеграм') || ch.includes('טלגרם') || c.startsWith('@')) {
    if (c.startsWith('@') || /^[a-z][\w]{3,}$/i.test(c)) return `https://t.me/${c.replace(/^@/, '')}`;
    if (digits.length >= 8) return `https://t.me/+${digits}`;
  }
  if (ch.includes('whatsapp') && digits.length >= 8) return `https://wa.me/${digits}`;
  if (digits.length >= 7) return `tel:+${digits}`;
  return null;
}

export default function Leads({ lang, t }: { lang: Language; t: T }) {
  const [key, setKey] = useState(getAdminKey);
  const [pass, setPass] = useState('');
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [problem, setProblem] = useState<Problem>(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async (k: string) => {
    if (!k) return;
    setLoading(true);
    try {
      const r = await fetch('/api/leads', { headers: { authorization: `Bearer ${k}` }, cache: 'no-store' });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; reason?: string; leads?: Lead[] };
      if (r.ok && j.ok) {
        setLeads(j.leads || []);
        setProblem(null);
        setAdminKey(k);
        setKey(k);
      } else if (r.status === 401) {
        setProblem('auth');
        setAdminKey(null);
        setKey('');
      } else if (r.status === 429) setProblem('locked');
      else if (j.reason === 'no_storage') setProblem('no_storage');
      else setProblem('network');
    } catch {
      setProblem('network');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (key) load(key);
  }, [key, load]);

  const patch = async (l: Lead, change: { status?: Status; note?: string }) => {
    setLeads((xs) => xs && xs.map((x) => (x.key === l.key ? { ...x, ...(change.status ? { status: change.status } : {}), ...(change.note !== undefined ? { adminNote: change.note } : {}) } : x)));
    const r = await fetch('/api/leads', { method: 'PATCH', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ key: l.key, ...change }) }).catch(() => null);
    if (!r || !r.ok) toast(t('chatsError'));
    else if (change.note !== undefined) toast(t('saved'));
  };
  const remove = async (l: Lead) => {
    if (!window.confirm(t('ldDeleteQ'))) return;
    const r = await fetch(`/api/leads?key=${encodeURIComponent(l.key)}`, { method: 'DELETE', headers: { authorization: `Bearer ${key}` } }).catch(() => null);
    if (r && r.ok) {
      setLeads((xs) => xs && xs.filter((x) => x.key !== l.key));
      setOpen(null);
    } else toast(t('chatsError'));
  };

  const counts = useMemo(() => {
    const c: Record<Status, number> = { new: 0, talking: 0, won: 0, lost: 0 };
    (leads || []).forEach((l) => (c[l.status] = (c[l.status] || 0) + 1));
    return c;
  }, [leads]);
  const shown = (leads || []).filter((l) => (filter === 'all' || l.status === filter) && `${l.name} ${l.contact} ${l.biz} ${l.message}`.toLowerCase().includes(q.trim().toLowerCase()));
  const current = (leads || []).find((l) => l.key === open) || null;

  const head = (
    <PageHead kicker={t('adminNav')} title={t('chats')} lead={t('chatsLead')}>
      {key && (
        <Btn kind="line" icon={<RefreshCw aria-hidden="true" className={loading ? 'aspin' : ''} />} onClick={() => load(key)} disabled={loading}>
          {t('ldRefresh')}
        </Btn>
      )}
    </PageHead>
  );

  if (!key) {
    return (
      <>
        {head}
        <Card className="aunlock">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pass) load(pass);
            }}
          >
            <p className="amuted">{t('chatsUnlock')}</p>
            <Field label={t('password')} error={problem === 'auth' ? t('chatsWrong') : problem === 'locked' ? t('chatsLocked') : null}>
              {(id, d) => <input id={id} type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} aria-describedby={d} />}
            </Field>
            <Btn kind="yellow" type="submit" icon={<KeyRound aria-hidden="true" />} disabled={!pass || loading}>
              {t('chatsOpen')}
            </Btn>
          </form>
        </Card>
      </>
    );
  }

  return (
    <>
      {head}
      {problem === 'no_storage' && (
        <Card className="anotice">
          <p>{t('chatsNoStorage')}</p>
        </Card>
      )}
      {(problem === 'network' || problem === 'locked') && (
        <Card className="anotice">
          <p>{problem === 'locked' ? t('chatsLocked') : t('chatsError')}</p>
        </Card>
      )}
      {leads && (
        <>
          <div className="agrid agrid--4">
            <Card className="astat">
              <small>{t('chats')}</small>
              <b className="num">{leads.length}</b>
            </Card>
            {(['new', 'talking', 'won'] as Status[]).map((s) => (
              <Card key={s} className={`astat ${s === 'new' && counts.new ? 'astat--due' : ''}`}>
                <small>{t(`st_${s}`)}</small>
                <b className="num">{counts[s]}</b>
              </Card>
            ))}
          </div>
          <div className="atools">
            <label className="asearch">
              <Search aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
            </label>
            <Seg label={t('chats')} value={filter} onChange={setFilter} options={[{ id: 'all', label: t('ldAll') }, ...STATUSES.map((s) => ({ id: s, label: t(`st_${s}`) }))]} />
          </div>
          {leads.length === 0 ? (
            <Empty icon={<MessagesSquare aria-hidden="true" />}>{t('chatsEmpty')}</Empty>
          ) : (
            <div className={`aleads ${current ? 'has-open' : ''}`}>
              <ul className="aleads__list">
                {shown.map((l) => (
                  <li key={l.key}>
                    <button type="button" className={`aleads__item ${l.status === 'new' ? 'is-fresh' : ''} ${open === l.key ? 'is-on' : ''}`} onClick={() => setOpen(l.key)} aria-current={open === l.key ? 'true' : undefined}>
                      <Avatar name={l.name || l.contact || '?'} size={36} />
                      <span className="aleads__main">
                        <b dir="auto">{l.name || l.contact}</b>
                        <span dir="auto">{l.biz !== '—' ? `${l.biz} · ` : ''}{l.message}</span>
                      </span>
                      <span className="aleads__side">
                        <small>{relDay(l.receivedAt, lang, t)}</small>
                        <Badge tone={TONE[l.status]}>{t(`st_${l.status}`)}</Badge>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="aleads__pane">{current ? <LeadView key={current.key} l={current} lang={lang} t={t} onBack={() => setOpen(null)} onPatch={(c) => patch(current, c)} onDelete={() => remove(current)} /> : <Empty icon={<MessagesSquare aria-hidden="true" />}>{t('chatsPick')}</Empty>}</div>
            </div>
          )}
        </>
      )}
    </>
  );
}

function LeadView({ l, lang, t, onBack, onPatch, onDelete }: { l: Lead; lang: Language; t: T; onBack: () => void; onPatch: (c: { status?: Status; note?: string }) => void; onDelete: () => void }) {
  const [note, setNote] = useState(l.adminNote || '');
  const link = replyLink(l);
  const talk = (l.transcript || []).filter((m) => m.text);
  const sum = (n: number) => `${l.cur === 'ILS' ? '₪' : l.cur === 'UAH' ? '₴' : '$'}${Math.round(n).toLocaleString('en-US')}`;
  return (
    <Card className="alead">
      <button type="button" className="aback aleads__back" onClick={onBack}>
        <ArrowLeft className="flip" aria-hidden="true" />
        {t('chats')}
      </button>
      <header className="alead__head">
        <Avatar name={l.name || l.contact || '?'} size={44} />
        <div>
          <h2 dir="auto">{l.name || l.contact}</h2>
          <p className="amuted">
            <span dir="ltr">{l.contact}</span> · {l.channel} · {fmtDate(l.receivedAt, lang)} {fmtTime(l.receivedAt, lang)}
          </p>
        </div>
        <span className="alead__id num">{l.id}</span>
      </header>
      <div className="arow">
        {link && (
          <a className="ab ab--yellow" href={link} target="_blank" rel="noopener noreferrer">
            <Send aria-hidden="true" />
            <span>{t('ldWrite')}</span>
          </a>
        )}
        <Btn
          kind="line"
          icon={<Copy aria-hidden="true" />}
          onClick={async () => {
            await copyText(l.contact);
            toast(t('ldCopied'));
          }}
        >
          {t('ldCopy')}
        </Btn>
      </div>
      <Seg label={t('status')} value={l.status} onChange={(s) => onPatch({ status: s })} options={STATUSES.map((s) => ({ id: s, label: t(`st_${s}`) }))} />

      <dl className="alead__facts">
        {l.biz && l.biz !== '—' && (
          <div>
            <dt>{t('ldBusiness')}</dt>
            <dd dir="auto">{l.biz}</dd>
          </div>
        )}
        {(l.parts.length > 0 || l.custom) && (
          <div>
            <dt>{t('ldParts')}</dt>
            <dd dir="auto">{[...l.parts, ...(l.custom ? [t('ldCustom')] : [])].join(', ')}</dd>
          </div>
        )}
        {l.total > 0 && (
          <div>
            <dt>{t('ldEstimate')}</dt>
            <dd className="num">
              {sum(l.total)} · {l.days} {BLUEPRINT[lang].days}
            </dd>
          </div>
        )}
        {l.time && (
          <div>
            <dt>{t('ldBestTime')}</dt>
            <dd dir="auto">{l.time}</dd>
          </div>
        )}
        <div>
          <dt>{t('ldLang')}</dt>
          <dd>{LANG_LABEL[l.lang] || l.lang}</dd>
        </div>
        {l.numbers && l.numbers.length > 0 && (
          <div>
            <dt>{t('ldNumbers')}</dt>
            <dd dir="auto">{l.numbers.join(' · ')}</dd>
          </div>
        )}
        {l.mode !== 'talk' && l.visits > 0 && (
          <div>
            <dt>{t('ldVisits')}</dt>
            <dd className="num">
              {l.visits} · {sum(l.price)} · {l.missed}
            </dd>
          </div>
        )}
      </dl>

      <h3 className="alead__h">{t('ldMessage')}</h3>
      <p className="alead__msg" dir="auto">
        {l.message}
      </p>

      {talk.length > 0 ? (
        <>
          <h3 className="alead__h">{t('ldTalk')}</h3>
          <div className="alead__talk">
            {talk.map((m, i) => (
              <div key={i} className={`amsg ${m.role === 'bot' ? 'amsg--me' : ''}`}>
                {m.role === 'me' && <Avatar name={l.name || l.contact || '?'} size={28} />}
                <div className="amsg__bubble">
                  {m.role === 'bot' && <small className="amsg__name">BryTech</small>}
                  <p dir="auto">{m.text}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        l.pains.length > 0 && (
          <>
            <h3 className="alead__h">{t('ldGuided')}</h3>
            <ul className="alead__pains">
              {l.pains.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )
      )}

      <Field label={t('ldNote')}>{(id) => <textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />}</Field>
      <div className="arow alead__foot">
        <Btn kind="ink" onClick={() => onPatch({ note })} disabled={note === (l.adminNote || '')}>
          {t('save')}
        </Btn>
        <Btn kind="danger" icon={<Trash2 aria-hidden="true" />} onClick={onDelete}>
          {t('ldDelete')}
        </Btn>
      </div>
    </Card>
  );
}
