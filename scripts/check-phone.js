// Run with playwright-cli against an open preview (Chrome).
async page => {
  const base = new URL(page.url()).origin;
  const context = await page.context().browser().newContext({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  });
  const issues = [];
  try {
    const phone = await context.newPage();
    phone.setDefaultTimeout(5500);
    phone.on('pageerror', error => issues.push(error.message));
    const input = await context.newCDPSession(phone);
    const el = selector => phone.locator(selector);
    const tap = selector => el(selector).tap();
    const visible = selector => el(selector).waitFor();
    const check = (ok, message) => { if (!ok) issues.push(message); };
    const home = async () => {
      await phone.goto(base);
      await visible('.room.spatial');
    };
    const swipe = async (selector, dx, dy = 0) => {
      const box = await el(selector).boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      const send = (type, t) => input.send('Input.dispatchTouchEvent', {
        type, touchPoints: type === 'touchEnd' ? [] : [{x:x + dx*t, y:y + dy*t}],
      });
      await send('touchStart', 0);
      for (let i = 1; i <= 6; i++) await send('touchMove', i / 6);
      await send('touchEnd', 1);
    };
    const settle = () => phone.evaluate(async () => {
      let stable = 0, last;
      for (let i = 0; i < 100 && stable < 5; i++) {
        await new Promise(requestAnimationFrame);
        const value = document.querySelector('.spreads')?.scrollLeft ?? document.querySelector('.interactive').style.transform;
        stable = last === value ? stable + 1 : 0;
        last = value;
      }
    });
    await home();
    for (const [width,height] of [[320,568],[390,844],[430,932],[844,390]]) {
      await phone.setViewportSize({width,height});
      await settle();
      for (const s of ['.monitor nav a','.monitor footer button','.monitor footer a','.views button']) {
        const min = await el(s).evaluateAll(nodes => Math.min(...nodes.map(n => n.getBoundingClientRect().height)));
        check(min >= 40, width+' '+s+' height '+min.toFixed(1));
      }
    }
    await phone.setViewportSize({width:390,height:844});
    await settle();
    const about = '.monitor a[href="/about/"]';
    const origin = (await el(about).boundingBox()).x;
    await swipe(about, 175);
    await settle();
    check(new URL(phone.url()).pathname === '/' && (await el(about).boundingBox()).x > origin + 80, 'swipe opened About or failed to turn');
    await tap('[data-turn="0"]');
    await settle();
    await swipe('.monitor nav a[href="/notes/"]', -180);
    await settle();
    check(new URL(phone.url()).pathname === '/' && (await el(about).boundingBox()).x < origin - 80, 'left swipe on Notes');
    await tap('[data-turn="0"]');
    await settle();
    // Start a turn over the desk, then continue it on the shade.
    for (let i = 0; i < 4; i++) await tap('[data-turn="-1"]');
    await settle();
    const shade = el('.lamp');
    const left = (await shade.boundingBox()).x;
    const arm = () => el('.room').getAttribute('data-arm');
    const first = await arm();
    await swipe('.lamp', 0, -45);
    await settle();
    check(first !== await arm(), 'vertical drag must aim lamp');
    const before = await arm();
    await swipe('.lamp', -105);
    await settle();
    check(before === await arm() && (await shade.boundingBox()).x < left - 45, 'sideways lamp swipe moved the shade');
    await tap('[data-turn="0"]');
    await settle();
    await tap('.power');
    check(await el('.monitor').evaluate(node => node.inert), 'power off');
    await tap('.power');
    await tap('.tools .bit');
    await visible('#guide');
    await tap('#guide button:first-child');
    await tap(about);
    await visible('.journal');
    await swipe('.plate:visible >> nth=0', -155);
    await settle();
    const number = () => el('.page-number').innerText();
    check(await number() === '2 / 4', 'single swipe landed on '+await number());
    await swipe('.spread:not([inert]) .leaf', 165);
    await settle();
    check(await number() === '1 / 4', 'reverse swipe landed on '+await number());
    await tap('.shut-book');
    await settle();
    await tap('.monitor footer button');
    await visible('#rail[open]');
    await tap('#rail .tracks button:enabled >> nth=0');
    await tap('#rail form button');
    await settle();
    await tap('.monitor footer a');
    await visible('.desk');
    await tap('.board-close');
    await settle();
    await tap('.monitor a[href="/notes/"]');
    await visible('.contents');
    await tap('.contents li:first-child a');
    await visible('.page-controls:not([hidden])');
    await tap('[data-step="1"]');
    await settle();
    check((await number()).startsWith('2 /'), 'article next');
    const text = '.spread:not([inert]) .words p:first-of-type';
    const marker = await el(text).innerText();
    await phone.setViewportSize({ width:844, height:390 });
    await settle();
    check((await el('.spread:not([inert]) .words').innerText()).includes(marker), 'rotation lost paragraph');
    const caption = await el('.spread:not([inert]) figcaption').boundingBox();
    const contents = await el('.index-tab').boundingBox();
    check(caption.y + caption.height <= contents.y, 'caption overlaps Contents');
    await tap('.ribbons a[href="/work/"]');
    await visible('.contents');
    await tap('.contents li:first-child a');
    await tap('[data-enlarge]');
    await visible('.enlargement[open]');
    await tap('.enlargement button');
    await tap('.shut-book');
    await settle();
    await tap('.next');
    check(await el('.selection a:visible').innerText().then(s => s.includes('doXmind')), 'next project');
    await tap('.hinge');
    await settle();
    check(await el('.projects').evaluate(n => n.inert), 'fold laptop');
    await tap('.hinge');
    await settle();
    await tap('.robot');
    await visible('#guide');
    await tap('#guide button:first-child');
    await tap('.coffee');
    await visible('.journal');
    check(phone.url().includes('the-things-we-cant-price'), 'mug');
    await tap('.shut-book');
    await settle();
    await tap('.ship');
    await visible('#rail[open]');
    await tap('#rail form button');

    // Check the small-screen paths with vertical scrolling and short swipes.
    await home();
    await phone.setViewportSize({width:320,height:568});
    await settle();
    await tap('.monitor a[href*="#contact"]');
    await visible('.journal');
    await settle();
    check((await el('.page-number').innerText()).startsWith('4 /'),'contact');
    await tap('.ribbons a[href="/notes/"]');
    await visible('.contents');
    await swipe('.contents li:nth-child(2) a', 3,-122);
    await settle();
    check(new URL(phone.url()).pathname === '/notes/' && await el('.leaf').evaluate(e=>e.scrollTop>0),'vertical scroll in notes');
    await tap('.contents li:nth-child(3) a');
    await visible('.page-controls:not([hidden])');
    await settle();
    await swipe('.spread:not([inert]) .plate', -145);
    await settle();
    check((await el('.page-number').innerText()).startsWith('2 /'), 'flick on notes');
    await swipe('.spread:not([inert]) .plate', -6);
    await settle();
    check((await el('.page-number').innerText()).startsWith('2 /'), 'short swipe');
    await tap('.index-tab');
    await visible('.contents');
    await tap('.contents li:nth-child(2) a');
    await visible('.page-controls:not([hidden])');
    await tap('.ribbons a[href="/work/"]');
    await visible('.contents');
    await tap('.contents li:nth-child(2) a');
    await visible('.page-controls:not([hidden])');
    await tap('[data-enlarge]');
    await tap('.enlargement button');
    await tap('.shut-book');
    await settle();
    await tap('.tools .light');
    check(await el('.lamp').getAttribute('aria-pressed')==='false','lamp');
    await tap('.tools .light');
    if (issues.length) throw new Error(issues.join(', '));
    return 'Phone gestures and navigation passed';
  } finally { await context.close(); }
}
