import React from 'react';
import { ArrowUpRight, Bell, Bot, CalendarCheck, Check, UserRound } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import type { PartId, SiteCopy } from '../content';
import { CONTACTS, pricesFor } from '../content';
import { PRICING } from '../pricingCopy';
import type { JourneyCopy } from '../journey';
import type { BrandCopy } from '../brandCopy';
import { formatDays, formatPrice, href, INSTAGRAM_URL, TELEGRAM_URL, whatsappUrl } from '../lib';
import { PageHead } from '../PageHead';
import { Phone, Screen } from '../phone';
import { Br, VelocityMarquee, Words } from '../fx/parts';

/*
  Systems — page plan
  1 head      giant PARTS, H1, lead, Get your price
  2 parts     six rows: number, name, job, three ticks, price; a yellow sweep and the part's phone screen on hover
  3 flow      "one message, three jobs": WhatsApp → bot → three lanes, pulses running on the wires
  4 built for the trades marquee and the list
  5 channels  real messenger icons, big links
*/

type Props = { c: SiteCopy; j: JourneyCopy; b: BrandCopy; lang: Language };

function PartRow({ id, i, c, lang }: { id: PartId; i: number; c: SiteCopy; lang: Language }) {
  const part = pricesFor(lang).parts.find((p) => p.id === id)!;
  const pc = c.parts[id];
  return (
    <li className="prow" data-reveal="">
      <span className="prow__n num">0{i + 1}</span>
      <div className="prow__main">
        <h2 className="prow__name">{pc.name}</h2>
        <p className="prow__title">{pc.title}</p>
        <p className="prow__body">{pc.body}</p>
      </div>
      <ul className="prow__ticks">
        {pc.bullets.map((x) => (
          <li key={x}>
            <Check aria-hidden="true" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
      <div className="prow__price">
        <span>{c.systems.from}</span>
        <b className="num">{formatPrice(part.price, lang)}</b>
        <span className="num">
          {formatDays(part.days)} {c.systems.days}
        </span>
        {id === 'website' && <span className="deal-tag num">{c.pricing.deal.short}</span>}
      </div>
      <div className="prow__peek" aria-hidden="true">
        <Phone>
          <Screen id={id} c={c} lang={lang} />
        </Phone>
      </div>
    </li>
  );
}

function Flow({ j }: { j: JourneyCopy }) {
  const icons = [CalendarCheck, UserRound, Bell];
  return (
    <section className="flow" aria-labelledby="flow-title">
      <div className="wrap">
        <div className="shead">
          <h2 id="flow-title" className="h2" data-reveal="words">
            <Words text={j.lanes.h2} />
          </h2>
          <p className="lead" data-reveal="">
            {j.lanes.lead}
          </p>
        </div>
        <div className="flow__map" role="img" aria-label={j.lanes.alt} data-reveal="">
          <div className="flow__node flow__node--in" aria-hidden="true">
            <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" width={36} height={36} />
            <span>{j.lanes.input}</span>
          </div>
          <div className="flow__wire flow__wire--a" aria-hidden="true">
            <i />
          </div>
          <div className="flow__node flow__node--core" aria-hidden="true">
            <Bot />
            <span>{j.lanes.core}</span>
          </div>
          <svg className="flow__fan" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
            {[50, 150, 250].map((y, i) => (
              <g key={y}>
                <path d={`M0 150 C 100 150, 100 ${y}, 200 ${y}`} className="flow__path" />
                <circle r="6" className="flow__pulse" style={{ ['--d' as string]: `${i * 0.25}s` }}>
                  <animateMotion dur="2.4s" begin={`${i * 0.25}s`} repeatCount="indefinite" path={`M0 150 C 100 150, 100 ${y}, 200 ${y}`} />
                </circle>
              </g>
            ))}
          </svg>
          <ul className="flow__outs" aria-hidden="true">
            {j.lanes.outs.map((o, i) => {
              const Ic = icons[i];
              return (
                <li key={o} style={{ ['--i' as string]: i }}>
                  <Ic />
                  <span>{o}</span>
                  <Check className="flow__ok" />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Systems({ c, j, b, lang }: Props) {
  const s = c.systems;
  const order: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];
  return (
    <>
      <PageHead word={b.giant.systems} kicker={c.nav.systems} title={s.h1} lead={s.lead}>
        <a className="btn btn--ink btn--lg" href={href('pricing')} data-magnetic="">
          <span>{c.actions.primary}</span>
          <ArrowUpRight className="flip" aria-hidden="true" />
        </a>
      </PageHead>

      <section className="parts" aria-label={c.home.partsH2}>
        <div className="wrap">
          <ol className="prows">
            {order.map((id, i) => (
              <PartRow key={id} id={id} i={i} c={c} lang={lang} />
            ))}
          </ol>
          <p className="vatnote">
            {PRICING[lang].vat}. {PRICING[lang].fees}
          </p>
        </div>
      </section>

      <Flow j={j} />

      <section className="built built--plain" aria-labelledby="built-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="built-title" className="h2" data-reveal="words">
              <Words text={s.builtForH2} />
            </h2>
            <p className="lead" data-reveal="">
              {s.builtForLead}
            </p>
          </div>
          <ul className="tags tags--big" data-reveal="">
            {s.builtForList.map((x, i) => (
              <li key={x} style={{ ['--i' as string]: i }}>
                <Br plus={i % 2 === 0}>{x}</Br>
              </li>
            ))}
          </ul>
        </div>
        <VelocityMarquee items={j.trades} className="built__marquee" />
      </section>

      <section className="channels" aria-labelledby="channels-title">
        <div className="wrap">
          <div className="shead">
            <h2 id="channels-title" className="h2" data-reveal="words">
              <Words text={s.channelsH2} />
            </h2>
            <p className="lead" data-reveal="">
              {s.channelsLead}
            </p>
          </div>
          <div className="chans">
            <a className="chan" href={whatsappUrl('')} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" width={56} height={56} />
              <span className="chan__name">WhatsApp</span>
              <span className="chan__sub num" dir="ltr">
                {CONTACTS.whatsappDisplay}
              </span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
            <a className="chan" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/telegram.svg" alt="" width={56} height={56} />
              <span className="chan__name">Telegram</span>
              <span className="chan__sub" dir="ltr">
                @{CONTACTS.telegramHandle}
              </span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
            <a className="chan" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/instagram.svg" alt="" width={56} height={56} />
              <span className="chan__name">Instagram</span>
              <span className="chan__sub" dir="ltr">
                @{CONTACTS.instagramHandle}
              </span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
