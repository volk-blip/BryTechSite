// node --import tsx --test scripts/cloud-view.test.ts : what a client sees of the CRM's area
import test from 'node:test';
import assert from 'node:assert';
import { createHash } from 'node:crypto';
import { loginKey, toWorkspace } from '../src/account/cloudView';
import { makeT, STRINGS } from '../src/account/i18n';
import { needs, overallProgress } from '../src/account/needs';
import type { Area, AreaAsk } from '../src/account/types';

const area: Area = { name: 'סלון דנה', contact: 'דנה', city: 'חיפה', lang: 'he', phone: '0501234567', email: '', step: 'check', times: { brief: 1000, build: 2000, check: 5000 }, since: 1000, start: '', due: '2027-01-10', live: 'https://x.example',
  need: ['photos'], got: ['logo'], items: [{ name: 'דף הזמנות', price: 700, part: 'booking-page' }, { name: 'בוט', price: 300, part: 'bots' }], total: 1000, paid: 400, left: 600, payments: [{ at: 3000, amount: 400 }], pay: 'https://pay.example', vat: true, quote: null, talk: 't', busy: [] };
const ask = (o: Partial<AreaAsk>): AreaAsk => ({ id: 'a', type: 'request', title: '', body: '', at: 6000, state: 'new', ...o });
const t = makeT('he');
const make = (a: Partial<Area> = {}, asks: AreaAsk[] = []) => toWorkspace({ id: 'L', area: { ...area, ...a }, notes: [{ id: 'n1', me: true, by: 'danil', text: 'hi', at: 10 }, { id: 'n2', me: true, text: 'new', at: 30 }], asks, files: [], readAt: 20 }, 'he', t, [{ name: 'B', role: '' }, { name: 'D', role: '' }]);

test('the same key as the CRM for a phone in any form, and an email', async () => {
  const key = (s: string) => createHash('sha256').update(s).digest('hex');
  for (const p of ['050-123-4567', '+972 50 123 4567', '00972501234567', '501234567']) assert.equal(await loginKey(p), key('p:972501234567'), p);
  assert.equal(await loginKey(' A@B.co '), key('m:a@b.co'));
  assert.equal(await loginKey('test'), '');
});
test('waiting for approval: the client is asked once, and again after a new round', () => {
  assert.ok(needs(make(), t).some((n) => n.id === 'm-check'));
  assert.ok(!needs(make({}, [ask({ type: 'approve' })]), t).some((n) => n.id === 'm-check'));
  assert.ok(needs(make({ times: { ...area.times, check: 9000 } }, [ask({ type: 'changes', body: 'x' })]), t).some((n) => n.id === 'm-check'));
});
test('needs: materials, money left, unread only after the last visit', () => {
  const n = needs(make(), t).map((x) => x.text);
  assert.ok(n.some((x) => x.includes(t('need_photos')))); assert.ok(n.some((x) => x.includes('₪600'))); assert.ok(n.some((x) => x === t('actMessages', { n: 1 })));
  assert.ok(!needs(make({ left: 0, need: [] }), t).some((x) => x.id === 'left' || x.id === 'need'));
});
test('live: everything is done; a quote out of date is not offered for signing', () => {
  const w = make({ step: 'live', times: { live: 7000 }, need: [] });
  assert.equal(overallProgress(w), 100); assert.ok(w.milestones.every((m) => m.status === 'done')); assert.ok(w.checklist.every((c) => c.done));
  const q = { token: 'q', signed: false, by: '', total: 5, at: 1, signAt: 0, over: true };
  assert.equal(make({ quote: q }).docs.length, 0); assert.equal(make({ quote: { ...q, over: false } }).docs[0].status, 'to_sign');
});
test('calls: cancelled ones stay marked; every language has every word', () => {
  assert.deepEqual(make({}, [ask({ type: 'meet', when: 9, state: 'cancel' }), ask({ id: 'b', type: 'meet', when: 9, state: 'planned' })]).meetings.map((m) => m.status), ['cancelled', 'booked']);
  for (const l of ['ru', 'uk', 'he'] as const) assert.deepEqual(Object.keys(STRINGS[l]).sort(), Object.keys(STRINGS.en).sort());
});
