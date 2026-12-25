import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Bot as BotIcon, CalendarCheck, Check, Globe, MonitorSmartphone, Pencil, RotateCcw, Send, Users, Wallet, X, type LucideIcon } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { COPY, currencyFor, formatDays, formatPrice, quoteFor, type PartId } from '../content';
import { copyText, href, TELEGRAM_URL, whatsappUrl } from '../lib';
import { LEGAL } from '../legalCopy';
import { Mark } from '../fx/parts';
import { setScrollLock } from '../fx/engine';
import { BLUEPRINT, type ChannelId, type TimeId } from './copy';
import { lostFor, monthlyLoss, PROFILES, say, stops, valueRange, type BizId } from './profiles';
import { detectBiz, understand, type Understood } from './understand';
import { Demo, Rolling, TypedArea, Welcome } from './pieces';
import './blueprint.css';

/*
  The system blueprint: a short conversation that ends in a message to the studio.
  - guided: the visitor picks a field; the problems, the three sliders and the live example all come from that
    field's profile (profiles.ts).
  - talk: they describe the business in their own words; /api/chat (Claude) answers and picks the parts. If the AI
    cannot be reached, understand() answers from keywords instead.
  - direct: "send a message" is there at every step and opens the message form with whatever is known so far.
  The answers light up the system beside the chat and write the message; the visitor edits it, says how to reach them
  and sends it (POST /api/lead, delivered to the studio's Telegram) or opens the same text in WhatsApp.
  No prices are shown here: the quote is the reason to send the message. The only money on screen comes from the
  visitor's own sliders.
*/

const CHANNELS: ChannelId[] = ['whatsapp', 'call', 'email', 'telegram'];
const TIMES: TimeId[] = ['morning', 'afternoon', 'evening', 'any'];
const ORDER: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];
const ICONS: Record<PartId, LucideIcon> = { website: Globe, booking: CalendarCheck, crm: Users, bots: BotIcon, portal: MonitorSmartphone, finance: Wallet };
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
function recommend(biz: BizId | null, pains: Set<number>): Set<PartId> {
  const list = biz ? PROFILES[biz].pains : [];
  // nothing ticked: what this field needs most
  const from = pains.size ? list.filter((_, i) => pains.has(i)) : list.filter((p) => p.common);
  return new Set<PartId>(['website', ...from.flatMap((p) => p.parts)]);
}

