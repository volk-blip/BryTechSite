import React, { useState } from 'react';
import { m } from 'motion/react';
import { Send, CornerDownRight, Flame } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity } from '../store';
import { uid } from '../seed';
import type { RequestType } from '../types';
import { Badge, Btn, Card, Empty, Field, Seg, relDay, toast } from '../ui';
import { PageHead, reqTone } from './common';

const TYPES: RequestType[] = ['change', 'bug', 'content', 'idea'];

export default function Requests() {
  const { w, t, lang, update, cloud, save } = useCtx();
  const [type, setType] = useState<RequestType>('change');
  const [product, setProduct] = useState(w.products[0]?.id || '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [view, setView] = useState<'open' | 'done'>('open');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!title.trim() || busy) return;
    if (cloud) {
      setBusy(true);
      const ok = await save(cloud.ask({ type: 'request', title: title.trim(), body: body.trim(), kind: type, urgent, part: (w.products.find((p) => p.id === product)?.name || '').slice(0, 80) }), t('rqSent'));
      setBusy(false);
      if (!ok) return;
    } else update((x) => {
      x.requests.unshift({ id: uid('rq'), title: title.trim(), body: body.trim(), type, urgent, productId: product, status: 'new', at: new Date().toISOString() });
      logActivity(x, 'request', `${t('newRequest')}: ${title.trim()}`);
    });
    setTitle('');
    setBody('');
    setUrgent(false);
    setTried(false);
    if (!cloud) toast(t('rqSent'));
  };

  const list = w.requests.filter((r) => (view === 'done' ? r.status === 'done' : r.status !== 'done'));

  return (
    <>
      <PageHead kicker={t('requests')} title={t('requests')} lead={t('requestsLead')} />
      <div className="agrid agrid--side">
        <Card title={t('newRequest')} className="areq-form">
          <form id="new-request" onSubmit={submit} noValidate>
            <Seg label={t('rqType')} value={type} onChange={setType} options={TYPES.map((x) => ({ id: x, label: t(`rq_${x}` as 'rq_bug') }))} />
            {w.products.length > 0 && <Field label={t('rqSystem')}>
              {(id) => (
                <select id={id} value={product} onChange={(e) => setProduct(e.target.value)}>
                  {w.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>}
            <Field label={t('rqTitle')} error={tried && !title.trim() ? t('required') : null}>
              {(id, d) => <input id={id} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('rqTitlePh')} aria-describedby={d} aria-invalid={tried && !title.trim()} />}
            </Field>
            <Field label={t('rqBody')}>
              {(id) => <textarea id={id} rows={4} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder={t('rqBodyPh')} />}
            </Field>
            <label className="acheck">
              <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
              <span>{t('urgent')}</span>
            </label>
            <Btn type="submit" kind="ink" disabled={busy} icon={<Send aria-hidden="true" />}>
              {t('rqSend')}
            </Btn>
          </form>
        </Card>

        <div>
          <div className="achips" role="toolbar">
            <button type="button" className={view === 'open' ? 'is-on' : ''} aria-pressed={view === 'open'} onClick={() => setView('open')}>
              {t('rs_progress')} · <span className="num">{w.requests.filter((r) => r.status !== 'done').length}</span>
            </button>
            <button type="button" className={view === 'done' ? 'is-on' : ''} aria-pressed={view === 'done'} onClick={() => setView('done')}>
              {t('rs_done')} · <span className="num">{w.requests.filter((r) => r.status === 'done').length}</span>
            </button>
          </div>
          {list.length === 0 ? (
            <Empty>{t('rqEmpty')}</Empty>
          ) : (
            <ul className="areqs">
              {list.map((r, i) => (
                <m.li key={r.id} className="ac areq" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <div className="areq__top">
                    <Badge tone="ink">{t(`rq_${r.type}` as 'rq_bug')}</Badge>
                    {r.urgent && (
                      <Badge tone="warn">
                        <Flame aria-hidden="true" /> {t('urgent')}
                      </Badge>
                    )}
                    <Badge tone={reqTone(r.status)}>{t(`rs_${r.status}` as 'rs_new')}</Badge>
                    <small className="amuted">{relDay(r.at, lang, t)}</small>
                  </div>
                  <h3>{r.title}</h3>
                  {r.body && <p>{r.body}</p>}
                  <small className="amuted">{w.products.find((p) => p.id === r.productId)?.name}</small>
                  {r.reply && (
                    <p className="areq__reply">
                      <CornerDownRight aria-hidden="true" />
                      <span>
                        <b>{t('teamReply')}</b> {r.reply}
                      </span>
                    </p>
                  )}
                </m.li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
