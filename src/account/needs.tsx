import React from 'react';
import { CreditCard, FileSignature, MessageCircle, MousePointerClick, PackageOpen } from 'lucide-react';
import type { Workspace } from './types';
import type { ClientPage } from './ctx';
import type { T } from './i18n';
import { STEP_PCT, nis } from './cloudView';

export interface NeedItem {
  id: string;
  text: string;
  page: ClientPage;
  anchor?: string;
  icon: React.ReactNode;
  when?: string;
}

/** Everything that waits for the client: reviews, signatures, payments and unread messages. */
export function needs(w: Workspace, t: T): NeedItem[] {
  const out: NeedItem[] = [];
  for (const m of w.milestones) {
    if (m.status === 'review' && !m.answer) out.push({ id: `m-${m.id}`, text: t('actReview', { x: m.title }), page: 'project', anchor: `ms-${m.id}`, icon: <MousePointerClick aria-hidden="true" />, when: m.due });
  }
  for (const d of w.docs) {
    if (d.status === 'to_sign') out.push({ id: `d-${d.id}`, text: t('actSign', { x: d.title }), page: 'documents', anchor: `doc-${d.id}`, icon: <FileSignature aria-hidden="true" />, when: d.at });
  }
  for (const i of w.invoices) {
    if (i.status !== 'paid') out.push({ id: `i-${i.id}`, text: t('actPay', { x: i.number }), page: 'billing', anchor: `inv-${i.id}`, icon: <CreditCard aria-hidden="true" />, when: i.due });
  }
  const missing = w.cloud ? w.checklist.filter((c) => !c.done) : [];
  if (missing.length) out.push({ id: 'need', text: t('actNeed', { x: missing.map((c) => c.label).join(', ') }), page: 'documents', icon: <PackageOpen aria-hidden="true" /> });
  if (w.cloud && w.cloud.left > 0 && w.cloud.pay) out.push({ id: 'left', text: t('actLeft', { x: nis(w.cloud.left) }), page: 'billing', icon: <CreditCard aria-hidden="true" /> });
  const unread = w.messages.filter((x) => x.from !== 'client' && !x.read).length;
  if (unread) out.push({ id: 'msgs', text: t('actMessages', { n: unread }), page: 'messages', icon: <MessageCircle aria-hidden="true" /> });
  return out;
}

export const doneCount = (w: Workspace) => w.milestones.filter((m) => m.status === 'done').length;
export const overallProgress = (w: Workspace) => {
  if (w.cloud) return STEP_PCT[w.cloud.step];
  if (!w.products.length) return 0;
  return Math.round(w.products.reduce((s, p) => s + p.progress, 0) / w.products.length);
};
export const invoiceTotal = (i: Workspace['invoices'][number]) => i.items.reduce((s, x) => s + x.amount, 0);
