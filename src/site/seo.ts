import type { Language } from '../i18n/translations';
import { COPY, CONTACTS, PARTS, Route } from './content';
import { href, LANG_IDS, ROUTES, type View } from './lib';

/*
  Search and share metadata for every page in every language.
  The pre-render script writes these tags into each static page; the app updates them on client-side navigation.
*/

export const ORIGIN = 'https://www.brytech.pro';

interface PageMeta {
  title: string;
  description: string;
}

const META: Record<Language, Record<Route, PageMeta>> = {
  en: {
    home: {
      title: 'BryTech — Custom CRM, Booking & Bots for Service Businesses',
      description:
        'BryTech builds custom business systems for clinics, salons and studios: website, online booking, CRM, WhatsApp and Telegram bots, client portal. From $400 a part, you own the code.',
    },
    systems: {
      title: 'Website, Booking, CRM, Bots, Client Portal & Finance | BryTech',
      description:
        'Six parts of a custom business system: a website that books visits, online booking, a CRM, WhatsApp and Telegram bots, a client portal and finance. Prices and build times for each.',
    },
    pricing: {
      title: 'Pricing: Custom CRM & Booking System from $400 | BryTech',
      description:
        'One-time prices for each part of your system, from $400. Tick the parts you need and see the total and build time. No per-seat fees, and you own the code and data.',
    },
    studio: {
      title: 'About BryTech: Boris & Danil Brygin, Kyiv and Tel Aviv',
      description:
        'BryTech is a software studio in Kyiv and Tel Aviv founded by Boris and Danil Brygin. We build custom CRM, booking and automation systems for service businesses.',
    },
    contact: {
      title: 'Contact BryTech: WhatsApp, Telegram & Instagram',
      description:
        'Tell us about your business and get a plan for your system with a fixed price. Write to BryTech on WhatsApp, Telegram or Instagram; we reply within a working day.',
    },
    credits: {
      title: 'Photo credits | BryTech',
      description: 'Credits for the photographs used on the BryTech website.',
    },
  },
  ru: {
    home: {
      title: 'BryTech — CRM, онлайн-запись и боты для бизнеса в сфере услуг',
      description:
        'BryTech делает индивидуальные системы для клиник, салонов и студий: сайт, онлайн-запись, CRM, боты для WhatsApp и Telegram, кабинет клиента. От $400 за модуль, код ваш.',
    },
    systems: {
      title: 'Сайт, онлайн-запись, CRM, боты, кабинет клиента | BryTech',
      description:
        'Шесть частей системы для бизнеса: сайт с записью, онлайн-запись, CRM, боты для WhatsApp и Telegram, кабинет клиента и финансы. Цена и срок для каждой части.',
    },
    pricing: {
      title: 'Цены на CRM и систему онлайн-записи от $400 | BryTech',
      description:
        'Разовая цена за каждую часть системы, от $400. Отметьте нужные части и сразу увидите сумму и срок. Без оплаты за пользователей, код и данные принадлежат вам.',
    },
    studio: {
      title: 'О BryTech: Борис и Данил Брыгины, Киев и Тель-Авив',
      description:
        'BryTech — студия разработки в Киеве и Тель-Авиве, основанная Борисом и Данилом Брыгиными. Мы делаем CRM, онлайн-запись и автоматизацию для бизнеса в сфере услуг.',
    },
    contact: {
      title: 'Связаться с BryTech: WhatsApp, Telegram, Instagram',
      description:
        'Расскажите о своём бизнесе и получите план системы с фиксированной ценой. Пишите BryTech в WhatsApp, Telegram или Instagram, ответим в течение рабочего дня.',
    },
    credits: {
      title: 'Авторы фотографий | BryTech',
      description: 'Авторы фотографий, использованных на сайте BryTech.',
    },
  },
  uk: {
    home: {
      title: 'BryTech — CRM, онлайн-запис і боти для бізнесу у сфері послуг',
      description:
        'BryTech робить індивідуальні системи для клінік, салонів і студій: сайт, онлайн-запис, CRM, боти для WhatsApp і Telegram, кабінет клієнта. Від $400 за модуль, код ваш.',
    },
    systems: {
      title: 'Сайт, онлайн-запис, CRM, боти, кабінет клієнта | BryTech',
      description:
        'Шість частин системи для бізнесу: сайт із записом, онлайн-запис, CRM, боти для WhatsApp і Telegram, кабінет клієнта та фінанси. Ціна і строк для кожної частини.',
    },
    pricing: {
      title: 'Ціни на CRM і систему онлайн-запису від $400 | BryTech',
      description:
        'Разова ціна за кожну частину системи, від $400. Позначте потрібні частини й одразу побачите суму та строк. Без оплати за користувачів, код і дані належать вам.',
    },
    studio: {
      title: 'Про BryTech: Борис і Даніл Бригіни, Київ і Тель-Авів',
      description:
        'BryTech — студія розробки в Києві та Тель-Авіві, заснована Борисом і Данилом Бригіними. Ми робимо CRM, онлайн-запис і автоматизацію для бізнесу у сфері послуг.',
    },
    contact: {
      title: 'Зв’язатися з BryTech: WhatsApp, Telegram, Instagram',
      description:
        'Розкажіть про свій бізнес і отримайте план системи з фіксованою ціною. Пишіть BryTech у WhatsApp, Telegram або Instagram, відповімо протягом робочого дня.',
    },
    credits: {
      title: 'Автори фотографій | BryTech',
      description: 'Автори фотографій, використаних на сайті BryTech.',
    },
  },
  he: {
    home: {
      title: 'BryTech — מערכות CRM, זימון תורים ובוטים לעסקי שירות',
      description:
        'BryTech בונה מערכות עסקיות בהתאמה אישית לקליניקות, מספרות וסטודיו: אתר, זימון תורים אונליין, CRM, בוטים לוואטסאפ וטלגרם ואזור לקוח. החל מ-$400 לרכיב, הקוד שלכם.',
    },
    systems: {
      title: 'אתר, זימון תורים, CRM, בוטים ואזור לקוח | BryTech',
      description:
        'שישה רכיבים של מערכת עסקית: אתר שקובע תורים, זימון תורים אונליין, CRM, בוטים לוואטסאפ וטלגרם, אזור לקוח וכספים. מחיר וזמן בנייה לכל רכיב.',
    },
    pricing: {
      title: 'מחירים: מערכת CRM וזימון תורים החל מ-$400 | BryTech',
      description:
        'מחיר חד-פעמי לכל רכיב במערכת, החל מ-$400. סמנו את הרכיבים שאתם צריכים וראו מיד את הסכום ואת זמן הבנייה. בלי תשלום לפי משתמש, הקוד והנתונים שלכם.',
    },
    studio: {
      title: 'אודות BryTech: בוריס ודניל בריגין, קייב ותל אביב',
      description:
        'BryTech הוא סטודיו לפיתוח תוכנה בקייב ובתל אביב שהקימו בוריס ודניל בריגין. אנחנו בונים CRM, זימון תורים ואוטומציה לעסקי שירות.',
    },
    contact: {
      title: 'צרו קשר עם BryTech: וואטסאפ, טלגרם, אינסטגרם',
      description:
        'ספרו לנו על העסק שלכם וקבלו תוכנית למערכת עם מחיר קבוע. כתבו ל-BryTech בוואטסאפ, בטלגרם או באינסטגרם, נענה תוך יום עבודה.',
    },
    credits: {
      title: 'קרדיט לצילומים | BryTech',
      description: 'קרדיט לצילומים שמופיעים באתר BryTech.',
    },
  },
};

