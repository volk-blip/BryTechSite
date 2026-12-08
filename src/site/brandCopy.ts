import type { Language } from '../i18n/translations';
import type { Route } from './content';

/* Strings that belong to the 2026 redesign (bracket labels, giant words, the hero and the stage). */

export interface BrandCopy {
  giant: Record<Route, string>;
  menu: string;
  close: string;
  heroKicker: string;
  heroH1: string;
  heroCities: string;
  heroFact: string;
  builds: { what: string; brand: string; does: string; left: string; right: string; parts: string };
  stage: { label: string; scroll: string; from: string };
  /** the 3D section where the six parts click into one system */
  assemble: {
    kicker: string;
    h2: string;
    lead: string;
    notes: Record<'website' | 'booking' | 'crm' | 'bots' | 'portal' | 'finance', string>;
    facts: string[];
    /** "connected", after a count like 4 / 6 */
    wired: string;
    /** the status once every part runs on the core */
    live: string;
  };
  ticker: string[];
  footer: { line: string; hello: string; menu: string; social: string };
  team: string;
}

export const BRAND: Record<Language, BrandCopy> = {
  en: {
    giant: { home: 'SYSTEMS', systems: 'PARTS', pricing: 'PRICE', studio: 'STUDIO', contact: 'HELLO', credits: 'CREDITS' },
    menu: 'Menu',
    close: 'Close',
    heroKicker: 'Custom systems studio',
    heroH1: 'Custom business systems for service businesses',
    heroCities: 'Kyiv · Tel Aviv',
    heroFact: 'Live in 2 to 5 weeks',
    builds: {
      what: 'What',
      brand: 'BryTech',
      does: 'builds',
      left: 'For clinics, salons and studios',
      right: 'One system you own',
      parts: 'See the six parts',
    },
    stage: { label: 'Part', scroll: 'Scroll to switch parts', from: 'From' },
    assemble: {
      kicker: 'One system',
      h2: 'Six parts click into one system',
      lead: 'Each part is built to work with the others: one database, one login and one team that built all of it.',
      notes: {
        website: 'Sends every lead to the CRM',
        booking: 'Puts the visit in the calendar',
        crm: 'Keeps the client card and history',
        bots: 'Confirm and remind on WhatsApp',
        portal: 'Clients rebook and pay themselves',
        finance: 'Shows what came in today',
      },
      facts: ['One database', 'One login', 'One team'],
      wired: 'connected',
      live: 'One core runs every part',
    },
    ticker: ['Website', 'Booking', 'CRM', 'WhatsApp bots', 'Client portal', 'Finance'],
    footer: {
      line: 'Custom business systems',
      hello: 'Got a business that runs on bookings? Tell us how it works and get a fixed price.',
      menu: 'Pages',
      social: 'Write to us',
    },
    team: 'Your team',
  },
  ru: {
    giant: { home: 'СИСТЕМЫ', systems: 'МОДУЛИ', pricing: 'ЦЕНА', studio: 'СТУДИЯ', contact: 'ПРИВЕТ', credits: 'АВТОРЫ' },
    menu: 'Меню',
    close: 'Закрыть',
    heroKicker: 'Студия кастомных систем',
    heroH1: 'Системы для бизнеса в сфере услуг, сделанные под вас',
    heroCities: 'Киев · Тель-Авив',
    heroFact: 'Запуск за 2–5 недель',
    builds: {
      what: 'Что',
      brand: 'BryTech',
      does: 'строит',
      left: 'Для клиник, салонов и студий',
      right: 'Одна система, она ваша',
      parts: 'Смотреть шесть модулей',
    },
    stage: { label: 'Модуль', scroll: 'Листайте, чтобы сменить модуль', from: 'От' },
    assemble: {
      kicker: 'Одна система',
      h2: 'Шесть модулей собираются в одну систему',
      lead: 'Каждый модуль работает с остальными: одна база, один вход и одна команда, которая сделала всё это.',
      notes: {
        website: 'Передаёт каждую заявку в CRM',
        booking: 'Ставит визит в календарь',
        crm: 'Хранит карточку и историю клиента',
        bots: 'Подтверждают и напоминают в WhatsApp',
        portal: 'Клиент сам записывается и платит',
        finance: 'Показывает, что пришло сегодня',
      },
      facts: ['Одна база', 'Один вход', 'Одна команда'],
      wired: 'подключено',
      live: 'Одно ядро управляет всеми модулями',
    },
    ticker: ['Сайт', 'Онлайн-запись', 'CRM', 'Боты WhatsApp', 'Кабинет клиента', 'Финансы'],
    footer: {
      line: 'Системы для бизнеса',
      hello: 'Ваш бизнес работает по записи? Расскажите, как он устроен, и получите фиксированную цену.',
      menu: 'Страницы',
      social: 'Написать нам',
    },
    team: 'Ваша команда',
  },
  uk: {
    giant: { home: 'СИСТЕМИ', systems: 'МОДУЛІ', pricing: 'ЦІНА', studio: 'СТУДІЯ', contact: 'ПРИВІТ', credits: 'АВТОРИ' },
    menu: 'Меню',
    close: 'Закрити',
    heroKicker: 'Студія кастомних систем',
    heroH1: 'Системи для бізнесу у сфері послуг, зроблені під вас',
    heroCities: 'Київ · Тель-Авів',
    heroFact: 'Запуск за 2–5 тижнів',
    builds: {
      what: 'Що',
      brand: 'BryTech',
      does: 'будує',
      left: 'Для клінік, салонів і студій',
      right: 'Одна система, вона ваша',
      parts: 'Дивитися шість модулів',
    },
    stage: { label: 'Модуль', scroll: 'Гортайте, щоб змінити модуль', from: 'Від' },
    assemble: {
      kicker: 'Одна система',
      h2: 'Шість модулів складаються в одну систему',
      lead: 'Кожен модуль працює з іншими: одна база, один вхід і одна команда, яка зробила все це.',
      notes: {
        website: 'Передає кожну заявку в CRM',
        booking: 'Ставить візит у календар',
        crm: 'Зберігає картку та історію клієнта',
        bots: 'Підтверджують і нагадують у WhatsApp',
        portal: 'Клієнт сам записується й платить',
        finance: 'Показує, що надійшло сьогодні',
      },
      facts: ['Одна база', 'Один вхід', 'Одна команда'],
      wired: 'підключено',
      live: 'Одне ядро керує всіма модулями',
    },
    ticker: ['Сайт', 'Онлайн-запис', 'CRM', 'Боти WhatsApp', 'Кабінет клієнта', 'Фінанси'],
    footer: {
      line: 'Системи для бізнесу',
      hello: 'Ваш бізнес працює за записом? Розкажіть, як він влаштований, і отримайте фіксовану ціну.',
      menu: 'Сторінки',
      social: 'Написати нам',
    },
    team: 'Ваша команда',
  },
  he: {
    giant: { home: 'מערכות', systems: 'רכיבים', pricing: 'מחיר', studio: 'סטודיו', contact: 'שלום', credits: 'קרדיטים' },
    menu: 'תפריט',
    close: 'סגירה',
    heroKicker: 'סטודיו למערכות בהתאמה',
    heroH1: 'מערכות עסקיות בהתאמה אישית לעסקי שירות',
    heroCities: 'קייב · תל אביב',
    heroFact: 'עולה לאוויר תוך 2 עד 5 שבועות',
    builds: {
      what: 'מה',
      brand: 'BryTech',
      does: 'בונה',
      left: 'לקליניקות, סלונים וסטודיו',
      right: 'מערכת אחת בבעלותכם',
      parts: 'לששת הרכיבים',
    },
    stage: { label: 'רכיב', scroll: 'גללו כדי להחליף רכיב', from: 'החל מ־' },
    assemble: {
      kicker: 'מערכת אחת',
      h2: 'שישה רכיבים שמתחברים למערכת אחת',
      lead: 'כל רכיב בנוי לעבוד עם האחרים: בסיס נתונים אחד, כניסה אחת וצוות אחד שבנה את הכול.',
      notes: {
        website: 'מעביר כל פנייה ל־CRM',
        booking: 'מכניס את התור ליומן',
        crm: 'שומר את כרטיס הלקוח וההיסטוריה',
        bots: 'מאשרים ומזכירים בוואטסאפ',
        portal: 'הלקוחות קובעים ומשלמים לבד',
        finance: 'מראה מה נכנס היום',
      },
      facts: ['בסיס נתונים אחד', 'כניסה אחת', 'צוות אחד'],
      wired: 'מחוברים',
      live: 'ליבה אחת מנהלת את כל הרכיבים',
    },
    ticker: ['אתר', 'זימון תורים', 'CRM', 'בוטים לוואטסאפ', 'אזור לקוח', 'כספים'],
    footer: {
      line: 'מערכות עסקיות בהתאמה',
      hello: 'העסק שלכם עובד עם תורים? ספרו לנו איך הוא פועל וקבלו מחיר קבוע.',
      menu: 'עמודים',
      social: 'כתבו לנו',
    },
    team: 'הצוות שלכם',
  },
};
