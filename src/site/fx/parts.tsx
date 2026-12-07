import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'motion/react';
import { reducedMotion } from './engine';

/* ---------------------------------------------------------------- brand */

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="var(--yellow)" />
      <path
        d="M13 9.5H23.5C27.3 9.5 29.8 11.6 29.8 14.8C29.8 17 28.4 18.7 26 19.3C29 19.8 31 21.9 31 25.1C31 28.8 28.1 30.5 23.8 30.5H13V9.5ZM17.6 13.5V17.8H22.6C24.6 17.8 25.6 16.9 25.6 15.6C25.6 14.3 24.6 13.5 22.6 13.5H17.6ZM17.6 21.4V26.5H23C25.2 26.5 26.4 25.6 26.4 24C26.4 22.4 25.2 21.4 23 21.4H17.6Z"
        fill="var(--ink)"
      />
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
      if (natural > 0) setSize((100 * b.clientWidth) / natural);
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
    <div ref={box} className={`giant ${ready ? 'is-ready' : ''} ${className}`} aria-hidden="true">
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
    if (reduced) return;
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
      <motion.div className="vmq__track" style={{ x: pct, skewX: reduced ? 0 : skew }}>
        {seq(false)}
        {seq(true)}
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- counter */

/** Rolls a figure up from zero when it enters the screen. Keeps prefixes and suffixes ($0, 15+). */
export function Counter({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  const [shown, setShown] = useState(m && !reducedMotion() ? `${m[1]}0${m[3]}` : value);

  useEffect(() => {
    if (!inView || !m || reducedMotion()) return;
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
    <motion.div className={className} style={{ rotate }} aria-hidden="true">
      {children}
    </motion.div>
  );
}
