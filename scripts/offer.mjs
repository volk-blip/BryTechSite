// Writes the launch offer and the demo booking page, in Hebrew and Russian, as plain static pages:
//   /he/offer  /ru/offer  /he/demo  /ru/demo
// Run by "build" in package.json, or alone with an output folder: node scripts/offer.mjs <folder>
import fs from 'node:fs';
import path from 'node:path';

/* ---- what changes as the offer runs ---- */
const PHONE = '972522319608'; // Danil's number; swap in the new WhatsApp number here
const PHONE_SHOWN = '052-231-9608';
const PRICE = '490';
const PLACES_LEFT = 3;

const root = path.resolve(import.meta.dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'dist'));

const T = {
  he: {
    dir: 'rtl',
    other: ['ru', 'Русский'],
    title: `דף קביעת תורים לעסק שלכם ב־${PRICE} ₪ | BryTech`,
    desc: 'הלקוחות בוחרים שירות, יום ושעה לבד. מחיר השקה לשלושת העסקים הראשונים.',
    h1: 'לקוחות קובעים תור לבד, גם כשהידיים שלכם תפוסות',
    lead: 'אנחנו בונים לעסק שלכם דף שבו הלקוח בוחר שירות, יום ושעה. אתם מקבלים הודעה עם כל הפרטים.',
    cta: 'כתבו לנו בוואטסאפ',
    call: 'או בטלפון',
    wa: 'היי דניל, ראיתי את ההצעה לדף קביעת תורים. אשמח לשמוע פרטים. שם העסק שלי: ',
    try: 'נסו בעצמכם: זו הדגמה שעובדת, של סלון לדוגמה.',
    full: 'פתיחת ההדגמה במסך מלא',
    frame: 'הדגמה של דף קביעת תורים',
    priceH: 'מחיר השקה, תשלום אחד',
    left: ['נשאר מקום אחד', 'נשארו שני מקומות', 'נשארו שלושה מקומות'],
    full0: 'כל המקומות נתפסו. כתבו לנו ונגיד מה המחיר היום.',
    why: 'למה כל כך זול? אנחנו סטודיו חדש ועוד אין לנו ביקורות. לכן שלושת העסקים הראשונים משלמים מעט, ובתמורה כותבים עלינו ביקורת כנה, טובה או לא, ומרשים לנו להראות את הדף.',
    inH: 'מה מקבלים',
    inc: ['דף אחד עם השירותים, המחירים ושעות הפתיחה', 'קביעת תור אונליין, מותאמת לטלפון', 'כפתור וואטסאפ ללקוחות שמעדיפים לכתוב', 'סבב תיקונים אחד אחרי שראיתם את הדף'],
    outH: 'מה לא כלול',
    exc: ['ניהול לקוחות, בוטים וסליקת אשראי', 'אפשר להוסיף אותם אחר כך, במחיר שנסכם מראש'],
    howH: 'איך זה עובד',
    how: [['שיחה קצרה', 'מספרים לנו אילו שירותים יש, כמה זמן כל אחד לוקח ומתי אתם עובדים.'], ['אנחנו בונים', 'הדף מוכן תוך 5 ימי עבודה מרגע שקיבלנו את הפרטים.'], ['שולחים ללקוחות', 'שמים את הקישור באינסטגרם, בגוגל ובוואטסאפ, והתורים מתחילים להגיע.']],
    faqH: 'שאלות שבעלי עסקים שואלים',
    faq: [
      ['הלקוחות צריכים להוריד אפליקציה?', 'לא. הם פותחים קישור, בוחרים שעה וסיימו.'],
      ['אין לי אתר. זה בסדר?', 'כן, בשביל זה הדף. הוא עומד בפני עצמו.'],
      ['מתי משלמים?', 'חצי בהתחלה וחצי כשהדף מוכן.'],
      ['יש תשלום חודשי?', `${PRICE} ₪ הם תשלום אחד על בניית הדף. אם יש עלות נוספת, למשל כתובת אינטרנט משלכם, תדעו עליה לפני שמתחילים.`],
      ['מה אם הביקורת שלי לא תהיה טובה?', 'כתבו מה שחשבתם באמת. המחיר לא תלוי בזה.'],
    ],
    endH: 'ספרו לנו על העסק ונגיד אם זה מתאים',
    privacy: 'פרטיות', access: 'נגישות', terms: 'תנאים', site: 'לאתר BryTech',
    demo: {
      title: 'סטודיו אלמה: קביעת תור (הדגמה) | BryTech',
      bar: 'הדגמה של BryTech. הסלון לא אמיתי ושום דבר לא נשלח.', barLink: 'רוצים דף כזה?',
      salon: 'סטודיו אלמה', about: 'שיער וציפורניים · חולון',
      s1: 'מה עושים היום?', s2: 'אצל מי?', s3: 'מתי נוח לכם?', s4: 'איך קוראים לכם?',
      services: [['תספורת ופן', 60, 180], ['צבע שורש', 90, 260], ['תספורת גבר', 30, 80], ['מניקור לק ג׳ל', 60, 120], ['פדיקור', 60, 150]],
      staff: ['מי שפנוי', 'מאיה', 'לנה', 'עומר'],
      min: 'דק׳', closed: 'סגור', none: 'אין שעות פנויות ביום הזה. נסו יום אחר.', pickFirst: 'בחרו שירות כדי לראות שעות פנויות.',
      name: 'שם', phone: 'טלפון', errName: 'כתבו שם כדי שנדע מי מגיע', errPhone: 'כתבו מספר טלפון מלא, למשל 052-1234567',
      errPick: 'חסר: ', need: ['שירות', 'יום ושעה'],
      go: 'קביעת התור', at: 'בשעה', with: 'אצל',
      okH: 'התור נקבע', okP: 'נתראה!', owner: 'כך נראית ההודעה שבעלת הסלון מקבלת:', msg: 'תור חדש', again: 'קביעת תור נוסף', credit: 'התמונה: ויקישיתוף',
    },
  },
  ru: {
    dir: 'ltr',
    other: ['he', 'עברית'],
    title: `Страница онлайн-записи за ${PRICE} ₪ | BryTech`,
    desc: 'Клиенты сами выбирают услугу, день и время. Стартовая цена для первых трёх бизнесов.',
    h1: 'Клиенты записываются сами, пока у вас заняты руки',
    lead: 'Мы делаем для вашего бизнеса страницу, где клиент выбирает услугу, день и время. Вам приходит сообщение со всеми деталями.',
    cta: 'Написать в WhatsApp',
    call: 'или по телефону',
    wa: 'Здравствуйте, Данил! Увидел(а) предложение про страницу онлайн-записи, расскажите подробнее. Мой бизнес: ',
    try: 'Попробуйте сами: это рабочий пример для вымышленного салона.',
    full: 'Открыть пример на весь экран',
    frame: 'Пример страницы онлайн-записи',
    priceH: 'Стартовая цена, один платёж',
    left: ['Осталось одно место', 'Осталось два места', 'Осталось три места'],
    full0: 'Все места заняты. Напишите нам, и мы назовём текущую цену.',
    why: 'Почему так дёшево? Мы новая студия, и отзывов у нас пока нет. Поэтому первые три бизнеса платят мало, а взамен пишут честный отзыв, хороший или нет, и разрешают показывать их страницу.',
    inH: 'Что вы получаете',
    inc: ['Одна страница с услугами, ценами и часами работы', 'Онлайн-запись, удобная с телефона', 'Кнопка WhatsApp для тех, кому проще написать', 'Один круг правок после того, как вы увидите страницу'],
    outH: 'Что не входит',
    exc: ['Учёт клиентов, боты и приём оплаты картой', 'Их можно добавить позже, цену согласуем заранее'],
    howH: 'Как это работает',
    how: [['Короткий разговор', 'Вы рассказываете, какие есть услуги, сколько они длятся и когда вы работаете.'], ['Мы делаем страницу', 'Она готова за 5 рабочих дней после того, как мы получили все данные.'], ['Вы даёте ссылку клиентам', 'Ставите её в Instagram, Google и WhatsApp, и записи начинают приходить.']],
    faqH: 'Что спрашивают владельцы',
    faq: [
      ['Клиентам нужно скачивать приложение?', 'Нет. Они открывают ссылку, выбирают время, и всё.'],
      ['У меня нет сайта. Это не проблема?', 'Нет, страница для этого и нужна. Она работает сама по себе.'],
      ['Когда платить?', 'Половину в начале, половину, когда страница готова.'],
      ['Есть ежемесячная плата?', `${PRICE} ₪ это один платёж за создание страницы. Если есть другие расходы, например ваш собственный адрес сайта, вы узнаете о них до начала работы.`],
      ['А если мой отзыв будет не очень?', 'Напишите то, что думаете. Цена от этого не зависит.'],
    ],
    endH: 'Расскажите о своём бизнесе, и мы скажем, подойдёт ли вам это',
    privacy: 'Конфиденциальность', access: 'Доступность', terms: 'Условия', site: 'Сайт BryTech',
    demo: {
      title: 'Студия «Альма»: онлайн-запись (пример) | BryTech',
      bar: 'Пример от BryTech. Салон вымышленный, данные никуда не отправляются.', barLink: 'Хотите такую страницу?',
      salon: 'Студия «Альма»', about: 'Волосы и ногти · Холон',
      s1: 'Что делаем?', s2: 'К кому?', s3: 'Когда вам удобно?', s4: 'Как вас зовут?',
      services: [['Стрижка и укладка', 60, 180], ['Окрашивание корней', 90, 260], ['Мужская стрижка', 30, 80], ['Маникюр с гель-лаком', 60, 120], ['Педикюр', 60, 150]],
      staff: ['Кто свободен', 'Майя', 'Лена', 'Омер'],
      min: 'мин', closed: 'закрыто', none: 'В этот день свободного времени нет. Попробуйте другой.', pickFirst: 'Выберите услугу, чтобы увидеть свободное время.',
      name: 'Имя', phone: 'Телефон', errName: 'Напишите имя, чтобы мы знали, кто придёт', errPhone: 'Напишите номер полностью, например 052-1234567',
      errPick: 'Не выбрано: ', need: ['услуга', 'день и время'],
      go: 'Записаться', at: 'в', with: 'мастер',
      okH: 'Вы записаны', okP: 'До встречи!', owner: 'Такое сообщение получает владелица салона:', msg: 'Новая запись', again: 'Записаться ещё раз', credit: 'Фото: Wikimedia Commons',
    },
  },
};

