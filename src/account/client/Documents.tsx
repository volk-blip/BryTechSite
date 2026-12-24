import React, { useRef, useState } from 'react';
import { m } from 'motion/react';
import { Download, Eye, FilePen, FileText, Search, Upload, FileImage, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { useCtx } from '../ctx';
import { logActivity } from '../store';
import { uid } from '../seed';
import type { Doc, DocKind } from '../types';
import { Badge, Btn, Card, Empty, Field, Modal, fileSize, fmtDate, readFile, toast } from '../ui';
import { printDoc } from '../print';
import { Materials, PageHead, docTone } from './common';

const KINDS: DocKind[] = ['contract', 'brief', 'design', 'guide', 'report', 'file'];
const icon = (d: Doc) => (d.kind === 'design' ? <FileImage /> : d.kind === 'report' ? <FileSpreadsheet /> : d.kind === 'contract' ? <ShieldCheck /> : <FileText />);

export default function Documents() {
  const { w, t, lang, update, cloud, save } = useCtx();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<DocKind | 'all'>('all');
  const [preview, setPreview] = useState<Doc | null>(null);
  const [signing, setSigning] = useState<Doc | null>(null);
  const [name, setName] = useState(w.business.contact);
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const list = w.docs
    .filter((d) => (kind === 'all' || d.kind === kind) && `${d.title} ${d.summary}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (a.status === 'to_sign' ? -1 : b.status === 'to_sign' ? 1 : b.at.localeCompare(a.at)));

  const sign = () => {
    if (!signing || !name.trim() || !agree) return;
    const id = signing.id;
    update((x) => {
      const d = x.docs.find((k) => k.id === id);
      if (!d) return;
      d.status = 'signed';
      d.signedBy = name.trim();
      d.signedAt = new Date().toISOString();
      logActivity(x, 'doc', `${t('ds_signed')}: ${d.title}`);
    });
    setSigning(null);
    setAgree(false);
    toast(t('signedToast'));
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (cloud) {
      if (file.current) file.current.value = '';
      if (f.size > cloud.MAX_UPLOAD) return toast(t('uploadBig5'));
      setBusy(true);
      await save(cloud.upload(f), t('uploaded'));
      setBusy(false);
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      toast(t('uploadTooBig'));
      return;
    }
    const dataUrl = await readFile(f);
    update((x) => {
      x.docs.unshift({ id: uid('dc'), title: f.name, kind: 'file', status: 'uploaded', size: fileSize(f.size), at: new Date().toISOString(), from: 'client', summary: '', dataUrl });
      logActivity(x, 'doc', `${t('uploaded')}: ${f.name}`);
    });
    toast(t('uploaded'));
    if (file.current) file.current.value = '';
  };

  const download = (d: Doc) => {
    if (d.href) return void window.open(d.href, '_blank', 'noopener');
    if (cloud) return void save(cloud.download(d.id));
    if (d.dataUrl) {
      const a = document.createElement('a');
      a.href = d.dataUrl;
      a.download = d.title;
      a.click();
    } else printDoc(d, w, lang, t);
  };

  return (
    <>
      <PageHead kicker={t('documents')} title={t('documents')} lead={t(w.cloud ? 'documentsLeadReal' : 'documentsLead')}>
        <input ref={file} type="file" hidden onChange={(e) => onFile(e.target.files?.[0])} accept={w.cloud ? undefined : ".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.txt,.csv"} />
        <Btn kind="line" icon={<Upload aria-hidden="true" />} disabled={busy} onClick={() => file.current?.click()} title={t(w.cloud ? 'uploadHint5' : 'uploadHint')}>
          {t(busy ? 'uploading' : 'upload')}
        </Btn>
      </PageHead>

      {w.cloud && w.checklist.some((c) => !c.done) && (
        <Card title={t('materials')}>
          <Materials />
          <p className="amuted asmall">{t('materialsHint')}</p>
        </Card>
      )}

      <div className="atools">
        <label className="asearch">
          <Search aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('docSearch')} aria-label={t('docSearch')} />
        </label>
        <div className="achips" role="toolbar">
          <button type="button" className={kind === 'all' ? 'is-on' : ''} aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
            {t('all')}
          </button>
          {KINDS.filter((k) => w.docs.some((d) => d.kind === k)).map((k) => (
            <button key={k} type="button" className={kind === k ? 'is-on' : ''} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {t(`dk_${k}` as 'dk_file')}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon={<FileText aria-hidden="true" />}>{t('noDocs')}</Empty>
      ) : (
        <ul className="adocs">
          {list.map((d, i) => (
            <m.li key={d.id} id={`doc-${d.id}`} className={`adoc ${d.status === 'to_sign' ? 'is-sign' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <span className="adoc__ic" aria-hidden="true">
                {icon(d)}
              </span>
              <span className="adoc__main">
                <b>{d.title}</b>
                <small>
                  {t(`dk_${d.kind}` as 'dk_file')} · {d.size} · {fmtDate(d.at, lang)} · {d.from === 'team' ? t('fromTeam') : t('fromYou')}
                </small>
                {d.signedBy && <small className="adoc__signed">{t('signedBy', { name: d.signedBy, date: fmtDate(d.signedAt || d.at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })}</small>}
              </span>
              <Badge tone={docTone(d.status)}>{t(`ds_${d.status}` as 'ds_ready')}</Badge>
              <span className="adoc__acts">
                {d.status === 'to_sign' && (
                  <Btn kind="yellow" size="sm" icon={<FilePen aria-hidden="true" />} onClick={() => (d.href ? download(d) : setSigning(d))}>
                    {t('sign')}
                  </Btn>
                )}
                {d.summary && (
                  <button type="button" className="acc-icon" onClick={() => setPreview(d)} aria-label={`${t('open')}: ${d.title}`}>
                    <Eye />
                  </button>
                )}
                <button type="button" className="acc-icon" onClick={() => download(d)} aria-label={`${t('download')}: ${d.title}`}>
                  <Download />
                </button>
              </span>
            </m.li>
          ))}
        </ul>
      )}
      <p className="amuted asmall">{t(w.cloud ? 'uploadHint5' : 'uploadHint')}</p>

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.title || ''} closeLabel={t('close')} wide>
        {preview && (
          <div className="apaper">
            <div className="apaper__sheet">
              <p className="akicker">
                {t(`dk_${preview.kind}` as 'dk_file')} · {fmtDate(preview.at, lang, { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <h3>{preview.title}</h3>
              <p>{preview.summary}</p>
              <span className="apaper__lines" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <i key={i} style={{ width: `${62 + ((i * 37) % 34)}%` }} />
                ))}
              </span>
              {preview.signedBy && <p className="apaper__sig">{preview.signedBy}</p>}
            </div>
            <div className="arow">
              <Btn kind="ink" icon={<Download aria-hidden="true" />} onClick={() => download(preview)}>
                {t('pdf')}
              </Btn>
              {preview.status === 'to_sign' && (
                <Btn
                  kind="yellow"
                  icon={<FilePen aria-hidden="true" />}
                  onClick={() => {
                    setSigning(preview);
                    setPreview(null);
                  }}
                >
                  {t('sign')}
                </Btn>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(signing)} onClose={() => setSigning(null)} title={signing ? t('signTitle', { x: signing.title }) : ''} closeLabel={t('close')}>
        <form
          className="asign"
          onSubmit={(e) => {
            e.preventDefault();
            sign();
          }}
        >
          <p>{t('signLead')}</p>
          <Field label={t('signName')}>{(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}</Field>
          <div className="asign__preview" aria-hidden="true">
            {name || ' '}
          </div>
          <label className="acheck">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{t('signAgree')}</span>
          </label>
          <Btn type="submit" kind="ink" size="lg" disabled={!name.trim() || !agree}>
            {t('signBtn')}
          </Btn>
        </form>
      </Modal>
    </>
  );
}
