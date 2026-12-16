import React from 'react';
import type { Language } from '../../i18n/translations';
import { CONTACTS } from '../content';
import { LEGAL, LEGAL_UPDATED, OPERATOR, type LegalRoute } from '../legalCopy';
import { TELEGRAM_URL, whatsappUrl } from '../lib';
import { MotionSwitch } from '../fx/parts';
import { PageHead } from '../PageHead';

const GIANT: Record<Language, Record<LegalRoute, string>> = {
  en: { privacy: 'PRIVACY', terms: 'TERMS', accessibility: 'ACCESS' },
  ru: { privacy: 'ДАННЫЕ', terms: 'УСЛОВИЯ', accessibility: 'ДОСТУП' },
  uk: { privacy: 'ДАНІ', terms: 'УМОВИ', accessibility: 'ДОСТУП' },
  he: { privacy: 'פרטיות', terms: 'תנאים', accessibility: 'נגישות' },
};

/** Privacy, terms and accessibility: plain text, the operator's details and how to reach us. */
export function Legal({ lang, route }: { lang: Language; route: LegalRoute }) {
  const l = LEGAL[lang];
  const d = l.docs[route];
  const fields = (Object.keys(OPERATOR) as (keyof typeof OPERATOR)[]).filter((k) => OPERATOR[k]);
  const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(LEGAL_UPDATED));

  return (
    <>
      <PageHead word={GIANT[lang][route]} kicker="BryTech" title={d.h1} lead={d.lead} />
      <div className="legal">
        <div className="wrap">
          <div className="legal__body">
            {d.sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.p && <p>{s.p}</p>}
                {s.ul && (
                  <ul>
                    {s.ul.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <section>
              <h2>{l.contact}</h2>
              <p>BryTech</p>
              {fields.map((k) => (
                <p key={k}>
                  {l.labels[k]}: <bdi>{OPERATOR[k]}</bdi>
                </p>
              ))}
              <p>
                WhatsApp:{' '}
                <a className="link" href={whatsappUrl('')} target="_blank" rel="noopener noreferrer" dir="ltr">
                  {CONTACTS.whatsappDisplay}
                </a>
              </p>
              <p>
                Telegram:{' '}
                <a className="link" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" dir="ltr">
                  @{CONTACTS.telegramHandle}
                </a>
              </p>
            </section>
            {route === 'accessibility' && <MotionSwitch off={l.motionOff} on={l.motionOn} className="btn btn--line" />}
            <p className="legal__date">
              {l.updated}: {date}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
