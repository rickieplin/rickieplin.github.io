import {
  BackSide,
  CatmullRomCurve3,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The seated drawing on the corkboard (margins.webp) is 402 px tall.
// Model in desk units, with the origin between the hips on the wood.
const halfWidth = 32,
  crown = 27.6,
  chin = 25.2,
  depth = 29.8;
const power = 3.12,
  domePower = 2.29;
const vertical = (y: number) => Math.abs(y / (y > 0 ? crown : chin)) ** (y > 0 ? domePower : 3.55);
function front(x: number, y: number) {
  return depth * Math.max(0, 1 - Math.abs(x / halfWidth) ** power - vertical(y)) ** (1 / power);
}

function shell() {
  // Cross-sections are rounder over the crown and flatter below the cheeks.
  const geo = new SphereGeometry(1, 64, 48);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const h = y > 0 ? crown : chin;
    const r = (1 - vertical(y * h)) ** (1 / power);
    const norm = (Math.abs(x) ** power + Math.abs(z) ** power) ** (1 / power);
    const scale = norm < 1e-6 ? 0 : r / norm;
    p.setXYZ(i, halfWidth * x * scale, h * y, depth * z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

// The visor, reflections, and eye markings follow the shell's curved surface.
// Only their perimeter and depth differ. No head-on billboard or baked pupils.
function inset(cx: number, cy: number, w: number, h: number, lift: number, n: number, segments: number) {
  const geo = new PlaneGeometry(2, 2, segments, segments);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i);
    const norm = (Math.abs(u) ** n + Math.abs(v) ** n) ** (1 / n);
    const k = norm ? Math.max(Math.abs(u), Math.abs(v)) / norm : 0;
    const x = cx + w * u * k,
      y = cy + h * v * k;
    p.setXYZ(i, x, y, front(x, y) + lift);
  }
  geo.computeVertexNormals();
  return geo;
}

export function companion(parent: Object3D, grain?: Texture) {
  function group(root: Object3D, x = 0, y = 0, z = 0) {
    const obj = new Group();
    obj.position.set(x, y, z);
    root.add(obj);
    return obj;
  }
  function mesh(root: Object3D, geo: BufferGeometry, finish: Material, x = 0, y = 0, z = 0) {
    const obj = new Mesh(geo, finish);
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = finish instanceof MeshStandardMaterial;
    root.add(obj);
    return obj;
  }
  const sphere = new SphereGeometry(1, 32, 24);
  function oval(
    root: Object3D,
    finish: Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const obj = mesh(root, sphere, finish, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  const porcelain = new MeshStandardMaterial({
    map: grain ?? null,
    color: grain ? 0xffffff : 0xffe5bb,
    roughness: 0.83,
    emissiveMap: grain ?? null,
    emissive: 0x999480,
  });
  const tangerine = new MeshStandardMaterial({ color: 0xff8122, roughness: 0.59, emissive: 0x96400a });
  const shadow = new MeshStandardMaterial({ color: 0x544039, roughness: 0.9 });
  const sole = new MeshStandardMaterial({ color: 0xeebf8b, roughness: 0.87, emissive: 0x99734b });
  const charcoal = new MeshBasicMaterial({ color: 0x392c22 });
  const rim = new MeshBasicMaterial({ color: 0x724b33 });
  const sage = new MeshBasicMaterial({ color: 0xb5cc9f });
  const glint = new MeshBasicMaterial({ color: 0xf1ceac });
  const bot = group(parent, -223, -174, 631);
  bot.rotation.y = 0.76;
  const body = group(bot);
  const belly = sphere.clone();
  const p = belly.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const taper = 1 - 0.14 * p.getY(i);
    p.setXYZ(i, p.getX(i) * taper, p.getY(i), p.getZ(i) * taper);
  }
  belly.computeVertexNormals();
  const torso = mesh(body, belly, porcelain, 0, 15.3, 0);
  torso.scale.set(16.8, 15.3, 16.2);
  const button = oval(body, tangerine, 3, 20.6, 14.4, 2.76, 2.76, 1.28);
  button.rotation.set(-0.47, 0.19, 0);
  oval(body, glint, 2.4, 21.66, 15.44, 0.53, 0.49, 0.23);
  oval(body, shadow, 0, 27, 0, 11, 2, 10);
  const neck = group(bot, 0, 28, 0);
  const head = group(neck, 0, 25.2, 0);
  const helmet = mesh(head, shell(), porcelain);
  mesh(head, inset(0, -1.85, 24.0, 17.0, 0.31, 3.05, 32), rim);
  const glass = mesh(head, inset(0, -1.85, 23.35, 16.32, 0.57, 3.05, 32), charcoal);
  const gleam = mergeGeometries([
    inset(10.7, 10.9, 3.15, 2.12, 0.91, 2, 8),
    inset(6.6, 12.5, 0.82, 0.55, 0.9, 2, 6),
  ])!;
  mesh(head, gleam, glint);
  const line = (points: Vector3[], r: number) => new TubeGeometry(new CatmullRomCurve3(points), 24, r, 8);
  // A shallow curved smile, slightly to the right of the visor centre.
  const look = 1.85;
  const smile = mesh(
    head,
    line(
      [-2.75, -1.375, 0, 1.375, 2.75].map((dx) => {
        const x = look + 0.83 + dx,
          y = -10.25 + 0.15 * dx * dx;
        return new Vector3(x, y, front(x, y) + 0.98);
      }),
      0.39,
    ),
    sage,
  );
  const pupils = group(head, 0, -4.4);
  const happy = group(head);
  const feet: Group[] = [],
    ears: Mesh[] = [];
  const sleeve = new LatheGeometry(
    [
      [0, -10],
      [3.9, -10],
      [4.7, -9.6],
      [5.8, -7.5],
      [6.55, 1],
      [6.1, 5],
      [4.7, 8],
      [0, 9],
    ].map(([r, y]) => new Vector2(r, y)),
    32,
  );
  // The pad is a single turned piece, with a soft bevel around a broad face.
  const pad = new LatheGeometry(
    [
      [0, 0],
      [10, 0],
      [11.25, 1],
      [11.45, 2.1],
      [11.15, 4.8],
      [10.35, 6.4],
      [8, 7.1],
      [4, 7.45],
      [0, 7.55],
    ].map(([r, y]) => new Vector2(r, y)),
    48,
  );
  const shoe = new LatheGeometry(
    [
      [0, -7.3],
      [5.1, -6.05],
      [7, -4],
      [8.25, -1.5],
      [8.8, 1.15],
      [8.5, 3.2],
      [7.62, 5.35],
      [0, 5.35],
    ].map(([r, z]) => new Vector2(r, z)),
    40,
  )
    .rotateX(Math.PI / 2)
    .scale(0.95, 1, 1);
  const tread = new LatheGeometry(
    [
      [0, 5.15],
      [7.15, 5.15],
      [7.56, 5.5],
      [7.22, 6.55],
      [6.1, 7.35],
      [3.2, 7.9],
      [0, 8.15],
    ].map(([r, z]) => new Vector2(r, z)),
    40,
  )
    .rotateX(Math.PI / 2)
    .scale(0.95, 1, 1);
  const treadEdge = new LatheGeometry(
    [
      [7.3, 5.22],
      [7.78, 5.43],
      [7.53, 5.8],
    ].map(([r, z]) => new Vector2(r, z)),
    40,
  )
    .rotateX(Math.PI / 2)
    .scale(0.95, 1, 1);
  const seams: BufferGeometry[] = [];
  for (const sign of [-1, 1]) {
    // One tangerine cap on a recessed gasket, set just below the equator.
    oval(head, shadow, sign * 29.35, -4.5, 3.6, 4.05, 11.85, 11.85);
    const ear = mesh(head, pad, tangerine, sign * 29.05, -4.5, 3.6);
    ear.rotation.z = (-sign * Math.PI) / 2;
    ears.push(ear);
    // Fine assembly lines across the crown end at the visor rim.
    const linePoints = [];
    for (let i = 0; i <= 24; i++) {
      const z = 24.85 - 2 * i;
      const x = sign * 16.3;
      const y =
        crown *
        Math.max(0, 1 - Math.abs(x / halfWidth) ** power - Math.abs(z / depth) ** power) ** (1 / domePower);
      linePoints.push(new Vector3(x, y, z));
    }
    seams.push(line(linePoints, 0.102));
    const pupilX = look + sign * 11.55;
    const eye = inset(pupilX, -4.62 - sign * 0.22, 2.1, 3.6, 1.02, 2, 12);
    eye.translate(0, 4.4, 0);
    mesh(pupils, eye, sage);
    mesh(
      happy,
      line(
        [-3, -1.5, 0, 1.5, 3].map((dx) => {
          const x = pupilX + dx,
            y = -2.6 - 0.235 * dx * dx;
          return new Vector3(x, y, front(x, y) + 1);
        }),
        0.63,
      ),
      sage,
    );

    oval(body, shadow, sign * 13.3, 22.9, 1, 5.9, 5, 5.9);
    const arm = group(body, sign * 18.8, 17.3, 5.05);
    arm.rotation.set(-0.57, 0, sign * 0.59);
    mesh(arm, sleeve, porcelain);
    oval(arm, shadow, 0, -10, 0, 4.05, 0.85, 4.05);
    oval(body, porcelain, sign * 12.1, 8.7, 13.2 + sign * 2.1, 7.2, 7.4, 10.2);
    // The far leg reaches a little farther forward in the seated pose.
    const ankle = group(body, sign * 12.55 - 1.65, 8.8, 24.7 + sign * 3.9);
    ankle.rotation.y = sign * 0.11;
    mesh(ankle, shoe, porcelain);
    mesh(ankle, tread, sole);
    mesh(ankle, treadEdge, rim);
    feet.push(ankle);
  }
  const arc = [];
  for (let i = -16; i <= 16; i++) {
    const x = i * 1.8,
      y = 20.5 - x * x * 0.012;
    arc.push(new Vector3(x, y, front(x, y)));
  }
  seams.push(line(arc, 0.1));
  const pencil = new MeshBasicMaterial({
    color: 0x915f40,
    transparent: true,
    opacity: 0.49,
    depthWrite: false,
  });
  mesh(head, mergeGeometries(seams)!, pencil);
  // The sketch has an ink line where adjacent pieces meet, even when they
  // share a colour. Bake the reverse-facing shells once per rigid assembly.
  const ink = new MeshBasicMaterial({ color: 0x63412c, side: BackSide });
  function outline(root: Group) {
    root.updateWorldMatrix(true, true);
    const local = root.matrixWorld.clone().invert();
    const strokes: BufferGeometry[] = [];
    root.traverse((node) => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
      const geo = node.geometry.clone().applyMatrix4(local.clone().multiply(node.matrixWorld));
      const { position, normal } = geo.attributes;
      const v = new Vector3(),
        n = new Vector3();
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).addScaledVector(n.fromBufferAttribute(normal, i), 0.39);
        position.setXYZ(i, v.x, root === body ? Math.max(0, v.y) : v.y, v.z);
      }
      strokes.push(geo);
    });
    mesh(root, mergeGeometries(strokes)!, ink);
  }
  outline(body);
  outline(head);
  function pose(x: number, y: number, hello: number) {
    neck.rotation.set(-0.025 + y * 0.085 - hello * 0.04, -0.074 + x * 0.13, 0.037 - hello * 0.21);
    pupils.scale.y = Math.max(0.05, 1 - hello * 1.9);
    pupils.visible = hello < 0.5;
    happy.visible = !pupils.visible;
  }
  pose(0, 0, 0);
  return { bot, head, helmet, glass, pose, pupils, happy, feet, ears, button, smile };
}
