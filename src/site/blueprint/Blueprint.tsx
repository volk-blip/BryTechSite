import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { COPY, PARTS, partPrice, type PartId } from '../content';
import { copyText, formatUsd, TELEGRAM_URL, whatsappUrl } from '../lib';
import { setScrollLock } from '../fx/engine';
import { BLUEPRINT, type BizId, type PainId } from './copy';
import './blueprint.css';

/*
  The system blueprint: four short steps that end in a priced plan the visitor can send us in one tap.
  1 business type   2 what slows them down   3 three numbers (the monthly cost of missed visits updates live)
  4 the blueprint: recommended parts (the website deal applied), price, build time, payback, send.
  Every figure is worked out from the visitor's own answers and the public price list.
*/

const BIZ: BizId[] = ['clinic', 'beauty', 'fitness', 'auto', 'law', 'school', 'other'];
const PAINS: PainId[] = ['missed', 'noshow', 'phone', 'twice', 'numbers', 'updates'];
const PAIN_PARTS: Record<PainId, PartId[]> = {
  missed: ['bots', 'crm'],
  noshow: ['booking', 'bots'],
  phone: ['website', 'booking'],
  twice: ['crm'],
  numbers: ['finance'],
  updates: ['portal'],
};
const ORDER: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];
const WEEKS_PER_MONTH = 52 / 12;

function recommend(pains: Set<PainId>): Set<PartId> {
  const out = new Set<PartId>(['website']);
  if (pains.size === 0) ['booking', 'crm'].forEach((p) => out.add(p as PartId));
  pains.forEach((p) => PAIN_PARTS[p].forEach((x) => out.add(x)));
  return out;
}

