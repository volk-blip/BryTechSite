import React, { useEffect, useRef, useState } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { SendHorizontal, CheckCheck } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity, updateWorkspace } from '../store';
import { uid } from '../seed';
import { Avatar, fmtDate, fmtTime, dayDiff } from '../ui';
import { PageHead } from './common';

export default function Messages() {
  const { w, t, lang, update, asAdmin, cloud, save } = useCtx();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // opening the thread marks the team's messages as read (not when the admin is looking)
  useEffect(() => {
    if (asAdmin) return;
    if (cloud) return cloud.markRead();
    if (w.messages.some((x) => x.from !== 'client' && !x.read))
      update((x) => {
        x.messages.forEach((k) => {
          if (k.from !== 'client') k.read = true;
        });
      });
  }, [w.messages, update, asAdmin, cloud]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [w.messages.length, typing]);

  const send = () => {
    const body = text.trim();
    if (!body) return;
    if (cloud) {
      setText('');
      box.current?.focus();
      // not sent: the words come back to the box
      void save(cloud.send(body)).then((ok) => !ok && setText((x) => x || body));
      return;
    }
    const wsId = w.id;
    const lastAuto = [...w.messages].reverse().find((x) => x.from === 'system');
    const needAuto = !lastAuto || Date.now() - new Date(lastAuto.at).getTime() > 30 * 60 * 1000;
    update((x) => {
      x.messages.push({ id: uid('mg'), from: 'client', name: x.business.contact, text: body, at: new Date().toISOString(), read: false });
      logActivity(x, 'message', `${t('messages')}: ${body.slice(0, 60)}`);
    });
    setText('');
    box.current?.focus();
    if (needAuto) {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        updateWorkspace(wsId, (x) => {
          x.messages.push({ id: uid('mg'), from: 'system', name: 'BryTech', text: t('autoReply'), at: new Date().toISOString(), read: true });
        });
      }, 1400);
    }
  };

  let lastDay = '';
  return (
    <>
      <PageHead kicker={t('messages')} title={t('messages')} lead={t('messagesLead')} />
      <div className="ac achat">
        <div className="achat__team">
          {w.team.map((p, i) => (
            <span key={p.name} className="achat__who">
              <Avatar name={p.name} size={32} tone={i === 0 ? 1 : 0} />
              <span>
                <b>{p.name}</b>
                <small>{p.role}</small>
              </span>
            </span>
          ))}
        </div>
        <div className="achat__log" role="log" aria-live="polite" aria-label={t('messages')}>
          {w.messages.map((msg) => {
            const d = msg.at.slice(0, 10);
            const sep = d !== lastDay;
            lastDay = d;
            const mine = msg.from === 'client';
            return (
              <React.Fragment key={msg.id}>
                {sep && (
                  <p className="achat__day">
                    <span>{dayDiff(msg.at) === 0 ? t('today') : dayDiff(msg.at) === -1 ? t('yesterday') : fmtDate(msg.at, lang, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  </p>
                )}
                <m.div className={`amsg ${mine ? 'amsg--me' : ''} ${msg.from === 'system' ? 'amsg--sys' : ''}`} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25 }}>
                  {!mine && msg.from !== 'system' && <Avatar name={msg.name} size={30} tone={msg.name === w.team[0]?.name ? 1 : 0} />}
                  <div className="amsg__bubble">
                    {!mine && <small className="amsg__name">{msg.name}</small>}
                    <p>{msg.text}</p>
                    <small className="amsg__time num">
                      {fmtTime(msg.at, lang)}
                      {mine && msg.read && <CheckCheck aria-label={t('seen')} />}
                    </small>
                  </div>
                </m.div>
              </React.Fragment>
            );
          })}
          <AnimatePresence>
            {typing && (
              <m.div className="amsg amsg--sys" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="amsg__bubble amsg__typing" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
              </m.div>
            )}
          </AnimatePresence>
          <div ref={end} />
        </div>
        <form
          className="achat__compose"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            ref={box}
            rows={1}
            value={text}
            maxLength={1000}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={t('messagePh')}
            aria-label={t('messagePh')}
          />
          <button type="submit" className="achat__send" disabled={!text.trim()} aria-label={t('send')}>
            <SendHorizontal aria-hidden="true" />
          </button>
        </form>
      </div>
    </>
  );
}
