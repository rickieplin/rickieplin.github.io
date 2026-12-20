import assert from 'node:assert/strict';
import { Box3, Object3D, PerspectiveCamera, Scene, Vector2, Vector3 } from 'three';
import { peripherals } from '../src/scripts/harbour.ts';
import { lampDragPoint, portable } from '../src/scripts/devices.ts';
import { projectToWindow } from '../src/scripts/interior.ts';

// The key well must always win the depth test against the pale case.
// Sample the actual mesh tops before the static geometry is merged.
const scene = new Scene();
const { keyboard, tops } = peripherals(scene);
// Measure the real clearances in keyboard space, regardless of rear foot height.
keyboard.rotation.x = 0;
keyboard.position.set(0, 0, 0);
scene.updateMatrixWorld();
const bounds = (object) => new Box3().setFromObject(object, true);
const deck = keyboard.children
  .filter((child) => child.isMesh && child.geometry.type.includes('Box'))
  .map(bounds)
  .filter((box) => box.max.x - box.min.x > 250)
  .sort((a, b) => b.max.y - a.max.y);
assert.ok(deck[0].max.y - deck[1].max.y > 0.5, 'keyboard tray and enclosure have conflicting top surfaces');
const keycaps = keyboard.children
  .filter((child) => child.isMesh && child.geometry.type.includes('Box'))
  .map(bounds)
  .filter((box) => box.max.y > deck[0].max.y);
assert.equal(keycaps.length, 60);
for (const [i, cap] of keycaps.entries()) {
  const center = cap.getCenter(new Vector3());
  center.y = cap.max.y;
  assert.ok(center.distanceTo(tops[i]) < 0.001, 'lettering must follow the top of each key');
  for (const neighbor of keycaps.slice(i + 1)) assert.ok(!cap.intersectsBox(neighbor), 'overlapping keys');
}

const laptop = portable(scene);
scene.updateMatrixWorld();
assert.ok(Math.abs(bounds(laptop.stand).min.y + 174) < 0.01, 'rear feet must sit on desk');
assert.equal(laptop.keys.count, 60);
const hinge = laptop.pivot.getWorldPosition(new Vector3());
const keysTop = bounds(laptop.keys).max.y;
for (let step = 0; step <= 32; step++) {
  laptop.fold(step / 32);
  scene.updateMatrixWorld();
  assert.ok(laptop.pivot.getWorldPosition(new Vector3()).distanceTo(hinge) < 0.001, 'hinge drift');
  const screenCenter = laptop.screen.getWorldPosition(new Vector3());
  // Measure perpendicular to the tilted deck. Test the whole glass, not just its center.
  assert.ok(Math.abs(screenCenter.distanceTo(hinge) - Math.hypot(71, 4.9)) < 0.001);
  for (const edge of [-53, 53]) {
    const point = laptop.screen.localToWorld(new Vector3(0, edge, 0));
    const local = laptop.base.worldToLocal(point);
    assert.ok(local.y > laptop.keys.boundingBox.max.y + 0.5, 'glass intersects keys');
  }
  assert.ok(bounds(laptop.pivot).min.y >= -174, 'lid crosses desktop');
}
const facing = laptop.screen.getWorldDirection(new Vector3());
assert.ok(facing.y < -0.99 && bounds(laptop.pivot).max.y < keysTop + 20, 'lid did not close face down');

// Move the cursor in screen space and project the resulting grip back onto it.
const camera = new PerspectiveCamera(40, 16 / 9, 18, 3000);
const grip = new Object3D();
grip.position.set(-410, 81, 428);
for (const angle of [-0.48, -0.24, 0, 0.24, 0.48]) {
  camera.position.set(650 * Math.sin(angle), 0, 1304.16 - 55 * Math.abs(Math.sin(angle)));
  camera.rotation.y = -angle * 0.48;
  camera.updateMatrixWorld();
  const train = new Vector3(1157, 80, -940);
  const hit = new Object3D();
  projectToWindow(camera.position, train, hit);
  assert.ok(hit.position.z > 0, 'window target behind the interactive plane');
  for (const dx of [-120, 0, 120]) {
    const art = train.clone().add(new Vector3(dx, 0, 0)).project(camera);
    const target = hit.localToWorld(new Vector3(dx, 0, 0)).project(camera);
    assert.ok(Math.hypot(art.x - target.x, art.y - target.y) < 1e-6, 'train no longer under pointer');
  }
  const origin = grip.position.clone().project(camera);
  const end = new Vector2(origin.x - 0.043, origin.y + 0.122);
  const a = lampDragPoint(camera, grip, origin);
  const b = lampDragPoint(camera, grip, end);
  const moved = grip.position.clone().add(new Vector3((b.x - a.x) * 0.686, (a.y - b.y) * 0.686, 0));
  const result = moved.project(camera);
  assert.ok(Math.hypot(result.x - end.x, result.y - end.y) < 1e-6, 'lamp movement diverged from pointer');
}
console.log('Passed: keyboard tray, 60 keycaps, legends, feet, 33 hinge positions, lamp and train at 5 angles.');
