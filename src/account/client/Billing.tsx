import { currencyFor } from '../../site/content';
import React, { useState } from 'react';
import { m } from 'motion/react';
import { CreditCard, Download, Lock, ReceiptText } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity } from '../store';
import { uid } from '../seed';
import type { Currency, Invoice } from '../types';
import { invoiceTotal } from '../needs';
import { nis } from '../cloudView';
import { Badge, Btn, Card, Empty, Modal, Seg, dayDiff, fmtDate, money, toast } from '../ui';
import { printInvoice } from '../print';
import { PageHead, invTone } from './common';

const CURS: Currency[] = ['USD', 'EUR', 'UAH', 'ILS'];

/** A real client: the agreed prices and the payments the team wrote down in the CRM, in whole shekels. */
function RealBilling() {
  const { w, t, lang } = useCtx();
  const a = w.cloud!;
  return (
    <>
      <PageHead kicker={t('billing')} title={t('billing')} lead={t('agreedLead')} />
      <div className="agrid agrid--3">
        <Card className="astat">
          <small>{t('paidTotal')}</small>
          <b className="num">{nis(a.paid)}</b>
          <span className="abar abar--ok">
            <i style={{ transform: `scaleX(${a.total ? Math.min(1, a.paid / a.total) : 0})` }} />
          </span>
        </Card>
        <Card className={`astat ${a.left ? 'astat--due' : ''}`}>
          <small>{t('dueTotal')}</small>
          <b className="num">{nis(a.left)}</b>
        </Card>
        <Card className="astat">
          <small>{t('total')}</small>
          <b className="num">{nis(a.total)}</b>
        </Card>
      </div>
      <div className="agrid agrid--2">
        <Card title={t('agreed')}>
          <ul className="apay__items">
            {a.items.map((i, k) => (
              <li key={k}>
                <span>{i.name}</span>
                <b className="num">{nis(i.price)}</b>
              </li>
            ))}
            <li className="apay__total">
              <span>{t('total')}</span>
              <b className="num">{nis(a.total)}</b>
            </li>
          </ul>
          {a.vat && <p className="amuted asmall">{t('beforeVat')}</p>}
          {a.left > 0 && a.pay && (
            <div className="arow">
              <a className="ab ab--yellow" href={a.pay} target="_blank" rel="noopener noreferrer">
                <CreditCard aria-hidden="true" />
                <span>{t('payOnline')}</span>
              </a>
            </div>
          )}
        </Card>
        <Card title={t('payments')}>
          {a.payments.length === 0 ? (
            <Empty icon={<ReceiptText aria-hidden="true" />}>{t('noPayments')}</Empty>
          ) : (
            <ul className="apay__items">
              {a.payments.map((p, k) => (
                <li key={k}>
                  <span>{fmtDate(new Date(p.at).toISOString(), lang, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  <b className="num" dir="ltr">{nis(p.amount)}</b>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

export default function Billing() {
  return useCtx().w.cloud ? <RealBilling /> : <DemoBilling />;
}

function DemoBilling() {
  const { w, t, lang, update } = useCtx();
  const [paying, setPaying] = useState<Invoice | null>(null);
  const [busy, setBusy] = useState(false);
  const cur = w.settings.currency;
  const status = (i: Invoice): Invoice['status'] => (i.status === 'paid' ? 'paid' : dayDiff(i.due) < 0 ? 'overdue' : 'due');
  const paid = w.invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + invoiceTotal(i), 0);
  const due = w.invoices.filter((i) => i.status !== 'paid').reduce((s, i) => s + invoiceTotal(i), 0);
  const total = paid + due;
  /** the demo's invoices are in the page's own currency; the studio writes other invoices in dollars */
  const base: Currency = w.demo ? currencyFor(lang) : 'USD';
  const inBase = (n: number) => money(n, base, lang, base);

  const pay = () => {
    if (!paying) return;
    const id = paying.id;
    if (w.demo) {
      setBusy(true);
      setTimeout(() => {
        update((x) => {
          const inv = x.invoices.find((k) => k.id === id);
          if (!inv) return;
          inv.status = 'paid';
          inv.paidAt = new Date().toISOString();
          logActivity(x, 'invoice', t('paidOn', { x: t('invoice', { x: inv.number }) }));
        });
        setBusy(false);
        setPaying(null);
        toast(t('paidToast'));
      }, 900);
    } else {
      update((x) => {
        x.messages.push({ id: uid('mg'), from: 'client', name: x.business.contact, text: `${t('payLink')}: ${t('invoice', { x: paying.number })}`, at: new Date().toISOString(), read: false });
        logActivity(x, 'invoice', `${t('payLink')}: ${paying.number}`);
      });
      setPaying(null);
      toast(t('payLinkSent'));
    }
  };

  return (
    <>
      <PageHead kicker={t('billing')} title={t('billing')} lead={t('billingLead')}>
        <Seg label={t('currency')} value={cur} onChange={(c) => update((x) => void (x.settings.currency = c))} options={CURS.map((c) => ({ id: c, label: c }))} />
      </PageHead>

      <div className="agrid agrid--3">
        <Card className="astat">
          <small>{t('paidTotal')}</small>
          <b className="num">{money(paid, cur, lang, base)}</b>
          <span className="abar abar--ok">
            <i style={{ transform: `scaleX(${total ? paid / total : 0})` }} />
          </span>
        </Card>
        <Card className={`astat ${due ? 'astat--due' : ''}`}>
          <small>{t('dueTotal')}</small>
          <b className="num">{money(due, cur, lang, base)}</b>
        </Card>
        <Card className="astat">
          <small>{t('total')}</small>
          <b className="num">{money(total, cur, lang, base)}</b>
        </Card>
      </div>

      <ul className="ainvs">
        {w.invoices
          .slice()
          .sort((a, b) => (a.status === 'paid' ? 1 : 0) - (b.status === 'paid' ? 1 : 0) || b.issued.localeCompare(a.issued))
          .map((inv, i) => {
            const st = status(inv);
            return (
              <m.li key={inv.id} id={`inv-${inv.id}`} className={`ac ainv ainv--${st}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <span className="ainv__ic" aria-hidden="true">
                  <ReceiptText />
                </span>
                <div className="ainv__main">
                  <b>{t('invoice', { x: inv.number })}</b>
                  <span>{inv.title}</span>
                  <small>
                    {t('issued', { x: fmtDate(inv.issued, lang) })} · {inv.status === 'paid' && inv.paidAt ? t('paidOn', { x: fmtDate(inv.paidAt, lang) }) : t('due', { x: fmtDate(inv.due, lang) })}
                  </small>
                </div>
                <div className="ainv__amt">
                  <b className="num">{inBase(invoiceTotal(inv))}</b>
                  {cur !== base && <small className="num">{money(invoiceTotal(inv), cur, lang, base)}</small>}
                </div>
                <Badge tone={invTone(st)}>{t(`is_${st}` as 'is_due')}</Badge>
                <span className="ainv__acts">
                  {inv.status !== 'paid' && (
                    <Btn kind="yellow" size="sm" icon={<CreditCard aria-hidden="true" />} onClick={() => setPaying(inv)}>
                      {t('pay')}
                    </Btn>
                  )}
                  <button type="button" className="acc-icon" onClick={() => printInvoice(inv, w, lang, t)} aria-label={`${t('pdf')}: ${inv.number}`}>
                    <Download />
                  </button>
                </span>
              </m.li>
            );
          })}
      </ul>

      <Modal open={Boolean(paying)} onClose={() => !busy && setPaying(null)} title={paying ? t('payTitle', { x: paying.number }) : ''} closeLabel={t('close')}>
        {paying && (
          <div className="apay">
            <ul className="apay__items">
              {paying.items.map((it) => (
                <li key={it.label}>
                  <span>{it.label}</span>
                  <b className="num">{inBase(it.amount)}</b>
                </li>
              ))}
              <li className="apay__total">
                <span>{t('total')}</span>
                <b className="num">{inBase(invoiceTotal(paying))}</b>
              </li>
            </ul>
            <p className="apay__note">
              <Lock aria-hidden="true" /> {w.demo ? t('payDemo') : t('payReal')}
            </p>
            <Btn kind="ink" size="lg" onClick={pay} disabled={busy}>
              {busy ? t('checking') : w.demo ? t('payNow', { x: inBase(invoiceTotal(paying)) }) : t('payLink')}
            </Btn>
          </div>
        )}
      </Modal>
    </>
  );
}
