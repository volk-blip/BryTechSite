import type { Language } from '../../i18n/translations';
import { currencyFor, type PartId } from '../content';

/*
  What the blueprint knows about each kind of business: the problems people in that trade actually have, the three
  numbers that matter to them (with ranges and starting points for the Israeli market) and a short example of the
  system at work. Loaded with the dialog only.

  Ranges: treatment, haircut, garage, call-out, will and divorce fees and brokerage follow published Israeli price
  guides (Midrag, d.co.il, hon.co.il, pro.co.il, Bizportal, 2021-2026). Weekly volumes, gym and studio fees and the
  accountants' numbers are our own estimates. All of them are only where a slider starts; the visitor sets the figure.
*/

export type BizId = 'dental' | 'clinic' | 'hair' | 'beauty' | 'fitness' | 'garage' | 'law' | 'accountant' | 'lessons' | 'home' | 'realestate' | 'other';

/** the same words in English, Russian, Ukrainian and Hebrew */
export type Words = [en: string, ru: string, uk: string, he: string];
const AT: Record<Language, 0 | 1 | 2 | 3> = { en: 0, ru: 1, uk: 2, he: 3 };
export const say = (w: Words, lang: Language) => w[AT[lang]];

export interface Range {
  label: Words;
  min: number;
  max: number;
  start: number;
}
export interface Pain {
  t: Words;
  parts: PartId[];
  /** the ones this trade meets most: marked, never ticked for the visitor */
  common?: boolean;
}
export interface Profile {
  name: Words;
  pains: Pain[];
  volume: Range;
  /** shekels; the Ukrainian page takes its range from UAH_VALUE */
  value: Range;
  lost: Range;
  lostPer: 'week' | 'month' | 'year';
  /** the lost figure counts things out of the volume, so it cannot be larger and it follows the volume until it is touched */
  ofVolume: boolean;
  /** a customer writes, the system answers, and what the owner sees */
  demo: [Words, Words, Words];
}

export const BIZ: BizId[] = ['dental', 'clinic', 'hair', 'beauty', 'fitness', 'garage', 'law', 'accountant', 'lessons', 'home', 'realestate', 'other'];

