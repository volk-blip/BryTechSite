import type { Language } from '../../i18n/translations';

export type BizId = 'clinic' | 'beauty' | 'fitness' | 'auto' | 'law' | 'school' | 'other';
export type PainId = 'missed' | 'noshow' | 'phone' | 'twice' | 'numbers' | 'updates';
export type ChannelId = 'whatsapp' | 'telegram' | 'email' | 'call';
export type TimeId = 'morning' | 'afternoon' | 'evening' | 'any';

export interface DraftInput {
  biz: string;
  pains: string[];
  parts: string[];
  visits: number;
}

/** The chat's own answer when the AI is not reachable: built from keywords in what the visitor wrote. */
export interface LocalCopy {
  needMore: string;
  lead: (biz: string) => string;
  start: string;
  why: Record<'website' | 'booking' | 'crm' | 'bots' | 'portal' | 'finance', string>;
  custom: string;
  next: string;
  chips: string[];
}

export interface BlueprintCopy {
  launcher: string;
  cardTitle: string;
  cardBody: string;
  cardButton: string;
  title: string;
  assistant: string;
  live: string;
  liveEmpty: string;
  hello: string;
  biz: Record<BizId, string>;
  otherPh: string;
  q2: (biz: string) => string;
  suggested: string;
  pains: Record<PainId, string>;
  noPains: string;
  q3: string;
  visits: string;
  price: string;
  missed: string;
  loss: string;
  perMonth: string;
  numbersAnswer: (visits: number, price: string, missed: number) => string;
  summary: (parts: string, total: string, days: number) => string;
  lossLine: (loss: string) => string;
  payback: (n: number) => string;
  offer: string;
  draft: (d: DraftInput) => string;
  messageLabel: string;
  name: string;
  reach: string;
  channels: Record<ChannelId, string>;
  /** the channel inside a sentence: "replies on WhatsApp", "by email" */
  channelIn: Record<ChannelId, string>;
  contactPh: Record<ChannelId, string>;
  timeLabel: string;
  times: Record<TimeId, string>;
  send: string;
  sending: string;
  contactError: string;
  sentTitle: string;
  sentBody: (channel: string) => string;
  sentFaster: string;
  failTitle: string;
  failBody: string;
  whatsapp: string;
  telegram: string;
  copied: string;
  next: string;
  back: string;
  build: string;
  again: string;
  close: string;
  partsLabel: string;
  total: string;
  time: string;
  days: string;
  lossNow: string;
  askLabel: string;
  askPh: string;
  askSend: string;
  orPick: string;
  estimate: (total: string, days: number) => string;
  plusCustom: string;
  toBoris: string;
  talkLimit: string;
  local: LocalCopy;
  briefLocal: (words: string) => string;
}

const list = (xs: string[], and: string) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
/** Hebrew "and" is a prefix: ובוטים, and ו־CRM before a Latin word */
const listHe = (xs: string[]) => {
  if (xs.length < 2) return xs.join('');
  const last = xs[xs.length - 1];
  return `${xs.slice(0, -1).join(', ')} ${/^[A-Za-z]/.test(last) ? 'ו־' : 'ו'}${last}`;
};

