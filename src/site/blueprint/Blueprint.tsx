import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Pencil, RotateCcw, Send, X } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { COPY, formatDays, formatNis, PARTS, partPrice, quoteFor, type PartId } from '../content';
import { PRICING } from '../pricingCopy';
import { copyText, href, TELEGRAM_URL, whatsappUrl } from '../lib';
import { LEGAL } from '../legalCopy';
import { Mark } from '../fx/parts';
import { setScrollLock } from '../fx/engine';
import { BLUEPRINT, type BizId, type ChannelId, type PainId, type TimeId } from './copy';
import { understand, type Understood } from './understand';
import './blueprint.css';

/*
  The system blueprint, as a short conversation, in two ways:
  - talk: the visitor describes their business and what they need in their own words; /api/chat (Claude) answers
    for their case and picks the parts. If the AI cannot be reached, understand() answers from keywords instead.
  - guided: BryTech asks three things (business, what slows it down, three numbers).
  Either way the answers build a live blueprint beside the chat (parts light up, the price and build time update). Then it drafts a message to Boris from the
  answers; the visitor edits it, says how to reach them and sends it from the page (POST /api/lead, delivered
  to the studio's Telegram). If that cannot be delivered, the same message opens in WhatsApp or Telegram.
  Every figure comes from the visitor's own answers and the public price list.
*/

const BIZ: BizId[] = ['clinic', 'beauty', 'fitness', 'auto', 'law', 'school', 'other'];
const PAINS: PainId[] = ['missed', 'noshow', 'phone', 'twice', 'numbers', 'updates'];
const CHANNELS: ChannelId[] = ['whatsapp', 'telegram', 'email', 'call'];
const TIMES: TimeId[] = ['morning', 'afternoon', 'evening', 'any'];
const ORDER: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];
const PAIN_PARTS: Record<PainId, PartId[]> = {
  missed: ['bots', 'crm'],
  noshow: ['booking', 'bots'],
  phone: ['website', 'booking'],
  twice: ['crm'],
  numbers: ['finance'],
  updates: ['portal'],
};
/** pains we point at first for each kind of business (marked "Suggested", never ticked for them) */
const SUGGEST: Record<BizId, PainId[]> = {
  clinic: ['noshow', 'phone'],
  beauty: ['noshow', 'missed'],
  fitness: ['missed', 'numbers'],
  auto: ['updates', 'phone'],
  law: ['updates', 'twice'],
  school: ['missed', 'numbers'],
  other: [],
};
/** where the sliders start for each kind of business (visits a week, ₪ a visit, missed a week); the visitor moves them to their own numbers */
const START: Record<BizId, [number, number, number]> = {
  clinic: [120, 250, 6],
  beauty: [90, 150, 5],
  fitness: [200, 70, 10],
  auto: [40, 450, 2],
  law: [25, 550, 1],
  school: [80, 100, 4],
  other: [60, 180, 4],
};
const WEEKS_PER_MONTH = 52 / 12;
const MAX_TALK = 12;

interface Turn {
  role: 'me' | 'bot';
  text: string;
  chips?: string[];
  parts?: PartId[];
  custom?: boolean;
}

function chosen_(set: Set<PartId>): PartId[] {
  return ORDER.filter((p) => set.has(p));
}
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

/** A message from BryTech: typing dots first, then the words. */
function Bot({ children, delay = 0, pending = false }: { children?: React.ReactNode; delay?: number; pending?: boolean }) {
  return (
    <li className={`bp-msg bp-msg--bot${pending ? ' bp-msg--wait' : ''}`} style={{ ['--d' as string]: `${delay}ms` }}>
      <span className="bp-msg__av" aria-hidden="true">
        <Mark size={18} />
      </span>
      <div className="bp-msg__bubble">
        <span className="bp-msg__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <div className="bp-msg__text">{children}</div>
      </div>
    </li>
  );
}

function Me({ children }: { children: React.ReactNode }) {
  return (
    <li className="bp-msg bp-msg--me">
      <div className="bp-msg__bubble">{children}</div>
    </li>
  );
}

