import type { Language } from '../i18n/translations';
import type { PartId, PresetId } from './content';

/*
  Words of the pricing page: packages, the VAT line, the care plan. The numbers live in content.ts.
*/

export interface PricingCopy {
  /** under the page title */
  lead: string;
  vat: string;
  fees: string;
  packsH2: string;
  packsLead: string;
  featured: string;
  save: string;
  /** the word before a package's name: "Package Business" */
  pack: string;
  /** the simple reminders in the Start package */
  lite: string;
  packs: Record<PresetId, { who: string; note?: string; cta: string }>;
  custom: { who: string; list: string[]; cta: string; message: string };
  calcH2: string;
  /** longer names for the price list; other languages use the short ones from content.ts */
  modules?: Record<PartId, { name: string; about: string }>;
  care: { h2: string; per: string; list: string[]; own: string };
}

export const PRICING: Record<Language, PricingCopy> = {
  en: {
    lead: 'One payment, the code is yours, and no fee per user. Choose a package or build your own.',
    vat: 'Prices exclude VAT',
    fees: 'Fees of outside providers (WhatsApp Business API, SMS, Tranzila or Meshulam processing) are paid by you directly to the provider.',
    packsH2: 'Ready-made packages',
    packsLead: 'Parts that work together, at a lower price than one by one.',
    featured: 'Best value',
    save: 'You save',
    pack: 'Package:',
    lite: 'Simple WhatsApp and Telegram reminders',
    packs: {
      start: { who: 'For the self-employed, boutique clinics, beauty studios and therapists.', cta: 'Choose Start' },
      business: { who: 'For clinics, law firms, spas and service businesses with 3 to 10 people.', note: 'Replaces several monthly software subscriptions.', cta: 'Choose Business' },
      complete: { who: 'For growing businesses, chains and clinics with several branches.', cta: 'Choose Complete' },
    },
    custom: {
      who: 'When you need something no list covers.',
      list: ['AI agents', 'Permissions for several branches', 'Integrations with your ERP and other systems', 'Your own mobile app'],
      cta: 'Book a scoping call',
      message: 'Hello BryTech, I would like to book a scoping call about a custom system.',
    },
    calcH2: 'Build your own system',
    care: {
      h2: 'Care, hosting and support (optional)',
      per: 'a month',
      list: ['Cloud hosting and daily backups', 'Server monitoring and security updates', 'Upkeep of API connections (WhatsApp, payments, tokens)', 'Up to 2 hours of small changes and support a month'],
      own: 'The system and the code are fully yours, so you can also host and maintain them yourselves.',
    },
  },
  ru: {
    lead: 'Один платёж, код принадлежит вам, без оплаты за пользователей. Выберите пакет или соберите свой.',
    vat: 'Цены без НДС',
    fees: 'Услуги внешних сервисов (WhatsApp Business API, SMS, эквайринг Tranzila или Meshulam) вы оплачиваете напрямую провайдеру.',
    packsH2: 'Готовые пакеты',
    packsLead: 'Модули, которые работают вместе и стоят дешевле, чем по отдельности.',
    featured: 'Самый выгодный',
    save: 'Экономия',
    pack: 'Пакет',
    lite: 'Простые напоминания в WhatsApp и Telegram',
    packs: {
      start: { who: 'Для частных специалистов, небольших клиник и бьюти-студий.', cta: 'Выбрать «Старт»' },
      business: { who: 'Для клиник, юридических фирм, спа и сервисных компаний на 3–10 человек.', note: 'Заменяет несколько ежемесячных подписок на программы.', cta: 'Выбрать «Бизнес»' },
      complete: { who: 'Для растущих компаний, сетей и клиник с несколькими филиалами.', cta: 'Выбрать «Полный»' },
    },
    custom: {
      who: 'Когда нужно то, чего нет в списке.',
      list: ['AI-агенты', 'Права доступа для нескольких филиалов', 'Интеграции с ERP и другими системами', 'Собственное мобильное приложение'],
      cta: 'Договориться о звонке',
      message: 'Здравствуйте, BryTech. Хочу договориться о звонке, чтобы обсудить свою систему.',
    },
    calcH2: 'Соберите свою систему',
    care: {
      h2: 'Хостинг, обслуживание и поддержка (по желанию)',
      per: 'в месяц',
      list: ['Облачный хостинг и ежедневные резервные копии', 'Мониторинг серверов и обновления безопасности', 'Поддержка API-подключений (WhatsApp, оплата, токены)', 'До 2 часов небольших доработок и поддержки в месяц'],
      own: 'Система и код полностью принадлежат вам: размещать и поддерживать их можно и самостоятельно.',
    },
  },
  uk: {
    lead: 'Один платіж, код належить вам, без оплати за користувачів. Оберіть пакет або зберіть свій.',
    vat: 'Ціни без ПДВ',
    fees: 'Послуги зовнішніх сервісів (WhatsApp Business API, SMS, еквайринг Tranzila або Meshulam) ви оплачуєте напряму провайдеру.',
    packsH2: 'Готові пакети',
    packsLead: 'Модулі, які працюють разом і коштують менше, ніж окремо.',
    featured: 'Найвигідніший',
    save: 'Економія',
    pack: 'Пакет',
    lite: 'Прості нагадування у WhatsApp і Telegram',
    packs: {
      start: { who: 'Для приватних спеціалістів, невеликих клінік і б’юті-студій.', cta: 'Обрати «Старт»' },
      business: { who: 'Для клінік, юридичних фірм, спа та сервісних компаній на 3–10 людей.', note: 'Замінює кілька щомісячних підписок на програми.', cta: 'Обрати «Бізнес»' },
      complete: { who: 'Для компаній, що зростають, мереж і клінік із кількома філіями.', cta: 'Обрати «Повний»' },
    },
    custom: {
      who: 'Коли потрібне те, чого немає в списку.',
      list: ['AI-агенти', 'Права доступу для кількох філій', 'Інтеграції з ERP та іншими системами', 'Власний мобільний застосунок'],
      cta: 'Домовитися про дзвінок',
      message: 'Вітаю, BryTech. Хочу домовитися про дзвінок, щоб обговорити свою систему.',
    },
    calcH2: 'Зберіть свою систему',
    care: {
      h2: 'Хостинг, обслуговування й підтримка (за бажанням)',
      per: 'на місяць',
      list: ['Хмарний хостинг і щоденні резервні копії', 'Моніторинг серверів і оновлення безпеки', 'Підтримка API-підключень (WhatsApp, оплата, токени)', 'До 2 годин невеликих доробок і підтримки на місяць'],
      own: 'Система і код повністю належать вам: розміщувати й підтримувати їх можна і самостійно.',
    },
  },
  he: {
    lead: 'תשלום חד-פעמי, הקוד בבעלותכם, בלי תשלום לפי משתמש. בחרו חבילה או הרכיבו מערכת משלכם.',
    vat: 'המחירים לפני מע״מ',
    fees: 'עלויות של צד שלישי (WhatsApp Business API, הודעות SMS, עמלות סליקה של Tranzila או Meshulam) משולמות על ידכם ישירות לספק.',
    packsH2: 'חבילות מוכנות',
    packsLead: 'רכיבים שעובדים יחד, במחיר נמוך יותר מרכישה של כל רכיב בנפרד.',
    featured: 'הכי משתלם',
    save: 'חיסכון של',
    pack: 'חבילה:',
    lite: 'תזכורות בסיסיות בוואטסאפ ובטלגרם',
    packs: {
      start: { who: 'לעצמאים, קליניקות בוטיק, מכוני יופי ומטפלים.', cta: 'בחר חבילת התחלה' },
      business: { who: 'למרפאות, משרדי עורכי דין, ספא ועסקי שירות עם 3 עד 10 עובדים.', note: 'מחליפה כמה מנויים חודשיים לתוכנות.', cta: 'בחר חבילת עסקים' },
      complete: { who: 'לעסקים בצמיחה, רשתות ומרפאות מרובות סניפים.', cta: 'בחר חבילה מלאה' },
    },
    custom: {
      who: 'כשצריך משהו שלא מופיע ברשימה.',
      list: ['סוכני AI', 'הרשאות לריבוי סניפים', 'אינטגרציות ל-ERP ולמערכות נוספות', 'אפליקציה ייעודית לנייד'],
      cta: 'לתיאום שיחת אפיון',
      message: 'שלום BryTech, אשמח לתאם שיחת אפיון למערכת מותאמת אישית.',
    },
    calcH2: 'הרכיבו מערכת משלכם',
    modules: {
      website: { name: 'אתר אינטרנט חכם', about: 'אתר מהיר בעיצוב אישי, מחובר למערכת ולקביעת התורים. לא תבנית מוכנה.' },
      booking: { name: 'מערכת קביעת תורים', about: 'יומן לצוות, לחדרים ולציוד, עם תזכורות אוטומטיות שמפחיתות אי-הגעות.' },
      crm: { name: 'מערכת CRM מותאמת', about: 'לידים, היסטוריית לקוחות ותהליכי מכירה במקום אחד, בלי דמי רישוי לפי משתמש.' },
      bots: { name: 'בוטים לוואטסאפ וטלגרם', about: 'קובעים תורים, שולחים תזכורות והודעות המשך ואוספים לידים, בשיחה דו-כיוונית.' },
      portal: { name: 'פורטל לקוחות', about: 'כניסה אישית ללקוחות, עם היסטוריית תורים, מסמכים והרשאות.' },
      finance: { name: 'כספים וסליקה', about: 'חיבור לסליקה בישראל (Bit, Tranzila, Meshulam), חישובי שכר בסיסיים ודוחות.' },
    },
    care: {
      h2: 'תחזוקה, אחסון ותמיכה שוטפת (אופציונלי)',
      per: 'לחודש',
      list: ['אחסון בענן וגיבויים יומיים', 'ניטור שרתים ועדכוני אבטחה', 'תחזוקת חיבורי API (וואטסאפ, סליקה, טוקנים)', 'עד 2 שעות פיתוח, שינויים קטנים ותמיכה בחודש'],
      own: 'המערכת והקוד שייכים לכם במלואם. תוכלו לארח ולתחזק אותם גם עצמאית.',
    },
  },
};
