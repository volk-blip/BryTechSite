import { useSyncExternalStore } from 'react';
import type { Area, AreaAsk, AreaFile, AreaNote, Invite } from './types';

/*
  The client's sign-in and live data from the CRM. This file is light: Firebase (cloudFire.ts) loads only when someone
  signs in, opens an invitation, or was signed in before on this device.
*/

/** off: nobody signed in. wait: signed in, the CRM has not written the area yet. closed: the access was closed. */
export interface CloudState { status: 'off' | 'loading' | 'wait' | 'ready' | 'closed' | 'broken'; id: string; area: Area | null; notes: AreaNote[]; asks: AreaAsk[]; files: AreaFile[]; readAt: number }
export const OFF: CloudState = { status: 'off', id: '', area: null, notes: [], asks: [], files: [], readAt: 0 };

let state = OFF;
const subs = new Set<() => void>();
export const getCloud = () => state;
export function setCloud(p: Partial<CloudState>) {
  state = { ...state, ...p };
  subs.forEach((f) => f());
}

const FLAG = 'brytech.area.on';
const flagged = () => {
  try {
    return Boolean(localStorage.getItem(FLAG) || sessionStorage.getItem(FLAG));
  } catch {
    return false;
  }
};
/** remembers that this device has a signed-in client, so the next visit opens the area at once */
export function setFlag(on: boolean, remember = false) {
  try {
    localStorage.removeItem(FLAG);
    sessionStorage.removeItem(FLAG);
    if (on) (remember ? localStorage : sessionStorage).setItem(FLAG, '1');
  } catch {
    /* storage blocked: this visit still works */
  }
}

export const fire = () => import('./cloudFire');

let started = false;
export function useCloud() {
  if (!started && typeof window !== 'undefined') {
    started = true;
    if (flagged()) {
      state = { ...OFF, status: 'loading' };
      fire().then((f) => f.resume(), () => setCloud({ status: 'broken' }));
    }
  }
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => OFF,
  );
}

/** The token of a link like /he/account#invite=...; taken out of the address so it is not left in the history. */
const INVITE = 'brytech.area.invite';
export function takeInvite(): string {
  try {
    const t = /[#&]invite=([a-z0-9]{10,40})/.exec(window.location.hash)?.[1];
    if (t) {
      sessionStorage.setItem(INVITE, t);
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    return t || sessionStorage.getItem(INVITE) || '';
  } catch {
    return '';
  }
}
export function dropInvite() {
  try {
    sessionStorage.removeItem(INVITE);
  } catch {
    /* ignore */
  }
}
export type { Invite };
