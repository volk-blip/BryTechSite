import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'motion/react';
import { webglAvailable } from './stage';
import { mountAssemble, type Slab } from './assembleScene';

/** The six modules clicking into one system, driven by the section's scroll progress. */
export default function Assemble3D({ slabs, rtl, progress }: { slabs: Slab[]; rtl: boolean; progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const key = slabs.map((s) => s.name + s.note).join('|');

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!webglAvailable()) {
      setFailed(true);
      return;
    }
    let api: ReturnType<typeof mountAssemble> | null = null;
    let off: (() => void) | null = null;
    let dead = false;
    const font = getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || 'sans-serif';
    const sample = slabs.map((s) => s.name + s.note + s.num).join(' ');
    Promise.all([document.fonts.load(`700 100px ${font}`, sample), document.fonts.load(`500 60px ${font}`, sample)])
      .catch(() => undefined)
      .then(() => {
        if (dead) return;
        try {
          api = mountAssemble(canvas, slabs, { rtl });
          api.set(progress.get());
          off = progress.on('change', (v) => api?.set(v));
        } catch {
          setFailed(true);
        }
      });
    return () => {
      dead = true;
      off?.();
      api?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, rtl]);

  if (failed) return null;
  return <canvas ref={ref} className="asm__canvas" aria-hidden="true" />;
}