const ACCOUNT_META: Record<Language, PageMeta> = {
  en: { title: 'Client area | BryTech', description: 'Sign in to follow your BryTech project.' },
  ru: { title: 'Кабинет клиента | BryTech', description: 'Войдите, чтобы следить за своим проектом BryTech.' },
  uk: { title: 'Кабінет клієнта | BryTech', description: 'Увійдіть, щоб стежити за своїм проєктом BryTech.' },
  he: { title: 'אזור לקוח | BryTech', description: 'התחברו כדי לעקוב אחרי הפרויקט שלכם ב-BryTech.' },
};

const LOCALE: Record<Language, string> = { en: 'en_US', ru: 'ru_RU', uk: 'uk_UA', he: 'he_IL' };
const IN_LANG: Record<Language, string> = { en: 'en', ru: 'ru', uk: 'uk', he: 'he' };

export function pageMeta(lang: Language, view: View): PageMeta & { indexable: boolean } {
  if (view === 'account' || view === 'admin') return { ...ACCOUNT_META[lang], indexable: false };
  return { ...META[lang][view], indexable: view !== 'credits' };
}

export const ogImage = (lang: Language) => `${ORIGIN}/og/og-${lang}.png`;

/** Every indexable page, for the sitemap and the pre-render. */
export function allPages(): { lang: Language; route: Route }[] {
  const out: { lang: Language; route: Route }[] = [];
  for (const lang of LANG_IDS) for (const route of ROUTES) out.push({ lang, route });
  return out;
}