export const PROFILES: Record<BizId, Profile> = {
  dental: {
    name: ['Dental clinic', 'Стоматология', 'Стоматологія', 'מרפאת שיניים'],
    pains: [
      { common: true, parts: ['booking', 'bots'], t: ['Patients don’t show up and the chair stands empty', 'Пациенты не приходят, и кресло простаивает', 'Пацієнти не приходять, і крісло простоює', 'מטופלים לא מגיעים והכיסא נשאר ריק'] },
      { common: true, parts: ['crm', 'bots'], t: ['Nobody calls patients back for a check-up or hygienist', 'Никто не зовёт пациентов на осмотр и чистку', 'Ніхто не кличе пацієнтів на огляд і чистку', 'אף אחד לא מזמין מטופלים לביקורת ולשיננית'] },
      { parts: ['crm'], t: ['Treatment plans are given and then forgotten', 'План лечения выдали, и о нём забыли', 'План лікування видали, і про нього забули', 'נותנים תוכנית טיפול ואף אחד לא עוקב אחריה'] },
      { parts: ['website', 'booking'], t: ['Reception is on the phone all day', 'Администратор весь день на телефоне', 'Адміністратор увесь день на телефоні', 'המזכירה כל היום בטלפון'] },
      { parts: ['finance'], t: ['Hard to track instalments and who still owes', 'Трудно следить за рассрочками и долгами', 'Важко стежити за розстрочками й боргами', 'קשה לעקוב אחרי תשלומים ומי עוד חייב'] },
    ],
    volume: { label: ['Patients a week', 'Пациентов в неделю', 'Пацієнтів на тиждень', 'מטופלים בשבוע'], min: 10, max: 300, start: 60 },
    value: { label: ['Average treatment', 'Средний чек за приём', 'Середній чек за прийом', 'טיפול ממוצע'], min: 200, max: 4500, start: 600 },
    lost: { label: ['No-shows a week', 'Неявок в неделю', 'Неявок на тиждень', 'מטופלים שלא הגיעו, בשבוע'], min: 0, max: 40, start: 4 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Hi, I need to move tomorrow’s appointment', 'Здравствуйте, нужно перенести завтрашний приём', 'Вітаю, треба перенести завтрашній прийом', 'היי, אני צריכה להזיז את התור של מחר'],
      ['Sure. Thursday 10:30 or Sunday 17:00?', 'Конечно. Четверг 10:30 или воскресенье 17:00?', 'Звісно. Четвер 10:30 чи неділя 17:00?', 'בטח. חמישי ב־10:30 או ראשון ב־17:00?'],
      ['Tomorrow’s slot offered to the waiting list', 'Окно на завтра предложено листу ожидания', 'Вікно на завтра запропоновано листу очікування', 'התור של מחר הוצע לרשימת ההמתנה'],
    ],
  },
  clinic: {
    name: ['Clinic or therapist', 'Клиника, терапевт', 'Клініка, терапевт', 'קליניקה או מטפלים'],
    pains: [
      { common: true, parts: ['booking', 'bots'], t: ['Last-minute cancellations leave gaps in the day', 'Отмены в последний момент оставляют дыры в расписании', 'Скасування в останню мить лишають діри в розкладі', 'ביטולים ברגע האחרון משאירים חורים ביומן'] },
      { common: true, parts: ['bots'], t: ['I answer WhatsApp between treatments and at night', 'Отвечаю в WhatsApp между приёмами и по ночам', 'Відповідаю у WhatsApp між прийомами й уночі', 'עונים בוואטסאפ בין טיפולים וגם בלילה'] },
      { parts: ['crm', 'portal'], t: ['Forms, referrals and summaries are scattered', 'Анкеты, направления и заключения лежат где попало', 'Анкети, направлення й висновки лежать де завгодно', 'טפסים, הפניות וסיכומים מפוזרים בכל מקום'] },
      { parts: ['crm'], t: ['Patients stop halfway through a series', 'Пациенты бросают курс на середине', 'Пацієнти кидають курс на середині', 'מטופלים מפסיקים באמצע סדרת טיפולים'] },
      { parts: ['finance', 'portal'], t: ['Receipts for insurance refunds take up my time', 'Квитанции для страховой отнимают время', 'Квитанції для страхової забирають час', 'קבלות להחזר מהביטוח גוזלות זמן'] },
    ],
    volume: { label: ['Sessions a week', 'Приёмов в неделю', 'Прийомів на тиждень', 'טיפולים בשבוע'], min: 5, max: 250, start: 35 },
    value: { label: ['Price of a session', 'Цена приёма', 'Ціна прийому', 'מחיר לטיפול'], min: 150, max: 2000, start: 350 },
    lost: { label: ['Cancelled late, a week', 'Поздних отмен в неделю', 'Пізніх скасувань на тиждень', 'ביטולים ברגע האחרון, בשבוע'], min: 0, max: 30, start: 3 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Is there anything free this week?', 'Есть что-нибудь на этой неделе?', 'Є щось вільне цього тижня?', 'יש משהו פנוי השבוע?'],
      ['Yes, Tuesday 16:00. Shall I book it for you?', 'Да, вторник 16:00. Записать вас?', 'Так, вівторок 16:00. Записати вас?', 'כן, שלישי ב־16:00. לקבוע לכם?'],
      ['Booked, and the intake form was sent', 'Запись создана, анкета отправлена', 'Запис створено, анкету надіслано', 'התור נקבע וטופס הקליטה נשלח'],
    ],
  },
  hair: {
    name: ['Hair salon or barber', 'Парикмахерская, барбершоп', 'Перукарня, барбершоп', 'מספרה או ברבר'],
    pains: [
      { common: true, parts: ['bots', 'booking'], t: ['The phone rings while my hands are in someone’s hair', 'Телефон звонит, когда руки заняты клиентом', 'Телефон дзвонить, коли руки зайняті клієнтом', 'הטלפון מצלצל באמצע תספורת'] },
      { common: true, parts: ['booking', 'bots'], t: ['People book and simply don’t come', 'Записываются и просто не приходят', 'Записуються й просто не приходять', 'קובעים תור ופשוט לא מגיעים'] },
      { parts: ['booking'], t: ['Fridays are packed, Mondays are empty', 'По пятницам битком, по понедельникам пусто', 'По п’ятницях повно, по понеділках порожньо', 'בשישי מפוצץ ובתחילת השבוע ריק'] },
      { parts: ['crm'], t: ['Colour formulas are in a notebook or in my head', 'Формулы окрашивания в блокноте или в голове', 'Формули фарбування в блокноті або в голові', 'נוסחאות הצבע במחברת או בראש'] },
      { parts: ['finance'], t: ['Staff percentages are worked out by hand', 'Проценты мастерам считаем вручную', 'Відсотки майстрам рахуємо вручну', 'מחשבים אחוזים לעובדים ביד'] },
    ],
    volume: { label: ['Clients a week', 'Клиентов в неделю', 'Клієнтів на тиждень', 'לקוחות בשבוע'], min: 10, max: 400, start: 70 },
    value: { label: ['Average visit', 'Средний чек', 'Середній чек', 'תשלום ממוצע לביקור'], min: 50, max: 1000, start: 130 },
    lost: { label: ['Didn’t show up, a week', 'Не пришли, в неделю', 'Не прийшли, на тиждень', 'לא הגיעו לתור, בשבוע'], min: 0, max: 50, start: 6 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Any space for a haircut on Friday?', 'Есть место на стрижку в пятницу?', 'Є місце на стрижку в п’ятницю?', 'יש מקום לתספורת בשישי?'],
      ['There is 09:20 or 12:40. Which one?', 'Есть 09:20 или 12:40. Что выбираете?', 'Є 09:20 або 12:40. Що обираєте?', 'יש 09:20 או 12:40. מה מתאים?'],
      ['New booking: Friday 12:40', 'Новая запись: пятница 12:40', 'Новий запис: п’ятниця 12:40', 'תור חדש: שישי ב־12:40'],
    ],
  },
  beauty: {
    name: ['Beauty and nails', 'Косметология, ногти', 'Косметологія, нігті', 'קוסמטיקה וציפורניים'],
    pains: [
      { common: true, parts: ['booking', 'finance'], t: ['Clients cancel on the day and there is no deposit', 'Отменяют в тот же день, а предоплаты нет', 'Скасовують того ж дня, а передоплати немає', 'מבטלות באותו יום ואין מקדמה'] },
      { common: true, parts: ['bots', 'crm'], t: ['Instagram messages get lost', 'Сообщения в Instagram теряются', 'Повідомлення в Instagram губляться', 'הודעות באינסטגרם הולכות לאיבוד'] },
      { parts: ['crm', 'bots'], t: ['Clients don’t come back for the next treatment', 'Клиенты не возвращаются на следующую процедуру', 'Клієнти не повертаються на наступну процедуру', 'לקוחות לא חוזרות לטיפול הבא'] },
      { parts: ['crm', 'finance'], t: ['Hard to follow treatment packages and what is left', 'Трудно следить за абонементами и остатком процедур', 'Важко стежити за абонементами й залишком процедур', 'קשה לעקוב אחרי כרטיסיות וכמה טיפולים נשארו'] },
      { parts: ['website'], t: ['No place to show my work and prices', 'Негде показать работы и цены', 'Ніде показати роботи й ціни', 'אין איפה להציג עבודות ומחירון'] },
    ],
    volume: { label: ['Treatments a week', 'Процедур в неделю', 'Процедур на тиждень', 'טיפולים בשבוע'], min: 5, max: 250, start: 35 },
    value: { label: ['Average treatment', 'Средний чек за процедуру', 'Середній чек за процедуру', 'מחיר טיפול ממוצע'], min: 80, max: 1500, start: 220 },
    lost: { label: ['Cancelled or missed, a week', 'Отмен и неявок в неделю', 'Скасувань і неявок на тиждень', 'ביטולים ואי־הגעות, בשבוע'], min: 0, max: 30, start: 3 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['How much is a gel manicure and when can I come?', 'Сколько стоит гель-лак и когда можно прийти?', 'Скільки коштує гель-лак і коли можна прийти?', 'כמה עולה לק ג׳ל ומתי אפשר להגיע?'],
      ['Here is the price list. Wednesday 18:00 is free', 'Вот прайс. Свободно в среду в 18:00', 'Ось прайс. Вільно в середу о 18:00', 'הנה המחירון. רביעי ב־18:00 פנוי'],
      ['Deposit paid, Wednesday 18:00 is booked', 'Предоплата внесена, среда 18:00 занята', 'Передоплату внесено, середа 18:00 зайнята', 'המקדמה שולמה, רביעי ב־18:00 נקבע'],
    ],
  },
  fitness: {
    name: ['Gym or studio', 'Фитнес, йога, пилатес', 'Фітнес, йога, пілатес', 'סטודיו או חדר כושר'],
    pains: [
      { common: true, parts: ['crm', 'bots'], t: ['Members leave and we notice too late', 'Клиенты уходят, а мы замечаем слишком поздно', 'Клієнти йдуть, а ми помічаємо надто пізно', 'מתאמנים עוזבים ואנחנו מגלים מאוחר מדי'] },
      { common: true, parts: ['bots', 'crm'], t: ['After a trial class nobody follows up', 'После пробной тренировки никто не перезванивает', 'Після пробного тренування ніхто не передзвонює', 'אחרי שיעור ניסיון אף אחד לא חוזר למתעניינים'] },
      { parts: ['booking', 'bots'], t: ['Class sign-up runs in a WhatsApp group', 'Запись на занятия идёт в группе WhatsApp', 'Запис на заняття йде в групі WhatsApp', 'ההרשמה לשיעורים מתנהלת בקבוצת וואטסאפ'] },
      { parts: ['finance'], t: ['Failed card payments and expired passes slip by', 'Пропускаем неудачные списания и истёкшие абонементы', 'Пропускаємо невдалі списання й прострочені абонементи', 'מפספסים חיובים שנכשלו ומנויים שנגמרו'] },
      { parts: ['booking'], t: ['Full waiting lists next to half-empty classes', 'Лист ожидания полон, а залы полупустые', 'Лист очікування повний, а зали напівпорожні', 'רשימת המתנה מלאה לצד שיעורים חצי ריקים'] },
    ],
    volume: { label: ['Active members', 'Активных клиентов', 'Активних клієнтів', 'מנויים פעילים'], min: 20, max: 2000, start: 150 },
    value: { label: ['Monthly membership', 'Абонемент в месяц', 'Абонемент на місяць', 'מנוי חודשי'], min: 100, max: 1200, start: 320 },
    lost: { label: ['Members who leave each month', 'Уходит клиентов в месяц', 'Іде клієнтів на місяць', 'מנויים שעוזבים בחודש'], min: 0, max: 100, start: 7 },
    lostPer: 'month',
    ofVolume: true,
    demo: [
      ['Can I try a reformer Pilates class?', 'Можно прийти на пробный пилатес?', 'Можна прийти на пробний пілатес?', 'אפשר לבוא לשיעור ניסיון בפילאטיס?'],
      ['Yes, 2 places left on Monday at 19:00. Save one?', 'Да, в понедельник в 19:00 осталось 2 места. Записать?', 'Так, у понеділок о 19:00 лишилося 2 місця. Записати?', 'כן, נשארו 2 מקומות בשני ב־19:00. לשמור לך?'],
      ['Trial booked, follow-up set for the next day', 'Пробное записано, на завтра стоит напоминание связаться', 'Пробне записано, на завтра є нагадування зв’язатися', 'שיעור ניסיון נקבע, ומעקב ליום שאחרי'],
    ],
  },
  garage: {
    name: ['Garage', 'Автосервис', 'Автосервіс', 'מוסך'],
    pains: [
      { common: true, parts: ['portal', 'bots'], t: ['“Is my car ready?” calls all day', 'Весь день звонят: «Машина готова?»', 'Увесь день дзвонять: «Машина готова?»', 'כל היום מתקשרים לשאול ״הרכב מוכן?״'] },
      { common: true, parts: ['portal', 'bots'], t: ['Waiting for the customer to approve the repair', 'Ждём, пока клиент согласует ремонт', 'Чекаємо, поки клієнт погодить ремонт', 'מחכים שהלקוח יאשר את התיקון'] },
      { parts: ['crm', 'bots'], t: ['Nobody reminds customers about service or the annual test', 'Никто не напоминает о ТО и техосмотре', 'Ніхто не нагадує про ТО й техогляд', 'אף אחד לא מזכיר ללקוחות על טיפול תקופתי וטסט'] },
      { parts: ['crm'], t: ['Car history is on paper job cards', 'История машин на бумажных заказ-нарядах', 'Історія машин на паперових наряд-замовленнях', 'היסטוריית הרכב בכרטיסי עבודה מנייר'] },
      { parts: ['finance'], t: ['Parts and stock don’t add up', 'Запчасти и склад не сходятся', 'Запчастини й склад не сходяться', 'חלפים ומלאי לא מסתדרים'] },
    ],
    volume: { label: ['Cars a week', 'Машин в неделю', 'Машин на тиждень', 'רכבים בשבוע'], min: 5, max: 200, start: 30 },
    value: { label: ['Average bill per car', 'Средний чек за машину', 'Середній чек за машину', 'חשבון ממוצע לרכב'], min: 200, max: 6000, start: 1000 },
    lost: { label: ['Jobs that went elsewhere, a week', 'Ушли в другой сервис, в неделю', 'Пішли в інший сервіс, на тиждень', 'עבודות שהלכו למוסך אחר, בשבוע'], min: 0, max: 20, start: 1 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Hi, what’s happening with my Mazda?', 'Здравствуйте, что с моей Маздой?', 'Вітаю, що з моєю Маздою?', 'היי, מה קורה עם המאזדה שלי?'],
      ['The brakes need replacing. Photos and quote attached. Approve?', 'Нужно менять тормоза. Фото и смета здесь. Согласуете?', 'Треба міняти гальма. Фото й кошторис тут. Погоджуєте?', 'צריך להחליף בלמים. מצורפות תמונות והצעה. מאשרים?'],
      ['Repair approved, work can start', 'Ремонт согласован, можно начинать', 'Ремонт погоджено, можна починати', 'התיקון אושר, אפשר להתחיל'],
    ],
  },
  law: {
    name: ['Law firm', 'Юристы', 'Юристи', 'משרד עורכי דין'],
    pains: [
      { common: true, parts: ['bots', 'crm'], t: ['New enquiries wait and go to another lawyer', 'Новые обращения ждут и уходят к другому юристу', 'Нові звернення чекають і йдуть до іншого юриста', 'פניות חדשות מחכות והולכות לעורך דין אחר'] },
      { common: true, parts: ['portal'], t: ['Clients keep calling to ask what’s new in the case', 'Клиенты постоянно звонят узнать, что с делом', 'Клієнти постійно дзвонять дізнатися, що зі справою', 'לקוחות מתקשרים שוב ושוב לשאול מה חדש בתיק'] },
      { parts: ['portal', 'bots'], t: ['We chase clients for documents', 'Выпрашиваем документы у клиентов', 'Випрошуємо документи в клієнтів', 'רודפים אחרי לקוחות בשביל מסמכים'] },
      { parts: ['crm'], t: ['Deadlines and tasks live in several calendars', 'Сроки и задачи разбросаны по календарям', 'Строки й завдання розкидані по календарях', 'מועדים ומשימות מפוזרים בכמה יומנים'] },
      { parts: ['finance'], t: ['Fee instalments are not collected on time', 'Платежи по гонорару не собираем вовремя', 'Платежі за гонораром не збираємо вчасно', 'תשלומי שכר טרחה לא נגבים בזמן'] },
    ],
    volume: { label: ['New enquiries a month', 'Новых обращений в месяц', 'Нових звернень на місяць', 'פניות חדשות בחודש'], min: 3, max: 200, start: 25 },
    value: { label: ['Average fee per case', 'Средний гонорар за дело', 'Середній гонорар за справу', 'שכר טרחה ממוצע לתיק'], min: 1500, max: 60000, start: 7000 },
    lost: { label: ['Cases lost to a slow reply, a month', 'Дел потеряно из-за долгого ответа, в месяц', 'Справ втрачено через довгу відповідь, на місяць', 'תיקים שהלכו כי לא חזרנו בזמן, בחודש'], min: 0, max: 15, start: 1 },
    lostPer: 'month',
    ofVolume: true,
    demo: [
      ['I need a lawyer for buying an apartment', 'Нужен юрист для покупки квартиры', 'Потрібен юрист для купівлі квартири', 'אני צריך עורך דין לקניית דירה'],
      ['A few short questions, then we’ll set up a call', 'Пара коротких вопросов, и назначим звонок', 'Кілька коротких запитань, і призначимо дзвінок', 'כמה שאלות קצרות ונקבע שיחה'],
      ['New enquiry: property. Call today at 15:30', 'Новое обращение: недвижимость. Звонок сегодня в 15:30', 'Нове звернення: нерухомість. Дзвінок сьогодні о 15:30', 'פנייה חדשה: מקרקעין. שיחה היום ב־15:30'],
    ],
  },
  accountant: {
    name: ['Accounting and tax', 'Бухгалтерия, налоги', 'Бухгалтерія, податки', 'רואי חשבון ויועצי מס'],
    pains: [
      { common: true, parts: ['bots', 'portal'], t: ['Every month we chase clients for documents', 'Каждый месяц выбиваем документы из клиентов', 'Щомісяця вибиваємо документи з клієнтів', 'כל חודש רודפים אחרי לקוחות בשביל מסמכים'] },
      { common: true, parts: ['crm'], t: ['Hard to see whose VAT report is still open', 'Не видно, у кого ещё не сдан отчёт по НДС', 'Не видно, у кого ще не здано звіт з ПДВ', 'קשה לראות למי עוד לא הוגש דוח מע״מ'] },
      { parts: ['bots'], t: ['The same questions on WhatsApp all day', 'Весь день одни и те же вопросы в WhatsApp', 'Увесь день ті самі запитання у WhatsApp', 'אותן שאלות בוואטסאפ כל היום'] },
      { parts: ['portal'], t: ['Files arrive by email, WhatsApp and on paper', 'Файлы приходят на почту, в WhatsApp и на бумаге', 'Файли надходять на пошту, у WhatsApp і на папері', 'חומר מגיע במייל, בוואטסאפ ובקלסרים'] },
      { parts: ['finance'], t: ['Monthly fees are collected late', 'Абонплату собираем с опозданием', 'Абонплату збираємо із запізненням', 'הריטיינר החודשי נגבה באיחור'] },
    ],
    volume: { label: ['Active clients', 'Активных клиентов', 'Активних клієнтів', 'לקוחות פעילים'], min: 10, max: 800, start: 120 },
    value: { label: ['What an hour of work is worth', 'Сколько стоит час работы', 'Скільки коштує година роботи', 'שווי שעת עבודה במשרד'], min: 60, max: 600, start: 180 },
    lost: { label: ['Hours a week chasing documents', 'Часов в неделю на сбор документов', 'Годин на тиждень на збір документів', 'שעות בשבוע במרדף אחרי מסמכים'], min: 0, max: 60, start: 8 },
    lostPer: 'week',
    ofVolume: false,
    demo: [
      ['What am I still missing for this month?', 'Чего ещё не хватает за этот месяц?', 'Чого ще бракує за цей місяць?', 'מה עוד חסר לכם ממני החודש?'],
      ['The bank statement and 2 invoices. You can send them here', 'Банковская выписка и 2 счёта. Можно прислать сюда', 'Банківська виписка й 2 рахунки. Можна надіслати сюди', 'דף בנק ו־2 חשבוניות. אפשר לשלוח כאן'],
      ['Documents received and filed in the client’s folder', 'Документы получены и лежат в папке клиента', 'Документи отримано, вони в папці клієнта', 'המסמכים התקבלו ותויקו בתיק הלקוח'],
    ],
  },
  lessons: {
    name: ['Lessons and courses', 'Уроки и курсы', 'Уроки й курси', 'שיעורים וקורסים'],
    pains: [
      { common: true, parts: ['booking', 'bots'], t: ['Lessons are cancelled an hour before', 'Уроки отменяют за час до начала', 'Уроки скасовують за годину до початку', 'מבטלים שיעור שעה לפני'] },
      { common: true, parts: ['finance', 'bots'], t: ['Awkward to keep asking parents for payment', 'Неловко напоминать родителям об оплате', 'Незручно нагадувати батькам про оплату', 'לא נעים להזכיר להורים לשלם'] },
      { parts: ['booking'], t: ['Building the weekly timetable is a puzzle', 'Расписание на неделю собираем как пазл', 'Розклад на тиждень складаємо як пазл', 'מערכת השעות השבועית היא פאזל'] },
      { parts: ['crm', 'bots'], t: ['People ask about a course and then disappear', 'Спрашивают про курс и пропадают', 'Питають про курс і зникають', 'מתעניינים בקורס ואז נעלמים'] },
      { parts: ['portal'], t: ['Parents want to know how the student is doing', 'Родители хотят видеть успехи ученика', 'Батьки хочуть бачити успіхи учня', 'הורים רוצים לדעת איך התלמיד מתקדם'] },
    ],
    volume: { label: ['Lessons a week', 'Уроков в неделю', 'Уроків на тиждень', 'שיעורים בשבוע'], min: 5, max: 400, start: 40 },
    value: { label: ['Price of a lesson', 'Цена урока', 'Ціна уроку', 'מחיר לשיעור'], min: 50, max: 500, start: 150 },
    lost: { label: ['Cancelled late, a week', 'Поздних отмен в неделю', 'Пізніх скасувань на тиждень', 'שיעורים שבוטלו ברגע האחרון, בשבוע'], min: 0, max: 40, start: 3 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Noa is sick, we can’t make it today', 'Ноа заболела, сегодня не придём', 'Ноа захворіла, сьогодні не прийдемо', 'נועה חולה, לא נגיע היום'],
      ['Feel better! Move it to Thursday at 16:00?', 'Выздоравливайте! Перенести на четверг, 16:00?', 'Одужуйте! Перенести на четвер, 16:00?', 'רפואה שלמה! להעביר לחמישי ב־16:00?'],
      ['Lesson moved, the teacher was told', 'Урок перенесён, учитель предупреждён', 'Урок перенесено, вчителя попереджено', 'השיעור הועבר והמורה קיבל עדכון'],
    ],
  },
  home: {
    name: ['Repairs and technicians', 'Ремонт и мастера', 'Ремонт і майстри', 'טכנאים ובעלי מקצוע'],
    pains: [
      { common: true, parts: ['bots', 'crm'], t: ['I miss calls while I’m on a job', 'Пропускаю звонки, пока я на заказе', 'Пропускаю дзвінки, поки я на замовленні', 'מפספסים שיחות כשנמצאים בעבודה'] },
      { common: true, parts: ['crm', 'bots'], t: ['I send a quote and never follow up', 'Отправляю смету и не возвращаюсь к ней', 'Надсилаю кошторис і не повертаюся до нього', 'שולחים הצעת מחיר ושוכחים לחזור ללקוח'] },
      { parts: ['booking'], t: ['Planning who goes where is chaos', 'Кто куда едет, каждый раз хаос', 'Хто куди їде, щоразу хаос', 'בלגן בתיאום מי נוסע לאן'] },
      { parts: ['finance'], t: ['Job is done, payment is late', 'Работа сделана, а оплата задерживается', 'Роботу зроблено, а оплата затримується', 'העבודה נגמרה והתשלום מתעכב'] },
      { parts: ['website'], t: ['Work comes only by word of mouth', 'Заказы только по знакомству', 'Замовлення лише через знайомих', 'עבודות מגיעות רק מפה לאוזן'] },
    ],
    volume: { label: ['Calls for work a week', 'Обращений в неделю', 'Звернень на тиждень', 'פניות לעבודה בשבוע'], min: 3, max: 200, start: 25 },
    value: { label: ['Average job', 'Средний заказ', 'Середнє замовлення', 'עבודה ממוצעת'], min: 200, max: 15000, start: 600 },
    lost: { label: ['Calls you didn’t get to, a week', 'До скольких не дошли руки, в неделю', 'До скількох не дійшли руки, на тиждень', 'פניות שלא הספקתם לענות, בשבוע'], min: 0, max: 30, start: 3 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['The AC is leaking, can someone come today?', 'Кондиционер течёт, можете приехать сегодня?', 'Кондиціонер тече, можете приїхати сьогодні?', 'המזגן נוזל, אפשר שמישהו יגיע היום?'],
      ['Yes, between 16:00 and 18:00. What’s the address?', 'Да, с 16:00 до 18:00. Какой адрес?', 'Так, з 16:00 до 18:00. Яка адреса?', 'כן, בין 16:00 ל־18:00. מה הכתובת?'],
      ['New job added to the technician’s route', 'Новый заказ добавлен в маршрут мастера', 'Нове замовлення додано в маршрут майстра', 'עבודה חדשה נוספה למסלול של הטכנאי'],
    ],
  },
  realestate: {
    name: ['Real estate', 'Недвижимость', 'Нерухомість', 'תיווך ונדל״ן'],
    pains: [
      { common: true, parts: ['bots', 'crm'], t: ['Leads from the property portals go cold', 'Заявки с сайтов объявлений остывают', 'Заявки із сайтів оголошень охолоджуються', 'לידים מיד2 וממדלן מתקררים'] },
      { common: true, parts: ['crm'], t: ['Hard to match buyers to a new property', 'Трудно подобрать покупателей под новый объект', 'Важко підібрати покупців під новий об’єкт', 'קשה להתאים קונים לנכס חדש'] },
      { parts: ['booking', 'bots'], t: ['Endless messages to arrange a viewing', 'Бесконечная переписка ради одного показа', 'Нескінченне листування заради одного показу', 'אינסוף הודעות כדי לתאם ביקור בדירה'] },
      { parts: ['portal'], t: ['Owners ask what’s happening with their property', 'Собственники спрашивают, что с их объектом', 'Власники питають, що з їхнім об’єктом', 'בעלי נכסים שואלים מה קורה עם הדירה שלהם'] },
      { parts: ['website', 'crm'], t: ['Listings are updated in several places', 'Объекты обновляем в нескольких местах', 'Об’єкти оновлюємо в кількох місцях', 'מעדכנים נכסים בכמה מקומות במקביל'] },
    ],
    volume: { label: ['New leads a month', 'Новых заявок в месяц', 'Нових заявок на місяць', 'לידים חדשים בחודש'], min: 5, max: 500, start: 60 },
    value: { label: ['Average commission', 'Средняя комиссия', 'Середня комісія', 'עמלה ממוצעת לעסקה'], min: 3000, max: 120000, start: 30000 },
    lost: { label: ['Deals missed, a year', 'Упущенных сделок в год', 'Втрачених угод на рік', 'עסקאות שהתפספסו, בשנה'], min: 0, max: 24, start: 2 },
    lostPer: 'year',
    ofVolume: false,
    demo: [
      ['Is the 4-room flat still available?', 'Четырёхкомнатная ещё продаётся?', 'Чотирикімнатна ще продається?', 'הדירת 4 חדרים עוד רלוונטית?'],
      ['Yes. Viewings on Sunday at 18:00 or 18:30', 'Да. Показы в воскресенье в 18:00 или 18:30', 'Так. Покази в неділю о 18:00 або 18:30', 'כן. אפשר לראות בראשון ב־18:00 או ב־18:30'],
      ['Viewing set, buyer’s budget and needs saved', 'Показ назначен, бюджет и запрос покупателя сохранены', 'Показ призначено, бюджет і запит покупця збережено', 'ביקור נקבע, התקציב והדרישות נשמרו'],
    ],
  },
  other: {
    name: ['Something else', 'Другой бизнес', 'Інший бізнес', 'עסק אחר'],
    pains: [
      { common: true, parts: ['bots', 'crm'], t: ['Customers wait too long for a reply', 'Клиенты слишком долго ждут ответа', 'Клієнти надто довго чекають на відповідь', 'לקוחות מחכים יותר מדי לתשובה'] },
      { parts: ['crm'], t: ['Everything is in Excel, WhatsApp and my head', 'Всё в Excel, WhatsApp и в голове', 'Усе в Excel, WhatsApp і в голові', 'הכול באקסל, בוואטסאפ ובראש'] },
      { parts: ['booking', 'bots'], t: ['Bookings and orders are arranged by hand', 'Записи и заказы оформляем вручную', 'Записи й замовлення оформлюємо вручну', 'תורים והזמנות מתואמים ידנית'] },
      { parts: ['portal'], t: ['Customers keep asking about their order', 'Клиенты постоянно спрашивают про свой заказ', 'Клієнти постійно питають про своє замовлення', 'לקוחות שואלים כל הזמן מה עם ההזמנה'] },
      { parts: ['finance'], t: ['No clear picture of money in and out', 'Нет ясной картины по деньгам', 'Немає чіткої картини щодо грошей', 'אין תמונה ברורה של הכנסות והוצאות'] },
      { parts: ['website'], t: ['Our website brings no customers', 'Сайт не приводит клиентов', 'Сайт не приводить клієнтів', 'האתר לא מביא לקוחות'] },
    ],
    volume: { label: ['Customers a week', 'Клиентов в неделю', 'Клієнтів на тиждень', 'לקוחות בשבוע'], min: 3, max: 500, start: 40 },
    value: { label: ['Average sale', 'Средний чек', 'Середній чек', 'קנייה ממוצעת'], min: 50, max: 20000, start: 300 },
    lost: { label: ['Customers lost, a week', 'Потерянных клиентов в неделю', 'Втрачених клієнтів на тиждень', 'לקוחות שהתפספסו, בשבוע'], min: 0, max: 40, start: 3 },
    lostPer: 'week',
    ofVolume: true,
    demo: [
      ['Hi, are you open now? I’d like to order', 'Здравствуйте, вы работаете? Хочу заказать', 'Вітаю, ви працюєте? Хочу замовити', 'היי, אתם פתוחים? רציתי להזמין'],
      ['Hi! Tell me what you need and I’ll arrange it', 'Здравствуйте! Напишите, что нужно, и я всё оформлю', 'Вітаю! Напишіть, що потрібно, і я все оформлю', 'היי! כתבו מה צריך ואני אסדר'],
      ['New order saved, the team was notified', 'Новый заказ сохранён, команда уведомлена', 'Нове замовлення збережено, команду сповіщено', 'הזמנה חדשה נשמרה והצוות קיבל עדכון'],
    ],
  },
};

