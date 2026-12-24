import { createContext, useContext } from 'react';
import type { Language } from '../i18n/translations';
import { langPrefix, navigate } from '../site/lib';
import type { Workspace } from './types';
import type { T } from './i18n';

export type ClientPage = 'overview' | 'project' | 'systems' | 'requests' | 'messages' | 'documents' | 'billing' | 'meetings' | 'settings';
export const CLIENT_PAGES: ClientPage[] = ['overview', 'project', 'systems', 'requests', 'messages', 'documents', 'billing', 'meetings', 'settings'];

export interface ClientCtx {
  w: Workspace;
  lang: Language;
  t: T;
  update: (fn: (w: Workspace) => Workspace | void) => void;
  go: (page: ClientPage, hash?: string) => void;
  asAdmin: boolean;
  /** a real client's actions, which go to the CRM; null in the demo, where update() changes this browser's copy */
  cloud: typeof import('./cloudFire') | null;
  /** waits for an action and says how it went */
  save: (p: Promise<unknown>, ok?: string) => Promise<boolean>;
}

export const Ctx = createContext<ClientCtx | null>(null);
export function useCtx(): ClientCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('client context missing');
  return c;
}

/** /account/<...segs> in the current language. */
export function accHref(lang: Language, ...segs: string[]) {
  const rest = segs.filter(Boolean).join('/');
  return `${langPrefix(lang)}/account${rest ? `/${rest}` : ''}`;
}

export function accGo(lang: Language, ...segs: string[]) {
  navigate(accHref(lang, ...segs));
}

/** The path after /account (and after /account/admin for the console). */
export function subPath(): string[] {
  const segs = window.location.pathname.split('/').filter(Boolean);
  const i = segs.indexOf('account');
  return i === -1 ? [] : segs.slice(i + 1);
}
