import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const origin = 'https://rickieplin.github.io';
const expected = ['/', '/desk/', '/work/', '/work/openyak/', '/work/doxmind/', '/notes/', '/notes/freedom-to-keep-building/', '/notes/where-your-data-goes/', '/notes/the-things-we-cant-price/', '/about/'];
const redirects = { '/about.html':'/about/', '/project.html':'/work/', '/consulting.html':'/notes/', '/contact.html':'/about/' };
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
async function exists(file) { try { return (await stat(file)).isFile(); } catch { return false; } }
async function walk(dir) { const items = await readdir(dir, {withFileTypes:true}); return (await Promise.all(items.map(item => item.isDirectory() ? walk(path.join(dir,item.name)) : path.join(dir,item.name)))).flat(); }
const files = await walk(root);
const pages = new Map();
for (const file of files.filter(file => file.endsWith('.html'))) {
  const rel = '/' + path.relative(root, file).split(path.sep).join('/');
  const url = rel.replace(/index\.html$/, '');
  pages.set(url, await readFile(file, 'utf8'));
}
for (const route of expected) {
  if (route !== "/") check(pages.get(route)?.includes('aria-label="Close window and return to desktop"'), `${route}: missing desktop window control`);
  const html = pages.get(route) ?? '';
  if (route !== '/' && route !== '/desk/') {
    check(html.includes('class="journal"') && html.includes('class="spreads"') && html.includes('data-art='), `${route}: missing illustrated journal`);
    check(html.includes('data-step="-1"') && html.includes('data-step="1"'), `${route}: missing page turns`);
    if (route === '/about/') check(html.match(/class="spread"/g)?.length === 4 && html.includes('id="contact-heading"'), 'About and contact belong in the same book');
    if (route === '/work/' || route === '/notes/') check(html.includes('data-preview='), `${route}: missing illustrated contents`);
    if (route.split('/').length > 3) {
      check(html.includes('data-manuscript') && html.includes('class="index-tab"'), `${route}: missing manuscript or contents link`);
      if (route.startsWith('/work/')) check(html.includes('aria-label="Enlarge screenshot"'), `${route}: missing project close-up`);
    }
  }
  check(html.includes('id="room"') && html.includes('id="reader"'), `${route}: missing persistent room or monitor reader`);
  if (route !== '/') check(/id="reader"[^>]*>[\s\S]*<main id="main"[\s\S]*<h1\b/.test(html), `${route}: missing standalone reader content`);
  if (route === '/desk/') {
    check(html.match(/data-desk-card=/g)?.length === 5 && html.includes('data-reset-desk'), 'Paper desk: expected five movable postcards and a reset');
  }
  check(Boolean(html), `Missing route ${route}`);
  check(/<h1\b/.test(html), `${route}: missing h1`);
  check(/<main\b/.test(html), `${route}: missing main landmark`);
  check(/<html[^>]+lang="en"/.test(html), `${route}: missing English language`);
  check(/<meta\s+name="description"\s+content="[^"]{30,}"/.test(html), `${route}: missing useful description`);
  check(html.includes(`rel="canonical" href="${origin}${route}"`), `${route}: wrong canonical`);
  check(!/\b(?:TODO|Lorem ipsum|placeholder copy)\b/i.test(html), `${route}: placeholder content`);
  check(!/chatgpt\.com\/c\/|DocMindLLM|\/Users\//.test(html), `${route}: private source reference or obsolete product name leaked`);
}
let refs = 0;
for (const [route, html] of pages) {
  const tags = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').match(/<[a-z][^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (/^<img\b/i.test(tag)) check(/\balt=/.test(tag), `${route}: image missing alt`);
    for (const match of tag.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      const raw = match[1].replaceAll('&amp;','&');
      check(raw !== '' && raw !== '#', `${route}: empty link or asset`);
      if (!raw || /^(?:mailto:|tel:|data:|https?:\/\/|\/\/)/i.test(raw)) continue;
      const url = new URL(raw, origin + route);
      const assetPath = decodeURIComponent(url.pathname);
      if (assetPath === route && url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        check(html.includes(`id="${id}"`), `${route}: missing anchor ${id}`);
        continue;
      }
      const target = path.join(root, assetPath);
      refs++;
      check(await exists(target) || await exists(path.join(target,'index.html')), `${route}: missing local target ${raw}`);
      if (url.hash && pages.has(assetPath)) check(pages.get(assetPath).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route}: missing destination anchor ${raw}`);
    }
  }
}
for (const file of files.filter(file => file.endsWith('.css'))) {
  const css = await readFile(file,'utf8');
  for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    const value = match[1];
    if (/^(?:data:|https?:)/.test(value)) continue;
    const target = value.startsWith('/') ? path.join(root,value) : path.resolve(path.dirname(file),value);
    refs++;
    check(await exists(target), `${path.relative(root,file)}: missing stylesheet asset ${value}`);
  }
}
for (const [route,target] of Object.entries(redirects)) {
  const html = pages.get(route) ?? '';
  check(html.includes(`url=${target}`), `${route}: missing compatibility redirect to ${target}`);
}
check(pages.has('/404.html'), 'Missing static 404 page');
check(await exists(path.join(root,'robots.txt')), 'Missing robots.txt');
check(await exists(path.join(root,'sitemap.xml')), 'Missing sitemap.xml');
if(errors.length) { console.error(errors.join('\n')); process.exit(1); }
assert.equal(expected.length, 10);
console.log(`Passed: ${expected.length} primary routes, ${pages.size} HTML pages, ${refs} local links/assets, redirects and metadata.`);
