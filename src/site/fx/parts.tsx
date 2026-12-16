import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { reducedMotion, useMotionSwitch } from './engine';

/* ---------------------------------------------------------------- brand */

/**
 * The BryTech mark: a B built from three parts (a spine and two modules),
 * the way every system is built from parts. Each part is its own shape so it can move.
 */
export const MARK_PATHS = {
  spine: 'M7 9.8A2.8 2.8 0 0 1 12.6 9.8V30.2A2.8 2.8 0 0 1 7 30.2Z',
  top: 'M16 7H25.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V8.6A1.6 1.6 0 0 1 16 7Z',
  bottom: 'M16 21.4H27.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V23A1.6 1.6 0 0 1 16 21.4Z',
};

export function Mark({ size = 28, tone = 'ink' }: { size?: number; tone?: 'ink' | 'paper' }) {
  const solid = tone === 'ink' ? 'var(--ink)' : 'var(--paper)';
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path className="mark__spine" d={MARK_PATHS.spine} fill={solid} />
      <path className="mark__top" d={MARK_PATHS.top} fill={solid} />
      <path className="mark__bottom" d={MARK_PATHS.bottom} fill="var(--yellow)" />
    </svg>
  );
}

/** A stand-in logo for the client's own company inside the phone screens (not the BryTech mark). */
export function ClientLogo({ size = 22 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="var(--ink)" />
      <path d="M12 24c3-7 13-7 16 0" fill="none" stroke="var(--yellow)" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="20" cy="15" r="3.2" fill="var(--yellow)" />
    </svg>
  );
}

/** ( LABEL ) in bracket caps, the signature of the brand. */
export function Br({ children, plus, className = '' }: { children: React.ReactNode; plus?: boolean; className?: string }) {
  return (
    <span className={`br ${className}`}>
      {plus && <span className="br__plus">+</span>}
      <span className="br__in">{children}</span>
    </span>
  );
}

/* ---------------------------------------------------------------- giant word */

/**
 * A word set to the exact width of its box; letters drop in one by one on load.
 * Decorative: the real heading lives elsewhere, so it is hidden from screen readers.
 */
/* Width of each giant word at font-size 1 (measured in Chrome with the site's fonts at weight 800, plus 0.045 for the untracked last letter).
   With it the server-rendered word already has its fitted size, so nothing moves when the page wakes up. */
const GIANT_EM: Record<string, number> = {
  SYSTEMS: 4.7677, PARTS: 3.4081, PRICE: 3.157, ABOUT: 3.7502, HELLO: 3.3711, CREDITS: 4.5138,
  СИСТЕМЫ: 5.2556, МОДУЛИ: 4.5509, ЦЕНА: 2.8633, 'О НАС': 3.172, ПРИВЕТ: 4.0769, АВТОРЫ: 4.3498,
  СИСТЕМИ: 5.0987, МОДУЛІ: 4.0928, ЦІНА: 2.5423, 'ПРО НАС': 4.5687, ПРИВІТ: 3.7559, АВТОРИ: 4.1928,
  מערכות: 3.3413, רכיבים: 2.9716, מחיר: 2.1773, אודות: 2.5681, שלום: 2.4381, קרדיטים: 3.7398,
};

