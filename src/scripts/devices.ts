import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Plane,
  PlaneGeometry,
  SpotLight,
  Raycaster,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  CatmullRomCurve3,
  type BufferGeometry,
  type Camera,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The desk surface is y=-174. Units are the pixels of the 1672-wide back wall.
const cream = 0xffdc9c,
  honey = 0xd78b47,
  ink = 0x351f22,
  orange = 0xf46817;
const finishes = new Map<number, MeshStandardMaterial>();
function finish(color: number) {
  if (!finishes.has(color)) finishes.set(color, new MeshStandardMaterial({ color, roughness: 0.56 }));
  return finishes.get(color)!;
}
function group(parent: Object3D, x: number, y: number, z: number) {
  const obj = new Group();
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function part(
  parent: Object3D,
  geo: BufferGeometry,
  material: number | Material,
  x: number,
  y: number,
  z: number,
) {
  const obj = new Mesh(geo, typeof material === 'number' ? finish(material) : material);
  obj.position.set(x, y, z);
  obj.castShadow = obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}
function block(
  parent: Object3D,
  color: number | Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  bevel = 0,
) {
  return part(
    parent,
    bevel ? new RoundedBoxGeometry(w, h, d, 3, bevel) : new BoxGeometry(w, h, d),
    color,
    x,
    y,
    z,
  );
}
function oval(
  parent: Object3D,
  color: number | Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const obj = part(parent, new SphereGeometry(1, 32, 20), color, x, y, z);
  obj.scale.set(w / 2, h / 2, d / 2);
  return obj;
}
function drum(
  parent: Object3D,
  color: number | Material,
  x: number,
  y: number,
  z: number,
  r: number,
  length: number,
) {
  return part(parent, new CylinderGeometry(r, r, length, 36), color, x, y, z);
}
function tube(parent: Object3D, color: number | Material, points: Vector3[], r: number) {
  return part(parent, new TubeGeometry(new CatmullRomCurve3(points), 32, r, 8), color, 0, 0, 0);
}
export function paint(source: HTMLImageElement, x: number, y: number, w: number, h: number, base: string) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  c.drawImage(source, x, y, w, h, 0, 0, w, h);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Project the illustrated enamel onto the *curved front of the solid*.
// The rolled sides and rear keep their own shaded finish.
function paintedFront(mesh: Mesh, w: number, h: number, map: Texture) {
  const geometry = mesh.geometry;
  const { position, uv, normal } = geometry.attributes;
  const color = mesh.material as MeshStandardMaterial;
  const enamel = new MeshStandardMaterial({ map, roughness: 0.78 });
  mesh.material = [color, enamel];
  geometry.clearGroups();
  // Batch the two finishes into two draw calls even at rounded corners.
  const faces: number[][] = [[], []];
  for (let i = 0; i < position.count; i += 3) {
    const front = Number(normal.getZ(i) + normal.getZ(i + 1) + normal.getZ(i + 2) > 0.35);
    faces[front].push(i, i + 1, i + 2);
    for (let k = i; k < i + 3; k++) uv.setXY(k, position.getX(k) / w + 0.5, position.getY(k) / h + 0.5);
  }
  geometry.setIndex([...faces[0], ...faces[1]]);
  geometry.addGroup(0, faces[0].length, 0);
  geometry.addGroup(faces[0].length, faces[1].length, 1);
}

// Place each printed glyph directly on its own key top, then combine them
// into one draw per keyboard. No transparent sheet spanning the gaps.
const rows = [' 1234567890-=', ' QWERTYUIOP[]', ' ASDFGHJKL;  ', ' ZXCVBNM,./  '];
export function printKeys(parent: Object3D, positions: Vector3[], size: number, color: string) {
  const letters = document.createElement('canvas');
  letters.width = 13 * 64;
  letters.height = rows.length * 64;
  const c = letters.getContext('2d')!;
  c.font = 'bold 54px monospace';
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const pieces: PlaneGeometry[] = [];
  rows.forEach((line, row) =>
    [...line].forEach((letter, column) => {
      if (letter === ' ') return;
      c.fillText(letter, (column + 0.5) * 64, (row + 0.5) * 64);
      const { x, y, z } = positions[row * 13 + column];
      const face = new PlaneGeometry(size, size).rotateX(-Math.PI / 2).translate(x, y + 0.16, z);
      const uv = face.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (column + uv.getX(i)) / 13, 1 - (row + 1 - uv.getY(i)) / rows.length);
      }
      pieces.push(face);
    }),
  );
  const map = new CanvasTexture(letters);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  parent.add(
    new Mesh(mergeGeometries(pieces), new MeshBasicMaterial({ map, transparent: true, depthWrite: false })),
  );
}

