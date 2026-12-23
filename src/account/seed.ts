import type { Language } from '../i18n/translations';
import { COPY, PARTS, type PartId } from '../site/content';
import { RATE } from './ui';
import type { Credentials, Milestone, Product, Workspace, Invoice } from './types';

/*
  Starting data: the demo clinic behind the test account, and the plan every new client starts from.
  Dates are relative to today, so the demo always looks current.
*/

export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const day = (n: number, h = 10, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

/** The test account: username "test", password "Aa123456" (only its hash is kept). */
export const DEMO_CREDENTIALS: Credentials = {
  username: 'test',
  salt: '/jgSJwncRH2KLYhCADZ1ag==',
  hash: 'RMB1yM9OdpsAmZ80EX9XJ8P2qxXFNuN8skHWROwgdGE=',
};
export const DEMO_ID = 'ws_demo_lumen';

type Steps = [string, string][];
/** Three milestones per part: title and one line on what happens. */
const STEPS: Record<Language, Record<PartId, Steps>> = {
  en: {
    website: [['Design of the main pages', 'Home, services, prices and booking pages in your brand'], ['Pages built and connected to booking', 'Every form sends leads to the CRM'], ['Launch on your domain', 'Speed, search tags and analytics checked']],
    booking: [['Services, staff and rooms set up', 'Your price list, schedules and rooms'], ['Online booking and reminders', 'Booking page and WhatsApp reminders'], ['Launch and staff training', 'A one-hour session for your team']],
    crm: [['Client card and pipelines', 'Designed around how your team works'], ['Import of your client base', 'Your clients and visit history moved in'], ['Team training and launch', 'Roles, access and a short guide']],
    bots: [['Bot scripts approved', 'What the bot says and when it hands over'], ['WhatsApp and Telegram connected', 'Your numbers linked and tested'], ['Launch with live chats', 'We watch the first week of chats']],
    portal: [['Portal screens designed', 'Progress, documents and chat'], ['Logins, documents and chat built', 'Your clients get their own login'], ['Launch for your clients', 'Invites sent to your first clients']],
    finance: [['Invoices and payments set up', 'Payments go to your own account'], ['Commissions and stock rules', 'Calculated as the work is done'], ['Launch and first report', 'A month-end report you can trust']],
  },
  ru: {
    website: [['Дизайн главных страниц', 'Главная, услуги, цены и запись в вашем стиле'], ['Страницы собраны и связаны с записью', 'Каждая форма отправляет заявку в CRM'], ['Запуск на вашем домене', 'Проверены скорость, SEO и аналитика']],
    booking: [['Услуги, сотрудники и кабинеты', 'Ваш прайс, графики и кабинеты'], ['Онлайн-запись и напоминания', 'Страница записи и напоминания в WhatsApp'], ['Запуск и обучение', 'Часовое занятие для вашей команды']],
    crm: [['Карточка клиента и воронки', 'Под то, как работает ваша команда'], ['Перенос клиентской базы', 'Клиенты и история визитов перенесены'], ['Обучение и запуск', 'Роли, доступы и короткая инструкция']],
    bots: [['Сценарии бота утверждены', 'Что говорит бот и когда передаёт чат'], ['WhatsApp и Telegram подключены', 'Ваши номера связаны и проверены'], ['Запуск на живых чатах', 'Следим за первой неделей переписок']],
    portal: [['Экраны кабинета', 'Прогресс, документы и чат'], ['Входы, документы и чат', 'У ваших клиентов свой вход'], ['Запуск для клиентов', 'Приглашения первым клиентам']],
    finance: [['Счета и оплаты', 'Оплаты идут на ваш счёт'], ['Комиссии и склад', 'Считаются по мере работы'], ['Запуск и первый отчёт', 'Отчёт за месяц, которому можно верить']],
  },
  uk: {
    website: [['Дизайн головних сторінок', 'Головна, послуги, ціни й запис у вашому стилі'], ['Сторінки зібрано й пов’язано із записом', 'Кожна форма надсилає заявку в CRM'], ['Запуск на вашому домені', 'Перевірено швидкість, SEO й аналітику']],
    booking: [['Послуги, працівники й кабінети', 'Ваш прайс, графіки й кабінети'], ['Онлайн-запис і нагадування', 'Сторінка запису й нагадування у WhatsApp'], ['Запуск і навчання', 'Годинне заняття для вашої команди']],
    crm: [['Картка клієнта й воронки', 'Під те, як працює ваша команда'], ['Перенесення клієнтської бази', 'Клієнтів та історію візитів перенесено'], ['Навчання й запуск', 'Ролі, доступи й коротка інструкція']],
    bots: [['Сценарії бота затверджено', 'Що каже бот і коли передає чат'], ['WhatsApp і Telegram підключено', 'Ваші номери пов’язано й перевірено'], ['Запуск на живих чатах', 'Стежимо за першим тижнем листувань']],
    portal: [['Екрани кабінету', 'Прогрес, документи й чат'], ['Входи, документи й чат', 'У ваших клієнтів свій вхід'], ['Запуск для клієнтів', 'Запрошення першим клієнтам']],
    finance: [['Рахунки й оплати', 'Оплати йдуть на ваш рахунок'], ['Комісії та склад', 'Рахуються в міру роботи'], ['Запуск і перший звіт', 'Звіт за місяць, якому можна довіряти']],
  },
  he: {
    website: [['עיצוב העמודים הראשיים', 'דף הבית, שירותים, מחירים והזמנה בסגנון שלכם'], ['העמודים נבנו וחוברו להזמנות', 'כל טופס שולח ליד ל-CRM'], ['עלייה לאוויר בדומיין שלכם', 'נבדקו מהירות, קידום ואנליטיקה']],
    booking: [['שירותים, צוות וחדרים', 'המחירון, הלו״ז והחדרים שלכם'], ['הזמנה אונליין ותזכורות', 'עמוד הזמנה ותזכורות בוואטסאפ'], ['השקה והדרכת צוות', 'מפגש של שעה לצוות שלכם']],
    crm: [['כרטיס לקוח ותהליכי מכירה', 'לפי הדרך שבה הצוות שלכם עובד'], ['ייבוא מאגר הלקוחות', 'הלקוחות והיסטוריית הביקורים הועברו'], ['הדרכה והשקה', 'הרשאות, תפקידים ומדריך קצר']],
    bots: [['תסריטי הבוט אושרו', 'מה הבוט אומר ומתי הוא מעביר לנציג'], ['וואטסאפ וטלגרם חוברו', 'המספרים שלכם חוברו ונבדקו'], ['השקה על שיחות אמיתיות', 'אנחנו מלווים את השבוע הראשון']],
    portal: [['עיצוב מסכי האזור האישי', 'התקדמות, מסמכים וצ׳אט'], ['כניסות, מסמכים וצ׳אט', 'לכל לקוח שלכם כניסה משלו'], ['השקה ללקוחות שלכם', 'הזמנות נשלחות ללקוחות הראשונים']],
    finance: [['חשבוניות ותשלומים', 'התשלומים נכנסים לחשבון שלכם'], ['עמלות ומלאי', 'מחושבים תוך כדי העבודה'], ['השקה ודוח ראשון', 'דוח חודשי שאפשר לסמוך עליו']],
  },
};

const METRIC: Record<Language, Record<PartId, string>> = {
  en: { website: 'Leads', booking: 'Bookings', crm: 'Clients', bots: 'Chats handled', portal: 'Logins', finance: 'Invoices' },
  ru: { website: 'Заявки', booking: 'Записи', crm: 'Клиенты', bots: 'Чаты', portal: 'Входы', finance: 'Счета' },
  uk: { website: 'Заявки', booking: 'Записи', crm: 'Клієнти', bots: 'Чати', portal: 'Входи', finance: 'Рахунки' },
  he: { website: 'לידים', booking: 'הזמנות', crm: 'לקוחות', bots: 'שיחות', portal: 'כניסות', finance: 'חשבוניות' },
};

const TEAM: Record<Language, { name: string; role: string }[]> = {
  en: [{ name: 'Boris Brygin', role: 'Project lead' }, { name: 'Danil Brygin', role: 'Engineering' }],
  ru: [{ name: 'Борис Брыгин', role: 'Ведёт проект' }, { name: 'Данил Брыгин', role: 'Разработка' }],
  uk: [{ name: 'Борис Бригін', role: 'Веде проєкт' }, { name: 'Даніл Бригін', role: 'Розробка' }],
  he: [{ name: 'בוריס בריגין', role: 'מנהל הפרויקט' }, { name: 'דניל בריגין', role: 'פיתוח' }],
};

const CHECKLIST: Record<Language, string[]> = {
  en: ['Send your logo and brand colours', 'Give us access to your domain', 'Share your services and prices', 'Connect your WhatsApp Business number', 'Invite your staff to the CRM'],
  ru: ['Пришлите логотип и цвета бренда', 'Дайте доступ к домену', 'Пришлите услуги и цены', 'Подключите номер WhatsApp Business', 'Пригласите сотрудников в CRM'],
  uk: ['Надішліть логотип і кольори бренду', 'Дайте доступ до домену', 'Надішліть послуги й ціни', 'Підключіть номер WhatsApp Business', 'Запросіть працівників до CRM'],
  he: ['שלחו לוגו וצבעי מותג', 'תנו לנו גישה לדומיין', 'שתפו את השירותים והמחירים', 'חברו את מספר הוואטסאפ העסקי', 'הזמינו את הצוות ל-CRM'],
};

const partName = (lang: Language, p: PartId) => COPY[lang].parts[p].name;
/** the client area keeps amounts in dollars and converts them for display (RATE in ui.tsx) */
const priceOf = (p: PartId) => Math.round(PARTS.find((x) => x.id === p)!.price / RATE.ILS / 2) * 2;

function plan(lang: Language, parts: PartId[], states: Product['status'][], addresses: string[]) {
  const products: Product[] = parts.map((p, i) => ({
    id: `pr_${p}`,
    part: p,
    name: partName(lang, p),
    address: addresses[i] || '',
    status: states[i] || 'planned',
    progress: states[i] === 'live' ? 100 : states[i] === 'review' ? 85 : states[i] === 'building' ? 50 : 0,
    phase: '',
    metricLabel: METRIC[lang][p],
    metric: [],
    uptime: states[i] === 'live' ? 99.98 : 0,
    lastDeploy: '',
  }));
  const milestones: Milestone[] = [];
  parts.forEach((p, i) => {
    STEPS[lang][p].forEach(([title, body], k) => {
      milestones.push({ id: `ms_${p}_${k}`, productId: `pr_${p}`, title, body, due: '', status: 'next' });
    });
    products[i].phase = STEPS[lang][p][0][0];
  });
  return { products, milestones };
}

/** A new client's workspace: their parts, the standard milestones and an opening deposit invoice. */
export function newWorkspace(input: {
  name: string;
  contact: string;
  email: string;
  phone: string;
  city: string;
  market: Workspace['business']['market'];
  parts: PartId[];
  credentials: Credentials;
  lang: Language;
}): Workspace {
  const { lang } = input;
  const { products, milestones } = plan(lang, input.parts, [], []);
  // spread due dates over the build, three working days per step
  milestones.forEach((m, i) => (m.due = day(3 + i * 3)));
  if (milestones[0]) milestones[0].status = 'now';
  if (products[0]) products[0].status = 'building';
  const total = input.parts.reduce((s, p) => s + priceOf(p), 0);
  const t = INV_TEXT[lang];
  const invoices: Invoice[] = total
    ? [{ id: uid('in'), number: String(1000 + Math.floor(Math.random() * 900)), title: t.deposit, items: input.parts.map((p) => ({ label: `${partName(lang, p)} · 50%`, amount: priceOf(p) / 2 })), issued: day(0), due: day(5), status: 'due' }]
    : [];
  return {
    id: uid('ws'),
    createdAt: new Date().toISOString(),
    lang,
    credentials: input.credentials,
    business: { name: input.name, contact: input.contact, email: input.email, phone: input.phone, city: input.city, market: input.market, plan: input.parts.map((p) => partName(lang, p)).join(' · ') },
    team: TEAM[lang],
    products,
    milestones,
    docs: [],
    invoices,
    requests: [],
    messages: [],
    meetings: [],
    activity: [{ id: uid('ac'), at: new Date().toISOString(), kind: 'account', text: t.opened }],
    checklist: CHECKLIST[lang].map((label, i) => ({ id: `ck_${i}`, label, done: false })),
    settings: { currency: lang === 'uk' ? 'UAH' : lang === 'he' ? 'ILS' : 'USD', notifyEmail: true, notifyMessenger: true },
  };
}

const INV_TEXT: Record<Language, { deposit: string; balance: (x: string) => string; opened: string }> = {
  en: { deposit: 'Deposit, 50%', balance: (x) => `${x}, balance`, opened: 'Client area opened' },
  ru: { deposit: 'Предоплата 50%', balance: (x) => `${x}, остаток`, opened: 'Кабинет клиента открыт' },
  uk: { deposit: 'Передоплата 50%', balance: (x) => `${x}, залишок`, opened: 'Кабінет клієнта відкрито' },
  he: { deposit: 'מקדמה, 50%', balance: (x) => `${x}, יתרה`, opened: 'אזור הלקוח נפתח' },
};

/* ------------------------------------------------------------------ the demo clinic */

const DEMO_TEXT: Record<
  Language,
  {
    name: string;
    contact: string;
    city: string;
    phases: [string, string, string, string, string];
    docs: [string, string][];
    requests: [string, string, string?][];
    chat: [('team' | 'client'), number, string][];
    meetings: [string, string];
    activity: string[];
  }
> = {
  en: {
    name: 'Lumen Clinic',
    contact: 'Anna Koval',
    city: 'Tel Aviv',
    phases: ['Live', 'Live', 'Checking the client import', 'Connecting WhatsApp', 'Screens in design'],
    docs: [
      ['Service agreement', 'Scope, prices, timeline and ownership of the code and data.'],
      ['Project brief', 'Your services, team, rooms and how bookings work today.'],
      ['Website design', 'Final designs for the home, services, prices and booking pages.'],
      ['Client import report', '2,418 clients and 11,906 visits moved from your old system.'],
      ['Bot scripts', 'What the WhatsApp bot says, and when it hands the chat to your team.'],
      ['Booking guide for staff', 'How to move, cancel and confirm visits in the new calendar.'],
    ],
    requests: [
      ['Add laser hair removal to the price list', 'New service from next month, 45 minutes, room 3.', 'Added to the site and the booking page. It is live now.'],
      ['Reminder shows the wrong room', 'Olga got a reminder for room 2, but her visit is in room 3.'],
      ['Birthday discount by WhatsApp', 'Could the bot send a 10% code on a client’s birthday?'],
    ],
    chat: [
      ['team', -6, 'Hi Anna, the website and booking are live on lumenclinic.example. The first online booking came in 14 minutes after launch.'],
      ['client', -6, 'Amazing, the team loves the new calendar.'],
      ['team', -2, 'We moved your client base into the CRM: 2,418 clients with their visit history. The import report is in Documents.'],
      ['client', -2, 'Great. I will check the VIP list tonight.'],
      ['team', -1, 'The CRM is ready for your review. Please look at the client cards and tell us if anything is missing.'],
      ['team', 0, 'One more thing: we need your WhatsApp Business number to connect the bot. Could you send it here?'],
    ],
    meetings: ['CRM walkthrough with your team', 'Kick-off call'],
    activity: ['Website went live', 'Booking went live', 'Invoice 1042 paid', 'Client base imported into the CRM', 'CRM sent for your review', 'Bot scripts ready to sign'],
  },
  ru: {
    name: 'Клиника Lumen',
    contact: 'Анна Коваль',
    city: 'Киев',
    phases: ['Работает', 'Работает', 'Проверка импорта клиентов', 'Подключаем WhatsApp', 'Экраны в дизайне'],
    docs: [
      ['Договор на услуги', 'Объём работ, цены, сроки и права на код и данные.'],
      ['Бриф проекта', 'Ваши услуги, команда, кабинеты и как сейчас работает запись.'],
      ['Дизайн сайта', 'Финальные макеты главной, услуг, цен и страницы записи.'],
      ['Отчёт об импорте клиентов', '2 418 клиентов и 11 906 визитов перенесены из старой системы.'],
      ['Сценарии бота', 'Что говорит бот в WhatsApp и когда передаёт чат вашей команде.'],
      ['Инструкция по записи для сотрудников', 'Как переносить, отменять и подтверждать визиты в новом календаре.'],
    ],
    requests: [
      ['Добавить лазерную эпиляцию в прайс', 'Новая услуга со следующего месяца, 45 минут, кабинет 3.', 'Добавили на сайт и в запись. Уже работает.'],
      ['В напоминании не тот кабинет', 'Ольге пришло напоминание про кабинет 2, а визит в кабинете 3.'],
      ['Скидка на день рождения в WhatsApp', 'Может ли бот отправлять код на 10% в день рождения клиента?'],
    ],
    chat: [
      ['team', -6, 'Анна, сайт и запись работают на lumenclinic.example. Первая онлайн-запись пришла через 14 минут после запуска.'],
      ['client', -6, 'Супер, команде очень нравится новый календарь.'],
      ['team', -2, 'Мы перенесли вашу базу в CRM: 2 418 клиентов с историей визитов. Отчёт об импорте в Документах.'],
      ['client', -2, 'Отлично. Вечером проверю список VIP.'],
      ['team', -1, 'CRM готова к вашей проверке. Посмотрите карточки клиентов и скажите, если чего-то не хватает.'],
      ['team', 0, 'И ещё: нужен ваш номер WhatsApp Business, чтобы подключить бота. Пришлёте сюда?'],
    ],
    meetings: ['Обзор CRM с вашей командой', 'Стартовый созвон'],
    activity: ['Сайт запущен', 'Запись запущена', 'Счёт 1042 оплачен', 'База клиентов перенесена в CRM', 'CRM отправлена на проверку', 'Сценарии бота готовы к подписи'],
  },
  uk: {
    name: 'Клініка Lumen',
    contact: 'Анна Коваль',
    city: 'Київ',
    phases: ['Працює', 'Працює', 'Перевірка імпорту клієнтів', 'Підключаємо WhatsApp', 'Екрани в дизайні'],
    docs: [
      ['Договір про послуги', 'Обсяг робіт, ціни, строки й права на код і дані.'],
      ['Бриф проєкту', 'Ваші послуги, команда, кабінети й як зараз працює запис.'],
      ['Дизайн сайту', 'Фінальні макети головної, послуг, цін і сторінки запису.'],
      ['Звіт про імпорт клієнтів', '2 418 клієнтів і 11 906 візитів перенесено зі старої системи.'],
      ['Сценарії бота', 'Що каже бот у WhatsApp і коли передає чат вашій команді.'],
      ['Інструкція із запису для працівників', 'Як переносити, скасовувати й підтверджувати візити в новому календарі.'],
    ],
    requests: [
      ['Додати лазерну епіляцію в прайс', 'Нова послуга з наступного місяця, 45 хвилин, кабінет 3.', 'Додали на сайт і в запис. Уже працює.'],
      ['У нагадуванні не той кабінет', 'Ользі прийшло нагадування про кабінет 2, а візит у кабінеті 3.'],
      ['Знижка на день народження у WhatsApp', 'Чи може бот надсилати код на 10% у день народження клієнта?'],
    ],
    chat: [
      ['team', -6, 'Анно, сайт і запис працюють на lumenclinic.example. Перший онлайн-запис прийшов через 14 хвилин після запуску.'],
      ['client', -6, 'Супер, команді дуже подобається новий календар.'],
      ['team', -2, 'Ми перенесли вашу базу в CRM: 2 418 клієнтів з історією візитів. Звіт про імпорт у Документах.'],
      ['client', -2, 'Чудово. Увечері перевірю список VIP.'],
      ['team', -1, 'CRM готова до вашої перевірки. Перегляньте картки клієнтів і скажіть, якщо чогось бракує.'],
      ['team', 0, 'І ще: потрібен ваш номер WhatsApp Business, щоб підключити бота. Надішлете сюди?'],
    ],
    meetings: ['Огляд CRM з вашою командою', 'Стартовий дзвінок'],
    activity: ['Сайт запущено', 'Запис запущено', 'Рахунок 1042 сплачено', 'Базу клієнтів перенесено в CRM', 'CRM надіслано на перевірку', 'Сценарії бота готові до підпису'],
  },
  he: {
    name: 'קליניקת Lumen',
    contact: 'אנה קובל',
    city: 'תל אביב',
    phases: ['פעיל', 'פעיל', 'בדיקת ייבוא הלקוחות', 'מחברים את הוואטסאפ', 'המסכים בעיצוב'],
    docs: [
      ['הסכם שירות', 'היקף העבודה, מחירים, לוחות זמנים ובעלות על הקוד והנתונים.'],
      ['בריף הפרויקט', 'השירותים, הצוות, החדרים ואיך ההזמנות עובדות היום.'],
      ['עיצוב האתר', 'העיצובים הסופיים לדף הבית, השירותים, המחירים וההזמנות.'],
      ['דוח ייבוא לקוחות', '2,418 לקוחות ו-11,906 ביקורים הועברו מהמערכת הישנה.'],
      ['תסריטי הבוט', 'מה בוט הוואטסאפ אומר, ומתי הוא מעביר את השיחה לצוות.'],
      ['מדריך הזמנות לצוות', 'איך מזיזים, מבטלים ומאשרים ביקורים ביומן החדש.'],
    ],
    requests: [
      ['להוסיף הסרת שיער בלייזר למחירון', 'שירות חדש מהחודש הבא, 45 דקות, חדר 3.', 'נוסף לאתר ולעמוד ההזמנות. כבר פעיל.'],
      ['בתזכורת מופיע חדר לא נכון', 'אולגה קיבלה תזכורת לחדר 2, אבל הביקור שלה בחדר 3.'],
      ['הנחת יום הולדת בוואטסאפ', 'האם הבוט יכול לשלוח קוד הנחה של 10% ביום ההולדת של לקוח?'],
    ],
    chat: [
      ['team', -6, 'היי אנה, האתר וההזמנות באוויר ב-lumenclinic.example. ההזמנה הראשונה אונליין הגיעה 14 דקות אחרי ההשקה.'],
      ['client', -6, 'מדהים, הצוות מאוד אוהב את היומן החדש.'],
      ['team', -2, 'העברנו את מאגר הלקוחות ל-CRM: 2,418 לקוחות עם היסטוריית ביקורים. דוח הייבוא נמצא במסמכים.'],
      ['client', -2, 'מעולה. אבדוק את רשימת ה-VIP הערב.'],
      ['team', -1, 'ה-CRM מוכן לבדיקה שלכם. עברו על כרטיסי הלקוחות וספרו לנו אם משהו חסר.'],
      ['team', 0, 'ועוד דבר: אנחנו צריכים את מספר הוואטסאפ העסקי כדי לחבר את הבוט. תוכלו לשלוח אותו כאן?'],
    ],
    meetings: ['סקירת ה-CRM עם הצוות שלכם', 'שיחת פתיחה'],
    activity: ['האתר עלה לאוויר', 'מערכת ההזמנות עלתה לאוויר', 'חשבונית 1042 שולמה', 'מאגר הלקוחות יובא ל-CRM', 'ה-CRM נשלח לבדיקה שלכם', 'תסריטי הבוט מוכנים לחתימה'],
  },
};

export function demoWorkspace(lang: Language): Workspace {
  const d = DEMO_TEXT[lang];
  const parts: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal'];
  const { products, milestones } = plan(lang, parts, ['live', 'live', 'review', 'building', 'planned'], ['lumenclinic.example', 'lumenclinic.example/book', 'crm.lumenclinic.example', 'WhatsApp · Telegram', 'my.lumenclinic.example']);
  products.forEach((p, i) => (p.phase = d.phases[i]));
  products[3].progress = 55;
  products[4].progress = 10;
  products[0].metric = [38, 52, 61, 74, 88, 97];
  products[1].metric = [212, 260, 301, 344, 362, 418];
  products[2].metric = [2290, 2318, 2341, 2370, 2395, 2418];
  products[0].lastDeploy = day(-3, 18, 20);
  products[1].lastDeploy = day(-1, 21, 5);
  products[2].lastDeploy = day(-1, 16, 40);
  products[1].uptime = 99.99;
  // milestone states: website and booking done, CRM import waiting for review, bots connecting, portal next
  const states: Record<string, Milestone['status'][]> = {
    website: ['done', 'done', 'done'],
    booking: ['done', 'done', 'done'],
    crm: ['done', 'review', 'next'],
    bots: ['done', 'now', 'next'],
    portal: ['next', 'next', 'next'],
  };
  const dueOffsets: Record<string, number[]> = {
    website: [-30, -21, -14],
    booking: [-20, -16, -12],
    crm: [-8, 1, 6],
    bots: [-4, 3, 7],
    portal: [12, 18, 24],
  };
  for (const m of milestones) {
    const [, part, k] = m.id.split('_');
    m.status = states[part][+k];
    m.due = day(dueOffsets[part][+k]);
  }
  const ms = milestones.find((m) => m.id === 'ms_bots_0')!;
  ms.answer = { kind: 'approved', note: '', at: day(-4, 12) };

  const docs: Workspace['docs'] = [
    { id: 'dc_1', title: d.docs[0][0], kind: 'contract', status: 'signed', size: '184 KB', at: day(-34), from: 'team', summary: d.docs[0][1], signedBy: d.contact, signedAt: day(-33, 15, 12) },
    { id: 'dc_2', title: d.docs[1][0], kind: 'brief', status: 'signed', size: '96 KB', at: day(-32), from: 'team', summary: d.docs[1][1], signedBy: d.contact, signedAt: day(-31, 11, 3) },
    { id: 'dc_3', title: d.docs[2][0], kind: 'design', status: 'ready', size: '12.4 MB', at: day(-26), from: 'team', summary: d.docs[2][1] },
    { id: 'dc_4', title: d.docs[3][0], kind: 'report', status: 'ready', size: '640 KB', at: day(-2), from: 'team', summary: d.docs[3][1] },
    { id: 'dc_5', title: d.docs[4][0], kind: 'brief', status: 'to_sign', size: '72 KB', at: day(-1), from: 'team', summary: d.docs[4][1] },
    { id: 'dc_6', title: d.docs[5][0], kind: 'guide', status: 'ready', size: '1.1 MB', at: day(-12), from: 'team', summary: d.docs[5][1] },
  ];

  const inv = INV_TEXT[lang];
  const name = (p: PartId) => partName(lang, p);
  const invoices: Invoice[] = [
    { id: 'in_1041', number: '1041', title: inv.deposit, items: parts.map((p) => ({ label: `${name(p)} · 50%`, amount: priceOf(p) / 2 })), issued: day(-35), due: day(-30), status: 'paid', paidAt: day(-33) },
    { id: 'in_1042', number: '1042', title: inv.balance(`${name('website')} + ${name('booking')}`), items: [{ label: `${name('website')} · 50%`, amount: priceOf('website') / 2 }, { label: `${name('booking')} · 50%`, amount: priceOf('booking') / 2 }], issued: day(-12), due: day(-5), status: 'paid', paidAt: day(-7) },
    { id: 'in_1043', number: '1043', title: inv.balance(`${name('crm')} + ${name('bots')}`), items: [{ label: `${name('crm')} · 50%`, amount: priceOf('crm') / 2 }, { label: `${name('bots')} · 50%`, amount: priceOf('bots') / 2 }], issued: day(-1), due: day(6), status: 'due' },
  ];

  const requests: Workspace['requests'] = [
    { id: 'rq_1', title: d.requests[0][0], body: d.requests[0][1], type: 'content', urgent: false, productId: 'pr_website', status: 'done', at: day(-9, 13), reply: d.requests[0][2] },
    { id: 'rq_2', title: d.requests[1][0], body: d.requests[1][1], type: 'bug', urgent: true, productId: 'pr_booking', status: 'progress', at: day(-1, 9, 40) },
    { id: 'rq_3', title: d.requests[2][0], body: d.requests[2][1], type: 'idea', urgent: false, productId: 'pr_bots', status: 'planned', at: day(-3, 17) },
  ];

  const team = TEAM[lang];
  const messages: Workspace['messages'] = d.chat.map(([from, off, text], i) => ({
    id: `mg_${i}`,
    from,
    name: from === 'team' ? team[i % 3 === 2 ? 1 : 0].name : d.contact,
    text,
    at: day(off, from === 'team' ? 10 + i : 19, (i * 17) % 60),
    read: from === 'client' || off < -1,
  }));

  const activity: Workspace['activity'] = [
    { id: 'ac_1', at: day(-14, 18), kind: 'deploy', text: d.activity[0] },
    { id: 'ac_2', at: day(-12, 19), kind: 'deploy', text: d.activity[1] },
    { id: 'ac_3', at: day(-7, 12), kind: 'invoice', text: d.activity[2] },
    { id: 'ac_4', at: day(-2, 16), kind: 'milestone', text: d.activity[3] },
    { id: 'ac_5', at: day(-1, 16, 45), kind: 'milestone', text: d.activity[4] },
    { id: 'ac_6', at: day(-1, 17, 20), kind: 'doc', text: d.activity[5] },
  ].reverse() as Workspace['activity'];

  return {
    id: DEMO_ID,
    demo: true,
    createdAt: day(-36),
    lang,
    credentials: DEMO_CREDENTIALS,
    business: { name: d.name, contact: d.contact, email: 'anna@lumenclinic.example', phone: lang === 'he' || lang === 'en' ? '+972 50 000 0000' : '+380 67 000 0000', city: d.city, market: lang === 'he' || lang === 'en' ? 'Israel' : 'Ukraine', plan: parts.map(name).join(' · ') },
    team,
    products,
    milestones,
    docs,
    invoices,
    requests,
    messages,
    meetings: [
      { id: 'mt_1', at: day(2, 11, 30), minutes: 30, topic: d.meetings[0], status: 'booked' },
      { id: 'mt_0', at: day(-35, 15), minutes: 45, topic: d.meetings[1], status: 'booked' },
    ],
    activity,
    checklist: CHECKLIST[lang].map((label, i) => ({ id: `ck_${i}`, label, done: i < 3 })),
    settings: { currency: lang === 'uk' ? 'UAH' : lang === 'he' ? 'ILS' : 'USD', notifyEmail: true, notifyMessenger: true },
  };
}
