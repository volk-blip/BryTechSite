import React, { Suspense, lazy, useEffect, useState } from 'react';
import type { Language } from './i18n/translations';
import { applyDynamicPageSeo } from './utils/seoManager';
import type { ActivePageView } from './components/Navbar';
import { COPY, Route } from './site/content';
import { initialLang, saveLang, useRoute } from './site/lib';
import { JOURNEY } from './site/journey';
import { HOME } from './site/homeCopy';
import { ABOUT } from './site/mockCopy';
import { BRAND } from './site/brandCopy';
import { usePointerFx, useReveal, useSmoothScroll } from './site/fx/engine';
import { SiteFooter, SiteNav } from './site/Chrome';
import { Home } from './site/pages/Home';
import { Systems } from './site/pages/Systems';
import { Pricing } from './site/pages/Pricing';
import { Studio } from './site/pages/Studio';
import { Contact, Credits } from './site/pages/Contact';

const ClientAreaPortal = lazy(() =>
  import('./components/ClientAreaPortal').then((m) => ({ default: m.ClientAreaPortal })),
);

const SEO_PAGE: Record<Route, ActivePageView> = {
  home: 'overview',
  systems: 'solutions',
  pricing: 'pricing',
  studio: 'about',
  contact: 'contact',
  credits: 'overview',
};

export function App() {
  const [lang, setLang] = useState<Language>(initialLang);
  const route = useRoute();
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalMode, setPortalMode] = useState<'client' | 'admin'>('client');

  const c = COPY[lang];
  const j = JOURNEY[lang];
  const b = BRAND[lang];
  const dir = lang === 'he' ? 'rtl' : 'ltr';

  useSmoothScroll(portalOpen);
  useReveal(`${route}-${lang}`);
  usePointerFx();

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    applyDynamicPageSeo(lang, SEO_PAGE[route]);
  }, [lang, dir, route]);

  const changeLang = (l: Language) => {
    setLang(l);
    saveLang(l);
  };

  const openPortal = (mode: 'client' | 'admin') => {
    setPortalMode(mode);
    setPortalOpen(true);
  };

  return (
    <div className="site" dir={dir}>
      <a className="skip" href="#main">
        {c.nav.skip}
      </a>
      <SiteNav lang={lang} route={route} onLang={changeLang} onClientArea={() => openPortal('client')} />

      <main id="main" key={`${route}-${lang}`} tabIndex={-1}>
        {route === 'home' && <Home c={c} j={j} hc={HOME[lang]} b={b} lang={lang} />}
        {route === 'systems' && <Systems c={c} j={j} b={b} lang={lang} />}
        {route === 'pricing' && <Pricing c={c} j={j} b={b} />}
        {route === 'studio' && <Studio c={c} a={ABOUT[lang]} b={b} />}
        {route === 'contact' && <Contact c={c} b={b} />}
        {route === 'credits' && <Credits c={c} b={b} />}
      </main>

      <SiteFooter lang={lang} onAdmin={() => openPortal('admin')} onClientArea={() => openPortal('client')} />

      {portalOpen && (
        <Suspense fallback={null}>
          <div data-lenis-prevent="">
            <ClientAreaPortal
              isOpen={portalOpen}
              onClose={() => setPortalOpen(false)}
              lang={lang}
              onChangeLang={changeLang}
              initialMode={portalMode}
            />
          </div>
        </Suspense>
      )}
    </div>
  );
}

export default App;
