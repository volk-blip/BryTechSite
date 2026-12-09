import type { Language } from '../../i18n/translations';

export type BizId = 'clinic' | 'beauty' | 'fitness' | 'auto' | 'law' | 'school' | 'other';
export type PainId = 'missed' | 'noshow' | 'phone' | 'twice' | 'numbers' | 'updates';

export interface BlueprintCopy {
  launcher: string;
  cardTitle: string;
  cardBody: string;
  cardButton: string;
  title: string;
  sub: string;
  step: string;
  of: string;
  q1: string;
  biz: Record<BizId, string>;
  q2: string;
  q2hint: string;
  pains: Record<PainId, string>;
  q3: string;
  q3hint: string;
  visits: string;
  price: string;
  missed: string;
  loss: string;
  perMonth: string;
  next: string;
  back: string;
  build: string;
  result: string;
  forBiz: string;
  partsLabel: string;
  partsHint: string;
  total: string;
  time: string;
  days: string;
  lossNow: string;
  payback: (n: number) => string;
  name: string;
  whatsapp: string;
  telegram: string;
  copied: string;
  reply: string;
  again: string;
  close: string;
  msgHello: string;
  msgBiz: string;
  msgPains: string;
  msgNumbers: string;
}

export const BLUEPRINT: Record<Language, BlueprintCopy> = {
  en: {
    launcher: 'Your system in 60 s',
    cardTitle: 'Not sure what you need?',
    cardBody: 'Answer four quick questions and get a blueprint of your system, with the price and what the gaps cost you now.',
    cardButton: 'Build your blueprint',
    title: 'Build your system blueprint',
    sub: 'Four quick questions. You get the parts, the price and what the gaps cost you today.',
    step: 'Step',
    of: 'of',
    q1: 'What kind of business do you run?',
    biz: {
      clinic: 'Medical or dental clinic',
      beauty: 'Beauty salon or spa',
      fitness: 'Fitness or yoga studio',
      auto: 'Auto service',
      law: 'Law firm or consultancy',
      school: 'School or tutoring',
      other: 'Something else',
    },
    q2: 'What slows your business down?',
    q2hint: 'Pick everything that fits',
    pains: {
      missed: 'Messages wait too long for a reply',
      noshow: 'Clients forget their visits',
      phone: 'Bookings come only by phone',
      twice: 'The same data is typed twice',
      numbers: 'Nobody knows what came in today',
      updates: 'Clients keep calling for updates',
    },
    q3: 'Your numbers, roughly',
    q3hint: 'Move the sliders. Nothing is sent until you press send.',
    visits: 'Visits a week',
    price: 'Average visit price',
    missed: 'Missed visits a week',
    loss: 'Missed visits cost you about',
    perMonth: 'a month',
    next: 'Next',
    back: 'Back',
    build: 'Build my blueprint',
    result: 'Your blueprint',
    forBiz: 'for',
    partsLabel: 'Parts',
    partsHint: 'Tap a part to add or remove it',
    total: 'One-time price',
    time: 'Build time',
    days: 'working days',
    lossNow: 'Missed visits today',
    payback: (n) =>
      n <= 1
        ? 'If the system saves those visits, it pays for itself within a month.'
        : `If the system saves those visits, it pays for itself in about ${n} months.`,
    name: 'Your name (optional)',
    whatsapp: 'Send on WhatsApp',
    telegram: 'Send on Telegram',
    copied: 'Your blueprint is copied. Paste it into the Telegram chat that just opened.',
    reply: 'We reply within a working day with a plan and a fixed price.',
    again: 'Start over',
    close: 'Close',
    msgHello: 'Hello BryTech, here is my system blueprint:',
    msgBiz: 'Business',
    msgPains: 'What slows us down',
    msgNumbers: 'Visits a week / average price / missed a week',
  },
  ru: {
    launcher: 'Ваша система за 60 с',
    cardTitle: 'Не знаете, что вам нужно?',
    cardBody: 'Ответьте на четыре коротких вопроса и получите схему системы с ценой и тем, во сколько вам обходятся пробелы сейчас.',
    cardButton: 'Собрать схему',
    title: 'Соберите схему своей системы',
    sub: 'Четыре коротких вопроса. Вы получите модули, цену и то, во сколько вам обходятся пробелы сегодня.',
    step: 'Шаг',
    of: 'из',
    q1: 'Какой у вас бизнес?',
    biz: {
      clinic: 'Медицинская или стоматологическая клиника',
      beauty: 'Салон красоты или спа',
      fitness: 'Фитнес или йога-студия',
      auto: 'Автосервис',
      law: 'Юридическая или консалтинговая фирма',
      school: 'Школа или репетиторство',
      other: 'Что-то другое',
    },
    q2: 'Что тормозит ваш бизнес?',
    q2hint: 'Выберите всё, что подходит',
    pains: {
      missed: 'Сообщения слишком долго ждут ответа',
      noshow: 'Клиенты забывают о визитах',
      phone: 'Запись только по телефону',
      twice: 'Одни и те же данные вводятся дважды',
      numbers: 'Никто не знает, сколько пришло сегодня',
      updates: 'Клиенты постоянно звонят узнать статус',
    },
    q3: 'Ваши цифры, примерно',
    q3hint: 'Двигайте ползунки. Ничего не отправляется, пока вы не нажмёте «Отправить».',
    visits: 'Визитов в неделю',
    price: 'Средний чек',
    missed: 'Пропущенных визитов в неделю',
    loss: 'Пропущенные визиты стоят вам около',
    perMonth: 'в месяц',
    next: 'Дальше',
    back: 'Назад',
    build: 'Собрать схему',
    result: 'Ваша схема',
    forBiz: 'для',
    partsLabel: 'Модули',
    partsHint: 'Нажмите на модуль, чтобы добавить или убрать его',
    total: 'Разовая цена',
    time: 'Срок',
    days: 'рабочих дней',
    lossNow: 'Пропущенные визиты сейчас',
    payback: (n) =>
      n <= 1
        ? 'Если система сохранит эти визиты, она окупится за месяц.'
        : `Если система сохранит эти визиты, она окупится примерно за ${n} мес.`,
    name: 'Ваше имя (необязательно)',
    whatsapp: 'Отправить в WhatsApp',
    telegram: 'Отправить в Telegram',
    copied: 'Схема скопирована. Вставьте её в чат Telegram, который только что открылся.',
    reply: 'Мы ответим в течение рабочего дня с планом и фиксированной ценой.',
    again: 'Начать заново',
    close: 'Закрыть',
    msgHello: 'Здравствуйте, BryTech! Вот схема моей системы:',
    msgBiz: 'Бизнес',
    msgPains: 'Что тормозит',
    msgNumbers: 'Визитов в неделю / средний чек / пропусков в неделю',
  },
  uk: {
    launcher: 'Ваша система за 60 с',
    cardTitle: 'Не знаєте, що вам потрібно?',
    cardBody: 'Дайте відповідь на чотири короткі запитання й отримайте схему системи з ціною та тим, скільки вам коштують прогалини зараз.',
    cardButton: 'Зібрати схему',
    title: 'Зберіть схему своєї системи',
    sub: 'Чотири короткі запитання. Ви отримаєте модулі, ціну й те, скільки вам коштують прогалини сьогодні.',
    step: 'Крок',
    of: 'з',
    q1: 'Який у вас бізнес?',
    biz: {
      clinic: 'Медична або стоматологічна клініка',
      beauty: 'Салон краси або спа',
      fitness: 'Фітнес або йога-студія',
      auto: 'Автосервіс',
      law: 'Юридична або консалтингова фірма',
      school: 'Школа або репетиторство',
      other: 'Щось інше',
    },
    q2: 'Що гальмує ваш бізнес?',
    q2hint: 'Оберіть усе, що підходить',
    pains: {
      missed: 'Повідомлення надто довго чекають на відповідь',
      noshow: 'Клієнти забувають про візити',
      phone: 'Запис лише телефоном',
      twice: 'Ті самі дані вводяться двічі',
      numbers: 'Ніхто не знає, скільки надійшло сьогодні',
      updates: 'Клієнти постійно телефонують дізнатися статус',
    },
    q3: 'Ваші цифри, приблизно',
    q3hint: 'Рухайте повзунки. Нічого не надсилається, доки ви не натиснете «Надіслати».',
    visits: 'Візитів на тиждень',
    price: 'Середній чек',
    missed: 'Пропущених візитів на тиждень',
    loss: 'Пропущені візити коштують вам близько',
    perMonth: 'на місяць',
    next: 'Далі',
    back: 'Назад',
    build: 'Зібрати схему',
    result: 'Ваша схема',
    forBiz: 'для',
    partsLabel: 'Модулі',
    partsHint: 'Натисніть на модуль, щоб додати або прибрати його',
    total: 'Разова ціна',
    time: 'Строк',
    days: 'робочих днів',
    lossNow: 'Пропущені візити зараз',
    payback: (n) =>
      n <= 1
        ? 'Якщо система збереже ці візити, вона окупиться за місяць.'
        : `Якщо система збереже ці візити, вона окупиться приблизно за ${n} міс.`,
    name: 'Ваше ім’я (необов’язково)',
    whatsapp: 'Надіслати у WhatsApp',
    telegram: 'Надіслати у Telegram',
    copied: 'Схему скопійовано. Вставте її в чат Telegram, який щойно відкрився.',
    reply: 'Ми відповімо протягом робочого дня з планом і фіксованою ціною.',
    again: 'Почати знову',
    close: 'Закрити',
    msgHello: 'Вітаю, BryTech! Ось схема моєї системи:',
    msgBiz: 'Бізнес',
    msgPains: 'Що гальмує',
    msgNumbers: 'Візитів на тиждень / середній чек / пропусків на тиждень',
  },
  he: {
    launcher: 'המערכת שלכם ב־60 שניות',
    cardTitle: 'לא בטוחים מה אתם צריכים?',
    cardBody: 'ענו על ארבע שאלות קצרות וקבלו שרטוט של המערכת, עם המחיר ועם מה שהפערים עולים לכם היום.',
    cardButton: 'לבנות את השרטוט',
    title: 'בנו את השרטוט של המערכת שלכם',
    sub: 'ארבע שאלות קצרות. מקבלים את הרכיבים, את המחיר ואת מה שהפערים עולים לכם היום.',
    step: 'שלב',
    of: 'מתוך',
    q1: 'איזה עסק יש לכם?',
    biz: {
      clinic: 'קליניקה רפואית או מרפאת שיניים',
      beauty: 'מספרה, סלון יופי או ספא',
      fitness: 'סטודיו לכושר או ליוגה',
      auto: 'מוסך',
      law: 'משרד עורכי דין או ייעוץ',
      school: 'בית ספר או שיעורים פרטיים',
      other: 'משהו אחר',
    },
    q2: 'מה מאט את העסק שלכם?',
    q2hint: 'בחרו את כל מה שמתאים',
    pains: {
      missed: 'הודעות מחכות יותר מדי לתשובה',
      noshow: 'לקוחות שוכחים את התור',
      phone: 'קובעים תורים רק בטלפון',
      twice: 'אותם נתונים מוקלדים פעמיים',
      numbers: 'אף אחד לא יודע כמה נכנס היום',
      updates: 'לקוחות מתקשרים כל הזמן לשאול מה המצב',
    },
    q3: 'המספרים שלכם, בערך',
    q3hint: 'הזיזו את המחוונים. שום דבר לא נשלח עד שתלחצו על שליחה.',
    visits: 'ביקורים בשבוע',
    price: 'מחיר ממוצע לביקור',
    missed: 'ביקורים שהוחמצו בשבוע',
    loss: 'ביקורים שהוחמצו עולים לכם בערך',
    perMonth: 'בחודש',
    next: 'הבא',
    back: 'חזרה',
    build: 'לבנות את השרטוט',
    result: 'השרטוט שלכם',
    forBiz: 'עבור',
    partsLabel: 'רכיבים',
    partsHint: 'לחצו על רכיב כדי להוסיף או להסיר אותו',
    total: 'מחיר חד-פעמי',
    time: 'זמן בנייה',
    days: 'ימי עבודה',
    lossNow: 'ביקורים שמוחמצים היום',
    payback: (n) =>
      n <= 1 ? 'אם המערכת תציל את הביקורים האלה, היא מחזירה את עצמה תוך חודש.' : `אם המערכת תציל את הביקורים האלה, היא מחזירה את עצמה תוך כ־${n} חודשים.`,
    name: 'השם שלכם (לא חובה)',
    whatsapp: 'לשלוח בוואטסאפ',
    telegram: 'לשלוח בטלגרם',
    copied: "השרטוט הועתק. הדביקו אותו בצ'אט הטלגרם שנפתח.",
    reply: 'נחזור אליכם תוך יום עבודה עם תוכנית ומחיר קבוע.',
    again: 'להתחיל מחדש',
    close: 'סגירה',
    msgHello: 'שלום BryTech, זה השרטוט של המערכת שלי:',
    msgBiz: 'עסק',
    msgPains: 'מה מאט אותנו',
    msgNumbers: 'ביקורים בשבוע / מחיר ממוצע / החמצות בשבוע',
  },
};
