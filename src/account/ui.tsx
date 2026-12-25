import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import type { Currency } from './types';
import { locale } from './i18n';

/* ------------------------------------------------------------------ formatting */

export const RATE: Record<Currency, number> = { USD: 1, UAH: 41.5, ILS: 3.65, EUR: 0.92 };
const SIGN: Record<Currency, string> = { USD: '$', UAH: '₴', ILS: '₪', EUR: '€' };

/** `base` is the currency the amount was agreed in: shown as is, any other one as a conversion (≈). */
export function money(usd: number, cur: Currency, lang: Language, base: Currency = 'USD') {
  const v = Math.round(usd * RATE[cur]);
  const n = v.toLocaleString(locale(lang));
  const s = cur === 'UAH' ? `${n} ₴` : `${SIGN[cur]}${n}`;
  return cur === base ? s : `≈ ${s}`;
}

export function fmtDate(iso: string, lang: Language, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale(lang), opts).format(new Date(iso));
}

export function fmtTime(iso: string, lang: Language) {
  return new Intl.DateTimeFormat(locale(lang), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
/** Whole days from today: 0 today, 1 tomorrow, -1 yesterday. */
export function dayDiff(iso: string) {
  return Math.round((startOfDay(new Date(iso)) - startOfDay(new Date())) / 86400000);
}

export function relDay(iso: string, lang: Language, t: (k: 'today' | 'yesterday' | 'tomorrow' | 'inDays' | 'daysAgo', v?: Record<string, number>) => string) {
  const d = dayDiff(iso);
  if (d === 0) return t('today');
  if (d === 1) return t('tomorrow');
  if (d === -1) return t('yesterday');
  if (d > 1 && d < 8) return t('inDays', { n: d });
  if (d < -1 && d > -8) return t('daysAgo', { n: -d });
  return fmtDate(iso, lang);
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

/* ------------------------------------------------------------------ pieces */

export function Btn({
  kind = 'ink',
  size,
  icon,
  children,
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'ink' | 'yellow' | 'line' | 'ghost' | 'danger'; size?: 'sm' | 'lg'; icon?: React.ReactNode }) {
  return (
    <button type="button" className={`ab ab--${kind} ${size ? `ab--${size}` : ''} ${className}`} {...rest}>
      {icon}
      {children && <span>{children}</span>}
    </button>
  );
}

export function Card({
  title,
  action,
  children,
  className = '',
  tone,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  tone?: 'yellow' | 'ink';
}) {
  return (
    <section className={`ac ${tone ? `ac--${tone}` : ''} ${className}`}>
      {(title || action) && (
        <header className="ac__head">
          {title && <h2 className="ac__title">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Badge({ tone = 'muted', children }: { tone?: 'ok' | 'wait' | 'warn' | 'info' | 'muted' | 'ink'; children: React.ReactNode }) {
  return <span className={`abadge abadge--${tone}`}>{children}</span>;
}

export function Ring({ value, size = 132, stroke = 12, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <div className="aring" style={{ width: size, height: size }} role="img" aria-label={label || `${value}%`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="aring__bg" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          className="aring__fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <b className="num">{value}%</b>
    </div>
  );
}

export function Bar({ value, tone }: { value: number; tone?: 'yellow' | 'ink' | 'ok' }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <span className={`abar ${tone ? `abar--${tone}` : ''}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ transform: `scaleX(${shown / 100})` }} />
    </span>
  );
}

/** Six small bars for a monthly figure; the latest month in the signal colour. */
export function Spark({ values }: { values: number[] }) {
  if (!values.length) return null;
  const max = Math.max(...values);
  return (
    <span className="aspark" aria-hidden="true">
      {values.map((v, i) => (
        <i key={i} className={i === values.length - 1 ? 'is-last' : ''} style={{ height: `${Math.max(8, (v / max) * 100)}%`, ['--i' as string]: i }} />
      ))}
    </span>
  );
}

const TINTS = ['#FF5A1F', '#D9DCE1', '#2B3038', '#8E939C'];
export function Avatar({ name, size = 36, tone }: { name: string; size?: number; tone?: number }) {
  const i = tone ?? [...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % TINTS.length;
  const bg = TINTS[i];
  const fg = i === 2 ? '#D9DCE1' : '#121417';
  return (
    <span className="aavatar" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.38 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Empty({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="aempty">
      {icon}
      <p>{children}</p>
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className = '',
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: (id: string, describedBy?: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const hintId = hint || error ? `${id}-hint` : undefined;
  return (
    <div className={`afield ${error ? 'is-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children(id, hintId)}
      {(error || hint) && (
        <small id={hintId} className={error ? 'afield__err' : ''} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="aseg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? 'is-on' : ''} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ modal */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  closeLabel,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  closeLabel: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<Element | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement;
    const el = box.current;
    const first = el?.querySelector<HTMLElement>('input, textarea, select, button:not(.amodal__x)');
    (first || el)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && el) {
        const f = [...el.querySelectorAll<HTMLElement>('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.hasAttribute('disabled'));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-locked');
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="amodal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={`amodal__box ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header className="amodal__head">
          <h2>{title}</h2>
          <button type="button" className="amodal__x" onClick={onClose} aria-label={closeLabel}>
            <X aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ toasts */

let toasts: { id: number; text: string }[] = [];
const toastListeners = new Set<() => void>();
export function toast(text: string) {
  const id = Date.now() + Math.random();
  toasts = [...toasts, { id, text }];
  toastListeners.forEach((l) => l());
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== id);
    toastListeners.forEach((l) => l());
  }, 3200);
}
export function Toasts() {
  const list = useSyncExternalStore(
    (cb) => {
      toastListeners.add(cb);
      return () => toastListeners.delete(cb);
    },
    () => toasts,
    () => toasts,
  );
  return (
    <div className="atoasts" role="status" aria-live="polite">
      {list.map((x) => (
        <div key={x.id} className="atoast">
          <span className="atoast__dot" aria-hidden="true" />
          {x.text}
        </div>
      ))}
    </div>
  );
}

/** Read a small file as a data URL. */
export function readFile(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
