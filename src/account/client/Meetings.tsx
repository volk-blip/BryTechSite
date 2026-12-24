import React, { useMemo, useState } from 'react';
import { m } from 'motion/react';
import { CalendarCheck, CalendarX, Video } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity } from '../store';
import { uid } from '../seed';
import { Badge, Btn, Card, Empty, Field, fmtDate, fmtTime, relDay, toast } from '../ui';
import { locale } from '../i18n';
import { PageHead } from './common';

const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

/** The next ten working days (Monday to Friday; Sunday to Thursday in Israel). */
function workingDays(israel: boolean) {
  const out: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < 10) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    const off = israel ? wd === 5 || wd === 6 : wd === 0 || wd === 6;
    if (!off) out.push(new Date(d));
  }
  return out;
}

export default function Meetings() {
  const { w, t, lang, update, cloud, save } = useCtx();
  const days = useMemo(() => workingDays(w.business.market === 'Israel'), [w.business.market]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [topic, setTopic] = useState('');

  const iso = (d: Date, s: string) => {
    const [h, mm] = s.split(':').map(Number);
    const x = new Date(d);
    x.setHours(h, mm, 0, 0);
    return x.toISOString();
  };
  // a call lasts half an hour, so a time next to a busy one is taken too
  const isTaken = (at: string) => taken.has(at) || (w.cloud?.busy || []).some((b) => Math.abs(b - new Date(at).getTime()) < 30 * 60e3);
  const [busy, setBusy] = useState(false);
  const taken = new Set(w.meetings.filter((x) => x.status === 'booked').map((x) => x.at));
  const now = Date.now();
  const upcoming = w.meetings.filter((x) => new Date(x.at).getTime() >= now).sort((a, b) => a.at.localeCompare(b.at));
  const past = w.meetings.filter((x) => new Date(x.at).getTime() < now).sort((a, b) => b.at.localeCompare(a.at));

  const book = async () => {
    if (!slot || busy) return;
    const at = iso(days[day], slot);
    const subject = topic.trim() || t('bookCall');
    if (cloud) {
      setBusy(true);
      const ok = await save(cloud.ask({ type: 'meet', title: topic.trim(), when: new Date(at).getTime() }), t('bookedReal'));
      setBusy(false);
      if (!ok) return;
    } else update((x) => {
      x.meetings.push({ id: uid('mt'), at, minutes: 30, topic: subject, status: 'booked' });
      logActivity(x, 'meeting', `${t('bookCall')}: ${fmtDate(at, lang, { weekday: 'short', day: 'numeric', month: 'short' })} ${fmtTime(at, lang)}`);
    });
    setSlot(null);
    setTopic('');
    if (!cloud) toast(t('bookedToast'));
  };

  const cancel = (id: string) =>
    cloud ? void save(cloud.cancelMeet(id)) : update((x) => {
      const mt = x.meetings.find((k) => k.id === id);
      if (!mt) return;
      mt.status = 'cancelled';
      logActivity(x, 'meeting', `${t('cancelled')}: ${mt.topic}`);
    });

  const wk = new Intl.DateTimeFormat(locale(lang), { weekday: 'short' });
  return (
    <>
      <PageHead kicker={t('meetings')} title={t('bookCall')} lead={t('meetingsLead')} />
      <div className="agrid agrid--side">
        <Card title={t('bookCall')}>
          <p className="alabel">{t('pickDay')}</p>
          <div className="adays" role="radiogroup" aria-label={t('pickDay')}>
            {days.map((d, i) => (
              <button
                key={d.toISOString()}
                type="button"
                role="radio"
                aria-checked={day === i}
                className={day === i ? 'is-on' : ''}
                onClick={() => {
                  setDay(i);
                  setSlot(null);
                }}
              >
                <small>{wk.format(d)}</small>
                <b className="num">{d.getDate()}</b>
              </button>
            ))}
          </div>
          <p className="alabel">{t('pickTime')}</p>
          <div className="aslots" role="radiogroup" aria-label={t('pickTime')}>
            {SLOTS.map((s) => {
              const off = isTaken(iso(days[day], s));
              return (
                <button key={s} type="button" role="radio" aria-checked={slot === s} disabled={off} className={`num ${slot === s ? 'is-on' : ''}`} onClick={() => setSlot(s)}>
                  {s}
                </button>
              );
            })}
          </div>
          <small className="amuted">{t('timeNote')}</small>
          <Field label={t('topic')}>{(id) => <input id={id} maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t('topicPh')} />}</Field>
          <Btn kind="ink" icon={<CalendarCheck aria-hidden="true" />} disabled={!slot || busy} onClick={book}>
            {slot ? `${t('book')} · ${fmtDate(days[day].toISOString(), lang, { weekday: 'short', day: 'numeric', month: 'short' })}, ${slot}` : t('book')}
          </Btn>
        </Card>

        <div className="astack">
          <Card title={t('upcoming')}>
            {upcoming.length === 0 ? (
              <Empty>{t('noMeetings')}</Empty>
            ) : (
              <ul className="ameets">
                {upcoming.map((mt, i) => (
                  <m.li key={mt.id} className={mt.status === 'cancelled' ? 'is-off' : ''} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                    <span className="ameets__date">
                      <small>{fmtDate(mt.at, lang, { month: 'short' })}</small>
                      <b className="num">{new Date(mt.at).getDate()}</b>
                    </span>
                    <span className="ameets__main">
                      <b>{mt.topic}</b>
                      <small>
                        <Video aria-hidden="true" /> {relDay(mt.at, lang, t)} · {fmtTime(mt.at, lang)} · {new Intl.NumberFormat(lang, { style: 'unit', unit: 'minute', unitDisplay: 'short' }).format(mt.minutes)}
                      </small>
                    </span>
                    {mt.status === 'cancelled' ? (
                      <Badge>{t('cancelled')}</Badge>
                    ) : (
                      <button type="button" className="acc-icon" onClick={() => cancel(mt.id)} aria-label={`${t('cancelCall')}: ${mt.topic}`} title={t('cancelCall')}>
                        <CalendarX />
                      </button>
                    )}
                  </m.li>
                ))}
              </ul>
            )}
          </Card>
          {past.length > 0 && (
            <Card title={t('past')}>
              <ul className="ameets is-past">
                {past.map((mt) => (
                  <li key={mt.id}>
                    <span className="ameets__date">
                      <small>{fmtDate(mt.at, lang, { month: 'short' })}</small>
                      <b className="num">{new Date(mt.at).getDate()}</b>
                    </span>
                    <span className="ameets__main">
                      <b>{mt.topic}</b>
                      <small>
                        {fmtTime(mt.at, lang)} · {new Intl.NumberFormat(lang, { style: 'unit', unit: 'minute', unitDisplay: 'short' }).format(mt.minutes)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
