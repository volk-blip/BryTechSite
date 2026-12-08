import React, { useState } from 'react';
import { ArrowLeft, Eye, KeyRound, Plus, RefreshCw, SendHorizontal, Trash2, Copy } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import type { T } from '../i18n';
import type { DocKind, InvoiceStatus, MilestoneStatus, ProductStatus, RequestStatus, Workspace } from '../types';
import { logActivity, makeCredentials, removeWorkspace, updateWorkspace, usernameTaken, viewAsClient } from '../store';
import { generatePassword } from '../crypto';
import { uid } from '../seed';
import { accGo, accHref } from '../ctx';
import { invoiceTotal, overallProgress } from '../needs';
import { Avatar, Badge, Bar, Btn, Card, Empty, Field, fmtDate, fmtTime, relDay, toast } from '../ui';
import { PageHead, docTone, invTone, msTone, reqTone, statusTone } from '../client/common';
import { syncProduct } from '../client/Project';

type Tab = 'info' | 'systems' | 'milestones' | 'documents' | 'invoices' | 'requests' | 'messages' | 'calls';
const TABS: Tab[] = ['info', 'systems', 'milestones', 'documents', 'invoices', 'requests', 'messages', 'calls'];
const P_STATUS: ProductStatus[] = ['planned', 'building', 'review', 'live'];
const M_STATUS: MilestoneStatus[] = ['next', 'now', 'review', 'done'];
const R_STATUS: RequestStatus[] = ['new', 'planned', 'progress', 'done'];
const KINDS: DocKind[] = ['contract', 'brief', 'design', 'guide', 'report', 'file'];

const isoDate = (iso: string) => (iso ? iso.slice(0, 10) : '');
const fromDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toISOString() : new Date().toISOString());

export function ClientDetail({ w, lang, t, tab: rawTab }: { w: Workspace; lang: Language; t: T; tab?: string }) {
  const tab: Tab = (TABS as string[]).includes(rawTab || '') ? (rawTab as Tab) : 'info';
  const up = (fn: (x: Workspace) => void) => updateWorkspace(w.id, fn);
  const label = (k: Tab) =>
    k === 'info' ? t('tabInfo') : k === 'systems' ? t('systems') : k === 'milestones' ? t('project') : k === 'documents' ? t('documents') : k === 'invoices' ? t('billing') : k === 'requests' ? t('requests') : k === 'messages' ? t('messages') : t('meetings');
  const unread = w.messages.filter((x) => x.from === 'client' && !x.read).length;
  const fresh = w.requests.filter((r) => r.status === 'new').length;

  return (
    <>
      <a className="aback" href={accHref(lang, 'admin')}>
        <ArrowLeft aria-hidden="true" /> {t('allClients')}
      </a>
      <PageHead kicker={`@${w.credentials.username}`} title={w.business.name} lead={`${w.business.contact} · ${w.business.city} · ${w.business.plan}`} demo={w.demo ? t('demo') : undefined}>
        <Btn
          kind="yellow"
          icon={<Eye aria-hidden="true" />}
          onClick={() => {
            viewAsClient(w.id);
            accGo(lang);
          }}
        >
          {t('viewAsClient')}
        </Btn>
      </PageHead>

      <div className="aprog-line">
        <Bar value={overallProgress(w)} tone="yellow" />
        <b className="num">{overallProgress(w)}%</b>
      </div>

      <nav className="atabs" aria-label={w.business.name}>
        {TABS.map((k) => (
          <a key={k} href={accHref(lang, 'admin', 'clients', w.id, k === 'info' ? '' : k)} className={tab === k ? 'is-on' : ''} aria-current={tab === k ? 'page' : undefined}>
            {label(k)}
            {k === 'messages' && unread > 0 && <b className="num">{unread}</b>}
            {k === 'requests' && fresh > 0 && <b className="num">{fresh}</b>}
          </a>
        ))}
      </nav>

      {tab === 'info' && <Info w={w} lang={lang} t={t} up={up} />}
      {tab === 'systems' && <SystemsTab w={w} t={t} up={up} />}
      {tab === 'milestones' && <MilestonesTab w={w} lang={lang} t={t} up={up} />}
      {tab === 'documents' && <DocsTab w={w} lang={lang} t={t} up={up} />}
      {tab === 'invoices' && <InvoicesTab w={w} lang={lang} t={t} up={up} />}
      {tab === 'requests' && <RequestsTab w={w} lang={lang} t={t} up={up} />}
      {tab === 'messages' && <ChatTab w={w} lang={lang} t={t} up={up} />}
      {tab === 'calls' && <CallsTab w={w} lang={lang} t={t} />}
    </>
  );
}

