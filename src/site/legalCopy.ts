import type { Language } from '../i18n/translations';

/*
  Privacy, terms and accessibility, in four languages, written for Israeli law (Dec 2026):
  Privacy Protection Law s.11 (notice when asking for data), the service-accessibility regulations
  (reg. 35 and its sub-regulations, Israeli Standard 5568 AA) and the Consumer Protection Law.
  Not a lawyer's text. Keep it true: change it when the site starts collecting, storing or tracking something new.
*/

/** Who runs the site. Empty fields are not shown. A trader selling at a distance must show name, ID number and address. */
export const OPERATOR = {
  legalName: '',
  idNumber: '',
  address: '',
  email: 'info@brytech.pro',
};

export const LEGAL_UPDATED = '2026-12-16';

export type LegalRoute = 'privacy' | 'terms' | 'accessibility';
export const LEGAL_ROUTES: LegalRoute[] = ['privacy', 'terms', 'accessibility'];

interface Doc {
  nav: string;
  h1: string;
  lead: string;
  description: string;
  sections: { h: string; p?: string; ul?: string[] }[];
}

export interface LegalCopy {
  updated: string;
  labels: Record<keyof typeof OPERATOR, string>;
  contact: string;
  /** shown beside the forms; a link to the privacy policy follows each */
  noticeLead: string;
  noticeChat: string;
  noticeForm: string;
  motionOff: string;
  motionOn: string;
  docs: Record<LegalRoute, Doc>;
}