function monitor(parent: Object3D, art: HTMLImageElement) {
  // Scale outward from the foot, with the glass fixed at the camera's focus plane.
  const size = 0.85;
  const body = group(parent, 0, -174 + 228 * size, 260.832 - 7 * size);
  body.scale.setScalar(size);
  const display = group(body, 0, 16.9, 7);
  display.scale.setScalar(0.8);
  // Heavy foot, swivelling pillar, tapered rear enclosure and vented side cheeks.
  block(body, ink, 0, -225, -60, 319, 6, 151, 3);
  block(body, honey, 0, -218, -60, 320, 11, 152, 5);
  block(body, cream, 0, -211, -60, 312, 6, 145, 3);
  block(body, 0x925132, 0, -175, -67, 130, 66, 56, 13);
  block(body, cream, 0, -181, -45, 118, 54, 28, 11);
  block(body, 0x83432c, 0, 4, -103, 596, 373, 148, 31);
  block(body, 0xc98148, 0, 0, -76, 629, 395, 97, 19);
  block(body, ink, 0, 0, -39, 630, 401, 46, 22);
  const rim = block(body, 0xe9a05d, 0, 0, -21, 636, 410, 41, 20);
  paintedFront(rim, 636, 410, paint(art, 18, 87, 590, 458, '#c9844b'));
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 9; i++) block(body, ink, sign * 314.5, 41 + i * 13, -80, 1, 7, 49, 1);
    block(body, 0x8e4c30, sign * 314.5, 0, -59, 1, 258, 3, 2);
  }
  // Recessed glass and two concentric lips. HTML fills just the inner glass.
  block(body, 0x603121, 0, 16.9, 0, 555, 316, 7, 3);
  block(body, 0x231b20, 0, 16.9, 3.5, 549, 310, 5, 2);
  block(body, 0x112234, 0, 16.9, 6, 539, 300, 1.5, 0.7);
  const socket = group(body, 243, -166, 0);
  drum(socket, ink, 0, 0, 1, 15, 4).rotation.x = Math.PI / 2;
  drum(socket, brass, 0, 0, 3, 13, 4).rotation.x = Math.PI / 2;
  const led = new MeshStandardMaterial({ color: 0x77a82b });
  const button = drum(socket, led, 0, 0, 6, 11, 5);
  button.rotation.x = Math.PI / 2;
  const glyph = new MeshBasicMaterial({ color: 0xffeba4 });
  const sign = group(socket, 0, 0, 8.7);
  part(sign, new TorusGeometry(5, 0.85, 8, 24, 5.08), glyph, 0, 0, 0).rotation.z = 2.17;
  block(sign, glyph, 0, 4, 0, 1.6, 6, 1);
  return {
    body,
    display,
    socket,
    setPower(on: boolean) {
      led.color.setHex(on ? 0x67921c : 0x472728);
      led.emissive.setHex(on ? 0x385807 : 0x000000);
      sign.position.z = on ? 8.7 : 7.2;
      button.position.z = on ? 6 : 4.5;
    },
  };
}