const FONT = { he: 'heebo-hebrew', ru: 'onest-cyrillic' };
const MARK = '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><path d="M7 9.8A2.8 2.8 0 0 1 12.6 9.8V30.2A2.8 2.8 0 0 1 7 30.2Z" fill="currentColor"/><path d="M16 7H25.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V8.6A1.6 1.6 0 0 1 16 7Z" fill="currentColor"/><path d="M16 21.4H27.2a5.8 5.8 0 0 1 0 11.6H16a1.6 1.6 0 0 1-1.6-1.6V23A1.6 1.6 0 0 1 16 21.4Z" fill="#ff5a1f"/></svg>';
const FONTS = `
@font-face{font-family:Heebo;font-weight:400 800;font-display:swap;src:url(/fonts/heebo-hebrew.woff2) format('woff2');unicode-range:U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}
@font-face{font-family:Onest;font-weight:400 800;font-display:swap;src:url(/fonts/onest-cyrillic.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:Sora;font-weight:300 800;font-display:swap;src:url(/fonts/sora-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212}
*,::before,::after{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%}body{font-family:Sora,Onest,Heebo,system-ui,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.55}button,input{font:inherit;color:inherit}button{cursor:pointer;background:none;border:0}a{color:inherit}ul,ol{list-style:none}img,iframe{display:block;max-width:100%;border:0}[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){*,::before,::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}`;

