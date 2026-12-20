// Measure the real type in the space beside the picture. This probe is removed
// in the same frame, and all the original links and headings stay in the book.
function bindManuscript(track: HTMLElement, manuscript: HTMLElement) {
  const scenes = manuscript.dataset.scenes!.split(',');
  const paragraphs = Array.from(manuscript.children) as HTMLElement[];
  const cover = track.querySelector<HTMLElement>('.spread')!;
  const template = cover.cloneNode(true) as HTMLElement;
  template.querySelector('.words')!.replaceChildren();
  template.querySelector('figcaption')!.textContent = cover.querySelector('h1')!.textContent;
  template.classList.add('chapter');
  const end = manuscript.nextElementSibling!;
  let pages: HTMLElement[] = [];
  manuscript.remove();

  return () => {
    const probe = template.cloneNode(true) as HTMLElement;
    const text = probe.querySelector<HTMLElement>('.words')!;
    text.append(...paragraphs);
    pages.forEach((page) => page.remove());
    end.before(probe);
    const height = text.parentElement!.clientHeight - parseFloat(getComputedStyle(text).paddingTop) * 2;
    // Read all heights together before making further layout changes.
    const sizes = paragraphs.map((p) => ({
      h: p.offsetHeight,
      gap: parseFloat(getComputedStyle(p).marginTop),
      heading: p.matches('h2,h3'),
    }));
    probe.remove();
    pages = [];
    let used = 0;
    let column: HTMLElement;
    for (const [index, p] of paragraphs.entries()) {
      const { h, gap, heading } = sizes[index];
      if (index === 0 || heading || (used + gap + h > height - 3 && !sizes[index - 1].heading)) {
        const page = template.cloneNode(true) as HTMLElement;
        page.querySelector<HTMLElement>('.painted')!.dataset.art = scenes[pages.length % scenes.length];
        column = page.querySelector<HTMLElement>('.words')!;
        pages.push(page);
        used = 0;
      }
      column!.append(p);
      used += h + (used ? gap : 0);
    }
    end.before(...pages);
  };
}

// On a two-page spread the old text is the front of the turning leaf and
// the new picture is its back. Keep the spine still while the sheet rotates.
function flipPaper(track: HTMLElement, from: HTMLElement, to: HTMLElement, forward: boolean) {
  const stack = document.createElement('div');
  stack.inert = true;
  stack.className = 'turning-paper';
  const half = (source: HTMLElement, left: boolean) => {
    const sheet = source.cloneNode(true) as HTMLElement;
    sheet.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    sheet.style.clipPath = left ? 'inset(0 51% 0 0)' : 'inset(0 0 0 49%)';
    stack.append(sheet);
    return sheet;
  };
  half(from, forward);
  const front = half(from, !forward);
  const back = half(to, forward);
  track.after(stack);
  for (const sheet of stack.children) {
    sheet.querySelector('.leaf')!.scrollTop = (sheet === back ? to : from).querySelector('.leaf')!.scrollTop;
  }
  const timing = { duration: 410, easing: 'ease-in-out' };
  const angle = forward ? -180 : 180;
  front.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(' + angle + 'deg)' }], timing);
  const finish = back.animate(
    [{ transform: 'rotateY(' + -angle + 'deg)' }, { transform: 'rotateY(0)' }],
    timing,
  );
  finish.onfinish = () => stack.remove();
  return stack;
}

function magnifier(proof: HTMLElement, signal: AbortSignal) {
  const trigger = proof.querySelector('button')!;
  trigger.hidden = false;
  const dialog = document.createElement('dialog');
  dialog.className = 'enlargement';
  dialog.setAttribute('aria-label', 'Project screenshot');
  const close = document.createElement('button');
  close.setAttribute('aria-label', 'Close screenshot');
  close.textContent = '×';
  const image = proof.querySelector('img')!.cloneNode() as HTMLImageElement;
  image.loading = 'eager';
  dialog.append(image, close);
  proof.closest('.journal')!.append(dialog);
  const view = proof.closest('.journal')!.querySelector<HTMLButtonElement>('[data-enlarge]')!;
  view.hidden = false;
  for (const button of [trigger, view])
    button.addEventListener('click', () => dialog.showModal(), { signal });
  dialog.addEventListener('click', () => dialog.close(), { signal });
  signal.addEventListener('abort', () => dialog.close(), { once: true });
}

