import type { Language } from '../i18n/translations';
import type { Route } from './content';
import type { LegalRoute } from './legalCopy';

/* Strings that belong to the 2026 redesign (bracket labels, giant words, the hero and the stage). */

export interface BrandCopy {
  giant: Record<Exclude<Route, LegalRoute>, string>;
  menu: string;
  close: string;
  heroKicker: string;
  heroH1: string;
  heroCities: string;
  heroFact: string;
  builds: { what: string; brand: string; does: string; left: string; right: string; parts: string };
  stage: { label: string; scroll: string; from: string };
  ticker: string[];
  footer: { line: string; hello: string; menu: string; social: string };
  team: string;
}

export const BRAND: Record<Language, BrandCopy> = {
  en: {
    giant: { home: 'SYSTEMS', systems: 'PARTS', pricing: 'PRICE', studio: 'ABOUT', contact: 'HELLO', credits: 'CREDITS' },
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
    giant: { home: 'СИСТЕМЫ', systems: 'МОДУЛИ', pricing: 'ЦЕНА', studio: 'О НАС', contact: 'ПРИВЕТ', credits: 'АВТОРЫ' },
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
    giant: { home: 'СИСТЕМИ', systems: 'МОДУЛІ', pricing: 'ЦІНА', studio: 'ПРО НАС', contact: 'ПРИВІТ', credits: 'АВТОРИ' },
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
    giant: { home: 'מערכות', systems: 'רכיבים', pricing: 'מחיר', studio: 'אודות', contact: 'שלום', credits: 'קרדיטים' },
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
