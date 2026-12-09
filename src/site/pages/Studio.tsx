import React, { useRef } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, Check, Minus } from 'lucide-react';
import type { SiteCopy } from '../content';
import type { AboutCopy } from '../aboutCopy';
import type { BrandCopy } from '../brandCopy';
import { PageHead } from '../PageHead';
import { Br, Counter, Mark, Words } from '../fx/parts';
import { reducedMotion } from '../fx/engine';
import { href } from '../lib';
import { openBlueprint } from '../blueprint/bus';

/*
  About — page plan
  1 head      giant STUDIO, H1 and lead; the promise card on an aluminium plate
  2 facts     four figures that roll up
  3 pros      six reasons on a bento grid; the first is a plate, each card lifts on hover
  4 founders  photographs in a graphite treatment inside a frame with signal corners and a live status;
              colour returns on hover; the photo drifts against the frame as you scroll
  5 compare   BryTech next to a typical agency and off-the-shelf software
  6 journey   four steps on a line that draws as you scroll
  7 cta       open the system blueprint, or write to us
*/

const still = reducedMotion();

function Promise_({ a }: { a: AboutCopy }) {
  return (
    <div className="promise tone-light">
      <p className="promise__title">
        <Mark size={22} />
        {a.promise.title}
      </p>
      <ul>
        {a.promise.items.map((x) => (
          <li key={x}>
            <Check aria-hidden="true" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Pros({ a }: { a: AboutCopy }) {
  return (
    <section className="pros" aria-labelledby="pros-title">
      <div className="wrap">
        <div className="shead">
          <div>
            <p className="kick">
              <Br plus>{a.pros.kicker}</Br>
            </p>
            <h2 id="pros-title" className="h2" data-reveal="words">
              <Words text={a.pros.h2} />
            </h2>
          </div>
          <p className="lead" data-reveal="">
            {a.pros.lead}
          </p>
        </div>
        <ul className="pros__grid">
          {a.pros.items.map((x, i) => (
            <li key={x.t} className={`pro pro--${i + 1}${i === 0 ? ' tone-light' : ''}`} data-reveal="" style={{ ['--i' as string]: i % 3 }}>
              <span className="pro__k num">{x.k}</span>
              <h3 className="pro__t">{x.t}</h3>
              <p className="pro__b">{x.b}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Founder({ k, i, c, a }: { k: 'boris' | 'danil'; i: number; c: SiteCopy; a: AboutCopy }) {
  const p = c.people[k];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);
  const frameY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  return (
    <article ref={ref} className={`founder${i % 2 ? ' founder--rev' : ''}`}>
      <m.figure className="fcard" style={still ? undefined : { y: frameY }}>
        <div className="fcard__photo">
          <m.img
            src={`/img/${k}.webp`}
            alt={p.alt}
            loading={k === 'boris' ? 'eager' : 'lazy'}
            decoding="async"
            width={800}
            height={1000}
            style={{ objectPosition: k === 'boris' ? '50% 18%' : '50% 20%', ...(still ? {} : { y: imgY, scale: 1.16 }) }}
          />
          <span className="fcard__grid" aria-hidden="true" />
          <span className="fcard__corner fcard__corner--a" aria-hidden="true" />
          <span className="fcard__corner fcard__corner--b" aria-hidden="true" />
        </div>
        <figcaption className="fcard__strip">
          <span className="fcard__id num">BRYTECH / 0{i + 1}</span>
          <span className="fcard__status">
            <span className="live-dot" aria-hidden="true" />
            {a.status[k]}
          </span>
        </figcaption>
      </m.figure>
      <div className="founder__text">
        <p className="founder__role">
          <Br plus>{a.index[i]}</Br>
        </p>
        <h3 className="founder__name" data-reveal="words">
          <Words text={p.name} />
        </h3>
        <p className="founder__line" data-reveal="">
          {p.line}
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

function Compare({ a }: { a: AboutCopy }) {
  const cmp = a.compare;
  return (
    <section className="cmp" aria-labelledby="cmp-title">
      <div className="wrap">
        <div className="shead">
          <div>
            <p className="kick">
              <Br plus>{cmp.kicker}</Br>
            </p>
            <h2 id="cmp-title" className="h2" data-reveal="words">
              <Words text={cmp.h2} />
            </h2>
          </div>
          <p className="lead" data-reveal="">
            {cmp.lead}
          </p>
        </div>
        <div className="cmp__scroll" data-reveal="">
          <table className="cmp__table">
            <thead>
              <tr>
                <td />
                {cmp.cols.map((col, i) => (
                  <th key={col} scope="col" className={i === 0 ? 'is-us' : ''}>
                    {i === 0 ? (
                      <span className="cmp__us">
                        <Mark size={22} />
                        {col}
                      </span>
                    ) : (
                      col
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cmp.rows.map((r) => (
                <tr key={r.k}>
                  <th scope="row">{r.k}</th>
                  {r.v.map((v, i) => (
                    <td key={i} className={i === 0 ? 'is-us' : ''}>
                      {i === 0 ? <Check aria-hidden="true" /> : <Minus aria-hidden="true" />}
                      <span>{v}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Journey({ a }: { a: AboutCopy }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  return (
    <section className="journey" aria-labelledby="journey-title">
      <div className="wrap">
        <p className="kick">
          <Br plus>{a.journey.kicker}</Br>
        </p>
        <h2 id="journey-title" className="h2" data-reveal="words">
          <Words text={a.journey.h2} />
        </h2>
        <ol ref={ref} className="journey__steps">
          <m.span className="journey__line" aria-hidden="true" style={{ scaleX: still ? 1 : scrollYProgress }} />
          {a.journey.steps.map((s, i) => (
            <li key={s.t} data-reveal="" style={{ ['--i' as string]: i }}>
              <span className="journey__node" aria-hidden="true" />
              <span className="journey__when num">{s.when}</span>
              <h3>{s.t}</h3>
              <p>{s.b}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Cta({ a }: { a: AboutCopy }) {
  return (
    <section className="acta" aria-labelledby="acta-title">
      <div className="wrap">
        <div className="acta__box tone-light">
          <div>
            <h2 id="acta-title" className="h2" data-reveal="words">
              <Words text={a.cta.h2} />
            </h2>
            <p className="lead" data-reveal="">
              {a.cta.lead}
            </p>
          </div>
          <div className="acta__acts">
            <button type="button" className="btn btn--lg" onClick={openBlueprint} data-magnetic="">
              <span>{a.cta.button}</span>
              <ArrowUpRight className="flip" aria-hidden="true" />
            </button>
            <a className="ulink" href={href('contact')}>
              {a.cta.or}
            </a>
          </div>
          <span className="acta__grid" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export function Studio({ c, a, b }: { c: SiteCopy; a: AboutCopy; b: BrandCopy }) {
  return (
    <>
      <PageHead word={b.giant.studio} kicker={a.label} title={a.h1} lead={a.lead} aside={<Promise_ a={a} />} />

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

      <Pros a={a} />

      <section className="founders" aria-labelledby="founders-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="founders-title" className="h2" data-reveal="words">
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

      <Compare a={a} />
      <Journey a={a} />
      <Cta a={a} />
    </>
  );
}

