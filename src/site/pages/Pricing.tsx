import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, m, MotionValue, useScroll, useTransform } from 'motion/react';
import { Check, Plus, Sparkles } from 'lucide-react';
import type { SiteCopy, PartId } from '../content';
import { PARTS, PRESETS, partPrice, selectionTotal } from '../content';
import { copyText, formatUsd, TELEGRAM_URL, whatsappUrl } from '../lib';
import type { JourneyCopy } from '../journey';
import type { BrandCopy } from '../brandCopy';
import { PageHead } from '../PageHead';
import { Star, Words } from '../fx/parts';
import { reducedMotion } from '../fx/engine';

/*
  Pricing — page plan
  1 head      giant PRICE, H1, lead
  2 the tool  the website deal, packages and a custom system as toggles, parts as rows,
              an aluminium summary whose total rolls to each new figure
  3 statement "You own the code." letters fly in from scattered places as the section crosses the screen
  4 questions
*/

const sameSet = (a: PartId[], b: Set<PartId>) => a.length === b.size && a.every((x) => b.has(x));

/** The total rolls from the old figure to the new one. */
function RollingUsd({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reducedMotion()) {
      setShown(value);
      from.current = value;
      return;
    }
    const c = animate(from.current, value, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    from.current = value;
    return () => c.stop();
  }, [value]);
  return <>{formatUsd(shown)}</>;
}

