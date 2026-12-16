import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Language } from '../i18n/translations';
import { CONTACTS, Route } from './content';
import { scrollToEl, scrollToTop } from './fx/engine';

export const ROUTES: Route[] = ['home', 'systems', 'pricing', 'studio', 'contact', 'credits', 'privacy', 'terms', 'accessibility'];
export const LANG_IDS: Language[] = ['en', 'ru', 'uk', 'he'];

/** A view is a site page or the client area (/account, /account/admin). */
export type View = Route | 'account' | 'admin';

// the Studio page lives at /about (its old path /studio still works)
const PATH: Partial<Record<View, string>> = { studio: 'about', admin: 'account/admin' };
const ALIAS: Record<string, Route> = { about: 'studio' };

/** The language links point to; set by the app before each render (works on the server too). */
let linkLang: Language = 'en';
export function setLinkLang(l: Language) {
  linkLang = l;
}

export function langPrefix(lang: Language): string {
  return lang === 'en' ? '' : `/${lang}`;
}

export function href(view: View, lang: Language = linkLang): string {
  const pre = langPrefix(lang);
  if (view === 'home') return pre || '/';
  return `${pre}/${PATH[view] || view}`;
}

export interface Loc {
  lang: Language;
  view: View;
  /** true when the path names no known page (the server answers 404 for those) */
  unknown: boolean;
}

export function parsePath(pathname: string, hash = ''): Loc {
  const segs = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  let lang: Language = 'en';
  if (segs.length && (LANG_IDS as string[]).includes(segs[0]) && segs[0] !== 'en') lang = segs.shift() as Language;
  else if (segs[0] === 'en') segs.shift();
  // old #/pricing links still land on the right page
  const fromHash = hash.match(/^#\/([a-z]+)/)?.[1];
  const seg = fromHash || segs[0] || '';
  if (seg === 'account') return { lang, view: segs[1] === 'admin' ? 'admin' : 'account', unknown: false };
  if (!seg) return { lang, view: 'home', unknown: false };
  const raw = ALIAS[seg] || seg;
  if ((ROUTES as string[]).includes(raw) && segs.length <= 1) return { lang, view: raw as Route, unknown: false };
  return { lang, view: 'home', unknown: true };
}

function readLoc(): Loc {
  return parsePath(window.location.pathname, window.location.hash);
}

/** Navigate without a page reload (History API). */
export function navigate(path: string, opts: { replace?: boolean } = {}) {
  if (path === window.location.pathname + window.location.search) return;
  const go = () => {
    if (opts.replace) window.history.replaceState({}, '', path);
    else window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  // a film cut between pages where the browser supports View Transitions
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(go);
  else go();
}

/**
 * Path router: real URLs (/systems, /ru/pricing, /account …). Vercel serves a pre-rendered page for each.
 * Same-origin <a href="/…"> clicks are taken over so pages switch instantly.
 */
export function useLocation(initialPath?: string): Loc {
  const [loc, setLoc] = useState<Loc>(() =>
    typeof window === 'undefined' ? parsePath(initialPath || '/') : readLoc(),
  );
  useEffect(() => {
    if (window.location.hash.startsWith('#/')) {
      const r = readLoc();
      window.history.replaceState({}, '', href(r.view, r.lang) + window.location.search);
    }
    const onPop = () => {
      const next = readLoc();
      // synchronous, so a View Transition captures the new page
      flushSync(() => setLoc(next));
      if (!window.location.hash) scrollToTop();
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.native !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // files (sitemap.xml, images)
      if (parsePath(url.pathname).unknown) return;
      e.preventDefault();
      if (url.hash && url.pathname === window.location.pathname) {
        const target = document.querySelector(url.hash);
        if (target) scrollToEl(target);
        return;
      }
      navigate(url.pathname + url.search + url.hash);
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);
  return loc;
}

const LANG_KEY = 'brytech.lang';

export function savedLang(): Language | null {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved && (LANG_IDS as string[]).includes(saved) ? (saved as Language) : null;
  } catch {
    return null;
  }
}

export function saveLang(lang: Language) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

export function formatUsd(n: number): string {
  return '$' + n.toLocaleString('en-US');
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/${CONTACTS.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const TELEGRAM_URL = `https://t.me/${CONTACTS.telegramHandle}`;
export const INSTAGRAM_URL = `https://instagram.com/${CONTACTS.instagramHandle}`;

/** Telegram cannot prefill a message to a user, so copy it first, then open the chat. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
