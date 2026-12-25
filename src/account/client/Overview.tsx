import { currencyFor } from '../../site/content';
import React from 'react';
import { m } from 'motion/react';
import { ArrowRight, Check, CalendarDays, MessageCircle, CircleCheck } from 'lucide-react';
import { useCtx } from '../ctx';
import { needs, overallProgress, doneCount, invoiceTotal } from '../needs';
import { Avatar, Badge, Bar, Btn, Card, Ring, fmtDate, money, relDay } from '../ui';
import { nis } from '../cloudView';
import { Materials, PageHead, statusTone } from './common';

export default function Overview() {
  const { w, t, lang, go, update } = useCtx();
  const items = needs(w, t);
  const progress = overallProgress(w);
  const done = doneCount(w);
  const next = w.milestones.find((x) => x.status === 'now' || x.status === 'review') || w.milestones.find((x) => x.status === 'next');
  const nextProduct = next && w.products.find((p) => p.id === next.productId);
  const paid = w.invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + invoiceTotal(i), 0);
  const due = w.invoices.filter((i) => i.status !== 'paid').reduce((s, i) => s + invoiceTotal(i), 0);
  const live = w.products.filter((p) => p.status === 'live').length;
  const hour = new Date().getHours();
  const first = w.business.contact.split(' ')[0];
  const greet = t(hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening', { name: first });
  const meeting = w.meetings.filter((x) => x.status === 'booked' && new Date(x.at) > new Date()).sort((a, b) => a.at.localeCompare(b.at))[0];
  const ck = w.checklist.filter((c) => c.done).length;

  const feed = (
    <Card title={t('activity')}>
      <ol className="afeed">
        {w.activity.slice(0, 7).map((a) => (
          <li key={a.id}>
            <span className={`afeed__dot afeed__dot--${a.kind}`} aria-hidden="true" />
            <span className="afeed__txt">{a.text}</span>
            <small>{relDay(a.at, lang, t)}</small>
          </li>
        ))}
      </ol>
    </Card>
  );
  const needed = (
    <Card title={t(w.cloud ? 'materials' : 'checklist')} action={<small className="amuted num">{t('checklistDone', { a: ck, b: w.checklist.length })}</small>}>
      <Bar value={Math.round((ck / Math.max(1, w.checklist.length)) * 100)} tone="yellow" />
      {w.cloud ? <Materials /> : <ul className="acheck-list">
        {w.checklist.map((c) => (
          <li key={c.id}>
            <label className={c.done ? 'is-done' : ''}>
              <input
                type="checkbox"
                checked={c.done}
                onChange={() =>
                  update((x) => {
                    const it = x.checklist.find((k) => k.id === c.id);
                    if (it) it.done = !it.done;
                  })
                }
              />
              <span className="acheck-list__box" aria-hidden="true">
                <Check />
              </span>
              <span>{c.label}</span>
            </label>
          </li>
        ))}
      </ul>}
    </Card>
  );

  return (
    <>
      <PageHead kicker={w.business.name} title={greet} lead={t('overviewLead')} demo={w.demo ? t('demo') : undefined} />

      <div className="agrid agrid--hero">
        <Card tone="ink" className="aneeds" title={t('needs')} action={items.length > 0 && <b className="aneeds__n num">{items.length}</b>}>
          {items.length === 0 ? (
            <p className="aneeds__none">
              <CircleCheck aria-hidden="true" /> {t('needsNone')}
            </p>
          ) : (
            <ul className="aneeds__list">
              {items.map((it, i) => (
                <m.li key={it.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i, duration: 0.35 }}>
                  <button type="button" onClick={() => go(it.page, it.anchor)}>
                    <span className="aneeds__ic">{it.icon}</span>
                    <span className="aneeds__txt">{it.text}</span>
                    {it.when && <small>{relDay(it.when, lang, t)}</small>}
                    <ArrowRight className="aneeds__go" aria-hidden="true" />
                  </button>
                </m.li>
              ))}
            </ul>
          )}
        </Card>

        <Card tone="yellow" className="aprog" title={t('progressTitle')}>
          <div className="aprog__in">
            <Ring value={progress} label={`${t('progressTitle')}: ${progress}%`} />
            <div>
              <p className="aprog__of">{t('progressOf', { a: done, b: w.milestones.length })}</p>
              <p className="aprog__live">
                <b className="num">{live}</b> {t('liveCount')}
              </p>
            </div>
          </div>
          {next && (
            <button type="button" className="aprog__next" onClick={() => go('project', `ms-${next.id}`)}>
              <small>{t('nextUp')}</small>
              <b>{next.title}</b>
              <span>{w.cloud ? next.body : `${nextProduct?.name} · ${t('due', { x: fmtDate(next.due, lang) })}`}</span>
            </button>
          )}
        </Card>
      </div>

      <div className="agrid agrid--2">
        <div className="astack">
        <Card title={t('systems')} action={<button className="alink" type="button" onClick={() => go('systems')}>{t('viewAll')}</button>}>
          <ul className="asys">
            {w.products.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => go('systems', `sys-${p.id}`)}>
                  <span className="asys__name">
                    <b>{p.name}</b>
                    <small>{p.phase}</small>
                  </span>
                  <Badge tone={statusTone(p.status)}>{t(`st_${p.status}` as 'st_live')}</Badge>
                  <span className="asys__bar">
                    <Bar value={p.progress} tone={p.status === 'live' ? 'ok' : 'ink'} />
                    <small className="num">{p.progress}%</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        {w.cloud && feed}
        </div>

        <div className="astack">
          <Card title={t('team')}>
            <ul className="ateam">
              {w.team.map((p, i) => (
                <li key={p.name}>
                  <Avatar name={p.name} tone={i === 0 ? 1 : 0} />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.role}</small>
                  </span>
                </li>
              ))}
            </ul>
            <div className="arow">
              <Btn kind="ink" size="sm" icon={<MessageCircle aria-hidden="true" />} onClick={() => go('messages')}>
                {t('writeTeam')}
              </Btn>
              <Btn kind="line" size="sm" icon={<CalendarDays aria-hidden="true" />} onClick={() => go('meetings')}>
                {t('bookCall')}
              </Btn>
            </div>
            {meeting && (
              <p className="ameet">
                <CalendarDays aria-hidden="true" />
                <span>
                  <b>{meeting.topic}</b>
                  <small>
                    {relDay(meeting.at, lang, t)} · {new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(new Date(meeting.at))}
                  </small>
                </span>
              </p>
            )}
          </Card>
          <Card title={t('billing')} action={<button className="alink" type="button" onClick={() => go('billing')}>{t('viewAll')}</button>}>
            <div className="amoney">
              <div>
                <small>{t('paidTotal')}</small>
                <b className="num">{w.cloud ? nis(w.cloud.paid) : money(paid, w.settings.currency, lang, w.demo ? currencyFor(lang) : 'USD')}</b>
              </div>
              <div className={(w.cloud ? w.cloud.left : due) ? 'is-due' : ''}>
                <small>{t('dueTotal')}</small>
                <b className="num">{w.cloud ? nis(w.cloud.left) : money(due, w.settings.currency, lang, w.demo ? currencyFor(lang) : 'USD')}</b>
              </div>
            </div>
          </Card>
          {w.cloud && needed}
        </div>
      </div>

      {!w.cloud && (
        <div className="agrid agrid--2">
          {feed}
          {needed}
        </div>
      )}
    </>
  );
}
