import type { Language } from '../i18n/translations';
import type { PartId } from './content';

/*
  The "clients" section on Home.

  REVIEWS is for real reviews only: a real client, their own words, and their written permission to publish.
  The strip of reviews shows by itself as soon as the list has one entry. Invented reviews are misleading
  advertising under section 2 of Israel's Consumer Protection Law, so none go here.

  The scenarios are examples of typical businesses. The page says so; keep that line.
*/
export interface Review {
  name: string;
  business: string;
  text: Partial<Record<Language, string>> & { en: string };
}
export const REVIEWS: Review[] = [];

export type ScenarioId = 'clinic' | 'salon' | 'fitness' | 'auto' | 'school';
export const SCENARIOS: { id: ScenarioId; parts: PartId[] }[] = [
  { id: 'clinic', parts: ['website', 'booking', 'bots'] },
  { id: 'salon', parts: ['booking', 'crm', 'finance'] },
  { id: 'fitness', parts: ['booking', 'bots', 'portal'] },
  { id: 'auto', parts: ['crm', 'bots', 'portal'] },
  { id: 'school', parts: ['website', 'crm', 'finance'] },
];

interface Scenario {
  tab: string;
  title: string;
  before: string;
  build: string;
  after: string;
  /** the bot, the client, the bot */
  chat: [string, string, string];
}

export interface ClientsCopy {
  kicker: string;
  h2: string;
  lead: string;
  note: string;
  pick: string;
  before: string;
  build: string;
  after: string;
  chatLabel: string;
  price: string;
  days: string;
  cta: string;
  reviews: string;
  strip: { p: string; s: string }[];
  items: Record<ScenarioId, Scenario>;
}

