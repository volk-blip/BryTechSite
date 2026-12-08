import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'motion/react';
import { webglAvailable } from './stage';
import { mountCore, type CoreModule } from './coreScene';

/** The six parts docking into one core, driven by the section's scroll progress. */
export default function Core3D({ modules, rtl, progress }: { modules: CoreModule[]; rtl: boolean; progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const key = modules.map((m) => m.num + m.name).join('|');

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!webglAvailable()) {
      setFailed(true);
      return;
    }
    let api: ReturnType<typeof mountCore> | null = null;
    let off: (() => void) | null = null;
    let dead = false;
    const font = getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || 'sans-serif';
    const sample = modules.map((m) => m.name + m.num).join(' ');
    Promise.all([document.fonts.load(`800 92px ${font}`, sample), document.fonts.load(`600 40px ${font}`, sample)])
      .catch(() => undefined)
      .then(() => {
        if (dead) return;
        try {
          api = mountCore(canvas, modules, { rtl });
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
  return <canvas ref={ref} className="core__canvas" aria-hidden="true" />;
}