function Letter({ ch, i, n, p }: { ch: string; i: number; n: number; p: MotionValue<number> }) {
  // a stable pseudo-random scatter per letter
  const r = (k: number) => {
    const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const x = useTransform(p, [0, 1], [(r(1) - 0.5) * 900, 0]);
  const y = useTransform(p, [0, 1], [(r(2) - 0.5) * 520, 0]);
  const rotate = useTransform(p, [0, 1], [(r(3) - 0.5) * 140, 0]);
  const opacity = useTransform(p, [0, 0.35 + (i / n) * 0.3], [0, 1]);
  if (ch === ' ') return <span className="stmt__sp"> </span>;
  return (
    <m.span className="stmt__ch" style={reducedMotion() ? undefined : { x, y, rotate, opacity }}>
      {ch}
    </m.span>
  );
}

function Statement({ j }: { j: JourneyCopy }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 0.6'] });
  const chars = Array.from(j.ownStatement.h2);
  const words: { ch: string; i: number }[][] = [[]];
  chars.forEach((ch, i) => (ch === ' ' ? words.push([]) : words[words.length - 1].push({ ch, i })));
  return (
    <section ref={ref} className="stmt" aria-labelledby="stmt-title">
      <div className="wrap">
        <h2 id="stmt-title" className="stmt__h">
          <span className="sr-only">{j.ownStatement.h2}</span>
          <span aria-hidden="true">
            {words.map((w, k) => (
              <React.Fragment key={k}>
                {k > 0 && ' '}
                <span className="stmt__word">
                  {w.map(({ ch, i }) => (
                    <Letter key={i} ch={ch} i={i} n={chars.length} p={scrollYProgress} />
                  ))}
                </span>
              </React.Fragment>
            ))}
          </span>
        </h2>
        <p className="stmt__sub" data-reveal="">
          {j.ownStatement.sub}
        </p>
      </div>
      <Star className="stmt__star" />
    </section>
  );
}

export function Pricing({ c, j, b }: { c: SiteCopy; j: JourneyCopy; b: BrandCopy }) {
  const p = c.pricing;
  const [picked, setPicked] = useState<Set<PartId>>(() => new Set(PRESETS[1].parts));
  const [custom, setCustom] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [summaryVisible, setSummaryVisible] = useState(true);
  const summaryRef = useRef<HTMLDivElement>(null);

  const chosen = PARTS.filter((x) => picked.has(x.id));
  const withOthers = chosen.some((x) => x.id !== 'website') || custom;
  const price = (id: PartId) => partPrice(id, withOthers);
  const total = chosen.reduce((s, x) => s + price(x.id), 0);
  const days = chosen.reduce((s, x) => s + x.days, 0);
  const websiteFull = PARTS.find((x) => x.id === 'website')!.priceUsd;
  const saved = picked.has('website') && withOthers ? websiteFull - price('website') : 0;

  useEffect(() => {
    const el = summaryRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    // the phone bar shows only while the summary is still below the screen
    const io = new IntersectionObserver(([e]) => setSummaryVisible(e.isIntersecting || e.boundingClientRect.top < 0), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = (id: PartId) => {
    setNote(null);
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const presetTotals = useMemo(
    () =>
      Object.fromEntries(
        PRESETS.map((pr) => [pr.id, selectionTotal(pr.parts)]),
      ),
    [],
  );

  const message = () =>
    [
      p.message,
      ...chosen.map((x) => `• ${c.parts[x.id].name} — ${formatUsd(price(x.id))}`),
      ...(custom ? [`• ${p.custom.name} — ${p.custom.total}`] : []),
      `${p.total}: ${chosen.length ? formatUsd(total) : ''}${custom ? `${chosen.length ? ' + ' : ''}${p.custom.name} (${p.custom.total})` : ''}`,
      `${p.time}: ${chosen.length ? `${days} ${p.daysUnit}` : ''}${custom ? `${chosen.length ? ', ' : ''}${p.custom.days}` : ''}`,
    ].join('\n');

  const sendTelegram = async () => {
    await copyText(message());
    setNote(p.copied);
    window.open(TELEGRAM_URL, '_blank', 'noopener');
  };

  const empty = chosen.length === 0 && !custom;
  const onlyCustom = chosen.length === 0 && custom;

  return (
    <>
      <PageHead word={b.giant.pricing} kicker={c.nav.pricing} title={p.h1} lead={p.lead} />

      <section className="pricer" aria-label={p.summary}>
        <div className="wrap pricer__grid">
          <div>
            <p className={`deal${saved ? ' is-on' : ''}`}>
              <span className="deal__badge num">{p.deal.badge}</span>
              <span>{p.deal.text}</span>
            </p>
            <span className="label" id="presets-label">
              {p.presetsLabel}
            </span>
            <div className="presets" role="group" aria-labelledby="presets-label">
              {PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  className="preset"
                  aria-pressed={sameSet(pr.parts, picked)}
                  onClick={() => {
                    setNote(null);
                    setCustom(false);
                    setPicked(new Set(pr.parts));
                  }}
                >
                  <span>{p.presets[pr.id]}</span>
                  <small className="num">{formatUsd(presetTotals[pr.id])}</small>
                </button>
              ))}
              <button
                type="button"
                className="preset preset--custom"
                aria-pressed={custom && picked.size === 0}
                onClick={() => {
                  setNote(null);
                  setCustom(true);
                  setPicked(new Set());
                }}
              >
                <span>
                  <Sparkles aria-hidden="true" /> {p.custom.name}
                </span>
                <small>{p.custom.total}</small>
              </button>
            </div>

            <fieldset className="opts">
              <legend className="label">{p.partsLabel}</legend>
              {PARTS.map((x, i) => {
                const pc = c.parts[x.id];
                return (
                  <label key={x.id} className="opt">
                    <input type="checkbox" checked={picked.has(x.id)} onChange={() => toggle(x.id)} />
                    <span className="opt__n num" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <span className="opt__body">
                      <strong>{pc.name}</strong>
                      <span>{pc.title}</span>
                    </span>
                    <span className="opt__price">
                      {x.id === 'website' && withOthers ? (
                        <b className="num">
                          <s>{formatUsd(x.priceUsd)}</s> <em>{formatUsd(price(x.id))}</em>
                        </b>
                      ) : (
                        <b className="num">{formatUsd(x.priceUsd)}</b>
                      )}
                      <small className="num">
                        {x.id === 'website' && !withOthers ? (
                          <span className="opt__deal">{p.deal.short}</span>
                        ) : (
                          <>
                            {x.days} {p.daysUnit}
                          </>
                        )}
                      </small>
                    </span>
                    <span className="opt__box" aria-hidden="true">
                      <Check />
                    </span>
                  </label>
                );
              })}
              <label className="opt opt--custom">
                <input
                  type="checkbox"
                  checked={custom}
                  onChange={() => {
                    setNote(null);
                    setCustom((v) => !v);
                  }}
                />
                <span className="opt__n num" aria-hidden="true">
                  +
                </span>
                <span className="opt__body">
                  <strong>{p.custom.name}</strong>
                  <span>{p.custom.title}</span>
                </span>
                <span className="opt__price">
                  <b>{p.custom.total}</b>
                  <small>{p.custom.days}</small>
                </span>
                <span className="opt__box" aria-hidden="true">
                  <Check />
                </span>
              </label>
            </fieldset>
          </div>

          <div className="summary" ref={summaryRef} aria-live="polite">
            <span className="label">{p.total}</span>
            <div className={`summary__total num${onlyCustom ? ' is-text' : ''}`}>
              {empty ? '—' : onlyCustom ? p.custom.total : <RollingUsd value={total} />}
            </div>
            {custom && !onlyCustom && <p className="summary__plus">+ {p.custom.name} · {p.custom.total}</p>}
            {saved > 0 && (
              <p className="summary__save num">
                {p.deal.save} {formatUsd(saved)}
              </p>
            )}
            <div className="summary__meta">
              <div>
                <span className="label">{p.time}</span>
                <b className="num">{empty ? '—' : onlyCustom ? p.custom.days : `${days} ${p.daysUnit}`}</b>
              </div>
              <div>
                <span className="label">{p.summary}</span>
                <b className="num">
                  {chosen.length} / {PARTS.length}
                  {custom ? ' +' : ''}
                </b>
              </div>
            </div>
            {empty ? (
              <p className="summary__none">{p.none}</p>
            ) : (
              <ul className="summary__chips">
                {chosen.map((x) => (
                  <li key={x.id}>{c.parts[x.id].name}</li>
                ))}
                {custom && <li className="is-custom">{p.custom.name}</li>}
              </ul>
            )}
            <ul className="summary__ticks">
              {p.notes.map((n) => (
                <li key={n}>
                  <Check aria-hidden="true" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
            <div className="summary__acts">
              <a
                className="btn btn--yellow btn--block"
                href={empty ? undefined : whatsappUrl(message())}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={empty}
                onClick={(e) => empty && e.preventDefault()}
              >
                <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" className="ic" width={20} height={20} />
                <span>{c.actions.whatsapp}</span>
              </a>
              <button type="button" className="btn btn--ghost btn--block" disabled={empty} onClick={sendTelegram}>
                <img loading="lazy" decoding="async" src="/icons/telegram.svg" alt="" className="ic" width={20} height={20} />
                <span>{c.actions.telegram}</span>
              </button>
              {note && (
                <p className="note" role="status">
                  {note}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <Statement j={j} />

      <section className="faq" aria-labelledby="faq-title">
        <div className="wrap faq__grid">
          <h2 id="faq-title" className="h2" data-reveal="words">
            <Words text={p.faqH2} />
          </h2>
          <div className="faq__list">
            {p.faq.map((f, i) => (
              <details key={f.q} open={i === 0} data-reveal="">
                <summary>
                  <span className="num">0{i + 1}</span>
                  <span>{f.q}</span>
                  <Plus aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className={`pbar${!summaryVisible && !empty ? ' is-on' : ''}`} aria-hidden={summaryVisible}>
        <div>
          <b className="num">{onlyCustom ? p.custom.total : formatUsd(total)}</b>
          <small>{onlyCustom ? p.custom.days : `${days} ${p.daysUnit}`}</small>
        </div>
        <a
          className="btn btn--yellow btn--sm"
          href={whatsappUrl(message())}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={summaryVisible ? -1 : 0}
        >
          <span>{c.actions.whatsapp}</span>
        </a>
      </div>
    </>
  );
}