const brass = 0xe59a3d;
export function portable(parent: Object3D, art?: HTMLImageElement) {
  // z increases towards the viewer. The whole computer is turned towards the seat.
  const stand = group(parent, -386, -174, 444);
  stand.rotation.y = 0.36;
  for (const side of [-1, 1]) {
    block(stand, ink, side * 81, 6, 16, 21, 12, 25, 3);
  }
  const base = group(stand, 0, 146 * Math.sin(0.087), 0);
  base.rotation.x = 0.087;
  block(base, ink, 0, 2, 73, 203, 4, 143, 2);
  block(base, 0xb46a38, 0, 7, 73, 207, 9, 147, 4);
  block(base, 0xffdc9d, 0, 12, 73, 206, 8, 146, 3);
  block(base, 0x8e5531, 0, 16, 54, 191, 1.4, 80, 0.7);
  block(base, 0x30232a, 0, 16.5, 54, 188, 1.4, 77, 0.7);

  // Individual keycaps with staggered rows and a wide spacebar.
  const keys = new InstancedMesh(new RoundedBoxGeometry(11.6, 3.4, 12.7, 2, 1), finish(0xffffff), 65);
  const tops: Vector3[] = [];
  let count = 0;
  const put = (x: number, z: number, scale: number, color: number) => {
    tops.push(new Vector3(x, 19.05, z));
    const m = new Matrix4().makeScale(scale, 1, 1).setPosition(x, 17.35, z);
    keys.setMatrixAt(count, m);
    keys.setColorAt(count++, new Color(color));
  };
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 13; k++) {
      if (row === 4 && k > 3 && k < 9) continue;
      const space = row === 4 && k === 3;
      const light = k === 0 || k === 12 || row === 4;
      const accent = (row === 0 && k === 0) || (row === 2 && k === 12);
      put(
        space ? -7 : (k - 6) * 14 + (row % 2) * 1.2,
        24 + row * 15,
        space ? 7 : 1,
        accent ? orange : light ? 0x98624b : 0x563b37,
      );
    }
  keys.count = count;
  keys.castShadow = keys.receiveShadow = true;
  base.add(keys);
  if (art) printKeys(base, tops, 9, '#ffe1a8');
  block(base, 0x986339, 0, 16, 119, 68, 1.4, 37, 0.6);
  block(base, 0xe7b074, 0, 16.7, 119, 65, 1, 34, 0.4);
  block(base, 0x56301b, 0, 8, 146.3, 41, 3, 1.8, 0.8);
  block(base, ink, 77, 8, 146.3, 12, 3, 1.8, 0.8);
  block(base, new MeshBasicMaterial({ color: 0xafff98 }), 77, 8, 147.3, 8, 1.6, 0.8, 0.3);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) block(base, ink, side * 103.5, 7, 32 + k * 16, 1, 3, 11, 0.4);
    drum(base, ink, side * 72, 24, 4, 6.5, 34).rotation.z = Math.PI / 2;
    drum(base, honey, side * 72, 24, 4, 7, 27).rotation.z = Math.PI / 2;
    for (let k = 0; k < 5; k++) block(base, 0x9c663c, side * 71, 16, 108 + k * 4, 23, 0.85, 1);
  }
  // One pivot for the shell, the screen and its hit surface. Closed glass
  // faces down, 0.9 units above the keys, with the emblem on the outside.
  // A perimeter lip meets the lower deck on closing.
  const pivot = group(base, 0, 24.8, 4);
  for (const side of [-1, 1]) {
    block(pivot, 0xa05731, side * 100, 71, 5.3, 4, 131, 5, 1);
    block(base, 0x42251c, side * 72, 18, 4, 32, 8, 7, 2);
  }
  block(pivot, 0xbf7338, 0, 136, 5.3, 199, 4, 5, 1.5);
  const panel = block(pivot, honey, 0, 69.5, 0, 206, 139, 8, 4);
  if (art) paintedFront(panel, 206, 139, paint(art, 638, 722, 597, 440, '#df9254'));
  block(pivot, 0xffdfa1, 0, 70, -3, 202, 134, 4.5, 2);
  block(pivot, ink, 0, 71, 3.9, 188, 110, 1.6, 0.8);
  drum(pivot, ink, 0, 131, 4.1, 2.5, 1).rotation.x = Math.PI / 2;
  drum(pivot, 0x317980, 0, 131, 4.8, 1.35, 0.8).rotation.x = Math.PI / 2;
  const screen = group(pivot, 0, 71, 4.9);
  const badge = group(pivot, 0, 70, -5.6);
  drum(badge, 0x7e4532, 0, 0, 0, 14, 1).rotation.x = Math.PI / 2;
  drum(badge, 0x1e5558, 0, 0, -0.6, 12, 1).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) block(badge, cream, 0, -3 + i * 3, -1.2, 15 - i * 4, 1.4, 0.5);
  const latch = group(pivot, 0, 5, 5);
  drum(latch, orange, 0, 0, 0, 3.8, 49).rotation.z = Math.PI / 2;
  function fold(fraction: number) {
    pivot.rotation.x = -0.25 + fraction * (Math.PI / 2 + 0.25);
  }
  fold(0);
  return { stand, base, pivot, screen, latch, keys, fold };
}

