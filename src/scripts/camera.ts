// Horizontal angle is measured in radians. An open document temporarily
// moves the camera toward the monitor without losing the user's bearing.
export function createCamera(room: HTMLElement, world: HTMLElement, onDrag: () => void) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hint = room.querySelector<HTMLElement>('.drag-tip')!;
  const limit = .48;
  let bearing = 0;
  let angle = 0;
  let focus = 0;
  let reading = false;
  let frame = 0;
  let previous = 0;
  let width = 0;
  let height = 0;
  let focal = 0;
  let zoom = 1;

  const backdrop = room.querySelector<HTMLElement>('.backdrop')!;
  let render: ReturnType<typeof import('./harbour').createHarbour> | undefined;
  function draw() {
    // Both renderers use the same eye and focal length. The monitor face sits
    // one fifth of the way from the back wall to the viewer.
    const unit = width / 1672;
    const yaw = render ? angle * .48 : angle;
    const slide = render ? 650 * Math.sin(angle) : 0;
    const lean = render ? 55 * Math.abs(Math.sin(angle))
      : 836 * Math.abs(Math.sin(angle)) - 1304.16 * (1 - Math.cos(angle));
    const scale = render ? .8 : 1;
    const advance = lean + focus * scale * 1304.16 * (1 - (render?.monitorScale ?? 1) / zoom);
    const rise = (render ? render.screenHeight * unit : height * .094) * focus;
    const distant = !reading && focus < .1 && (angle > .28 || lookingOut);
    const view = `translate(-50%, -50%) perspective(${focal}px)
      translateZ(${focal}px) rotateY(${yaw}rad)
      translate3d(${-slide * unit}px,${rise}px,${advance * unit - focal}px)`;
    for(const layer of [world, backdrop]) {
      layer.style.transform = view;
      layer.classList.toggle('distant', distant);
    }
    return render?.draw(focal,yaw,slide,advance,rise / unit,distant);
  }

  function tick(time: number) {
    const dt = Math.min(60, previous ? time - previous : 16);
    previous = time;
    const target = reading ? 0 : bearing;
    const distance = Number(reading);
    const speed = motion.matches ? 1 : 1 - Math.exp(-dt / (focus !== distance ? 110 : 55));
    angle += (target - angle) * speed;
    focus += (distance - focus) * speed;
    if (Math.abs(target - angle) < .0001) angle = target;
    if (Math.abs(distance - focus) < .001) focus = distance;
    const moving = draw();
    frame = 0;
    if (moving || angle !== target || focus !== distance) frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  function animate() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function measure() {
    width = world.offsetWidth;
    height = world.offsetHeight;
    focal = width * .78;
    room.style.setProperty('--unit', width / 1672 + 'px');
    world.style.setProperty('--lens', width * .72 + 'px');
    zoom = Math.max(room.clientWidth * 2.45, room.clientHeight * 4.34) / width;
    draw();
  }
  function turn(next: number) {
    resetGaze();
    bearing = Math.max(-limit, Math.min(limit, next));
    hint.hidden = true;
    onDrag();
    animate();
  }

  // Hold gaze briefly before refocusing so passing over the glass has no effect.
  let lookingOut = false;
  let dwell = 0;
  function resetGaze() {
    clearTimeout(dwell);
    dwell = 0;
    lookingOut = false;
    animate();
  }
  world.addEventListener('pointermove', event => {
    const windowArea = event.target === world || (event.target as Element).closest('.lighthouse, .train');
    const rect = world.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (!windowArea || event.buttons || x < .24 || x > .96 || y < .1 || y > .51) {
      if (dwell) resetGaze();
    } else if (!dwell) {
      dwell = window.setTimeout(() => { lookingOut = true; animate(); }, 260);
    }
  });
  world.addEventListener('pointerleave', resetGaze);
  world.addEventListener('focusin', resetGaze);

  let drag: {id: number; x: number; y: number; active: boolean; lamp: boolean} | undefined;
  let suppressClick = false;
  world.addEventListener('dragstart', event => event.preventDefault());
  room.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || reading) return;
    const target = event.target as Element;
    if (target.closest('.views, .tools, #guide')) return;
    suppressClick = false;
    const lamp = !!target.closest('.lamp');
    if (lamp && event.pointerType !== 'touch') return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, active: false, lamp};
    // Capture to the original element so taps still activate links.
    target.setPointerCapture(event.pointerId);
  });
  room.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    const touch = event.pointerType === 'touch';
    // Decide once, before the shade's own move handler runs. A vertical
    // start leaves the whole gesture to the lamp or native page movement.
    if (!drag.active) {
      const vertical = Math.abs(event.clientY - drag.y);
      if (touch && Math.max(Math.abs(delta), vertical) < 10) {
        if (drag.lamp) event.stopPropagation();
        return;
      }
      if (touch && vertical > Math.abs(delta)) {
        drag = undefined;
        return;
      }
      if (Math.abs(delta) < 5) return;
    }
    if (drag.lamp) event.stopPropagation();
    drag.active = true;
    world.classList.add('turning');
    drag.x = event.clientX;
    turn(bearing - delta * (touch ? .9 : 1.07) / focal);
  }, true);
  function release(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    suppressClick = drag.active;
    drag = undefined;
    world.classList.remove('turning');
  }
  room.addEventListener('pointerup', release);
  room.addEventListener('pointercancel', release);
  room.addEventListener('lostpointercapture', release);
  room.addEventListener('click', event => {
    if (event.detail && suppressClick && !(event.target as Element).closest('.views, .tools, #guide')) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }, true);

  // A keyboard user can reach the same objects without dragging.
  world.addEventListener('focusin', event => {
    const target = event.target;
    if (drag || reading || focus > 0 || !(target instanceof HTMLElement) || !target.matches(':focus-visible')) return;
    const rect = target.getBoundingClientRect();
    if (rect.left >= 0 && rect.right <= room.clientWidth) return;
    const distance = (rect.left + rect.right - room.clientWidth) / 2;
    turn(bearing + Math.atan(distance / focal) * .83);
  });
  for (const button of room.querySelectorAll<HTMLButtonElement>('[data-turn]')) {
    button.onclick = () => {
      const direction = Number(button.dataset.turn);
      turn(direction ? bearing + direction * .11 : 0);
    };
  }
  reading = room.inert;
  focus = Number(reading);
  measure();
  new ResizeObserver(measure).observe(room);
  room.addEventListener('equipment', animate);
  // A failed import or unavailable WebGL must leave the illustrated room usable.
  const artwork = [...room.querySelectorAll<HTMLImageElement>('.scene, .timber, .enamel, .bay, .workshop, .margins')];
  Promise.all([import('./harbour'), ...artwork.map(image => image.decode())]).then(([{createHarbour}]) => {
    render = createHarbour(room);
    room.classList.add('spatial');
    const canvas = room.querySelector('canvas')!;
    canvas.addEventListener('webglcontextlost', () => {
      render = undefined;
      room.classList.remove('spatial');
      canvas.remove();
      draw();
    });
    if (draw()) animate();
  }).catch(() => {
    render = undefined;
    room.classList.remove('spatial');
    room.querySelector('canvas')?.remove();
    draw();
  });
  return {
    lampPoint: (event: PointerEvent) => render?.lampPoint(event),
    center: () => turn(0),
    step: (direction: number) => turn(bearing + direction * .055),
    focus: (active: boolean) => {
      reading = active;
      animate();
    },
  };
}
