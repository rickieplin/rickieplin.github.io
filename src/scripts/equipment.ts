type LampPoint = (event: PointerEvent) => {x:number; y:number} | undefined;

export function initEquipment(world: HTMLElement, lampPoint: LampPoint) {
  const update=()=>world.parentElement!.dispatchEvent(new Event('equipment'));
  const power = world.querySelector<HTMLButtonElement>('.power')!;
  const monitor = world.querySelector<HTMLElement>('.monitor')!;
  function setPower(on: boolean) {
    monitor.inert = !on;
    power.setAttribute('aria-pressed', String(on));
    update();
  }
  power.onclick = () => setPower(monitor.inert);

  const laptop = world.querySelector<HTMLElement>('.laptop')!;
  const projects = laptop.querySelector<HTMLElement>('.projects')!;
  const links = projects.querySelectorAll('a');
  const next = laptop.querySelector<HTMLButtonElement>('.next')!;
  let index = 0;
  next.onclick = () => {
    links[index].hidden = true;
    index = (index + 1) % links.length;
    links[index].hidden = false;
    next.textContent = '◀ ' + (index + 1) + ' / ' + links.length + ' ▶';
    update();
  };
  const hinge = laptop.querySelector<HTMLButtonElement>('.hinge')!;
  hinge.onclick = () => {
    projects.inert = laptop.classList.toggle('folded');
    hinge.title = projects.inert ? 'Open laptop' : 'Fold laptop';
    hinge.setAttribute('aria-label', hinge.title);
    hinge.setAttribute('aria-expanded', String(!projects.inert));
    update();
  };

  const robot = world.querySelector<HTMLElement>('.robot')!;
  const eyes = robot.querySelector<SVGGElement>('.eyes')!;
  const head = robot.querySelector<SVGGElement>('.head')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  world.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch' || event.buttons) return;
    const box = robot.getBoundingClientRect();
    const x = Math.tanh((event.clientX - box.left - box.width / 2) / 180);
    const y = Math.tanh((event.clientY - box.top - box.height / 3) / 160);
    const room=world.parentElement!;
    if(room.classList.contains('spatial')){
      if (box.right < 0 || box.left > room.clientWidth) return;
      const dx = x.toFixed(2), dy = y.toFixed(2);
      if (robot.dataset.x === dx && robot.dataset.y === dy) return;
      robot.dataset.x = dx;
      robot.dataset.y = dy;
      update();
      return;
    }
    eyes.style.translate = x * 10 + 'px ' + y * 6 + 'px';
    head.style.translate = x * 6 + 'px ' + y * 3 + 'px';
  });
  initLamp(world, lampPoint);
  return () => setPower(true);
}

function initLamp(world: HTMLElement, lampPoint: LampPoint) {
  const lamp = world.querySelector<HTMLButtonElement>('.lamp')!;
  const joint = world.querySelector('.joint')!;
  const shade = world.querySelector('.shade')!;
  const beam = world.querySelector('.beam')!;
  const pool = world.querySelector('.pool')!;
  const arms = world.querySelectorAll('.linkage');
  let x = 229, y = 322;
  // Solve the two arm lengths in the SVG coordinate system, elbow to the left.
  function aim(left: number, top: number) {
    // Keep the reflector clear of both displays at full extension.
    x = Math.max(150, Math.min(270, left));
    y = Math.max(228, Math.min(344, top));
    const dx = x - 80, dy = y - 699;
    const distance = Math.hypot(dx, dy);
    const along = (325 ** 2 - 191 ** 2 + distance ** 2) / (2 * distance);
    const across = Math.sqrt(325 ** 2 - along ** 2);
    const a = 80 + (along * dx + across * dy) / distance;
    const b = 699 + (along * dy - across * dx) / distance;
    joint.setAttribute('transform', `translate(${a} ${b})`);
    for (const arm of arms) arm.setAttribute('d', `M80 699L${a} ${b} ${x} ${y}`);
    shade.setAttribute('transform', `translate(${x} ${y}) rotate(-24)`);
    const center = x + (705 - y) * .445;
    const room = world.parentElement!;
    room.dataset.arm=[x,y,a,b].join(',');
    room.dispatchEvent(new Event('equipment'));
    pool.setAttribute('cx', String(center));
    beam.setAttribute('d', `M${x-44} ${y+101}L${x+106} ${y+37} ${center+245} 730H${center-245}Z`);
    lamp.style.setProperty('--lamp-x', x / 16.72 + '%');
    lamp.style.setProperty('--lamp-y', y / 9.41 + '%');
  }
  aim(x, y);
  let start: ReturnType<LampPoint>;
  let moved = false;
  function point(event: PointerEvent) {
    const grip = lampPoint(event);
    if (grip) return grip;
    const matrix = world.querySelector<SVGSVGElement>('.fixture svg')!.getScreenCTM()!;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }
  lamp.onpointerdown = event => {
    if (!event.isPrimary || event.button) return;
    lamp.setPointerCapture(event.pointerId);
    moved = false;
    start = point(event);
  };
  lamp.onpointermove = event => {
    if (!start || !lamp.hasPointerCapture(event.pointerId)) return;
    const end = point(event);
    const dx = end.x - start.x, dy = end.y - start.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    aim(x + dx, y + dy);
    start = end;
  };
  lamp.onlostpointercapture = () => { start = undefined; };
  lamp.addEventListener('click', event => {
    if (moved && event.detail) event.stopImmediatePropagation();
  }, true);
  lamp.onkeydown = event => {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    aim(x + 20 * (Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')),
        y + 20 * (Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')));
  };
}
