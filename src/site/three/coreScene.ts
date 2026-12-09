import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  CurvePath,
  DirectionalLight,
  Fog,
  Group,
  InstancedMesh,
  LineCurve3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MARK_PATHS } from '../fx/parts';
import { clamp01, contactShadow, createStage } from './stage';
import { CORE_TIMING } from './coreTiming';

export { CORE_TIMING };

/*
  "One core runs every part": a graphite chip with the BryTech mark glowing on its die sits on a circuit board.
  As the section scrolls, six aluminium modules (the six parts) fly in and dock, a trace draws from each one
  to the core, a frame builds around the whole board, and signal pulses start to run both ways along the traces.
  The canvas has no background: the board fades into the page's graphite through fog.
*/

export interface CoreModule {
  num: string;
  name: string;
}

const DARK = '#121417';
const LIGHT = '#d9dce1';
const SIGNAL = '#ff5a1f';
const LIME = '#b4f000';

const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------------------------------------------------------- textures */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function fontFamily() {
  return getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || 'sans-serif';
}

/** The module's top face: number, name, three status bars. */
function labelTex(mod: CoreModule, rtl: boolean) {
  const W = 640;
  const H = 336;
  return canvasTex(W, H, (g) => {
    g.fillStyle = LIGHT;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(18,20,23,.14)';
    g.lineWidth = 3;
    g.strokeRect(18, 18, W - 36, H - 36);
    const font = fontFamily();
    const pad = 46;
    g.direction = rtl ? 'rtl' : 'ltr';
    g.textAlign = rtl ? 'right' : 'left';
    const x = rtl ? W - pad : pad;
    g.fillStyle = 'rgba(18,20,23,.55)';
    g.font = `600 40px ${font}`;
    g.textBaseline = 'top';
    g.fillText(mod.num, x, pad);
    // the name, shrunk to fit
    let size = 92;
    g.font = `800 ${size}px ${font}`;
    while (g.measureText(mod.name).width > W - pad * 2 && size > 40) {
      size -= 4;
      g.font = `800 ${size}px ${font}`;
    }
    g.fillStyle = DARK;
    g.textBaseline = 'alphabetic';
    g.fillText(mod.name, x, H - pad);
    // three small bars in the far corner
    const bx = rtl ? pad : W - pad - 3 * 22;
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 2 ? SIGNAL : 'rgba(18,20,23,.3)';
      const bh = 14 + i * 10;
      g.fillRect(bx + i * 22, pad + 34 - bh, 12, bh);
    }
  });
}

/** The die: signal orange, the mark cut out in graphite, a fine grid. */
function dieTex() {
  const S = 512;
  return canvasTex(S, S, (g) => {
    g.fillStyle = SIGNAL;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(18,20,23,.16)';
    g.lineWidth = 2;
    for (let i = 32; i < S; i += 32) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, S);
      g.moveTo(0, i);
      g.lineTo(S, i);
      g.stroke();
    }
    g.save();
    g.translate(S / 2 - 40 * 5.2 * 0.5, S / 2 - 40 * 5.2 * 0.5);
    g.scale(5.2, 5.2);
    g.fillStyle = DARK;
    for (const d of [MARK_PATHS.spine, MARK_PATHS.top, MARK_PATHS.bottom]) g.fill(new Path2D(d));
    g.restore();
  });
}

/** The board's printed grid, fading out towards the edges. */
function boardTex() {
  const S = 1024;
  return canvasTex(S, S, (g) => {
    g.clearRect(0, 0, S, S);
    g.strokeStyle = 'rgba(217,220,225,.07)';
    g.lineWidth = 1.5;
    for (let i = 0; i <= S; i += 48) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, S);
      g.moveTo(0, i);
      g.lineTo(S, i);
      g.stroke();
    }
    g.fillStyle = 'rgba(217,220,225,.16)';
    for (let x = 0; x <= S; x += 96) for (let y = 0; y <= S; y += 96) g.fillRect(x - 2, y - 2, 4, 4);
    g.globalCompositeOperation = 'destination-in';
    const r = g.createRadialGradient(S / 2, S / 2, S * 0.16, S / 2, S / 2, S * 0.5);
    r.addColorStop(0, 'rgba(0,0,0,1)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, S, S);
  });
}

