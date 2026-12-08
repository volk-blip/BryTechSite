import { useEffect, useRef, useState } from 'react';
import { Mark } from '../fx/parts';
import { webglAvailable } from './stage';
import { mountMark } from './markScene';

/** The 3D mark on a canvas; the flat mark where WebGL is not available. */
export default function Mark3D({ dark, className = '' }: { dark?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (!webglAvailable()) {
      setFlat(true);
      return;
    }
    try {
      return mountMark(ref.current, { dark });
    } catch {
      setFlat(true);
    }
  }, [dark]);
  return (
    <div className={`m3d ${className}`} aria-hidden="true">
      {flat ? <Mark size={180} tone={dark ? 'paper' : 'ink'} /> : <canvas ref={ref} />}
    </div>
  );
}
