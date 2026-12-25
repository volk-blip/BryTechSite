import type { Language } from '../i18n/translations';

/* About page copy. Every claim here is one the studio already makes elsewhere on the site
   (fixed price after a call, 2 to 6 weeks, code and data owned by the client, no per-seat fees,
   free client-base import, no commission on payments, four languages). */

export interface AboutCopy {
  label: string;
  h1: string;
  lead: string;
  promise: { title: string; items: [string, string, string] };
  facts: { v: string; l: string }[];
  index: [string, string];
  focus: { boris: [string, string, string]; danil: [string, string, string] };
  status: { boris: string; danil: string };
  pros: { kicker: string; h2: string; lead: string; items: { k: string; t: string; b: string }[] };
  compare: { kicker: string; h2: string; lead: string; cols: [string, string, string]; rows: { k: string; v: [string, string, string] }[] };
  journey: { kicker: string; h2: string; steps: { when: string; t: string; b: string }[] };
  cta: { h2: string; lead: string; button: string; or: string };
}

export const ABOUT: Record<Language, AboutCopy> = {
  en: {
    label: 'About BryTech',
    h1: 'Two founders. One system built around your business.',
    lead: 'The people you meet on the first call are the people who design, build and launch your system, with a fixed price before any work starts.',
    promise: {
      title: 'Our promise',
      items: ['A fixed price before any work starts', 'You talk to the founders, never a middleman', 'The code and the data are yours'],
    },
    facts: [
      { v: '15+', l: 'years in technology and sales' },
      { v: '2', l: 'founders on every project' },
      { v: '6', l: 'parts that share one database' },
      { v: '4', l: 'languages, Hebrew right to left included' },
    ],
    index: ['01 · Owner', '02 · Co-owner'],
    focus: { boris: ['Project management', 'Technology', 'Quality and launch'], danil: ['Client communication', 'Building your system', 'Bots and automation'] },
    status: { boris: 'Runs your project', danil: 'Talks with you, builds your system' },
    pros: {
      kicker: 'Why clients choose us',
      h2: 'What you get when you work with us',
      lead: 'Six things that hold on every project, from the first call to launch.',
      items: [
        { k: '1:1', t: 'You talk to the people who build it', b: 'Danil is your contact from the first call and builds your system. Boris runs the project and answers for the technology behind it. No account managers and no handoffs.' },
        { k: '₪', t: 'A fixed price before we start', b: 'We map your workflow on a call, then fix the price. It does not grow while we build.' },
        { k: '2-6', t: 'Live in 2 to 6 weeks', b: 'You follow every step in your own client area: what is done, what is next and what needs your approval.' },
        { k: '100%', t: 'The code and the data are yours', b: 'No licence to rent and no per-seat fees, so new staff or a second branch cost nothing extra.' },
        { k: '1', t: 'One system instead of six apps', b: 'Website, booking, CRM, bots, client portal and finance share one database, so nothing is typed twice.' },
        { k: '₪0', t: 'Your client base moves for free', b: 'We import clients, visit history and services from Excel, Google Sheets or your current CRM at no extra cost.' },
      ],
    },
    compare: {
      kicker: 'Side by side',
      h2: 'How we compare',
      lead: 'The same job, three ways to get it done.',
      cols: ['BryTech', 'A typical agency', 'Off-the-shelf software'],
      rows: [
        { k: 'Who you work with', v: ['The two founders', 'An account manager', 'A support ticket'] },
        { k: 'Price', v: ['Fixed before we start', 'Hourly, and it grows', 'Monthly, per seat, for good'] },
        { k: 'Built around', v: ['Your process', 'Their template', 'The software; you adapt'] },
        { k: 'Code and data', v: ['Yours', 'Often theirs', 'Rented'] },
        { k: 'Time to launch', v: ['2 to 6 weeks', 'Months', 'Fast, but generic'] },
        { k: 'Commission on payments', v: ['None, money goes to your account', 'Depends on the build', 'Often a fee per payment'] },
      ],
    },
    journey: {
      kicker: 'How it goes',
      h2: 'From the first call to launch',
      steps: [
        { when: 'Day 1', t: 'A call with Danil and Boris', b: 'We list how your business runs today and what the system should change.' },
        { when: 'Within a working day', t: 'Your plan and a fixed price', b: 'The parts you need, the build time and the price, in writing.' },
        { when: 'Weeks 1 to 5', t: 'We build, you watch', b: 'Every milestone appears in your client area for you to review and approve.' },
        { when: 'Launch', t: 'Your team goes live', b: 'We move your client base and switch the system on together with your team.' },
      ],
    },
    cta: {
      h2: 'See your system before you call',
      lead: 'Tell us in your own words what your business needs, see your system come together and send us a message right there.',
      button: 'Build your blueprint',
      or: 'or write to us',
    },
  },
  ru: {
    label: 'О BryTech',
    h1: 'Два основателя. Одна система, построенная вокруг вашего бизнеса.',
    lead: 'Люди, с которыми вы говорите на первом звонке, сами проектируют, строят и запускают вашу систему, а цена фиксируется до начала работы.',
    promise: {
      title: 'Наше обещание',
      items: ['Фиксированная цена до начала работы', 'Вы говорите с основателями, без посредников', 'Код и данные принадлежат вам'],
    },
    facts: [
      { v: '15+', l: 'лет в технологиях и продажах' },
      { v: '2', l: 'основателя в каждом проекте' },
      { v: '6', l: 'модулей с одной базой данных' },
      { v: '4', l: 'языка, включая иврит справа налево' },
    ],
    index: ['01 · Владелец', '02 · Совладелец'],
    focus: { boris: ['Управление проектом', 'Технологии', 'Качество и запуск'], danil: ['Связь с клиентом', 'Сборка вашей системы', 'Боты и автоматизация'] },
    status: { boris: 'Ведёт ваш проект', danil: 'На связи с вами, строит систему' },
    pros: {
      kicker: 'Почему выбирают нас',
      h2: 'Что вы получаете, работая с нами',
      lead: 'Шесть правил, которые действуют в каждом проекте, от первого звонка до запуска.',
      items: [
        { k: '1:1', t: 'Вы говорите с теми, кто строит', b: 'Данил на связи с вами с первого звонка и строит вашу систему. Борис ведёт проект и отвечает за технологии. Никаких менеджеров и передач.' },
        { k: '₪', t: 'Цена фиксируется до старта', b: 'На звонке мы разбираем ваши процессы и фиксируем цену. Она не растёт, пока мы строим.' },
        { k: '2-6', t: 'Запуск за 2–6 недель', b: 'Каждый шаг виден в вашем кабинете клиента: что готово, что дальше и что ждёт вашего согласования.' },
        { k: '100%', t: 'Код и данные ваши', b: 'Никакой аренды лицензий и оплаты за пользователей: новые сотрудники и второй филиал ничего не стоят.' },
        { k: '1', t: 'Одна система вместо шести приложений', b: 'Сайт, запись, CRM, боты, кабинет клиента и финансы работают с одной базой, ничего не вводится дважды.' },
        { k: '₪0', t: 'Переносим клиентскую базу бесплатно', b: 'Импортируем клиентов, историю визитов и услуги из Excel, Google Таблиц или вашей CRM без доплаты.' },
      ],
    },
    compare: {
      kicker: 'Сравнение',
      h2: 'Чем мы отличаемся',
      lead: 'Одна задача, три способа её решить.',
      cols: ['BryTech', 'Обычное агентство', 'Готовый сервис'],
      rows: [
        { k: 'С кем вы работаете', v: ['С двумя основателями', 'С аккаунт-менеджером', 'С тикетом в поддержку'] },
        { k: 'Цена', v: ['Фиксирована до старта', 'Почасовая и растёт', 'Ежемесячно, за каждого пользователя'] },
        { k: 'Под что построено', v: ['Под ваш процесс', 'Под их шаблон', 'Под сервис, подстраиваетесь вы'] },
        { k: 'Код и данные', v: ['Ваши', 'Часто у агентства', 'В аренде'] },
        { k: 'Срок запуска', v: ['2–6 недель', 'Месяцы', 'Быстро, но шаблонно'] },
        { k: 'Комиссия с платежей', v: ['Нет, деньги идут на ваш счёт', 'Зависит от проекта', 'Часто процент с платежа'] },
      ],
    },
    journey: {
      kicker: 'Как всё проходит',
      h2: 'От первого звонка до запуска',
      steps: [
        { when: 'День 1', t: 'Звонок с Данилом и Борисом', b: 'Разбираем, как работает ваш бизнес сейчас и что должна изменить система.' },
        { when: 'В течение рабочего дня', t: 'План и фиксированная цена', b: 'Нужные модули, срок и цена, письменно.' },
        { when: 'Недели 1–5', t: 'Мы строим, вы наблюдаете', b: 'Каждый этап появляется в вашем кабинете для проверки и согласования.' },
        { when: 'Запуск', t: 'Команда начинает работать', b: 'Переносим клиентскую базу и включаем систему вместе с вашей командой.' },
      ],
    },
    cta: {
      h2: 'Увидьте свою систему до звонка',
      lead: 'Расскажите своими словами, что нужно вашему бизнесу, посмотрите, как складывается ваша система, и отправьте нам сообщение прямо там.',
      button: 'Собрать схему',
      or: 'или напишите нам',
    },
  },
  uk: {
    label: 'Про BryTech',
    h1: 'Два засновники. Одна система, побудована навколо вашого бізнесу.',
    lead: 'Люди, з якими ви говорите на першому дзвінку, самі проєктують, будують і запускають вашу систему, а ціна фіксується до початку роботи.',
    promise: {
      title: 'Наша обіцянка',
      items: ['Фіксована ціна до початку роботи', 'Ви говорите із засновниками, без посередників', 'Код і дані належать вам'],
    },
    facts: [
      { v: '15+', l: 'років у технологіях і продажах' },
      { v: '2', l: 'засновники в кожному проєкті' },
      { v: '6', l: 'модулів з однією базою даних' },
      { v: '4', l: 'мови, включно з івритом справа наліво' },
    ],
    index: ['01 · Власник', '02 · Співвласник'],
    focus: { boris: ['Керування проєктом', 'Технології', 'Якість і запуск'], danil: ['Зв’язок із клієнтом', 'Збірка вашої системи', 'Боти й автоматизація'] },
    status: { boris: 'Веде ваш проєкт', danil: 'На зв’язку з вами, будує систему' },
    pros: {
      kicker: 'Чому обирають нас',
      h2: 'Що ви отримуєте, працюючи з нами',
      lead: 'Шість правил, які діють у кожному проєкті, від першого дзвінка до запуску.',
      items: [
        { k: '1:1', t: 'Ви говорите з тими, хто будує', b: 'Даніл на зв’язку з вами від першого дзвінка й будує вашу систему. Борис веде проєкт і відповідає за технології. Жодних менеджерів і передач.' },
        { k: '₴', t: 'Ціна фіксується до старту', b: 'На дзвінку ми розбираємо ваші процеси й фіксуємо ціну. Вона не зростає, поки ми будуємо.' },
        { k: '2-6', t: 'Запуск за 2–6 тижнів', b: 'Кожен крок видно у вашому кабінеті клієнта: що готово, що далі й що чекає вашого погодження.' },
        { k: '100%', t: 'Код і дані ваші', b: 'Жодної оренди ліцензій і оплати за користувачів: нові працівники та друга філія нічого не коштують.' },
        { k: '1', t: 'Одна система замість шести застосунків', b: 'Сайт, запис, CRM, боти, кабінет клієнта й фінанси працюють з однією базою, нічого не вводиться двічі.' },
        { k: '0 ₴', t: 'Переносимо базу клієнтів безкоштовно', b: 'Імпортуємо клієнтів, історію візитів і послуги з Excel, Google Таблиць або вашої CRM без доплати.' },
      ],
    },
    compare: {
      kicker: 'Порівняння',
      h2: 'Чим ми відрізняємося',
      lead: 'Одне завдання, три способи його виконати.',
      cols: ['BryTech', 'Звичайна агенція', 'Готовий сервіс'],
      rows: [
        { k: 'З ким ви працюєте', v: ['З двома засновниками', 'З акаунт-менеджером', 'З тікетом у підтримку'] },
        { k: 'Ціна', v: ['Фіксована до старту', 'Погодинна й зростає', 'Щомісяця, за кожного користувача'] },
        { k: 'Під що побудовано', v: ['Під ваш процес', 'Під їхній шаблон', 'Під сервіс, підлаштовуєтеся ви'] },
        { k: 'Код і дані', v: ['Ваші', 'Часто в агенції', 'В оренді'] },
        { k: 'Строк запуску', v: ['2–6 тижнів', 'Місяці', 'Швидко, але шаблонно'] },
        { k: 'Комісія з платежів', v: ['Немає, гроші йдуть на ваш рахунок', 'Залежить від проєкту', 'Часто відсоток з платежу'] },
      ],
    },
    journey: {
      kicker: 'Як усе відбувається',
      h2: 'Від першого дзвінка до запуску',
      steps: [
        { when: 'День 1', t: 'Дзвінок з Данилом і Борисом', b: 'Розбираємо, як працює ваш бізнес зараз і що має змінити система.' },
        { when: 'Протягом робочого дня', t: 'План і фіксована ціна', b: 'Потрібні модулі, строк і ціна, письмово.' },
        { when: 'Тижні 1–5', t: 'Ми будуємо, ви спостерігаєте', b: 'Кожен етап з’являється у вашому кабінеті для перевірки й погодження.' },
        { when: 'Запуск', t: 'Команда починає працювати', b: 'Переносимо базу клієнтів і вмикаємо систему разом з вашою командою.' },
      ],
    },
    cta: {
      h2: 'Побачте свою систему до дзвінка',
      lead: 'Розкажіть своїми словами, що потрібно вашому бізнесу, подивіться, як складається ваша система, і надішліть нам повідомлення просто там.',
      button: 'Зібрати схему',
      or: 'або напишіть нам',
    },
  },
  he: {
    label: 'אודות BryTech',
    h1: 'שני מייסדים. מערכת אחת שנבנית סביב העסק שלכם.',
    lead: 'האנשים שאתם פוגשים בשיחה הראשונה הם אלה שמתכננים, בונים ומשיקים את המערכת שלכם, עם מחיר קבוע לפני שהעבודה מתחילה.',
    promise: {
      title: 'ההתחייבות שלנו',
      items: ['מחיר קבוע לפני שהעבודה מתחילה', 'מדברים עם המייסדים, בלי מתווכים', 'הקוד והנתונים שלכם'],
    },
    facts: [
      { v: '15+', l: 'שנים בטכנולוגיה ובמכירות' },
      { v: '2', l: 'מייסדים בכל פרויקט' },
      { v: '6', l: 'רכיבים עם בסיס נתונים אחד' },
      { v: '4', l: 'שפות, כולל עברית מימין לשמאל' },
    ],
    index: ['01 · בעלים', '02 · שותף בעלים'],
    focus: { boris: ['ניהול הפרויקט', 'טכנולוגיה', 'איכות והשקה'], danil: ['קשר עם הלקוח', 'בניית המערכת שלכם', 'בוטים ואוטומציה'] },
    status: { boris: 'מנהל את הפרויקט שלכם', danil: 'בקשר איתכם, בונה את המערכת' },
    pros: {
      kicker: 'למה בוחרים בנו',
      h2: 'מה מקבלים כשעובדים איתנו',
      lead: 'שישה דברים שנכונים בכל פרויקט, מהשיחה הראשונה ועד ההשקה.',
      items: [
        { k: '1:1', t: 'מדברים עם מי שבונה', b: 'דניל בקשר איתכם מהשיחה הראשונה ובונה את המערכת שלכם. בוריס מנהל את הפרויקט ואחראי על הטכנולוגיה. בלי מנהלי לקוחות ובלי העברות.' },
        { k: '₪', t: 'מחיר קבוע לפני שמתחילים', b: 'בשיחה ממפים את תהליכי העבודה ואז קובעים מחיר. הוא לא עולה בזמן הבנייה.' },
        { k: '2-6', t: 'עולים לאוויר תוך 2 עד 6 שבועות', b: 'כל שלב מופיע באזור הלקוח שלכם: מה מוכן, מה הבא ומה מחכה לאישור שלכם.' },
        { k: '100%', t: 'הקוד והנתונים שלכם', b: 'בלי רישיון בשכירות ובלי תשלום לפי משתמש, כך שעובדים חדשים או סניף נוסף לא עולים יותר.' },
        { k: '1', t: 'מערכת אחת במקום שש אפליקציות', b: 'אתר, זימון תורים, CRM, בוטים, אזור לקוח וכספים עובדים עם בסיס נתונים אחד, ושום דבר לא מוקלד פעמיים.' },
        { k: '₪0', t: 'מעבירים את מאגר הלקוחות בחינם', b: 'מייבאים לקוחות, היסטוריית ביקורים ושירותים מ־Excel, מ־Google Sheets או מה־CRM הנוכחי בלי תוספת תשלום.' },
      ],
    },
    compare: {
      kicker: 'זה לצד זה',
      h2: 'איך אנחנו בהשוואה',
      lead: 'אותה משימה, שלוש דרכים לבצע אותה.',
      cols: ['BryTech', 'סוכנות רגילה', 'תוכנה מדף'],
      rows: [
        { k: 'עם מי עובדים', v: ['שני המייסדים', 'מנהל לקוחות', 'פנייה לתמיכה'] },
        { k: 'מחיר', v: ['קבוע לפני שמתחילים', 'לפי שעה, ועולה', 'חודשי, לפי משתמש, לתמיד'] },
        { k: 'נבנה סביב', v: ['התהליך שלכם', 'התבנית שלהם', 'התוכנה, ואתם מתאימים את עצמכם'] },
        { k: 'קוד ונתונים', v: ['שלכם', 'לעיתים קרובות שלהם', 'בשכירות'] },
        { k: 'זמן עד ההשקה', v: ['2 עד 6 שבועות', 'חודשים', 'מהר, אבל גנרי'] },
        { k: 'עמלה על תשלומים', v: ['אין, הכסף נכנס לחשבון שלכם', 'תלוי בפרויקט', 'לעיתים עמלה על כל תשלום'] },
      ],
    },
    journey: {
      kicker: 'איך זה עובד',
      h2: 'מהשיחה הראשונה ועד ההשקה',
      steps: [
        { when: 'יום 1', t: 'שיחה עם דניל ובוריס', b: 'עוברים על איך העסק עובד היום ומה המערכת צריכה לשנות.' },
        { when: 'תוך יום עבודה', t: 'תוכנית ומחיר קבוע', b: 'הרכיבים שצריך, זמן הבנייה והמחיר, בכתב.' },
        { when: 'שבועות 1 עד 5', t: 'אנחנו בונים, אתם רואים', b: 'כל אבן דרך מופיעה באזור הלקוח לבדיקה ולאישור.' },
        { when: 'השקה', t: 'הצוות שלכם עולה לאוויר', b: 'מעבירים את מאגר הלקוחות ומפעילים את המערכת יחד עם הצוות שלכם.' },
      ],
    },
    cta: {
      h2: 'ראו את המערכת שלכם עוד לפני השיחה',
      lead: 'ספרו במילים שלכם מה העסק צריך, ראו איך המערכת שלכם נבנית ושלחו לנו הודעה באותו מקום.',
      button: 'לבנות את השרטוט',
      or: 'או כתבו לנו',
    },
  },
};
