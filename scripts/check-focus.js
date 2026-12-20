// With the preview open in playwright-cli, run-code --filename=scripts/check-focus.js
async page => {
  const base = new URL(page.url()).origin;
  const issues = [];
  let checked = 0;
  const check = (ok, label) => { if (!ok) issues.push(label); };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' });
  const open = async path => {
    await page.goto(base + path);
    await page.locator(path === '/' ? 'body.ready .room.spatial' : 'body.ready').waitFor({ state: 'attached' });
  };
  await open('/');
  // Check real hit testing, including the lamp over a print and the cup
  // in front of the ship. The same scene is projected at different angles.
  for (const direction of [0, -1, 0, 1, 0]) {
    await page.locator(`[data-turn="${direction}"]`).click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
    for (const selector of ['.lamp', '.coffee', '.ship']) {
      const target = page.locator(selector);
      check(await target.evaluate(el => {
        const rect = el.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        if (x < 0 || x >= innerWidth) return true;
        return el.contains(document.elementFromPoint(x, rect.y + rect.height / 2));
      }), selector + ' obstructed facing ' + direction);
    }
  }
  check(await page.locator('.landscape').evaluate(el => {
    const rect = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 4));
  }), 'exposed wall print above lamp');
  const lamp = page.locator('.lamp');
  const light = await lamp.getAttribute('aria-pressed');
  await lamp.click({ timeout: 3000 });
  check(await lamp.getAttribute('aria-pressed') !== light, 'switch lamp');
  await lamp.click({ timeout: 3000 });
  const bit = page.locator('.robot');
  await bit.click();
  check(await page.locator('#guide').isVisible(), 'click Bit');
  await page.keyboard.press('Escape');
  check(await page.locator('#guide').isHidden(), 'dismiss Bit');
  check(await bit.evaluate(el => getComputedStyle(el).outlineStyle === 'none'), 'Bit after Escape');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  check(await bit.evaluate(el => el.matches(':focus-visible')), 'Tab back to Bit');

  // Check the real computed styles. The same transparent controls also move
  // with the models, so their bounding boxes must never be painted.
  const audit = async selector => {
    const results = await page.locator(selector).evaluateAll(elements => {
      const problems = [];
      let count = 0;
      for (const el of elements) {
        if (!el.getClientRects().length || el.closest('[inert]') || el.disabled) continue;
        el.focus({ preventScroll: true });
        const style = getComputedStyle(el);
        const name = el.getAttribute('aria-label') || el.className || el.textContent.trim().slice(0, 25);
        if (!el.matches(':focus-visible')) problems.push(name + ' unreachable');
        if (style.outlineStyle !== 'none') {
          if (el.matches('.interactive *, .spreads, .proof button, .contents a, .postcard a'))
            problems.push(name + ' exposed hit area');
          else if (['rgb(20, 85, 135)', 'rgb(0, 0, 128)'].includes(style.outlineColor))
            problems.push(name + ' blue outline');
        } else if (el.matches('.robot, .lamp, .power, .hinge, .projects *')) {
          if (getComputedStyle(el, '::before').content === 'none') problems.push(name + ' missing indicator');
        } else if (el.matches('.spot')) {
          if (getComputedStyle(el.querySelector('span')).opacity !== '1') problems.push(name + ' hidden hint');
        } else if (el.matches('.monitor :is(a,button)') && style.textDecorationLine !== 'underline') {
          problems.push(name + ' missing underline');
        }
        count++;
      }
      return { problems, count };
    });
    checked += results.count;
    issues.push(...results.problems);
  };
  await audit('.room :is(button, a)');
  await bit.focus();
  await page.keyboard.press('Enter');
  check(await page.locator('#guide').isVisible(), 'keyboard Bit');
  check(await page.locator('#guide button').first().evaluate(el => el === document.activeElement), 'keyboard enters guide');
  await audit('#guide :is(button, a)');
  await page.keyboard.press('Escape');
  check(await bit.evaluate(el => el === document.activeElement), 'return from a guide link to Bit');
  await bit.press('Enter');
  await page.locator('#guide [data-play]').press('Enter');
  await page.locator('#rail[open]').waitFor();
  await audit('#rail button');
  await page.keyboard.press('Escape');
  check(await bit.evaluate(el => el === document.activeElement), 'return from Harbour Line to Bit');
  const paths = new Set(['/about/', '/work/', '/notes/', '/desk/']);
  for (const path of paths) {
    await open(path);
    await page.keyboard.press('Tab');
    for (const url of await page.locator('.contents a').evaluateAll(links => links.map(a => a.pathname))) paths.add(url);
    await audit('#reader :is(a, button, .spreads)');
    if (await page.locator('.proof').count()) {
      const pages = await page.locator('.spreads > .spread').count();
      for (let i = 1; i < pages; i++) await page.keyboard.press('ArrowRight');
      check(await page.locator('.proof').evaluate(el => !el.closest('[inert]')), path + ' last page');
      await audit('.proof button');
      await page.keyboard.press('Enter');
      await page.locator('.enlargement[open]').waitFor();
      await audit('.enlargement button');
      await page.keyboard.press('Escape');
    }
  }
  await open('/');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.keyboard.press('Tab');
  await bit.focus();
  check(await bit.evaluate(el => getComputedStyle(el).outlineStyle !== 'none'), 'high contrast focus');
  const touch = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  });
  try {
    const phone = await touch.newPage();
    await phone.goto(base);
    await phone.locator('.tools .bit').tap();
    check(await phone.locator('#guide').isVisible(), 'touch Bit');
    await phone.locator('#guide button').first().tap();
    check(await phone.locator('.tools .bit').evaluate(el => getComputedStyle(el).outlineStyle === 'none'), 'touch return');
  } finally {
    await touch.close();
  }
  if (issues.length) throw new Error(issues.length + ' issues in ' + checked + ' controls: ' + issues.join(', '));
  return { routes: paths.size + 1, checked, issues };
}