export function initJournal(book: HTMLElement, url: URL, signal: AbortSignal) {
  const track = book.querySelector<HTMLElement>('.spreads')!;
  const controls = book.querySelector<HTMLElement>('.page-controls')!;
  const status = controls.querySelector<HTMLElement>('.page-number')!;
  const [previous, next] = controls.querySelectorAll<HTMLButtonElement>('button');
  const image = book.querySelector<HTMLElement>('.painted')!;
  for (const link of book.querySelectorAll<HTMLElement>('[data-preview]')) {
    const preview = () => {
      image.dataset.art = link.dataset.preview;
    };
    link.addEventListener('pointerenter', preview, { signal });
    link.addEventListener('focus', preview, { signal });
  }
  const proof = book.querySelector<HTMLElement>('.proof');
  if (proof) magnifier(proof, signal);
  const article = track.querySelector<HTMLElement>('[data-manuscript]');
  const reflow = article && bindManuscript(track, article);
  reflow?.();
  let pages = Array.from(track.querySelectorAll<HTMLElement>('.spread'));
  if (pages.length === 1) return;
  controls.hidden = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  function update() {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (!pages[index] || index === current) return;
    current = index;
    // Keep tab and screen-reader navigation on the visible spread.
    pages.forEach((page, i) => {
      page.inert = i !== index;
    });
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === pages.length - 1));
    status.textContent = index + 1 + ' / ' + pages.length;
  }
  function locate(anchor?: Element | null) {
    pages = Array.from(track.querySelectorAll<HTMLElement>('.spread'));
    pages.forEach((page, i) => page.setAttribute('aria-label', 'Page ' + (i + 1) + ' of ' + pages.length));
    const destination = anchor?.closest<HTMLElement>('.spread') ?? pages[0];
    track.scrollTo({ left: destination.offsetLeft, behavior: 'instant' });
    current = -1;
    update();
  }
  locate(url.hash ? document.getElementById(url.hash.slice(1)) : null);
  if (reflow) {
    let width = track.clientWidth,
      height = track.clientHeight;
    const repaginate = () => {
      if (signal.aborted || !track.clientWidth) return;
      const marker = pages[current]?.querySelector('.words > :first-child');
      reflow();
      locate(marker);
    };
    const observer = new ResizeObserver(() => {
      if (track.clientWidth === width && track.clientHeight === height) return;
      width = track.clientWidth;
      height = track.clientHeight;
      repaginate();
    });
    observer.observe(track);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    if (document.fonts.status === 'loading') void document.fonts.ready.then(repaginate);
  }
  track.addEventListener('scroll', update, { signal });
  let paper: HTMLElement | undefined;
  function turn(direction: number) {
    const page = pages[current + direction];
    if (!page) return;
    paper?.remove();
    const double = page.querySelector('.plate')!.clientWidth < track.clientWidth * 0.6;
    if (!reduced.matches && double) paper = flipPaper(track, pages[current], page, direction > 0);
    if (track.contains(document.activeElement)) track.focus({ preventScroll: true });
    track.scrollTo({ left: page.offsetLeft, behavior: reduced.matches || double ? 'instant' : 'smooth' });
    update();
  }
  previous.addEventListener('click', () => turn(-1), { signal });
  next.addEventListener('click', () => turn(1), { signal });
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.querySelector('dialog[open]')
      )
        return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1);
    },
    { signal },
  );
}
