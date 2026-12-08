import React, { useEffect, useRef, useState } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import type { SiteCopy } from '../content';
import type { AboutCopy } from '../mockCopy';
import type { BrandCopy } from '../brandCopy';
import { PageHead } from '../PageHead';
import { Br, Counter, Flower, SpinOnScroll, Words } from '../fx/parts';
import { reducedMotion } from '../fx/engine';

/*
  About — page plan
  1 head        giant STUDIO, H1, lead, two live city clocks
  2 facts       four figures that roll up
  3 founders    photographs open from a slit and drift against the text; focus tags in brackets
  4 principles  four numbered cards that lift on hover
*/

const TZ = ['Europe/Kyiv', 'Asia/Jerusalem'];

function Clocks({ a }: { a: AboutCopy }) {
  // no time on the server: the pre-rendered page shows a placeholder, the browser fills in the live time
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="clocks">
      {a.cities.map((city, i) => {
        let time = '--:--:--';
        if (now) try {
          time = new Intl.DateTimeFormat('en-GB', { timeZone: TZ[i], hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
        } catch {
          time = '';
        }
        return (
          <div key={city} className="clock">
            <span className="live-dot" aria-hidden="true" />
            <span className="clock__city">{city}</span>
            <span className="clock__time num">{time}</span>
            <span className="clock__label">{a.localTime}</span>
          </div>
        );
      })}
    </div>
  );
}

function Founder({ k, i, c, a }: { k: 'boris' | 'danil'; i: number; c: SiteCopy; a: AboutCopy }) {
  const p = c.people[k];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const clip = useTransform(scrollYProgress, [0, 0.4], ['inset(40% 0% 40% 0% round 28px)', 'inset(0% 0% 0% 0% round 28px)']);
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const still = reducedMotion();
  return (
    <article ref={ref} className={`founder${i % 2 ? ' founder--rev' : ''}`}>
      <m.div className="founder__photo" style={still ? undefined : { clipPath: clip }}>
        <m.img
          src={`/img/${k}.webp`}
          alt={p.alt}
          loading={k === 'boris' ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: k === 'boris' ? '50% 18%' : '50% 20%', ...(still ? {} : { y: imgY, scale: 1.18 }) }}
        />
        <span className="founder__tag">
          <Br>{a.index[i]}</Br>
        </span>
      </m.div>
      <div className="founder__text">
        <h2 className="founder__name" data-reveal="words">
          <Words text={p.name} />
        </h2>
        <p className="founder__role">
          <Br plus>{p.role}</Br>
        </p>
        <p className="lead" data-reveal="">
          {p.p1}
        </p>
        <p data-reveal="">{p.p2}</p>
        <ul className="tags" data-reveal="">
          {a.focus[k].map((f, n) => (
            <li key={f} style={{ ['--i' as string]: n }}>
              <Br>{f}</Br>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Studio({ c, a, b }: { c: SiteCopy; a: AboutCopy; b: BrandCopy }) {
  const s = c.studio;
  return (
    <>
      <PageHead word={b.giant.studio} kicker={a.label} title={s.h1} lead={s.lead} aside={<Clocks a={a} />} />

      <section className="facts" aria-label={a.label}>
        <div className="wrap">
          <ul className="figs figs--line">
            {a.facts.map((f, i) => (
              <li key={f.l} className="fig" data-reveal="" style={{ ['--i' as string]: i }}>
                <Counter value={f.v} className="fig__v" />
                <span className="fig__l">{f.l}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="founders" aria-label={c.home.foundersH2}>
        <div className="wrap">
          <div className="shead">
            <h2 className="h2" data-reveal="words">
              <Words text={c.home.foundersH2} />
            </h2>
            <p className="lead" data-reveal="">
              {c.home.foundersLead}
            </p>
          </div>
          {(['boris', 'danil'] as const).map((k, i) => (
            <Founder key={k} k={k} i={i} c={c} a={a} />
          ))}
        </div>
      </section>

      <section className="principles" aria-labelledby="principles-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="principles-title" className="h2" data-reveal="words">
              <Words text={s.principlesH2} />
            </h2>
          </div>
          <ul className="pcards pcards--4">
            {s.principles.map((x, i) => (
              <li key={x.t} className="pcard" data-reveal="" style={{ ['--i' as string]: i }}>
                <span className="pcard__n num">0{i + 1}</span>
                <h3 className="pcard__t">{x.t}</h3>
                <p className="pcard__b">{x.b}</p>
              </li>
            ))}
          </ul>
        </div>
        <SpinOnScroll className="principles__flower" turns={0.4}>
          <Flower />
        </SpinOnScroll>
      </section>
    </>
  );
}
