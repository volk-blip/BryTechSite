import { Color, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, Box3, Vector3 } from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { MARK_PATHS } from '../fx/parts';
import { clamp01, contactShadow, createStage, easeOutBack } from './stage';

/*
  The BryTech mark in 3D: the spine and the two modules are extruded from the logo's own paths.
  They arrive from three directions and lock together, then the mark floats and turns towards the pointer.
*/

export function mountMark(canvas: HTMLCanvasElement, opts: { dark?: boolean } = {}) {
  const stage = createStage(canvas, { fov: 26, minAspect: 1 });
  const { scene, camera, pointer } = stage;
  camera.position.set(0, 0.4, 12.5);
  camera.lookAt(0, 0, 0);

  // on the aluminium plate the spine and top are graphite metal; on graphite they are brushed aluminium
  const ink = new MeshPhysicalMaterial({
    color: new Color(opts.dark ? '#d9dce1' : '#1c2025'),
    roughness: opts.dark ? 0.26 : 0.3,
    metalness: opts.dark ? 0.7 : 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
  });
  const signal = new MeshPhysicalMaterial({
    color: new Color('#e03c0a'),
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.4,
  });

  const loader = new SVGLoader();
  const parts = (['spine', 'top', 'bottom'] as const).map((k) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="${MARK_PATHS[k]}"/></svg>`;
    const shapes = loader.parse(svg).paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new ExtrudeGeometry(shapes, { depth: 4.2, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.7, bevelSegments: 6, curveSegments: 28 });
    const mesh = new Mesh(geo, k === 'bottom' ? signal : ink);
    return mesh;
  });

  // svg space: y down, 40 units; centre it and scale to scene units
  const mark = new Group();
  const inner = new Group();
  parts.forEach((p) => inner.add(p));
  inner.scale.set(0.12, -0.12, 0.12);
  const box = new Box3().setFromObject(inner);
  const centre = box.getCenter(new Vector3());
  inner.position.sub(centre);
  mark.add(inner);
  scene.add(mark);

  const shadow = contactShadow(5.4, 0.28);
  shadow.position.y = -2.25;
  scene.add(shadow);

  // where each part comes from
  const from = [new Vector3(-26, 8, 0), new Vector3(30, -10, 6), new Vector3(10, 30, -8)];
  const homes = parts.map((p) => p.position.clone());
  const delays = [0, 0.14, 0.28];
  const t0 = performance.now() / 1000;

  stage.onFrame((t) => {
    const time = stage.reduced ? 99 : t - t0;
    parts.forEach((p, i) => {
      const k = stage.reduced ? 1 : easeOutBack(clamp01((time - 0.25 - delays[i]) / 1.1));
      p.position.copy(homes[i]).addScaledVector(from[i], 1 - k);
      p.rotation.z = (1 - k) * (i % 2 ? 0.9 : -0.7);
    });
    const idle = stage.reduced ? 0 : time;
    mark.rotation.y = -0.38 + Math.sin(idle * 0.45) * 0.18 + pointer.x * 0.35;
    mark.rotation.x = 0.12 + pointer.y * 0.18;
    mark.position.y = Math.sin(idle * 1.1) * 0.12;
    const s = 1 - Math.sin(idle * 1.1) * 0.06;
    shadow.scale.set(s, s, s);
  });

  if (stage.reduced) stage.renderOnce();
  return () => stage.dispose();
}
