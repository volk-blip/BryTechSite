import type { Language } from '../i18n/translations';
import type { Doc, Invoice, Workspace } from './types';
import type { T } from './i18n';
import { currencyFor } from '../site/content';
import { fmtDate, money } from './ui';
import { invoiceTotal } from './needs';

/*
  Printable invoices and document sheets. They open in a new tab styled for paper,
  and the browser's print dialog saves them as PDF.
*/

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const MARK = `<svg width="34" height="34" viewBox="0 0 40 40"><path d="M7 9.8A2.8 2.8 0 0 1 12.6 9.8V30.2A2.8 2.8 0 0 1 7 30.2Z" fill="#121417"/><path d="M16 7H25.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V8.6A1.6 1.6 0 0 1 16 7Z" fill="#121417"/><path d="M16 21.4H27.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V23A1.6 1.6 0 0 1 16 21.4Z" fill="#FF5A1F"/></svg>`;

function shell(lang: Language, title: string, body: string) {
  return `<!doctype html><html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@font-face{font-family:Sora;font-weight:300 800;src:url(${location.origin}/fonts/sora-latin.woff2) format('woff2')}
@font-face{font-family:Onest;font-weight:400 800;src:url(${location.origin}/fonts/onest-cyrillic.woff2) format('woff2')}
@font-face{font-family:Heebo;font-weight:400 800;src:url(${location.origin}/fonts/heebo-hebrew.woff2) format('woff2')}
*{box-sizing:border-box}body{font-family:Sora,Onest,Heebo,system-ui,sans-serif;color:#121417;margin:0;padding:56px;font-size:14px;line-height:1.5}
header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #121417;padding-bottom:24px;margin-bottom:32px}
.brand{display:flex;align-items:center;gap:10px;font-weight:650;font-size:22px;letter-spacing:-.04em}
h1{font-size:40px;letter-spacing:-.045em;margin:0 0 8px;line-height:1}
.muted{color:#4b5058}.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:32px}
table{width:100%;border-collapse:collapse;margin-bottom:24px}th,td{text-align:start;padding:12px 0;border-bottom:1px solid #d9dce1}
td.n,th.n{text-align:end;font-variant-numeric:tabular-nums}
.total{display:flex;justify-content:space-between;font-size:22px;font-weight:700;border-top:2px solid #121417;padding-top:16px}
.stamp{display:inline-block;margin-top:24px;padding:6px 14px;border-radius:999px;background:#FF5A1F;font-weight:600}
.sign{margin-top:48px;padding-top:16px;border-top:1px solid #d9dce1}
.sign b{font-size:20px}
@media print{body{padding:24px}}
</style></head><body>${body}<script>document.fonts.ready.then(()=>setTimeout(()=>print(),150))</script></body></html>`;
}

function open(html: string) {
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}

export function printInvoice(inv: Invoice, w: Workspace, lang: Language, t: T) {
  const base = w.demo ? currencyFor(lang) : 'USD';
  const sum = (n: number) => money(n, base, lang, base);
  const rows = inv.items.map((i) => `<tr><td>${esc(i.label)}</td><td class="n">${esc(sum(i.amount))}</td></tr>`).join('');
  const body = `<header><div class="brand">${MARK}BryTech</div><div class="muted" style="text-align:end">www.brytech.pro<br>Kyiv · Tel Aviv</div></header>
<h1>${esc(t('invoice', { x: inv.number }))}</h1><p class="muted">${esc(inv.title)}</p>
<div class="grid"><div><p class="muted">${esc(t('billTo'))}</p><p><b>${esc(w.business.name)}</b><br>${esc(w.business.contact)}<br>${esc(w.business.email)}<br>${esc(w.business.city)}</p></div>
<div><p class="muted">${esc(t('issued', { x: fmtDate(inv.issued, lang, { day: 'numeric', month: 'long', year: 'numeric' }) }))}</p><p>${esc(t('due', { x: fmtDate(inv.due, lang, { day: 'numeric', month: 'long', year: 'numeric' }) }))}</p></div></div>
<table><thead><tr><th>${esc(t('item'))}</th><th class="n">${esc(t('amount'))}</th></tr></thead><tbody>${rows}</tbody></table>
<div class="total"><span>${esc(t('total'))}</span><span>${esc(sum(invoiceTotal(inv)))}</span></div>
${inv.status === 'paid' && inv.paidAt ? `<span class="stamp">${esc(t('paidOn', { x: fmtDate(inv.paidAt, lang, { day: 'numeric', month: 'long', year: 'numeric' }) }))}</span>` : ''}`;
  return open(shell(lang, t('invoice', { x: inv.number }), body));
}

export function printDoc(doc: Doc, w: Workspace, lang: Language, t: T) {
  const body = `<header><div class="brand">${MARK}BryTech</div><div class="muted" style="text-align:end">${esc(w.business.name)}<br>${esc(fmtDate(doc.at, lang, { day: 'numeric', month: 'long', year: 'numeric' }))}</div></header>
<h1>${esc(doc.title)}</h1><p class="muted">${esc(t(`dk_${doc.kind}` as 'dk_file'))} · ${esc(doc.size)}</p><p style="font-size:16px;max-width:60ch">${esc(doc.summary)}</p>
${doc.signedBy ? `<div class="sign"><p class="muted">${esc(t('ds_signed'))}</p><b>${esc(doc.signedBy)}</b><p class="muted">${esc(fmtDate(doc.signedAt || doc.at, lang, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</p></div>` : ''}`;
  return open(shell(lang, doc.title, body));
}