// Keep the project links in HTML, but draw the label into the depth-tested
// screen. The robot can pass in front of it as the viewer moves sideways.
function laptopDisplay(anchor: Object3D, room: HTMLElement) {
  const projects = room.querySelector('.projects')!;
  const next = projects.querySelector('.next')!;
  const view = room.querySelector<HTMLImageElement>('.bay')!;
  const lcd = document.createElement('canvas');
  lcd.width = 920;
  lcd.height = 530;
  const c = lcd.getContext('2d')!;
  const map = new CanvasTexture(lcd);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const pixels = part(anchor, new PlaneGeometry(184, 106), new MeshBasicMaterial({ map }), 0, 0, 0);
  pixels.castShadow = pixels.receiveShadow = false;
  const sky = c.createLinearGradient(0, 0, 0, 355);
  sky.addColorStop(0, '#1d364318');
  sky.addColorStop(1, '#09192bd9');
  let last = '';
  document.fonts.ready.then(() => {
    last = '';
    room.dispatchEvent(new Event('equipment'));
  });
  return () => {
    const title = projects.querySelector('a:not([hidden])')!.textContent!;
    if (last === title) return;
    last = title;
    c.fillStyle = '#152e3e';
    c.fillRect(0, 0, 920, 530);
    c.drawImage(view, 10, 137, 1100, 442, 0, 0, 920, 355);
    c.fillStyle = sky;
    c.fillRect(0, 0, 920, 355);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 117px "DM Sans Variable", sans-serif';
    c.lineJoin = 'round';
    c.strokeStyle = '#122b42';
    c.lineWidth = 18;
    c.strokeText(title, 460, 190, 845);
    c.fillStyle = '#fffbe3';
    c.fillText(title, 460, 190, 845);
    c.fillStyle = '#ffd78c';
    c.fillRect(0, 352, 920, 7);
    c.font = '700 86px "DM Sans Variable", sans-serif';
    c.fillText(next.textContent!, 460, 444, 820);
    map.needsUpdate = true;
  };
}

const armScale = 0.686;

// Intersect the pointer ray with the plane through the shade grip. At an
// oblique angle, the same pointer delta can correspond to a different reach.
export function lampDragPoint(camera: Camera, grip: Object3D, pointer: Vector2) {
  const ray = new Raycaster();
  ray.setFromCamera(pointer, camera);
  const plane = new Plane(new Vector3(0, 0, 1), -grip.getWorldPosition(new Vector3()).z);
  const hit = ray.ray.intersectPlane(plane, new Vector3());
  if (hit) return { x: hit.x / armScale, y: -hit.y / armScale };
}