export const CLIENTS: Record<Language, ClientsCopy> = {
  en: {
    kicker: 'In your business',
    h2: 'See it on a normal working day',
    lead: 'Pick the business closest to yours: what goes wrong, what we would build and what changes.',
    note: 'These are example scenarios of typical businesses, not client reviews.',
    pick: 'Choose a business',
    before: 'Before',
    build: 'What we would build',
    after: 'What changes',
    chatLabel: 'Example chat',
    price: 'One-time price',
    days: 'working days',
    cta: 'Describe my business',
    reviews: 'What clients say',
    strip: [
      { p: 'Client forgot the visit', s: 'Reminder the day before' },
      { p: 'Message at 23:40', s: 'Bot answers and books' },
      { p: 'Two bookings, one chair', s: 'One shared calendar' },
      { p: '“Is my car ready?”', s: 'Status in the client portal' },
      { p: 'Commission in a notebook', s: 'Counted after each visit' },
      { p: 'Lead lost in Instagram', s: 'Every lead in the CRM' },
    ],
    items: {
      clinic: {
        tab: 'Dental clinic',
        title: 'Three chairs and a phone that never stops',
        before: 'The administrator spends the morning calling tomorrow’s patients. Some don’t pick up, and a chair stands empty at 10:00.',
        build: 'A website with online booking, one calendar for the three chairs and a WhatsApp bot that asks each patient to confirm the day before.',
        after: 'Patients confirm or move the visit themselves. A freed slot opens for booking at once, while there is still time to fill it.',
        chat: ['Hello! Your visit is tomorrow at 10:00. Are you coming?', 'I can’t make 10. Thursday?', 'Thursday 12:30 is free. Moved. See you then!'],
      },
      salon: {
        tab: 'Beauty salon',
        title: 'Five stylists, one paper diary',
        before: 'Bookings come by phone, Instagram and in person. At the end of the month the owner counts commissions by hand from receipts.',
        build: 'One calendar for all five stylists, a client card with colour formulas and visit history, and commissions counted from paid visits.',
        after: 'Any stylist can open the card and repeat the last colour. At the end of the month the commission report is already there.',
        chat: ['You’re booked for colour on Sunday. Same shade as last time?', 'Yes, with Maya if possible', 'Maya is free at 16:00. Booked.'],
      },
      fitness: {
        tab: 'Yoga studio',
        title: 'Full classes with empty mats',
        before: 'People sign up in a WhatsApp group. Some don’t come, others are told the class is full, and nobody knows whose pass has ended.',
        build: 'Class booking with a limit and a waiting list, a bot that offers freed places and a portal where members see their pass.',
        after: 'When someone cancels, the next person on the list gets the place. Members check how many classes are left without asking.',
        chat: ['A place opened in the 19:00 class today. Want it?', 'Yes!', 'You’re in. 3 classes left on your pass.'],
      },
      auto: {
        tab: 'Car service',
        title: '“Is it ready yet?” ten times a day',
        before: 'The mechanic stops work to answer calls about repairs. Extra work is agreed by phone, and later nobody remembers the price.',
        build: 'A CRM with a card for each car, status messages in WhatsApp and a portal where the owner approves extra work in writing.',
        after: 'The car owner sees the status and gets a message when the car is ready. Each extra repair has a price and a written yes.',
        chat: ['Front brake pads are worn. Replace them for ₪650?', 'OK, go ahead', 'Approved and saved. We’ll write when the car is ready.'],
      },
      school: {
        tab: 'Language school',
        title: 'Who paid, who didn’t, who’s in which group',
        before: 'Enquiries arrive in four places. Groups live in one spreadsheet, payments in another, and reminders about money are awkward calls.',
        build: 'A website with a trial-lesson form, a CRM with students and groups, and invoices with a polite reminder before the due date.',
        after: 'Each enquiry becomes a student card. The office sees in one list who has paid and who needs a reminder.',
        chat: ['The invoice for January is ready: ₪450. Pay by link?', 'Paid just now', 'Received, thank you. First lesson on Monday at 18:00.'],
      },
    },
  },
  ru: {
    kicker: 'В вашем бизнесе',
    h2: 'Как это выглядит в обычный рабочий день',
    lead: 'Выберите бизнес, похожий на ваш: что идёт не так, что мы бы построили и что изменится.',
    note: 'Это примеры типичных бизнесов, а не отзывы клиентов.',
    pick: 'Выберите бизнес',
    before: 'До',
    build: 'Что мы бы построили',
    after: 'Что меняется',
    chatLabel: 'Пример переписки',
    price: 'Разовая цена',
    days: 'рабочих дней',
    cta: 'Описать мой бизнес',
    reviews: 'Что говорят клиенты',
    strip: [
      { p: 'Клиент забыл о визите', s: 'Напоминание накануне' },
      { p: 'Сообщение в 23:40', s: 'Бот отвечает и записывает' },
      { p: 'Две записи на одно кресло', s: 'Один общий календарь' },
      { p: '«Моя машина готова?»', s: 'Статус в кабинете клиента' },
      { p: 'Проценты в тетради', s: 'Считаются после каждого визита' },
      { p: 'Заявка потерялась в Instagram', s: 'Все заявки в CRM' },
    ],
    items: {
      clinic: {
        tab: 'Стоматология',
        title: 'Три кресла и телефон, который не замолкает',
        before: 'Администратор всё утро обзванивает завтрашних пациентов. Кто-то не берёт трубку, и в 10:00 кресло пустует.',
        build: 'Сайт с онлайн-записью, общий календарь на три кресла и бот в WhatsApp, который накануне просит каждого подтвердить визит.',
        after: 'Пациенты сами подтверждают или переносят визит. Освободившееся время сразу открыто для записи, пока его ещё можно занять.',
        chat: ['Здравствуйте! Ваш визит завтра в 10:00. Вы придёте?', 'В 10 не смогу. А в четверг?', 'В четверг свободно 12:30. Перенесли. До встречи!'],
      },
      salon: {
        tab: 'Салон красоты',
        title: 'Пять мастеров и один бумажный журнал',
        before: 'Записи приходят по телефону, в Instagram и лично. В конце месяца проценты мастеров считают вручную по чекам.',
        build: 'Один календарь на пятерых, карточка клиента с формулами окрашивания и историей визитов, проценты с оплаченных визитов.',
        after: 'Любой мастер откроет карточку и повторит прошлый цвет. Отчёт по процентам к концу месяца уже готов.',
        chat: ['Вы записаны на окрашивание в воскресенье. Оттенок как в прошлый раз?', 'Да, и если можно, к Майе', 'Майя свободна в 16:00. Записали.'],
      },
      fitness: {
        tab: 'Студия йоги',
        title: 'Группа полная, а коврики пустые',
        before: 'Записываются в группе WhatsApp. Одни не приходят, другим говорят, что мест нет, и никто не знает, у кого закончился абонемент.',
        build: 'Запись на занятия с лимитом и листом ожидания, бот, который предлагает освободившиеся места, и кабинет с абонементом.',
        after: 'Если кто-то отменил, место получает следующий в списке. Остаток занятий каждый видит сам, без вопросов администратору.',
        chat: ['На 19:00 сегодня освободилось место. Придёте?', 'Да!', 'Записали. На абонементе осталось 3 занятия.'],
      },
      auto: {
        tab: 'Автосервис',
        title: '«Ну что, готово?» по десять раз в день',
        before: 'Мастер отрывается от работы на звонки о ремонте. Дополнительные работы согласуют по телефону, а потом никто не помнит цену.',
        build: 'CRM с карточкой на каждую машину, статусы в WhatsApp и кабинет, где владелец письменно согласует дополнительные работы.',
        after: 'Владелец видит статус и получает сообщение, когда машина готова. У каждой доплаты есть цена и письменное «да».',
        chat: ['Передние колодки стёрты. Заменить за ₪650?', 'Да, меняйте', 'Согласовано и сохранено. Напишем, когда машина будет готова.'],
      },
      school: {
        tab: 'Языковая школа',
        title: 'Кто оплатил, кто нет и кто в какой группе',
        before: 'Заявки приходят в четыре места. Группы в одной таблице, оплаты в другой, а о деньгах приходится неловко напоминать звонком.',
        build: 'Сайт с формой на пробный урок, CRM с учениками и группами, счета с вежливым напоминанием до срока оплаты.',
        after: 'Каждая заявка становится карточкой ученика. В одном списке видно, кто оплатил, а кому пора напомнить.',
        chat: ['Счёт за январь готов: ₪450. Оплатить по ссылке?', 'Только что оплатил', 'Получили, спасибо. Первый урок в понедельник в 18:00.'],
      },
    },
  },
  uk: {
    kicker: 'У вашому бізнесі',
    h2: 'Як це виглядає у звичайний робочий день',
    lead: 'Оберіть бізнес, схожий на ваш: що йде не так, що ми б побудували і що зміниться.',
    note: 'Це приклади типових бізнесів, а не відгуки клієнтів.',
    pick: 'Оберіть бізнес',
    before: 'До',
    build: 'Що ми б побудували',
    after: 'Що змінюється',
    chatLabel: 'Приклад листування',
    price: 'Разова ціна',
    days: 'робочих днів',
    cta: 'Описати мій бізнес',
    reviews: 'Що кажуть клієнти',
    strip: [
      { p: 'Клієнт забув про візит', s: 'Нагадування напередодні' },
      { p: 'Повідомлення о 23:40', s: 'Бот відповідає і записує' },
      { p: 'Два записи на одне крісло', s: 'Один спільний календар' },
      { p: '«Моя машина готова?»', s: 'Статус у кабінеті клієнта' },
      { p: 'Відсотки в зошиті', s: 'Рахуються після кожного візиту' },
      { p: 'Заявка загубилася в Instagram', s: 'Усі заявки в CRM' },
    ],
    items: {
      clinic: {
        tab: 'Стоматологія',
        title: 'Три крісла і телефон, що не змовкає',
        before: 'Адміністратор увесь ранок обдзвонює завтрашніх пацієнтів. Хтось не бере слухавку, і о 10:00 крісло порожнє.',
        build: 'Сайт з онлайн-записом, спільний календар на три крісла і бот у WhatsApp, який напередодні просить кожного підтвердити візит.',
        after: 'Пацієнти самі підтверджують або переносять візит. Звільнений час одразу відкритий для запису, поки його ще можна зайняти.',
        chat: ['Вітаємо! Ваш візит завтра о 10:00. Ви прийдете?', 'О 10 не зможу. А в четвер?', 'У четвер вільно о 12:30. Перенесли. До зустрічі!'],
      },
      salon: {
        tab: 'Салон краси',
        title: 'П’ять майстрів і один паперовий журнал',
        before: 'Записи надходять телефоном, в Instagram і особисто. Наприкінці місяця відсотки майстрів рахують вручну за чеками.',
        build: 'Один календар на п’ятьох, картка клієнта з формулами фарбування та історією візитів, відсотки з оплачених візитів.',
        after: 'Будь-який майстер відкриє картку і повторить минулий колір. Звіт за відсотками наприкінці місяця вже готовий.',
        chat: ['Ви записані на фарбування в неділю. Відтінок як минулого разу?', 'Так, і якщо можна, до Майї', 'Майя вільна о 16:00. Записали.'],
      },
      fitness: {
        tab: 'Студія йоги',
        title: 'Група повна, а килимки порожні',
        before: 'Записуються у групі WhatsApp. Одні не приходять, іншим кажуть, що місць немає, і ніхто не знає, у кого скінчився абонемент.',
        build: 'Запис на заняття з лімітом і списком очікування, бот, який пропонує звільнені місця, і кабінет з абонементом.',
        after: 'Якщо хтось скасував, місце отримує наступний у списку. Залишок занять кожен бачить сам, без запитань адміністратору.',
        chat: ['На 19:00 сьогодні звільнилося місце. Прийдете?', 'Так!', 'Записали. На абонементі лишилося 3 заняття.'],
      },
      auto: {
        tab: 'Автосервіс',
        title: '«Ну що, готово?» по десять разів на день',
        before: 'Майстер відривається від роботи на дзвінки про ремонт. Додаткові роботи узгоджують телефоном, а потім ніхто не пам’ятає ціну.',
        build: 'CRM з карткою на кожну машину, статуси у WhatsApp і кабінет, де власник письмово погоджує додаткові роботи.',
        after: 'Власник бачить статус і отримує повідомлення, коли машина готова. Кожна доплата має ціну і письмове «так».',
        chat: ['Передні колодки стерті. Замінити за 3 200 ₴?', 'Так, міняйте', 'Погоджено і збережено. Напишемо, коли машина буде готова.'],
      },
      school: {
        tab: 'Мовна школа',
        title: 'Хто оплатив, хто ні і хто в якій групі',
        before: 'Заявки надходять у чотири місця. Групи в одній таблиці, оплати в іншій, а про гроші доводиться незручно нагадувати дзвінком.',
        build: 'Сайт з формою на пробний урок, CRM з учнями та групами, рахунки з ввічливим нагадуванням до терміну оплати.',
        after: 'Кожна заявка стає карткою учня. В одному списку видно, хто оплатив, а кому час нагадати.',
        chat: ['Рахунок за січень готовий: 1 800 ₴. Оплатити за посиланням?', 'Щойно оплатив', 'Отримали, дякуємо. Перший урок у понеділок о 18:00.'],
      },
    },
  },
  he: {
    kicker: 'בעסק שלכם',
    h2: 'כך זה נראה ביום עבודה רגיל',
    lead: 'בחרו את העסק שהכי דומה לשלכם: מה לא עובד, מה היינו בונים ומה משתנה.',
    note: 'אלה תרחישים לדוגמה של עסקים טיפוסיים, ולא המלצות של לקוחות.',
    pick: 'בחרו עסק',
    before: 'לפני',
    build: 'מה היינו בונים',
    after: 'מה משתנה',
    chatLabel: 'שיחה לדוגמה',
    price: 'מחיר חד-פעמי',
    days: 'ימי עבודה',
    cta: 'לתאר את העסק שלי',
    reviews: 'מה הלקוחות אומרים',
    strip: [
      { p: 'הלקוח שכח מהתור', s: 'תזכורת יום לפני' },
      { p: 'הודעה ב-23:40', s: 'הבוט עונה וקובע תור' },
      { p: 'שני תורים לאותו כיסא', s: 'יומן משותף אחד' },
      { p: '"הרכב שלי מוכן?"', s: 'סטטוס באזור הלקוח' },
      { p: 'עמלות במחברת', s: 'מחושבות אחרי כל ביקור' },
      { p: 'פנייה שאבדה באינסטגרם', s: 'כל הפניות ב-CRM' },
    ],
    items: {
      clinic: {
        tab: 'מרפאת שיניים',
        title: 'שלושה כיסאות וטלפון שלא מפסיק לצלצל',
        before: 'בקבלה מתקשרים כל הבוקר למטופלים של מחר. חלק לא עונים, וב-10:00 הכיסא ריק.',
        build: 'אתר עם זימון תורים, יומן אחד לשלושת הכיסאות ובוט בוואטסאפ שמבקש מכל מטופל לאשר הגעה יום לפני.',
        after: 'המטופלים מאשרים או מזיזים את התור בעצמם. תור שהתפנה נפתח מיד להזמנה, כשעוד אפשר למלא אותו.',
        chat: ['שלום! התור שלך מחר ב-10:00. ההגעה מאושרת?', 'ב-10 לא מסתדר לי. אפשר ביום חמישי?', 'ביום חמישי פנוי ב-12:30. התור הועבר, נתראה!'],
      },
      salon: {
        tab: 'מכון יופי',
        title: 'חמישה אנשי צוות ויומן נייר אחד',
        before: 'תורים נקבעים בטלפון, באינסטגרם ובמקום. בסוף החודש מחשבים עמלות ידנית מתוך הקבלות.',
        build: 'יומן אחד לכל הצוות, כרטיס לקוח עם נוסחאות צבע והיסטוריית ביקורים, ועמלות שמחושבות מביקורים ששולמו.',
        after: 'כל אחד מהצוות יכול לפתוח את הכרטיס ולחזור על הצבע הקודם. דוח העמלות כבר מוכן בסוף החודש.',
        chat: ['נקבע לך תור לצבע ביום ראשון. אותו גוון כמו בפעם הקודמת?', 'כן, ואם אפשר אצל מאיה', 'מאיה פנויה ב-16:00. נקבע.'],
      },
      fitness: {
        tab: 'סטודיו ליוגה',
        title: 'השיעור מלא, והמזרנים ריקים',
        before: 'נרשמים בקבוצת וואטסאפ. חלק לא מגיעים, לאחרים אומרים שאין מקום, ואף אחד לא יודע למי נגמר המנוי.',
        build: 'הרשמה לשיעורים עם מכסה ורשימת המתנה, בוט שמציע מקומות שהתפנו ואזור אישי שמציג את המנוי.',
        after: 'כשמישהו מבטל, הבא ברשימה מקבל את המקום. כל מתאמן רואה לבד כמה שיעורים נשארו לו.',
        chat: ['התפנה מקום בשיעור של 19:00 היום. מתאים?', 'כן!', 'המקום שלך. נשארו 3 שיעורים במנוי.'],
      },
      auto: {
        tab: 'מוסך',
        title: '"נו, מוכן?" עשר פעמים ביום',
        before: 'המכונאי עוצר את העבודה כדי לענות לטלפונים. תוספות מסוכמות בעל פה, ואחר כך אף אחד לא זוכר את המחיר.',
        build: 'CRM עם כרטיס לכל רכב, עדכוני סטטוס בוואטסאפ ואזור אישי שבו בעל הרכב מאשר תוספות בכתב.',
        after: 'בעל הרכב רואה את הסטטוס ומקבל הודעה כשהרכב מוכן. לכל תוספת יש מחיר ואישור בכתב.',
        chat: ['רפידות הבלם הקדמיות שחוקות. להחליף ב-₪650?', 'כן, תחליפו', 'אושר ונשמר. נכתוב לך כשהרכב יהיה מוכן.'],
      },
      school: {
        tab: 'בית ספר לשפות',
        title: 'מי שילם, מי לא ומי באיזו קבוצה',
        before: 'פניות מגיעות לארבעה מקומות. הקבוצות בגיליון אחד, התשלומים בגיליון אחר, ותזכורת על כסף היא שיחה לא נעימה.',
        build: 'אתר עם טופס לשיעור ניסיון, CRM עם תלמידים וקבוצות, וחשבונות עם תזכורת מנומסת לפני מועד התשלום.',
        after: 'כל פנייה הופכת לכרטיס תלמיד. ברשימה אחת רואים מי שילם ולמי צריך להזכיר.',
        chat: ['החשבון לינואר מוכן: ₪450. לשלם בקישור?', 'שילמתי עכשיו', 'התקבל, תודה. השיעור הראשון ביום שני ב-18:00.'],
      },
    },
  },
};
