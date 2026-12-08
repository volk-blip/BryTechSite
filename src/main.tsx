import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { href, langPrefix, parsePath, savedLang } from './site/lib';
import './index.css';

/*
  Language lives in the URL (/, /ru, /uk, /he). Before the app starts:
  - an old ?lang=xx link moves to its path;
  - a visitor who chose a language earlier goes to that version of the page.
*/
function redirectTarget(): string | null {
  const url = new URL(window.location.href);
  const loc = parsePath(url.pathname);
  const q = url.searchParams.get('lang');
  if (q && ['en', 'ru', 'uk', 'he'].includes(q)) {
    url.searchParams.delete('lang');
    const rest = url.searchParams.toString();
    return href(loc.view, q as 'en') + (rest ? `?${rest}` : '') + url.hash;
  }
  const saved = savedLang();
  const hasPrefix = langPrefix(loc.lang) !== '';
  if (saved && saved !== 'en' && !hasPrefix && !loc.unknown && !/[?&]stay/.test(url.search)) {
    return href(loc.view, saved) + url.search + url.hash;
  }
  return null;
}

const target = redirectTarget();
if (target && target !== window.location.pathname + window.location.search + window.location.hash) {
  window.location.replace(target);
} else {
  const root = document.getElementById('root')!;
  if (root.firstElementChild) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}
