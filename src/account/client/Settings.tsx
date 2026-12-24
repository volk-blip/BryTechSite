import React, { useState } from 'react';
import { LogOut, RotateCcw, Save, KeyRound } from 'lucide-react';
import { useCtx } from '../ctx';
import { ensureDemo, makeCredentials, signOut } from '../store';
import { checkPassword } from '../crypto';
import type { Currency } from '../types';
import { Btn, Card, Field, Seg, toast } from '../ui';
import { PageHead } from './common';

const CURS: Currency[] = ['USD', 'EUR', 'UAH', 'ILS'];

export default function Settings() {
  const { w, t, lang, update, asAdmin, cloud } = useCtx();
  const [contact, setContact] = useState(w.business.contact);
  const [email, setEmail] = useState(w.business.email);
  const [phone, setPhone] = useState(w.business.phone);
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [rep, setRep] = useState('');
  const [pwErr, setPwErr] = useState<string | null>(null);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    update((x) => {
      x.business.contact = contact.trim() || x.business.contact;
      x.business.email = email.trim();
      x.business.phone = phone.trim();
    });
    toast(t('saved'));
  };

  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr(null);
    if (nw.length < 8) return setPwErr(t('pwShort'));
    if (nw !== rep) return setPwErr(t('pwMismatch'));
    if (cloud) {
      const r = await cloud.changePassword(cur, nw);
      if (r !== 'ok') return setPwErr(t(r === 'wrong' ? 'pwWrong' : r === 'many' ? 'manyTries' : 'netError'));
      setCur('');
      setNw('');
      setRep('');
      return toast(t('pwChanged'));
    }
    if (!(await checkPassword(cur, w.credentials))) return setPwErr(t('pwWrong'));
    const cred = await makeCredentials(w.credentials.username, nw);
    update((x) => void (x.credentials = cred));
    setCur('');
    setNw('');
    setRep('');
    toast(t('pwChanged'));
  };

  return (
    <>
      <PageHead kicker={t('settings')} title={t('settings')} lead={t('settingsLead')} />
      <div className="agrid agrid--2">
        <Card title={t('profile')}>
          <form className="aform" onSubmit={saveProfile}>
            <Field label={t('business')}>{(id) => <input id={id} value={w.business.name} readOnly />}</Field>
            <Field label={t('contactName')}>{(id) => <input id={id} value={contact} readOnly={Boolean(cloud)} onChange={(e) => setContact(e.target.value)} autoComplete="name" />}</Field>
            <Field label={t('email')}>{(id) => <input id={id} type="email" value={email} readOnly={Boolean(cloud)} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}</Field>
            <Field label={t('phone')}>{(id) => <input id={id} type="tel" value={phone} readOnly={Boolean(cloud)} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" dir="ltr" />}</Field>
            {cloud ? (
              <p className="amuted asmall">{t('profileNote')}</p>
            ) : (
              <Btn type="submit" kind="ink" icon={<Save aria-hidden="true" />}>
                {t('save')}
              </Btn>
            )}
          </form>
        </Card>

        <div className="astack">
          {!cloud && <Card title={t('preferences')}>
            <p className="alabel">{t('currency')}</p>
            <Seg label={t('currency')} value={w.settings.currency} onChange={(c) => update((x) => void (x.settings.currency = c))} options={CURS.map((c) => ({ id: c, label: c }))} />
            <label className="aswitch">
              <input type="checkbox" checked={w.settings.notifyEmail} onChange={(e) => update((x) => void (x.settings.notifyEmail = e.target.checked))} />
              <span className="aswitch__track" aria-hidden="true" />
              <span>{t('notifyEmail')}</span>
            </label>
            <label className="aswitch">
              <input type="checkbox" checked={w.settings.notifyMessenger} onChange={(e) => update((x) => void (x.settings.notifyMessenger = e.target.checked))} />
              <span className="aswitch__track" aria-hidden="true" />
              <span>{t('notifyMessenger')}</span>
            </label>
          </Card>}

          {!w.demo && (
            <Card title={t('security')}>
              <form className="aform" onSubmit={changePw}>
                <input type="text" autoComplete="username" value={w.credentials.username} readOnly hidden />
                <Field label={t('currentPw')}>{(id) => <input id={id} type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />}</Field>
                <Field label={t('newPw')} hint={t('pwShort')}>
                  {(id, d) => <input id={id} type="password" autoComplete="new-password" value={nw} onChange={(e) => setNw(e.target.value)} aria-describedby={d} />}
                </Field>
                <Field label={t('repeatPw')} error={pwErr}>
                  {(id, d) => <input id={id} type="password" autoComplete="new-password" value={rep} onChange={(e) => setRep(e.target.value)} aria-describedby={d} />}
                </Field>
                <Btn type="submit" kind="ink" icon={<KeyRound aria-hidden="true" />}>
                  {t('changePw')}
                </Btn>
              </form>
            </Card>
          )}

          {w.demo && (
            <Card title={t('resetDemo')}>
              <p className="amuted">{t('resetDemoHint')}</p>
              <Btn
                kind="line"
                icon={<RotateCcw aria-hidden="true" />}
                onClick={() => {
                  ensureDemo(lang, true);
                  toast(t('resetDone'));
                }}
              >
                {t('resetDemo')}
              </Btn>
            </Card>
          )}

          {!asAdmin && (
            <Btn kind="ghost" icon={<LogOut aria-hidden="true" />} onClick={() => (cloud ? void cloud.leave() : signOut())}>
              {t('signOut')}
            </Btn>
          )}
          {!cloud && <p className="amuted asmall">{t('localNote')}</p>}
        </div>
      </div>
    </>
  );
}
