import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { m, MotionValue, useInView, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import type { PartId, SiteCopy } from '../content';
import { PARTS } from '../content';
import type { JourneyCopy } from '../journey';
import type { HomeCopy } from '../homeCopy';
import type { BrandCopy } from '../brandCopy';
import { formatUsd, href } from '../lib';
import { Phone, Screen } from '../phone';
import { Br, Bubble, Counter, Flower, GiantWord, SpinOnScroll, Star, Ticker, VelocityMarquee, Words } from '../fx/parts';
import { reducedMotion, scrollToY } from '../fx/engine';
import { CORE_TIMING } from '../three/coreTiming';

/*
  Home — page plan (kind: software studio; the brief: the Dribbble "WaveAI" look, Sora, lots of scroll motion)
  1 hero      giant SYSTEMS in signal orange, the phone over it (today's schedule), the aluminium panel with the H1
  2 builds    "What BryTech builds": words rise from masks, lines draw out to two pill buttons, tickers top and bottom
  3 stage     pinned graphite stage: the phone walks through the six parts as you scroll, 01–06
  3b core      pinned 3D: a chip core on a printed board; the six parts fly in, dock and wire up, a frame builds
              around everything and signal pulses run both ways once the system is live
  4 process   three numbered cards rise in at different speeds
  5 leads     five channel chips fly in and land on one CRM
  6 figures   aluminium band, four counters
  7 built-for photographs open from a slit, the trades marquee runs with the scroll
*/

type Props = { c: SiteCopy; j: JourneyCopy; hc: HomeCopy; b: BrandCopy; lang: Language };

const ORDER: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];

const still = reducedMotion();

const Core3D = lazy(() => import('../three/Core3D'));

/* ---------------------------------------------------------------- 1 hero */

