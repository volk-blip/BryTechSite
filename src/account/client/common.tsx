import React from 'react';
import { Check, Globe, CalendarCheck, Users, Bot, LayoutDashboard, Wallet, type LucideIcon } from 'lucide-react';
import { useCtx } from '../ctx';
import type { MilestoneStatus, ProductStatus, InvoiceStatus, DocStatus, RequestStatus } from '../types';

/** The page heading inside the client area: bracket kicker, title and one line. */
export function PageHead({ kicker, title, lead, demo, children }: { kicker: string; title: string; lead?: string; demo?: string; children?: React.ReactNode }) {
  return (
    <header className="ahead">
      <div>
        <p className="akicker">
          <span className="br__plus">+</span>( {kicker} ){demo && <span className="ahead__demo">{demo}</span>}
        </p>
        <h1>{title}</h1>
        {lead && <p className="ahead__lead">{lead}</p>}
      </div>
      {children && <div className="ahead__acts">{children}</div>}
    </header>
  );
}

/** What the team needs from a real client; ticked in the CRM when it arrives, so it only shows here. */
export function Materials() {
  const { w } = useCtx();
  return (
    <ul className="acheck-list acheck-list--view">
      {w.checklist.map((c) => (
        <li key={c.id}>
          <span className={c.done ? 'is-done' : ''}>
            <span className="acheck-list__box" aria-hidden="true">
              <Check />
            </span>
            <span>{c.label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

type Tone = 'ok' | 'wait' | 'warn' | 'info' | 'muted' | 'ink';

export const statusTone = (s: ProductStatus): Tone => (s === 'live' ? 'ok' : s === 'review' ? 'wait' : s === 'building' ? 'info' : 'muted');
export const msTone = (s: MilestoneStatus): Tone => (s === 'done' ? 'ok' : s === 'review' ? 'wait' : s === 'now' ? 'info' : 'muted');
export const invTone = (s: InvoiceStatus): Tone => (s === 'paid' ? 'ok' : s === 'overdue' ? 'warn' : 'wait');
export const docTone = (s: DocStatus): Tone => (s === 'signed' ? 'ok' : s === 'to_sign' ? 'wait' : s === 'uploaded' ? 'muted' : 'info');
export const reqTone = (s: RequestStatus): Tone => (s === 'done' ? 'ok' : s === 'progress' ? 'info' : s === 'planned' ? 'muted' : 'wait');

/** One icon per system part, used wherever a part needs a picture. */
export const PART_ICON: Record<string, LucideIcon> = {
  website: Globe,
  booking: CalendarCheck,
  crm: Users,
  bots: Bot,
  portal: LayoutDashboard,
  finance: Wallet,
};
