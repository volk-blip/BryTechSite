import type { Language } from '../../i18n/translations';

export type ChannelId = 'whatsapp' | 'telegram' | 'email' | 'call';
export type TimeId = 'morning' | 'afternoon' | 'evening' | 'any';

export interface DraftInput {
  biz: string;
  pains: string[];
  parts: string[];
  /** the visitor's own figures, each with its label */
  numbers: string[];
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
  otherPh: string;
  q2: (biz: string) => string;
  noPains: string;
  q3: string;
  loss: string;
  perMonth: string;
  summary: (parts: string) => string;
  lossLine: (loss: string) => string;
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
  time: string;
  days: string;
  lossNow: string;
  askLabel: string;
  askSend: string;
  talkLimit: string;
  local: LocalCopy;
  briefLocal: (words: string) => string;
  heroA: string;
  heroB: string;
  heroSub: string;
  orTell: string;
  common: string;
  greet: string;
  askLine: string;
  orWhatsapp: string;
  toForm: string;
  direct: string;
  directHint: string;
  example: string;
  saw: string;
  askEx: string[];
  bizLine: (x: string) => string;
  painLine: (x: string) => string;
  numLine: (x: string) => string;
  partLine: (x: string) => string;
}

const list = (xs: string[], and: string) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
/** Hebrew "and" is a prefix: ובוטים, and ו־CRM before a Latin word */
const listHe = (xs: string[]) => {
  if (xs.length < 2) return xs.join('');
  const last = xs[xs.length - 1];
  return `${xs.slice(0, -1).join(', ')} ${/^[A-Za-z]/.test(last) ? 'ו־' : 'ו'}${last}`;
};

/** The message the visitor sends, written from the answers; it always asks for a quote. */
const draftOf = (t: BlueprintCopy, d: DraftInput, join: (xs: string[]) => string) =>
  [
    t.greet,
    d.biz ? t.bizLine(d.biz) : '',
    d.pains.length ? t.painLine(d.pains.join('; ')) : '',
    d.numbers.length ? t.numLine(d.numbers.join(', ')) : '',
    d.parts.length ? t.partLine(join(d.parts)) : '',
    t.askLine,
  ]
    .filter(Boolean)
    .join(' ');

