import { CanvasTexture, CapsuleGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp01, contactShadow, createStage, easeOutBack, smooth } from './stage';

/*
  "Six parts, one system": six labelled modules float apart, then click into one stack as the
  section scrolls in; last, a yellow spine (the spine of the B mark) grows up the side and joins them.
  Progress 0..1 comes from the page's scroll; the scene eases toward it.
*/

export interface Slab {
  num: string;
  name: string;
  note: string;
}

const W = 4.8;
const H = 0.6;
const D = 2.6;
const STEP = 0.74;

const TONES = [
  { body: '#f4f4f1', text: '#0b0b0c', sub: 'rgba(11,11,12,.55)' },
  { body: '#0b0b0c', text: '#ffffff', sub: 'rgba(255,255,255,.55)' },
  { body: '#ffd60a', text: '#0b0b0c', sub: 'rgba(11,11,12,.6)' },
  { body: '#0b0b0c', text: '#ffffff', sub: 'rgba(255,255,255,.55)' },
  { body: '#f4f4f1', text: '#0b0b0c', sub: 'rgba(11,11,12,.55)' },
  { body: '#0b0b0c', text: '#ffffff', sub: 'rgba(255,255,255,.55)' },
];

// where each module waits before the system comes together (x, y, z) and how it is turned
const SCATTER = [
  { p: [-4.2, -2.6, 0.4], r: [0.5, 0.7, -0.35] },
  { p: [4.4, -1.6, -1.8], r: [-0.4, -0.8, 0.4] },
  { p: [-4.8, 1.2, -2.4], r: [0.7, 0.4, 0.3] },
  { p: [4.2, 2.2, -0.6], r: [-0.6, 0.6, -0.4] },
  { p: [-2.8, 3.8, -1.2], r: [0.3, -0.5, 0.5] },
  { p: [2.6, 4.4, -3.2], r: [-0.5, 0.9, -0.2] },
];

function labelTexture(s: Slab, tone: (typeof TONES)[number], rtl: boolean, font: string, maxAniso: number) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = Math.round((2048 * H) / W);
  const g = c.getContext('2d')!;
  g.fillStyle = tone.body;
  g.fillRect(0, 0, c.width, c.height);
  const pad = 110;
  const mid = c.height / 2;
  g.textBaseline = 'middle';
  g.direction = rtl ? 'rtl' : 'ltr';
  // number
  g.fillStyle = tone.sub;
  g.font = `600 64px ${font}`;
  g.textAlign = rtl ? 'right' : 'left';
  const x0 = rtl ? c.width - pad : pad;
  g.fillText(s.num, x0, mid + 4);
  // name
  g.fillStyle = tone.text;
  g.font = `700 116px ${font}`;
  const nameX = rtl ? x0 - 150 : x0 + 150;
  g.fillText(s.name, nameX, mid + 6);
  // status lights on the far side: three small ports, the last one lit
  const lx = rtl ? pad + 10 : c.width - pad - 10;
  for (let k = 0; k < 3; k++) {
    const x = rtl ? lx + k * 64 : lx - k * 64;
    g.beginPath();
    g.arc(x, mid, 17, 0, Math.PI * 2);
    g.fillStyle = k === 0 ? (tone.body === '#ffd60a' ? '#0b0b0c' : '#ffd60a') : tone.sub;
    g.globalAlpha = k === 0 ? 1 : 0.35;
    g.fill();
  }
  g.globalAlpha = 1;
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function mountAssemble(canvas: HTMLCanvasElement, slabs: Slab[], opts: { rtl?: boolean } = {}) {
  const stage = createStage(canvas, { fov: 28, minAspect: 1.25, maxDpr: 1.5 });
  const { scene, camera, pointer, renderer } = stage;
  camera.position.set(0, 3, 13.6);
  camera.lookAt(0, 0.1, 0);

  const font = getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || 'sans-serif';
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const system = new Group();
  scene.add(system);

  const bodyGeo = new RoundedBoxGeometry(W, H, D, 5, 0.16);
  const faceGeo = new PlaneGeometry(W - 0.34, H - 0.2);
  const baseY = -((slabs.length - 1) * STEP) / 2;

  const mods = slabs.map((s, i) => {
    const tone = TONES[i % TONES.length];
    const body = new Mesh(
      bodyGeo,
      new MeshPhysicalMaterial({ color: new Color(tone.body), roughness: tone.body === '#0b0b0c' ? 0.38 : 0.42, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.22 }),
    );
    const face = new Mesh(faceGeo, new MeshBasicMaterial({ map: labelTexture(s, tone, Boolean(opts.rtl), font, aniso), toneMapped: false }));
    face.position.z = D / 2 + 0.002;
    const mod = new Group();
    mod.add(body, face);
    system.add(mod);
    const sc = SCATTER[i % SCATTER.length];
    return {
      mod,
      home: new Vector3(0, baseY + i * STEP, 0),
      from: new Vector3(sc.p[0], sc.p[1], sc.p[2]),
      rot: sc.r,
      phase: i * 1.3,
    };
  });

  // the spine that joins every module, like the spine of the mark
  const spineH = (slabs.length - 1) * STEP + H + 0.5;
  const spine = new Mesh(
    new CapsuleGeometry(0.2, spineH - 0.4, 8, 24),
    new MeshPhysicalMaterial({ color: new Color('#ffd60a'), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, emissive: new Color('#ffb800'), emissiveIntensity: 0.12 }),
  );
  const spineGroup = new Group();
  spine.position.y = spineH / 2;
  spineGroup.add(spine);
  spineGroup.position.set((opts.rtl ? 1 : -1) * (W / 2 + 0.42), baseY - H / 2 - 0.25, 0.25);
  system.add(spineGroup);

  const shadow = contactShadow(9, 0.3);
  shadow.position.y = baseY - H / 2 - 0.42;
  scene.add(shadow);

  let target = 0;
  let p = 0;
  const t0 = performance.now() / 1000;

  stage.onFrame((t, dt) => {
    p = stage.reduced ? 1 : p + (target - p) * Math.min(1, dt * 5);
    const time = stage.reduced ? 0 : t - t0;
    const n = mods.length;
    mods.forEach((m, i) => {
      // each module starts a little after the one below it
      const start = (i / n) * 0.62;
      const k = clamp01((p - start) / 0.34);
      const e = easeOutBack(k);
      const float = (1 - k) * Math.sin(time * 0.9 + m.phase) * 0.18;
      m.mod.position.set(m.from.x + (m.home.x - m.from.x) * e, m.from.y + (m.home.y - m.from.y) * e + float, m.from.z + (m.home.z - m.from.z) * e);
      const r = 1 - smooth(k);
      m.mod.rotation.set(m.rot[0] * r, m.rot[1] * r, m.rot[2] * r);
    });
    const grow = smooth(clamp01((p - 0.86) / 0.14));
    spineGroup.scale.set(grow > 0 ? 1 : 0.0001, Math.max(0.0001, grow), grow > 0 ? 1 : 0.0001);
    const together = smooth(clamp01((p - 0.5) / 0.5));
    (shadow.material as MeshBasicMaterial).opacity = 0.35 + together * 0.65;
    system.rotation.y = (opts.rtl ? 0.36 : -0.36) + (1 - together) * 0.3 + pointer.x * 0.22 + (stage.reduced ? 0 : Math.sin(time * 0.35) * 0.05 * together);
    system.rotation.x = 0.05 + pointer.y * 0.08;
  });

  if (stage.reduced) stage.renderOnce();

  return {
    set(v: number) {
      target = clamp01(v);
    },
    dispose: () => stage.dispose(),
  };
}
