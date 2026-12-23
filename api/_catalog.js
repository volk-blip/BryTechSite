/*
  What BryTech sells, for the server: the chat's system prompt and the price check.
  Prices are in shekels, before VAT. Keep in step with PARTS, PACKAGES and WEBSITE_WITH_ANY in src/site/content.ts (scripts/check-catalog.mjs compares them).
  Files in api/ that start with "_" are not deployed as functions.
*/

export const PARTS = [
  { id: 'website', name: 'Website', price: 5500, days: [5, 7], does: 'A fast site in the client\'s brand, up to four languages, with online booking, deposits and enquiry forms; every lead goes to the CRM.' },
  { id: 'booking', name: 'Booking', price: 4500, days: [4, 5], does: 'One calendar for every specialist, room and piece of equipment, online booking 24/7, reminders by WhatsApp, Telegram or SMS that cut no-shows.' },
  { id: 'crm', name: 'CRM', price: 9500, days: [7, 10], does: 'Client cards with full visit history, sales pipelines and staff tasks built to the team\'s process, one inbox for site, Instagram and messengers.' },
  { id: 'bots', name: 'Bots', price: 4900, days: [4, 5], does: 'WhatsApp and Telegram bots that confirm and move bookings, answer common questions, qualify new leads and hand the chat to a person.' },
  { id: 'portal', name: 'Client portal', price: 7500, days: [5, 7], does: 'A login for the business\'s own clients: live progress of each order or project, contracts and invoices, chat with the team.' },
  { id: 'finance', name: 'Finance', price: 4900, days: [4, 5], does: 'Invoices and payments straight to the business\'s own merchant account, staff commissions, stock written off per service, simple revenue reports.' },
];
export const PART_IDS = PARTS.map((p) => p.id);
export const WEBSITE_WITH_ANY = 2500;
/** Packages whose price applies by itself when a selection contains them (Start has lighter reminders, so it is chosen on the page only). */
export const PACKAGES = [
  { id: 'business', parts: ['website', 'booking', 'crm', 'bots'], price: 18900, days: [18, 22] },
  { id: 'complete', parts: ['website', 'booking', 'crm', 'bots', 'portal', 'finance'], price: 28500, days: [25, 30] },
];

/** The price and build time of a set of parts: the website deal, or a package it contains when that is cheaper (quoteFor in content.ts). */
export function quote(ids) {
  const chosen = PARTS.filter((p) => ids.includes(p.id));
  const others = chosen.some((p) => p.id !== 'website');
  const add = (from, list) => list.reduce((d, p) => [d[0] + p.days[0], d[1] + p.days[1]], from);
  let best = { total: chosen.reduce((s, p) => s + (p.id === 'website' && others ? WEBSITE_WITH_ANY : p.price), 0), days: add([0, 0], chosen) };
  for (const k of PACKAGES) {
    if (!k.parts.every((x) => ids.includes(x))) continue;
    const extra = chosen.filter((p) => !k.parts.includes(p.id));
    const total = k.price + extra.reduce((s, p) => s + p.price, 0);
    if (total < best.total) best = { total, days: add(k.days, extra) };
  }
  return best;
}

export const FACTS = [
  'BryTech is a small studio of two people: Boris Brygin (owner; runs every project and is responsible for the technology) and Danil Brygin (co-owner; talks with clients and builds each client\'s system).',
  'It builds one connected system for service businesses: clinics, beauty salons, fitness studios, auto services, law firms, schools and courses, and others that take bookings or run projects for clients.',
  'Parts can be taken one by one or together; together they share one database, so nothing is typed twice.',
  'Prices are in Israeli shekels, one-time, before VAT. Fees of outside providers (WhatsApp Business API, SMS, card processing) are paid by the client directly to the provider.',
  'The website costs ₪2,500 instead of ₪5,500 when any other part or a custom system is taken.',
  'Packages: Start ₪9,500 (website, booking, simple WhatsApp and Telegram reminders), Business ₪18,900 (website, booking, CRM, bots), Complete ₪28,500 (all six parts).',
  'An optional care plan (hosting, daily backups, monitoring, security updates, API upkeep, up to 2 hours of small changes) costs ₪450 to ₪750 a month before VAT. The client may also host and maintain the system on their own.',
  'A custom system covers what no part covers: integrations with other software, dashboards, AI agents, a mobile app, a process specific to the business. It starts at ₪35,000 and is priced after a call.',
  'The list prices are standard; the final price is fixed on a call before any work starts.',
  'The business owns the code and the data. No per-seat fees. No commission on bookings or payments; payments go to the business\'s own merchant account (Monobank, LiqPay, Bit, Tranzila, Stripe and others).',
  'Existing clients, visit history and services are imported from Excel, Google Sheets or the current CRM at no extra cost.',
  'Work is in English, Russian, Ukrainian and Hebrew; clients are mostly in Ukraine and Israel but can be anywhere.',
  'Build time is in working days: the sum of the parts taken one by one, shorter in a package; parts can be launched one after another.',
];