function articulatedLamp(parent: Object3D, art: HTMLImageElement) {
  const base = group(parent, -518, -174, 410);
  drum(base, ink, 0, 2, 0, 52, 4);
  part(base, new CylinderGeometry(28, 51, 17, 48), orange, 0, 12, 0);
  drum(base, brass, 0, 21, 0, 28, 3);
  drum(base, ink, 0, 26, 0, 12, 8);
  const lower = group(parent, 0, 0, 0),
    upper = group(parent, 0, 0, 0);
  for (const arm of [lower, upper]) {
    for (const side of [-1, 1]) {
      block(arm, orange, side * 5, 0.5, 0, 5, 1, 10);
      block(arm, honey, side * 5, 0.5, 5, 2, 1, 1);
    }
    block(arm, 0x512820, 0, 0.5, -2, 5, 1, 4);
  }
  const joint = group(parent, 0, 0, 0);
  const shoulder = group(parent, -518, -152, 410);
  const head = group(parent, 0, 0, 0);
  for (const axis of [joint, shoulder, head]) {
    for (const [r, d, z, color] of [
      [16, 15, 0, ink],
      [14, 17, 1, orange],
      [10, 3, 10, brass],
      [6, 3, 12, ink],
      [4, 2, 14, cream],
    ]) {
      drum(axis, color, 0, 0, z, r, d).rotation.x = Math.PI / 2;
    }
    block(axis, ink, 0, 0, 15.2, 5, 1.5, 1).rotation.z = 0.65;
  }
  // Cross section of the spun metal reflector, open at the bottom.
  const shade = group(head, 0, 0, 17);
  shade.rotation.z = 0.42;
  shade.rotation.x = -0.28;
  const rim = new LatheGeometry(
    [
      [63, -51],
      [62, -45],
      [58, -37],
      [51, -28],
      [43, -21],
      [31, -16],
      [23, -15],
      [21, -10],
      [21, 17],
      [15, 20],
      [12, 26],
      [0, 27],
    ].map(([r, y]) => new Vector2(r, y)),
    64,
  );
  const { uv, position } = rim.attributes;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    // Reuse painted orange enamel around the full circumference, avoiding
    // the original bulb and silhouette outside the metal.
    const breadth = y >= -15 ? 19 : 25 + (-15 - y) * 0.9;
    uv.setXY(i, 0.5 + (0.46 * position.getX(i)) / breadth, (y + 51) / 78);
  }
  const paintMap = paint(art, 229, 748, 167, 325, '#dd5911');
  const shell = new MeshStandardMaterial({
    map: paintMap,
    roughness: 0.43,
  });
  part(shade, rim, shell, 0, 0, 0);
  const liner = new MeshStandardMaterial({ side: DoubleSide, color: 0xffbf55 });
  part(shade, new CylinderGeometry(19, 61, 36, 64, 1, true), liner, 0, -33, 0);
  part(shade, new TorusGeometry(62, 2.2, 10, 64), 0xad4515, 0, -51, 0).rotation.x = Math.PI / 2;
  part(shade, new TorusGeometry(61, 1.2, 8, 64), brass, 0, -47, 0).rotation.x = Math.PI / 2;
  part(shade, new TorusGeometry(21, 1.7, 8, 48), 0xa44011, 0, 14, 0).rotation.x = Math.PI / 2;
  drum(shade, ink, 0, 28, 0, 12, 6);
  drum(shade, brass, 0, 32, 0, 8, 4);
  const bulb = new MeshBasicMaterial({ color: 0xfff6ce });
  oval(shade, bulb, 0, -41, 0, 49, 55, 49);
  tube(
    shade,
    ink,
    [
      new Vector3(0, 33, 0),
      new Vector3(-7, 45, -2),
      new Vector3(-23, 43, -7),
      new Vector3(-29, 8, -16),
      new Vector3(0, 2, -17),
    ],
    2,
  );
  const light = new SpotLight(0xffb562, 0, 540, 0.97, 0.68);
  shade.add(light, light.target);
  light.position.y = -62;
  light.target.position.set(0,-250,64);
  light.castShadow = true;
  light.shadow.mapSize.set(512, 512);
  light.shadow.camera.near = 15;
  light.shadow.normalBias = 0.45;
  light.shadow.bias = -0.00035;
  light.shadow.radius = 3;
  const aimPoint = group(shade, 0, -13, 0);
  const direct = (arm: Group, a: Vector3, b: Vector3) => {
    arm.position.copy(a);
    arm.rotation.z = Math.atan2(a.x - b.x, b.y - a.y);
    arm.scale.y = a.distanceTo(b);
  };
  return {
    aimPoint,
    aim(x: number, y: number, a: number, b: number, on: boolean) {
      // Coordinates also drive the SVG fallback. Scale them into the desktop plane.
      joint.position.set((a - 836) * armScale, (470.5 - b) * armScale, 410);
      head.position.set((x - 836) * armScale, (470.5 - y) * armScale, 410);
      direct(lower, shoulder.position, joint.position);
      direct(upper, joint.position, head.position);
      light.intensity = on ? 188000 : 0;
      liner.emissive.setHex(on ? 0xe88628 : 0);

      liner.color.setHex(on ? 0xdc8138 : 0x9e5932);
      bulb.color.setHex(on ? 0xfffde5 : 0xbc8058);
    },
  };
}