/* ------------------------------------------------------------------ structured data */

function organization() {
  const en = COPY.en;
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${ORIGIN}/#organization`,
    name: 'BryTech',
    url: `${ORIGIN}/`,
    logo: { '@type': 'ImageObject', url: `${ORIGIN}/icons/icon-512.png`, width: 512, height: 512 },
    image: `${ORIGIN}/og/og-en.png`,
    description:
      'Software studio that builds custom business systems for service businesses: websites with booking, online booking, CRM, WhatsApp and Telegram bots, client portals and finance.',
    slogan: `${en.home.h1a} ${en.home.h1b}`,
    priceRange: '$400–$3,750',
    founder: [
      { '@type': 'Person', '@id': `${ORIGIN}/about#boris`, name: 'Boris Brygin', jobTitle: 'Founder' },
      { '@type': 'Person', '@id': `${ORIGIN}/about#danil`, name: 'Danil Brygin', jobTitle: 'Co-founder and CTO' },
    ],
    location: [
      { '@type': 'Place', name: 'Kyiv', address: { '@type': 'PostalAddress', addressLocality: 'Kyiv', addressCountry: 'UA' } },
      { '@type': 'Place', name: 'Tel Aviv', address: { '@type': 'PostalAddress', addressLocality: 'Tel Aviv', addressCountry: 'IL' } },
    ],
    address: { '@type': 'PostalAddress', addressLocality: 'Kyiv', addressCountry: 'UA' },
    areaServed: [
      { '@type': 'Country', name: 'Ukraine' },
      { '@type': 'Country', name: 'Israel' },
      { '@type': 'Place', name: 'Worldwide' },
    ],
    knowsLanguage: ['en', 'uk', 'ru', 'he'],
    knowsAbout: ['CRM development', 'Online booking systems', 'WhatsApp bots', 'Telegram bots', 'Client portals', 'Business automation'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: `+${CONTACTS.whatsappNumber}`,
        url: `https://wa.me/${CONTACTS.whatsappNumber}`,
        availableLanguage: ['English', 'Ukrainian', 'Russian', 'Hebrew'],
      },
    ],
    sameAs: [`https://t.me/${CONTACTS.telegramHandle}`, `https://instagram.com/${CONTACTS.instagramHandle}`],
  };
}

function website() {
  return {
    '@type': 'WebSite',
    '@id': `${ORIGIN}/#website`,
    url: `${ORIGIN}/`,
    name: 'BryTech',
    inLanguage: ['en', 'uk', 'ru', 'he'],
    publisher: { '@id': `${ORIGIN}/#organization` },
  };
}

function offerCatalog(lang: Language) {
  const c = COPY[lang];
  return {
    '@type': 'OfferCatalog',
    '@id': `${ORIGIN}${href('systems', lang)}#catalog`,
    name: META[lang].systems.title.split(' | ')[0],
    itemListElement: PARTS.map((p, i) => ({
      '@type': 'Offer',
      position: i + 1,
      price: p.priceUsd,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: `${ORIGIN}${href('pricing', lang)}`,
      itemOffered: {
        '@type': 'Service',
        name: c.parts[p.id].name,
        description: c.parts[p.id].body,
        provider: { '@id': `${ORIGIN}/#organization` },
        serviceType: c.parts[p.id].title,
      },
    })),
  };
}

const CRUMB_HOME: Record<Language, string> = { en: 'Home', ru: 'Главная', uk: 'Головна', he: 'דף הבית' };

