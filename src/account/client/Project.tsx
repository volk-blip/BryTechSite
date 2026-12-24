import React, { useState } from 'react';
import { m } from 'motion/react';
import { Check, ExternalLink, MessageSquareWarning } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity } from '../store';
import { uid } from '../seed';
import { Badge, Btn, fmtDate } from '../ui';
import type { Workspace } from '../types';
import { PageHead, msTone } from './common';

/** Keep a product's progress and phase in step with its milestones. */
export function syncProduct(w: Workspace, productId: string) {
  const p = w.products.find((x) => x.id === productId);
  if (!p) return;
  const list = w.milestones.filter((x) => x.productId === productId);
  const done = list.filter((x) => x.status === 'done').length;
  if (p.status !== 'live') p.progress = Math.max(p.progress, Math.round((done / Math.max(1, list.length)) * 100));
  const current = list.find((x) => x.status !== 'done');
  if (current) p.phase = current.title;
}

export default function Project() {
  const { w, t, lang, update, cloud, save } = useCtx();
  const [filter, setFilter] = useState<string>('all');
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const list = w.milestones
    .filter((x) => filter === 'all' || x.productId === filter)
    .slice()
    .sort((a, b) => (w.cloud ? 0 : a.due.localeCompare(b.due)));

  const [busy, setBusy] = useState(false);
  const answer = async (type: 'approve' | 'changes', body = '') => {
    if (!cloud || busy) return false;
    setBusy(true);
    const ok = await save(cloud.ask({ type, body }), t(type === 'approve' ? 'approvedToast' : 'changesToast'));
    setBusy(false);
    return ok;
  };
  const approve = (id: string) =>
    cloud ? void answer('approve') : update((x) => {
      const ms = x.milestones.find((k) => k.id === id);
      if (!ms) return;
      ms.status = 'done';
      ms.answer = { kind: 'approved', note: '', at: new Date().toISOString() };
      const nxt = x.milestones.find((k) => k.productId === ms.productId && k.status === 'next');
      if (nxt) nxt.status = 'now';
      syncProduct(x, ms.productId);
      logActivity(x, 'milestone', `${t('approve')}: ${ms.title}`);
    });

  const askChanges = async (id: string) => {
    if (!note.trim()) return;
    if (cloud) {
      if (!(await answer('changes', note.trim()))) return;
    } else update((x) => {
      const ms = x.milestones.find((k) => k.id === id);
      if (!ms) return;
      ms.status = 'now';
      ms.answer = { kind: 'changes', note: note.trim(), at: new Date().toISOString() };
      x.requests.unshift({ id: uid('rq'), title: ms.title, body: note.trim(), type: 'change', urgent: false, productId: ms.productId, status: 'new', at: new Date().toISOString() });
      logActivity(x, 'milestone', `${t('requestChanges')}: ${ms.title}`);
    });
    setNoteFor(null);
    setNote('');
  };

  return (
    <>
      <PageHead kicker={t('project')} title={w.business.name} lead={t('projectLead')} />
      {!w.cloud && <div className="achips" role="toolbar" aria-label={t('allSystems')}>
        <button type="button" className={filter === 'all' ? 'is-on' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          {t('allSystems')}
        </button>
        {w.products.map((p) => (
          <button key={p.id} type="button" className={filter === p.id ? 'is-on' : ''} aria-pressed={filter === p.id} onClick={() => setFilter(p.id)}>
            {p.name}
          </button>
        ))}
      </div>}

      <ol className="atl">
        {list.map((ms, i) => {
          const prod = w.products.find((p) => p.id === ms.productId);
          const waiting = ms.status === 'review' && !ms.answer;
          return (
            <m.li
              key={ms.id}
              id={`ms-${ms.id}`}
              className={`atl__item atl__item--${ms.status} ${waiting ? 'is-waiting' : ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 10) * 0.035, duration: 0.35 }}
            >
              <span className="atl__dot" aria-hidden="true">
                {ms.status === 'done' && <Check />}
              </span>
              <div className="atl__card">
                <div className="atl__top">
                  <small className="atl__prod">{prod?.name}</small>
                  <Badge tone={msTone(ms.status)}>{t(`ms_${ms.status}` as 'ms_done')}</Badge>
                </div>
                <h3>{ms.title}</h3>
                <p>{ms.body}</p>
                {ms.due && (!w.cloud || ms.status !== 'done') && <p className="atl__meta">{t('due', { x: fmtDate(ms.due, lang, { day: 'numeric', month: 'long' }) })}</p>}
                {ms.answer && (
                  <p className={`atl__answer atl__answer--${ms.answer.kind}`}>
                    {ms.answer.kind === 'approved' ? t('approvedOn', { x: fmtDate(ms.answer.at, lang) }) : t('changesOn', { x: fmtDate(ms.answer.at, lang) })}
                    {ms.answer.note && <q>{ms.answer.note}</q>}
                  </p>
                )}
                {(waiting || ms.link) && (
                  <div className="arow">
                    {ms.link && (
                      <a className="ab ab--line ab--sm" href={ms.link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink aria-hidden="true" />
                        <span>{t('openPreview')}</span>
                      </a>
                    )}
                    {waiting && (
                      <>
                        <Btn kind="yellow" size="sm" icon={<Check aria-hidden="true" />} disabled={busy} onClick={() => approve(ms.id)}>
                          {t('approve')}
                        </Btn>
                        <Btn kind="line" size="sm" icon={<MessageSquareWarning aria-hidden="true" />} onClick={() => setNoteFor(noteFor === ms.id ? null : ms.id)} aria-expanded={noteFor === ms.id}>
                          {t('requestChanges')}
                        </Btn>
                      </>
                    )}
                  </div>
                )}
                {noteFor === ms.id && (
                  <div className="atl__note">
                    <textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('changesPh')} aria-label={t('changesPh')} autoFocus />
                    <div className="arow">
                      <Btn kind="ink" size="sm" disabled={!note.trim() || busy} onClick={() => askChanges(ms.id)}>
                        {t('send')}
                      </Btn>
                      <Btn kind="ghost" size="sm" onClick={() => setNoteFor(null)}>
                        {t('cancel')}
                      </Btn>
                    </div>
                  </div>
                )}
              </div>
            </m.li>
          );
        })}
      </ol>
    </>
  );
}