/** A soft round glow, added on top of the board under the core when the system is live. */
function glowTex() {
  const S = 256;
  return canvasTex(S, S, (g) => {
    const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    r.addColorStop(0, 'rgba(255,90,31,.55)');
    r.addColorStop(0.35, 'rgba(255,90,31,.18)');
    r.addColorStop(1, 'rgba(255,90,31,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, S, S);
  });
}

/** A thin ring texture for the "click" a module gives when it is wired in. */
function ringTex() {
  const S = 128;
  return canvasTex(S, S, (g) => {
    g.strokeStyle = LIME;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2);
    g.stroke();
  });
}

/* ---------------------------------------------------------------- scene */

export function mountCore(canvas: HTMLCanvasElement, modules: CoreModule[], opts: { rtl?: boolean } = {}) {
  const rtl = Boolean(opts.rtl);
  const stage = createStage(canvas, { fov: 30, maxDpr: 1.6 });
  const { scene, camera, pointer, renderer } = stage;
  renderer.toneMappingExposure = 1.0;
  scene.fog = new Fog(DARK, 20, 40);

  const rim = new DirectionalLight('#ffffff', 1.4);
  rim.position.set(-6, 9, -8);
  scene.add(rim);
  const key = new DirectionalLight('#ffffff', 0.7);
  key.position.set(6, 10, 7);
  scene.add(key);

  const root = new Group();
  scene.add(root);

  /* the board is only its printed grid, fading into the page */
  const print = new Mesh(new PlaneGeometry(17, 17), new MeshBasicMaterial({ map: boardTex(), transparent: true, depthWrite: false }));
  print.rotation.x = -Math.PI / 2;
  print.position.y = 0.002;
  root.add(print);
  const BW = 11;
  const BD = 7.4;

  /* core */
  const core = new Group();
  root.add(core);
  const coreBody = new Mesh(
    new RoundedBoxGeometry(2.4, 0.56, 2.4, 4, 0.12),
    new MeshPhysicalMaterial({ color: '#22262c', roughness: 0.3, metalness: 0.75, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  );
  coreBody.position.y = 0.28;
  core.add(coreBody);
  const frameMat = new MeshPhysicalMaterial({ color: '#30353c', roughness: 0.35, metalness: 0.8 });
  const dieFrame = new Mesh(new RoundedBoxGeometry(1.62, 0.08, 1.62, 2, 0.04), frameMat);
  dieFrame.position.y = 0.58;
  core.add(dieFrame);
  const dieMat = new MeshBasicMaterial({ map: dieTex(), toneMapped: false, color: new Color('#3a1c10') });
  const die = new Mesh(new PlaneGeometry(1.42, 1.42), dieMat);
  die.rotation.x = -Math.PI / 2;
  die.position.y = 0.625;
  core.add(die);
  // pins along the four sides
  const pinGeo = new BoxGeometry(0.1, 0.07, 0.22);
  const pins = new InstancedMesh(pinGeo, new MeshPhysicalMaterial({ color: '#a7adb6', roughness: 0.3, metalness: 0.9 }), 32);
  {
    const m = new Matrix4();
    const r = new Matrix4();
    let n = 0;
    for (let side = 0; side < 4; side++) {
      for (let k = 0; k < 8; k++) {
        const t = -0.84 + (k * 1.68) / 7;
        r.makeRotationY((side * Math.PI) / 2);
        m.makeTranslation(t, 0.06, 1.3).premultiply(r);
        pins.setMatrixAt(n++, m);
      }
    }
  }
  core.add(pins);
  const glow = new PointLight(SIGNAL, 0, 9, 1.6);
  glow.position.set(0, 1.4, 0);
  core.add(glow);
  const coreShadow = contactShadow(4.2, 0.6);
  coreShadow.position.y = 0.006;
  root.add(coreShadow);
  // the live core lights the board around it
  const under = new Mesh(
    new PlaneGeometry(9, 9),
    new MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0, toneMapped: false }),
  );
  under.rotation.x = -Math.PI / 2;
  under.position.y = 0.01;
  root.add(under);

  /* rings around the core: they appear when the system goes live */
  const ringA = new Mesh(new TorusGeometry(1.95, 0.014, 8, 160), new MeshBasicMaterial({ color: SIGNAL, toneMapped: false, transparent: true, opacity: 0 }));
  ringA.rotation.x = Math.PI / 2;
  ringA.position.y = 0.95;
  root.add(ringA);
  const ringB = new Mesh(new TorusGeometry(2.5, 0.008, 8, 180), new MeshBasicMaterial({ color: LIME, toneMapped: false, transparent: true, opacity: 0 }));
  ringB.rotation.x = Math.PI / 2 + 0.22;
  ringB.position.y = 1.15;
  root.add(ringB);

  /* modules: three a side, wired to the core with 45-degree traces */
  const MW = 2.2;
  const MD = 1.16;
  const MH = 0.34;
  const colX = 3.95;
  const rows = [-2.15, 0, 2.15];
  const bodyMat = new MeshPhysicalMaterial({ color: '#b9bec6', roughness: 0.32, metalness: 0.65, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const bodyGeo = new RoundedBoxGeometry(MW, MH, MD, 3, 0.07);
  const ledGeo = new SphereGeometry(0.055, 12, 8);
  const traceMat = new MeshStandardMaterial({ color: '#5a606a', roughness: 0.4, metalness: 0.8 });
  const traceLit = new MeshBasicMaterial({ color: SIGNAL, toneMapped: false });
  const pulseOut = new MeshBasicMaterial({ color: SIGNAL, toneMapped: false });
  const pulseIn = new MeshBasicMaterial({ color: LIME, toneMapped: false });
  const clickTex = ringTex();
  const pulseGeo = new SphereGeometry(0.075, 12, 8);

  type Mod = {
    g: Group;
    home: Vector3;
    from: Vector3;
    spin: Vector3;
    led: Mesh;
    ledMat: MeshBasicMaterial;
    trace: Mesh;
    glowTrace: Mesh;
    path: CurvePath<Vector3>;
    count: number;
    pulses: Mesh[];
    shadow: Mesh;
    click: Mesh;
    clickMat: MeshBasicMaterial;
  };
  const mods: Mod[] = modules.slice(0, 6).map((mod, i) => {
    const sideLeft = (i < 3) !== rtl;
    const sx = sideLeft ? -1 : 1;
    const row = rows[i % 3];
    const home = new Vector3(sx * colX, MH / 2, row);
    const g = new Group();
    const body = new Mesh(bodyGeo, bodyMat);
    g.add(body);
    const top = new Mesh(new PlaneGeometry(MW - 0.14, MD - 0.14), new MeshStandardMaterial({ map: labelTex(mod, rtl), roughness: 0.55, metalness: 0.05 }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = MH / 2 + 0.002;
    g.add(top);
    const ledMat = new MeshBasicMaterial({ color: '#2a2e34', toneMapped: false });
    const led = new Mesh(ledGeo, ledMat);
    led.position.set(-sx * (MW / 2 - 0.02), 0.02, 0);
    g.add(led);
    g.position.copy(home);
    root.add(g);

    // trace: out of the core's side, a 45-degree jog, into the module's inner edge
    const zc = row * 0.5;
    const y = 0.035;
    const x0 = sx * 1.22;
    const x1 = sx * 1.5;
    const x2 = sx * (1.5 + Math.abs(row - zc));
    const x3 = sx * (colX - MW / 2 + 0.02);
    const path = new CurvePath<Vector3>();
    path.add(new LineCurve3(new Vector3(x0, y, zc), new Vector3(x1, y, zc)));
    path.add(new LineCurve3(new Vector3(x1, y, zc), new Vector3(x2, y, row)));
    path.add(new LineCurve3(new Vector3(x2, y, row), new Vector3(x3, y, row)));
    const tubeGeo = new TubeGeometry(path, 90, 0.032, 6, false);
    const trace = new Mesh(tubeGeo, traceMat);
    root.add(trace);
    const glowTrace = new Mesh(new TubeGeometry(path, 90, 0.038, 6, false), traceLit);
    glowTrace.visible = false;
    root.add(glowTrace);
    const count = tubeGeo.index ? tubeGeo.index.count : 0;
    trace.geometry.setDrawRange(0, 0);
    glowTrace.geometry.setDrawRange(0, 0);

    const pulses = [new Mesh(pulseGeo, pulseOut), new Mesh(pulseGeo, pulseIn)];
    pulses.forEach((pm) => {
      pm.visible = false;
      root.add(pm);
    });

    // a soft shadow under the module, darker as it lands
    const shadow = contactShadow(2.9, 0.55);
    shadow.scale.set(1, 1, 0.62);
    shadow.position.set(home.x, 0.004, home.z);
    root.add(shadow);
    // the click: a lime ring that opens around the module the moment it is wired in
    const clickMat = new MeshBasicMaterial({ map: clickTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
    const click = new Mesh(new PlaneGeometry(1, 1), clickMat);
    click.rotation.x = -Math.PI / 2;
    click.position.set(home.x, 0.03, home.z);
    root.add(click);

    // every module arrives from above and behind, on the side away from the text
    const from = new Vector3(home.x * 0.45 + (rtl ? -6.5 : 6.5), 7 + (i % 3) * 1.3, home.z - 7 - (i % 3) * 1.2);
    const spin = new Vector3(0.9 - (i % 2) * 1.7, sx * (1.6 + i * 0.25), 0.6 - (i % 3) * 0.5);
    return { g, home, from, spin, led, ledMat, trace, glowTrace, path, count, pulses, shadow, click, clickMat };
  });

  /* the frame: twelve bars that build around the board, then glass, then signal corners */
  const FW = BW + 0.5;
  const FD = BD + 0.5;
  const FH = 1.75;
  const barMat = new MeshBasicMaterial({ color: LIGHT, transparent: true, opacity: 0.55 });
  const bars: { m: Mesh; axis: 'x' | 'y' | 'z'; phase: 0 | 1 | 2 }[] = [];
  const bar = (axis: 'x' | 'y' | 'z', len: number, pos: Vector3, phase: 0 | 1 | 2) => {
    const t = 0.03;
    const geo = new BoxGeometry(axis === 'x' ? len : t, axis === 'y' ? len : t, axis === 'z' ? len : t);
    if (axis === 'y') geo.translate(0, len / 2, 0);
    const mesh = new Mesh(geo, barMat);
    mesh.position.copy(pos);
    root.add(mesh);
    bars.push({ m: mesh, axis, phase });
  };
  for (const sz of [-1, 1]) {
    bar('x', FW, new Vector3(0, 0, (sz * FD) / 2), 0);
    bar('x', FW, new Vector3(0, FH, (sz * FD) / 2), 2);
  }
  for (const sx of [-1, 1]) {
    bar('z', FD, new Vector3((sx * FW) / 2, 0, 0), 0);
    bar('z', FD, new Vector3((sx * FW) / 2, FH, 0), 2);
    for (const sz of [-1, 1]) bar('y', FH, new Vector3((sx * FW) / 2, 0, (sz * FD) / 2), 1);
  }
  const glassMat = new MeshPhysicalMaterial({ color: LIGHT, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 1.4 });
  const glass: Mesh[] = [];
  const pane = (w: number, h: number, pos: Vector3, ry: number) => {
    const g = new Mesh(new PlaneGeometry(w, h), glassMat);
    g.position.copy(pos);
    g.rotation.y = ry;
    root.add(g);
    glass.push(g);
  };
  pane(FW, FH, new Vector3(0, FH / 2, -FD / 2), 0);
  pane(FD, FH, new Vector3(-FW / 2, FH / 2, 0), Math.PI / 2);
  pane(FD, FH, new Vector3(FW / 2, FH / 2, 0), -Math.PI / 2);
  const cornerMat = new MeshBasicMaterial({ color: SIGNAL, toneMapped: false, transparent: true, opacity: 0 });
  const cornerGeo = new BoxGeometry(0.12, 0.12, 0.12);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = new Mesh(cornerGeo, cornerMat);
      c.position.set((sx * FW) / 2, FH, (sz * FD) / 2);
      root.add(c);
    }

  /* ---------------------------------------------------------------- camera fit */

  const target = new Vector3(0, 0.35, 0);
  const fog = scene.fog as Fog;
  const place = (p: number, time: number) => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const wide = w > 900;
    // where the subject sits in the frame, as a share of the canvas
    const cx = wide ? (rtl ? 0.3 : 0.7) : 0.5;
    const cy = wide ? 0.5 : 0.3;
    const fw = wide ? 0.6 : 0.98;
    const fh = wide ? 0.92 : 0.52;
    camera.setViewOffset(w, h, (0.5 - cx) * w, (0.5 - cy) * h, w, h);
    const tv = Math.tan(((camera.fov / 2) * Math.PI) / 180);
    // half the subject's width and height in world units, fitted into the share of the frame it owns
    const fit = Math.max(7.6 / (fw * camera.aspect * tv), 4.6 / (fh * tv));
    const dist = fit * lerp(1.16, 1, outCubic(p));
    fog.near = dist - 5;
    fog.far = dist + 15;
    const sway = stage.reduced ? 0 : Math.sin(time * 0.25) * 0.04;
    const az = (rtl ? -1 : 1) * (lerp(-0.62, 0.42, smoothP(p)) + sway) + pointer.x * 0.08;
    const el = lerp(1.08, 0.66, smoothP(p)) - pointer.y * 0.04;
    camera.position.set(
      target.x + dist * Math.cos(el) * Math.sin(az),
      target.y + dist * Math.sin(el),
      target.z + dist * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(target);
  };
  const smoothP = (x: number) => x * x * (3 - 2 * x);

  /* ---------------------------------------------------------------- frame */

  let want = 0;
  let cur = 0;
  // the clock starts on the first frame (a frame's timestamp can be earlier than the moment of mounting)
  let t0 = -1;
  const tmp = new Vector3();
  const ctrl = new Vector3();
  const a1 = new Vector3();
  const a2 = new Vector3();

  stage.onFrame((t, dt) => {
    if (t0 < 0) t0 = t;
    const time = Math.max(0, t - t0);
    if (!Number.isFinite(cur)) cur = Number.isFinite(want) ? want : 0;
    // critically damped follow of the scroll: frame-rate independent, never overshoots
    cur = stage.reduced ? want : cur + (want - cur) * (1 - Math.exp(-(dt || 1) * 6.5));
    if (Math.abs(want - cur) < 0.00005) cur = want;
    const p = cur;
    place(p, time);

    // core rises out of the board and its die ignites
    const cIn = outCubic(seg(p, 0, 0.09));
    core.position.y = lerp(-0.7, 0, cIn);
    const live = seg(p, CORE_TIMING.live - 0.04, CORE_TIMING.live + 0.08);
    const beat = stage.reduced ? 0 : 0.5 + 0.5 * Math.sin(time * 3.2);
    const heat = 0.35 + 0.65 * cIn;
    dieMat.color.setRGB(lerp(0.23, 1, heat), lerp(0.11, 1, heat), lerp(0.06, 1, heat));
    glow.intensity = cIn * (6 + live * (10 + beat * 6));
    (under.material as MeshBasicMaterial).opacity = live * (0.75 + beat * 0.25);
    (coreShadow.material as MeshBasicMaterial).opacity = cIn;

    // modules fly in and dock; traces draw; LEDs light
    mods.forEach((m, i) => {
      const [a, b] = CORE_TIMING.land(i);
      const raw = seg(p, a, b);
      const k = outCubic(raw);
      // an arc, not a straight line: the module swings over and drops onto its pad
      ctrl.set(lerp(m.from.x, m.home.x, 0.7), m.home.y + 2.4, lerp(m.from.z, m.home.z, 0.75));
      a1.copy(m.from).lerp(ctrl, k);
      a2.copy(ctrl).lerp(m.home, k);
      tmp.copy(a1).lerp(a2, k);
      // the last stretch settles with a small press, like a part clicking into a socket
      const settle = seg(raw, 0.82, 1);
      tmp.y -= Math.sin(settle * Math.PI) * 0.09;
      // once live, the parts breathe a little
      tmp.y += stage.reduced ? 0 : live * Math.sin(time * 1.3 + i * 1.1) * 0.035;
      m.g.position.copy(tmp);
      const r = 1 - outCubic(seg(raw, 0, 0.92));
      m.g.rotation.set(m.spin.x * r, m.spin.y * r, m.spin.z * r);
      m.g.visible = k > 0.001;
      (m.shadow.material as MeshBasicMaterial).opacity = Math.pow(k, 2);
      m.shadow.scale.set(lerp(1.8, 1, k), 1, lerp(1.1, 0.62, k));
      const draw = seg(p, b - 0.02, CORE_TIMING.wired(i));
      m.trace.geometry.setDrawRange(0, Math.floor((m.count * draw) / 6) * 6);
      const on = draw >= 1;
      m.ledMat.color.set(on ? LIME : '#2a2e34');
      const ck = seg(p, CORE_TIMING.wired(i) - 0.005, CORE_TIMING.wired(i) + 0.05);
      m.clickMat.opacity = ck > 0 && ck < 1 ? (1 - ck) * 0.55 : 0;
      m.click.scale.setScalar(lerp(1.6, 2.7, outCubic(ck)));
      // once live the trace glows from the core outwards
      m.glowTrace.visible = live > 0;
      m.glowTrace.geometry.setDrawRange(0, Math.floor((m.count * live) / 6) * 6);
      // pulses: out in signal, back in aluminium
      const run = on && !stage.reduced;
      const speed = 0.35 + live * 0.5;
      m.pulses.forEach((pm, j) => {
        pm.visible = run;
        if (!run) return;
        const u = (((time * speed + i * 0.17 + j * 0.5) % 1) + 1) % 1;
        m.path.getPointAt(j === 0 ? u : 1 - u, pm.position);
        pm.position.y += 0.03;
        const s = 0.6 + 0.4 * Math.sin(u * Math.PI);
        pm.scale.setScalar(s * (0.75 + live * 0.35));
      });
    });

    // the frame builds: bottom, uprights, top; then glass; then the signal corners
    const fA = seg(p, CORE_TIMING.frame[0], CORE_TIMING.frame[0] + 0.07);
    const fB = seg(p, CORE_TIMING.frame[0] + 0.05, CORE_TIMING.frame[0] + 0.12);
    const fC = seg(p, CORE_TIMING.frame[0] + 0.1, CORE_TIMING.frame[1]);
    for (const b of bars) {
      const k = outCubic([fA, fB, fC][b.phase]);
      const s = Math.max(0.0001, k);
      if (b.axis === 'x') b.m.scale.set(s, 1, 1);
      else if (b.axis === 'z') b.m.scale.set(1, 1, s);
      else b.m.scale.set(1, s, 1);
      b.m.visible = k > 0.001;
    }
    glassMat.opacity = 0.07 * seg(p, CORE_TIMING.frame[1] - 0.04, CORE_TIMING.frame[1] + 0.06);
    cornerMat.opacity = live;

    // rings: appear and turn when live
    ringA.material.opacity = live * 0.9;
    ringB.material.opacity = live * 0.35;
    const ringS = 0.6 + 0.4 * outCubic(live);
    ringA.scale.setScalar(ringS);
    ringB.scale.setScalar(ringS);
    ringA.rotation.z = time * 0.5;
    ringB.rotation.z = -time * 0.3;
    ringA.position.y = 0.95 + (stage.reduced ? 0 : Math.sin(time * 1.4) * 0.05);
  });

  if (stage.reduced) {
    want = 1;
    cur = 1;
  }
  // place the camera and draw once right away, so no frame ever shows the default camera
  stage.renderOnce();

  return {
    set(v: number) {
      if (!Number.isFinite(v)) return;
      want = stage.reduced ? 1 : clamp01(v);
    },
    dispose: () => stage.dispose(),
  };
}
