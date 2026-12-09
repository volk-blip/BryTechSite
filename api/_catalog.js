/*
  What BryTech sells, for the server: the chat's system prompt and the price check.
  Keep in step with PARTS and WEBSITE_WITH_ANY_USD in src/site/content.ts (scripts/check-catalog.mjs compares them).
  Files in api/ that start with "_" are not deployed as functions.
*/

export const PARTS = [
  { id: 'website', name: 'Website', priceUsd: 650, days: 5, does: 'A fast site in the client\'s brand, up to four languages, with online booking, deposits and enquiry forms; every lead goes to the CRM.' },
  { id: 'booking', name: 'Booking', priceUsd: 400, days: 3, does: 'One calendar for every specialist, room and piece of equipment, online booking 24/7, reminders by WhatsApp, Telegram or SMS that cut no-shows.' },
  { id: 'crm', name: 'CRM', priceUsd: 950, days: 6, does: 'Client cards with full visit history, sales pipelines and staff tasks built to the team\'s process, one inbox for site, Instagram and messengers.' },
  { id: 'bots', name: 'Bots', priceUsd: 450, days: 3, does: 'WhatsApp and Telegram bots that confirm and move bookings, answer common questions, qualify new leads and hand the chat to a person.' },
  { id: 'portal', name: 'Client portal', priceUsd: 850, days: 5, does: 'A login for the business\'s own clients: live progress of each order or project, contracts and invoices, chat with the team.' },
  { id: 'finance', name: 'Finance', priceUsd: 450, days: 3, does: 'Invoices and payments straight to the business\'s own merchant account, staff commissions, stock written off per service, simple revenue reports.' },
];
export const PART_IDS = PARTS.map((p) => p.id);
export const WEBSITE_WITH_ANY_USD = 200;

/** The price of a set of parts, with the website deal applied. A custom system is priced after a call. */
export function quote(ids) {
  const chosen = PARTS.filter((p) => ids.includes(p.id));
  const withOthers = chosen.some((p) => p.id !== 'website');
  const total = chosen.reduce((s, p) => s + (p.id === 'website' && withOthers ? WEBSITE_WITH_ANY_USD : p.priceUsd), 0);
  const days = chosen.reduce((s, p) => s + p.days, 0);
  return { total, days };
}

export const FACTS = [
  'BryTech is a small studio of two people: Boris Brygin (owner; runs every project and is responsible for the technology) and Danil Brygin (co-owner; talks with clients and builds each client\'s system).',
  'It builds one connected system for service businesses: clinics, beauty salons, fitness studios, auto services, law firms, schools and courses, and others that take bookings or run projects for clients.',
  'Parts can be taken one by one or together; together they share one database, so nothing is typed twice.',
  'The website costs $200 instead of $650 when any other part or a custom system is taken.',
  'A custom system covers what no part covers: integrations with other software, dashboards, AI agents, a mobile app, a process specific to the business. It is priced after a call.',
  'The list prices are standard; the final price is fixed on a call before any work starts.',
  'The business owns the code and the data. No per-seat fees. No commission on bookings or payments; payments go to the business\'s own merchant account (Monobank, LiqPay, Bit, Tranzila, Stripe and others).',
  'Existing clients, visit history and services are imported from Excel, Google Sheets or the current CRM at no extra cost.',
  'Work is in English, Russian, Ukrainian and Hebrew; clients are mostly in Ukraine and Israel but can be anywhere.',
  'Build time is the sum of each part\'s days in working days; parts can be launched one after another.',
];
