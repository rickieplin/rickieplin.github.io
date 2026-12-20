import { initEquipment } from './equipment';
import { createCamera } from './camera';
import { initJournal } from './journal';
import { initDesk } from './desk';

const room = document.querySelector<HTMLElement>('#room')!;
const world = room.querySelector<HTMLElement>('.interactive')!;
const reader = document.querySelector<HTMLElement>('#reader')!;
const guide = document.querySelector<HTMLElement>('#guide')!;
const closeGuide = guide.querySelector<HTMLButtonElement>('button')!;
const clock = world.querySelector('time')!;
const format = new Intl.DateTimeFormat('en-US', {hour: 'numeric', minute: '2-digit'});
function tick() { clock.textContent = format.format(new Date()); }
tick();
setInterval(tick, 10000);
const guides = room.querySelectorAll<HTMLButtonElement>('[aria-controls=guide]');
let guideTrigger: HTMLElement;
const lamps = room.querySelectorAll<HTMLButtonElement>('.lamp, .light');
const game = document.querySelector<HTMLDialogElement>('#rail')!;
const skip = document.querySelector<HTMLAnchorElement>('.skip-link')!;
let lastFocus: HTMLElement | null = null;
const camera = createCamera(room, world, () => showGuide(false));

function showGuide(open: boolean) {
  if (guide.hidden === open) room.dispatchEvent(new Event('equipment'));
  guide.hidden = !open;
  for (const trigger of guides) trigger.setAttribute('aria-expanded', String(open));
}
for (const control of room.querySelectorAll<HTMLElement>('[hidden]:not(#guide, .selection a, img)')) control.hidden = false;
const wake = initEquipment(world, camera.lampPoint);
for (const trigger of guides) trigger.onclick = () => {
  guideTrigger = trigger;
  showGuide(guide.hidden);
  if (!guide.hidden && trigger.matches(':focus-visible')) closeGuide.focus({ preventScroll: true });
};
function dismissGuide() {
  showGuide(false);
  guideTrigger.focus({ preventScroll: true });
}
closeGuide.onclick = dismissGuide;
function syncLamp() {
  for (const lamp of lamps) lamp.setAttribute('aria-pressed', String(!document.documentElement.classList.contains('night')));
}
syncLamp();
window.addEventListener('pageshow', syncLamp);
for (const lamp of lamps) lamp.onclick = () => {
  const night = document.documentElement.classList.toggle('night');
  syncLamp();
  room.dispatchEvent(new Event('equipment'));
  try { sessionStorage.setItem('desk-light', night ? 'off' : 'on'); } catch { /* optional */ }
};

for (const play of room.querySelectorAll<HTMLButtonElement>('[data-play]')) {
  play.onclick = () => {
    // Let the dialog restore focus to a visible control when it closes.
    if (guide.contains(play)) dismissGuide();
    else showGuide(false);
    document.body.classList.add('playing');
    wake();
    game.showModal();
    camera.focus(true);
  };
}
game.addEventListener('close', () => {
  document.body.classList.remove('playing');
  camera.focus(false);
});

// Only the document inside the screen changes. Static pages still work as
// direct entry points and ordinary links when scripting is unavailable.
let lifecycle = new AbortController();
let request: AbortController | undefined;
const homeHead = document.querySelector('body.reading') ? null : document.head.cloneNode(true) as HTMLHeadElement;
function updateHead(head: HTMLHeadElement) {
  document.title = head.querySelector('title')!.textContent!;
  const selector = 'meta[name=description],link[rel=canonical],meta[property^="og:"],meta[name=robots]';
  document.head.querySelectorAll(selector).forEach(node => node.remove());
  for (const tag of head.querySelectorAll(selector)) document.head.append(tag.cloneNode(true));
}
function mount(url: URL) {
  lifecycle.abort();
  lifecycle = new AbortController();
  const desk = reader.querySelector<HTMLElement>('[data-desk]');
  if (desk) initDesk(desk, lifecycle.signal);
  reader.scrollTop = 0;
  const book = reader.querySelector<HTMLElement>('.journal');
  if (book) return initJournal(book, url, lifecycle.signal);
  if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView({block: 'start'});
}
function display(reading: boolean) {
  if (reading) wake();
  reader.inert = !reading;
  room.inert = reading;
  document.body.classList.toggle('reading', reading);
  skip.href = reading ? '#main' : '#room';
  showGuide(false);
  camera.focus(reading);
}
async function navigate(url: URL, push = true) {
  request?.abort();
  request = new AbortController();
  const {signal} = request;
  const reading = url.pathname !== '/';
  if (reader.inert && reading) {
    lastFocus = guide.hidden ? document.activeElement as HTMLElement : guideTrigger;
  }
  display(reading);
  if (!reading) {
    lifecycle.abort();
    if (homeHead) {
      updateHead(homeHead);
      if (push) history.pushState(null, '', url);
      reader.replaceChildren();
    }
    (lastFocus && lastFocus.getClientRects().length ? lastFocus : room).focus({preventScroll: true});
    if (homeHead) return;
  }
  try {
    const response = await fetch(url, {signal});
    if (!response.ok) throw new Error('Page unavailable');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (signal.aborted) return;
    const content = page.querySelector('#reader');
    if (!content || (reading && !content.querySelector('main'))) throw new Error('Missing content');
    if (push) history.pushState(null, '', url);
    updateHead(page.head);
    reader.replaceChildren(...content.childNodes);
    if (reading) {
      mount(url);
      reader.focus({preventScroll: true});
    }
  } catch {
    if (!signal.aborted) location.assign(url);
  }
}
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = (event.target as Element).closest('a');
  if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin || link.target ||
      link.hasAttribute('download') || link.getAttribute('href')?.startsWith('#')) return;
  event.preventDefault();
  void navigate(new URL(link.href));
});
window.addEventListener('popstate', () => {
  if (game.open) game.close();
  void navigate(new URL(location.href), false);
});
window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') {
    if (!reader.inert) void navigate(new URL('/', location.href));
    else if (!guide.hidden) dismissGuide();
    else camera.center();
  } else if (reader.inert && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    camera.step(event.key === 'ArrowRight' ? 1 : -1);
  }
});
if (!reader.inert) mount(new URL(location.href));
requestAnimationFrame(() => document.body.classList.add('ready'));