type TabProps = { w: Workspace; lang: Language; t: T; up: (fn: (x: Workspace) => void) => void };

/* ------------------------------------------------------------------ details & credentials */

function Info({ w, lang, t, up }: TabProps) {
  const [b, setB] = useState(w.business);
  const [username, setUsername] = useState(w.credentials.username);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof Workspace['business']) => (e: React.ChangeEvent<HTMLInputElement>) => setB({ ...b, [k]: e.target.value });

  const saveCred = async () => {
    setErr(null);
    const u = username.trim().toLowerCase();
    if (!u || usernameTaken(u, w.id)) return setErr(t('loginError'));
    if (pw && pw.length < 8) return setErr(t('pwShort'));
    const cred = pw ? await makeCredentials(u, pw) : { ...w.credentials, username: u };
    up((x) => {
      x.credentials = cred;
    });
    toast(t('saved'));
    if (pw) {
      navigator.clipboard?.writeText(`${t('username')}: ${u}\n${t('password')}: ${pw}`);
      toast(t('copied'));
    }
    setPw('');
  };

  return (
    <div className="agrid agrid--2">
      <Card title={t('profile')}>
        <form
          className="aform aform--2"
          onSubmit={(e) => {
            e.preventDefault();
            up((x) => {
              x.business = { ...b };
            });
            toast(t('saved'));
          }}
        >
          <Field label={t('bizName')}>{(id) => <input id={id} value={b.name} onChange={set('name')} />}</Field>
          <Field label={t('contactName')}>{(id) => <input id={id} value={b.contact} onChange={set('contact')} />}</Field>
          <Field label={t('email')}>{(id) => <input id={id} type="email" value={b.email} onChange={set('email')} />}</Field>
          <Field label={t('phone')}>{(id) => <input id={id} dir="ltr" value={b.phone} onChange={set('phone')} />}</Field>
          <Field label={t('city')}>{(id) => <input id={id} value={b.city} onChange={set('city')} />}</Field>
          <Field label={t('plan')}>{(id) => <input id={id} value={b.plan} onChange={set('plan')} />}</Field>
          <div className="aform__end">
            <Btn type="submit" kind="ink">
              {t('save2')}
            </Btn>
          </div>
        </form>
      </Card>
      <div className="astack">
        <Card title={t('credentials')}>
          {w.demo ? (
            <p className="amuted">{t('demoHint')}</p>
          ) : (
            <div className="aform">
              <Field label={t('username')}>{(id) => <input id={id} value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" />}</Field>
              <Field label={t('resetPw')} error={err}>
                {(id, d) => (
                  <div className="apw">
                    <input id={id} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby={d} autoComplete="new-password" />
                    <button type="button" onClick={() => setPw(generatePassword())} aria-label={t('generate')} title={t('generate')}>
                      <RefreshCw aria-hidden="true" />
                    </button>
                  </div>
                )}
              </Field>
              <Btn kind="ink" icon={<KeyRound aria-hidden="true" />} onClick={saveCred}>
                {t('save2')}
              </Btn>
            </div>
          )}
        </Card>
        <Card title={t('activity')}>
          <ol className="afeed">
            {w.activity.slice(0, 10).map((a) => (
              <li key={a.id}>
                <span className={`afeed__dot afeed__dot--${a.kind}`} aria-hidden="true" />
                <span className="afeed__txt">{a.text}</span>
                <small>{relDay(a.at, lang, t)}</small>
              </li>
            ))}
          </ol>
        </Card>
        {!w.demo && (
          <Btn
            kind="danger"
            icon={<Trash2 aria-hidden="true" />}
            onClick={() => {
              if (window.confirm(t('deleteConfirm', { x: w.business.name }))) {
                removeWorkspace(w.id);
                accGo(lang, 'admin');
              }
            }}
          >
            {t('deleteClient')}
          </Btn>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ systems */

function SystemsTab({ w, t, up }: Omit<TabProps, 'lang'>) {
  return (
    <ul className="aedit">
      {w.products.map((p) => (
        <li key={p.id} className="ac aedit__row">
          <div className="aedit__head">
            <b>{p.name}</b>
            <Badge tone={statusTone(p.status)}>{t(`st_${p.status}` as 'st_live')}</Badge>
          </div>
          <div className="aform aform--4">
            <Field label={t('status')}>
              {(id) => (
                <select
                  id={id}
                  value={p.status}
                  onChange={(e) =>
                    up((x) => {
                      const k = x.products.find((q) => q.id === p.id)!;
                      k.status = e.target.value as ProductStatus;
                      if (k.status === 'live') {
                        k.progress = 100;
                        k.uptime = k.uptime || 99.98;
                        k.lastDeploy = new Date().toISOString();
                        logActivity(x, 'deploy', `${k.name}: ${t('st_live')}`);
                      }
                    })
                  }
                >
                  {P_STATUS.map((s) => (
                    <option key={s} value={s}>
                      {t(`st_${s}` as 'st_live')}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t('progressPct')}>
              {(id) => (
                <input
                  id={id}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={p.progress}
                  onChange={(e) =>
                    up((x) => {
                      x.products.find((q) => q.id === p.id)!.progress = Number(e.target.value);
                    })
                  }
                />
              )}
            </Field>
            <Field label={t('phase')}>
              {(id) => (
                <input
                  id={id}
                  value={p.phase}
                  onChange={(e) =>
                    up((x) => {
                      x.products.find((q) => q.id === p.id)!.phase = e.target.value;
                    })
                  }
                />
              )}
            </Field>
            <Field label={`${p.metricLabel} · ${t('metric')}`}>
              {(id) => (
                <input
                  id={id}
                  type="number"
                  min={0}
                  value={p.metric[p.metric.length - 1] ?? ''}
                  onChange={(e) =>
                    up((x) => {
                      const k = x.products.find((q) => q.id === p.id)!;
                      const v = Math.max(0, Number(e.target.value) || 0);
                      if (!k.metric.length) k.metric = [v];
                      else k.metric[k.metric.length - 1] = v;
                    })
                  }
                />
              )}
            </Field>
            <Field label={t('link')}>
              {(id) => (
                <input
                  id={id}
                  dir="ltr"
                  value={p.address}
                  onChange={(e) =>
                    up((x) => {
                      x.products.find((q) => q.id === p.id)!.address = e.target.value;
                    })
                  }
                />
              )}
            </Field>
          </div>
          <span className="aedit__bar">
            <Bar value={p.progress} tone={p.status === 'live' ? 'ok' : 'ink'} />
            <small className="num">{p.progress}%</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ milestones */

function MilestonesTab({ w, lang, t, up }: TabProps) {
  const [productId, setProductId] = useState(w.products[0]?.id || '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [due, setDue] = useState(isoDate(new Date(Date.now() + 7 * 864e5).toISOString()));
  const [link, setLink] = useState('');
  const list = w.milestones.slice().sort((a, b) => a.due.localeCompare(b.due));

  return (
    <div className="agrid agrid--side">
      <Card title={t('addMilestone')}>
        <form
          className="aform"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            up((x) => {
              x.milestones.push({ id: uid('ms'), productId, title: title.trim(), body: body.trim(), due: fromDate(due), status: 'next', link: link.trim() || undefined });
              syncProduct(x, productId);
            });
            setTitle('');
            setBody('');
            setLink('');
            toast(t('saved'));
          }}
        >
          <Field label={t('rqSystem')}>
            {(id) => (
              <select id={id} value={productId} onChange={(e) => setProductId(e.target.value)}>
                {w.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('title')}>{(id) => <input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <Field label={t('description')}>{(id) => <textarea id={id} rows={2} value={body} onChange={(e) => setBody(e.target.value)} />}</Field>
          <Field label={t('dueDate')}>{(id) => <input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} />}</Field>
          <Field label={t('link')}>{(id) => <input id={id} dir="ltr" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />}</Field>
          <Btn type="submit" kind="ink" icon={<Plus aria-hidden="true" />}>
            {t('addMilestone')}
          </Btn>
        </form>
      </Card>
      <ul className="aedit">
        {list.map((ms) => (
          <li key={ms.id} className="ac aedit__row aedit__row--line">
            <span className="aedit__main">
              <small className="amuted">{w.products.find((p) => p.id === ms.productId)?.name}</small>
              <b>{ms.title}</b>
              {ms.answer && (
                <small className={ms.answer.kind === 'changes' ? 'atext-warn' : 'atext-ok'}>
                  {ms.answer.kind === 'approved' ? t('approvedOn', { x: fmtDate(ms.answer.at, lang) }) : `${t('changesOn', { x: fmtDate(ms.answer.at, lang) })}: ${ms.answer.note}`}
                </small>
              )}
            </span>
            <input
              type="date"
              aria-label={t('dueDate')}
              value={isoDate(ms.due)}
              onChange={(e) =>
                up((x) => {
                  x.milestones.find((k) => k.id === ms.id)!.due = fromDate(e.target.value);
                })
              }
            />
            <select
              aria-label={t('status')}
              value={ms.status}
              onChange={(e) =>
                up((x) => {
                  const k = x.milestones.find((q) => q.id === ms.id)!;
                  k.status = e.target.value as MilestoneStatus;
                  if (k.status === 'review') {
                    k.answer = undefined;
                    logActivity(x, 'milestone', `${t('ms_review')}: ${k.title}`);
                  }
                  if (k.status === 'done') logActivity(x, 'milestone', `${t('ms_done')}: ${k.title}`);
                  syncProduct(x, k.productId);
                })
              }
            >
              {M_STATUS.map((s) => (
                <option key={s} value={s}>
                  {t(`ms_${s}` as 'ms_done')}
                </option>
              ))}
            </select>
            <Badge tone={msTone(ms.status)}>{t(`ms_${ms.status}` as 'ms_done')}</Badge>
            <button
              type="button"
              className="acc-icon"
              aria-label={`${t('deleteClient').split(' ')[0]}: ${ms.title}`}
              onClick={() =>
                up((x) => {
                  x.milestones = x.milestones.filter((k) => k.id !== ms.id);
                })
              }
            >
              <Trash2 />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ documents */

function DocsTab({ w, lang, t, up }: TabProps) {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<DocKind>('contract');
  const [summary, setSummary] = useState('');
  const [toSign, setToSign] = useState(true);
  return (
    <div className="agrid agrid--side">
      <Card title={t('addDoc')}>
        <form
          className="aform"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            up((x) => {
              x.docs.unshift({ id: uid('dc'), title: title.trim(), kind, status: toSign ? 'to_sign' : 'ready', size: '—', at: new Date().toISOString(), from: 'team', summary: summary.trim() });
              logActivity(x, 'doc', `${toSign ? t('ds_to_sign') : t('ds_ready')}: ${title.trim()}`);
            });
            setTitle('');
            setSummary('');
            toast(t('saved'));
          }}
        >
          <Field label={t('title')}>{(id) => <input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <Field label={t('kind')}>
            {(id) => (
              <select id={id} value={kind} onChange={(e) => setKind(e.target.value as DocKind)}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {t(`dk_${k}` as 'dk_file')}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('description')}>{(id) => <textarea id={id} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />}</Field>
          <label className="acheck">
            <input type="checkbox" checked={toSign} onChange={(e) => setToSign(e.target.checked)} />
            <span>{t('ds_to_sign')}</span>
          </label>
          <Btn type="submit" kind="ink" icon={<Plus aria-hidden="true" />}>
            {t('addDoc')}
          </Btn>
        </form>
      </Card>
      {w.docs.length === 0 ? (
        <Empty>{t('noDocs')}</Empty>
      ) : (
        <ul className="aedit">
          {w.docs.map((d) => (
            <li key={d.id} className="ac aedit__row aedit__row--line">
              <span className="aedit__main">
                <b>{d.title}</b>
                <small className="amuted">
                  {t(`dk_${d.kind}` as 'dk_file')} · {fmtDate(d.at, lang)} · {d.from === 'team' ? t('fromTeam') : w.business.contact}
                  {d.signedBy ? ` · ${t('signedBy', { name: d.signedBy, date: fmtDate(d.signedAt || d.at, lang) })}` : ''}
                </small>
              </span>
              {d.dataUrl && (
                <a className="ab ab--line ab--sm" href={d.dataUrl} download={d.title}>
                  <span>{t('download')}</span>
                </a>
              )}
              <Badge tone={docTone(d.status)}>{t(`ds_${d.status}` as 'ds_ready')}</Badge>
              <button
                type="button"
                className="acc-icon"
                aria-label={`${t('deleteClient').split(' ')[0]}: ${d.title}`}
                onClick={() =>
                  up((x) => {
                    x.docs = x.docs.filter((k) => k.id !== d.id);
                  })
                }
              >
                <Trash2 />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ invoices */

function InvoicesTab({ w, lang, t, up }: TabProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState(isoDate(new Date(Date.now() + 7 * 864e5).toISOString()));
  const nextNo = String(Math.max(1000, ...w.invoices.map((i) => Number(i.number) || 0)) + 1);
  return (
    <div className="agrid agrid--side">
      <Card title={t('addInvoice')}>
        <form
          className="aform"
          onSubmit={(e) => {
            e.preventDefault();
            const amt = Math.round(Number(amount));
            if (!title.trim() || !amt) return;
            up((x) => {
              x.invoices.unshift({ id: uid('in'), number: nextNo, title: title.trim(), items: [{ label: title.trim(), amount: amt }], issued: new Date().toISOString(), due: fromDate(due), status: 'due' });
              logActivity(x, 'invoice', `${t('invoice', { x: nextNo })}: $${amt}`);
            });
            setTitle('');
            setAmount('');
            toast(t('saved'));
          }}
        >
          <Field label={t('title')}>{(id) => <input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <Field label={t('amountUsd')}>{(id) => <input id={id} type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />}</Field>
          <Field label={t('dueDate')}>{(id) => <input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} />}</Field>
          <Btn type="submit" kind="ink" icon={<Plus aria-hidden="true" />}>
            {t('addInvoice')} {nextNo}
          </Btn>
        </form>
      </Card>
      <ul className="aedit">
        {w.invoices.map((inv) => (
          <li key={inv.id} className="ac aedit__row aedit__row--line">
            <span className="aedit__main">
              <b>
                {t('invoice', { x: inv.number })} · <span className="num">${invoiceTotal(inv).toLocaleString('en-US')}</span>
              </b>
              <small className="amuted">
                {inv.title} · {t('due', { x: fmtDate(inv.due, lang) })}
              </small>
            </span>
            <Badge tone={invTone(inv.status)}>{t(`is_${inv.status}` as 'is_due')}</Badge>
            <Btn
              kind={inv.status === 'paid' ? 'ghost' : 'yellow'}
              size="sm"
              onClick={() =>
                up((x) => {
                  const k = x.invoices.find((q) => q.id === inv.id)!;
                  const paid = k.status !== 'paid';
                  k.status = (paid ? 'paid' : 'due') as InvoiceStatus;
                  k.paidAt = paid ? new Date().toISOString() : undefined;
                  if (paid) logActivity(x, 'invoice', t('paidOn', { x: t('invoice', { x: k.number }) }));
                })
              }
            >
              {inv.status === 'paid' ? t('markDue') : t('markPaid')}
            </Btn>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ requests */

function RequestsTab({ w, lang, t, up }: TabProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!w.requests.length) return <Empty>{t('rqEmpty')}</Empty>;
  return (
    <ul className="aedit">
      {w.requests.map((r) => (
        <li key={r.id} className="ac aedit__row">
          <div className="aedit__head">
            <Badge tone="ink">{t(`rq_${r.type}` as 'rq_bug')}</Badge>
            {r.urgent && <Badge tone="warn">{t('urgent')}</Badge>}
            <b>{r.title}</b>
            <small className="amuted">{relDay(r.at, lang, t)}</small>
          </div>
          {r.body && <p>{r.body}</p>}
          <div className="arow">
            <select
              aria-label={t('status')}
              value={r.status}
              onChange={(e) =>
                up((x) => {
                  x.requests.find((k) => k.id === r.id)!.status = e.target.value as RequestStatus;
                })
              }
            >
              {R_STATUS.map((s) => (
                <option key={s} value={s}>
                  {t(`rs_${s}` as 'rs_new')}
                </option>
              ))}
            </select>
            <Badge tone={reqTone(r.status)}>{t(`rs_${r.status}` as 'rs_new')}</Badge>
          </div>
          <div className="aedit__reply">
            <textarea rows={2} aria-label={t('replyPh')} placeholder={t('replyPh')} value={drafts[r.id] ?? r.reply ?? ''} onChange={(e) => setDrafts({ ...drafts, [r.id]: e.target.value })} />
            <Btn
              kind="ink"
              size="sm"
              onClick={() => {
                const text = (drafts[r.id] ?? '').trim();
                if (!text) return;
                up((x) => {
                  const k = x.requests.find((q) => q.id === r.id)!;
                  k.reply = text;
                  if (k.status === 'new') k.status = 'planned';
                  logActivity(x, 'request', `${t('teamReply')}: ${k.title}`);
                });
                toast(t('replySaved'));
              }}
            >
              {t('send')}
            </Btn>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ messages (as the team) */

function ChatTab({ w, lang, t, up }: TabProps) {
  const [text, setText] = useState('');
  const [who, setWho] = useState(w.team[0]?.name || 'BryTech');
  React.useEffect(() => {
    if (w.messages.some((x) => x.from === 'client' && !x.read))
      up((x) => {
        x.messages.forEach((k) => {
          if (k.from === 'client') k.read = true;
        });
      });
  }, [w.messages, up]);
  const send = () => {
    const body = text.trim();
    if (!body) return;
    up((x) => {
      x.messages.push({ id: uid('mg'), from: 'team', name: who, text: body, at: new Date().toISOString(), read: false });
    });
    setText('');
  };
  return (
    <div className="ac achat achat--admin">
      <div className="achat__log" role="log" aria-live="polite">
        {w.messages.length === 0 && <Empty>{t('noMessages')}</Empty>}
        {w.messages.map((msg) => {
          const mine = msg.from === 'team';
          return (
            <div key={msg.id} className={`amsg ${mine ? 'amsg--me' : ''} ${msg.from === 'system' ? 'amsg--sys' : ''}`}>
              {!mine && msg.from !== 'system' && <Avatar name={msg.name} size={30} />}
              <div className="amsg__bubble">
                <small className="amsg__name">{msg.name}</small>
                <p>{msg.text}</p>
                <small className="amsg__time num">
                  {fmtDate(msg.at, lang)} {fmtTime(msg.at, lang)}
                </small>
              </div>
            </div>
          );
        })}
      </div>
      <form
        className="achat__compose"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <select value={who} onChange={(e) => setWho(e.target.value)} aria-label={t('team')}>
          {w.team.map((p) => (
            <option key={p.name}>{p.name}</option>
          ))}
        </select>
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t('replyPh')}
          aria-label={t('replyPh')}
        />
        <button type="submit" className="achat__send" disabled={!text.trim()} aria-label={t('send')}>
          <SendHorizontal aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ calls */

function CallsTab({ w, lang, t }: Omit<TabProps, 'up'>) {
  const list = w.meetings.slice().sort((a, b) => b.at.localeCompare(a.at));
  if (!list.length) return <Empty>{t('noMeetings')}</Empty>;
  return (
    <ul className="ameets ac">
      {list.map((mt) => (
        <li key={mt.id} className={mt.status === 'cancelled' ? 'is-off' : ''}>
          <span className="ameets__date">
            <small>{fmtDate(mt.at, lang, { month: 'short' })}</small>
            <b className="num">{new Date(mt.at).getDate()}</b>
          </span>
          <span className="ameets__main">
            <b>{mt.topic}</b>
            <small>
              {fmtTime(mt.at, lang)} · {mt.minutes} min
            </small>
          </span>
          {mt.status === 'cancelled' ? <Badge>{t('cancelled')}</Badge> : <Badge tone="ok">{relDay(mt.at, lang, t)}</Badge>}
          <button
            type="button"
            className="acc-icon"
            aria-label={t('copy')}
            onClick={() => {
              navigator.clipboard?.writeText(`${mt.topic} — ${fmtDate(mt.at, lang, { weekday: 'long', day: 'numeric', month: 'long' })} ${fmtTime(mt.at, lang)}`);
              toast(t('copied'));
            }}
          >
            <Copy />
          </button>
        </li>
      ))}
    </ul>
  );
}
