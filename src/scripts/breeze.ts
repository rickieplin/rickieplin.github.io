import {
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  Color,
} from 'three';
import { attach, paint } from './devices.ts';

// Folded leaves share one painted blade. The curled tips and climbing stems
// sit in front of the timber and cast a broken shadow over the corners.
export function ivy(parent: Object3D, atlas: HTMLImageElement) {
  const blade = new PlaneGeometry(1, 1, 8, 12);
  const positions = blade.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const u = positions.getX(i) * 2,
      t = 0.5 - positions.getY(i);
    const width = Math.sin(Math.PI * t) ** 0.57 * (1.25 - t * 0.76);
    positions.setXYZ(i, 19 * u * width, -45 * t + 3 * Math.abs(u), 7 * t * t - 5 * Math.abs(u) * width);
  }
  blade.computeVertexNormals();
  const enamel = paint(atlas, 1117, 55, 29, 39, '#68612f');
  const leaves = new InstancedMesh(
    blade,
    new MeshStandardMaterial({
      map: enamel,
      side: DoubleSide,
      roughness: 0.88,
      emissiveMap: enamel,
      emissive: 0x74592a,
    }),
    132,
  );
  const node = new Object3D();
  const stem = new MeshStandardMaterial({ color: 0x644a28 });
  let index = 0;
  function grow(path: number[][], count: number) {
    const curve = new CatmullRomCurve3(path.map(([x, y, z]) => new Vector3(x, y, z)));
    const twig = new Mesh(new TubeGeometry(curve, 42, 1.85, 6, false), stem);
    twig.castShadow = true;
    parent.add(twig);
    for (let i = 0; i < count; i++) {
      const sign = i % 2 ? 1 : -1;
      curve.getPointAt((i + 0.5) / count, node.position);
      node.rotation.set(
        0.25 + 0.36 * Math.cos(i * 3.4),
        0.54 * Math.sin(i * 1.48),
        sign * (0.17 + 0.81 * Math.cos(i * 1.83) ** 2),
      );
      node.scale.setScalar((0.79 + 0.32 * Math.sin(i * 4.5)) * (1 - (0.34 * i) / count));
      node.updateMatrix();
      leaves.setMatrixAt(index, node.matrix);
      leaves.setColorAt(index++, new Color([0xf3cb72, 0x92b55f, 0xffed9f, 0x7ea66b, 0xf5ffcd][i % 5]));
    }
  }
  grow(
    [
      [-731, 463, 80],
      [-483, 416, 86],
      [-355, 389, 79],
      [-126, 460, 60],
    ],
    34,
  );
  grow(
    [
      [-493, 428, 82],
      [-436, 371, 64],
      [-454, 325, 79],
      [-423, 243, 65],
    ],
    14,
  );
  grow(
    [
      [-342, 397, 80],
      [-304, 372, 75],
      [-298, 323, 85],
    ],
    8,
  );
  grow(
    [
      [815, 418, 236],
      [728, 415, 95],
      [642, 384, 76],
      [458, 462, 51],
    ],
    27,
  );
  grow(
    [
      [762, 407, 82],
      [694, 338, 60],
      [715, 285, 77],
      [685, 212, 62],
    ],
    16,
  );
  grow(
    [
      [794, 420, 488],
      [786, 391, 361],
      [790, 300, 279],
    ],
    14,
  );
  grow(
    [
      [-762, 420, 330],
      [-786, 341, 390],
      [-784, 216, 417],
    ],
    14,
  );
  leaves.count = index;
  leaves.castShadow = leaves.receiveShadow = true;
  parent.add(leaves);
}

export function windChime(parent: Object3D, room: HTMLElement) {
  const chime = new Group();
  chime.position.set(381, 432, 66);
  parent.add(chime);
  const string = new MeshStandardMaterial({ color: 0x742a27 });
  const brass = new MeshStandardMaterial({ color: 0xf0a73b });
  const shine = new MeshBasicMaterial({ color: 0xffecba });
  const pivot = new Group();
  pivot.position.y = -94;
  chime.add(pivot);
  function add(root: Object3D, mesh: Mesh, x: number, y: number, z: number) {
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  function line(root: Object3D, length: number) {
    add(
      root,
      new Mesh(
        new TubeGeometry(new CatmullRomCurve3([new Vector3(), new Vector3(0, -length, 0)]), 2, 1.25, 6),
        string,
      ),
      0,
      0,
      0,
    );
  }
  line(chime, 72);
  line(pivot, 66);
  const glass = new MeshStandardMaterial({
    color: 0x74b7ca,
    transparent: true,
    opacity: 0.52,
    side: DoubleSide,
    roughness: 0.17,
    depthWrite: false,
  });
  const shell = add(
    chime,
    new Mesh(new SphereGeometry(31, 36, 24, 0, Math.PI * 2, 0, 2.25), glass),
    0,
    -97,
    0,
  );
  shell.castShadow = false;
  add(chime, new Mesh(new TorusGeometry(24, 1.9, 8, 48), brass), 0, -116, 0).rotation.x = Math.PI / 2;
  add(chime, new Mesh(new SphereGeometry(6), brass), 0, -66, 0);
  add(chime, new Mesh(new SphereGeometry(1), shine), -13, -82, 24).scale.set(4, 7, 2);
  add(chime, new Mesh(new SphereGeometry(2), shine), -20, -92, 24);
  add(pivot, new Mesh(new SphereGeometry(6), brass), 0, -31, 0);
  // A hand-painted red sun, blue wave marks and a brass eyelet on the paper.
  const slip = document.createElement('canvas');
  slip.width = 96;
  slip.height = 320;
  const c = slip.getContext('2d')!;
  c.fillStyle = '#fff4cd';
  c.fillRect(0, 0, 96, 320);
  c.fillStyle = '#ae2928';
  c.beginPath();
  c.arc(50, 106, 29, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(0, 155 + i * 28);
    c.bezierCurveTo(36, 201 + i * 28, 51, 118 + i * 28, 96, 179 + i * 28);
    c.lineTo(96, 321);
    c.lineTo(0, 321);
    c.fillStyle = i % 2 ? '#ffedc4' : '#284f72';
    c.fill();
  }
  const map = new CanvasTexture(slip);
  map.colorSpace = SRGBColorSpace;
  add(
    pivot,
    new Mesh(new PlaneGeometry(24, 81, 1, 8), new MeshStandardMaterial({ map, side: DoubleSide })),
    0,
    -105,
    0,
  );
  add(pivot, new Mesh(new SphereGeometry(2.8), brass), 0, -69, 1);
  const grip = new Group();
  grip.position.y = -131;
  chime.add(grip);
  const place = attach(room, '.bell', 78, 192);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let start = -Infinity;
  room.querySelector<HTMLButtonElement>('.bell')!.onclick = () => {
    start = performance.now();
    if (reduced.matches) setTimeout(() => room.dispatchEvent(new Event('equipment')), 410);
    room.dispatchEvent(new Event('equipment'));
  };
  let lastSize = 0;
  return (unit: number) => {
    if (lastSize !== unit) {
      place(grip, unit);
      lastSize = unit;
    }
    const t = (performance.now() - start) / 1000;
    const active = t < 2.6;
    const angle = active && !reduced.matches ? 0.57 * Math.sin(11 * t) * Math.exp(-1.8 * t) : 0;
    pivot.rotation.z = -0.15 + angle;
    pivot.rotation.y = -0.25 + angle * 0.9;
    brass.emissive.setHex(t < 0.4 ? 0xad5524 : 0);
    return active && !reduced.matches;
  };
}