function Hero({ c, b, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const wordY = useTransform(p, [0, 1], ['0%', '-55%']);
  const phoneY = useTransform(p, [0, 1], [0, -220]);
  const phoneScale = useTransform(p, [0, 1], [1, 1.12]);
  // the panel shrinks back as the page scrolls: a transform, so the browser never repaints it
  const panelScale = useTransform(p, [0, 0.8], [1, 0.9]);
  const panelY = useTransform(p, [0, 0.8], [0, 60]);
  const textY = useTransform(p, [0, 1], [0, 120]);
  const names = ORDER.map((id) => c.parts[id].name);

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__wrap">
        <m.div className="hero__word" style={still ? undefined : { y: wordY }}>
          <GiantWord word={b.giant.home} />
        </m.div>

        <m.div className="hero__panel" style={still ? undefined : { scale: panelScale, y: panelY }}>
          <div className="hero__edge hero__edge--start" aria-hidden="true">
            <Ticker items={[...names, b.heroCities]} speed={36} className="ticker--v" />
          </div>
          <div className="hero__edge hero__edge--end" aria-hidden="true">
            <Ticker items={[...names, b.heroCities]} speed={36} reverse className="ticker--v" />
          </div>

          <m.div className="hero__text" style={still ? undefined : { y: textY }}>
            <div className="hero__start">
              <p className="hero__kicker enter" style={{ ['--e' as string]: 5 }}>
                <Br plus>{b.heroKicker}</Br>
              </p>
              <h1 id="hero-title" className="hero__h1 enter" style={{ ['--e' as string]: 6 }}>
                {b.heroH1}
              </h1>
              <div className="hero__acts enter" style={{ ['--e' as string]: 7 }}>
                <a className="btn btn--ink btn--lg" href={href('pricing')} data-magnetic="">
                  <span>{c.actions.primary}</span>
                  <ArrowUpRight className="flip" aria-hidden="true" />
                </a>
                <a className="btn btn--line btn--lg" href={href('contact')}>
                  <span>{c.actions.secondary}</span>
                </a>
              </div>
            </div>
            <div className="hero__end">
              <p className="hero__lead enter" style={{ ['--e' as string]: 8 }}>
                {c.home.lead}
              </p>
              <ul className="hero__facts">
                {c.home.facts.map((f, i) => (
                  <li key={f} className="enter" style={{ ['--e' as string]: 9 + i * 0.5 }}>
                    <Br plus={i % 2 === 0}>{f}</Br>
                  </li>
                ))}
              </ul>
            </div>
          </m.div>
        </m.div>

        <m.div className="hero__phone" style={still ? undefined : { y: phoneY, scale: phoneScale }}>
          <Phone className="phone--rise">
            <Screen id="today" c={c} lang={lang} />
          </Phone>
        </m.div>

        <SpinOnScroll className="hero__sticker hero__sticker--bubble" turns={-0.2}>
          <Bubble className="pop" />
        </SpinOnScroll>
        <SpinOnScroll className="hero__sticker hero__sticker--flower" turns={0.35}>
          <Flower className="pop pop--2" />
        </SpinOnScroll>
        <SpinOnScroll className="hero__sticker hero__sticker--star" turns={0.6}>
          <Star className="pop pop--3" />
        </SpinOnScroll>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 2 builds */

function Builds({ c, b }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const lineA = useTransform(p, [0.35, 0.95], [0, 1]);
  const lineB = useTransform(p, [0.45, 1], [0, 1]);
  const names = ORDER.map((id) => c.parts[id].name);

  return (
    <section ref={ref} className="builds" aria-labelledby="builds-title">
      <Ticker items={names} speed={48} className="builds__ticker" />
      <h2 id="builds-title" className="sr-only">
        {b.builds.what} {b.builds.brand} {b.builds.does}
      </h2>
      <div className="wrap builds__grid" data-reveal="words" aria-hidden="true">
        <span className="builds__side builds__side--r1">{b.builds.left}</span>
        <span className="builds__word builds__word--1">
          <Words text={b.builds.what} />
        </span>
        <div className="builds__rail builds__rail--end">
          <m.i className="builds__line" style={{ scaleX: still ? 1 : lineA }} />
          <a className="btn btn--ink btn--pill" href={href('systems')} tabIndex={-1} data-magnetic="">
            <span>{b.builds.parts}</span>
          </a>
        </div>

        <span className="builds__word builds__word--2 is-red">
          <Words text={b.builds.brand} base={1} />
        </span>

        <span className="builds__ast">*</span>
        <span className="builds__word builds__word--3">
          <span className="builds__paren">(</span>
          <span className="builds__card">
            <img src="/icons/whatsapp.svg" alt="" width={56} height={56} />
            <img src="/icons/telegram.svg" alt="" width={56} height={56} />
            <img src="/icons/instagram.svg" alt="" width={56} height={56} />
            <img src="/icons/stripe.svg" alt="" width={56} height={56} />
          </span>
          <span className="builds__paren">)</span>
        </span>
        <span className="builds__side builds__side--r3">{b.builds.right}</span>

        <div className="builds__rail builds__rail--start">
          <m.i className="builds__line builds__line--start" style={{ scaleX: still ? 1 : lineB }} />
          <a className="btn btn--ink btn--pill" href={href('pricing')} tabIndex={-1} data-magnetic="">
            <span>{c.actions.primary}</span>
          </a>
        </div>
        <span className="builds__word builds__word--4">
          <Words text={b.builds.does} base={3} />
        </span>
      </div>
      {/* the two pills are decorative copies; these are the real, focusable links */}
      <div className="wrap builds__links sr-focus">
        <a className="ulink" href={href('systems')}>
          {b.builds.parts}
        </a>
        <a className="ulink" href={href('pricing')}>
          {c.actions.primary}
        </a>
      </div>
      <Ticker items={names} speed={48} reverse className="builds__ticker" />
    </section>
  );
}

/* ---------------------------------------------------------------- 3 stage */

function Stage({ c, b, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(p, 'change', (v) => setIdx(Math.max(0, Math.min(ORDER.length - 1, Math.floor(v * ORDER.length)))));
  const fill = useTransform(p, [0, 1], [0, 1]);

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + total * ((i + 0.5) / ORDER.length);
    scrollToY(y);
  };

  const id = ORDER[idx];
  const part = PARTS.find((x) => x.id === id)!;
  const pc = c.parts[id];

  return (
    <section ref={ref} className="stage" id="parts" aria-labelledby="stage-title" style={{ ['--n' as string]: ORDER.length }}>
      <div className="stage__sticky">
        <div className="wrap stage__wrap">
          <div className="stage__box">
            <header className="stage__head">
              <h2 id="stage-title" className="stage__h2">
                {c.home.partsH2}
              </h2>
              <p className="stage__lead">{c.home.partsLead}</p>
            </header>

            <div className="stage__info" aria-live="polite">
              <p className="stage__count num">
                <Br>
                  {b.stage.label} {String(idx + 1).padStart(2, '0')} / {String(ORDER.length).padStart(2, '0')}
                </Br>
              </p>
              <div key={id} className="stage__swap">
                <h3 className="stage__name">{pc.name}</h3>
                <p className="stage__title">{pc.title}</p>
                <p className="stage__body">{pc.body}</p>
                <p className="stage__price">
                  <span>{b.stage.from}</span> <b className="num">{formatUsd(part.priceUsd)}</b>
                  <span className="num">
                    · {part.days} {c.systems.days}
                  </span>
                </p>
                {id === 'website' && <p className="deal-tag num">{c.pricing.deal.short}</p>}
              </div>
            </div>

            <div className="stage__phone">
              <Phone>
                {ORDER.map((sid, i) => (
                  <div key={sid} className={`stage__screen${i === idx ? ' is-on' : i < idx ? ' is-past' : ''}`}>
                    <Screen id={sid} c={c} lang={lang} />
                  </div>
                ))}
              </Phone>
              <span className="stage__blob stage__blob--a" aria-hidden="true" />
              <span className="stage__blob stage__blob--b" aria-hidden="true" />
            </div>

            <div className="stage__index">
              <div className="stage__rail" aria-hidden="true">
                <m.i style={{ scaleY: fill }} />
              </div>
              <ol>
                {ORDER.map((pid, i) => (
                  <li key={pid}>
                    <button type="button" className={i === idx ? 'is-on' : ''} aria-current={i === idx ? 'step' : undefined} onClick={() => goTo(i)}>
                      <span className="num">0{i + 1}</span>
                      {c.parts[pid].name}
                    </button>
                  </li>
                ))}
              </ol>
              <p className="stage__hint">{b.stage.scroll}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 3b core: the six parts dock into one core (3D, pinned) */

function Assemble({ c, b, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { once: true, margin: '800px 0px' });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [wired, setWired] = useState(still ? ORDER.length : 0);
  const [live, setLive] = useState(still);
  useMotionValueEvent(p, 'change', (v) => {
    setWired(ORDER.filter((_, i) => v >= CORE_TIMING.wired(i)).length);
    setLive(v >= CORE_TIMING.live);
  });
  const modules = ORDER.map((id, i) => ({ num: `0${i + 1}`, name: c.parts[id].name }));


  return (
    <section ref={ref} className={`core${live ? ' is-live' : ''}`} aria-labelledby="core-title">
      <div className="core__sticky">
        <div className="core__scene">
          {mounted && near && (
            <Suspense fallback={null}>
              <Core3D modules={modules} rtl={lang === 'he'} progress={p} />
            </Suspense>
          )}
        </div>
        <div className="wrap core__wrap">
          <div className="core__copy">
            <p className="core__kicker">
              <Br plus>{b.assemble.kicker}</Br>
            </p>
            <h2 id="core-title" className="h2" data-reveal="words">
              <Words text={b.assemble.h2} />
            </h2>
            <p className="lead core__lead">{b.assemble.lead}</p>
            <ol className="core__list">
              {ORDER.map((id, i) => (
                <li key={id} className={i < wired ? 'is-on' : ''}>
                  <span className="core__led" aria-hidden="true" />
                  <span className="num">0{i + 1}</span>
                  <b>{c.parts[id].name}</b>
                  <span className="core__note">{b.assemble.notes[id]}</span>
                </li>
              ))}
            </ol>
            <div className="core__status" aria-live="polite">
              <span className="core__meter" aria-hidden="true">
                <m.i style={still ? undefined : { scaleX: p }} />
              </span>
              <span className="core__state num">
                {live ? (
                  b.assemble.live
                ) : (
                  <>
                    {wired} / {ORDER.length} {b.assemble.wired}
                  </>
                )}
              </span>
            </div>
            <ul className="core__facts">
              {b.assemble.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 4 process */

function ProcessCard({ i, s, p }: { i: number; s: { t: string; b: string }; p: MotionValue<number> }) {
  const y = useTransform(p, [0, 1], [160 + i * 90, 0]);
  const r = useTransform(p, [0, 1], [i === 1 ? 0 : i === 0 ? -3 : 3, 0]);
  return (
    <m.li className="pcard" style={still ? undefined : { y, rotate: r }}>
      <span className="pcard__n num">0{i + 1}</span>
      <h3 className="pcard__t">{s.t}</h3>
      <p className="pcard__b">{s.b}</p>
    </m.li>
  );
}

function Process({ c }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  return (
    <section className="process" aria-labelledby="process-title">
      <div className="wrap">
        <div className="shead">
          <h2 id="process-title" className="h2" data-reveal="words">
            <Words text={c.home.processH2} />
          </h2>
          <p className="lead" data-reveal="">
            {c.home.processLead}
          </p>
        </div>
        <div ref={ref}>
          <ol className="pcards">
            {c.home.steps.map((s, i) => (
              <ProcessCard key={s.t} i={i} s={s} p={p} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 5 leads */

const SCATTER = [
  { x: -320, y: 150, r: -16 },
  { x: -150, y: 260, r: 12 },
  { x: 20, y: 120, r: -8 },
  { x: 190, y: 280, r: 18 },
  { x: 340, y: 170, r: -12 },
];

function Chip({ i, p, label, sub, icon }: { i: number; p: MotionValue<number>; label: string; sub: string; icon: string }) {
  const s = SCATTER[i % SCATTER.length];
  const x = useTransform(p, [0, 0.8], [s.x, 0]);
  const y = useTransform(p, [0, 0.8], [s.y, 0]);
  const rotate = useTransform(p, [0, 0.8], [s.r, 0]);
  return (
    <m.li className="chip" style={still ? undefined : { x, y, rotate }}>
      <img src={icon} alt="" width={28} height={28} className={icon.includes('ui-') ? 'chip__ui' : ''} />
      <span>
        <b>{label}</b>
        <small>{sub}</small>
      </span>
    </m.li>
  );
}

function Leads({ hc, b }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.95', 'center 0.6'] });
  const draw = useTransform(p, [0.7, 1], [0, 1]);
  const pop = useTransform(p, [0.75, 1], [0.85, 1]);
  const icons = ['/icons/ui-globe.svg', '/icons/instagram.svg', '/icons/whatsapp.svg', '/icons/telegram.svg', '/icons/ui-phone.svg'];
  return (
    <section className="leads" aria-labelledby="leads-title">
      <div className="wrap">
        <div className="shead">
          <h2 id="leads-title" className="h2" data-reveal="words">
            <Words text={hc.leads.h2} />
          </h2>
          <p className="lead" data-reveal="">
            {hc.leads.lead}
          </p>
        </div>
        <div ref={ref} className="leads__field" role="img" aria-label={hc.leads.alt}>
          <ul className="leads__chips" aria-hidden="true">
            {hc.leads.sources.map((s, i) => (
              <Chip key={s.label} i={i} p={p} label={s.label} sub={s.sub} icon={icons[i]} />
            ))}
          </ul>
          <svg className="leads__wires" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
            {[100, 300, 500, 700, 900].map((x) => (
              <m.path
                key={x}
                d={`M${x} 0 C ${x} 70, 500 50, 500 120`}
                pathLength={1}
                style={still ? undefined : { pathLength: draw }}
              />
            ))}
          </svg>
          <m.div className="leads__crm" style={still ? undefined : { scale: pop }} aria-hidden="true">
            <img src="/icons/ui-inbox.svg" alt="" width={28} height={28} />
            {hc.leads.target}
            <span className="live-dot" />
          </m.div>
          <div className="leads__team" aria-hidden="true">
            <span className="leads__drop" />
            <span className="leads__teampill">
              <img src="/icons/ui-users.svg" alt="" width={22} height={22} />
              {b.team}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 6 figures */

function Figures({ hc }: Props) {
  return (
    <section className="figures" aria-labelledby="figures-title">
      <div className="wrap">
        <h2 id="figures-title" className="h2" data-reveal="words">
          <Words text={hc.figures.h2} />
        </h2>
        <ul className="figs">
          {hc.figures.items.map((f, i) => (
            <li key={f.l} className="fig" data-reveal="" style={{ ['--i' as string]: i }}>
              <Counter value={f.v} className="fig__v" />
              <span className="fig__l">{f.l}</span>
            </li>
          ))}
        </ul>
      </div>
      <SpinOnScroll className="figures__star" turns={0.5}>
        <Star />
      </SpinOnScroll>
      <SpinOnScroll className="figures__flower" turns={-0.3}>
        <Flower />
      </SpinOnScroll>
    </section>
  );
}

/* ---------------------------------------------------------------- 7 built for */

function Slit({ src, alt, w, h, pos }: { src: string; alt: string; w: number; h: number; pos?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const frameScale = useTransform(p, [0, 1], [0.78, 1]);
  const frameY = useTransform(p, [0, 1], [80, 0]);
  const scale = useTransform(p, [0, 1], [1.35, 1]);
  return (
    <m.div ref={ref} className="slit" style={still ? undefined : { scale: frameScale, y: frameY }}>
      <m.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={w}
        height={h}
        style={{ objectPosition: pos, ...(still ? {} : { scale }) }}
      />
    </m.div>
  );
}

function BuiltFor({ c, j }: Props) {
  const s = c.systems;
  return (
    <section className="built" aria-labelledby="built-title">
      <div className="wrap built__grid">
        <div className="built__text">
          <h2 id="built-title" className="h2" data-reveal="words">
            <Words text={s.builtForH2} />
          </h2>
          <p className="lead" data-reveal="">
            {s.builtForLead}
          </p>
          <ul className="tags" data-reveal="">
            {s.builtForList.map((x, i) => (
              <li key={x} style={{ ['--i' as string]: i }}>
                <Br plus={i % 2 === 0}>{x}</Br>
              </li>
            ))}
          </ul>
          <a className="btn btn--ink" href={href('systems')} data-magnetic="">
            <span>{c.nav.systems}</span>
            <ArrowUpRight className="flip" aria-hidden="true" />
          </a>
        </div>
        <div className="built__photos">
          <Slit src="/img/clinic.webp" alt={s.clinicAlt} w={960} h={1438} />
          <Slit src="/img/salon.webp" alt={s.salonAlt} w={960} h={540} pos="35% 50%" />
        </div>
      </div>
      <VelocityMarquee items={j.trades} className="built__marquee" />
    </section>
  );
}

export function Home(props: Props) {
  return (
    <>
      <Hero {...props} />
      <Builds {...props} />
      <Stage {...props} />
      <Assemble {...props} />
      <Process {...props} />
      <Leads {...props} />
      <Figures {...props} />
      <BuiltFor {...props} />
    </>
  );
}