export function GiantWord({ word, className = '', delay = 0 }: { word: string; className?: string; delay?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const fit = () => {
      const b = box.current;
      const p = probe.current;
      if (!b || !p) return;
      const natural = p.getBoundingClientRect().width;
      // the last letter keeps its full width (no negative tracking after it), so 0.045em is added
      if (natural > 0) setSize((100 * b.clientWidth) / (natural + 4.5));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      fit();
      requestAnimationFrame(() => setReady(true));
    });
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [word]);

  return (
    <div
      ref={box}
      className={`giant ${ready ? 'is-ready' : ''} ${className}`}
      aria-hidden="true"
      style={GIANT_EM[word] ? ({ ['--em' as string]: GIANT_EM[word] } as React.CSSProperties) : undefined}
    >
      <span ref={probe} className="giant__probe">
        {word}
      </span>
      <span className="giant__word" style={{ fontSize: size ? `${size}px` : undefined }}>
        {Array.from(word).map((ch, i) => (
          <span key={i} className="giant__ch" style={{ ['--i' as string]: i, ['--d' as string]: `${delay}ms` }}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- words in masks */

/** Splits a line into words that rise out of masks when the block enters the screen. */
export function Words({ text, base = 0 }: { text: string; base?: number }) {
  return (
    <>
      {text.split(' ').map((w, i, a) => (
        <React.Fragment key={i}>
          <span className="w">
            <span className="w__in" style={{ ['--i' as string]: base + i }}>
              {w}
            </span>
          </span>
          {i < a.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </>
  );
}

/* ---------------------------------------------------------------- tickers */

export function Ticker({
  items,
  reverse,
  speed = 40,
  className = '',
}: {
  items: string[];
  reverse?: boolean;
  speed?: number;
  className?: string;
}) {
  const row = (hidden: boolean) => (
    <span className="ticker__row" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="ticker__item">
          {i % 2 === 0 && <span className="br__plus">+</span>}
          <span className="br__in">{t}</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className={`ticker ${reverse ? 'ticker--rev' : ''} ${className}`} style={{ ['--t' as string]: `${speed}s` }}>
      <div className="ticker__track">
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}

/** Big type marquee that speeds up and leans with the scroll. */
export function VelocityMarquee({ items, base = -2.2, className = '' }: { items: string[]; base?: number; className?: string }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const smooth = useSpring(vel, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(smooth, [-2500, 0, 2500], [7, 0, -7]);
  const dir = useRef(1);
  const pct = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
  const reduced = reducedMotion();

  useAnimationFrame((_, delta) => {
    if (reducedMotion()) return;
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    x.set(x.get() + (rtl ? -move : move));
  });

  const seq = (hidden: boolean) => (
    <span className="vmq__seq" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="vmq__item">
          {t}
          <span className="vmq__star" aria-hidden="true">
            *
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <div className={`vmq ${className}`} dir="ltr">
      <m.div className="vmq__track" style={{ x: pct, skewX: reduced ? 0 : skew }}>
        {seq(false)}
        {seq(true)}
      </m.div>
    </div>
  );
}

/** Stops (or restarts) everything that moves by itself, on the whole site. */
export function MotionSwitch({ off: offLabel, on: onLabel, className = 'br br--link' }: { off: string; on: string; className?: string }) {
  const [off, toggle] = useMotionSwitch();
  const Icon = off ? Play : Pause;
  return (
    <button type="button" className={`${className} mswitch`} onClick={toggle}>
      <Icon aria-hidden="true" />
      <span>{off ? onLabel : offLabel}</span>
    </button>
  );
}

/* ---------------------------------------------------------------- counter */

/** Rolls a figure up from zero when it enters the screen. Keeps prefixes and suffixes ($0, 15+). */
export function Counter({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  const [shown, setShown] = useState(m ? `${m[1]}0${m[3]}` : value);

  useEffect(() => {
    // set here, not in the first render, so the page matches its pre-rendered HTML
    if (reducedMotion()) return setShown(value);
    if (!inView || !m) return;
    const to = parseInt(m[2], 10);
    const c = animate(0, to, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(`${m[1]}${Math.round(v)}${m[3]}`),
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  return (
    <span ref={ref} className={`num ${className}`}>
      {shown}
    </span>
  );
}

/* ---------------------------------------------------------------- stickers */

export function Bubble({ className = '' }: { className?: string }) {
  return (
    <svg className={`sticker ${className}`} viewBox="0 0 120 110" aria-hidden="true">
      <path
        d="M60 4C91 4 116 24 116 50C116 76 91 96 60 96C53 96 46 95 40 93L14 106L21 83C10 74 4 63 4 50C4 24 29 4 60 4Z"
        fill="currentColor"
      />
      <circle cx="38" cy="50" r="7" fill="var(--paper)" />
      <circle cx="60" cy="50" r="7" fill="var(--paper)" />
      <circle cx="82" cy="50" r="7" fill="var(--paper)" />
    </svg>
  );
}

export function Flower({ className = '' }: { className?: string }) {
  // eight round petals around a centre
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return <circle key={i} cx={60 + Math.cos(a) * 30} cy={60 + Math.sin(a) * 30} r="26" />;
  });
  return (
    <svg className={`sticker ${className}`} viewBox="0 0 120 120" aria-hidden="true">
      <g fill="currentColor">
        {petals}
        <circle cx="60" cy="60" r="32" />
      </g>
    </svg>
  );
}

export function Star({ className = '' }: { className?: string }) {
  return (
    <svg className={`sticker ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="currentColor">
        {[0, 60, 120].map((r) => (
          <rect key={r} x="41" y="4" width="18" height="92" rx="9" transform={`rotate(${r} 50 50)`} />
        ))}
      </g>
    </svg>
  );
}

/** Spins a sticker with the scroll of the page. */
export function SpinOnScroll({ children, turns = 0.5, className = '' }: { children: React.ReactNode; turns?: number; className?: string }) {
  const { scrollY } = useScroll();
  const rotate = useTransform(scrollY, (v) => (reducedMotion() ? 0 : (v / 1000) * 360 * turns));
  return (
    <m.div className={className} style={{ rotate }} aria-hidden="true">
      {children}
    </m.div>
  );
}
