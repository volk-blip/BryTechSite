import React, { Suspense, lazy, useEffect } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import type { Language } from './i18n/translations';
import { COPY, type Route } from './site/content';
import { href, navigate, saveLang, setLinkLang, useLocation } from './site/lib';
import { applyHead } from './site/seo';
import { JOURNEY } from './site/journey';
import { HOME } from './site/homeCopy';
import { ABOUT } from './site/aboutCopy';
import { BRAND } from './site/brandCopy';
import { usePointerFx, useReveal, useSmoothScroll } from './site/fx/engine';
import { SiteFooter, SiteNav } from './site/Chrome';
import { BlueprintHost } from './site/blueprint/Host';
import { Home } from './site/pages/Home';
import { Systems } from './site/pages/Systems';
import { Pricing } from './site/pages/Pricing';
import { Studio } from './site/pages/Studio';
import { Contact, Credits } from './site/pages/Contact';
import { Legal } from './site/pages/Legal';

// the client area is its own app: loaded only when someone opens it
const Account = lazy(() => import('./account/Account'));

export function App({ path }: { path?: string }) {
  const { lang, view } = useLocation(path);
  setLinkLang(lang);
  const isAccount = view === 'account' || view === 'admin';

  const c = COPY[lang];
  const j = JOURNEY[lang];
  const b = BRAND[lang];
  const dir = lang === 'he' ? 'rtl' : 'ltr';

  useSmoothScroll(isAccount);
  useReveal(`${view}-${lang}`);
  usePointerFx();

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    applyHead(lang, view);
  }, [lang, dir, view]);

  const changeLang = (l: Language) => {
    saveLang(l);
    navigate(href(view, l) + window.location.search, { replace: true });
  };

  if (isAccount) {
    return (
      <Suspense fallback={<div className="acc-boot" aria-busy="true" />}>
        <Account lang={lang} admin={view === 'admin'} onLang={changeLang} />
      </Suspense>
    );
  }

  const route = view as Route;
  return (
    <LazyMotion features={domAnimation} strict>
    <div className="site" dir={dir}>
      <a className="skip" href="#main" data-native="">
        {c.nav.skip}
      </a>
      <SiteNav lang={lang} route={route} onLang={changeLang} />

      <main id="main" key={`${route}-${lang}`} tabIndex={-1}>
        {route === 'home' && <Home c={c} j={j} hc={HOME[lang]} b={b} lang={lang} />}
        {route === 'systems' && <Systems c={c} j={j} b={b} lang={lang} />}
        {route === 'pricing' && <Pricing c={c} j={j} b={b} />}
        {route === 'studio' && <Studio c={c} a={ABOUT[lang]} b={b} />}
        {route === 'contact' && <Contact c={c} b={b} lang={lang} />}
        {route === 'credits' && <Credits c={c} b={b} />}
        {(route === 'privacy' || route === 'terms' || route === 'accessibility') && <Legal lang={lang} route={route} />}
      </main>

      <SiteFooter lang={lang} route={route} />
      <BlueprintHost lang={lang} route={route} />
    </div>
    </LazyMotion>
  );
}

export default App;
