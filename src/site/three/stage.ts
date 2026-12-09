import {
  ACESFilmicToneMapping,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
  CanvasTexture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/*
  One small WebGL stage shared by the 3D scenes: a renderer sized to its canvas, studio lighting
  from an environment map, a soft contact shadow, and a loop that only runs while the canvas is on screen.
*/

export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  /** pointer position, -1..1, eased */
  pointer: { x: number; y: number };
  onFrame: (fn: (t: number, dt: number) => void) => void;
  /** draw one frame now (for static, reduced-motion renders) */
  renderOnce: () => void;
  dispose: () => void;
  reduced: boolean;
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createStage(canvas: HTMLCanvasElement, opts: { fov?: number; maxDpr?: number; minAspect?: number } = {}): Stage {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envTex: Texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new PerspectiveCamera(opts.fov ?? 32, 1, 0.1, 100);
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // below minAspect keep the horizontal field of view, so the subject never spills out of a tall frame
    const min = opts.minAspect ?? 0;
    const base = opts.fov ?? 32;
    camera.fov = camera.aspect < min ? (2 * Math.atan((Math.tan(((base / 2) * Math.PI) / 180) * min) / camera.aspect) * 180) / Math.PI : base;
    camera.updateProjectionMatrix();
  };
  resize();
  // a redraw outside the loop still runs the frame callbacks first, so the camera is always placed:
  // drawing the scene before that shows it from the default camera, inside the subject
  const drawNow = () => {
    runFrames(performance.now() / 1000, 0);
    renderer.render(scene, camera);
  };
  const ro = new ResizeObserver(() => {
    resize();
    if (!running) drawNow();
  });
  ro.observe(canvas);

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  if (!reduced) window.addEventListener('pointermove', onMove, { passive: true });

  const frames: ((t: number, dt: number) => void)[] = [];
  let warned = false;
  // one failing callback must not stop the others or freeze the canvas on an old frame
  const runFrames = (t: number, dt: number) => {
    for (const f of frames) {
      try {
        f(t, dt);
      } catch (err) {
        if (!warned) console.warn('3D frame skipped', err);
        warned = true;
      }
    }
  };
  let raf = 0;
  let last = 0;
  let visible = false;
  let running = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    pointer.x += (target.x - pointer.x) * Math.min(1, dt * 4);
    pointer.y += (target.y - pointer.y) * Math.min(1, dt * 4);
    runFrames(now / 1000, dt);
    renderer.render(scene, camera);
  };
  const play = () => {
    if (running || reduced) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden) play();
      else pause();
    },
    { rootMargin: '120px' },
  );
  io.observe(canvas);
  const onVis = () => (document.hidden ? pause() : visible && play());
  document.addEventListener('visibilitychange', onVis);

  return {
    renderer,
    scene,
    camera,
    pointer,
    reduced,
    onFrame: (fn) => frames.push(fn),
    renderOnce: drawNow,
    dispose: () => {
      pause();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as { dispose?: () => void; map?: Texture } | undefined;
        mat?.map?.dispose();
        mat?.dispose?.();
      });
      envTex.dispose();
      renderer.dispose();
    },
  };
}

/** A soft round shadow on the floor (a radial gradient texture on a plane). */
export function contactShadow(size: number, opacity = 0.32): Mesh {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.35})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new CanvasTexture(c);
  const mesh = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** Spring-ish easing used for the parts coming together. */
export const easeOutBack = (x: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
