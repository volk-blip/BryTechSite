import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'motion/react';
import {
  Bell,
  CalendarDays,
  CreditCard,
  FileText,
  Inbox,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Milestone,
  Search,
  Settings as Cog,
  ShieldCheck,
  SquareStack,
  X,
  ArrowUpRight,
  Users,
} from 'lucide-react';
import type { Language } from '../i18n/translations';
import { LANGS } from '../site/content';
import { href } from '../site/lib';
import { Mark } from '../site/fx/parts';
import { makeT, type T } from './i18n';
import { getWorkspace, signOut, updateWorkspace, useAccount, viewAsClient } from './store';
import { CLIENT_PAGES, Ctx, accGo, accHref, subPath, type ClientPage } from './ctx';
import { Avatar, Btn, Modal, Toasts, relDay, toast } from './ui';
import { needs } from './needs';
import { Login } from './Login';
import { fire, takeInvite, useCloud, type CloudState } from './cloud';
import { toWorkspace } from './cloudView';
import { TEAM } from './seed';
import { CONTACTS } from '../site/content';
import type { Workspace } from './types';
import './account.css';

const Overview = lazy(() => import('./client/Overview'));
const Project = lazy(() => import('./client/Project'));
const Systems = lazy(() => import('./client/Systems'));
const Requests = lazy(() => import('./client/Requests'));
const Messages = lazy(() => import('./client/Messages'));
const Documents = lazy(() => import('./client/Documents'));
const Billing = lazy(() => import('./client/Billing'));
const Meetings = lazy(() => import('./client/Meetings'));
const Settings = lazy(() => import('./client/Settings'));
const Admin = lazy(() => import('./admin/Admin'));

