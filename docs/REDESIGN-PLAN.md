# BryTech — redesign plan (December 2026)

## 1. What BryTech sells

BryTech is a two-person software studio (Boris Brygin, founder; Danil Brygin, co-founder and CTO) working from Kyiv and Tel Aviv.
It builds **custom business systems for service businesses** (clinics, salons, studios, auto service, law firms, schools) and hands
over the code.

| Part | What it does | One-time price | Build time |
|---|---|---|---|
| Website | Branded site that books visits, takes deposits, sends leads to the CRM | $650 | 5 days |
| Booking | One calendar for staff, rooms and equipment, reminders | $400 | 3 days |
| CRM | Client cards, visit history, pipelines, one inbox | $950 | 6 days |
| Bots | WhatsApp and Telegram bots that confirm and move bookings, qualify leads | $450 | 3 days |
| Client portal | Clients log in, follow progress, read documents, chat | $850 | 5 days |
| Finance | Invoices, staff commissions, stock write-offs | $450 | 3 days |

Packages: Start (website, booking, bots), Business (+ CRM), Complete (all six).
Promises kept on every page: live in 2 to 5 weeks, you own the code and the data, no per-seat fees, four languages (EN, UA, RU, HE with right to left).
Main action: **Get your price** (the pricing tool, which sends the chosen system on WhatsApp or Telegram). Second action: **Talk to us**.

## 2. Brand refresh

**Character:** direct, loud, exact. A studio that ships working systems fast, not an agency deck.

**Idea:** *Your whole business on one screen.* Every page keeps coming back to a phone that shows the system BryTech builds,
because that is the product the buyer gets: their bookings, chats and payments in one place.

**Reference:** the Dribbble "WaveAI" landing (white page, giant black display word, signal-yellow panel, phone over the word,
bracketed labels, tickers, a grey stage where the phone's screens change as you scroll, numbered cards, a giant footer wordmark).
We take the composition and the motion language, never its mascot, words or pictures.

| Token | Value | Use |
|---|---|---|
| Paper | `#FFFFFF` | page ground |
| Ink | `#0B0B0C` | type, buttons, phone frame |
| Signal yellow | `#FFD60A` | the brand panel, highlights, selected states |
| Red | `#FF3B1F` | one word per screen, stickers, live dots (large type only) |
| Stage grey | `#ECECEA` | the phone stage and the numbered cards |
| Muted | `#5E5E62` | secondary text (6.4:1 on white) |

**Type:** Sora for everything (display 800, headings 700, text 400/500). Sora has no Cyrillic or Hebrew, so the stack falls back
per glyph to Onest (Cyrillic, the closest geometric match) and Heebo (Hebrew).
Labels are set in caps inside brackets, like `( BOOKING )`, the signature of the new look.

**Logo:** the existing B monogram, now black on signal yellow, plus the wordmark BRYTECH in Sora 800.

**Signature detail:** bracketed labels with a `+` between them, and the asterisk `*` as the one graphic mark.

## 3. Site map

`/` Home · `/systems` · `/pricing` · `/about` · `/contact` · `/credits` (unchanged URLs) · client area (modal, unchanged).

## 4. Home, screen by screen

1. **Hero** — bracket nav. The word SYSTEMS fills the width, letters drop in one by one. A phone rises over the word and shows
   today's schedule in a client's system. A yellow panel opens behind the phone with the H1
   ("Custom business systems for service businesses"), the lead, Get your price, and a ticker running up its edges.
   A red chat bubble and a black asterisk float as stickers. On scroll the word lifts away and the phone leads on.
2. **What BryTech builds** — tickers top and bottom; the words WHAT / BRYTECH (red) / *( yellow card ) / BUILDS slide out of masks,
   two lines draw out to black pill buttons (See the six parts, Get your price).
3. **The phone stage** (pinned) — grey stage, the phone in the centre. Scrolling walks through the six parts: the screen
   changes (website, booking, CRM, WhatsApp bot, client portal, finance), the part name, its job and its price change beside it,
   a 01–06 counter and a progress rail follow.
4. **How a project runs** — three numbered grey cards (01 map your workflow, 02 we build, 03 you own it) rise in and stack.
5. **Every lead lands in one place** — website, Instagram, WhatsApp, Telegram and phone chips fly in on scroll and land on one
   black Your CRM pill.
6. **Four numbers** — a full-bleed yellow band; 6 parts, 4 languages, 25 days, $0 per-seat fees roll like counters.
7. **Built for** — the trades in a giant marquee that speeds up and skews with scroll velocity, and two photographs that open
   from a slit.
8. **Close and footer** — "Tell us how your business runs", two buttons; footer columns in bracket caps, then BRYTECH set across
   the full width, letters rising as the footer arrives.

## 5. Other pages

- **Systems** — giant word PARTS, H1 and lead; six part rows (number, name, job, three ticks, price, days) that open on hover;
  the "one message, three jobs" flow drawn with a moving pulse; built for (photos, trades); channels with real icons.
- **Pricing** — giant word PRICE; the price tool restyled (packages as yellow toggles, parts as rows, a black summary card whose
  total rolls when it changes); the statement "You own the code." with letters that assemble on scroll; questions.
- **About** — giant word STUDIO; H1, two live city clocks; founders with photographs that open on scroll; four numbered principles.
- **Contact** — giant word HELLO; channels with real icons; the form (sends through WhatsApp or Telegram, as today).

## 6. Motion system

- Smooth scroll (Lenis), stopped under reduced motion and on the client portal.
- Load: letter drop on the giant word, phone rise, panel open, stickers pop.
- Scroll-linked (motion/react `useScroll`): hero lift, mask reveals, line draws, the pinned phone stage, stacked cards, lead chips,
  velocity marquee, photo slits, footer letters.
- Hover: buttons fill from the pointer side and press on click, magnetic pills, underlines draw, cards lift 2px, photos zoom 1.03.
- Page change: View Transitions slide (already wired in the router).
- Reduced motion: nothing moves, nothing stays hidden.

## 7. Engineering

- Same stack: Vite + React 19 + Tailwind 4 (portal) + `motion`. New dependency: `lenis`.
- The old WebGL kit (`public/kit`, silk folds, particle hero, the powers-of-ten scene) is removed with its CSS; the client portal
  (`src/components/ClientAreaPortal.tsx`) and Firebase are untouched.
- Copy stays in `src/site/content.ts` and friends (four languages); new strings live in `src/site/brandCopy.ts`.
- SEO: hreflang, schema and sitemap move from the dead `brytech.systems` to `https://www.brytech.pro`; canonical drops the old `?page=`.
- Checks: TypeScript, production build, screenshots at 1440, 1024, 768 and 390 in all four languages, reduced motion.
