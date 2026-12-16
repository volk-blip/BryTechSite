import React, { useEffect, useRef, useState } from 'react';
import { m, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, Shield } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { COPY, CONTACTS, LANGS, Route } from './content';
import { BRAND } from './brandCopy';
import { href, INSTAGRAM_URL, TELEGRAM_URL, whatsappUrl } from './lib';
import { Br, Mark, MotionSwitch, Star, Words } from './fx/parts';
import { LEGAL, LEGAL_ROUTES } from './legalCopy';
import { reducedMotion } from './fx/engine';
import { openBlueprint } from './blueprint/bus';
import { BLUEPRINT } from './blueprint/copy';

const NAV_ROUTES: Route[] = ['systems', 'pricing', 'studio', 'contact'];
type NavKey = 'systems' | 'pricing' | 'studio' | 'contact';

export function Brand({ label }: { label: string }) {
  return (
    <a className="brand" href={href('home')} aria-label={label}>
      <Mark size={30} />
      <span className="brand__word">BryTech</span>
    </a>
  );
}

function LangSelect({ lang, onChange, label }: { lang: Language; onChange: (l: Language) => void; label: string }) {
  return (
    <label className="lang br">
      <span className="br__in">
        <select value={lang} onChange={(e) => onChange(e.target.value as Language)} aria-label={label}>
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.short}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.3 });
  return <m.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

export function SiteNav({
  lang,
  route,
  onLang,
}: {
  lang: Language;
  route: Route;
  onLang: (l: Language) => void;
}) {
  const c = COPY[lang];
  const b = BRAND[lang];
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const last = useRef(0);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // hide while reading down, come back on the first scroll up
      if (Math.abs(y - last.current) > 6) {
        setHidden(y > last.current && y > 240);
        last.current = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [route]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.documentElement.classList.add('is-locked');
    window.addEventListener('keydown', onKey);
    closeBtn.current?.focus();
    return () => {
      document.documentElement.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const label = (r: Route) => c.nav[r as NavKey];

  return (
    <>
      <Progress />
      <header className={`nav${scrolled ? ' is-scrolled' : ''}${hidden && !open ? ' is-hidden' : ''}`}>
        <div className="wrap nav__in">
          <Brand label={c.nav.home} />
          <nav className="nav__links" aria-label="Main">
            {NAV_ROUTES.map((r) => (
              <a key={r} className="br br--link" href={href(r)} aria-current={route === r ? 'page' : undefined}>
                <span className="br__in">{label(r)}</span>
              </a>
            ))}
          </nav>
          <div className="nav__actions">
            <LangSelect lang={lang} onChange={onLang} label={c.nav.language} />
            <a className="br br--link nav__client" href={href('account')}>
              <span className="br__in">{c.nav.clientArea}</span>
            </a>
            <a className="btn btn--ink btn--sm nav__cta" href={href('pricing')} data-magnetic="">
              <span>{c.actions.primary}</span>
            </a>
            <button
              ref={menuBtn}
              type="button"
              className="br br--link nav__menu"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={c.nav.openMenu}
              onClick={() => setOpen(true)}
            >
              <span className="br__plus">+</span>
              <span className="br__in">{b.menu}</span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`menu${open ? ' is-open' : ''}`}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label={b.menu}
        aria-hidden={!open}
        data-lenis-prevent=""
        inert={!open ? true : undefined}
      >
        <div className="wrap menu__top">
          <Brand label={c.nav.home} />
          <button ref={closeBtn} type="button" className="br br--link" aria-label={c.nav.closeMenu} onClick={() => setOpen(false)}>
            <span className="br__plus">×</span>
            <span className="br__in">{b.close}</span>
          </button>
        </div>
        <nav className="wrap menu__links" aria-label="Main">
          {[('home' as Route), ...NAV_ROUTES].map((r, i) => (
            <a key={r} href={href(r)} aria-current={route === r ? 'page' : undefined} style={{ ['--i' as string]: i }}>
              <span className="menu__n num">0{i + 1}</span>
              <span className="menu__w">{r === 'home' ? 'BryTech' : label(r)}</span>
            </a>
          ))}
        </nav>
        <div className="wrap menu__foot">
          <div className="menu__langs" role="group" aria-label={c.nav.language}>
            {LANGS.map((l) => (
              <button key={l.id} type="button" className="br br--link" aria-pressed={lang === l.id} onClick={() => onLang(l.id)}>
                <span className="br__in">{l.label}</span>
              </button>
            ))}
          </div>
          <div className="menu__acts">
            <a className="btn btn--line" href={href('account')} onClick={() => setOpen(false)}>
              <span>{c.nav.clientArea}</span>
            </a>
            <a className="btn btn--ink" href={href('pricing')}>
              <span>{c.actions.primary}</span>
            </a>
          </div>
        </div>
        <Star className="menu__star" />
      </div>
    </>
  );
}

/** BRYTECH across the full width; each letter rises at its own pace as the footer arrives. */
function FootWord() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const letters = 'BRYTECH'.split('');
  return (
    <div ref={ref} className="footword" aria-hidden="true">
      {letters.map((ch, i) => (
        <FootLetter key={i} ch={ch} i={i} p={scrollYProgress} />
      ))}
    </div>
  );
}

