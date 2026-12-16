import type { Language } from '../i18n/translations';
import { COPY, CONTACTS, PARTS, Route } from './content';
import { href, LANG_IDS, ROUTES, type View } from './lib';
import { LEGAL, LEGAL_ROUTES, type LegalRoute } from './legalCopy';

/*
  Search and share metadata for every page in every language.
  The pre-render script writes these tags into each static page; the app updates them on client-side navigation.
*/

export const ORIGIN = 'https://www.brytech.pro';

interface PageMeta {
  title: string;
  description: string;
}

const META: Record<Language, Record<Exclude<Route, LegalRoute>, PageMeta>> = {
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
      title: 'Pricing: Custom CRM, Booking & Website from $200 | BryTech',
      description:
        'One-time prices for each part of your system. The website is $200 with any other part, and a custom system is priced after a short call. No per-seat fees, and you own the code and data.',
    },
    studio: {
      title: 'About BryTech: Boris & Danil Brygin, the founders who build your system',
      description:
        'Meet Boris and Danil Brygin, the founders of BryTech. You work with them directly: a fixed price before work starts, launch in 2 to 5 weeks, and the code and data are yours.',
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
      title: 'Цены на CRM, онлайн-запись и сайт от $200 | BryTech',
      description:
        'Разовая цена за каждую часть системы. Сайт стоит $200 с любым другим модулем, а свою систему оценим после короткого звонка. Без оплаты за пользователей, код и данные принадлежат вам.',
    },
    studio: {
      title: 'О BryTech: Борис и Данил Брыгины, основатели, которые делают вашу систему',
      description:
        'Знакомьтесь: Борис и Данил Брыгины, основатели BryTech. Вы работаете с ними напрямую: цена фиксируется до начала работы, запуск за 2–5 недель, код и данные ваши.',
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
      title: 'Ціни на CRM, онлайн-запис і сайт від $200 | BryTech',
      description:
        'Разова ціна за кожну частину системи. Сайт коштує $200 з будь-яким іншим модулем, а свою систему оцінимо після короткого дзвінка. Без оплати за користувачів, код і дані належать вам.',
    },
    studio: {
      title: 'Про BryTech: Борис і Даніл Бригіни, засновники, які роблять вашу систему',
      description:
        'Знайомтеся: Борис і Даніл Бригіни, засновники BryTech. Ви працюєте з ними напряму: ціна фіксується до початку роботи, запуск за 2–5 тижнів, код і дані ваші.',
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
      title: 'מחירים: CRM, זימון תורים ואתר החל מ-$200 | BryTech',
      description:
        'מחיר חד-פעמי לכל רכיב במערכת. האתר עולה $200 עם כל רכיב נוסף, ומערכת בהתאמה מלאה מתומחרת אחרי שיחה קצרה. בלי תשלום לפי משתמש, הקוד והנתונים שלכם.',
    },
    studio: {
      title: 'אודות BryTech: בוריס ודניל בריגין, המייסדים שבונים את המערכת שלכם',
      description:
        'הכירו את בוריס ודניל בריגין, המייסדים של BryTech. עובדים איתם ישירות: מחיר קבוע לפני תחילת העבודה, השקה תוך 2 עד 5 שבועות, והקוד והנתונים שלכם.',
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

const isLegal = (r: Route): r is LegalRoute => (LEGAL_ROUTES as Route[]).includes(r);

/** Titles come from META; the legal pages carry their own in legalCopy.ts. */
function routeMeta(lang: Language, route: Route): PageMeta {
  if (!isLegal(route)) return META[lang][route];
  const d = LEGAL[lang].docs[route];
  return { title: `${d.h1} | BryTech`, description: d.description };
}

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
  return { ...routeMeta(lang, view), indexable: view !== 'credits' };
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
    priceRange: '$200–$3,300',
    founder: [
      { '@type': 'Person', '@id': `${ORIGIN}/about#boris`, name: 'Boris Brygin', jobTitle: 'Owner' },
      { '@type': 'Person', '@id': `${ORIGIN}/about#danil`, name: 'Danil Brygin', jobTitle: 'Co-owner' },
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
  const meta = routeMeta(lang, route);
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
    const label = isLegal(route) ? LEGAL[lang].docs[route].h1 : route === 'studio' ? c.nav.studio : route === 'credits' ? c.credits.h1 : c.nav[route as 'systems' | 'pricing' | 'contact'];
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