function companion(parent: Object3D, art: HTMLImageElement) {
  const bot = group(parent, -223, -174, 631);
  bot.rotation.y = 0.32;
  const porcelain = new MeshStandardMaterial({ color: 0xffdeae, roughness: 0.31 });
  oval(bot, porcelain, 0, 22, 0, 42, 42, 38);
  drum(bot, 0x843c18, 0, 38, 0, 16, 5);
  drum(bot, 0xbc5a23, 0, 35, 0, 15, 3);
  drum(bot, ink, 0, 25, 18.4, 5.6, 2.4).rotation.x = Math.PI / 2;
  drum(bot, orange, 0, 25, 20, 4, 1.5).rotation.x = Math.PI / 2;
  oval(bot, 0xffefa3, -1, 26, 21, 1.8, 1.8, 1);
  drum(bot, ink, 0, 37, 0, 14, 5);
  drum(bot, brass, 0, 36, 0, 15, 2);
  const neck = group(bot, 0, 38, 0);
  const head = group(neck, 0, 22, 0);
  const helmet = block(head, porcelain, 0, 0, 0, 66, 50, 51, 21);
  paintedFront(helmet, 66, 50, paint(art, 808, 60, 277, 280, '#edba80'));
  const glass = block(head, ink, 0, -1, 19, 54, 35, 20, 10);
  paintedFront(glass, 54, 35, paint(art, 881, 149, 173, 137, '#261825'));
  const eyes = group(head, 0, 0, 29.2);
  const mint = new MeshBasicMaterial({ color: 0x7affd9 });
  for (const sign of [-1, 1]) {
    part(bot, new TorusGeometry(9.5, 1, 8, 32), 0xb3612b, sign * 13, 12, 27.5);
    oval(bot, brass, sign * 24, 19, 7, 16.5, 4, 19.5);
    drum(head, ink, sign * 31, 0, 0, 14, 6).rotation.z = Math.PI / 2;
    drum(head, orange, sign * 34, 0, 0, 12.5, 6).rotation.z = Math.PI / 2;
    drum(head, brass, sign * 37, 0, 0, 10, 2).rotation.z = Math.PI / 2;
    drum(head, 0xe65f0d, sign * 38, 0, 0, 8, 1).rotation.z = Math.PI / 2;
    oval(eyes, mint, sign * 11, 0, 0, 5, 11, 2);
    oval(head, 0xfff8d1, sign * 20, 16, 16, 4, 2, 3);
    oval(bot, porcelain, sign * 23, 20, 6, 16, 29, 19).rotation.z = sign * 0.19;
    drum(bot, honey, sign * 22, 26, 4, 6.4, 11).rotation.z = Math.PI / 2;
    oval(bot, honey, sign * 13, 12, 14, 21, 21, 32);
    oval(bot, porcelain, sign * 13, 12, 23, 21, 24, 18);
    oval(bot, 0xdea772, sign * 13, 12, 30, 16, 18, 5);
  }
  tube(eyes, mint, [new Vector3(-4, -6, 0.2), new Vector3(0, -8, 0.2), new Vector3(4, -6, 0.2)], 0.95);
  return { bot, neck, eyes };
}

// Both coordinate systems share a camera, but CSS uses downward-positive Y.
// Project live HTML and accessible controls from the actual attachment point,
// including the moving lid. Only the screen content and targets live in HTML.
const flipY = new Matrix4().makeScale(1, -1, 1);
export function attach(room: HTMLElement, selector: string, w: number, h: number) {
  const control = room.querySelector<HTMLElement>(selector)!;
  control.style.setProperty('--control-width', String(w));
  control.style.setProperty('--control-height', String(h));
  const matrix = new Matrix4();
  return (anchor: Object3D, unit: number) => {
    anchor.updateWorldMatrix(true, false);
    matrix.copy(flipY).multiply(anchor.matrixWorld).multiply(flipY);
    for (const i of [12, 13, 14]) matrix.elements[i] *= unit;
    control.style.setProperty('--mount', 'matrix3d(' + matrix.elements.join(',') + ')');
  };
}

