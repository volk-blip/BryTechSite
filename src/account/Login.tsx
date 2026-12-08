import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { LANGS } from '../site/content';
import { href } from '../site/lib';
import { Mark } from '../site/fx/parts';
import type { T } from './i18n';
import { lockedFor, signInAdmin, signInClient } from './store';
import { Btn, Field } from './ui';

const Mark3D = lazy(() => import('../site/three/Mark3D'));

const WORDS: Record<Language, { client: string; admin: string; tags: string[] }> = {
  en: { client: 'HELLO', admin: 'STUDIO', tags: ['Progress', 'Approvals', 'Documents', 'Invoices', 'Messages'] },
  ru: { client: 'ПРИВЕТ', admin: 'СТУДИЯ', tags: ['Прогресс', 'Согласования', 'Документы', 'Счета', 'Сообщения'] },
  uk: { client: 'ПРИВІТ', admin: 'СТУДІЯ', tags: ['Прогрес', 'Погодження', 'Документи', 'Рахунки', 'Повідомлення'] },
  he: { client: 'שלום', admin: 'סטודיו', tags: ['התקדמות', 'אישורים', 'מסמכים', 'חשבוניות', 'הודעות'] },
};

export function Login({ lang, t, mode, onLang }: { lang: Language; t: T; mode: 'client' | 'admin'; onLang: (l: Language) => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lock, setLock] = useState(0);
  const admin = mode === 'admin';
  const w = WORDS[lang];

  useEffect(() => {
    setLock(lockedFor());
  }, []);
  useEffect(() => {
    if (!lock) return;
    const id = setInterval(() => {
      const left = lockedFor();
      setLock(left);
      if (!left) setError(null);
    }, 1000);
    return () => clearInterval(id);
  }, [lock]);

  const submit = async (e?: React.FormEvent, demo?: boolean) => {
    e?.preventDefault();
    const u = demo ? 'test' : user;
    const p = demo ? 'Aa123456' : pass;
    if (!u.trim() || !p) {
      setError(t('required'));
      return;
    }
    setBusy(true);
    setError(null);
    const res = admin ? await signInAdmin(u, p, lang, remember) : await signInClient(u, p, lang, remember);
    setBusy(false);
    if (res === 'locked') {
      setLock(lockedFor());
      setError(t('loginLocked', { n: lockedFor() }));
    } else if (res === 'wrong') setError(t('loginError'));
  };

  return (
    <div className={`alog ${admin ? 'alog--admin' : ''}`}>
      <div className="alog__art">
        <div className="alog__word" aria-hidden="true">
          {admin ? w.admin : w.client}
        </div>
        <Suspense fallback={<div className="m3d" />}>
          <Mark3D dark={admin} className="alog__mark" />
        </Suspense>
        <ul className="alog__tags" aria-hidden="true">
          {w.tags.map((x, i) => (
            <li key={x} style={{ ['--i' as string]: i }}>
              {i % 2 === 0 && <span className="br__plus">+</span>}( {x} )
            </li>
          ))}
        </ul>
      </div>

      <main className="alog__panel">
        <div className="alog__bar">
          <a className="acc-brand" href={href('home')} aria-label={t('toSite')}>
            <Mark size={30} />
            <span>BryTech</span>
          </a>
          <select className="alog__lang" value={lang} onChange={(e) => onLang(e.target.value as Language)} aria-label={t('language')}>
            {LANGS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <form className="alog__form" onSubmit={submit} noValidate>
          <p className="akicker">
            <LockKeyhole aria-hidden="true" /> {admin ? t('adminKicker') : t('loginKicker')}
          </p>
          <h1>{admin ? t('adminTitle') : t('loginTitle')}</h1>
          <p className="alog__lead">{admin ? t('adminLead') : t('loginLead')}</p>

          <Field label={t('username')}>
            {(id) => (
              <input id={id} name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} value={user} onChange={(e) => setUser(e.target.value)} />
            )}
          </Field>
          <Field label={t('password')} error={error}>
            {(id, d) => (
              <div className="apw">
                <input
                  id={id}
                  name="password"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={pass}
                  aria-invalid={Boolean(error)}
                  aria-describedby={d}
                  onChange={(e) => setPass(e.target.value)}
                />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t('hide') : t('show')} aria-pressed={show}>
                  {show ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
            )}
          </Field>
          <label className="acheck">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>{t('remember')}</span>
          </label>
          <Btn type="submit" kind="yellow" size="lg" disabled={busy || lock > 0} className="alog__go">
            {busy ? t('checking') : t('signIn')}
          </Btn>

          {!admin && (
            <div className="alog__demo">
              <Btn kind="line" size="lg" icon={<Sparkles aria-hidden="true" />} disabled={busy || lock > 0} onClick={() => submit(undefined, true)}>
                {t('tryDemo')}
              </Btn>
              <small>{t('demoHint')}</small>
            </div>
          )}
          {!admin && <p className="alog__forgot">{t('forgot')}</p>}
        </form>

        <a className="alog__back" href={href('home')}>
          <ArrowLeft aria-hidden="true" /> {t('toSite')}
        </a>
      </main>
    </div>
  );
}
