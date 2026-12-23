import { useEffect, useRef, useState, type TextareaHTMLAttributes } from 'react';
import { BookOpen, Building2, Calculator, Car, Dumbbell, HeartPulse, Scale, Scissors, Shapes, Smile, Sparkles, Wrench, type LucideIcon } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { Mark } from '../fx/parts';
import { motionOff } from '../fx/engine';
import { BLUEPRINT } from './copy';
import { BIZ, PROFILES, say, type BizId } from './profiles';

const ICONS: Record<BizId, LucideIcon> = { dental: Smile, clinic: HeartPulse, hair: Scissors, beauty: Sparkles, fitness: Dumbbell, garage: Car, law: Scale, accountant: Calculator, lessons: BookOpen, home: Wrench, realestate: Building2, other: Shapes };

/** motion is off by the site's own switch or by the system setting */
const still = () => motionOff() || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The opening: one promise and the fields as cards. The example beside it walks through the fields until a card is touched. */
export function Welcome({ lang, biz, peek, onPeek, onPick }: { lang: Language; biz: BizId | null; peek: BizId; onPeek: (b: BizId) => void; onPick: (b: BizId) => void }) {
  const t = BLUEPRINT[lang];
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || biz || still()) return;
    const id = window.setTimeout(() => onPeek(BIZ[(BIZ.indexOf(peek) + 1) % (BIZ.length - 1)]), 5200);
    return () => clearTimeout(id);
  }, [held, biz, peek, onPeek]);
  const look = (b: BizId) => {
    setHeld(true);
    if (!biz) onPeek(b);
  };
  const words = (line: string, from: number) =>
    line.split(' ').map((w, i) => (
      <span key={i} className="bp-hero__w" style={{ ['--i' as string]: from + i }}>
        {w}{' '}
      </span>
    ));
  return (
    <div className="bp-hero">
      <h2>
        {words(t.heroA, 0)}
        <em>{words(t.heroB, t.heroA.split(' ').length)}</em>
      </h2>
      <p>{t.heroSub}</p>
      <div className="bp-cards">
        {BIZ.map((b, i) => {
          const Icon = ICONS[b];
          return (
            <button key={b} type="button" className={`bp-field${peek === b && !biz ? ' is-peek' : ''}`} style={{ ['--i' as string]: i }} aria-pressed={biz === b} onClick={() => onPick(b)} onPointerEnter={(e) => e.pointerType === 'mouse' && look(b)} onFocus={() => look(b)}>
              <Icon aria-hidden="true" />
              <span>{say(PROFILES[b].name, lang)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The system at work in this field: a customer writes, the answer comes back, the owner sees the result. */
export function Demo({ biz, lang }: { biz: BizId; lang: Language }) {
  const t = BLUEPRINT[lang];
  const [ask, answer, result] = PROFILES[biz].demo;
  const Icon = ICONS[biz];
  return (
    <figure className="bp-demo">
      <figcaption>
        <Icon aria-hidden="true" />
        <span>{say(PROFILES[biz].name, lang)}</span>
        <small>{t.example}</small>
      </figcaption>
      <p className="bp-demo__in">{say(ask, lang)}</p>
      <p className="bp-demo__out">{say(answer, lang)}</p>
      <p className="bp-demo__done">
        <Mark size={16} />
        <span>
          <small>{t.saw}</small>
          {say(result, lang)}
        </span>
      </p>
    </figure>
  );
}

/** A figure that runs to its new value. */
export function Rolling({ value, fmt }: { value: number; fmt: (n: number) => string }) {
  const [now, setNow] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    if (still()) {
      at.current = value;
      setNow(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (time: number) => {
      const k = Math.min(1, Math.max(0, (time - t0) / 420));
      at.current = k === 1 ? value : Math.round(from + (value - from) * (1 - (1 - k) ** 3));
      setNow(at.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{fmt(now)}</>;
}

/** A text field whose placeholder types out examples while it is empty. */
export function TypedArea({ examples, placeholder, ...rest }: { examples: string[]; placeholder: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const empty = !rest.value;
  useEffect(() => {
    const el = ref.current;
    if (!el || !empty) return;
    if (!examples.length || still()) {
      el.placeholder = examples[0] || placeholder;
      return;
    }
    let n = 0;
    let len = 0;
    let id = 0;
    const type = () => {
      const text = examples[n % examples.length];
      len += 1;
      el.placeholder = text.slice(0, len);
      if (len < text.length) id = window.setTimeout(type, 38);
      else {
        n += 1;
        len = 0;
        id = window.setTimeout(type, 2600);
      }
    };
    id = window.setTimeout(type, 1100);
    return () => clearTimeout(id);
  }, [examples, placeholder, empty]);
  return <textarea ref={ref} {...rest} />;
}