export function installDevices(scene: Object3D, room: HTMLElement) {
  const art = room.querySelector<HTMLImageElement>('.enamel')!;
  const main = monitor(scene, art);
  const laptop = portable(scene, art);
  const drawDisplay = laptopDisplay(laptop.screen, room);
  const lamp = articulatedLamp(scene, art);
  const bit = companion(scene, art);
  const screen = attach(room, '.projects', 184, 106);
  const hinge = attach(room, '.hinge', 100, 26);
  const lampControl = attach(room, '.lamp', 116, 108);
  const robotControl = attach(room, '.robot', 82, 90);
  const powerControl = attach(room, '.power', 36, 36);
  const desktop = attach(room, '.monitor', 670, 373);
  const power = room.querySelector('.power')!;
  const fold = room.querySelector<HTMLElement>('.laptop')!;
  const robot = room.querySelector('.robot')!;
  const touch = group(bit.bot, 0, 42, 21);
  const lidTab = group(laptop.pivot, 0, 71, -6);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let t = fold.classList.contains('folded') ? 1 : 0;
  let gazeX = 0,
    gazeY = 0,
    hello = 0;
  let last = 0;
  let oldPose = '';
  let prevSize = 0,
    lit = false;
  function updateDevices(unit: number) {
    const now = performance.now();
    const elapsed = Math.min(64, last ? now - last : 16);
    const instant = motion.matches;
    const closed = fold.classList.contains('folded');
    const target = Number(closed);
    const rate = instant ? 1 : elapsed / 505;
    const before = t;
    t += Math.sign(target - t) * Math.min(rate, Math.abs(target - t));
    const amount = t * t * (3 - 2 * t);
    laptop.fold(amount);
    const on = !document.documentElement.classList.contains('night');
    const pose = room.dataset.arm!;
    const resized = unit !== prevSize;
    if (oldPose !== pose || resized || lit !== on) {
      const [x, y, a, b] = pose.split(',').map(Number);
      lamp.aim(x, y, a, b, on);
      lampControl(lamp.aimPoint, unit);
      powerControl(main.socket, unit);
      robotControl(touch, unit);
    }
    if(resized) desktop(main.display,unit);
    const lightChanged = lit !== on;
    lit = on;
    main.setPower(power.getAttribute('aria-pressed') === 'true');
    drawDisplay();
    if (resized || before !== t) {
      screen(laptop.screen, unit);
      hinge(closed ? lidTab : laptop.latch, unit);
    }

    const blend = instant ? 1 : 1 - Math.exp(-elapsed / 84);
    const approach = (value: number, dest: number) =>
      Math.abs(dest - value) < 0.004 ? dest : value + (dest - value) * blend;
    const x = instant ? 0 : Number(robot.getAttribute('data-x') || 0);
    const y = instant ? 0 : Number(robot.getAttribute('data-y') || 0);
    const greeting = Number(robot.getAttribute('aria-expanded') === 'true');
    const headMoved = gazeX !== x || gazeY !== y || hello !== greeting;
    gazeX = approach(gazeX, x);
    gazeY = approach(gazeY, y);
    hello = approach(hello, greeting);
    bit.neck.rotation.set(-0.13 + gazeY * 0.17 - hello * 0.09, 0.15 + gazeX * 0.32, -hello * 0.19);
    bit.eyes.scale.y = 1 - 0.95 * Math.sin(hello * Math.PI);
    const animating = t !== target || gazeX !== x || gazeY !== y || hello !== greeting;
    last = animating ? now : 0;
    const shadows = oldPose !== pose || before !== t || lightChanged || headMoved;
    oldPose = pose;
    prevSize = unit;
    return { shadows, animating };
  }
  return {
    updateDevices, grip: lamp.aimPoint,
    monitorScale: main.body.scale.x,
    screenHeight: main.display.getWorldPosition(new Vector3()).y
  };
}