/** A slider over a list of round numbers, so a small business and a large one both get useful steps. */
function Slider({ label, value, set, list, fmt = (n) => n.toLocaleString('en-US') }: { label: string; value: number; set: (n: number) => void; list: number[]; fmt?: (n: number) => string }) {
  const at = list.reduce((best, x, i) => (Math.abs(x - value) < Math.abs(list[best] - value) ? i : best), 0);
  const last = Math.max(1, list.length - 1);
  return (
    <label className="bp-slider" style={{ ['--v' as string]: at / last }}>
      <span className="bp-slider__top">
        <span>{label}</span>
        <b className="num">{fmt(value)}</b>
      </span>
      <input type="range" min={0} max={last} step={1} value={at} aria-valuetext={fmt(value)} onChange={(e) => set(list[Number(e.target.value)] ?? value)} />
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
  const [peek, setPeek] = useState<BizId>('dental');
  const [pains, setPains] = useState<Set<number>>(new Set());
  const [volume, setVolume] = useState(0);
  const [value, setValue] = useState(0);
  const [lost, setLost] = useState(0);
  const [lostTouched, setLostTouched] = useState(false);
  /** how many of the guided questions are answered; the form can open before all of them are */
  const [done, setDone] = useState(0);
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
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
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
    // the opening is read from its headline down
    const go = () => el?.scrollTo({ top: step === 0 ? 0 : el.scrollHeight, behavior: 'smooth' });
    go();
    const a = window.setTimeout(go, 750);
    const b = window.setTimeout(() => {
      // on a phone, focusing a text field would throw the keyboard over the question; the opening is read first
      const el = composer.current?.querySelector<HTMLElement>('button, input, textarea');
      const typing = el?.matches('textarea, input:not([type="range"])') && window.matchMedia('(pointer: coarse)').matches;
      if (step === 0 || typing) box.current?.focus({ preventScroll: true });
      else el?.focus({ preventScroll: true });
    }, 780);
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
  const profile = biz ? PROFILES[biz] : null;
  const bizLabel = talking ? talkBiz : biz === 'other' ? other.trim() || say(PROFILES.other.name, lang) : biz ? say(PROFILES[biz].name, lang) : '';
  const shown = step >= 3 ? parts : talking ? talkParts : step >= 1 ? recommend(biz, pains) : new Set<PartId>();
  const chosen = chosen_(shown);
  const quote = quoteFor(chosen, lang);
  const money = (n: number) => formatPrice(n, lang);
  const days = formatDays(quote.days);
  const loss = profile && !talking ? monthlyLoss(profile, value, lost) : 0;
  const partNames = chosen.map((p) => c.parts[p].name);
  const painNames = profile ? profile.pains.filter((_, i) => pains.has(i)).map((p) => say(p.t, lang)) : [];
  const numbers = profile && !talking ? [`${say(profile.volume.label, lang)}: ${volume.toLocaleString('en-US')}`, `${say(profile.value.label, lang)}: ${money(value)}`, `${say(profile.lost.label, lang)}: ${lost}`] : [];
  const demoBiz: BizId = talking ? detectBiz(talk.filter((x) => x.role === 'me').map((x) => x.text)) || 'other' : step >= 1 && biz ? biz : peek;

  const draft = (ps: PartId[], withNumbers: boolean) => t.draft({ biz: bizLabel, pains: painNames, parts: ps.map((p) => c.parts[p].name), numbers: withNumbers ? numbers : [] });

  const goTo = (n: number) => {
    setStep(n);
    setDone(n);
  };
  const pickBiz = (b: BizId) => {
    const p = PROFILES[b];
    if (b !== biz) {
      setPains(new Set());
      setVolume(p.volume.start);
      setValue(valueRange(b, lang).start);
      setLost(p.lost.start);
      setLostTouched(false);
    }
    setBiz(b);
    setPeek(b);
    // the card shows it was picked before the question changes
    if (b !== 'other') window.setTimeout(() => goTo(1), 380);
  };
  const moveVolume = (n: number) => {
    setVolume(n);
    if (!profile?.ofVolume) return;
    if (!lostTouched) setLost(lostFor(profile, n));
    else if (lost > n) setLost(n);
  };
  const togglePain = (p: number) =>
    setPains((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  /** To the message form, after the questions or straight from any of them. */
  const build = (answered: number) => {
    const rec = answered >= 1 ? recommend(biz, pains) : new Set<PartId>();
    setParts(rec);
    if (!noteEdited) setNote(answered < 1 && ask.trim() ? t.briefLocal(ask.trim()) : draft(chosen_(rec), answered >= 3));
    setDone(answered);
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
    setParts(new Set(talkParts));
    if (!noteEdited) setNote(brief || t.briefLocal(talk.filter((x) => x.role === 'me').map((x) => x.text).join(' ')));
    setStep(3);
  };

  const togglePart = (p: PartId) => {
    if (step !== 3) return;
    const next = new Set(parts);
    if (next.has(p)) next.delete(p);
    else next.add(p);
    setParts(next);
    if (!noteEdited && !talking) setNote(draft(chosen_(next), done >= 3));
  };

  const fullText = () =>
    [
      note.trim(),
      '',
      `${t.title} ${id}`,
      partNames.length ? `${t.partsLabel}: ${partNames.join(', ')}${talking && custom ? ` + ${c.pricing.custom.name}` : ''}` : '',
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
          // for the studio only: the page never shows it
          total: quote.total,
          days: chosen.length ? days : '',
          cur: currencyFor(lang),
          numbers: done >= 3 ? numbers : [],
          loss: done >= 3 ? loss : 0,
          mode,
          custom: talking && custom,
          transcript: talking ? [{ role: 'bot', text: t.hello }, ...talk.map(({ role, text }) => ({ role, text }))] : [],
          message: note.trim() || draft(chosen, done >= 3),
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
    goTo(0);
    setBiz(null);
    setOther('');
    setPains(new Set());
    setNote('');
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
          {bizLabel || t.live}
        </p>
        <span className="bp-sheet__id num">{id}</span>
      </div>
      {!inline && <Demo key={demoBiz} biz={demoBiz} lang={lang} />}
      <ul className="bp-sheet__parts" aria-label={t.partsLabel}>
        {ORDER.map((p, i) => {
          const on = shown.has(p);
          const Icon = ICONS[p];
          return (
            <li key={p} style={{ ['--i' as string]: i }}>
              <button type="button" aria-pressed={on} disabled={step !== 3} onClick={() => togglePart(p)}>
                <Icon aria-hidden="true" />
                <span>{c.parts[p].name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {talking && custom && (
        <p className="bp-sheet__custom">
          <span className="bp-sheet__led is-on" aria-hidden="true" />
          <span>{c.pricing.custom.name}</span>
        </p>
      )}
      {chosen.length === 0 && step < 3 && <p className="bp-sheet__hint">{t.liveEmpty}</p>}
      {chosen.length > 0 && (
        <div className="bp-sheet__figs">
          <div>
            <small>{t.time}</small>
            <b className="num">
              {days} <span>{t.days}</span>
            </b>
          </div>
          {(step === 2 || (step >= 3 && done >= 3)) && loss > 0 && (
            <div className="bp-sheet__loss">
              <small>{t.lossNow}</small>
              <b className="num">
                <Rolling value={loss} fmt={money} />
              </b>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="bp" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={`bp__box${step < 1 ? ' is-fresh' : ''}`} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="bp-title" data-lenis-prevent="">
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
              {!talking && step === 0 && <Welcome lang={lang} biz={biz} peek={peek} onPeek={setPeek} onPick={pickBiz} />}
              <ol className="bp__log">
                {talking && <Bot>{t.hello}</Bot>}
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
                          <p className="bp-msg__lime">{[...x.parts.map((p) => c.parts[p].name), ...(x.custom ? [c.pricing.custom.name] : [])].join(' · ')}</p>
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
                {!talking && done >= 1 && (
                  <>
                    <Me>{bizLabel}</Me>
                    {(step === 1 || done >= 2) && <Bot delay={150}>{t.q2(bizLabel)}</Bot>}
                  </>
                )}
                {!talking && done >= 2 && (
                  <>
                    <Me>{painNames.length ? painNames.join(' · ') : t.noPains}</Me>
                    {(step === 2 || done >= 3) && <Bot delay={150}>{t.q3}</Bot>}
                  </>
                )}
                {!talking && step >= 3 && (
                  <>
                    {done >= 3 && (
                      <>
                        <Me>{numbers.join(' · ')}</Me>
                        <Bot delay={150}>
                          <p>{t.summary(partNames.join(', '))}</p>
                          {loss > 0 && <p className="bp-msg__lime">{t.lossLine(money(loss))}</p>}
                        </Bot>
                        <li className="bp-msg bp-msg--sheet">{sheet(true)}</li>
                      </>
                    )}
                    <Bot delay={done >= 3 ? 900 : 150}>{t.offer}</Bot>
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
                  {!talking && biz === 'other' && (
                    <form
                      className="bp__row"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (other.trim()) goTo(1);
                      }}
                    >
                      <input className="bp-input" value={other} onChange={(e) => setOther(e.target.value)} placeholder={t.otherPh} aria-label={t.otherPh} maxLength={80} autoFocus />
                      <button type="submit" className="btn btn--yellow" disabled={!other.trim()}>
                        <span>{t.next}</span>
                        <ArrowRight className="flip" aria-hidden="true" />
                      </button>
                    </form>
                  )}
                  {!talking && biz !== 'other' && <p className="bp__or">{t.orTell}</p>}
                  {talking && lastBot?.chips && lastBot.chips.length > 0 && !thinking && myTurns < MAX_TALK && (
                    <div className="bp__chips bp__chips--quick">
                      {lastBot.chips.map((ch, i) => (
                        <button key={ch} type="button" className="bp-chip bp-chip--quick" style={{ ['--i' as string]: i }} onClick={() => sendAsk(ch)}>
                          {ch}
                        </button>
                      ))}
                    </div>
                  )}
                  {myTurns < MAX_TALK && (talking || biz !== 'other') && (
                    <form
                      className="bp-ask"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendAsk(ask);
                      }}
                    >
                      <TypedArea
                        className="bp-ask__input"
                        value={ask}
                        rows={1}
                        maxLength={1200}
                        examples={talking ? [] : t.askEx}
                        placeholder={t.askLabel}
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
                        <span>{t.toForm}</span>
                        <ArrowRight className="flip" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              )}

              {step === 1 && (
                <>
                  <div className="bp__chips">
                    {(profile?.pains || []).map((p, i) => (
                      <button key={i} type="button" className="bp-chip bp-chip--check" style={{ ['--i' as string]: i }} aria-pressed={pains.has(i)} onClick={() => togglePain(i)}>
                        <span className="bp-chip__tick" aria-hidden="true">
                          <Check />
                        </span>
                        <span>{say(p.t, lang)}</span>
                        {p.common && !pains.has(i) && <em className="bp-chip__tag">{t.common}</em>}
                      </button>
                    ))}
                  </div>
                  <div className="bp__acts">
                    <button type="button" className="bp__back" onClick={() => goTo(0)}>
                      {t.back}
                    </button>
                    <button type="button" className="btn btn--yellow" onClick={() => goTo(2)}>
                      <span>{pains.size ? t.next : t.noPains}</span>
                      <ArrowRight className="flip" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 2 && profile && (
                <>
                  <div className="bp__sliders">
                    <Slider label={say(profile.volume.label, lang)} value={volume} set={moveVolume} list={stops(profile.volume)} />
                    <Slider label={say(profile.value.label, lang)} value={value} set={setValue} list={stops(valueRange(biz!, lang))} fmt={money} />
                    <Slider
                      label={say(profile.lost.label, lang)}
                      value={lost}
                      set={(n) => {
                        setLost(n);
                        setLostTouched(true);
                      }}
                      list={stops({ min: 0, max: profile.ofVolume ? Math.min(profile.lost.max, volume) : profile.lost.max })}
                    />
                  </div>
                  <p className={`bp__loss${loss ? '' : ' is-zero'}`}>
                    <span>{t.loss}</span>
                    <b className="num">
                      <Rolling value={loss} fmt={money} />
                    </b>
                    <span>{t.perMonth}</span>
                  </p>
                  <div className="bp__acts">
                    <button type="button" className="bp__back" onClick={() => goTo(1)}>
                      {t.back}
                    </button>
                    <button type="button" className="btn btn--yellow" onClick={() => build(3)}>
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
                    <button type="button" className="bp__back" onClick={() => goTo(talking ? 0 : Math.min(done, 2))}>
                      {t.back}
                    </button>
                    <button type="submit" className="btn btn--yellow btn--lg bp-send" disabled={status === 'sending'}>
                      <Send aria-hidden="true" />
                      <span>{status === 'sending' ? t.sending : t.send}</span>
                    </button>
                  </div>
                  <a className="bp-wa" href={whatsappUrl(fullText())} target="_blank" rel="noopener noreferrer">
                    <img src="/icons/whatsapp.svg" alt="" width={18} height={18} />
                    <span>{t.orWhatsapp}</span>
                  </a>
                </form>
              )}

              {step < 3 && !talking && (
                <p className="bp-direct">
                  <span>{t.directHint}</span>
                  <button type="button" onClick={() => build(step)}>
                    <Send aria-hidden="true" />
                    {t.direct}
                  </button>
                </p>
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
