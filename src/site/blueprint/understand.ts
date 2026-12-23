import type { Language } from '../../i18n/translations';
import type { PartId } from '../content';
import { BLUEPRINT } from './copy';
import { PROFILES, say, type BizId } from './profiles';

/*
  The chat's own answer when /api/chat cannot be reached: it reads what the visitor wrote for words that point to
  a kind of business and to parts, in English, Russian, Ukrainian and Hebrew, and answers from the copy.
  Words are matched as the start of a word, so "запис" finds "записываются" and "remind" finds "reminders".
*/

const BIZ_WORDS: Record<Exclude<BizId, 'other'>, string[]> = {
  dental: ['dental', 'dentist', 'teeth', 'стомат', 'зубн', 'שיניים', 'שיננית', 'אורתודונט'],
  hair: ['hair', 'barber', 'барбер', 'парикмахер', 'перукар', 'стрижк', 'מספר', 'ברבר', 'תספור', 'שיער'],
  beauty: ['salon', 'beauty', ' spa ', ' spa,', ' spa.', 'nail', 'cosmet', 'lash', 'brow', 'салон', 'красот', 'маникюр', 'манікюр', 'косметол', 'ресниц', 'вій', 'краси', 'ספא', 'ציפורנ', 'יופי', 'קוסמטי', 'ריסים'],
  fitness: ['gym', 'fitness', 'yoga', 'pilates', 'crossfit', 'trainer', 'фитнес', 'фітнес', 'йог', 'пилатес', 'пілатес', 'спортзал', 'тренер', 'כושר', 'יוגה', 'פילאטיס', 'מאמן', 'סטודיו'],
  garage: [' car ', ' car,', ' car.', ' cars', 'auto', 'garage', 'mechanic', 'tyre', 'авто', ' сто ', 'шиномонт', 'автосервис', 'автосервіс', 'מוסך', 'רכב', 'צמיגים'],
  accountant: ['accountant', 'accounting firm', 'bookkeep', 'tax advis', 'бухгалт', 'רואה חשבון', 'רואי חשבון', 'יועץ מס', 'יועצי מס', 'הנהלת חשבונות'],
  law: ['law', 'lawyer', 'legal', 'attorney', 'юрист', 'адвокат', 'нотари', 'עורך דין', 'עורכי דין', 'משפט'],
  realestate: ['real estate', 'realtor', 'property agen', 'недвижим', 'нерухом', 'риелтор', 'ріелтор', 'риэлтор', 'תיווך', 'מתווכ', 'נדל'],
  home: ['plumb', 'electrician', 'technician', 'handyman', 'renovat', 'air condition', 'сантехник', 'сантехнік', 'электрик', 'електрик', 'мастер на дом', 'кондиционер', 'кондиціонер', 'אינסטלט', 'חשמלא', 'טכנא', 'שיפוצ', 'מזגנ', 'הנדימן'],
  lessons: ['school', 'courses', 'online course', 'tutor', 'lesson', 'student', 'academy', 'школ', 'курс', 'репетит', 'урок', 'учени', 'учні', 'студент', 'академ', 'בית ספר', 'קורס', 'שיעור', 'תלמיד', 'מורה'],
  clinic: ['clinic', 'doctor', 'medical', 'patient', 'клиник', 'врач', 'медиц', 'пациент', 'клінік', 'лікар', 'пацієнт', 'מרפא', 'קליניק', 'רופא', 'מטופל', 'physio', 'therap', 'psycholog', 'терапевт', 'психолог', 'физиотерап', 'фізіотерап', 'массаж', 'масаж', 'פיזיותרפ', 'מטפל', 'פסיכולוג'],
};

const PART_WORDS: Record<PartId, string[]> = {
  website: ['site', 'website', 'landing', 'web page', 'google', 'seo', 'сайт', 'лендинг', 'лендінг', 'אתר', 'דף נחיתה'],
  booking: ['book', 'appointment', 'calendar', 'schedul', 'no-show', 'noshow', 'forget', 'remind', 'slot', 'запис', 'календар', 'расписан', 'розклад', 'напомин', 'нагад', 'неявк', 'забыва', 'забува', 'תור', 'יומן', 'תזכור', 'שוכח', 'זימון', 'ביטול'],
  crm: ['crm', 'client base', 'customer base', 'client list', 'database', 'excel', 'spreadsheet', 'pipeline', 'sales', 'leads', 'notebook', 'history', 'база', 'баз клиент', 'клиентск', 'клієнтськ', 'таблиц', 'воронк', 'продаж', 'лиды', 'лідів', 'ліди', 'блокнот', 'истори', 'істор', 'בסיס לקוחות', 'רשימת לקוחות', 'מאגר', 'אקסל', 'מכירות', 'לידים', 'היסטוריה'],
  bots: ['whatsapp', 'telegram', 'bot', 'message', 'reply', 'respond', 'instagram', ' dm', 'chat', 'night', 'бот', 'сообщен', 'повідом', 'отвеч', 'ответ', 'відпов', 'ватсап', 'вотсап', 'телеграм', 'инстаграм', 'інстаграм', 'директ', 'ночь', 'ніч', 'בוט', 'וואטסאפ', 'ווטסאפ', 'הודעות', 'טלגרם', 'אינסטגרם', 'עונים', 'לענות'],
  portal: ['portal', 'status', 'progress', 'update', 'order status', 'project', 'document', 'contract', 'кабинет', 'кабінет', 'статус', 'документ', 'договор', 'договір', 'заказ', 'замовлен', 'проект', 'проєкт', 'פורטל', 'סטטוס', 'מסמכ', 'חוזה', 'הזמנ', 'פרויקט', 'עדכונ'],
  finance: ['payment', 'pay ', 'pays', 'paid', 'invoice', 'salary', 'payroll', 'commission', 'stock', 'inventory', 'accounting', 'money', 'revenue', 'report', 'deposit', 'оплат', 'платеж', 'платіж', 'платежі', 'счет', 'счёт', 'зарплат', 'склад', 'процент', 'відсот', 'выручк', 'виторг', 'финанс', 'фінанс', 'рахун', 'предоплат', 'передоплат', 'отчет', 'звіт', 'תשלומ', 'חשבונית', 'משכורת', 'מלאי', 'עמל', 'הכנסות', 'דוח', 'כסף', 'מקדמה'],
};

