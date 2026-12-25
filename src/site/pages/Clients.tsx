import React, { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { quoteFor, type SiteCopy } from '../content';
import { PRICING } from '../pricingCopy';
import { CLIENTS, REVIEWS, SCENARIOS } from '../clients';
import { LEGAL } from '../legalCopy';
import { formatDays, formatPrice } from '../lib';
import { Br, MotionSwitch, Words } from '../fx/parts';
import { openBlueprint } from '../blueprint/bus';

/** A running strip of cards; the copies that make it loop are hidden from screen readers. */
function Strip({ children, className = '', seconds }: { children: React.ReactNode; className?: string; seconds: number }) {
  return (
    <div className={`ticker cstrip ${className}`} style={{ ['--t' as string]: `${seconds}s` }}>
      <div className="ticker__track">
        <div className="ticker__row">{children}</div>
        <div className="ticker__row" aria-hidden="true">
          {children}
        </div>
        <div className="ticker__row" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

export function Clients({ c, lang }: { c: SiteCopy; lang: Language }) {
  const t = CLIENTS[lang];
  const l = LEGAL[lang];
  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const [idx, setIdx] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const { id, parts } = SCENARIOS[idx];
  const s = t.items[id];
  const quote = quoteFor(parts, lang);

  const onKey = (e: React.KeyboardEvent) => {
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const n = SCENARIOS.length;
    const next = e.key === fwd ? (idx + 1) % n : e.key === back ? (idx + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setIdx(next);
    tabs.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <section className="clients" id="clients" aria-labelledby="clients-title">
      <div className="wrap">
        <div className="shead">
          <div>
            <p className="label">
              <Br plus>{t.kicker}</Br>
            </p>
            <h2 id="clients-title" className="h2" data-reveal="words">
              <Words text={t.h2} />
            </h2>
          </div>
          <div>
            <p className="lead">{t.lead}</p>
            <p className="clients__note">{t.note}</p>
            <MotionSwitch off={l.motionOff} on={l.motionOn} className="ulink clients__still" />
          </div>
        </div>
      </div>

      {REVIEWS.length > 0 && (
        <div role="group" aria-label={t.reviews}>
          <Strip className="cstrip--reviews" seconds={Math.max(40, REVIEWS.length * 12)}>
            {REVIEWS.map((r) => (
              <figure key={r.name + r.business} className="cstrip__item" dir={dir}>
                <blockquote>
                  <p>{r.text[lang] || r.text.en}</p>
                </blockquote>
                <figcaption>
                  <b>{r.name}</b> <span>{r.business}</span>
                </figcaption>
              </figure>
            ))}
          </Strip>
        </div>
      )}
      <Strip seconds={60}>
        {t.strip.map((x) => (
          <div key={x.p} className="cstrip__item" dir={dir}>
            <span>{x.p}</span>
            <ArrowRight className="flip" aria-hidden="true" />
            <b>{x.s}</b>
          </div>
        ))}
      </Strip>

      <div className="wrap">
        <div ref={tabs} className="ctabs" role="tablist" aria-label={t.pick} onKeyDown={onKey}>
          {SCENARIOS.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`ctab-${x.id}`}
              aria-selected={i === idx}
              aria-controls="cpanel"
              tabIndex={i === idx ? 0 : -1}
              onClick={() => setIdx(i)}
            >
              {t.items[x.id].tab}
            </button>
          ))}
        </div>
        <div className="cpanel tone-light" role="tabpanel" id="cpanel" aria-labelledby={`ctab-${id}`}>
          <div className="cpanel__text">
            <h3 className="cpanel__t">{s.title}</h3>
            <dl>
              <div>
                <dt>{t.before}</dt>
                <dd>{s.before}</dd>
              </div>
              <div>
                <dt>{t.build}</dt>
                <dd>
                  {s.build}
                  <ul className="cpanel__parts">
                    {parts.map((p) => (
                      <li key={p}>{c.parts[p].name}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>{t.after}</dt>
                <dd>{s.after}</dd>
              </div>
            </dl>
            <div className="cpanel__foot">
              <p className="cpanel__price num">
                {t.price}
                <b>{formatPrice(quote.total, lang)}</b>
                {PRICING[lang].vat} · {formatDays(quote.days)} {t.days}
              </p>
              <button type="button" className="btn btn--ink" onClick={openBlueprint}>
                <span>{t.cta}</span>
              </button>
            </div>
          </div>
          <div className="cchat" key={id}>
            <p className="cchat__label">{t.chatLabel}</p>
            {s.chat.map((msg, i) => (
              <p key={i} className={`cchat__m${i === 1 ? ' cchat__m--me' : ''}`} style={{ ['--i' as string]: i }}>
                {msg}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