const head = (lang, page, title, desc, color) => `<!doctype html>
<html lang="${lang}" dir="${T[lang].dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex">
<meta name="theme-color" content="${color}"><meta name="format-detection" content="telephone=no">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="https://www.brytech.pro/${lang}/${page}">
<link rel="alternate" hreflang="${T[lang].other[0]}" href="https://www.brytech.pro/${T[lang].other[0]}/${page}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/${FONT[lang]}.woff2" as="font" type="font/woff2" crossorigin>`;

function offer(lang) {
  const t = T[lang];
  const wa = `https://wa.me/${PHONE}?text=${encodeURIComponent(t.wa)}`;
  const cta = `<a class="go" href="${wa}" target="_blank" rel="noopener">${t.cta}</a><a class="tel" href="tel:+${PHONE}">${t.call} <bdi dir="ltr">${PHONE_SHOWN}</bdi></a>`;
  return `${head(lang, 'offer', t.title, t.desc, '#121417')}
<style>${FONTS}
:root{--g:#121417;--a:#d9dce1;--s:#ff5a1f;--m:#9ba0a9;--p:clamp(20px,5vw,72px)}html{scroll-behavior:smooth}body{background:var(--g);color:var(--a);font-size:17px}
:focus-visible{outline:3px solid var(--s);outline-offset:3px;border-radius:8px}
header,footer,main>section{padding-inline:max(var(--p),calc((100vw - 1280px)/2))}
header{display:flex;justify-content:space-between;align-items:center;padding-block:20px}.brand{display:flex;align-items:center;gap:10px;font-weight:650;font-size:21px;letter-spacing:-.04em;text-decoration:none;direction:ltr;min-height:44px}header a:last-child{min-height:44px;display:grid;place-items:center;text-underline-offset:5px}
h1{font-size:clamp(38px,5.4vw,76px);line-height:1.04;font-weight:800;letter-spacing:-.04em;text-wrap:balance}h2{font-size:clamp(28px,3.4vw,46px);line-height:1.1;font-weight:800;letter-spacing:-.03em;text-wrap:balance}h3{font-size:20px;font-weight:700}
.hero{display:grid;grid-template-columns:1.25fr auto;gap:clamp(32px,6vw,96px);align-items:center;padding-block:clamp(20px,4vh,56px) 72px}.hero>div:first-child{display:grid;gap:26px;justify-items:start}.lead{font-size:clamp(18px,1.6vw,21px);color:#b9bec6;max-width:34em}
.acts{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}.go{display:inline-grid;place-items:center;min-height:60px;padding:0 30px;border-radius:16px;background:var(--s);color:var(--g);font-weight:700;font-size:18px;text-decoration:none;transition:background .2s,transform .2s}.go:hover{background:#ff7a47}.go:active{transform:scale(.98)}.tel{min-height:44px;display:inline-flex;gap:.4em;align-items:center;text-underline-offset:5px}
.try{display:grid;gap:14px;justify-items:center;width:340px;font-size:14.5px;color:#b9bec6;text-align:center}.phone{width:340px;height:660px;border-radius:46px;padding:11px;background:#2a2e34;box-shadow:inset 0 0 0 1.5px #4a4f57}.phone iframe{width:100%;height:100%;border-radius:36px;background:#fff}.try a{min-height:44px;display:grid;place-items:center;color:var(--a);text-underline-offset:5px}
.price{background:var(--s);color:var(--g);display:grid;grid-template-columns:auto 1fr;gap:20px clamp(32px,7vw,120px);align-items:center;padding-block:clamp(44px,7vw,84px)}.sum{font-size:clamp(96px,17vw,240px);font-weight:800;letter-spacing:-.06em;line-height:.82;white-space:nowrap;direction:ltr;justify-self:start}.sum small{font-size:.42em;letter-spacing:0;margin-inline-start:.12em}.price>div{display:grid;gap:14px;max-width:36em}.price b{font-size:20px}
.what{display:grid;grid-template-columns:1.6fr 1fr;gap:clamp(32px,6vw,96px);padding-block:clamp(60px,9vw,120px)}.what ul{margin-top:26px}.what li{padding:16px 0;border-top:1px solid rgba(217,220,225,.18);font-size:18px}.what div:first-child li{font-weight:600;font-size:clamp(18px,1.7vw,22px)}.what div:last-child{color:#b9bec6}.what div:last-child h2{font-size:24px;padding-top:12px}
.how{background:var(--a);color:var(--g);padding-block:clamp(60px,8vw,104px)}.how ol{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(24px,4vw,56px);margin-top:40px;counter-reset:n}.how li{display:grid;gap:8px;align-content:start;counter-increment:n}.how li::before{content:counter(n);font-size:64px;font-weight:800;line-height:1;letter-spacing:-.05em}
.faq{padding-block:clamp(60px,9vw,120px);display:grid;grid-template-columns:1fr 1.7fr;gap:32px clamp(32px,6vw,96px)}details{border-top:1px solid rgba(217,220,225,.18)}details:last-child{border-bottom:1px solid rgba(217,220,225,.18)}summary{padding:20px 0;font-weight:650;font-size:19px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px}summary::-webkit-details-marker{display:none}summary::after{content:"+";font-weight:400;font-size:26px;line-height:1}details[open] summary::after{content:"−"}details p{padding:0 0 22px;color:#b9bec6;max-width:38em}
.end{display:grid;gap:28px;justify-items:start;padding-block:0 clamp(60px,9vw,120px)}.end h2{max-width:18em}footer{display:flex;flex-wrap:wrap;gap:4px 26px;padding-block:22px;border-top:1px solid rgba(217,220,225,.14);font-size:14.5px;color:var(--m)}footer a{min-height:44px;display:grid;place-items:center;text-underline-offset:4px}
@media(max-width:920px){.hero,.price,.what,.faq{grid-template-columns:minmax(0,1fr)}.try{justify-self:center}.how ol{grid-template-columns:1fr}}@media(max-width:400px){.try,.phone{width:min(340px,calc(100vw - 40px))}.acts .go{width:100%}}
</style></head>
<body>
<header><a class="brand" href="/${lang}">${MARK}BryTech</a><a href="/${t.other[0]}/offer" lang="${t.other[0]}">${t.other[1]}</a></header>
<main>
<section class="hero"><div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><div class="acts">${cta}</div></div>
<div class="try"><div class="phone"><iframe src="/${lang}/demo" title="${t.frame}" loading="lazy"></iframe></div><p>${t.try}</p><a href="/${lang}/demo">${t.full}</a></div></section>
<section class="price"><p class="sum">${PRICE}<small>₪</small></p><div><h2>${t.priceH}</h2><b>${PLACES_LEFT > 0 ? t.left[Math.min(PLACES_LEFT, 3) - 1] : t.full0}</b><p>${t.why}</p></div></section>
<section class="what"><div><h2>${t.inH}</h2><ul>${t.inc.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><h2>${t.outH}</h2><ul>${t.exc.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>
<section class="how"><h2>${t.howH}</h2><ol>${t.how.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
<section class="faq"><h2>${t.faqH}</h2><div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="end"><h2>${t.endH}</h2><div class="acts">${cta}</div></section>
</main>
<footer><a href="/${lang}">${t.site}</a><a href="/${lang}/privacy">${t.privacy}</a><a href="/${lang}/terms">${t.terms}</a><a href="/${lang}/accessibility">${t.access}</a></footer>
</body></html>`;
}