function useSubPath() {
  const [p, setP] = useState<string[]>(() => subPath());
  useEffect(() => {
    const f = () => setP(subPath());
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);
  return p;
}

export default function Account({ lang, admin, onLang }: { lang: Language; admin: boolean; onLang: (l: Language) => void }) {
  const t = useMemo(() => makeT(lang), [lang]);
  const { session } = useAccount();
  const cloud = useCloud();
  const sub = useSubPath();
  const dir = lang === 'he' ? 'rtl' : 'ltr';

  // an admin who lands on /account goes to the console
  useEffect(() => {
    if (session?.kind === 'admin' && !admin) accGo(lang, 'admin');
  }, [session, admin, lang]);

  let body: React.ReactNode;
  if (!admin && takeInvite()) {
    // a link to choose a password comes before whoever is signed in here
    body = <Login lang={lang} t={t} mode="client" onLang={onLang} />;
  } else if (!session && !admin && cloud.status !== 'off') {
    body = <CloudArea c={cloud} lang={lang} t={t} page={(CLIENT_PAGES as string[]).includes(sub[0]) ? (sub[0] as ClientPage) : 'overview'} onLang={onLang} />;
  } else if (!session || (admin && session.kind === 'client' && !session.asAdmin)) {
    body = <Login lang={lang} t={t} mode={admin ? 'admin' : 'client'} onLang={onLang} />;
  } else if (session.kind === 'admin') {
    body = (
      <Suspense fallback={<div className="acc-boot" />}>
        <Admin lang={lang} t={t} sub={admin ? sub.slice(1) : []} onLang={onLang} />
      </Suspense>
    );
  } else {
    const w = getWorkspace(session.workspaceId);
    if (!w) {
      signOut();
      return null;
    }
    const page = (CLIENT_PAGES as string[]).includes(sub[0]) ? (sub[0] as ClientPage) : 'overview';
    body = <ClientShell w={w} lang={lang} t={t} page={page} asAdmin={Boolean(session.asAdmin)} onLang={onLang} />;
  }

  return (
    <LazyMotion features={domAnimation}>
      <div className="acc" dir={dir} lang={lang}>
        {body}
        <Toasts />
      </div>
    </LazyMotion>
  );
}

/* ------------------------------------------------------------------ a real client */

/** The signed-in client's area from the CRM, or why it is not on screen yet. */
function CloudArea({ c, lang, t, page, onLang }: { c: CloudState; lang: Language; t: T; page: ClientPage; onLang: (l: Language) => void }) {
  const [api, setApi] = useState<typeof import('./cloudFire') | null>(null);
  useEffect(() => {
    fire().then(setApi, () => {});
  }, []);
  const w = useMemo(() => (c.area ? toWorkspace({ id: c.id, area: c.area, notes: c.notes, asks: c.asks, files: c.files, readAt: c.readAt }, lang, t, TEAM[lang]) : null), [c, lang, t]);
  if (c.status === 'ready' && w && api) return <ClientShell w={w} cloud={api} lang={lang} t={t} page={page} asAdmin={false} onLang={onLang} />;
  const stuck = c.status === 'closed' || c.status === 'broken';
  return (
    <main className="acc-state" id="main">
      <Mark size={44} />
      <p role="status">{t(c.status === 'closed' ? 'areaClosed' : c.status === 'broken' ? 'netError' : c.status === 'wait' ? 'areaWait' : 'areaLoading')}</p>
      {stuck && (
        <div className="arow">
          {c.status === 'broken' ? (
            <Btn kind="yellow" onClick={() => window.location.reload()}>{t('tryAgain')}</Btn>
          ) : (
            <a className="ab ab--yellow" href={`https://wa.me/${CONTACTS.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
              <span>{t('writeWa')}</span>
            </a>
          )}
          <Btn kind="line" onClick={() => fire().then((f) => f.leave())}>{t('signOut')}</Btn>
        </div>
      )}
    </main>
  );
}

/* ------------------------------------------------------------------ client shell */

const NAV: { id: ClientPage; icon: React.ReactNode }[] = [
  { id: 'overview', icon: <LayoutGrid /> },
  { id: 'project', icon: <Milestone /> },
  { id: 'systems', icon: <SquareStack /> },
  { id: 'requests', icon: <Inbox /> },
  { id: 'messages', icon: <MessageCircle /> },
  { id: 'documents', icon: <FileText /> },
  { id: 'billing', icon: <CreditCard /> },
  { id: 'meetings', icon: <CalendarDays /> },
  { id: 'settings', icon: <Cog /> },
];
const TABS: ClientPage[] = ['overview', 'project', 'messages', 'documents', 'billing'];

function ClientShell({ w, cloud = null, lang, t, page, asAdmin, onLang }: { w: Workspace; cloud?: typeof import('./cloudFire') | null; lang: Language; t: T; page: ClientPage; asAdmin: boolean; onLang: (l: Language) => void }) {
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [bell, setBell] = useState(false);
  const update = useCallback((fn: (x: Workspace) => Workspace | void) => updateWorkspace(w.id, fn), [w.id]);
  const go = useCallback(
    (p: ClientPage, hash?: string) => {
      setDrawer(false);
      setPalette(false);
      setBell(false);
      accGo(lang, p === 'overview' ? '' : p);
      if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
    },
    [lang],
  );
  const save = useCallback(
    (p: Promise<unknown>, ok?: string) =>
      p.then(
        () => {
          if (ok) toast(ok);
          return true;
        },
        () => {
          toast(t('saveFailed'));
          return false;
        },
      ),
    [t],
  );
  const leave = () => (cloud ? void cloud.leave() : signOut());
  const ctx = useMemo(() => ({ w, lang, t, update, go, asAdmin, cloud, save }), [w, lang, t, update, go, asAdmin, cloud, save]);
  const items = needs(w, t);
  const unread = w.messages.filter((x) => x.from !== 'client' && !x.read).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const count = (id: ClientPage) => (id === 'messages' ? unread : id === 'documents' ? w.docs.filter((d) => d.status === 'to_sign').length : id === 'billing' ? w.invoices.filter((i) => i.status !== 'paid').length : id === 'project' ? w.milestones.filter((x) => x.status === 'review' && !x.answer).length : 0);

  const side = (
    <nav className="acc-nav" aria-label={t('menu')}>
      {NAV.map((n) => {
        const c = count(n.id);
        return (
          <a
            key={n.id}
            href={accHref(lang, n.id === 'overview' ? '' : n.id)}
            className={`acc-nav__item ${page === n.id ? 'is-on' : ''}`}
            aria-current={page === n.id ? 'page' : undefined}
            onClick={() => setDrawer(false)}
          >
            {n.icon}
            <span>{t(n.id)}</span>
            {c > 0 && <b className="acc-nav__count num">{c}</b>}
          </a>
        );
      })}
    </nav>
  );

  return (
    <Ctx.Provider value={ctx}>
      {asAdmin && (
        <div className="acc-viewas">
          <ShieldCheck aria-hidden="true" />
          <span>{t('viewingAs', { x: w.business.name })}</span>
          <button
            type="button"
            onClick={() => {
              viewAsClient(null);
              accGo(lang, 'admin', 'clients', w.id);
            }}
          >
            {t('backToAdmin')}
          </button>
        </div>
      )}
      <div className={`acc-app ${asAdmin ? 'has-viewas' : ''}`}>
        <aside className={`acc-side ${drawer ? 'is-open' : ''}`}>
          <div className="acc-side__top">
            <a className="acc-brand" href={href('home')} aria-label={t('toSite')}>
              <Mark size={30} />
              <span>BryTech</span>
            </a>
            <button type="button" className="acc-icon acc-side__close" onClick={() => setDrawer(false)} aria-label={t('close')}>
              <X />
            </button>
          </div>
          <div className="acc-ws">
            <Avatar name={w.business.name} size={40} tone={0} />
            <div>
              <b>{w.business.name}</b>
              <small>{w.business.city}</small>
            </div>
            {w.demo && <span className="acc-ws__demo">{t('demo')}</span>}
          </div>
          {side}
          <div className="acc-side__foot">
            <label className="acc-lang">
              <span className="sr-only">{t('language')}</span>
              <select value={lang} onChange={(e) => onLang(e.target.value as Language)} aria-label={t('language')}>
                {LANGS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <a className="acc-side__link" href={href('home')}>
              <ArrowUpRight aria-hidden="true" />
              {t('toSite')}
            </a>
            {!asAdmin && (
              <button type="button" className="acc-side__link" onClick={leave}>
                <LogOut aria-hidden="true" />
                {t('signOut')}
              </button>
            )}
          </div>
        </aside>
        {drawer && <div className="acc-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}

        <div className="acc-main">
          <header className="acc-top">
            <button type="button" className="acc-icon acc-top__menu" onClick={() => setDrawer(true)} aria-label={t('menu')}>
              <Menu />
            </button>
            <button type="button" className="acc-search" onClick={() => setPalette(true)}>
              <Search aria-hidden="true" />
              <span>{t('palette')}</span>
              <kbd>Ctrl K</kbd>
            </button>
            <div className="acc-top__right">
              <div className="acc-bell">
                <button type="button" className="acc-icon" onClick={() => setBell((v) => !v)} aria-expanded={bell} aria-label={t('notifications')}>
                  <Bell />
                  {items.length > 0 && <b className="acc-bell__dot num">{items.length}</b>}
                </button>
                <AnimatePresence>
                  {bell && (
                    <m.div className="acc-pop" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.18 }}>
                      <p className="acc-pop__title">{t('notifications')}</p>
                      {items.length === 0 && <p className="acc-pop__empty">{t('noNotifications')}</p>}
                      {items.map((it) => (
                        <button key={it.id} type="button" className="acc-pop__item" onClick={() => go(it.page, it.anchor)}>
                          {it.icon}
                          <span>{it.text}</span>
                          {it.when && <small>{relDay(it.when, lang, t)}</small>}
                        </button>
                      ))}
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
              <a className="acc-me" href={accHref(lang, 'settings')} aria-label={t('settings')}>
                <Avatar name={w.business.contact} size={36} tone={1} />
                <span>{w.business.contact.split(' ')[0]}</span>
              </a>
            </div>
          </header>

          <main className="acc-page" id="main" tabIndex={-1}>
            <AnimatePresence mode="wait">
              <m.div key={page} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
                <Suspense fallback={<div className="acc-loading" />}>
                  {page === 'overview' && <Overview />}
                  {page === 'project' && <Project />}
                  {page === 'systems' && <Systems />}
                  {page === 'requests' && <Requests />}
                  {page === 'messages' && <Messages />}
                  {page === 'documents' && <Documents />}
                  {page === 'billing' && <Billing />}
                  {page === 'meetings' && <Meetings />}
                  {page === 'settings' && <Settings />}
                </Suspense>
              </m.div>
            </AnimatePresence>
          </main>
        </div>

        <nav className="acc-tabs" aria-label={t('menu')}>
          {TABS.map((id) => {
            const n = NAV.find((x) => x.id === id)!;
            const c = count(id);
            return (
              <a key={id} href={accHref(lang, id === 'overview' ? '' : id)} className={page === id ? 'is-on' : ''} aria-current={page === id ? 'page' : undefined}>
                {n.icon}
                <span>{t(id)}</span>
                {c > 0 && <b className="num">{c}</b>}
              </a>
            );
          })}
        </nav>
      </div>

      <Palette open={palette} onClose={() => setPalette(false)} t={t} go={go} w={w} lang={lang} />
    </Ctx.Provider>
  );
}

/* ------------------------------------------------------------------ command palette */

function Palette({ open, onClose, t, go, w, lang }: { open: boolean; onClose: () => void; t: T; go: (p: ClientPage, hash?: string) => void; w: Workspace; lang: Language }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
    }
  }, [open]);
  const entries = useMemo(() => {
    const list: { label: string; hint: string; run: () => void; icon: React.ReactNode }[] = [];
    for (const n of NAV) list.push({ label: t(n.id), hint: '', run: () => go(n.id), icon: n.icon });
    list.push({ label: t('newRequest'), hint: t('requests'), run: () => go('requests', 'new-request'), icon: <Inbox /> });
    list.push({ label: t('bookCall'), hint: t('meetings'), run: () => go('meetings'), icon: <CalendarDays /> });
    list.push({ label: t('writeTeam'), hint: t('messages'), run: () => go('messages'), icon: <MessageCircle /> });
    for (const d of w.docs) list.push({ label: d.title, hint: t('documents'), run: () => go('documents', `doc-${d.id}`), icon: <FileText /> });
    for (const i of w.invoices) list.push({ label: t('invoice', { x: i.number }), hint: i.title, run: () => go('billing', `inv-${i.id}`), icon: <CreditCard /> });
    for (const p of w.products) list.push({ label: p.name, hint: t('systems'), run: () => go('systems', `sys-${p.id}`), icon: <SquareStack /> });
    const s = q.trim().toLowerCase();
    return s ? list.filter((e) => `${e.label} ${e.hint}`.toLowerCase().includes(s)) : list.slice(0, 12);
  }, [q, t, go, w]);
  return (
    <Modal open={open} onClose={onClose} title={t('palette')} closeLabel={t('close')}>
      <div className="apal">
        <div className="apal__in">
          <Search aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            placeholder={t('palette')}
            aria-label={t('palette')}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSel((v) => Math.min(entries.length - 1, v + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSel((v) => Math.max(0, v - 1));
              }
              if (e.key === 'Enter' && entries[sel]) entries[sel].run();
            }}
          />
        </div>
        <ul className="apal__list" role="listbox" aria-label={t('palette')}>
          {entries.map((e, i) => (
            <li key={`${e.label}-${i}`} role="option" aria-selected={i === sel}>
              <button type="button" className={i === sel ? 'is-on' : ''} onMouseEnter={() => setSel(i)} onClick={e.run}>
                {e.icon}
                <span>{e.label}</span>
                {e.hint && <small>{e.hint}</small>}
              </button>
            </li>
          ))}
        </ul>
        <p className="apal__foot" lang={lang}>
          <Users aria-hidden="true" /> {w.business.name}
        </p>
      </div>
    </Modal>
  );
}