export function jsonLd(lang: Language, route: Route): object {
  const c = COPY[lang];
  const url = `${ORIGIN}${href(route, lang)}`;
  const meta = META[lang][route];
  const page: Record<string, unknown> = {
    '@type':
      route === 'studio' ? 'AboutPage' : route === 'contact' ? 'ContactPage' : route === 'pricing' ? ['WebPage', 'FAQPage'] : 'WebPage',
    '@id': `${url}#page`,
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: IN_LANG[lang],
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#organization` },
    primaryImageOfPage: { '@type': 'ImageObject', url: ogImage(lang) },
  };
  const graph: object[] = [organization(), website(), page];

  if (route !== 'home') {
    const label = route === 'studio' ? c.nav.studio : route === 'credits' ? c.credits.h1 : c.nav[route as 'systems' | 'pricing' | 'contact'];
    page.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: CRUMB_HOME[lang], item: `${ORIGIN}${href('home', lang)}` },
        { '@type': 'ListItem', position: 2, name: label, item: url },
      ],
    };
  }
  if (route === 'home' || route === 'systems') graph.push(offerCatalog(lang));
  if (route === 'pricing') {
    page.mainEntity = c.pricing.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    }));
    graph.push(offerCatalog(lang));
  }
  if (route === 'studio') {
    graph.push(
      {
        '@type': 'Person',
        '@id': `${ORIGIN}/about#boris`,
        name: c.people.boris.name,
        jobTitle: c.people.boris.role,
        image: `${ORIGIN}/img/boris.jpg`,
        worksFor: { '@id': `${ORIGIN}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${ORIGIN}/about#danil`,
        name: c.people.danil.name,
        jobTitle: c.people.danil.role,
        image: `${ORIGIN}/img/danil.jpg`,
        worksFor: { '@id': `${ORIGIN}/#organization` },
      },
    );
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ------------------------------------------------------------------ head tags */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The full set of per-page head tags as HTML (used by the pre-render). */
export function headHtml(lang: Language, view: View): string {
  const m = pageMeta(lang, view);
  const url = `${ORIGIN}${href(view, lang)}`;
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.indexable ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'}" />`,
    `<link rel="canonical" href="${url}" />`,
  ];
  if (m.indexable && view !== 'account' && view !== 'admin') {
    for (const l of LANG_IDS) tags.push(`<link rel="alternate" hreflang="${l}" href="${ORIGIN}${href(view, l)}" />`);
    tags.push(`<link rel="alternate" hreflang="x-default" href="${ORIGIN}${href(view, 'en')}" />`);
  }
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="BryTech" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImage(lang)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(m.title)}" />`,
    `<meta property="og:locale" content="${LOCALE[lang]}" />`,
    ...LANG_IDS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l]}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${ogImage(lang)}" />`,
  );
  if (view !== 'account' && view !== 'admin') {
    tags.push(`<script type="application/ld+json">${JSON.stringify(jsonLd(lang, view)).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('\n    ');
}

/** Keep the live document's head in step after a client-side page change. */
export function applyHead(lang: Language, view: View) {
  const m = pageMeta(lang, view);
  const url = `${ORIGIN}${href(view, lang)}`;
  document.title = m.title;
  const set = (sel: string, attr: string, val: string) => {
    const el = document.head.querySelector(sel);
    if (el) el.setAttribute(attr, val);
  };
  set('meta[name="description"]', 'content', m.description);
  set('meta[name="robots"]', 'content', m.indexable ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow');
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.description);
  set('meta[property="og:url"]', 'content', url);
  set('meta[property="og:image"]', 'content', ogImage(lang));
  set('meta[property="og:locale"]', 'content', LOCALE[lang]);
  set('meta[name="twitter:title"]', 'content', m.title);
  set('meta[name="twitter:description"]', 'content', m.description);
  set('meta[name="twitter:image"]', 'content', ogImage(lang));
  if (view !== 'account' && view !== 'admin') {
    for (const l of LANG_IDS) set(`link[hreflang="${l}"]`, 'href', `${ORIGIN}${href(view, l)}`);
    set('link[hreflang="x-default"]', 'href', `${ORIGIN}${href(view, 'en')}`);
    const ld = document.head.querySelector('script[type="application/ld+json"]');
    if (ld) ld.textContent = JSON.stringify(jsonLd(lang, view));
  }
}
