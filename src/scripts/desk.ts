export function initDesk(desk: HTMLElement, signal: AbortSignal) {
  const cards = [...desk.querySelectorAll<HTMLElement>('[data-desk-card]')];
  const controls = desk.querySelector<HTMLElement>('[data-desk-controls]');
  const status = desk.querySelector<HTMLElement>('[data-desk-status]');
  const enabled = window.matchMedia('(pointer: fine) and (min-width: 1181px)');
  const positions = new Map<HTMLElement, { x: number; y: number }>();
  let highestLayer = 10;

  function place(card: HTMLElement, x: number, y: number) {
    positions.set(card, { x, y });
    card.style.setProperty('--dx', `${x}px`);
    card.style.setProperty('--dy', `${y}px`);
  }

  function bounds(card: HTMLElement) {
    const container = desk.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const footer = controls?.getBoundingClientRect().top ?? container.bottom;
    const origin = positions.get(card) || { x: 0, y: 0 };
    return {
      minX: container.left - rect.left + origin.x + 6,
      maxX: container.right - rect.right + origin.x - 6,
      minY: container.top - rect.top + origin.y + 6,
      maxY: footer - rect.bottom + origin.y - 6,
    };
  }

  function reset() {
    cards.forEach((card) => {
      place(card, 0, 0);
      card.style.removeProperty('z-index');
      card.classList.remove('is-dragging');
    });
  }

  function syncMode() {
    desk.classList.toggle('is-interactive', enabled.matches);
    if (controls) controls.hidden = !enabled.matches;
    cards.forEach((card) => {
      const handle = card.querySelector<HTMLButtonElement>('[data-drag-handle]');
      if (handle) handle.tabIndex = enabled.matches ? 0 : -1;
    });
    reset();
  }

  cards.forEach((card) => {
    const handle = card.querySelector<HTMLButtonElement>('[data-drag-handle]');
    if (!handle) return;
    positions.set(card, { x: 0, y: 0 });
    let drag: { pointer: number; startX: number; startY: number; x: number; y: number; limits: ReturnType<typeof bounds>; moved: boolean } | undefined;

    handle.addEventListener('pointerdown', (event) => {
      if (!enabled.matches || event.button !== 0) return;
      const position = positions.get(card)!;
      drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x: position.x, y: position.y, limits: bounds(card), moved: false };
      handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    handle.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        card.classList.add('is-dragging');
        card.style.zIndex = String(++highestLayer);
      }
      place(card,
        Math.max(drag.limits.minX, Math.min(drag.limits.maxX, drag.x + dx)),
        Math.max(drag.limits.minY, Math.min(drag.limits.maxY, drag.y + dy)),
      );
    });

    function finish(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointer) return;
      if (handle!.hasPointerCapture(event.pointerId)) handle!.releasePointerCapture(event.pointerId);
      card.classList.remove('is-dragging');
      drag = undefined;
    }

    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
    handle.addEventListener('lostpointercapture', () => {
      card.classList.remove('is-dragging');
      drag = undefined;
    });
    // The handle is a sibling of the link; ending a drag can never open a card.
    handle.addEventListener('click', (event) => event.preventDefault());
    handle.addEventListener('keydown', (event) => {
      if (!enabled.matches) return;
      if (event.key === 'Home') {
        event.preventDefault();
        place(card, 0, 0);
        if (status) status.textContent = 'Card returned to its original position.';
        return;
      }
      const movement: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const direction = movement[event.key];
      if (!direction) return;
      event.preventDefault();
      const position = positions.get(card)!;
      const limits = bounds(card);
      const step = event.shiftKey ? 40 : 10;
      card.style.zIndex = String(++highestLayer);
      place(card,
        Math.max(limits.minX, Math.min(limits.maxX, position.x + direction[0] * step)),
        Math.max(limits.minY, Math.min(limits.maxY, position.y + direction[1] * step)),
      );
    });
  });

  desk.querySelector('[data-reset-desk]')?.addEventListener('click', () => {
    reset();
    if (status) status.textContent = 'All cards returned to their original positions.';
  });
  enabled.addEventListener('change', syncMode, { signal });
  window.addEventListener('resize', reset, { passive: true, signal });
  syncMode();
}
