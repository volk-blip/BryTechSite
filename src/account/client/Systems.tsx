import React from 'react';
import { m } from 'motion/react';
import { ExternalLink, Activity, Clock, Globe } from 'lucide-react';
import { useCtx } from '../ctx';
import { Badge, Bar, Spark, fmtDate } from '../ui';
import { PART_ICON, PageHead, statusTone } from './common';

export default function Systems() {
  const { w, t, lang } = useCtx();
  return (
    <>
      <PageHead kicker={t('systems')} title={t('systems')} lead={t('systemsLead')} />
      {w.cloud?.live && w.cloud.step === 'live' && (
        <p>
          <a className="ab ab--yellow" href={w.cloud.live} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" />
            <span dir="ltr">{w.cloud.live.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          </a>
        </p>
      )}
      <div className="agrid agrid--cards">
        {w.products.map((p, i) => {
          const last = p.metric[p.metric.length - 1];
          const prev = p.metric[p.metric.length - 2];
          const delta = last != null && prev ? Math.round(((last - prev) / prev) * 100) : null;
          const isUrl = /\.[a-z]{2,}/i.test(p.address) && !p.address.includes(' ') && !/\.example/.test(p.address);
          return (
            <m.section
              key={p.id}
              id={`sys-${p.id}`}
              className={`ac asyscard asyscard--${p.status}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
            >
              <header className="asyscard__head">
                <span className={`asyscard__chip asyscard__chip--${p.part}`} aria-hidden="true">
                  {React.createElement(PART_ICON[p.part] ?? Globe, { 'aria-hidden': true })}
                </span>
                <div>
                  <h2>{p.name}</h2>
                  {p.address &&
                    (isUrl && p.status === 'live' ? (
                      <a href={`https://${p.address}`} target="_blank" rel="noopener noreferrer" className="asyscard__addr">
                        {p.address} <ExternalLink aria-hidden="true" />
                      </a>
                    ) : (
                      <small className="asyscard__addr">{p.address}</small>
                    ))}
                </div>
                <Badge tone={statusTone(p.status)}>{t(`st_${p.status}` as 'st_live')}</Badge>
              </header>

              <div className="asyscard__prog">
                <Bar value={p.progress} tone={p.status === 'live' ? 'ok' : 'ink'} />
                <b className="num">{p.progress}%</b>
              </div>
              <p className="asyscard__phase">
                <small>{t('phase')}</small> {p.phase}
              </p>

              {p.status === 'live' ? (
                <div className="asyscard__stats">
                  {!w.cloud && <div>
                    <small>
                      <Activity aria-hidden="true" /> {t('uptime')}
                    </small>
                    <b className="num">{p.uptime.toFixed(2)}%</b>
                  </div>}
                  <div>
                    <small>
                      <Clock aria-hidden="true" /> {t('lastUpdate')}
                    </small>
                    <b>{p.lastDeploy ? fmtDate(p.lastDeploy, lang) : '—'}</b>
                  </div>
                  {last != null && (
                    <div className="asyscard__metric">
                      <small>
                        {p.metricLabel} · {t('thisMonth')}
                      </small>
                      <b className="num">
                        {last.toLocaleString(lang)}
                        {delta != null && <em className={delta >= 0 ? 'up' : 'down'}>{`${delta >= 0 ? '+' : ''}${delta}%`}</em>}
                      </b>
                      <Spark values={p.metric} />
                    </div>
                  )}
                </div>
              ) : null}
            </m.section>
          );
        })}
      </div>
    </>
  );
}
