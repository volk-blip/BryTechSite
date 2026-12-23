import React, { useEffect, useRef, useState } from 'react';
import { animate, m, MotionValue, useScroll, useTransform } from 'motion/react';
import { Check, Plus, Sparkles } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import type { SiteCopy, PartId, Package } from '../content';
import { CARE, PACKAGES, PARTS, partPrice, quoteFor } from '../content';
import { PRICING } from '../pricingCopy';
import { copyText, formatDays, formatNis, TELEGRAM_URL, whatsappUrl } from '../lib';
import type { JourneyCopy } from '../journey';
import type { BrandCopy } from '../brandCopy';
import { PageHead } from '../PageHead';
import { Star, Words } from '../fx/parts';
import { reducedMotion, scrollToEl } from '../fx/engine';

/*
  Pricing — page plan
  1 head      giant PRICE, H1, lead
  2 packages  three packages and a custom system; choosing one fills the calculator below
  3 the tool  the website deal and the parts as rows, an aluminium summary whose total rolls to each new figure
  4 care      the optional monthly plan
  5 statement "You own the code." letters fly in from scattered places as the section crosses the screen
  6 questions
*/

/** The total rolls from the old figure to the new one. */
function RollingNis({ value }: { value: number }) {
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
  return <>{formatNis(shown)}</>;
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

export function Pricing({ c, j, b, lang }: { c: SiteCopy; j: JourneyCopy; b: BrandCopy; lang: Language }) {
  const p = c.pricing;
  const t = PRICING[lang];
  const [picked, setPicked] = useState<Set<PartId>>(() => new Set(PACKAGES[1].parts));
  const [custom, setCustom] = useState(false);
  /** the simple reminders of the Start package, while its parts stay chosen */
  const [lite, setLite] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [summaryVisible, setSummaryVisible] = useState(true);
  const [calcSeen, setCalcSeen] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLElement>(null);

  const chosen = PARTS.filter((x) => picked.has(x.id));
  const withOthers = chosen.some((x) => x.id !== 'website') || custom;
  const price = (id: PartId) => partPrice(id, withOthers);
  const quote = quoteFor([...picked], { custom, lite });
  const { total, pkg, saves: saved } = quote;
  const days = formatDays(quote.days);
  /** the card that matches the selection exactly */
  const current = pkg && pkg.parts.length === chosen.length && !custom ? pkg.id : null;
  const name = (id: PartId) => t.modules?.[id]?.name || c.parts[id].name;

  useEffect(() => {
    const el = summaryRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    // the phone bar shows only while the summary is still below the screen
    const io = new IntersectionObserver(([e]) => setSummaryVisible(e.isIntersecting || e.boundingClientRect.top < 0), {
      threshold: 0.15,
    });
    io.observe(el);
    // and only from the calculator on, so it does not cover the package cards
    const calc = new IntersectionObserver(([e]) => setCalcSeen(e.isIntersecting), { rootMargin: '0px 0px -40% 0px' });
    if (calcRef.current) calc.observe(calcRef.current);
    return () => {
      io.disconnect();
      calc.disconnect();
    };
  }, []);

  const toggle = (id: PartId) => {
    setNote(null);
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    // the full bots replace the simple reminders; without its parts the Start package is gone
    if (next.has('bots') || !next.has('website') || !next.has('booking')) setLite(false);
    setPicked(next);
  };

  const choose = (k: Package) => {
    setNote(null);
    setCustom(false);
    setLite(Boolean(k.lite));
    setPicked(new Set(k.parts));
    if (calcRef.current) scrollToEl(calcRef.current);
  };

  const message = () =>
    [
      p.message,
      ...(pkg ? [`${t.pack} ${p.presets[pkg.id]}: ${formatNis(pkg.price)}`] : []),
      ...chosen.map((x) => `• ${name(x.id)}${pkg?.parts.includes(x.id) ? '' : `: ${formatNis(price(x.id))}`}`),
      ...(lite ? [`• ${t.lite}`] : []),
      ...(custom ? [`• ${p.custom.name}: ${p.custom.total}`] : []),
      `${p.total}: ${chosen.length ? formatNis(total) : ''}${custom ? `${chosen.length ? ' + ' : ''}${p.custom.name} (${p.custom.total})` : ''} (${t.vat})`,
      `${p.time}: ${chosen.length ? `${days} ${p.daysUnit}` : ''}${custom ? `${chosen.length ? ', ' : ''}${p.custom.days}` : ''}`,
    ].join('\n');

  const sendTelegram = async () => {
    await copyText(message());
    setNote(p.copied);
    window.open(TELEGRAM_URL, '_blank', 'noopener');
  };

  const empty = chosen.length === 0 && !custom;
  const onlyCustom = chosen.length === 0 && custom;
  const barOn = calcSeen && !summaryVisible && !empty;

  return (
    <>
      <PageHead word={b.giant.pricing} kicker={c.nav.pricing} title={p.h1} lead={t.lead} />

      <section className="packs" aria-labelledby="packs-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="packs-title" className="h2" data-reveal="words">
              <Words text={t.packsH2} />
            </h2>
            <p className="lead" data-reveal="">
              {t.packsLead}
            </p>
          </div>
          <ul className="packs__grid">
            {PACKAGES.map((k) => {
              const x = t.packs[k.id];
              const top = k.id === 'business';
              return (
                <li key={k.id} className={`pack${top ? ' pack--top' : ''}`}>
                  {top && <span className="pack__badge">{t.featured}</span>}
                  <h3 className="pack__name">{p.presets[k.id]}</h3>
                  <p className="pack__who">{x.who}</p>
                  <p className="pack__price num">{formatNis(k.price)}</p>
                  <p className="pack__save num">
                    {t.save} {formatNis(k.saves)}
                  </p>
                  <ul className="pack__list">
                    {[...k.parts.map(name), ...(k.lite ? [t.lite] : [])].map((l) => (
                      <li key={l}>
                        <Check aria-hidden="true" />
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                  {x.note && <p className="pack__note">{x.note}</p>}
                  <p className="pack__days num">
                    {formatDays(k.days)} {p.daysUnit}
                  </p>
                  <button type="button" className={`btn btn--block ${top ? 'btn--yellow' : 'btn--ghost'}`} aria-pressed={current === k.id} onClick={() => choose(k)}>
                    <span>{x.cta}</span>
                  </button>
                </li>
              );
            })}
            <li className="pack pack--custom">
              <h3 className="pack__name">{p.custom.name}</h3>
              <p className="pack__who">{t.custom.who}</p>
              <p className="pack__price pack__price--text num">{p.custom.total}</p>
              <p className="pack__save">{p.custom.days}</p>
              <ul className="pack__list">
                {t.custom.list.map((l) => (
                  <li key={l}>
                    <Check aria-hidden="true" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
              <a className="btn btn--block btn--ghost" href={whatsappUrl(t.custom.message)} target="_blank" rel="noopener noreferrer">
                <span>{t.custom.cta}</span>
              </a>
            </li>
          </ul>
          <p className="vatnote">
            <b>{t.vat}.</b> {t.fees}
          </p>
        </div>
      </section>

      <section ref={calcRef} className="pricer" aria-labelledby="calc-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="calc-title" className="h2" data-reveal="words">
              <Words text={t.calcH2} />
            </h2>
            <p className="lead" data-reveal="">
              {p.lead}
            </p>
          </div>
        </div>
        <div className="wrap pricer__grid">
          <div>
            <p className={`deal${picked.has('website') && withOthers ? ' is-on' : ''}`}>
              <span className="deal__badge num">{p.deal.badge}</span>
              <span>{p.deal.text}</span>
            </p>
            <fieldset className="opts">
              <legend className="label">{p.partsLabel}</legend>
              {PARTS.map((x, i) => {
                return (
                  <label key={x.id} className="opt">
                    <input type="checkbox" checked={picked.has(x.id)} onChange={() => toggle(x.id)} />
                    <span className="opt__n num" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <span className="opt__body">
                      <strong>{name(x.id)}</strong>
                      <span>{t.modules?.[x.id]?.about || c.parts[x.id].title}</span>
                    </span>
                    <span className="opt__price">
                      {x.id === 'website' && withOthers ? (
                        <b className="num">
                          <s>{formatNis(x.price)}</s> <em>{formatNis(price(x.id))}</em>
                        </b>
                      ) : (
                        <b className="num">{formatNis(x.price)}</b>
                      )}
                      <small className="num">
                        {x.id === 'website' && !withOthers ? (
                          <span className="opt__deal">{p.deal.short}</span>
                        ) : (
                          <>
                            {formatDays(x.days)} {p.daysUnit}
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
              {empty ? '—' : onlyCustom ? p.custom.total : <RollingNis value={total} />}
            </div>
            <p className="summary__vat">{t.vat}</p>
            {pkg && (
              <p className="summary__plus">
                {t.pack} {p.presets[pkg.id]}
              </p>
            )}
            {custom && !onlyCustom && <p className="summary__plus">+ {p.custom.name} · {p.custom.total}</p>}
            {saved > 0 && (
              <p className="summary__save num">
                {pkg ? t.save : p.deal.save} {formatNis(saved)}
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
                  <li key={x.id}>{name(x.id)}</li>
                ))}
                {lite && <li>{t.lite}</li>}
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
            <p className="summary__fees">{t.fees}</p>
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

      <section className="care" aria-labelledby="care-title">
        <div className="wrap care__box">
          <div>
            <h2 id="care-title" className="care__h">
              {t.care.h2}
            </h2>
            <p className="care__price">
              <b className="num">
                <bdi dir="ltr">
                  {formatNis(CARE[0])} – {formatNis(CARE[1])}
                </bdi>
              </b>{' '}
              {t.care.per}
            </p>
            <p className="summary__vat">{t.vat}</p>
          </div>
          <div>
            <ul className="pack__list">
              {t.care.list.map((l) => (
                <li key={l}>
                  <Check aria-hidden="true" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
            <p className="care__own">{t.care.own}</p>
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

      <div className={`pbar${barOn ? ' is-on' : ''}`} aria-hidden={!barOn}>
        <div>
          <b className="num">{onlyCustom ? p.custom.total : formatNis(total)}</b>
          <small>{onlyCustom ? p.custom.days : `${t.vat} · ${days} ${p.daysUnit}`}</small>
        </div>
        <a
          className="btn btn--yellow btn--sm"
          href={whatsappUrl(message())}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={barOn ? 0 : -1}
        >
          <span>{c.actions.whatsapp}</span>
        </a>
      </div>
    </>
  );
}
