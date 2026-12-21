// hosts: no request to any host but the local server (the runner blocks and lists each); and, read from the page's
// own file, its stylesheets and SVG images, no other host in a resource the page would load: src, srcset, poster,
// data, action, formaction, background; href on anything but <a> and <area> (on <link> only for the rels that load);
// url() and @import in CSS. A plain link, <link rel=canonical> and <meta> content are allowed.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = async (page, o) => {
  const r = await inPage(page, String.raw`
const out = []; let n = 0;
const other = u => { try { return /^\s*(\/\/|(https?|wss?|ftp):)/i.test(u || '') && new URL(u.trim(), location.href).origin !== location.origin; }
  catch (e) { return true; } };
const css = (t, where) => { for (const m of (t || '').matchAll(/url\(\s*(['"]?)([^'")\s]+)\1\s*\)|@import\s+(['"])([^'"]+)\3/gi)) {
  n++; const u = m[2] || m[4]; if (other(u)) out.push(where + ' loads ' + u + ' (in the file, static)'); } };
const rels = ['stylesheet', 'preconnect', 'dns-prefetch', 'prefetch', 'preload', 'modulepreload', 'prerender', 'icon',
  'shortcut', 'apple-touch-icon', 'mask-icon', 'manifest'];
const scan = async (url, type) => {
  const text = await (await fetch(url)).text();
  if (type === 'css') return css(text, url.split('/').pop());
  const doc = new DOMParser().parseFromString(text, type);
  for (const e of doc.querySelectorAll('*')) {
    const tag = e.tagName.toLowerCase(), rel = (e.getAttribute('rel') || '').toLowerCase().split(/\s+/);
    for (const a of e.attributes) {
      let urls = [];
      if (['src', 'poster', 'data', 'action', 'formaction', 'background'].includes(a.name)) urls = [a.value];
      else if (a.name === 'srcset') urls = a.value.split(',').map(c => c.trim().split(/\s+/)[0]);
      else if (['href', 'xlink:href'].includes(a.name) && !['a', 'area'].includes(tag) && (tag !== 'link' || rel.some(x => rels.includes(x)))) urls = [a.value];
      else if (a.name === 'style') { css(a.value, '<' + tag + ' style>'); continue; }
      n += urls.length;
      for (const u of urls) if (other(u)) out.push('<' + tag + ' ' + a.name + '> loads ' + u + ' (in the file, static)');
    }
    if (tag === 'style') css(e.textContent, '<style>');
  }
};
await scan(location.href, 'text/html');
for (const l of document.querySelectorAll('link[rel~=stylesheet][href]')) if (!other(l.href)) await scan(l.href, 'css');
for (const i of document.querySelectorAll('img[src$=".svg"]')) if (!other(i.src)) await scan(i.src, 'image/svg+xml');
return { findings: out, examined: n };`);
  return { findings: [...o.events.blocked, ...r.findings], examined: r.examined + o.events.blocked.length + 1 };
};