/** The money slider on the Ukrainian page, in hryvnias. Our own estimates: only where the slider starts, the visitor sets the figure. */
const UAH_VALUE: Record<BizId, { min: number; max: number; start: number }> = {
  dental: { min: 500, max: 30000, start: 2500 },
  clinic: { min: 400, max: 6000, start: 1000 },
  hair: { min: 200, max: 6000, start: 700 },
  beauty: { min: 300, max: 8000, start: 900 },
  fitness: { min: 400, max: 6000, start: 1500 },
  garage: { min: 500, max: 60000, start: 4000 },
  law: { min: 2000, max: 300000, start: 20000 },
  accountant: { min: 150, max: 2500, start: 500 },
  lessons: { min: 150, max: 2500, start: 450 },
  home: { min: 500, max: 100000, start: 3000 },
  realestate: { min: 5000, max: 500000, start: 50000 },
  other: { min: 100, max: 100000, start: 1000 },
};
/** The range of the money slider, in the currency of the page. */
export const valueRange = (biz: BizId, lang: Language) => (currencyFor(lang) === 'UAH' ? UAH_VALUE[biz] : PROFILES[biz].value);

const PER_MONTH = { week: 52 / 12, month: 1, year: 1 / 12 };

/** What the lost figure is worth in a month, from the visitor's own numbers; rounded, because it is an estimate. */
export const monthlyLoss = (p: Profile, value: number, lost: number) => {
  const n = value * lost * PER_MONTH[p.lostPer];
  const to = n < 1000 ? 10 : 100;
  return Math.round(n / to) * to;
};

/** Round numbers a slider stops at: small steps at the low end, large ones at the high end. */
export function stops({ min, max }: { min: number; max: number }): number[] {
  const out: number[] = [];
  const step = (v: number) => (v < 20 ? 1 : v < 100 ? 5 : v < 500 ? 10 : v < 1000 ? 50 : v < 5000 ? 100 : v < 20000 ? 500 : 5000);
  for (let v = min; v < max; v = (Math.floor(v / step(v)) + 1) * step(v)) out.push(v);
  out.push(max);
  return out;
}

/** The lost figure that goes with a volume, in the proportion the trade starts at. */
export const lostFor = (p: Profile, volume: number) => (p.ofVolume ? Math.min(p.lost.max, Math.max(1, Math.round((volume * p.lost.start) / p.volume.start))) : p.lost.start);
