import React, { useState } from 'react';
import type { SiteCopy } from '../content';
import { CONTACTS } from '../content';
import { copyText, href, INSTAGRAM_URL, TELEGRAM_URL, whatsappUrl } from '../lib';
import type { BrandCopy } from '../brandCopy';
import { PageHead } from '../PageHead';
import { ArrowUpRight } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { BLUEPRINT } from '../blueprint/copy';
import { openBlueprint } from '../blueprint/bus';
import { LEGAL } from '../legalCopy';

export function Contact({ c, b, lang }: { c: SiteCopy; b: BrandCopy; lang: Language }) {
  const k = c.contact;
  const bp = BLUEPRINT[lang];
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [need, setNeed] = useState(k.needOptions[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [sent, setSent] = useState<string | null>(null);

  const compose = () =>
    [k.intro, `${k.name}: ${name.trim()}`, business.trim() && `${k.business}: ${business.trim()}`, `${k.need}: ${need}`, message.trim()]
      .filter(Boolean)
      .join('\n');

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = k.errorName;
    if (!message.trim()) e.message = k.errorMessage;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    window.open(whatsappUrl(compose()), '_blank', 'noopener');
    setSent(k.sentWhatsApp);
  };

  const sendTelegram = async () => {
    if (!validate()) return;
    await copyText(compose());
    window.open(TELEGRAM_URL, '_blank', 'noopener');
    setSent(k.sentTelegram);
  };

  return (
    <>
      <PageHead word={b.giant.contact} kicker={c.nav.contact} title={k.h1} lead={k.lead} />
      <section className="contact" aria-label={k.formTitle}>
        <div className="wrap contact-grid">
          <div className="contact-list">
            <div className="bp-card tone-light" data-reveal="">
              <p className="bp-card__t">{bp.cardTitle}</p>
              <p className="bp-card__b">{bp.cardBody}</p>
              <button type="button" className="btn" onClick={openBlueprint}>
                <span className="bp-launch__dot" aria-hidden="true" />
                <span>{bp.cardButton}</span>
              </button>
            </div>
            <span className="label" style={{ marginBottom: 4 }}>
              {k.channelsLabel}
            </span>
            <a className="chan chan--sm" href={whatsappUrl('')} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" width={44} height={44} />
              <span className="chan__name">WhatsApp</span>
              <span className="chan__sub" dir="ltr">{CONTACTS.whatsappDisplay}</span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
            <a className="chan chan--sm" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/telegram.svg" alt="" width={44} height={44} />
              <span className="chan__name">Telegram</span>
              <span className="chan__sub" dir="ltr">@{CONTACTS.telegramHandle}</span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
            <a className="chan chan--sm" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" data-reveal="">
              <img loading="lazy" decoding="async" src="/icons/instagram.svg" alt="" width={44} height={44} />
              <span className="chan__name">Instagram</span>
              <span className="chan__sub" dir="ltr">@{CONTACTS.instagramHandle}</span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
            <a className="chan chan--sm" href={`mailto:${CONTACTS.email}`} data-reveal="">
              <span className="chan__mail" aria-hidden="true">@</span>
              <span className="chan__name">Email</span>
              <span className="chan__sub" dir="ltr">{CONTACTS.email}</span>
              <ArrowUpRight className="chan__go flip" aria-hidden="true" />
            </a>
          </div>

          <form
            className="form" data-reveal=""
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              sendWhatsApp();
            }}
          >
            <h2 className="form__h">{k.formTitle}</h2>
            <div className="form__row">
              <div className="field">
                <label htmlFor="f-name">{k.name}</label>
                <input
                  id="f-name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'f-name-err' : undefined}
                />
                {errors.name && (
                  <p className="field__err" id="f-name-err">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="field">
                <label htmlFor="f-biz">{k.business}</label>
                <input id="f-biz" autoComplete="organization" value={business} onChange={(e) => setBusiness(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-need">{k.need}</label>
              <select id="f-need" value={need} onChange={(e) => setNeed(e.target.value)}>
                {k.needOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-msg">{k.message}</label>
              <textarea
                id="f-msg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'f-msg-err' : undefined}
              />
              {errors.message && (
                <p className="field__err" id="f-msg-err">
                  {errors.message}
                </p>
              )}
            </div>
            <p className="form__legal">
              {LEGAL[lang].noticeForm}{' '}
              <a className="link" href={href('privacy')}>
                {LEGAL[lang].docs.privacy.h1}
              </a>
            </p>
            <div className="form__actions">
              <button type="submit" className="btn btn--ink btn--lg" data-magnetic="">
                <img loading="lazy" decoding="async" src="/icons/whatsapp.svg" alt="" className="ic" width={20} height={20} />
                <span>{c.actions.whatsapp}</span>
              </button>
              <button type="button" className="btn btn--line btn--lg" onClick={sendTelegram}>
                <img loading="lazy" decoding="async" src="/icons/telegram.svg" alt="" className="ic" width={20} height={20} />
                <span>{c.actions.telegram}</span>
              </button>
            </div>
            {sent && (
              <p className="note" role="status">
                {sent}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