export default function Blueprint({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const t = BLUEPRINT[lang];
  const c = COPY[lang];
  const box = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const started = useRef(Date.now());
  const id = useMemo(() => `BT-${Math.floor(1000 + Math.random() * 9000)}`, []);

  const [step, setStep] = useState(0);
  const [biz, setBiz] = useState<BizId | null>(null);
  const [other, setOther] = useState('');
  const [pains, setPains] = useState<Set<PainId>>(new Set());
  const [visits, setVisits] = useState(60);
  const [price, setPrice] = useState(180);
  const [missed, setMissed] = useState(4);
  const [parts, setParts] = useState<Set<PartId>>(new Set());
  const [note, setNote] = useState('');
  const [noteEdited, setNoteEdited] = useState(false);
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<ChannelId>('whatsapp');
  const [contact, setContact] = useState('');
  const [time, setTime] = useState<TimeId | null>(null);
  const [hp, setHp] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fail'>('idle');
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'guided' | 'talk'>('guided');
  const [talk, setTalk] = useState<Turn[]>([]);
  const [ask, setAsk] = useState('');
  const [thinking, setThinking] = useState(false);
  const [talkBiz, setTalkBiz] = useState('');
  const [brief, setBrief] = useState('');
  const [custom, setCustom] = useState(false);

  // a dialog: the page stops, Escape closes, Tab stays inside
  useEffect(() => {
    setScrollLock(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !box.current) return;
      const f = box.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([tabindex="-1"]), textarea, a[href]');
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

  // each new question scrolls into view after its typing dots, and its first control takes focus
  useEffect(() => {
    const el = thread.current;
    const go = () => el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    go();
    const a = window.setTimeout(go, 750);
    const b = window.setTimeout(() => composer.current?.querySelector<HTMLElement>('button, input, textarea')?.focus({ preventScroll: true }), 780);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [step]);

  // in the talk, each new message scrolls into view
  useEffect(() => {
    if (!talk.length && !thinking) return;
    const el = thread.current;
    const go = () => el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    go();
    const a = window.setTimeout(go, 250);
    return () => clearTimeout(a);
  }, [talk.length, thinking]);

  const talking = mode === 'talk';
  const lastBot = [...talk].reverse().find((x) => x.role === 'bot');
  const talkParts = new Set<PartId>(lastBot?.parts || []);
  const myTurns = talk.filter((x) => x.role === 'me').length;
  const bizLabel = talking ? talkBiz : biz === 'other' ? other.trim() || t.biz.other : biz ? t.biz[biz] : '';
  const shown = step >= 3 ? parts : talking ? talkParts : recommend(pains);
  const figures = (talking || step >= 1) && chosen_(shown).length > 0;
  const chosen = chosen_(shown);
  const withOthers = chosen.some((p) => p !== 'website');
  const quote = quoteFor(chosen);
  const total = quote.total;
  const days = formatDays(quote.days);
  const loss = Math.round(missed * price * WEEKS_PER_MONTH);
  const payback = loss > 0 && total > 0 ? Math.max(1, Math.ceil(total / loss)) : null;
  const partNames = chosen.map((p) => c.parts[p].name);
  const painNames = [...pains].map((p) => t.pains[p]);

  const draft = (ps: PartId[]) => t.draft({ biz: bizLabel, pains: painNames, parts: ps.map((p) => c.parts[p].name), visits });

  const pickBiz = (b: BizId) => {
    setBiz(b);
    const [v, p, m] = START[b];
    setVisits(v);
    setPrice(p);
    setMissed(m);
    if (b !== 'other') window.setTimeout(() => setStep(1), 260);
  };
  const togglePain = (p: PainId) =>
    setPains((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  const build = () => {
    const rec = recommend(pains);
    setParts(rec);
    if (!noteEdited) setNote(draft(ORDER.filter((p) => rec.has(p))));
    setStep(3);
  };
  /** The visitor's own words: Claude answers through /api/chat; without it, understand() does. */
  const sendAsk = async (raw: string) => {
    const text = raw.trim().slice(0, 1200);
    if (!text || thinking || myTurns >= MAX_TALK) return;
    const next: Turn[] = [...talk, { role: 'me', text }];
    setTalk(next);
    setAsk('');
    setMode('talk');
    setThinking(true);
    const t0 = Date.now();
    let res: (Understood & { ok?: boolean }) | null = null;
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang, messages: [{ role: 'bot', text: t.hello }, ...next.map(({ role, text: x }) => ({ role, text: x }))] }),
      });
      const j = (await r.json().catch(() => null)) as (Understood & { ok?: boolean }) | null;
      if (r.ok && j?.ok && j.reply) res = { ...j, parts: (j.parts || []).filter((p) => ORDER.includes(p)) };
    } catch {
      res = null;
    }
    if (!res) res = understand(lang, next.filter((x) => x.role === 'me').map((x) => x.text));
    // a beat of typing even when the answer is instant
    const wait = 700 - (Date.now() - t0);
    if (wait > 0) await new Promise((ok) => window.setTimeout(ok, wait));
    const reply = myTurns + 1 >= MAX_TALK ? `${res.reply}\n\n${t.talkLimit}` : res.reply;
    setTalk([...next, { role: 'bot', text: reply, chips: res.chips, parts: res.parts, custom: res.custom }]);
    if (res.business) setTalkBiz(res.business);
    if (res.brief) setBrief(res.brief);
    setCustom(res.custom);
    setThinking(false);
    window.setTimeout(() => composer.current?.querySelector<HTMLElement>('textarea')?.focus({ preventScroll: true }), 60);
  };

  /** From the talk to the message form: the parts it settled on and a draft in the visitor's words. */
  const toForm = () => {
    const ps = talkParts.size ? new Set(talkParts) : recommend(new Set());
    setParts(ps);
    if (!noteEdited) setNote(brief || t.briefLocal(talk.filter((x) => x.role === 'me').map((x) => x.text).join(' ')));
    setStep(3);
  };

  const togglePart = (p: PartId) => {
    if (step !== 3) return;
    const next = new Set(parts);
    if (next.has(p)) next.delete(p);
    else next.add(p);
    setParts(next);
    if (!noteEdited) setNote(draft(ORDER.filter((x) => next.has(x))));
  };

  const fullText = () =>
    [
      note.trim(),
      '',
      `${t.title} ${id}`,
      partNames.length ? `${t.partsLabel}: ${chosen.map((p) => (quote.pkg ? c.parts[p].name : `${c.parts[p].name} ${formatNis(partPrice(p, withOthers))}`)).join(', ')}${talking && custom ? ` + ${c.pricing.custom.name}` : ''}` : '',
      total ? `${t.total}: ${formatNis(total)} (${PRICING[lang].vat}) · ${days} ${t.days}` : '',
      name.trim() || contact.trim() ? `— ${[name.trim(), contact.trim() ? `${t.channels[channel]}: ${contact.trim()}` : '', time ? t.times[time] : ''].filter(Boolean).join(', ')}` : '',
    ]
      .filter((l, i) => l !== '' || i === 1)
      .join('\n');

  const send = async () => {
    setErr(null);
    if (contact.trim().length < 3) {
      setErr(t.contactError);
      composer.current?.querySelector<HTMLInputElement>('input[name="bp-contact"]')?.focus();
      return;
    }
    setStatus('sending');
    let ok = false;
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id,
          lang,
          biz: bizLabel,
          pains: painNames,
          parts: partNames,
          total,
          days,
          cur: 'ILS',
          price,
          missed,
          loss: talking ? 0 : loss,
          visits: talking ? 0 : visits,
          mode,
          custom: talking && custom,
          transcript: talking ? [{ role: 'bot', text: t.hello }, ...talk.map(({ role, text }) => ({ role, text }))] : [],
          message: note.trim() || draft(chosen),
          name: name.trim(),
          channel: t.channels[channel],
          channelId: channel,
          contact: contact.trim(),
          time: time ? t.times[time] : '',
          page: window.location.pathname,
          hp,
          elapsed: Date.now() - started.current,
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean };
      ok = r.ok && Boolean(j.ok);
    } catch {
      ok = false;
    }
    setStatus(ok ? 'sent' : 'fail');
    setStep(4);
  };

  const sendTelegram = async () => {
    await copyText(fullText());
    setCopied(true);
    window.open(TELEGRAM_URL, '_blank', 'noopener');
  };

  const restart = () => {
    setStep(0);
    setBiz(null);
    setOther('');
    setPains(new Set());
    setNoteEdited(false);
    setStatus('idle');
    setErr(null);
    setCopied(false);
    setMode('guided');
    setTalk([]);
    setAsk('');
    setTalkBiz('');
    setBrief('');
    setCustom(false);
  };

  const sheet = (inline: boolean) => (
    <div className={`bp-sheet${inline ? ' bp-sheet--inline' : ''}`}>
      <div className="bp-sheet__top">
        <p className="bp-sheet__title">
          <span className="bp-sheet__live" aria-hidden="true" />
          {t.live}
        </p>
        <span className="bp-sheet__id num">{id}</span>
      </div>
      {bizLabel && <p className="bp-sheet__biz">{bizLabel}</p>}
      <ul className="bp-sheet__parts" aria-label={t.partsLabel}>
        {ORDER.map((p) => {
          const on = shown.has(p);
          return (
            <li key={p}>
              <button type="button" aria-pressed={on} disabled={step !== 3} onClick={() => togglePart(p)}>
                <span className="bp-sheet__led" aria-hidden="true" />
                <span>{c.parts[p].name}</span>
                <b className="num">
                  {p === 'website' && withOthers && on ? (
                    <>
                      <s>{formatNis(PARTS[0].price)}</s> {formatNis(partPrice(p, true))}
                    </>
                  ) : (
                    formatNis(partPrice(p, withOthers))
                  )}
                </b>
              </button>
            </li>
          );
        })}
      </ul>
      {talking && custom && (
        <p className="bp-sheet__custom">
          <span className="bp-sheet__led is-on" aria-hidden="true" />
          <span>{c.pricing.custom.name}</span>
          <b>{c.pricing.custom.total}</b>
        </p>
      )}
      {step < 1 && !talking && <p className="bp-sheet__hint">{t.liveEmpty}</p>}
      <div className="bp-sheet__figs">
        <div>
          <small>{t.total}</small>
          <b className="num">{figures ? formatNis(total) : '—'}</b>
          {figures && <small>{quote.pkg ? `${PRICING[lang].pack} ${c.pricing.presets[quote.pkg.id]} · ` : ''}{PRICING[lang].vat}</small>}
        </div>
        <div>
          <small>{t.time}</small>
          <b className="num">{figures ? `${days} ${t.days}` : '—'}</b>
        </div>
        {step >= 2 && !talking && (
          <div className="bp-sheet__loss">
            <small>{t.lossNow}</small>
            <b className="num">
              {formatNis(loss)} <span>{t.perMonth}</span>
            </b>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bp" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={`bp__box${step < 1 ? ' is-fresh' : ''}`} role="dialog" aria-modal="true" aria-labelledby="bp-title" data-lenis-prevent="">
        <header className="bp__head">
          <p id="bp-title" className="bp__title">
            <span className="bp__dot" aria-hidden="true" />
            {t.title}
          </p>
          <ol className="bp__steps" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} />
            ))}
          </ol>
          <button type="button" className="bp__x" onClick={onClose} aria-label={t.close}>
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="bp__body">
          <div className="bp__chat">
            <div ref={thread} className="bp__thread" data-lenis-prevent="" role="log" aria-live="polite" aria-label={COPY[lang].nav.contact} tabIndex={0}>
              <ol className="bp__log">
                <Bot>{t.hello}</Bot>
                {talking &&
                  talk.map((x, i) =>
                    x.role === 'me' ? (
                      <Me key={i}>
                        <span className="bp-msg__note">{x.text}</span>
                      </Me>
                    ) : (
                      <Bot key={i} delay={-560}>
                        {x.text.split(/\n{2,}/).map((para, k) => (
                          <p key={k}>{para}</p>
                        ))}
                        {x.parts && x.parts.length > 0 && (
                          <p className="bp-msg__lime">
                            {t.estimate(formatNis(quoteFor(x.parts).total), formatDays(quoteFor(x.parts).days))}
                            {x.custom ? `, ${t.plusCustom}` : ''}
                          </p>
                        )}
                      </Bot>
                    ),
                  )}
                {thinking && <Bot pending />}
                {talking && step >= 3 && (
                  <>
                    <li className="bp-msg bp-msg--sheet">{sheet(true)}</li>
                    <Bot delay={300}>{t.offer}</Bot>
                  </>
                )}
                {!talking && step >= 1 && (
                  <>
                    <Me>{bizLabel}</Me>
                    <Bot delay={150}>{t.q2(bizLabel)}</Bot>
                  </>
                )}
                {!talking && step >= 2 && (
                  <>
                    <Me>{painNames.length ? painNames.join(' · ') : t.noPains}</Me>
                    <Bot delay={150}>{t.q3}</Bot>
                  </>
                )}
                {!talking && step >= 3 && (
                  <>
                    <Me>{t.numbersAnswer(visits, formatNis(price), missed)}</Me>
                    <Bot delay={150}>
                      <p>{t.summary(partNames.join(', '), formatNis(total), days)}</p>
                      {loss > 0 && <p>{t.lossLine(formatNis(loss))}</p>}
                      {payback !== null && payback <= 36 && <p className="bp-msg__lime">{t.payback(payback)}</p>}
                    </Bot>
                    <li className="bp-msg bp-msg--sheet">{sheet(true)}</li>
                    <Bot delay={900}>{t.offer}</Bot>
                  </>
                )}
                {step >= 4 && (
                  <>
                    <Me>
                      <span className="bp-msg__note">{note.trim()}</span>
                    </Me>
                    <Bot delay={350}>
                      <p>
                        <b>{status === 'sent' ? t.sentTitle : t.failTitle}</b>
                      </p>
                      <p>{status === 'sent' ? t.sentBody(t.channelIn[channel]) : t.failBody}</p>
                    </Bot>
                  </>
                )}
              </ol>
            </div>

            <div ref={composer} className={`bp__composer bp__composer--s${step}`} key={`c${step}`}>
              {step === 0 && (
                <>
                  {talking && lastBot?.chips && lastBot.chips.length > 0 && !thinking && myTurns < MAX_TALK && (
                    <div className="bp__chips bp__chips--quick">
                      {lastBot.chips.map((ch, i) => (
                        <button key={ch} type="button" className="bp-chip bp-chip--quick" style={{ ['--i' as string]: i }} onClick={() => sendAsk(ch)}>
                          {ch}
                        </button>
                      ))}
                    </div>
                  )}
                  {myTurns < MAX_TALK && (
                    <form
                      className="bp-ask"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendAsk(ask);
                      }}
                    >
                      <textarea
                        className="bp-ask__input"
                        value={ask}
                        rows={talking ? 1 : 2}
                        maxLength={1200}
                        placeholder={talking ? t.askLabel : t.askPh}
                        aria-label={t.askLabel}
                        onChange={(e) => setAsk(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            sendAsk(ask);
                          }
                        }}
                      />
                      <button type="submit" className="bp-ask__send" disabled={!ask.trim() || thinking} aria-label={t.askSend}>
                        <Send aria-hidden="true" />
                      </button>
                    </form>
                  )}
                  <p className="bp-legal">
                    {LEGAL[lang].noticeChat}{' '}
                    <a href={href('privacy', lang)} target="_blank" rel="noopener">
                      {LEGAL[lang].docs.privacy.h1}
                    </a>
                  </p>
                  {talking && talk.some((x) => x.role === 'bot') && (
                    <div className="bp__acts bp__acts--talk">
                      <button type="button" className="bp__back" onClick={restart}>
                        <RotateCcw aria-hidden="true" />
                        <span>{t.again}</span>
                      </button>
                      <button type="button" className={`btn btn--yellow${lastBot ? ' bp-ready' : ''}`} onClick={toForm} disabled={thinking}>
                        <span>{t.toBoris}</span>
                        <ArrowRight className="flip" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  {!talking && <p className="bp__or">{t.orPick}</p>}
                  {!talking && (
                  <div className="bp__chips">
                    {BIZ.map((b, i) => (
                      <button key={b} type="button" className="bp-chip" style={{ ['--i' as string]: i }} aria-pressed={biz === b} onClick={() => pickBiz(b)}>
                        {t.biz[b]}
                      </button>
                    ))}
                  </div>
                  )}
                  {!talking && biz === 'other' && (
                    <form
                      className="bp__row"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (other.trim()) setStep(1);
                      }}
                    >
                      <input className="bp-input" value={other} onChange={(e) => setOther(e.target.value)} placeholder={t.otherPh} aria-label={t.otherPh} maxLength={80} autoFocus />
                      <button type="submit" className="btn btn--yellow" disabled={!other.trim()}>
                        <span>{t.next}</span>
                        <ArrowRight className="flip" aria-hidden="true" />
                      </button>
                    </form>
                  )}
                </>
              )}

              {step === 1 && (
                <>
                  <div className="bp__chips">
                    {PAINS.map((p, i) => (
                      <button key={p} type="button" className="bp-chip bp-chip--check" style={{ ['--i' as string]: i }} aria-pressed={pains.has(p)} onClick={() => togglePain(p)}>
                        <span className="bp-chip__tick" aria-hidden="true">
                          <Check />
                        </span>
                        <span>{t.pains[p]}</span>
                        {biz && SUGGEST[biz].includes(p) && !pains.has(p) && <em className="bp-chip__tag">{t.suggested}</em>}
                      </button>
                    ))}
                  </div>
                  <div className="bp__acts">
                    <button type="button" className="bp__back" onClick={() => setStep(0)}>
                      {t.back}
                    </button>
                    <button type="button" className="btn btn--yellow" onClick={() => setStep(2)}>
                      <span>{t.next}</span>
                      <ArrowRight className="flip" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="bp__sliders">
                    <Slider label={t.visits} value={visits} set={setVisits} min={5} max={500} stepBy={5} />
                    <Slider label={t.price} value={price} set={setPrice} min={50} max={2000} stepBy={10} fmt={formatNis} />
                    <Slider label={t.missed} value={Math.min(missed, visits)} set={setMissed} min={0} max={Math.max(1, Math.min(60, visits))} stepBy={1} />
                  </div>
                  <p className="bp__loss" aria-live="polite">
                    <span>{t.loss}</span>
                    <b className="num">{formatNis(loss)}</b>
                    <span>{t.perMonth}</span>
                  </p>
                  <div className="bp__acts">
                    <button type="button" className="bp__back" onClick={() => setStep(1)}>
                      {t.back}
                    </button>
                    <button type="button" className="btn btn--yellow" onClick={build}>
                      <span>{t.build}</span>
                      <ArrowRight className="flip" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 3 && (
                <form
                  className="bp-form"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (status !== 'sending') send();
                  }}
                >
                  <label className="bp-form__note">
                    <span>
                      <Pencil aria-hidden="true" /> {t.messageLabel}
                    </span>
                    <textarea
                      value={note}
                      rows={3}
                      maxLength={2000}
                      onChange={(e) => {
                        setNote(e.target.value);
                        setNoteEdited(true);
                      }}
                    />
                  </label>
                  <div className="bp-form__grid">
                    <label className="bp-form__name">
                      <span>{t.name}</span>
                      <input className="bp-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
                    </label>
                    <div className="bp-form__reach">
                      <span id="bp-reach">{t.reach}</span>
                      <div className="bp-seg" role="radiogroup" aria-labelledby="bp-reach">
                        {CHANNELS.map((ch) => (
                          <button key={ch} type="button" role="radio" aria-checked={channel === ch} onClick={() => setChannel(ch)}>
                            {t.channels[ch]}
                          </button>
                        ))}
                      </div>
                      <input
                        className="bp-input"
                        name="bp-contact"
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          setErr(null);
                        }}
                        placeholder={t.contactPh[channel]}
                        aria-label={t.contactPh[channel]}
                        inputMode={channel === 'email' ? 'email' : channel === 'telegram' ? 'text' : 'tel'}
                        autoComplete={channel === 'email' ? 'email' : channel === 'telegram' ? 'off' : 'tel'}
                        aria-invalid={Boolean(err)}
                        aria-describedby={err ? 'bp-err' : undefined}
                        maxLength={120}
                        dir="ltr"
                      />
                      {err && (
                        <small id="bp-err" className="bp-form__err" role="alert">
                          {err}
                        </small>
                      )}
                    </div>
                  </div>
                  <div className="bp-form__time" role="group" aria-label={t.timeLabel}>
                    <span>{t.timeLabel}</span>
                    {TIMES.map((x) => (
                      <button key={x} type="button" className="bp-mini" aria-pressed={time === x} onClick={() => setTime(time === x ? null : x)}>
                        {t.times[x]}
                      </button>
                    ))}
                  </div>
                  {/* a field people never see; bots fill it */}
                  <input className="bp-hp" tabIndex={-1} aria-hidden="true" autoComplete="off" name="company_site" value={hp} onChange={(e) => setHp(e.target.value)} />
                  <p className="bp-legal">
                    {LEGAL[lang].noticeLead}{' '}
                    <a href={href('privacy', lang)} target="_blank" rel="noopener">
                      {LEGAL[lang].docs.privacy.h1}
                    </a>
                  </p>
                  <div className="bp__acts">
                    <button type="button" className="bp__back" onClick={() => setStep(talking ? 0 : 2)}>
                      {t.back}
                    </button>
                    <button type="submit" className="btn btn--yellow btn--lg bp-send" disabled={status === 'sending'}>
                      <Send aria-hidden="true" />
                      <span>{status === 'sending' ? t.sending : t.send}</span>
                    </button>
                  </div>
                </form>
              )}

              {step === 4 && status === 'sent' && (
                <div className="bp-done">
                  <svg className="bp-done__plane" viewBox="0 0 64 64" aria-hidden="true">
                    <path d="M4 30 60 6 44 58 32 38Z" fill="var(--c-lime)" />
                    <path d="M32 38 60 6 22 34Z" fill="#8fbf00" />
                  </svg>
                  <a className="ulink" href={whatsappUrl(fullText())} target="_blank" rel="noopener noreferrer">
                    {t.sentFaster}
                  </a>
                  <button type="button" className="bp__back" onClick={restart}>
                    <RotateCcw aria-hidden="true" />
                    <span>{t.again}</span>
                  </button>
                </div>
              )}

              {step === 4 && status === 'fail' && (
                <div className="bp-fail">
                  <a className="btn btn--yellow btn--lg" href={whatsappUrl(fullText())} target="_blank" rel="noopener noreferrer">
                    <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" className="ic" width={20} height={20} />
                    <span>{t.whatsapp}</span>
                  </a>
                  <button type="button" className="btn btn--line btn--lg" onClick={sendTelegram}>
                    <img loading="lazy" decoding="async" src="/icons/telegram.svg" alt="" className="ic" width={20} height={20} />
                    <span>{t.telegram}</span>
                  </button>
                  {copied && (
                    <p className="bp__note" role="status">
                      {t.copied}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <aside className="bp__aside" aria-label={t.live}>
            {sheet(false)}
          </aside>
        </div>
      </div>
    </div>
  );
}
