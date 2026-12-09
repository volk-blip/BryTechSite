import { useEffect } from 'react';
import { cancelFrame, frame } from 'motion/react';
import Lenis from 'lenis';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** Smooth scroll for the whole page. Off under reduced motion; stopped while a modal is open. */
export function useSmoothScroll(paused: boolean) {
  useEffect(() => {
    if (reducedMotion()) return;
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, touchMultiplier: 1.2, smoothWheel: true });
    lenis = l;
    // Lenis runs inside motion's own frame loop, so the page and every scroll-linked value
    // move in the same frame: no one-frame lag between them, no shimmer
    const step = ({ timestamp }: { timestamp: number }) => l.raf(timestamp);
    frame.update(step, true);
    return () => {
      cancelFrame(step);
      l.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    if (!lenis) return;
    if (paused) lenis.stop();
    else lenis.start();
  }, [paused]);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToEl(el: Element) {
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -24 });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Elements marked [data-reveal] get .is-in when they enter the screen (once).
 * CSS decides how each kind arrives; under reduced motion everything shows at once.
 */
export function useReveal(key: string) {
  useEffect(() => {
    const root = document.getElementById('main');
    if (!root) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}

/**
 * Pointer layer: buttons fill from where the pointer enters (--x, --y),
 * and [data-magnetic] elements lean a few pixels toward the pointer.
 */
export function usePointerFx() {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const reduced = reducedMotion();
    let mag: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      const btn = t?.closest?.('.btn') as HTMLElement | null;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--x', `${e.clientX - r.left}px`);
        btn.style.setProperty('--y', `${e.clientY - r.top}px`);
      }
      if (reduced) return;
      const m = t?.closest?.('[data-magnetic]') as HTMLElement | null;
      if (mag && mag !== m) {
        mag.style.translate = '';
        mag = null;
      }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        m.style.translate = `${(dx * 10).toFixed(2)}px ${(dy * 8).toFixed(2)}px`;
        mag = m;
      }
    };
    const onLeave = () => {
      if (mag) mag.style.translate = '';
      mag = null;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/** Stops the page behind a dialog from scrolling (smooth scroll and native). */
export function setScrollLock(on: boolean) {
  if (lenis) {
    if (on) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('is-locked', on);
}
