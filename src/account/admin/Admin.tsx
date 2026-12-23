import React, { useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import { ArrowUpRight, Copy, Download, Inbox, KeyRound, LogOut, Menu, Plus, Search, Settings as Cog, Upload, Users, X, RefreshCw, MessageCircle, MessagesSquare } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { formatNis, LANGS, PARTS, COPY, type PartId } from '../../site/content';
import { href } from '../../site/lib';
import { Mark } from '../../site/fx/parts';
import type { T } from '../i18n';
import type { Workspace } from '../types';
import { addWorkspace, exportBackup, getAdminKey, importBackup, makeCredentials, setAdminPassword, signOut, usernameTaken, useAccount } from '../store';
import { generatePassword } from '../crypto';
import { newWorkspace } from '../seed';
import { accHref } from '../ctx';
import { invoiceTotal, overallProgress } from '../needs';
import { Avatar, Badge, Bar, Btn, Card, Empty, Field, Modal, Seg, relDay, toast } from '../ui';
import { PageHead } from '../client/common';
import { ClientDetail } from './ClientDetail';
import Leads from './Leads';

type Section = 'clients' | 'chats' | 'inbox' | 'console';

export default function Admin({ lang, t, sub, onLang }: { lang: Language; t: T; sub: string[]; onLang: (l: Language) => void }) {
  const { state } = useAccount();
  const [drawer, setDrawer] = useState(false);
  const section: Section = sub[0] === 'inbox' ? 'inbox' : sub[0] === 'console' ? 'console' : sub[0] === 'chats' ? 'chats' : 'clients';
  // new messages from the site chat, for the menu badge (needs the admin key of this tab)
  const [freshChats, setFreshChats] = useState(0);
  useEffect(() => {
    const k = getAdminKey();
    if (!k) return;
    fetch('/api/leads', { headers: { authorization: `Bearer ${k}` }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { leads?: { status: string }[] } | null) => setFreshChats(j?.leads ? j.leads.filter((l) => l.status === 'new').length : 0))
      .catch(() => {});
  }, [section]);
  const clientId = section === 'clients' ? sub[1] : undefined;
  const tab = sub[2];
  const client = clientId ? state.workspaces.find((w) => w.id === clientId) : undefined;
  const unread = state.workspaces.reduce((s, w) => s + w.messages.filter((x) => x.from === 'client' && !x.read).length + w.requests.filter((r) => r.status === 'new').length, 0);

  const nav: { id: Section; icon: React.ReactNode; label: string; count?: number }[] = [
    { id: 'clients', icon: <Users />, label: t('clients') },
    { id: 'chats', icon: <MessagesSquare />, label: t('chats'), count: freshChats },
    { id: 'inbox', icon: <Inbox />, label: t('inbox'), count: unread },
    { id: 'console', icon: <Cog />, label: t('adminSettings') },
  ];

  return (
    <div className="acc-app is-admin">
      <aside className={`acc-side acc-side--ink ${drawer ? 'is-open' : ''}`}>
        <div className="acc-side__top">
          <a className="acc-brand" href={href('home')} aria-label={t('toSite')}>
            <Mark size={30} />
            <span>BryTech</span>
          </a>
          <button type="button" className="acc-icon acc-side__close" onClick={() => setDrawer(false)} aria-label={t('close')}>
            <X />
          </button>
        </div>
        <p className="acc-side__label">( {t('adminNav')} )</p>
        <nav className="acc-nav" aria-label={t('menu')}>
          {nav.map((n) => (
            <a key={n.id} href={accHref(lang, 'admin', n.id === 'clients' ? '' : n.id)} className={`acc-nav__item ${section === n.id ? 'is-on' : ''}`} aria-current={section === n.id ? 'page' : undefined} onClick={() => setDrawer(false)}>
              {n.icon}
              <span>{n.label}</span>
              {n.count ? <b className="acc-nav__count num">{n.count}</b> : null}
            </a>
          ))}
        </nav>
        <div className="acc-side__foot">
          <select className="acc-lang" value={lang} onChange={(e) => onLang(e.target.value as Language)} aria-label={t('language')}>
            {LANGS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <a className="acc-side__link" href={href('home')}>
            <ArrowUpRight aria-hidden="true" />
            {t('toSite')}
          </a>
          <button type="button" className="acc-side__link" onClick={() => signOut()}>
            <LogOut aria-hidden="true" />
            {t('signOut')}
          </button>
        </div>
      </aside>
      {drawer && <div className="acc-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
      <div className="acc-main">
        <header className="acc-top acc-top--admin">
          <button type="button" className="acc-icon acc-top__menu" onClick={() => setDrawer(true)} aria-label={t('menu')}>
            <Menu />
          </button>
          <span className="acc-top__title">{t('adminTitle')}</span>
        </header>
        <main className="acc-page" id="main" tabIndex={-1}>
          <m.div key={`${section}-${clientId || ''}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
            {section === 'clients' && !client && <Clients lang={lang} t={t} list={state.workspaces} />}
            {section === 'clients' && client && <ClientDetail w={client} lang={lang} t={t} tab={tab} />}
            {section === 'chats' && <Leads lang={lang} t={t} />}
            {section === 'inbox' && <AdminInbox lang={lang} t={t} list={state.workspaces} />}
            {section === 'console' && <Console lang={lang} t={t} count={state.workspaces.length} />}
          </m.div>
        </main>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ clients */

function Clients({ lang, t, list }: { lang: Language; t: T; list: Workspace[] }) {
  const [q, setQ] = useState('');
  const [market, setMarket] = useState<'all' | Workspace['business']['market']>('all');
  const [creating, setCreating] = useState(false);
  const shown = list.filter((w) => (market === 'all' || w.business.market === market) && `${w.business.name} ${w.business.contact} ${w.business.city} ${w.credentials.username}`.toLowerCase().includes(q.trim().toLowerCase()));
  const due = list.reduce((s, w) => s + w.invoices.filter((i) => i.status !== 'paid').reduce((a, i) => a + invoiceTotal(i), 0), 0);
  const live = list.reduce((s, w) => s + w.products.filter((p) => p.status === 'live').length, 0);
  const unread = list.reduce((s, w) => s + w.messages.filter((x) => x.from === 'client' && !x.read).length, 0);

  return (
    <>
      <PageHead kicker={t('adminNav')} title={t('clients')} lead={t('clientsLead')}>
        <Btn kind="yellow" icon={<Plus aria-hidden="true" />} onClick={() => setCreating(true)}>
          {t('newClient')}
        </Btn>
      </PageHead>
      <div className="agrid agrid--4">
        <Card className="astat">
          <small>{t('clients')}</small>
          <b className="num">{list.length}</b>
        </Card>
        <Card className="astat">
          <small>{t('liveCount')}</small>
          <b className="num">{live}</b>
        </Card>
        <Card className={`astat ${due ? 'astat--due' : ''}`}>
          <small>{t('toPay')}</small>
          <b className="num">${due.toLocaleString('en-US')}</b>
        </Card>
        <Card className="astat">
          <small>{t('unread')}</small>
          <b className="num">{unread}</b>
        </Card>
      </div>
      <div className="atools">
        <label className="asearch">
          <Search aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchClients')} aria-label={t('searchClients')} />
        </label>
        <Seg
          label={t('market')}
          value={market}
          onChange={setMarket}
          options={[
            { id: 'all', label: t('all') },
            { id: 'Ukraine', label: t('mUkraine') },
            { id: 'Israel', label: t('mIsrael') },
            { id: 'Other', label: t('mOther') },
          ]}
        />
      </div>
      {shown.length === 0 ? (
        <Empty icon={<Users aria-hidden="true" />}>{t('noClients')}</Empty>
      ) : (
        <ul className="aclients">
          {shown.map((w, i) => {
            const toPay = w.invoices.filter((x) => x.status !== 'paid').reduce((s, x) => s + invoiceTotal(x), 0);
            const un = w.messages.filter((x) => x.from === 'client' && !x.read).length + w.requests.filter((r) => r.status === 'new').length;
            const p = overallProgress(w);
            return (
              <m.li key={w.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <a href={accHref(lang, 'admin', 'clients', w.id)} className="aclient">
                  <Avatar name={w.business.name} size={42} />
                  <span className="aclient__name">
                    <b>
                      {w.business.name} {w.demo && <Badge tone="info">{t('demo')}</Badge>}
                    </b>
                    <small>
                      {w.business.contact} · {w.business.city} · @{w.credentials.username}
                    </small>
                  </span>
                  <span className="aclient__prog">
                    <Bar value={p} tone={p === 100 ? 'ok' : 'ink'} />
                    <small className="num">{p}%</small>
                  </span>
                  <span className="aclient__due num">{toPay ? `$${toPay.toLocaleString('en-US')}` : '—'}</span>
                  <span className="aclient__last">{w.activity[0] ? relDay(w.activity[0].at, lang, t) : ''}</span>
                  {un > 0 ? <b className="aclient__un num">{un}</b> : <span />}
                </a>
              </m.li>
            );
          })}
        </ul>
      )}
      <NewClient open={creating} onClose={() => setCreating(false)} lang={lang} t={t} />
    </>
  );
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 16);

function NewClient({ open, onClose, lang, t }: { open: boolean; onClose: () => void; lang: Language; t: T }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [market, setMarket] = useState<Workspace['business']['market']>('Ukraine');
  const [parts, setParts] = useState<PartId[]>(['website', 'booking', 'crm']);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(() => generatePassword());
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<{ username: string; password: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const user = username || slug(name);
  const taken = user ? usernameTaken(user) : false;
  const c = COPY[lang];

  const reset = () => {
    setName('');
    setContact('');
    setEmail('');
    setPhone('');
    setCity('');
    setUsername('');
    setPassword(generatePassword());
    setTried(false);
    setDone(null);
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim() || !contact.trim() || !user || taken || password.length < 8 || !parts.length) return;
    setBusy(true);
    const credentials = await makeCredentials(user, password);
    addWorkspace(newWorkspace({ name: name.trim(), contact: contact.trim(), email: email.trim(), phone: phone.trim(), city: city.trim(), market, parts, credentials, lang }));
    setBusy(false);
    setDone({ username: user, password, name: name.trim() });
    toast(t('clientCreated'));
  };

  const loginUrl = `https://www.brytech.pro${accHref(lang)}`;
  const note = done ? `${done.name}\n${loginUrl}\n${t('username')}: ${done.username}\n${t('password')}: ${done.password}` : '';

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      title={t('newClient')}
      closeLabel={t('close')}
      wide
    >
      {done ? (
        <div className="adone">
          <p>{t('clientCreated')}</p>
          <pre className="adone__note">{note}</pre>
          <div className="arow">
            <Btn
              kind="ink"
              icon={<Copy aria-hidden="true" />}
              onClick={() => {
                navigator.clipboard?.writeText(note);
                toast(t('copied'));
              }}
            >
              {t('copy')}
            </Btn>
            <Btn kind="line" onClick={reset}>
              {t('newClient')}
            </Btn>
          </div>
        </div>
      ) : (
        <form className="aform aform--2" onSubmit={create} noValidate>
          <Field label={t('bizName')} error={tried && !name.trim() ? t('required') : null}>
            {(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} />}
          </Field>
          <Field label={t('contactName')} error={tried && !contact.trim() ? t('required') : null}>
            {(id) => <input id={id} value={contact} onChange={(e) => setContact(e.target.value)} />}
          </Field>
          <Field label={t('email')}>{(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
          <Field label={t('phone')}>{(id) => <input id={id} type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />}</Field>
          <Field label={t('city')}>{(id) => <input id={id} value={city} onChange={(e) => setCity(e.target.value)} />}</Field>
          <div className="afield">
            <span className="alabel">{t('market')}</span>
            <Seg
              label={t('market')}
              value={market}
              onChange={setMarket}
              options={[
                { id: 'Ukraine', label: t('mUkraine') },
                { id: 'Israel', label: t('mIsrael') },
                { id: 'Other', label: t('mOther') },
              ]}
            />
          </div>
          <fieldset className="aparts">
            <legend className="alabel">{t('parts')}</legend>
            {PARTS.map((p) => (
              <label key={p.id} className={`aparts__item ${parts.includes(p.id) ? 'is-on' : ''}`}>
                <input type="checkbox" checked={parts.includes(p.id)} onChange={() => setParts((x) => (x.includes(p.id) ? x.filter((k) => k !== p.id) : [...x, p.id]))} />
                <span>{c.parts[p.id].name}</span>
                <small className="num">{formatNis(p.price)}</small>
              </label>
            ))}
          </fieldset>
          <Field label={t('username')} error={taken ? t('loginError') : tried && !user ? t('required') : null}>
            {(id) => <input id={id} value={user} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))} autoCapitalize="none" />}
          </Field>
          <Field label={t('password')} error={tried && password.length < 8 ? t('pwShort') : null}>
            {(id) => (
              <div className="apw">
                <input id={id} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                <button type="button" onClick={() => setPassword(generatePassword())} aria-label={t('generate')} title={t('generate')}>
                  <RefreshCw aria-hidden="true" />
                </button>
              </div>
            )}
          </Field>
          <div className="aform__end">
            <Btn type="submit" kind="ink" size="lg" disabled={busy} icon={<KeyRound aria-hidden="true" />}>
              {t('createClient')}
            </Btn>
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ inbox */

function AdminInbox({ lang, t, list }: { lang: Language; t: T; list: Workspace[] }) {
  const items = useMemo(() => {
    const out: { id: string; w: Workspace; at: string; text: string; kind: 'message' | 'request'; fresh: boolean }[] = [];
    for (const w of list) {
      for (const x of w.messages) if (x.from === 'client') out.push({ id: `${w.id}-${x.id}`, w, at: x.at, text: x.text, kind: 'message', fresh: !x.read });
      for (const r of w.requests) out.push({ id: `${w.id}-${r.id}`, w, at: r.at, text: `${t(`rq_${r.type}` as 'rq_bug')}: ${r.title}`, kind: 'request', fresh: r.status === 'new' });
    }
    return out.sort((a, b) => Number(b.fresh) - Number(a.fresh) || b.at.localeCompare(a.at)).slice(0, 80);
  }, [list, t]);
  return (
    <>
      <PageHead kicker={t('adminNav')} title={t('inbox')} lead={t('inboxLead')} />
      {items.length === 0 ? (
        <Empty icon={<Inbox aria-hidden="true" />}>{t('noMessages')}</Empty>
      ) : (
        <ul className="ainbox">
          {items.map((it) => (
            <li key={it.id}>
              <a href={accHref(lang, 'admin', 'clients', it.w.id, it.kind === 'message' ? 'messages' : 'requests')} className={it.fresh ? 'is-fresh' : ''}>
                <Avatar name={it.w.business.name} size={36} />
                <span className="ainbox__main">
                  <b>{it.w.business.name}</b>
                  <span>{it.text}</span>
                </span>
                {it.kind === 'message' ? <MessageCircle aria-hidden="true" /> : <Inbox aria-hidden="true" />}
                <small>{relDay(it.at, lang, t)}</small>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ console */

function Console({ lang, t, count }: { lang: Language; t: T; count: number }) {
  const file = useRef<HTMLInputElement>(null);
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const download = () => {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `brytech-clients-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <>
      <PageHead kicker={t('adminNav')} title={t('adminSettings')} lead={t('consoleLead')} />
      <div className="agrid agrid--2">
        <Card title={t('backup')}>
          <p className="amuted">{t('dataNote')}</p>
          <p className="aprog__live">
            <b className="num">{count}</b> {t('clients')}
          </p>
          <div className="arow">
            <Btn kind="ink" icon={<Download aria-hidden="true" />} onClick={download}>
              {t('backup')}
            </Btn>
            <Btn kind="line" icon={<Upload aria-hidden="true" />} onClick={() => file.current?.click()}>
              {t('restore')}
            </Btn>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                toast(importBackup(await f.text()) ? t('restored') : t('restoreBad'));
                e.target.value = '';
              }}
            />
          </div>
        </Card>
        <Card title={t('adminPw')}>
          <form
            className="aform"
            onSubmit={async (e) => {
              e.preventDefault();
              setErr(null);
              if (nw.length < 8) return setErr(t('pwShort'));
              if (!(await setAdminPassword(cur, nw))) return setErr(t('pwWrong'));
              setCur('');
              setNw('');
              toast(t('pwChanged'));
            }}
          >
            <input type="text" autoComplete="username" value="admin" readOnly hidden />
            <Field label={t('currentPw')}>{(id) => <input id={id} type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />}</Field>
            <Field label={t('newPw')} error={err}>
              {(id, d) => <input id={id} type="password" autoComplete="new-password" value={nw} onChange={(e) => setNw(e.target.value)} aria-describedby={d} />}
            </Field>
            <Btn type="submit" kind="ink" icon={<KeyRound aria-hidden="true" />}>
              {t('changePw')}
            </Btn>
          </form>
        </Card>
      </div>

    </>
  );
}
