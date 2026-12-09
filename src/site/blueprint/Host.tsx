import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { Language } from '../../i18n/translations';
import { BLUEPRINT } from './copy';
import { BLUEPRINT_EVENT, openBlueprint } from './bus';

// the flow itself loads only when someone opens it
const Blueprint = lazy(() => import('./Blueprint'));

/**
 * The floating "Your system in 60 s" launcher, on every page once the visitor scrolls past the first screen,
 * and the blueprint dialog it opens.
 */
export function BlueprintHost({ lang, route }: { lang: Language; route: string }) {
  const t = BLUEPRINT[lang];
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(BLUEPRINT_EVENT, onOpen);
    // ?blueprint opens it straight away, so a link in a message can point at it
    if (new URLSearchParams(window.location.search).has('blueprint')) setOpen(true);
    return () => window.removeEventListener(BLUEPRINT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => {
    setOpen(false);
    opener.current?.focus?.();
  };

  return (
    <>
      <button
        type="button"
        className={`bp-launch${shown && !open ? ' is-on' : ''}${route === 'pricing' ? ' is-pricing' : ''}`}
        onClick={openBlueprint}
        aria-haspopup="dialog"
        tabIndex={shown ? 0 : -1}
      >
        <span className="bp-launch__dot" aria-hidden="true" />
        <span>{t.launcher}</span>
      </button>
      {open && (
        <Suspense fallback={null}>
          <Blueprint lang={lang} onClose={close} />
        </Suspense>
      )}
    </>
  );
}
