import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
  SRGBColorSpace,
  type Object3D,
  type Texture,
} from 'three';
import { attach, paint } from './devices.ts';

function mount(parent: Object3D, x: number, y: number, z: number, turn = 0) {
  const node = new Group();
  parent.add(node);
  node.position.set(x, y, z);
  node.rotation.y = turn;
  return node;
}

function panel(
  parent: Object3D,
  finish: Texture | number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const material = new MeshStandardMaterial(typeof finish === 'number' ? { color: finish } : { map: finish });
  const face = new Mesh(new BoxGeometry(w, h, d), material);
  face.position.set(x, y, z);
  face.castShadow = face.receiveShadow = true;
  parent.add(face);
  return face;
}

// CSS hit testing stops at the room's background. Intersect the viewing
// ray with the window instead of putting links behind that background.
export function projectToWindow(eye: Vector3, point: Vector3, hit: Object3D) {
  const scale = (eye.z - 2) / (eye.z - point.z);
  hit.position.copy(eye).lerp(point, scale);
  hit.scale.setScalar(scale);
}

export function interior(parent: Object3D, room: HTMLElement) {
  const atlas = room.querySelector<HTMLImageElement>('.timber')!;
  const wood = room.querySelector<HTMLImageElement>('.workshop')!;
  const sketches = room.querySelector<HTMLImageElement>('.margins')!;
  const bay = room.querySelector<HTMLImageElement>('.bay')!;
  const oak = paint(wood, 632, 2, 616, 614, '#ad7246');
  const ivory = paint(wood, 2, 629, 623, 623, '#fbe2ac');
  const cork = paint(wood, 630, 630, 620, 620, '#ba733c');
  const pine = paint(wood, 0, 0, 625, 623, '#254953');
  const ink = 0x291b29,
    gold = 0xe3a052;
  const targets: ((unit: number) => void)[] = [];
  function target(anchor: Object3D, selector: string, w: number, h: number) {
    const sync = attach(room, selector, w, h);
    targets.push((unit) => sync(anchor, unit));
  }

  // The landscape sits far outside the window. The glass, sill, uprights and
  // eaves in front of it all have depth and cast into the room.
  const sky = mount(parent, 2, 350, -940);
  const landscape = paint(bay, 0, 0, bay.naturalWidth, bay.naturalHeight, '#4b69a4');
  const view = new Mesh(new PlaneGeometry(3040, 1268), new MeshBasicMaterial({ map: landscape }));
  sky.add(view);
  function landmark(x: number, y: number, selector: string, w: number, h: number) {
    const location = sky.localToWorld(new Vector3(x, y, 0));
    const hit = new Group();
    const move = attach(room, selector, w, h);
    return (eye: Vector3, unit: number) => {
      projectToWindow(eye, location, hit);
      move(hit, unit);
    };
  }
  const lighthouse = landmark(1019, -155, '.lighthouse', 128, 114);
  const train = landmark(1155, -270, '.train', 240, 94);
  const sun = sky.localToWorld(new Vector3(686, -105, 0));
  panel(parent, ink, 0, 486, 413, 1710, 34, 916);
  panel(parent, oak, 0, 453, 8, 1674, 36, 44);
  panel(parent, oak, 0, 431, 29, 1674, 10, 35);
  panel(parent, pine, 0, -110, -17, 1672, 152, 24);
  panel(parent, oak, 0, -37, 1, 1672, 21, 71);
  panel(parent, ink, 0, -49, 21, 1672, 8, 14);
  panel(parent, gold, 0, -29, 37, 1672, 3, 2);
  for (const x of [-481, -275, 255, 794]) {
    const thick = x === -481 || x === 794;
    const width = thick ? 39 : 18;
    panel(parent, oak, x, 199, 0, width, 463, 38);
    panel(parent, 0x703725, x, 199, 17, width - 7, 463, 13);
    panel(parent, gold, x - 0.42 * width, 199, 21, 2, 463, 5);
  }
  // Four actual pieces of paper on the back wall. Pin, paper and frame each
  // interrupt the afternoon light. The HTML targets follow the same mounts.
  const board = mount(parent, -660, 201, 0);
  panel(board, pine, 0, 0, -12, 325, 555, 22);
  panel(board, ink, 0, 12, 10, 298, 350, 21);
  panel(board, cork, 0, 12, 23, 283, 332, 13);
  // Tight contact shadows under a card or a frame persist in indirect light,
  // where the window cannot provide a direct cast shadow.
  const matte = document.createElement('canvas');
  matte.width = matte.height = 128;
  const brush = matte.getContext('2d')!;
  brush.fillStyle = '#160e22';
  brush.shadowColor = '#180e23';
  brush.shadowBlur = 9;
  brush.fillRect(11, 11, 106, 106);
  const occlusion = new CanvasTexture(matte);
  occlusion.colorSpace = SRGBColorSpace;
  const shaded = new MeshBasicMaterial({
    map: occlusion,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  function contact(node: Object3D, w: number, h: number, z: number, offset: number) {
    const shade = new Mesh(new PlaneGeometry(w * 1.19, h * 1.19), shaded);
    shade.position.set(-offset * 0.55, -offset, z);
    node.add(shade);
  }
  contact(board, 300, 355, 0, 12);
  function frame(node: Object3D, w: number, h: number, z: number) {
    for (const side of [-1, 1]) {
      panel(node, oak, (side * (w + 10)) / 2, 0, z, 10, h + 20, 16);
      panel(node, oak, 0, (side * (h + 10)) / 2, z, w, 10, 16);
      panel(node, gold, (side * (w + 1)) / 2, 0, z + 8, 2, h, 2);
    }
  }
  frame(mount(board, 0, 12, 0), 283, 332, 30);
  function card(
    anchor: Object3D,
    x: number,
    y: number,
    w: number,
    h: number,
    angle: number,
    crop: [number, number, number, number],
    selector?: string,
    source = atlas,
  ) {
    const paper = mount(anchor, x, y, 0);
    paper.rotation.z = angle;
    contact(paper, w, h, 0, 5);
    const map = paint(source, ...crop, '#ffe5bf');
    panel(paper, ivory, 0, 0, 3, w, h, 3);
    panel(paper, map, 0, 2, 5, w - 11, h - 16, 1.4);
    const pin = new Mesh(
      new SphereGeometry(5, 14, 10),
      new MeshStandardMaterial({ color: angle > 0 ? 0xc73922 : 0x25718d }),
    );
    pin.position.set(0, h / 2 - 6, 8);
    pin.castShadow = true;
    paper.add(pin);
    if (selector) target(mount(paper, 0, 0, 9), selector, w, h);
  }
  const pins = mount(board, 0, 13, 31);
  card(pins, -53, 71, 155, 159, 0.065, [3, 629, 622, 620], '.diagram', sketches);
  card(pins, 78, 87, 101, 79, -0.12, [336, 145, 128, 89], '.plan');
  card(pins, 63, -53, 130, 117, 0.089, [630, 635, 619, 596], '.landscape', sketches);
  card(pins, -69, -77, 116, 93, -0.082, [79, 157, 145, 80], '.cards');

  // Local +Z always points into the room, on both return walls.
  for (const side of [-1, 1]) {
    const wall = mount(parent, side * 832, 136, 439, (-side * Math.PI) / 2);
    panel(wall, ink, 0, 0, -12, 915, 675, 21);
    for (let i = 0; i < 2; i++) {
      panel(wall, pine, -226 + i * 452, 0, 2, 452, 671, 6);
      for (let j = 0; j < 7; j++) {
        const x = -452 + i * 452 + (j * 452) / 7;
        panel(wall, 0x132735, x, 0, 5, 2, 666, 2);
        panel(wall, 0x527065, x + 1.6, 0, 5, 1, 666, 2);
      }
    }
    for (const y of [-281, 305]) panel(wall, oak, 0, y, 16, 928, 21, 31);
    for (const x of [-421, 408]) panel(wall, oak, x, 0, 17, 27, 660, 33);
    if (side > 0) {
      const painting = mount(wall, -131, 86, 8);
      contact(painting, 389, 277, 0, 16);
      panel(painting, ink, 0, 0, 8, 385, 269, 15);
      panel(painting, ivory, 0, 0, 16, 370, 256, 4);
      panel(painting, paint(atlas, 706, 302, 345, 236, '#574460'), 0, 0, 19, 345, 234, 2);
      frame(painting, 370, 256, 20);
      const clock = mount(wall, 186, 64, 12);
      const ring = new Mesh(
        new CircleGeometry(88, 64),
        new MeshStandardMaterial({ map: paint(atlas, 841, 65, 188, 183, '#e7a44a') }),
      );
      ring.position.z = 23;
      ring.receiveShadow = ring.castShadow = true;
      clock.add(ring);
      const back = new Mesh(new SphereGeometry(89, 48, 20), new MeshStandardMaterial({ color: ink }));

      back.position.z = 11;
      back.scale.z = 0.125;
      back.castShadow = true;
      clock.add(back);
      card(mount(wall, 0, 0, 6), 181, -102, 134, 107, -0.09, [1056, 208, 93, 68]);
    } else {
      const print = mount(wall, 130, 56, 7);
      contact(print, 317, 280, 0, 14);
      panel(print, ink, 0, 0, 11, 314, 265, 20);
      panel(print, ivory, 0, 0, 22, 296, 245, 4);
      panel(print, paint(atlas, 192, 287, 229, 184, '#fff1bd'), 0, 0, 25, 268, 215, 2);
      frame(print, 296, 245, 24);
      card(mount(wall, 0, 0, 7), -154, 155, 185, 145, 0.07, [335, 146, 123, 86]);
      card(mount(wall, 0, 0, 7), -135, -18, 148, 112, -0.078, [44, 300, 106, 64]);
    }
  }

  let prevSize = 0;
  const lastEye = new Vector3();
  return {
    sun,
    align(eye: Vector3, unit: number) {
      if (!lastEye.equals(eye) || prevSize !== unit) {
        lastEye.copy(eye);
        lighthouse(eye, unit);
        train(eye, unit);
      }
      if (unit === prevSize) return;
      prevSize = unit;
      targets.forEach((sync) => sync(unit));
    },
  };
}