export const BLUEPRINT: Record<Language, BlueprintCopy> = {
  en: {
    launcher: 'Your system in 60 s',
    cardTitle: 'Not sure what you need?',
    cardBody: 'Tell us in your own words what your business needs, see your system with a price, and leave Boris a message right here.',
    cardButton: 'Build your blueprint',
    title: 'System blueprint',
    assistant: 'BryTech',
    live: 'Live blueprint',
    liveEmpty: 'Parts light up as you answer',
    hello: 'Hi. Tell me in your own words what is going on in your business and what you would like to fix, and I will sketch the system that fits. Or pick your field below and I will ask the questions.',
    biz: {
      clinic: 'Medical or dental clinic',
      beauty: 'Beauty salon or spa',
      fitness: 'Fitness or yoga studio',
      auto: 'Auto service',
      law: 'Law firm or consultancy',
      school: 'School or tutoring',
      other: 'Something else',
    },
    otherPh: 'Type your business',
    q2: (biz) => `${biz}, good. What slows the business down today? Pick everything that fits.`,
    suggested: 'Suggested',
    pains: {
      missed: 'Messages wait too long for a reply',
      noshow: 'Clients forget their visits',
      phone: 'Bookings come only by phone',
      twice: 'The same data is typed twice',
      numbers: 'Nobody knows what came in today',
      updates: 'Clients keep calling for updates',
    },
    noPains: 'Nothing in particular, show me the basics',
    q3: 'Last one: your numbers, roughly. Move the sliders.',
    visits: 'Visits a week',
    price: 'Average visit price',
    missed: 'Missed visits a week',
    loss: 'Missed visits cost you about',
    perMonth: 'a month',
    numbersAnswer: (v, p, m) => `About ${v} visits a week at ${p}, ${m} missed`,
    summary: (parts, total, days) => `Here is your system: ${parts}. ${total} once, ready in ${days} working days.`,
    lossLine: (loss) => `Right now missed visits cost you about ${loss} a month.`,
    payback: (n) => (n <= 1 ? 'If the system saves those visits, it pays for itself within a month.' : `If the system saves those visits, it pays for itself in about ${n} months.`),
    offer: 'Want Boris to look at it? I drafted a message for you. Change anything you like and tell us how to reach you.',
    draft: (d) =>
      [
        `Hi Boris. Our business: ${d.biz.toLowerCase()}${d.visits ? `, about ${d.visits} visits a week` : ''}.`,
        d.pains.length ? `What slows us down: ${d.pains.map((p) => p.toLowerCase()).join('; ')}.` : '',
        d.parts.length ? `We would like to talk about ${list(d.parts, 'and')}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    messageLabel: 'Your message',
    name: 'Your name',
    reach: 'How should we reach you?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Email', call: 'Phone call' },
    contactPh: { whatsapp: 'Your WhatsApp number', telegram: 'Your @username or number', email: 'you@company.com', call: 'Your phone number' },
    timeLabel: 'Best time',
    times: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', any: 'Any time' },
    send: 'Send to Boris',
    sending: 'Sending…',
    contactError: 'Add a number, username or email so we can reply.',
    sentTitle: 'Sent. Your blueprint is with Boris.',
    channelIn: { whatsapp: 'on WhatsApp', telegram: 'on Telegram', email: 'by email', call: 'by phone' },
    sentBody: (ch) => `He replies ${ch} within a working day with a plan and a fixed price.`,
    sentFaster: 'Want it faster? Write on WhatsApp',
    failTitle: 'Send it in one tap instead',
    failBody: 'The message did not go through from here. Send the same text on WhatsApp or Telegram.',
    whatsapp: 'Send on WhatsApp',
    telegram: 'Send on Telegram',
    copied: 'Your message is copied. Paste it into the Telegram chat that just opened.',
    next: 'Continue',
    back: 'Back',
    build: 'Build my blueprint',
    again: 'Start over',
    close: 'Close',
    partsLabel: 'Parts',
    total: 'One-time price',
    time: 'Build time',
    days: 'working days',
    lossNow: 'Missed visits now',
    askLabel: 'Describe your business and what you need',
    askPh: 'For example: a dental clinic, patients forget visits and we answer WhatsApp all evening',
    askSend: 'Send',
    orPick: 'Or pick your field',
    estimate: (total, days) => `Estimate: ${total} · ${days} working days`,
    plusCustom: 'plus a custom part, priced on a call',
    toBoris: 'Send this to Boris',
    talkLimit: 'That is plenty for a first look. Send it to Boris and he will go through the rest with you.',
    local: {
      needMore: 'Tell me a little more: what kind of business is it, and what takes the most time or loses the most clients today?',
      lead: (biz) => (biz ? `${biz}, got it.` : 'Got it.'),
      start: 'From what you wrote, we would build',
      why: {
        website: 'a website that takes bookings and leads by itself',
        booking: 'online booking with reminders that cut no-shows',
        crm: 'a CRM that keeps every client and request in one place',
        bots: 'a WhatsApp and Telegram bot that answers and confirms visits while you are busy',
        portal: 'a client portal where clients see progress without calling',
        finance: 'finance that counts payments, commissions and stock for you',
      },
      custom: 'What goes beyond these we shape as a custom system on a call.',
      next: 'Add details if you like, or send this to Boris and he will come back with a plan and a fixed price.',
      chips: ['We also take payments', 'We get a lot of WhatsApp messages', 'We have no website yet'],
    },
    briefLocal: (words) => `Hi Boris. ${words}`,
  },
  ru: {
    launcher: 'Ваша система за 60 с',
    cardTitle: 'Не знаете, что вам нужно?',
    cardBody: 'Расскажите своими словами, что нужно вашему бизнесу, посмотрите свою систему с ценой и оставьте Борису сообщение прямо здесь.',
    cardButton: 'Собрать схему',
    title: 'Схема системы',
    assistant: 'BryTech',
    live: 'Схема в реальном времени',
    liveEmpty: 'Модули загораются по мере ответов',
    hello: 'Здравствуйте. Расскажите своими словами, что происходит в вашем бизнесе и что хотелось бы исправить, а я набросаю систему, которая подойдёт. Или выберите сферу ниже, и я задам вопросы.',
    biz: {
      clinic: 'Медицинская или стоматологическая клиника',
      beauty: 'Салон красоты или спа',
      fitness: 'Фитнес или йога-студия',
      auto: 'Автосервис',
      law: 'Юридическая или консалтинговая фирма',
      school: 'Школа или репетиторство',
      other: 'Что-то другое',
    },
    otherPh: 'Напишите, какой у вас бизнес',
    q2: (biz) => `${biz}, отлично. Что сейчас тормозит бизнес? Выберите всё, что подходит.`,
    suggested: 'Советуем',
    pains: {
      missed: 'Сообщения слишком долго ждут ответа',
      noshow: 'Клиенты забывают о визитах',
      phone: 'Запись только по телефону',
      twice: 'Одни и те же данные вводятся дважды',
      numbers: 'Никто не знает, сколько пришло сегодня',
      updates: 'Клиенты постоянно звонят узнать статус',
    },
    noPains: 'Ничего особенного, покажите основу',
    q3: 'Последний вопрос: ваши цифры, примерно. Подвигайте ползунки.',
    visits: 'Визитов в неделю',
    price: 'Средний чек',
    missed: 'Пропущенных визитов в неделю',
    loss: 'Пропущенные визиты стоят вам около',
    perMonth: 'в месяц',
    numbersAnswer: (v, p, m) => `Около ${v} визитов в неделю, средний чек ${p}, пропусков ${m}`,
    summary: (parts, total, days) => `Вот ваша система: ${parts}. ${total} один раз, готово за ${days} рабочих дней.`,
    lossLine: (loss) => `Сейчас пропущенные визиты стоят вам около ${loss} в месяц.`,
    payback: (n) => (n <= 1 ? 'Если система сохранит эти визиты, она окупится за месяц.' : `Если система сохранит эти визиты, она окупится примерно за ${n} мес.`),
    offer: 'Показать это Борису? Я набросал сообщение за вас. Измените что угодно и напишите, как с вами связаться.',
    draft: (d) =>
      [
        `Здравствуйте, Борис! Наш бизнес: ${d.biz.toLowerCase()}${d.visits ? `, около ${d.visits} визитов в неделю` : ''}.`,
        d.pains.length ? `Что нам мешает: ${d.pains.map((p) => p.toLowerCase()).join('; ')}.` : '',
        d.parts.length ? `Хотим обсудить: ${list(d.parts, 'и')}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    messageLabel: 'Ваше сообщение',
    name: 'Ваше имя',
    reach: 'Как с вами связаться?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Почта', call: 'Звонок' },
    contactPh: { whatsapp: 'Ваш номер в WhatsApp', telegram: 'Ваш @username или номер', email: 'you@company.com', call: 'Ваш номер телефона' },
    timeLabel: 'Удобное время',
    times: { morning: 'Утро', afternoon: 'День', evening: 'Вечер', any: 'Любое' },
    send: 'Отправить Борису',
    sending: 'Отправляем…',
    contactError: 'Добавьте номер, username или почту, чтобы мы могли ответить.',
    sentTitle: 'Отправлено. Ваша схема у Бориса.',
    channelIn: { whatsapp: 'в WhatsApp', telegram: 'в Telegram', email: 'на почту', call: 'звонком' },
    sentBody: (ch) => `Он ответит ${ch} в течение рабочего дня с планом и фиксированной ценой.`,
    sentFaster: 'Хотите быстрее? Напишите в WhatsApp',
    failTitle: 'Отправьте в одно касание',
    failBody: 'Отсюда сообщение не ушло. Отправьте тот же текст в WhatsApp или Telegram.',
    whatsapp: 'Отправить в WhatsApp',
    telegram: 'Отправить в Telegram',
    copied: 'Сообщение скопировано. Вставьте его в чат Telegram, который только что открылся.',
    next: 'Дальше',
    back: 'Назад',
    build: 'Собрать схему',
    again: 'Начать заново',
    close: 'Закрыть',
    partsLabel: 'Модули',
    total: 'Разовая цена',
    time: 'Срок',
    days: 'рабочих дней',
    lossNow: 'Пропущенные визиты сейчас',
    askLabel: 'Опишите бизнес и что вам нужно',
    askPh: 'Например: стоматология, пациенты забывают о визитах, а мы весь вечер отвечаем в WhatsApp',
    askSend: 'Отправить',
    orPick: 'Или выберите сферу',
    estimate: (total, days) => `Оценка: ${total} · срок ${days} раб. дн.`,
    plusCustom: 'плюс индивидуальная часть, цена после звонка',
    toBoris: 'Отправить Борису',
    talkLimit: 'Для первого взгляда этого достаточно. Отправьте это Борису, остальное он обсудит с вами.',
    local: {
      needMore: 'Расскажите чуть подробнее: какой у вас бизнес и что сейчас отнимает больше всего времени или клиентов?',
      lead: (biz) => (biz ? `${biz}, понял.` : 'Понял.'),
      start: 'По вашему описанию мы бы сделали',
      why: {
        website: 'сайт, который сам принимает записи и заявки',
        booking: 'онлайн-запись с напоминаниями, которые сокращают неявки',
        crm: 'CRM, где все клиенты и заявки в одном месте',
        bots: 'бота в WhatsApp и Telegram, который отвечает и подтверждает визиты, пока вы заняты',
        portal: 'личный кабинет, где клиенты видят статус без звонков',
        finance: 'финансы, где оплаты, проценты сотрудникам и склад считаются сами',
      },
      custom: 'Всё, что выходит за эти модули, соберём как индивидуальную систему после звонка.',
      next: 'Добавьте детали, если хотите, или отправьте это Борису: он вернётся с планом и фиксированной ценой.',
      chips: ['Ещё принимаем оплаты', 'Нам много пишут в WhatsApp', 'Сайта пока нет'],
    },
    briefLocal: (words) => `Здравствуйте, Борис. ${words}`,
  },
  uk: {
    launcher: 'Ваша система за 60 с',
    cardTitle: 'Не знаєте, що вам потрібно?',
    cardBody: 'Розкажіть своїми словами, що потрібно вашому бізнесу, подивіться свою систему з ціною й залиште Борису повідомлення просто тут.',
    cardButton: 'Зібрати схему',
    title: 'Схема системи',
    assistant: 'BryTech',
    live: 'Схема в реальному часі',
    liveEmpty: 'Модулі засвічуються в міру відповідей',
    hello: 'Вітаю. Розкажіть своїми словами, що відбувається у вашому бізнесі й що хотілося б виправити, а я накидаю систему, яка підійде. Або оберіть сферу нижче, і я поставлю запитання.',
    biz: {
      clinic: 'Медична або стоматологічна клініка',
      beauty: 'Салон краси або спа',
      fitness: 'Фітнес або йога-студія',
      auto: 'Автосервіс',
      law: 'Юридична або консалтингова фірма',
      school: 'Школа або репетиторство',
      other: 'Щось інше',
    },
    otherPh: 'Напишіть, який у вас бізнес',
    q2: (biz) => `${biz}, чудово. Що зараз гальмує бізнес? Оберіть усе, що підходить.`,
    suggested: 'Радимо',
    pains: {
      missed: 'Повідомлення надто довго чекають на відповідь',
      noshow: 'Клієнти забувають про візити',
      phone: 'Запис лише телефоном',
      twice: 'Ті самі дані вводяться двічі',
      numbers: 'Ніхто не знає, скільки надійшло сьогодні',
      updates: 'Клієнти постійно телефонують дізнатися статус',
    },
    noPains: 'Нічого особливого, покажіть основу',
    q3: 'Останнє запитання: ваші цифри, приблизно. Посуньте повзунки.',
    visits: 'Візитів на тиждень',
    price: 'Середній чек',
    missed: 'Пропущених візитів на тиждень',
    loss: 'Пропущені візити коштують вам близько',
    perMonth: 'на місяць',
    numbersAnswer: (v, p, m) => `Близько ${v} візитів на тиждень, середній чек ${p}, пропусків ${m}`,
    summary: (parts, total, days) => `Ось ваша система: ${parts}. ${total} один раз, готово за ${days} робочих днів.`,
    lossLine: (loss) => `Зараз пропущені візити коштують вам близько ${loss} на місяць.`,
    payback: (n) => (n <= 1 ? 'Якщо система збереже ці візити, вона окупиться за місяць.' : `Якщо система збереже ці візити, вона окупиться приблизно за ${n} міс.`),
    offer: 'Показати це Борису? Я накидав повідомлення за вас. Змініть що завгодно й напишіть, як з вами зв’язатися.',
    draft: (d) =>
      [
        `Вітаю, Борисе! Наш бізнес: ${d.biz.toLowerCase()}${d.visits ? `, близько ${d.visits} візитів на тиждень` : ''}.`,
        d.pains.length ? `Що нам заважає: ${d.pains.map((p) => p.toLowerCase()).join('; ')}.` : '',
        d.parts.length ? `Хочемо обговорити: ${list(d.parts, 'і')}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    messageLabel: 'Ваше повідомлення',
    name: 'Ваше ім’я',
    reach: 'Як з вами зв’язатися?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Пошта', call: 'Дзвінок' },
    contactPh: { whatsapp: 'Ваш номер у WhatsApp', telegram: 'Ваш @username або номер', email: 'you@company.com', call: 'Ваш номер телефону' },
    timeLabel: 'Зручний час',
    times: { morning: 'Ранок', afternoon: 'День', evening: 'Вечір', any: 'Будь-коли' },
    send: 'Надіслати Борису',
    sending: 'Надсилаємо…',
    contactError: 'Додайте номер, username або пошту, щоб ми могли відповісти.',
    sentTitle: 'Надіслано. Ваша схема в Бориса.',
    channelIn: { whatsapp: 'у WhatsApp', telegram: 'у Telegram', email: 'на пошту', call: 'дзвінком' },
    sentBody: (ch) => `Він відповість ${ch} протягом робочого дня з планом і фіксованою ціною.`,
    sentFaster: 'Хочете швидше? Напишіть у WhatsApp',
    failTitle: 'Надішліть в один дотик',
    failBody: 'Звідси повідомлення не пішло. Надішліть той самий текст у WhatsApp або Telegram.',
    whatsapp: 'Надіслати у WhatsApp',
    telegram: 'Надіслати у Telegram',
    copied: 'Повідомлення скопійовано. Вставте його в чат Telegram, який щойно відкрився.',
    next: 'Далі',
    back: 'Назад',
    build: 'Зібрати схему',
    again: 'Почати знову',
    close: 'Закрити',
    partsLabel: 'Модулі',
    total: 'Разова ціна',
    time: 'Строк',
    days: 'робочих днів',
    lossNow: 'Пропущені візити зараз',
    askLabel: 'Опишіть бізнес і що вам потрібно',
    askPh: 'Наприклад: стоматологія, пацієнти забувають про візити, а ми весь вечір відповідаємо у WhatsApp',
    askSend: 'Надіслати',
    orPick: 'Або оберіть сферу',
    estimate: (total, days) => `Оцінка: ${total} · термін ${days} роб. дн.`,
    plusCustom: 'плюс індивідуальна частина, ціна після дзвінка',
    toBoris: 'Надіслати Борису',
    talkLimit: 'Для першого погляду цього достатньо. Надішліть це Борису, решту він обговорить з вами.',
    local: {
      needMore: 'Розкажіть трохи докладніше: який у вас бізнес і що зараз забирає найбільше часу або клієнтів?',
      lead: (biz) => (biz ? `${biz}, зрозумів.` : 'Зрозумів.'),
      start: 'За вашим описом ми б зробили',
      why: {
        website: 'сайт, який сам приймає записи й заявки',
        booking: 'онлайн-запис із нагадуваннями, що скорочують неявки',
        crm: 'CRM, де всі клієнти й заявки в одному місці',
        bots: 'бота у WhatsApp і Telegram, який відповідає й підтверджує візити, поки ви зайняті',
        portal: 'особистий кабінет, де клієнти бачать статус без дзвінків',
        finance: 'фінанси, де оплати, відсотки працівникам і склад рахуються самі',
      },
      custom: 'Усе, що виходить за ці модулі, зберемо як індивідуальну систему після дзвінка.',
      next: 'Додайте деталі, якщо хочете, або надішліть це Борису: він повернеться з планом і фіксованою ціною.',
      chips: ['Ще приймаємо оплати', 'Нам багато пишуть у WhatsApp', 'Сайту поки немає'],
    },
    briefLocal: (words) => `Вітаю, Борисе. ${words}`,
  },
  he: {
    launcher: 'המערכת שלכם ב־60 שניות',
    cardTitle: 'לא בטוחים מה אתם צריכים?',
    cardBody: 'ספרו במילים שלכם מה העסק צריך, ראו את המערכת שלכם עם מחיר והשאירו לבוריס הודעה כאן באתר.',
    cardButton: 'לבנות את השרטוט',
    title: 'שרטוט המערכת',
    assistant: 'BryTech',
    live: 'שרטוט חי',
    liveEmpty: 'הרכיבים נדלקים תוך כדי התשובות',
    hello: 'שלום. ספרו במילים שלכם מה קורה בעסק ומה הייתם רוצים לתקן, ואשרטט את המערכת שמתאימה. או בחרו תחום למטה ואשאל את השאלות.',
    biz: {
      clinic: 'קליניקה רפואית או מרפאת שיניים',
      beauty: 'מספרה, סלון יופי או ספא',
      fitness: 'סטודיו לכושר או ליוגה',
      auto: 'מוסך',
      law: 'משרד עורכי דין או ייעוץ',
      school: 'בית ספר או שיעורים פרטיים',
      other: 'משהו אחר',
    },
    otherPh: 'כתבו איזה עסק יש לכם',
    q2: (biz) => `${biz}, מצוין. מה מאט את העסק היום? בחרו את כל מה שמתאים.`,
    suggested: 'מומלץ',
    pains: {
      missed: 'הודעות מחכות יותר מדי לתשובה',
      noshow: 'לקוחות שוכחים את התור',
      phone: 'קובעים תורים רק בטלפון',
      twice: 'אותם נתונים מוקלדים פעמיים',
      numbers: 'אף אחד לא יודע כמה נכנס היום',
      updates: 'לקוחות מתקשרים כל הזמן לשאול מה המצב',
    },
    noPains: 'שום דבר מיוחד, תראו לי את הבסיס',
    q3: 'שאלה אחרונה: המספרים שלכם, בערך. הזיזו את המחוונים.',
    visits: 'ביקורים בשבוע',
    price: 'מחיר ממוצע לביקור',
    missed: 'ביקורים שהוחמצו בשבוע',
    loss: 'ביקורים שהוחמצו עולים לכם בערך',
    perMonth: 'בחודש',
    numbersAnswer: (v, p, m) => `בערך ${v} ביקורים בשבוע, ממוצע ${p}, ${m} מוחמצים`,
    summary: (parts, total, days) => `זו המערכת שלכם: ${parts}. ${total} חד-פעמי, מוכנה תוך ${days} ימי עבודה.`,
    lossLine: (loss) => `כרגע ביקורים מוחמצים עולים לכם בערך ${loss} בחודש.`,
    payback: (n) => (n <= 1 ? 'אם המערכת תציל את הביקורים האלה, היא מחזירה את עצמה תוך חודש.' : `אם המערכת תציל את הביקורים האלה, היא מחזירה את עצמה תוך כ־${n} חודשים.`),
    offer: 'להראות את זה לבוריס? ניסחתי בשבילכם הודעה. שנו מה שתרצו וכתבו איך לחזור אליכם.',
    draft: (d) =>
      [
        `שלום בוריס. העסק שלנו: ${d.biz}${d.visits ? `, בערך ${d.visits} ביקורים בשבוע` : ''}.`,
        d.pains.length ? `מה שמאט אותנו: ${d.pains.join('; ')}.` : '',
        d.parts.length ? `נשמח לדבר על ${listHe(d.parts)}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    messageLabel: 'ההודעה שלכם',
    name: 'השם שלכם',
    reach: 'איך לחזור אליכם?',
    channels: { whatsapp: 'וואטסאפ', telegram: 'טלגרם', email: 'מייל', call: 'שיחת טלפון' },
    contactPh: { whatsapp: 'המספר שלכם בוואטסאפ', telegram: 'ה־@username או המספר שלכם', email: 'you@company.com', call: 'מספר הטלפון שלכם' },
    timeLabel: 'זמן נוח',
    times: { morning: 'בוקר', afternoon: 'צהריים', evening: 'ערב', any: 'כל זמן' },
    send: 'לשלוח לבוריס',
    sending: 'שולחים…',
    contactError: 'הוסיפו מספר, שם משתמש או מייל כדי שנוכל לחזור אליכם.',
    sentTitle: 'נשלח. השרטוט שלכם אצל בוריס.',
    channelIn: { whatsapp: 'בוואטסאפ', telegram: 'בטלגרם', email: 'במייל', call: 'בטלפון' },
    sentBody: (ch) => `הוא יחזור אליכם ${ch} תוך יום עבודה עם תוכנית ומחיר קבוע.`,
    sentFaster: 'רוצים מהר יותר? כתבו בוואטסאפ',
    failTitle: 'שלחו בלחיצה אחת',
    failBody: 'ההודעה לא נשלחה מכאן. שלחו את אותו טקסט בוואטסאפ או בטלגרם.',
    whatsapp: 'לשלוח בוואטסאפ',
    telegram: 'לשלוח בטלגרם',
    copied: "ההודעה הועתקה. הדביקו אותה בצ'אט הטלגרם שנפתח.",
    next: 'המשך',
    back: 'חזרה',
    build: 'לבנות את השרטוט',
    again: 'להתחיל מחדש',
    close: 'סגירה',
    partsLabel: 'רכיבים',
    total: 'מחיר חד-פעמי',
    time: 'זמן בנייה',
    days: 'ימי עבודה',
    lossNow: 'ביקורים מוחמצים כרגע',
    askLabel: 'תארו את העסק ומה אתם צריכים',
    askPh: 'לדוגמה: מרפאת שיניים, מטופלים שוכחים תורים ואנחנו עונים בוואטסאפ כל הערב',
    askSend: 'שליחה',
    orPick: 'או בחרו תחום',
    estimate: (total, days) => `הערכה: ${total} · ${days} ימי עבודה`,
    plusCustom: 'ועוד חלק בהתאמה אישית, מחיר אחרי שיחה',
    toBoris: 'לשלוח לבוריס',
    talkLimit: 'זה מספיק למבט ראשון. שלחו את זה לבוריס והוא יעבור איתכם על השאר.',
    local: {
      needMore: 'ספרו עוד קצת: איזה עסק זה, ומה לוקח היום הכי הרבה זמן או מאבד הכי הרבה לקוחות?',
      lead: (biz) => (biz ? `${biz}, הבנתי.` : 'הבנתי.'),
      start: 'לפי מה שכתבתם, היינו בונים',
      why: {
        website: 'אתר שמקבל תורים ופניות בעצמו',
        booking: 'זימון תורים אונליין עם תזכורות שמצמצמות אי־הגעות',
        crm: 'CRM שבו כל הלקוחות והפניות במקום אחד',
        bots: 'בוט בוואטסאפ ובטלגרם שעונה ומאשר תורים כשאתם עסוקים',
        portal: 'פורטל לקוחות שבו רואים סטטוס בלי להתקשר',
        finance: 'מערכת כספים שמחשבת תשלומים, עמלות ומלאי בשבילכם',
      },
      custom: 'מה שמעבר לחלקים האלה נתכנן כמערכת בהתאמה אישית אחרי שיחה.',
      next: 'הוסיפו פרטים אם תרצו, או שלחו את זה לבוריס והוא יחזור עם תוכנית ומחיר קבוע.',
      chips: ['אנחנו גם גובים תשלומים', 'מקבלים המון הודעות בוואטסאפ', 'אין לנו אתר עדיין'],
    },
    briefLocal: (words) => `שלום בוריס. ${words}`,
  },
};