export const BLUEPRINT: Record<Language, BlueprintCopy> = {
  en: {
    launcher: 'Build your system in 60 s',
    cardTitle: 'What could run by itself in your business?',
    cardBody: 'Pick your field, answer two short questions and watch your system come together. Then send us one message and we come back with a quote made for you.',
    cardButton: 'Build my system',
    title: 'Your system',
    assistant: 'BryTech',
    live: 'Live blueprint',
    liveEmpty: 'Your system builds itself here as you answer',
    hello: 'Hi. Tell us in your own words what is going on in your business and what you would like to fix, and we will sketch the system that fits.',
    otherPh: 'What kind of business is it?',
    q2: (biz) => `${biz}, we know the field. What sounds familiar? Pick everything that fits.`,
    noPains: 'I just want to see what is possible',
    q3: 'Now your numbers, roughly. We started from what is reasonable for your field, so move them to your own.',
    loss: 'That comes to about',
    perMonth: 'a month slipping away',
    summary: (parts) => `This is the system we would start with: ${parts}.`,
    lossLine: (loss) => `By your numbers, about ${loss} a month is slipping away. That is where we would begin.`,
    offer: 'One step left. Your message is already written: add how to reach you and send it. We come back with a quote made for your business.',
    draft: (d) => draftOf(BLUEPRINT.en, d, (xs) => list(xs, 'and')),
    messageLabel: 'Your message',
    name: 'Your name',
    reach: 'How should we reach you?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Email', call: 'Phone call' },
    contactPh: { whatsapp: 'Your WhatsApp number', telegram: 'Your @username or number', email: 'you@company.com', call: 'Your phone number' },
    timeLabel: 'Best time',
    times: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', any: 'Any time' },
    send: 'Send and get a quote',
    sending: 'Sending…',
    contactError: 'Add a number, username or email so we can reply.',
    sentTitle: 'Sent. Your message is with us.',
    channelIn: { whatsapp: 'on WhatsApp', telegram: 'on Telegram', email: 'by email', call: 'by phone' },
    sentBody: (ch) => `We will reply ${ch} within a working day with a plan and a quote made for your business.`,
    sentFaster: 'Want it faster? Continue on WhatsApp',
    failTitle: 'Send it in one tap instead',
    failBody: 'The message did not go through from here. Send the same text on WhatsApp or Telegram.',
    whatsapp: 'Send on WhatsApp',
    telegram: 'Send on Telegram',
    copied: 'Your message is copied. Paste it into the Telegram chat that just opened.',
    next: 'Continue',
    back: 'Back',
    build: 'Show me my system',
    again: 'Start over',
    close: 'Close',
    partsLabel: 'Parts',
    time: 'Build time',
    days: 'working days',
    lossNow: 'Slipping away now',
    askLabel: 'Describe your business and what you need',
    askSend: 'Send',
    talkLimit: 'That is plenty for a first look. Send it to us and we will go through the rest with you.',
    heroA: 'Let’s build a system',
    heroB: 'that works while you do',
    heroSub: 'Pick your field. Two short questions, and you send us one message to get a quote made for you.',
    orTell: 'Or tell us in your own words',
    askEx: ['A dental clinic. Patients forget visits and we answer WhatsApp all evening', 'I run a garage and customers call all day to ask if the car is ready', 'A Pilates studio, sign-up is still in a WhatsApp group'],
    common: 'Common',
    greet: 'Hello BryTech.',
    bizLine: (b) => `Our business: ${b}.`,
    painLine: (p) => `What we would like to fix: ${p}.`,
    numLine: (n) => `Roughly, ${n}.`,
    partLine: (p) => `We would like to talk about ${p}.`,
    askLine: 'Please send us a quote.',
    orWhatsapp: 'Or send it on WhatsApp',
    toForm: 'Send this and get a quote',
    direct: 'Send a message now',
    directHint: 'Prefer to talk? Send a message at any step.',
    example: 'How it could look',
    saw: 'You see',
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
      custom: 'What goes beyond these we shape as a custom system with you.',
      next: 'Add details if you like, or send us the message and we will come back with a plan and a quote.',
      chips: ['We also take payments', 'We get a lot of WhatsApp messages', 'We have no website yet'],
    },
    briefLocal: (words) => `Hello BryTech. ${words}`,
  },
  ru: {
    launcher: 'Соберите систему за 60 с',
    cardTitle: 'Что в вашем бизнесе может работать само?',
    cardBody: 'Выберите сферу, ответьте на два коротких вопроса и посмотрите, как складывается ваша система. Потом отправьте нам одно сообщение, и мы вернёмся с предложением именно для вас.',
    cardButton: 'Собрать мою систему',
    title: 'Ваша система',
    assistant: 'BryTech',
    live: 'Живая схема',
    liveEmpty: 'Ваша система собирается здесь по мере ответов',
    hello: 'Здравствуйте. Расскажите своими словами, что происходит в вашем бизнесе и что хотелось бы исправить, а мы набросаем систему, которая подойдёт.',
    otherPh: 'Какой у вас бизнес?',
    q2: (biz) => `${biz}, эта сфера нам знакома. Что похоже на вас? Отметьте всё, что подходит.`,
    noPains: 'Просто хочу увидеть, что возможно',
    q3: 'Теперь ваши цифры, примерно. Мы начали с разумных для вашей сферы, подвиньте их под себя.',
    loss: 'Это примерно',
    perMonth: 'в месяц мимо кассы',
    summary: (parts) => `Вот система, с которой мы бы начали: ${parts}.`,
    lossLine: (loss) => `По вашим цифрам, около ${loss} в месяц проходит мимо. С этого мы бы и начали.`,
    offer: 'Остался один шаг. Сообщение уже написано: добавьте, как с вами связаться, и отправьте. Мы вернёмся с предложением для вашего бизнеса.',
    draft: (d) => draftOf(BLUEPRINT.ru, d, (xs) => list(xs, 'и')),
    messageLabel: 'Ваше сообщение',
    name: 'Ваше имя',
    reach: 'Как с вами связаться?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Почта', call: 'Звонок' },
    contactPh: { whatsapp: 'Ваш номер в WhatsApp', telegram: 'Ваш @username или номер', email: 'you@company.com', call: 'Ваш номер телефона' },
    timeLabel: 'Удобное время',
    times: { morning: 'Утро', afternoon: 'День', evening: 'Вечер', any: 'Любое' },
    send: 'Отправить и получить предложение',
    sending: 'Отправляем…',
    contactError: 'Добавьте номер, username или почту, чтобы мы могли ответить.',
    sentTitle: 'Отправлено. Ваше сообщение у нас.',
    channelIn: { whatsapp: 'в WhatsApp', telegram: 'в Telegram', email: 'на почту', call: 'звонком' },
    sentBody: (ch) => `Мы ответим ${ch} в течение рабочего дня с планом и предложением для вашего бизнеса.`,
    sentFaster: 'Хотите быстрее? Продолжим в WhatsApp',
    failTitle: 'Отправьте в одно касание',
    failBody: 'Отсюда сообщение не ушло. Отправьте тот же текст в WhatsApp или Telegram.',
    whatsapp: 'Отправить в WhatsApp',
    telegram: 'Отправить в Telegram',
    copied: 'Сообщение скопировано. Вставьте его в чат Telegram, который только что открылся.',
    next: 'Дальше',
    back: 'Назад',
    build: 'Показать мою систему',
    again: 'Начать заново',
    close: 'Закрыть',
    partsLabel: 'Модули',
    time: 'Срок',
    days: 'рабочих дней',
    lossNow: 'Сейчас проходит мимо',
    askLabel: 'Опишите бизнес и что вам нужно',
    askSend: 'Отправить',
    talkLimit: 'Для первого взгляда этого достаточно. Отправьте нам сообщение, остальное обсудим вместе.',
    heroA: 'Соберём систему,',
    heroB: 'которая работает вместе с вами',
    heroSub: 'Выберите сферу. Два коротких вопроса, и вы отправляете нам одно сообщение, чтобы получить предложение именно для вас.',
    orTell: 'Или расскажите своими словами',
    askEx: ['Стоматология: пациенты забывают о визитах, весь вечер сидим в WhatsApp', 'У меня автосервис, весь день звонят узнать, готова ли машина', 'Студия пилатеса, запись до сих пор в группе WhatsApp'],
    common: 'Часто',
    greet: 'Здравствуйте, BryTech!',
    bizLine: (b) => `Наш бизнес: ${b}.`,
    painLine: (p) => `Что хотим исправить: ${p}.`,
    numLine: (n) => `Примерные цифры: ${n}.`,
    partLine: (p) => `Хотим обсудить: ${p}.`,
    askLine: 'Пришлите нам, пожалуйста, предложение.',
    orWhatsapp: 'Или отправьте в WhatsApp',
    toForm: 'Отправить и получить предложение',
    direct: 'Написать нам сейчас',
    directHint: 'Удобнее сразу поговорить? Напишите на любом шаге.',
    example: 'Как это может выглядеть',
    saw: 'Вы видите',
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
      custom: 'Всё, что выходит за эти модули, соберём с вами как индивидуальную систему.',
      next: 'Добавьте детали, если хотите, или отправьте нам сообщение: мы вернёмся с планом и предложением.',
      chips: ['Ещё принимаем оплаты', 'Нам много пишут в WhatsApp', 'Сайта пока нет'],
    },
    briefLocal: (words) => `Здравствуйте, BryTech! ${words}`,
  },
  uk: {
    launcher: 'Зберіть систему за 60 с',
    cardTitle: 'Що у вашому бізнесі може працювати саме?',
    cardBody: 'Оберіть сферу, дайте відповідь на два короткі запитання й подивіться, як складається ваша система. Потім надішліть нам одне повідомлення, і ми повернемося з пропозицією саме для вас.',
    cardButton: 'Зібрати мою систему',
    title: 'Ваша система',
    assistant: 'BryTech',
    live: 'Жива схема',
    liveEmpty: 'Ваша система збирається тут у міру відповідей',
    hello: 'Вітаємо. Розкажіть своїми словами, що відбувається у вашому бізнесі й що хотілося б виправити, а ми накидаємо систему, яка підійде.',
    otherPh: 'Який у вас бізнес?',
    q2: (biz) => `${biz}, ця сфера нам знайома. Що схоже на вас? Позначте все, що підходить.`,
    noPains: 'Просто хочу побачити, що можливо',
    q3: 'Тепер ваші цифри, приблизно. Ми почали з розумних для вашої сфери, посуньте їх під себе.',
    loss: 'Це приблизно',
    perMonth: 'на місяць повз касу',
    summary: (parts) => `Ось система, з якої ми б почали: ${parts}.`,
    lossLine: (loss) => `За вашими цифрами, близько ${loss} на місяць проходить повз. З цього ми б і почали.`,
    offer: 'Лишився один крок. Повідомлення вже написане: додайте, як з вами зв’язатися, і надішліть. Ми повернемося з пропозицією для вашого бізнесу.',
    draft: (d) => draftOf(BLUEPRINT.uk, d, (xs) => list(xs, 'і')),
    messageLabel: 'Ваше повідомлення',
    name: 'Ваше ім’я',
    reach: 'Як з вами зв’язатися?',
    channels: { whatsapp: 'WhatsApp', telegram: 'Telegram', email: 'Пошта', call: 'Дзвінок' },
    contactPh: { whatsapp: 'Ваш номер у WhatsApp', telegram: 'Ваш @username або номер', email: 'you@company.com', call: 'Ваш номер телефону' },
    timeLabel: 'Зручний час',
    times: { morning: 'Ранок', afternoon: 'День', evening: 'Вечір', any: 'Будь-коли' },
    send: 'Надіслати й отримати пропозицію',
    sending: 'Надсилаємо…',
    contactError: 'Додайте номер, username або пошту, щоб ми могли відповісти.',
    sentTitle: 'Надіслано. Ваше повідомлення в нас.',
    channelIn: { whatsapp: 'у WhatsApp', telegram: 'у Telegram', email: 'на пошту', call: 'дзвінком' },
    sentBody: (ch) => `Ми відповімо ${ch} протягом робочого дня з планом і пропозицією для вашого бізнесу.`,
    sentFaster: 'Хочете швидше? Продовжимо у WhatsApp',
    failTitle: 'Надішліть в один дотик',
    failBody: 'Звідси повідомлення не пішло. Надішліть той самий текст у WhatsApp або Telegram.',
    whatsapp: 'Надіслати у WhatsApp',
    telegram: 'Надіслати у Telegram',
    copied: 'Повідомлення скопійовано. Вставте його в чат Telegram, який щойно відкрився.',
    next: 'Далі',
    back: 'Назад',
    build: 'Показати мою систему',
    again: 'Почати знову',
    close: 'Закрити',
    partsLabel: 'Модулі',
    time: 'Строк',
    days: 'робочих днів',
    lossNow: 'Зараз проходить повз',
    askLabel: 'Опишіть бізнес і що вам потрібно',
    askSend: 'Надіслати',
    talkLimit: 'Для першого погляду цього достатньо. Надішліть нам повідомлення, решту обговоримо разом.',
    heroA: 'Зберемо систему,',
    heroB: 'яка працює разом з вами',
    heroSub: 'Оберіть сферу. Два короткі запитання, і ви надсилаєте нам одне повідомлення, щоб отримати пропозицію саме для вас.',
    orTell: 'Або розкажіть своїми словами',
    askEx: ['Стоматологія: пацієнти забувають про візити, увесь вечір у WhatsApp', 'У мене автосервіс, увесь день дзвонять дізнатися, чи готова машина', 'Студія пілатесу, запис досі у групі WhatsApp'],
    common: 'Часто',
    greet: 'Вітаю, BryTech!',
    bizLine: (b) => `Наш бізнес: ${b}.`,
    painLine: (p) => `Що хочемо виправити: ${p}.`,
    numLine: (n) => `Приблизні цифри: ${n}.`,
    partLine: (p) => `Хочемо обговорити: ${p}.`,
    askLine: 'Надішліть нам, будь ласка, пропозицію.',
    orWhatsapp: 'Або надішліть у WhatsApp',
    toForm: 'Надіслати й отримати пропозицію',
    direct: 'Написати нам зараз',
    directHint: 'Зручніше одразу поговорити? Напишіть на будь-якому кроці.',
    example: 'Як це може виглядати',
    saw: 'Ви бачите',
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
      custom: 'Усе, що виходить за ці модулі, зберемо з вами як індивідуальну систему.',
      next: 'Додайте деталі, якщо хочете, або надішліть нам повідомлення: ми повернемося з планом і пропозицією.',
      chips: ['Ще приймаємо оплати', 'Нам багато пишуть у WhatsApp', 'Сайту поки немає'],
    },
    briefLocal: (words) => `Вітаю, BryTech! ${words}`,
  },
  he: {
    launcher: 'בונים לכם מערכת ב־60 שניות',
    cardTitle: 'מה בעסק שלכם יכול לעבוד לבד?',
    cardBody: 'בחרו תחום, ענו על שתי שאלות קצרות וראו איך המערכת שלכם נבנית. אחר כך שלחו לנו הודעה אחת ונחזור עם הצעה שמותאמת לכם.',
    cardButton: 'לבנות את המערכת שלי',
    title: 'המערכת שלכם',
    assistant: 'BryTech',
    live: 'שרטוט חי',
    liveEmpty: 'המערכת שלכם נבנית כאן תוך כדי התשובות',
    hello: 'שלום. ספרו במילים שלכם מה קורה בעסק ומה הייתם רוצים לתקן, ונשרטט את המערכת שמתאימה.',
    otherPh: 'איזה עסק יש לכם?',
    q2: (biz) => `${biz}, תחום שאנחנו מכירים. מה נשמע לכם מוכר? סמנו את כל מה שמתאים.`,
    noPains: 'רק רוצה לראות מה אפשר',
    q3: 'עכשיו המספרים שלכם, בערך. התחלנו ממה שסביר בתחום, הזיזו למספרים שלכם.',
    loss: 'זה יוצא בערך',
    perMonth: 'בחודש שהולכים לאיבוד',
    summary: (parts) => `זו המערכת שהיינו מתחילים איתה: ${parts}.`,
    lossLine: (loss) => `לפי המספרים שלכם, בערך ${loss} בחודש הולכים לאיבוד. משם היינו מתחילים.`,
    offer: 'נשאר צעד אחד. ההודעה כבר כתובה: הוסיפו איך לחזור אליכם ושלחו. נחזור עם הצעה שמותאמת לעסק שלכם.',
    draft: (d) => draftOf(BLUEPRINT.he, d, listHe),
    messageLabel: 'ההודעה שלכם',
    name: 'השם שלכם',
    reach: 'איך לחזור אליכם?',
    channels: { whatsapp: 'וואטסאפ', telegram: 'טלגרם', email: 'מייל', call: 'שיחת טלפון' },
    contactPh: { whatsapp: 'המספר שלכם בוואטסאפ', telegram: 'ה־@username או המספר שלכם', email: 'you@company.com', call: 'מספר הטלפון שלכם' },
    timeLabel: 'זמן נוח',
    times: { morning: 'בוקר', afternoon: 'צהריים', evening: 'ערב', any: 'כל זמן' },
    send: 'לשלוח ולקבל הצעה',
    sending: 'שולחים…',
    contactError: 'הוסיפו מספר, שם משתמש או מייל כדי שנוכל לחזור אליכם.',
    sentTitle: 'נשלח. ההודעה שלכם אצלנו.',
    channelIn: { whatsapp: 'בוואטסאפ', telegram: 'בטלגרם', email: 'במייל', call: 'בטלפון' },
    sentBody: (ch) => `נחזור אליכם ${ch} תוך יום עבודה עם תוכנית והצעה שמותאמת לעסק שלכם.`,
    sentFaster: 'רוצים מהר יותר? נמשיך בוואטסאפ',
    failTitle: 'שלחו בלחיצה אחת',
    failBody: 'ההודעה לא נשלחה מכאן. שלחו את אותו טקסט בוואטסאפ או בטלגרם.',
    whatsapp: 'לשלוח בוואטסאפ',
    telegram: 'לשלוח בטלגרם',
    copied: "ההודעה הועתקה. הדביקו אותה בצ'אט הטלגרם שנפתח.",
    next: 'המשך',
    back: 'חזרה',
    build: 'להראות לי את המערכת',
    again: 'להתחיל מחדש',
    close: 'סגירה',
    partsLabel: 'רכיבים',
    time: 'זמן בנייה',
    days: 'ימי עבודה',
    lossNow: 'הולך לאיבוד עכשיו',
    askLabel: 'תארו את העסק ומה אתם צריכים',
    askSend: 'שליחה',
    talkLimit: 'זה מספיק למבט ראשון. שלחו לנו את ההודעה ונעבור יחד על השאר.',
    heroA: 'בואו נבנה מערכת',
    heroB: 'שעובדת בשביל העסק שלכם',
    heroSub: 'בחרו תחום. שתי שאלות קצרות, ואז שולחים לנו הודעה אחת ומקבלים הצעה שמותאמת לכם.',
    orTell: 'או ספרו במילים שלכם',
    askEx: ['מרפאת שיניים, מטופלים שוכחים תורים ואנחנו עונים בוואטסאפ כל הערב', 'יש לי מוסך וכל היום מתקשרים לשאול אם הרכב מוכן', 'סטודיו לפילאטיס, וההרשמה עדיין בקבוצת וואטסאפ'],
    common: 'נפוץ',
    greet: 'שלום BryTech.',
    bizLine: (b) => `העסק שלנו: ${b}.`,
    painLine: (p) => `מה שנרצה לתקן: ${p}.`,
    numLine: (n) => `המספרים בערך: ${n}.`,
    partLine: (p) => `נשמח לדבר על ${p}.`,
    askLine: 'נשמח לקבל הצעת מחיר.',
    orWhatsapp: 'או לשלוח בוואטסאפ',
    toForm: 'לשלוח ולקבל הצעה',
    direct: 'לשלוח הודעה עכשיו',
    directHint: 'מעדיפים לדבר? אפשר לשלוח הודעה בכל שלב.',
    example: 'ככה זה יכול להיראות',
    saw: 'אתם רואים',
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
      custom: 'מה שמעבר לחלקים האלה נתכנן יחד כמערכת בהתאמה אישית.',
      next: 'הוסיפו פרטים אם תרצו, או שלחו לנו את ההודעה ונחזור עם תוכנית והצעה.',
      chips: ['אנחנו גם גובים תשלומים', 'מקבלים המון הודעות בוואטסאפ', 'אין לנו אתר עדיין'],
    },
    briefLocal: (words) => `שלום BryTech. ${words}`,
  },
};