function FootLetter({ ch, i, p }: { ch: string; i: number; p: ReturnType<typeof useScroll>['scrollYProgress'] }) {
  const start = 0.05 + i * 0.07;
  const y = useTransform(p, [start, Math.min(1, start + 0.45)], ['85%', '0%']);
  return (
    <m.span className="footword__ch" style={{ y: reducedMotion() ? 0 : y }}>
      {ch}
    </m.span>
  );
}

export function SiteFooter({ lang, route }: { lang: Language; route?: Route }) {
  const c = COPY[lang];
  const b = BRAND[lang];
  const l = LEGAL[lang];
  const legalPage = (LEGAL_ROUTES as (Route | undefined)[]).includes(route);
  return (
    <footer className="foot">
      {/* the About page ends on its own call to the blueprint, so the closing call is not repeated there */}
      {route !== 'studio' && !legalPage && (
        <section className="close" aria-labelledby="close-title">
          <div className="wrap close__in">
            <h2 id="close-title" className="close__h" data-reveal="words">
              <Words text={c.close.h2} />
            </h2>
            <p className="close__lead" data-reveal="">
              {c.close.lead}
            </p>
            <div className="close__acts" data-reveal="">
              <a className="btn btn--yellow btn--lg" href={href('pricing')} data-magnetic="">
                <span>{c.actions.primary}</span>
                <ArrowUpRight className="flip" aria-hidden="true" />
              </a>
              <button type="button" className="btn btn--line btn--lg close__bp" onClick={openBlueprint}>
                <span className="bp-launch__dot" aria-hidden="true" />
                <span>{BLUEPRINT[lang].cardButton}</span>
              </button>
              <a className="btn btn--line btn--lg" href={href('contact')}>
                <span>{c.actions.secondary}</span>
              </a>
            </div>
          </div>
        </section>
      )}

      <div className="wrap foot__grid">
        <div className="foot__col">
          <h3 className="foot__h">{b.footer.menu}</h3>
          <a className="ulink" href={href('home')}>
            BryTech
          </a>
          {NAV_ROUTES.map((r) => (
            <a key={r} className="ulink" href={href(r)}>
              {c.nav[r as NavKey]}
            </a>
          ))}
        </div>
        <div className="foot__col">
          <h3 className="foot__h">{b.footer.social}</h3>
          <a className="ulink" href={whatsappUrl('')} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a className="ulink" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <a className="ulink" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </div>
        <div className="foot__col foot__col--text">
          <p>{c.footer.tagline}</p>
          <p>{b.footer.hello}</p>
          <a className="ulink" href={whatsappUrl('')} target="_blank" rel="noopener noreferrer" dir="ltr">
            {CONTACTS.whatsappDisplay}
          </a>
        </div>
      </div>

      <div className="wrap">
        <FootWord />
      </div>

      <div className="wrap foot__bar">
        <span className="foot__line">
          <Br plus>{b.footer.line}</Br> <Br>{`© ${new Date().getFullYear()}`}</Br>
        </span>
        <span className="foot__line">
          <a className="br br--link" href={href('credits')}>
            <span className="br__in">{c.footer.credits}</span>
          </a>
          <a className="br br--link" href={href('account')}>
            <span className="br__plus">+</span>
            <span className="br__in">{c.nav.clientArea}</span>
          </a>
          <a className="admin-btn" href={href('admin')} rel="nofollow" aria-label={c.footer.admin} title={c.footer.admin}>
            <Shield aria-hidden="true" />
          </a>
        </span>
      </div>
      <nav className="wrap foot__legal" aria-label={l.docs.terms.nav}>
        {LEGAL_ROUTES.map((r) => (
          <a key={r} className="ulink" href={href(r)} aria-current={route === r ? 'page' : undefined}>
            {l.docs[r].nav}
          </a>
        ))}
        <MotionSwitch off={l.motionOff} on={l.motionOn} className="ulink" />
      </nav>
      <p className="wrap foot__tm">{c.footer.trademarks}</p>
    </footer>
  );
}