export const LEGAL: Record<Language, LegalCopy> = {
  en: {
    updated: 'Last updated',
    labels: { legalName: 'Business name', idNumber: 'Business ID', address: 'Address', email: 'Email' },
    contact: 'Contact',
    noticeLead: 'The law does not require you to give these details, but without a contact we can’t reply. BryTech uses them to answer you and prepare your offer.',
    noticeChat: 'Your messages are used to prepare your plan, and an AI service may write the answers. Please don’t enter sensitive personal details.',
    noticeForm: 'The law does not require you to fill in this form. It opens WhatsApp or Telegram with your text, and nothing reaches us until you send it there.',
    motionOff: 'Stop motion',
    motionOn: 'Allow motion',
    docs: {
      privacy: {
        nav: 'Privacy',
        h1: 'Privacy policy',
        lead: 'What this site collects, why, who receives it and how to have it corrected or deleted.',
        description: 'What personal details brytech.pro collects, why, who receives them, and how to see, correct or delete them.',
        sections: [
          { h: 'Who is responsible', p: 'BryTech, the studio of Boris Brygin and Danil Brygin, controls the personal details collected on this site. The contact details are at the end of this page.' },
          {
            h: 'What we collect',
            ul: [
              'System blueprint: your name, phone, Telegram or email, what you write about your business, the conversation in the chat, your choices and a convenient time to contact you.',
              'Contact form: its text opens in WhatsApp or Telegram. It reaches us only if you send it there.',
              'Messages you send us on WhatsApp, Telegram or Instagram.',
              'Technical data: our hosting provider processes your IP address to deliver pages, and we use it briefly to block spam.',
            ],
          },
          { h: 'Do you have to give it', p: 'No. No law requires it; it is your choice. Without contact details we can’t answer you or prepare an offer.' },
          { h: 'What we use it for', p: 'To answer you, prepare a plan and a price, and carry out the work if you order it. We don’t sell personal details. We don’t send advertising unless you agreed to receive it.' },
          {
            h: 'Who receives it',
            p: 'Boris and Danil Brygin, and the services that run the site and deliver messages, only for these purposes:',
            ul: [
              'Vercel: hosting.',
              'Telegram: delivers your request to us.',
              'Upstash: stores requests, when storage is on.',
              'Anthropic: writes answers in the chat, when the AI assistant is on.',
              'WhatsApp, Telegram or Instagram: if you choose to write to us there.',
            ],
          },
          { h: 'Where it is kept', p: 'These services may store data outside Israel. By sending a request you agree to that transfer.' },
          { h: 'How long we keep it', p: 'For as long as we need it for our conversation or project, or as the law requires, for example for accounting. You can ask us to delete it earlier.' },
          { h: 'Cookies and browser storage', p: 'We don’t use advertising or analytics cookies. The site stores your language, your motion setting and, if you use it, your client area data in your own browser. You can clear it in the browser settings.' },
          { h: 'Your rights', p: 'You may see the details we hold about you and ask us to correct them, under sections 13 and 14 of the Privacy Protection Law, 1981. You may also ask us to delete them. Write to us using the contacts below. You can also contact Israel’s Privacy Protection Authority.' },
          { h: 'Security', p: 'The site works over an encrypted connection, and the list of requests is protected by a password. No system is completely secure, so please don’t send passwords, card numbers or medical details through the site.' },
        ],
      },
      terms: {
        nav: 'Terms',
        h1: 'Terms of use',
        lead: 'What the prices, examples and answers on this site mean.',
        description: 'Terms of use of brytech.pro: prices, examples, the chat assistant, ownership and cancellation.',
        sections: [
          { h: 'About the site', p: 'The site describes the services of BryTech, which builds custom business systems. Using it doesn’t create an order. Work starts only after we agree on it in writing.' },
          { h: 'Prices', p: 'Prices are in Israeli shekels, before VAT, one-time, for each part or package as standard. Fees of outside providers (for example WhatsApp Business API, SMS and card processing) are paid to the provider. Before work starts you receive a written offer with the scope, the schedule, the payment terms and the full price, including VAT where it applies. That offer is the binding one.' },
          { h: 'Build times', p: 'Build times are estimates in working days. The written offer sets the schedule.' },
          { h: 'Examples', p: 'The business scenarios, chats, names and figures in the screens are illustrations. They are not client reviews and don’t promise a result.' },
          { h: 'Chat assistant', p: 'The answers in the system blueprint may be written by AI and may contain mistakes. They are not a binding offer and not legal, tax or medical advice.' },
          { h: 'Ownership', p: 'The code and the data of the system we build for you belong to your business, as the written agreement sets out. The texts, design and code of this site belong to BryTech. Photographs and logos belong to their owners.' },
          { h: 'Cancellation', p: 'If the Consumer Protection Law, 1981 gives you a right to cancel, nothing here limits it. To cancel, write to us using the contacts below. Other cancellation terms are set in the written agreement.' },
          { h: 'Other sites', p: 'Links lead to services we don’t run, such as WhatsApp and Telegram. Their own terms apply there.' },
        ],
      },
      accessibility: {
        nav: 'Accessibility',
        h1: 'Accessibility statement',
        lead: 'We want everyone to be able to use this site. Here is what we have done and how to tell us about a problem.',
        description: 'Accessibility statement of brytech.pro: what was adapted, known limits and how to report a problem.',
        sections: [
          { h: 'The standard we work to', p: 'We work to Israeli Standard 5568 at level AA, which is based on WCAG 2.0. We check the site ourselves with automated tools and the keyboard. It has not been audited by an independent accessibility expert.' },
          {
            h: 'What we adapted',
            ul: [
              'The menu, forms and dialogs work from the keyboard, and the focused element is outlined.',
              'A link at the top of each page skips to the content.',
              'Pages have headings, landmarks and labels for screen readers, and photographs have descriptions.',
              'The site can be enlarged in the browser, and it reads right to left in Hebrew.',
              'Moving elements can be stopped with the button below or in the footer. The site also follows the “reduce motion” setting of your device.',
            ],
          },
          { h: 'Known limits', p: 'Large decorative words and illustrations are hidden from screen readers, and their meaning is repeated in text. WhatsApp, Telegram and Instagram are outside our control.' },
          { h: 'Found a problem?', p: 'Write to us using the contacts below. Tell us the page, what you tried to do and which browser or assistive technology you use. We will fix it or give you the information in another way.' },
        ],
      },
    },
  },
  ru: {
    updated: 'Обновлено',
    labels: { legalName: 'Название бизнеса', idNumber: 'Номер бизнеса', address: 'Адрес', email: 'Почта' },
    contact: 'Связь',
    noticeLead: 'Закон не обязывает вас давать эти данные, но без контакта мы не сможем ответить. BryTech использует их, чтобы ответить вам и подготовить предложение.',
    noticeChat: 'Сообщения нужны, чтобы подготовить ваш план; ответы может писать ИИ-сервис. Пожалуйста, не указывайте чувствительные личные данные.',
    noticeForm: 'Закон не обязывает вас заполнять форму. Она откроет WhatsApp или Telegram с вашим текстом, и мы ничего не получим, пока вы не отправите его там.',
    motionOff: 'Остановить движение',
    motionOn: 'Включить движение',
    docs: {
      privacy: {
        nav: 'Конфиденциальность',
        h1: 'Политика конфиденциальности',
        lead: 'Какие данные собирает сайт, зачем, кто их получает и как их исправить или удалить.',
        description: 'Какие личные данные собирает brytech.pro, зачем, кто их получает и как их посмотреть, исправить или удалить.',
        sections: [
          { h: 'Кто отвечает за данные', p: 'За личные данные, собранные на сайте, отвечает BryTech, студия, которую основали Борис и Данил Брыгины. Контакты указаны в конце страницы.' },
          {
            h: 'Что мы собираем',
            ul: [
              'План системы: имя, телефон, Telegram или почта, то, что вы пишете о бизнесе, переписка в чате, ваш выбор и удобное время для связи.',
              'Форма контактов: её текст открывается в WhatsApp или Telegram. Мы получим его, только если вы отправите его там.',
              'Сообщения, которые вы пишете нам в WhatsApp, Telegram или Instagram.',
              'Технические данные: хостинг обрабатывает ваш IP-адрес, чтобы показать страницы, а мы недолго используем его для защиты от спама.',
            ],
          },
          { h: 'Обязаны ли вы давать данные', p: 'Нет. Закон этого не требует, решаете вы. Без контакта мы не сможем ответить или подготовить предложение.' },
          { h: 'Зачем они нужны', p: 'Чтобы ответить вам, подготовить план и цену и выполнить работу, если вы её закажете. Мы не продаём личные данные и не присылаем рекламу без вашего согласия.' },
          {
            h: 'Кто их получает',
            p: 'Борис и Данил Брыгины, а также сервисы, на которых работает сайт и доставка сообщений, только для этих целей:',
            ul: [
              'Vercel: хостинг.',
              'Telegram: доставляет нам вашу заявку.',
              'Upstash: хранит заявки, когда хранилище включено.',
              'Anthropic: пишет ответы в чате, когда включён ИИ-помощник.',
              'WhatsApp, Telegram или Instagram: если вы пишете нам там.',
            ],
          },
          { h: 'Где они хранятся', p: 'Эти сервисы могут хранить данные за пределами Израиля. Отправляя заявку, вы соглашаетесь на такую передачу.' },
          { h: 'Сколько мы их храним', p: 'Пока они нужны для переписки или проекта либо пока этого требует закон, например для бухгалтерии. Вы можете попросить удалить их раньше.' },
          { h: 'Cookie и память браузера', p: 'Мы не используем рекламные и аналитические cookie. Язык, настройка движения и, если вы им пользуетесь, данные кабинета клиента хранятся в вашем браузере. Их можно удалить в его настройках.' },
          { h: 'Ваши права', p: 'По статьям 13 и 14 Закона о защите частной жизни 1981 года вы можете посмотреть свои данные и попросить их исправить. Вы также можете попросить их удалить. Напишите нам по контактам ниже. Можно обратиться и в Управление по защите частной жизни Израиля.' },
          { h: 'Безопасность', p: 'Сайт работает по зашифрованному соединению, а список заявок защищён паролем. Полностью безопасных систем не бывает, поэтому не отправляйте через сайт пароли, номера карт и медицинские данные.' },
        ],
      },
      terms: {
        nav: 'Условия',
        h1: 'Условия использования',
        lead: 'Что означают цены, примеры и ответы на этом сайте.',
        description: 'Условия использования brytech.pro: цены, примеры, помощник в чате, права и отмена.',
        sections: [
          { h: 'О сайте', p: 'Сайт описывает услуги BryTech, студии систем для бизнеса. Пользование сайтом не создаёт заказа. Работа начинается только после письменной договорённости.' },
          { h: 'Цены', p: 'Цены указаны в израильских шекелях без НДС, это разовая стандартная цена каждого модуля или пакета. Услуги внешних сервисов (например, WhatsApp Business API, SMS и эквайринг) оплачиваются провайдеру. До начала работ вы получаете письменное предложение: объём, сроки, условия оплаты и полная цена, включая НДС, если он применяется. Обязывает именно оно.' },
          { h: 'Сроки', p: 'Сроки на сайте примерные, в рабочих днях. Точный график указан в письменном предложении.' },
          { h: 'Примеры', p: 'Сценарии бизнесов, переписки, имена и цифры на экранах приведены для иллюстрации. Это не отзывы клиентов и не обещание результата.' },
          { h: 'Помощник в чате', p: 'Ответы в плане системы может писать ИИ, в них возможны ошибки. Это не обязывающее предложение и не юридическая, налоговая или медицинская консультация.' },
          { h: 'Права', p: 'Код и данные системы, которую мы строим для вас, принадлежат вашему бизнесу, как указано в письменном договоре. Тексты, дизайн и код этого сайта принадлежат BryTech. Фотографии и логотипы принадлежат их владельцам.' },
          { h: 'Отмена', p: 'Если Закон о защите потребителя 1981 года даёт вам право отменить сделку, эти условия его не ограничивают. Чтобы отменить, напишите нам по контактам ниже. Остальные условия отмены указаны в письменном договоре.' },
          { h: 'Другие сайты', p: 'Ссылки ведут на сервисы, которыми мы не управляем, например WhatsApp и Telegram. Там действуют их условия.' },
        ],
      },
      accessibility: {
        nav: 'Доступность',
        h1: 'Заявление о доступности',
        lead: 'Мы хотим, чтобы сайтом мог пользоваться каждый. Здесь то, что мы сделали, и как сообщить о проблеме.',
        description: 'Заявление о доступности brytech.pro: что сделано, какие есть ограничения и как сообщить о проблеме.',
        sections: [
          { h: 'На какой стандарт мы ориентируемся', p: 'Мы ориентируемся на израильский стандарт 5568, уровень AA, основанный на WCAG 2.0. Проверяем сайт сами: автоматическими инструментами и с клавиатуры. Независимый эксперт по доступности его не проверял.' },
          {
            h: 'Что сделано',
            ul: [
              'Меню, формы и окна работают с клавиатуры, элемент в фокусе выделен рамкой.',
              'Ссылка в начале каждой страницы ведёт сразу к содержанию.',
              'У страниц есть заголовки, области и подписи для программ чтения с экрана, у фотографий есть описания.',
              'Сайт можно увеличить в браузере, а на иврите он читается справа налево.',
              'Движение можно остановить кнопкой ниже или внизу сайта. Сайт также учитывает настройку «уменьшить движение» на вашем устройстве.',
            ],
          },
          { h: 'Известные ограничения', p: 'Крупные декоративные слова и иллюстрации скрыты от программ чтения с экрана, их смысл повторён в тексте. WhatsApp, Telegram и Instagram от нас не зависят.' },
          { h: 'Нашли проблему?', p: 'Напишите нам по контактам ниже: какая страница, что вы пытались сделать и какой у вас браузер или вспомогательная программа. Мы исправим проблему или дадим информацию другим способом.' },
        ],
      },
    },
  },
  uk: {
    updated: 'Оновлено',
    labels: { legalName: 'Назва бізнесу', idNumber: 'Номер бізнесу', address: 'Адреса', email: 'Пошта' },
    contact: 'Зв’язок',
    noticeLead: 'Закон не зобов’язує вас надавати ці дані, але без контакту ми не зможемо відповісти. BryTech використовує їх, щоб відповісти вам і підготувати пропозицію.',
    noticeChat: 'Повідомлення потрібні, щоб підготувати ваш план; відповіді може писати ШІ-сервіс. Будь ласка, не вказуйте чутливі особисті дані.',
    noticeForm: 'Закон не зобов’язує вас заповнювати форму. Вона відкриє WhatsApp або Telegram з вашим текстом, і ми нічого не отримаємо, доки ви не надішлете його там.',
    motionOff: 'Зупинити рух',
    motionOn: 'Увімкнути рух',
    docs: {
      privacy: {
        nav: 'Конфіденційність',
        h1: 'Політика конфіденційності',
        lead: 'Які дані збирає сайт, навіщо, хто їх отримує і як їх виправити або видалити.',
        description: 'Які особисті дані збирає brytech.pro, навіщо, хто їх отримує і як їх переглянути, виправити чи видалити.',
        sections: [
          { h: 'Хто відповідає за дані', p: 'За особисті дані, зібрані на сайті, відповідає BryTech, студія, яку заснували Борис і Даніл Бригіни. Контакти наведено в кінці сторінки.' },
          {
            h: 'Що ми збираємо',
            ul: [
              'План системи: ім’я, телефон, Telegram або пошта, те, що ви пишете про бізнес, листування в чаті, ваш вибір і зручний час для зв’язку.',
              'Форма контактів: її текст відкривається у WhatsApp або Telegram. Ми отримаємо його, лише якщо ви надішлете його там.',
              'Повідомлення, які ви пишете нам у WhatsApp, Telegram або Instagram.',
              'Технічні дані: хостинг обробляє вашу IP-адресу, щоб показати сторінки, а ми недовго використовуємо її для захисту від спаму.',
            ],
          },
          { h: 'Чи зобов’язані ви надавати дані', p: 'Ні. Закон цього не вимагає, вирішуєте ви. Без контакту ми не зможемо відповісти або підготувати пропозицію.' },
          { h: 'Навіщо вони потрібні', p: 'Щоб відповісти вам, підготувати план і ціну та виконати роботу, якщо ви її замовите. Ми не продаємо особисті дані й не надсилаємо реклами без вашої згоди.' },
          {
            h: 'Хто їх отримує',
            p: 'Борис і Даніл Бригіни, а також сервіси, на яких працює сайт і доставка повідомлень, лише для цих цілей:',
            ul: [
              'Vercel: хостинг.',
              'Telegram: доставляє нам вашу заявку.',
              'Upstash: зберігає заявки, коли сховище увімкнено.',
              'Anthropic: пише відповіді в чаті, коли увімкнено ШІ-помічника.',
              'WhatsApp, Telegram або Instagram: якщо ви пишете нам там.',
            ],
          },
          { h: 'Де вони зберігаються', p: 'Ці сервіси можуть зберігати дані за межами Ізраїлю. Надсилаючи заявку, ви погоджуєтеся на таку передачу.' },
          { h: 'Скільки ми їх зберігаємо', p: 'Доки вони потрібні для листування чи проєкту або доки цього вимагає закон, наприклад для бухгалтерії. Ви можете попросити видалити їх раніше.' },
          { h: 'Cookie і пам’ять браузера', p: 'Ми не використовуємо рекламні та аналітичні cookie. Мова, налаштування руху і, якщо ви ним користуєтеся, дані кабінету клієнта зберігаються у вашому браузері. Їх можна видалити в його налаштуваннях.' },
          { h: 'Ваші права', p: 'За статтями 13 і 14 Закону про захист приватності 1981 року ви можете переглянути свої дані й попросити їх виправити. Ви також можете попросити їх видалити. Напишіть нам за контактами нижче. Можна звернутися й до Управління із захисту приватності Ізраїлю.' },
          { h: 'Безпека', p: 'Сайт працює через зашифроване з’єднання, а список заявок захищено паролем. Повністю безпечних систем не буває, тому не надсилайте через сайт паролі, номери карток і медичні дані.' },
        ],
      },
      terms: {
        nav: 'Умови',
        h1: 'Умови використання',
        lead: 'Що означають ціни, приклади та відповіді на цьому сайті.',
        description: 'Умови використання brytech.pro: ціни, приклади, помічник у чаті, права і скасування.',
        sections: [
          { h: 'Про сайт', p: 'Сайт описує послуги BryTech, студії систем для бізнесу. Користування сайтом не створює замовлення. Робота починається лише після письмової домовленості.' },
          { h: 'Ціни', p: 'Ціни вказано в гривнях без ПДВ, це разова стандартна ціна кожного модуля або пакета. Ціни в гривнях діють лише для бізнесів, які працюють в Україні; для інших бізнесів діють ціни в шекелях, вказані на сторінках сайту іншими мовами. Послуги зовнішніх сервісів (наприклад, WhatsApp Business API, SMS та еквайринг) оплачуються провайдеру. До початку робіт ви отримуєте письмову пропозицію: обсяг, терміни, умови оплати й повна ціна, включно з ПДВ, якщо він застосовується. Зобов’язує саме вона.' },
          { h: 'Терміни', p: 'Терміни на сайті орієнтовні, у робочих днях. Точний графік указано в письмовій пропозиції.' },
          { h: 'Приклади', p: 'Сценарії бізнесів, листування, імена й цифри на екранах наведено для ілюстрації. Це не відгуки клієнтів і не обіцянка результату.' },
          { h: 'Помічник у чаті', p: 'Відповіді в плані системи може писати ШІ, у них можливі помилки. Це не зобов’язальна пропозиція і не юридична, податкова чи медична консультація.' },
          { h: 'Права', p: 'Код і дані системи, яку ми будуємо для вас, належать вашому бізнесу, як указано в письмовому договорі. Тексти, дизайн і код цього сайту належать BryTech. Фотографії та логотипи належать їхнім власникам.' },
          { h: 'Скасування', p: 'Якщо Закон про захист споживача 1981 року дає вам право скасувати угоду, ці умови його не обмежують. Щоб скасувати, напишіть нам за контактами нижче. Інші умови скасування вказано в письмовому договорі.' },
          { h: 'Інші сайти', p: 'Посилання ведуть на сервіси, якими ми не керуємо, наприклад WhatsApp і Telegram. Там діють їхні умови.' },
        ],
      },
      accessibility: {
        nav: 'Доступність',
        h1: 'Заява про доступність',
        lead: 'Ми хочемо, щоб сайтом міг користуватися кожен. Тут те, що ми зробили, і як повідомити про проблему.',
        description: 'Заява про доступність brytech.pro: що зроблено, які є обмеження і як повідомити про проблему.',
        sections: [
          { h: 'На який стандарт ми орієнтуємося', p: 'Ми орієнтуємося на ізраїльський стандарт 5568, рівень AA, що базується на WCAG 2.0. Перевіряємо сайт самі: автоматичними інструментами і з клавіатури. Незалежний експерт із доступності його не перевіряв.' },
          {
            h: 'Що зроблено',
            ul: [
              'Меню, форми та вікна працюють з клавіатури, елемент у фокусі виділено рамкою.',
              'Посилання на початку кожної сторінки веде одразу до змісту.',
              'Сторінки мають заголовки, області та підписи для програм читання з екрана, фотографії мають описи.',
              'Сайт можна збільшити в браузері, а івритом він читається справа наліво.',
              'Рух можна зупинити кнопкою нижче або внизу сайту. Сайт також враховує налаштування «зменшити рух» на вашому пристрої.',
            ],
          },
          { h: 'Відомі обмеження', p: 'Великі декоративні слова та ілюстрації приховано від програм читання з екрана, їхній зміст повторено в тексті. WhatsApp, Telegram та Instagram від нас не залежать.' },
          { h: 'Знайшли проблему?', p: 'Напишіть нам за контактами нижче: яка сторінка, що ви намагалися зробити і який у вас браузер чи допоміжна програма. Ми виправимо проблему або надамо інформацію іншим способом.' },
        ],
      },
    },
  },
  he: {
    updated: 'עודכן לאחרונה',
    labels: { legalName: 'שם העסק', idNumber: 'מספר עוסק', address: 'כתובת', email: 'דוא"ל' },
    contact: 'יצירת קשר',
    noticeLead: 'אין חובה חוקית למסור את הפרטים, אך בלי פרטי קשר לא נוכל לענות. BryTech משתמשת בהם כדי לענות לכם ולהכין הצעה.',
    noticeChat: 'ההודעות משמשות להכנת התוכנית שלכם, וייתכן שהתשובות נכתבות בידי שירות בינה מלאכותית. אנא אל תכתבו מידע אישי רגיש.',
    noticeForm: 'אין חובה חוקית למלא את הטופס. הוא פותח וואטסאפ או טלגרם עם הטקסט שלכם, ודבר לא מגיע אלינו עד שתשלחו אותו שם.',
    motionOff: 'עצירת תנועה',
    motionOn: 'הפעלת תנועה',
    docs: {
      privacy: {
        nav: 'פרטיות',
        h1: 'מדיניות פרטיות',
        lead: 'איזה מידע האתר אוסף, לשם מה, מי מקבל אותו ואיך אפשר לתקן או למחוק אותו.',
        description: 'איזה מידע אישי נאסף באתר brytech.pro, לשם מה, מי מקבל אותו ואיך אפשר לעיין בו, לתקן או למחוק אותו.',
        sections: [
          { h: 'מי אחראי על המידע', p: 'BryTech, הסטודיו של בוריס בריגין ודניל בריגין, היא בעלת השליטה במידע האישי שנאסף באתר. פרטי הקשר מופיעים בסוף העמוד.' },
          {
            h: 'מה אנחנו אוספים',
            ul: [
              'תוכנית המערכת: שם, טלפון, טלגרם או דוא"ל, מה שאתם כותבים על העסק, השיחה בצ׳אט, הבחירות שלכם ושעה נוחה ליצירת קשר.',
              'טופס יצירת קשר: הטקסט נפתח בוואטסאפ או בטלגרם, ומגיע אלינו רק אם שלחתם אותו שם.',
              'הודעות שאתם שולחים לנו בוואטסאפ, בטלגרם או באינסטגרם.',
              'מידע טכני: ספק האחסון מעבד את כתובת ה-IP כדי להציג את העמודים, ואנחנו משתמשים בה לזמן קצר כדי לחסום ספאם.',
            ],
          },
          { h: 'האם חייבים למסור מידע', p: 'לא. אין חובה חוקית, והמסירה תלויה ברצונכם. בלי פרטי קשר לא נוכל לענות או להכין הצעה.' },
          { h: 'למה המידע משמש', p: 'כדי לענות לכם, להכין תוכנית ומחיר, ולבצע את העבודה אם תזמינו אותה. איננו מוכרים מידע אישי ואיננו שולחים דברי פרסומת בלי הסכמתכם.' },
          {
            h: 'מי מקבל את המידע',
            p: 'בוריס ודניל בריגין, וכן השירותים שמפעילים את האתר ומעבירים הודעות, למטרות אלה בלבד:',
            ul: [
              'Vercel: אחסון האתר.',
              'Telegram: מעביר אלינו את הפנייה.',
              'Upstash: שומר פניות, כאשר האחסון מופעל.',
              'Anthropic: כותב תשובות בצ׳אט, כאשר עוזר הבינה המלאכותית מופעל.',
              'WhatsApp, Telegram או Instagram: אם בחרתם לכתוב לנו שם.',
            ],
          },
          { h: 'היכן המידע נשמר', p: 'ייתכן ששירותים אלה שומרים מידע מחוץ לישראל. בשליחת פנייה אתם מסכימים להעברה זו.' },
          { h: 'כמה זמן המידע נשמר', p: 'כל עוד הוא נחוץ לשיחה או לפרויקט, או כנדרש בחוק, למשל לצורכי הנהלת חשבונות. אפשר לבקש למחוק אותו מוקדם יותר.' },
          { h: 'עוגיות ואחסון בדפדפן', p: 'איננו משתמשים בעוגיות פרסום או ניתוח. השפה, הגדרת התנועה ונתוני אזור הלקוח, אם אתם משתמשים בו, נשמרים בדפדפן שלכם. אפשר למחוק אותם בהגדרות הדפדפן.' },
          { h: 'הזכויות שלכם', p: 'לפי סעיפים 13 ו-14 לחוק הגנת הפרטיות, התשמ"א-1981, אתם רשאים לעיין במידע שעליכם ולבקש לתקן אותו. אפשר גם לבקש למחוק אותו. כתבו לנו בפרטי הקשר שלמטה. אפשר לפנות גם לרשות להגנת הפרטיות.' },
          { h: 'אבטחה', p: 'האתר פועל בחיבור מוצפן, ורשימת הפניות מוגנת בסיסמה. אין מערכת בטוחה לחלוטין, ולכן אל תשלחו דרך האתר סיסמאות, מספרי כרטיסים או מידע רפואי.' },
        ],
      },
      terms: {
        nav: 'תנאי שימוש',
        h1: 'תנאי שימוש',
        lead: 'מה משמעות המחירים, הדוגמאות והתשובות באתר.',
        description: 'תנאי השימוש באתר brytech.pro: מחירים, דוגמאות, העוזר בצ׳אט, בעלות וביטול.',
        sections: [
          { h: 'על האתר', p: 'האתר מתאר את השירותים של BryTech, סטודיו למערכות עסקיות בהתאמה אישית. השימוש באתר אינו יוצר הזמנה. העבודה מתחילה רק אחרי הסכמה בכתב.' },
          { h: 'מחירים', p: 'המחירים נקובים בשקלים חדשים, לפני מע"מ, והם מחיר סטנדרטי חד-פעמי לכל רכיב או חבילה. עלויות של ספקים חיצוניים (למשל WhatsApp Business API, SMS וסליקה) משולמות לספק. לפני תחילת העבודה תקבלו הצעה בכתב עם היקף העבודה, לוח הזמנים, תנאי התשלום והמחיר המלא, כולל מע"מ ככל שהוא חל. הצעה זו היא המחייבת.' },
          { h: 'זמני בנייה', p: 'זמני הבנייה הם הערכה בימי עבודה. לוח הזמנים נקבע בהצעה שבכתב.' },
          { h: 'דוגמאות', p: 'תרחישי העסקים, השיחות, השמות והמספרים במסכים הם להמחשה בלבד. הם אינם המלצות של לקוחות ואינם הבטחה לתוצאה.' },
          { h: 'העוזר בצ׳אט', p: 'ייתכן שהתשובות בתוכנית המערכת נכתבות בידי בינה מלאכותית ויש בהן טעויות. הן אינן הצעה מחייבת ואינן ייעוץ משפטי, מיסויי או רפואי.' },
          { h: 'בעלות', p: 'הקוד והנתונים של המערכת שנבנה עבורכם שייכים לעסק שלכם, כפי שנקבע בהסכם שבכתב. הטקסטים, העיצוב והקוד של אתר זה שייכים ל-BryTech. הצילומים והלוגואים שייכים לבעליהם.' },
          { h: 'ביטול', p: 'אם חוק הגנת הצרכן, התשמ"א-1981, מקנה לכם זכות ביטול, תנאים אלה אינם מגבילים אותה. כדי לבטל, כתבו לנו בפרטי הקשר שלמטה. שאר תנאי הביטול נקבעים בהסכם שבכתב.' },
          { h: 'אתרים אחרים', p: 'הקישורים מובילים לשירותים שאיננו מפעילים, כמו וואטסאפ וטלגרם. שם חלים התנאים שלהם.' },
        ],
      },
      accessibility: {
        nav: 'הצהרת נגישות',
        h1: 'הצהרת נגישות',
        lead: 'אנחנו רוצים שכל אדם יוכל להשתמש באתר. כאן מפורט מה עשינו ואיך לדווח לנו על בעיה.',
        description: 'הצהרת הנגישות של brytech.pro: התאמות שבוצעו, מגבלות ידועות ואיך לדווח על בעיה.',
        sections: [
          { h: 'התקן שלפיו אנחנו פועלים', p: 'אנחנו פועלים לפי תקן ישראלי 5568 ברמה AA, המבוסס על WCAG 2.0. אנחנו בודקים את האתר בעצמנו, בכלים אוטומטיים ובמקלדת. האתר לא נבדק בידי מומחה נגישות חיצוני.' },
          {
            h: 'ההתאמות שבוצעו',
            ul: [
              'התפריט, הטפסים והחלונות פועלים מהמקלדת, והרכיב הממוקד מסומן במסגרת.',
              'קישור בראש כל עמוד מדלג ישירות לתוכן.',
              'לעמודים יש כותרות, אזורים ותוויות לקוראי מסך, ולצילומים יש תיאורים.',
              'אפשר להגדיל את האתר בדפדפן, ובעברית הוא נקרא מימין לשמאל.',
              'אפשר לעצור את התנועה בכפתור שלמטה או בתחתית האתר. האתר מכבד גם את הגדרת "הפחתת תנועה" במכשיר.',
            ],
          },
          { h: 'מגבלות ידועות', p: 'מילים גדולות לקישוט ואיורים מוסתרים מקוראי מסך, והתוכן שלהם חוזר בטקסט. וואטסאפ, טלגרם ואינסטגרם אינם בשליטתנו.' },
          { h: 'נתקלתם בבעיה?', p: 'כתבו לנו בפרטי הקשר שלמטה: באיזה עמוד, מה ניסיתם לעשות ובאיזה דפדפן או טכנולוגיה מסייעת אתם משתמשים. נתקן את הבעיה או נמסור את המידע בדרך אחרת.' },
        ],
      },
    },
  },
};