const CUSTOM_WORDS = ['integrat', 'api', 'mobile app', 'an app', ' ai ', ' ai,', ' ai.', 'artificial', 'dashboard', '1c', 'erp', 'warehouse system', 'интеграц', 'інтеграц', 'приложен', 'мобильн', 'мобільн', 'застосун', 'додаток', 'дашборд', 'искусствен', 'штучн', 'אינטגרצ', 'אפליקצי', 'דשבורד', 'בינה מלאכותית'];

const ORDER: PartId[] = ['website', 'booking', 'crm', 'bots', 'portal', 'finance'];

/** true when a word in the text starts with the stem (multi-word stems match anywhere) */
function has(text: string, stem: string) {
  if (stem.includes(' ')) return text.includes(stem);
  const i = text.indexOf(stem);
  if (i < 0) return false;
  // a stem counts at the start of a word; Hebrew words often carry a one-letter prefix (ו, ב, ל, ה, מ, ש, כ)
  for (let at = i; at >= 0; at = text.indexOf(stem, at + 1)) {
    const before = text[at - 1];
    if (!before || /[\s.,;:!?()"'«»\-–—/]/.test(before)) return true;
    if (/[֐-׿]/.test(stem[0]) && 'ובלהמשכ'.includes(before) && (!text[at - 2] || /\s/.test(text[at - 2]))) return true;
  }
  return false;
}

export interface Understood {
  reply: string;
  parts: PartId[];
  custom: boolean;
  business: string;
  chips: string[];
  ready: boolean;
  brief: string;
}

/** The kind of business the words point to, if any. */
export function detectBiz(texts: string[]): Exclude<BizId, 'other'> | undefined {
  const text = ` ${texts.join(' \n ').toLowerCase()} `;
  return (Object.keys(BIZ_WORDS) as Exclude<BizId, 'other'>[]).find((b) => BIZ_WORDS[b].some((w) => has(text, w)));
}

export function understand(lang: Language, visitorTexts: string[]): Understood {
  const t = BLUEPRINT[lang];
  const text = ` ${visitorTexts.join(' \n ').toLowerCase()} `;
  const biz = detectBiz(visitorTexts);
  const parts = new Set<PartId>(ORDER.filter((p) => PART_WORDS[p].some((w) => has(text, w))));
  const custom = CUSTOM_WORDS.some((w) => has(text, w));
  const business = biz ? say(PROFILES[biz].name, lang) : '';

  if (!biz && !parts.size && !custom) {
    return { reply: t.local.needMore, parts: [], custom: false, business: '', chips: [], ready: false, brief: '' };
  }
  // a known business with no clear need gets what its field needs most; an unknown one the core
  if (!parts.size && !custom) (biz ? PROFILES[biz].pains.filter((p) => p.common).flatMap((p) => p.parts) : (['website', 'booking', 'crm'] as PartId[])).forEach((p) => parts.add(p));
  // bookings from the web need the website
  if (parts.has('booking') && !parts.has('website')) parts.add('website');

  const chosen = ORDER.filter((p) => parts.has(p));
  const whys = chosen.map((p) => t.local.why[p]);
  const joined = lang === 'he' ? listHe(whys) : list(whys, AND[lang]);
  const reply = [t.local.lead(business), `${t.local.start} ${joined}.`, custom ? t.local.custom : '', t.local.next].filter(Boolean).join(' ');
  const words = visitorTexts.map((x) => x.trim()).filter(Boolean).join(' ');
  return { reply, parts: chosen, custom, business, chips: t.local.chips, ready: true, brief: t.briefLocal(words) };
}

const AND: Record<Language, string> = { en: 'and', ru: 'и', uk: 'і', he: 'ו' };
const list = (xs: string[], and: string) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join('; ')} ${and} ${xs[xs.length - 1]}`);
const listHe = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join('; ')} ${/^[A-Za-z]/.test(xs[xs.length - 1]) ? 'ו־' : 'ו'}${xs[xs.length - 1]}`);