function demo(lang) {
  const t = T[lang];
  const d = t.demo;
  return `${head(lang, 'demo', d.title, t.desc, '#ffffff')}
<style>${FONTS}
:root{--i:#231a15;--c:#8f4519;--l:#e3dfdc;--m:#6d625b}body{background:#fff;color:var(--i);font-size:16px;padding-bottom:96px}:focus-visible{outline:3px solid var(--c);outline-offset:2px}
.bar{background:#121417;color:#d9dce1;font-size:13px;padding:8px 18px;display:flex;flex-wrap:wrap;gap:2px 14px;justify-content:center}.bar a{color:#ff8a5c;font-weight:600;text-underline-offset:4px}
.top{position:relative;height:clamp(150px,25vh,320px);overflow:hidden}.top img{width:100%;height:100%;object-fit:cover}.name{padding:22px 20px 0;max-width:720px;margin:auto}h1{font-size:clamp(34px,6vw,52px);font-weight:800;letter-spacing:-.03em;line-height:1.05}.name p{color:var(--m);margin-top:4px}
form,.done{max-width:720px;margin:auto;padding:10px 20px}fieldset{border:0;padding:22px 0;min-width:0}legend{font-size:22px;font-weight:700;letter-spacing:-.02em;padding:0;margin-bottom:12px}
.opt{position:relative;display:block}.opt input{position:absolute;opacity:0;inset:0;width:100%;height:100%;cursor:pointer}.svc span{display:grid;grid-template-columns:1fr auto;gap:0 14px;padding:14px 16px;border-top:1px solid var(--l);transition:background .15s}.svc:last-child span{border-bottom:1px solid var(--l)}.svc small{color:var(--m);font-size:14px;grid-row:2}.svc b{font-weight:600}.svc i{font-style:normal;font-weight:700;grid-row:1/3;grid-column:2;align-self:center}.svc:hover span{background:#f7f4f2}.svc input:checked+span{background:var(--c);color:#fff;border-radius:12px;border-color:transparent}.svc input:checked+span small{color:#fff}
.row{display:flex;flex-wrap:wrap;gap:8px}.days{flex-wrap:nowrap;overflow-x:auto;margin-inline:-20px;padding:2px 20px 8px;scrollbar-width:thin}.pill span{display:grid;place-items:center;min-height:46px;min-width:74px;padding:6px 16px;border:1.5px solid var(--l);border-radius:12px;font-weight:600;text-align:center;line-height:1.25}.days .pill{flex:none}.days .pill span{min-width:66px;padding:9px 10px}.pill small{font-weight:400;font-size:13px;color:var(--m)}.pill:hover span{border-color:var(--i)}.pill input:checked+span{background:var(--c);border-color:var(--c);color:#fff}.pill input:checked+span small{color:#fff}.pill input:disabled+span{background:#f4f2f0;color:#8b817b;border-color:transparent}.opt input:focus-visible+span{outline:3px solid var(--i);outline-offset:2px}
#times{margin-top:16px;font-variant-numeric:tabular-nums}.hint{color:var(--m)}.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.two label{display:grid;gap:6px;font-weight:600;font-size:15px;align-content:start}.two input{min-height:50px;width:100%;padding:0 14px;border:1.5px solid #a79d96;border-radius:12px;font-weight:400;font-size:16px;background:#fff}.two input[aria-invalid=true]{border-color:#b3261e}.err{color:#b3261e;font-weight:500;font-size:14px}
.foot{position:fixed;inset:auto 0 0;background:#fff;border-top:1px solid var(--l);padding:12px 20px calc(12px + env(safe-area-inset-bottom));z-index:2}.foot>div{max-width:680px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:14px}.foot p{font-size:14.5px;line-height:1.35;min-width:0}.btn{min-height:50px;padding:0 24px;border-radius:13px;background:var(--i);color:#fff;font-weight:700;white-space:nowrap;flex:none}.btn:hover{background:var(--c)}
.done{padding-top:34px;display:grid;gap:18px;justify-items:start}.done h2{font-size:38px;font-weight:800;letter-spacing:-.03em;line-height:1.1}.done:focus{outline:0}.msg{background:#e7f6dc;padding:14px 18px;border-radius:16px;border-start-start-radius:4px;white-space:pre-line;max-width:360px;animation:in .5s .25s both cubic-bezier(.16,1,.3,1)}@keyframes in{from{opacity:0;transform:translateY(14px)}}.credit{font-size:13px;color:var(--m);max-width:720px;margin:26px auto 0;padding:0 20px}
@media(max-width:480px){.two{grid-template-columns:1fr}}
</style></head>
<body>
<p class="bar"><span>${d.bar}</span><a href="/${lang}/offer" target="_top">${d.barLink}</a></p>
<div class="top"><img src="/img/salon.webp" alt="" width="960" height="540"></div>
<div class="name"><h1>${d.salon}</h1><p>${d.about}</p></div>
<main>
<form novalidate>
<fieldset><legend>${d.s1}</legend>${d.services.map(([n, m, p], i) => `<label class="opt svc"><input type="radio" name="svc" value="${i}"><span><b>${n}</b><small>${m} ${d.min}</small><i>${p} ₪</i></span></label>`).join('')}</fieldset>
<fieldset><legend>${d.s2}</legend><div class="row">${d.staff.map((n, i) => `<label class="opt pill"><input type="radio" name="staff" value="${i}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>${d.s3}</legend><div class="row days" id="days"></div><div class="row" id="times" role="group" aria-label="${d.s3}"></div></fieldset>
<fieldset><legend>${d.s4}</legend><div class="two"><label>${d.name}<input name="name" autocomplete="off" maxlength="60" aria-describedby="e1"><span class="err" id="e1" hidden>${d.errName}</span></label><label>${d.phone}<input name="phone" type="tel" dir="ltr" autocomplete="off" maxlength="20" aria-describedby="e2"><span class="err" id="e2" hidden>${d.errPhone}</span></label></div></fieldset>
<div class="foot"><div><p id="sum" aria-live="polite"></p><button class="btn">${d.go}</button></div></div>
</form>
<section class="done" id="done" tabindex="-1" hidden><h2>${d.okH}</h2><p id="okp"></p><p class="hint">${d.owner}</p><p class="msg" id="msg"></p><button class="btn" id="again">${d.again}</button></section>
</main>
<p class="credit"><a href="/${lang}/credits" target="_top">${d.credit}</a></p>
<script>
(() => {
  const D = ${JSON.stringify({ s: d.services, st: d.staff, closed: d.closed, none: d.none, first: d.pickFirst, pick: d.errPick, need: d.need, at: d.at, w: d.with, ok: d.okP, msg: d.msg, min: d.min })};
  const loc = '${lang}-IL', f = document.forms[0], $ = (i) => document.getElementById(i);
  const val = (n) => { const x = f.querySelector('input[name="' + n + '"]:checked'); return x ? x.value : ''; };
  const days = Array.from({ length: 14 }, (_, i) => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + i); });
  // Saturday is closed, Friday ends early. Some hours are always "taken" so the demo feels like a real week.
  const free = (di) => {
    const s = D.s[val('svc')], day = days[di]; if (!s || day.getDay() === 6) return [];
    const end = (day.getDay() === 5 ? 14 : 19) * 60, now = new Date(), staff = Number(val('staff')), r = [];
    for (let m = 540; m + s[1] <= end; m += 30) {
      if (di === 0 && m <= now.getHours() * 60 + now.getMinutes()) continue;
      const taken = (who) => (day.getDate() * 7 + (m / 30) * 5 + who * 11) % 5 < 2;
      if (staff ? !taken(staff) : [1, 2, 3].some((w) => !taken(w))) r.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
    }
    return r;
  };
  const label = (di) => days[di].toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
  const pill = (name, value, html, off, on) => '<label class="opt pill"><input type="radio" name="' + name + '" value="' + value + '"' + (off ? ' disabled' : '') + (on ? ' checked' : '') + '><span>' + html + '</span></label>';
  const drawDays = () => { $('days').innerHTML = days.map((x, i) => pill('day', i, x.toLocaleDateString(loc, { weekday: 'short' }) + '<small>' + (x.getDay() === 6 ? D.closed : x.getDate() + '.' + (x.getMonth() + 1)) + '</small>', x.getDay() === 6)).join(''); };
  const drawTimes = () => {
    const keep = val('time'), di = val('day');
    if (!val('svc')) { $('times').innerHTML = '<p class="hint">' + D.first + '</p>'; return; }
    if (di === '') { $('times').innerHTML = ''; return; }
    const r = free(Number(di));
    $('times').innerHTML = r.length ? r.map((h) => pill('time', h, h, false, h === keep)).join('') : '<p class="hint">' + D.none + '</p>';
  };
  const sum = (bad) => { const s = D.s[val('svc')], p = $('sum'); p.className = bad ? 'err' : ''; p.textContent = bad || (s ? [s[0] + ', ' + s[2] + ' ₪', val('day') !== '' && val('time') ? label(Number(val('day'))) + ' ' + D.at + ' ' + val('time') : ''].filter(Boolean).join(' · ') : ''); };
  f.addEventListener('change', (e) => {
    if (e.target.name === 'svc' && val('day') === '') { const i = days.findIndex((_, n) => free(n).length); if (i >= 0) f.querySelectorAll('input[name=day]')[i].checked = true; }
    if (['svc', 'staff', 'day'].includes(e.target.name)) drawTimes();
    sum();
  });
  const phoneOk = (v) => /^(0\\d{8,9}|972\\d{8,9})$/.test(v.replace(/\\D/g, ''));
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const miss = [val('svc') === '' && D.need[0], !val('time') && D.need[1]].filter(Boolean);
    const a = f.elements.name, b = f.elements.phone, na = !a.value.trim(), nb = !phoneOk(b.value);
    a.setAttribute('aria-invalid', na); b.setAttribute('aria-invalid', nb); $('e1').hidden = !na; $('e2').hidden = !nb;
    if (miss.length) { sum(D.pick + miss.join(', ')); f.querySelector(val('svc') === '' ? 'input[name=svc]' : 'input[name=day]:not(:disabled)').focus(); return; }
    if (na || nb) { (na ? a : b).focus(); return; }
    const s = D.s[val('svc')], who = Number(val('staff')), when = label(Number(val('day'))) + ' ' + D.at + ' ' + val('time');
    $('okp').textContent = a.value.trim() + ', ' + s[0] + ', ' + when + (who ? ', ' + D.w + ' ' + D.st[who] : '') + '. ' + D.ok;
    $('msg').textContent = [D.msg, s[0] + ', ' + s[1] + ' ' + D.min, when, who ? D.st[who] : '', a.value.trim() + ', \\u2066' + b.value.trim() + '\\u2069'].filter(Boolean).join('\\n');
    f.hidden = true; $('done').hidden = false; scrollTo(0, 0); $('done').focus();
  });
  $('again').addEventListener('click', () => { f.reset(); drawDays(); drawTimes(); sum(); f.hidden = false; $('done').hidden = true; scrollTo(0, 0); });
  drawDays(); drawTimes(); sum();
})();
</script>
</body></html>`;
}

for (const lang of ['he', 'ru']) {
  fs.mkdirSync(path.join(out, lang), { recursive: true });
  fs.writeFileSync(path.join(out, lang, 'offer.html'), offer(lang));
  fs.writeFileSync(path.join(out, lang, 'demo.html'), demo(lang));
}
console.log('offer and demo pages written in Hebrew and Russian');
