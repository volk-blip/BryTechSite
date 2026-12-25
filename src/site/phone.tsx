import React from 'react';
import { Check, CheckCheck, FileText, Search } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { currencyFor, formatPrice, type PartId, type SiteCopy } from './content';
import { ClientLogo } from './fx/parts';
import { MOCK } from './mockCopy';

/*
  The phone shows the system BryTech builds, as live HTML (no screenshots).
  Every size inside the screen is in em, and the screen's font-size follows the phone's width (cqi),
  so one phone scales cleanly from the hero to a card.
*/

export type ScreenId = 'today' | PartId;

export function Phone({
  children,
  className = '',
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={`phone ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <div className="phone__body">
        <div className="phone__screen">
          <div className="phone__status" aria-hidden="true">
            <span className="num">9:41</span>
            <span className="phone__island" />
            <span className="phone__sig">
              <i />
              <i />
              <i />
              <b />
            </span>
          </div>
          <div className="phone__view">{children}</div>
        </div>
      </div>
    </div>
  );
}

const TONE: Record<string, string> = { ok: 'ok', bot: 'bot', paid: 'paid', new: 'new' };

function weekDays(lang: Language) {
  const fmt = new Intl.DateTimeFormat(lang === 'uk' ? 'uk-UA' : lang === 'he' ? 'he-IL' : lang, { weekday: 'short' });
  // a fixed Monday so the strip never depends on today's date
  const monday = new Date(Date.UTC(2026, 11, 7, 12));
  return Array.from({ length: 6 }, (_, i) => fmt.format(new Date(monday.getTime() + i * 86400000)));
}

export function Screen({ id, c, lang }: { id: ScreenId; c: SiteCopy; lang: Language }) {
  const m = c.mock;
  const f = c.frag;
  const mk = MOCK[lang];

  switch (id) {
    case 'today':
      return (
        <div className="scr scr--today">
          <div className="scr__head scr__head--yellow">
            <div className="scr__brand">
              <ClientLogo size={22} />
              <span>{m.company}</span>
            </div>
            <p className="scr__big">{m.today}</p>
            <p className="scr__sub num">{m.count}</p>
          </div>
          <ul className="scr__rows">
            {m.rows.map((r) => (
              <li key={r.time} className="scr__row">
                <span className="scr__time num">{r.time}</span>
                <span className="scr__who">
                  <b>{r.name}</b>
                  <small>
                    {r.what} · {r.room}
                  </small>
                </span>
                <span className={`tag tag--${TONE[r.tone]}`}>{r.status}</span>
              </li>
            ))}
          </ul>
          <div className="scr__toast">
            <img src="/icons/whatsapp.svg" alt="" width={20} height={20} />
            <span>{m.chat[3].text}</span>
          </div>
          <div className="scr__stats">
            {m.stats.map((s) => (
              <div key={s.k}>
                <small>{s.k}</small>
                <b className="num">{s.v}</b>
              </div>
            ))}
          </div>
        </div>
      );

    case 'website':
      return (
        <div className="scr scr--site">
          <div className="scr__sitebar">
            <span className="scr__brand">
              <ClientLogo size={20} />
              <span>{m.company}</span>
            </span>
            <span className="scr__burger" aria-hidden="true">
              <i />
              <i />
            </span>
          </div>
          <div className="scr__hero">
            <img src="/img/work-chair.webp" alt="" loading="lazy" decoding="async" />
            <p>{c.parts.website.title}</p>
          </div>
          <ul className="scr__menu">
            {m.rows.map((r, i) => (
              <li key={r.what}>
                <span>{r.what}</span>
                <b className="num">{formatPrice((currencyFor(lang) === 'UAH' ? [900, 700, 1800, 1200] : [220, 160, 450, 300])[i], lang)}</b>
              </li>
            ))}
          </ul>
          <span className="scr__cta">{f.pickTime}</span>
        </div>
      );

    case 'booking': {
      const days = weekDays(lang);
      const slots = ['09:30', '10:00', '11:30', '12:00', '13:30', '15:00', '16:30', '18:00'];
      return (
        <div className="scr scr--book">
          <p className="scr__title">{f.pickTime}</p>
          <div className="scr__days">
            {days.map((d, i) => (
              <span key={i} className={i === 3 ? 'is-on' : ''}>
                <small>{d}</small>
                <b className="num">{10 + i}</b>
              </span>
            ))}
          </div>
          <div className="scr__slots">
            {slots.map((s, i) => (
              <span key={s} className={`num ${i === 2 ? 'is-on' : ''} ${i === 1 || i === 5 ? 'is-off' : ''}`}>
                {s}
              </span>
            ))}
          </div>
          <div className="scr__card">
            <small>{m.rows[1].name}</small>
            <b>
              {m.rows[1].what} · {m.rows[1].room}
            </b>
          </div>
          <div className="scr__lanes" aria-hidden="true">
            {mk.rooms.map((r, i) => (
              <div key={r} className="scr__lane">
                <small>{r}</small>
                <span>
                  <i style={{ ['--s' as string]: `${[8, 30, 4, 52][i]}%`, ['--w' as string]: `${[26, 18, 34, 22][i]}%` }} />
                  <i style={{ ['--s' as string]: `${[52, 62, 58, 80][i]}%`, ['--w' as string]: `${[30, 22, 18, 14][i]}%` }} className={i === 1 ? 'is-new' : ''} />
                </span>
              </div>
            ))}
          </div>
          <div className="scr__remind">
            <img src="/icons/whatsapp.svg" alt="" width={20} height={20} />
            <span>{f.botHi}</span>
          </div>
          <span className="scr__cta num">
            <Check aria-hidden="true" /> 11:30
          </span>
        </div>
      );
    }

    case 'crm':
      return (
        <div className="scr scr--crm">
          <div className="scr__search">
            <Search aria-hidden="true" />
            <span>{m.ask}</span>
          </div>
          <div className="scr__client">
            <span className="scr__avatar">{m.rows[0].name.slice(0, 1)}</span>
            <div>
              <b>{m.rows[0].name}</b>
              <small>
                {f.visits} · <span className="tag tag--ok">{f.vip}</span>
              </small>
            </div>
          </div>
          <ul className="scr__history">
            {m.rows.map((r) => (
              <li key={r.time}>
                <span className="dot" />
                <span>
                  <b>{r.what}</b>
                  <small className="num">
                    {r.time} · {r.room}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          <div className="scr__answer">
            <small>{mk.ask}</small>
            <b className="num">{mk.answer}</b>
            <span>
              <img src="/icons/whatsapp.svg" alt="" width={18} height={18} />
              {mk.answerAction}
            </span>
          </div>
          <div className="scr__chans">
            <img src="/icons/whatsapp.svg" alt="" width={22} height={22} />
            <img src="/icons/telegram.svg" alt="" width={22} height={22} />
            <img src="/icons/instagram.svg" alt="" width={22} height={22} />
          </div>
        </div>
      );

    case 'bots':
      return (
        <div className="scr scr--chat">
          <div className="scr__chathead">
            <img src="/icons/whatsapp.svg" alt="" width={26} height={26} />
            <b>{m.chatTitle}</b>
          </div>
          <div className="scr__msgs">
            <p className="msg msg--bot">{f.botHi}</p>
            {m.chat.map((x, i) => (
              <p key={i} className={`msg msg--${x.from}`} style={{ ['--i' as string]: i }}>
                {x.from === 'bot' && <small>{m.bot}</small>}
                {x.text}
                {x.from === 'client' && <CheckCheck aria-hidden="true" />}
              </p>
            ))}
            <p className="msg msg--bot msg--typing" style={{ ['--i' as string]: m.chat.length }} aria-hidden="true">
              <i />
              <i />
              <i />
            </p>
          </div>
        </div>
      );

    case 'portal':
      return (
        <div className="scr scr--portal">
          <div className="scr__brand">
            <ClientLogo size={20} />
            <span>{m.company}</span>
          </div>
          <p className="scr__title">{f.progress}</p>
          <div className="scr__ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="42" className="ring__bg" />
              <circle cx="50" cy="50" r="42" className="ring__fg" />
            </svg>
            <b className="num">68%</b>
          </div>
          <ul className="scr__steps">
            {c.home.steps.map((s, i) => (
              <li key={s.t} className={i === 0 ? 'is-done' : i === 1 ? 'is-now' : ''}>
                <span className="dot" />
                {s.t}
              </li>
            ))}
          </ul>
          <div className="scr__docs">
            <span>
              <FileText aria-hidden="true" /> {f.contract}
            </span>
            <span>
              <FileText aria-hidden="true" /> {f.invoice} <i className="tag tag--paid">{f.paid}</i>
            </span>
          </div>
        </div>
      );

    case 'finance':
      return (
        <div className="scr scr--fin">
          <p className="scr__title">{f.week}</p>
          <p className="scr__money num">{formatPrice(currencyFor(lang) === 'UAH' ? 312000 : 54200, lang)}</p>
          <div className="scr__bars" aria-hidden="true">
            {[38, 52, 44, 70, 62, 88, 56].map((h, i) => (
              <i key={i} style={{ ['--h' as string]: `${h}%`, ['--i' as string]: i }} className={i === 5 ? 'is-on' : ''} />
            ))}
          </div>
          <div className="scr__flower">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <g fill="var(--yellow)">
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i / 8) * Math.PI * 2;
                  return <circle key={i} cx={60 + Math.cos(a) * 30} cy={60 + Math.sin(a) * 30} r="26" />;
                })}
                <circle cx="60" cy="60" r="32" />
              </g>
            </svg>
            <b className="num">+12%</b>
          </div>
          <ul className="scr__ledger">
            <li>
              <span>{f.invoice}</span>
              <i className="tag tag--paid">{f.paid}</i>
            </li>
            <li>
              <span>{f.commission}</span>
              <b className="num">{formatPrice(currencyFor(lang) === 'UAH' ? 6400 : 1180, lang)}</b>
            </li>
            {m.stats.map((s) => (
              <li key={s.k}>
                <span>{s.k}</span>
                <b className="num">{s.v}</b>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}