function Slider({ label, value, set, min, max, stepBy, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; stepBy: number; fmt?: (n: number) => string }) {
  return (
    <label className="bp-slider" style={{ ['--v' as string]: `${((value - min) / (max - min)) * 100}%` }}>
      <span className="bp-slider__top">
        <span>{label}</span>
        <b className="num">{fmt ? fmt(value) : value}</b>
      </span>
      <input type="range" min={min} max={max} step={stepBy} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}

export default function Blueprint({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const t = BLUEPRINT[lang];
  const c = COPY[lang];
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [biz, setBiz] = useState<BizId | null>(null);
  const [pains, setPains] = useState<Set<PainId>>(new Set());
  const [visits, setVisits] = useState(60);
  const [price, setPrice] = useState(50);
  const [missed, setMissed] = useState(4);
  const [parts, setParts] = useState<Set<PartId>>(new Set());
  const [name, setName] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const id = useMemo(() => `BT-${Math.floor(1000 + Math.random() * 9000)}`, []);

  // a dialog: the page stops, Escape closes, Tab stays inside
  useEffect(() => {
    setScrollLock(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !box.current) return;
      const f = box.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, a[href]');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      setScrollLock(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // each step starts at its heading
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('[data-step-title]')?.focus();
  }, [step]);

  const loss = Math.round(missed * price * WEEKS_PER_MONTH);
  const chosen = ORDER.filter((p) => parts.has(p));
  const withOthers = chosen.some((p) => p !== 'website');
  const total = chosen.reduce((s, p) => s + partPrice(p, withOthers), 0);
  const days = chosen.reduce((s, p) => s + PARTS.find((x) => x.id === p)!.days, 0);
  const payback = loss > 0 && total > 0 ? Math.max(1, Math.ceil(total / loss)) : null;

  const togglePain = (p: PainId) =>
    setPains((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  const togglePart = (p: PartId) =>
    setParts((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });

  const build = () => {
    setParts(recommend(pains));
    setStep(3);
  };

  const message = () =>
    [
      t.msgHello,
      `${t.result} ${id}`,
      biz ? `${t.msgBiz}: ${t.biz[biz]}` : '',
      pains.size ? `${t.msgPains}: ${[...pains].map((p) => t.pains[p]).join('; ')}` : '',
      `${t.partsLabel}:`,
      ...chosen.map((p) => `• ${c.parts[p].name} — ${formatUsd(partPrice(p, withOthers))}`),
      `${t.total}: ${formatUsd(total)}`,
      `${t.time}: ${days} ${t.days}`,
      `${t.msgNumbers}: ${visits} / ${formatUsd(price)} / ${missed}`,
      `${t.lossNow}: ${formatUsd(loss)} ${t.perMonth}`,
      name.trim() ? `— ${name.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const sendTelegram = async () => {
    await copyText(message());
    setNote(t.copied);
    window.open(TELEGRAM_URL, '_blank', 'noopener');
  };

  const restart = () => {
    setStep(0);
    setBiz(null);
    setPains(new Set());
    setNote(null);
  };


  return (
    <div className="bp" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={`bp__box bp__box--s${step}`} role="dialog" aria-modal="true" aria-labelledby="bp-title" data-lenis-prevent="">
        <header className="bp__head">
          <div>
            <p className="bp__kicker">
              <span className="bp__dot" aria-hidden="true" /> {t.step} {step + 1} {t.of} 4
            </p>
            <h2 id="bp-title" className="bp__title">
              {t.title}
            </h2>
          </div>
          <button type="button" className="bp__x" onClick={onClose} aria-label={t.close}>
            <X aria-hidden="true" />
          </button>
        </header>
        <div className="bp__bar" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={i <= step ? 'is-on' : ''} />
          ))}
        </div>

        {step === 0 && (
          <section key="s0" className="bp__step">
            <p className="bp__sub">{t.sub}</p>
            <h3 className="bp__q" tabIndex={-1} data-step-title="">
              {t.q1}
            </h3>
            <div className="bp__grid">
              {BIZ.map((b, i) => (
                <button
                  key={b}
                  type="button"
                  className="bp__opt"
                  style={{ ['--i' as string]: i }}
                  aria-pressed={biz === b}
                  onClick={() => {
                    setBiz(b);
                    window.setTimeout(() => setStep(1), 220);
                  }}
                >
                  <span className="num">0{i + 1}</span>
                  {t.biz[b]}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section key="s1" className="bp__step">
            <h3 className="bp__q" tabIndex={-1} data-step-title="">
              {t.q2}
            </h3>
            <p className="bp__hint">{t.q2hint}</p>
            <div className="bp__grid">
              {PAINS.map((p, i) => (
                <button key={p} type="button" className="bp__opt bp__opt--check" style={{ ['--i' as string]: i }} aria-pressed={pains.has(p)} onClick={() => togglePain(p)}>
                  <span className="bp__tick" aria-hidden="true">
                    <Check />
                  </span>
                  {t.pains[p]}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section key="s2" className="bp__step">
            <h3 className="bp__q" tabIndex={-1} data-step-title="">
              {t.q3}
            </h3>
            <p className="bp__hint">{t.q3hint}</p>
            <div className="bp__sliders">
              <Slider label={t.visits} value={visits} set={setVisits} min={5} max={500} stepBy={5} />
              <Slider label={t.price} value={price} set={setPrice} min={10} max={500} stepBy={5} fmt={formatUsd} />
              <Slider label={t.missed} value={missed} set={setMissed} min={0} max={Math.max(1, Math.min(60, visits))} stepBy={1} />
            </div>
            <p className="bp__loss" aria-live="polite">
              <span>{t.loss}</span>
              <b className="num">{formatUsd(loss)}</b>
              <span>{t.perMonth}</span>
            </p>
          </section>
        )}

        {step === 3 && (
          <section key="s3" className="bp__step bp__result">
            <div className="bp-sheet">
              <div className="bp-sheet__top">
                <h3 className="bp-sheet__title" tabIndex={-1} data-step-title="">
                  {t.result}
                </h3>
                <span className="bp-sheet__id num">{id}</span>
              </div>
              {biz && <p className="bp-sheet__biz">{t.biz[biz]}</p>}
              <p className="bp-sheet__label">
                {t.partsLabel} <small>{t.partsHint}</small>
              </p>
              <ul className="bp-sheet__parts">
                {ORDER.map((p, i) => (
                  <li key={p} style={{ ['--i' as string]: i }}>
                    <button type="button" aria-pressed={parts.has(p)} onClick={() => togglePart(p)}>
                      <span className="bp-sheet__led" aria-hidden="true" />
                      <span>{c.parts[p].name}</span>
                      <b className="num">
                        {p === 'website' && withOthers && parts.has(p) ? (
                          <>
                            <s>{formatUsd(PARTS[0].priceUsd)}</s> {formatUsd(partPrice(p, true))}
                          </>
                        ) : (
                          formatUsd(partPrice(p, withOthers))
                        )}
                      </b>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="bp-sheet__figs">
                <div>
                  <small>{t.total}</small>
                  <b className="num">{chosen.length ? formatUsd(total) : '—'}</b>
                </div>
                <div>
                  <small>{t.time}</small>
                  <b className="num">{chosen.length ? `${days} ${t.days}` : '—'}</b>
                </div>
                <div>
                  <small>{t.lossNow}</small>
                  <b className="num">
                    {formatUsd(loss)} <span>{t.perMonth}</span>
                  </b>
                </div>
              </div>
              {payback !== null && payback <= 36 && chosen.length > 0 && <p className="bp-sheet__payback">{t.payback(payback)}</p>}
            </div>

            <label className="bp__name">
              <span>{t.name}</span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
            </label>
            <div className="bp__send">
              <a className="btn btn--yellow btn--lg" href={whatsappUrl(message())} target="_blank" rel="noopener noreferrer" aria-disabled={!chosen.length} onClick={(e) => !chosen.length && e.preventDefault()}>
                <img src="/icons/whatsapp.svg" alt="" className="ic" width={20} height={20} />
                <span>{t.whatsapp}</span>
              </a>
              <button type="button" className="btn btn--line btn--lg" onClick={sendTelegram} disabled={!chosen.length}>
                <img src="/icons/telegram.svg" alt="" className="ic" width={20} height={20} />
                <span>{t.telegram}</span>
              </button>
            </div>
            {note && (
              <p className="bp__note" role="status">
                {note}
              </p>
            )}
            <p className="bp__reply">{t.reply}</p>
          </section>
        )}

        <footer className="bp__foot">
          {step > 0 ? (
            <button type="button" className="bp__back" onClick={() => (step === 3 ? restart() : setStep(step - 1))}>
              {step === 3 ? <RotateCcw aria-hidden="true" /> : <ArrowLeft className="flip" aria-hidden="true" />}
              <span>{step === 3 ? t.again : t.back}</span>
            </button>
          ) : (
            <span />
          )}
          {step === 1 && (
            <button type="button" className="btn btn--yellow" onClick={() => setStep(2)}>
              <span>{t.next}</span>
              <ArrowRight className="flip" aria-hidden="true" />
            </button>
          )}
          {step === 2 && (
            <button type="button" className="btn btn--yellow" onClick={build}>
              <span>{t.build}</span>
              <ArrowRight className="flip" aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
