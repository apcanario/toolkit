// contrast: axe-core's color-contrast (WCAG 2 AA). What axe cannot decide ("incomplete") is computed here when it is
// HTML text (GROUNDS below), against the ratio axe asks of that text (3:1 for large text, else 4.5:1). What stays
// unknown (an image or a gradient behind the text, SVG text) is listed as not measured, with the reason.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { Check } from '../config.ts';

interface Item { target: string; need: number }
interface Measured { text: string; fg?: string; bg?: string; ratio?: number; why?: string }

// The method of the portfolio's old verify.py: the text colour over the stack of the backgrounds under it. Three
// differences. The stack is what is painted under points of the text (elementsFromPoint), not the ancestors only.
// Opacity fades an element with its own background, as the browser draws it. A pseudo-element with a background is
// placed by its computed box: one that is clear of the text changes nothing, one that is over a point is unknown.
const GROUNDS = String.raw`async (items) => {
const de = document.documentElement, clear = { r: 0, g: 0, b: 0, a: 0 };
const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function rgba(s) {
  const m = /^rgba?\(([^)]+)\)$/.exec(s), p = m && m[1].split(/[\s,\/]+/).filter(Boolean);
  if (p && p.length >= 3) return { r: +p[0], g: +p[1], b: +p[2], a: p.length > 3 ? parseFloat(p[3]) / (p[3].endsWith('%') ? 100 : 1) : 1 };
  if (!CSS.supports('color', s)) return null;
  ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = s; ctx.fillRect(0, 0, 1, 1);   // color(), oklch() ...
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
}
function over(t, b) {
  const a = t.a + b.a * (1 - t.a), f = k => a ? (t[k] * t.a + b[k] * b.a * (1 - t.a)) / a : 0;
  return { r: f('r'), g: f('g'), b: f('b'), a };
}
const fade = (c, o) => ({ ...c, a: c.a * o });
const bytes = c => [c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, Math.round(v))));
const hex = c => '#' + bytes(c).map(v => v.toString(16).padStart(2, '0')).join('');
const lum = c => { const [r, g, b] = bytes(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const styles = new Map(), css = e => styles.get(e) || (styles.set(e, getComputedStyle(e)), styles.get(e));
const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList.length ? '.' + e.classList[0] : '');
const PICTURE = 'img, picture, svg, svg *, canvas, video, iframe, object, embed';
const image = cs => cs.backgroundImage === 'none' ? '' : /gradient\(/.test(cs.backgroundImage) ? 'a gradient' : 'a background image';

// why the pseudo-elements of e make the point unknown, or ''
function pseudo(e, x, y) {
  for (const which of ['::before', '::after']) {
    const p = getComputedStyle(e, which);
    if (p.content === 'none' || p.content === 'normal' || p.display === 'none' || p.visibility !== 'visible' || +p.opacity === 0) continue;
    const c = rgba(p.backgroundColor);
    if (c && c.a === 0 && !image(p) && !/url\(|gradient\(/.test(p.content)) continue;
    const why = 'the pseudo-element ' + name(e) + which + ' is over or under it', px = v => parseFloat(v) || 0;
    if (p.position !== 'absolute' && p.position !== 'fixed') {
      // in the flow it sits beside the text, unless a margin, an offset, a transform or a grid cell moves it
      const moved = p.transform !== 'none' || p.translate !== 'none' || (p.position !== 'static' && [p.top, p.left].some(v => Math.abs(px(v)) > 2))
        || [p.marginTop, p.marginRight, p.marginBottom, p.marginLeft].some(v => px(v) < -2) || /grid/.test(css(e).display);
      if (moved) return why;
      continue;
    }
    const t = p.transform === 'none' ? [1, 0, 0, 1, 0, 0] : (/^matrix\((.+)\)$/.exec(p.transform) || ['', ''])[1].split(',').map(Number);
    if (t.length !== 6 || t[0] !== 1 || t[1] || t[2] || t[3] !== 1 || p.translate !== 'none' || p.scale !== 'none' || p.rotate !== 'none') return why;
    let host = e;   // its containing block: the nearest positioned box, e included
    while (host && host !== de && css(host).position === 'static' && css(host).transform === 'none') host = host.parentElement;
    if (!host || host === de || p.position === 'fixed' || css(host).display === 'inline') return why;
    const h = host.getBoundingClientRect(), edge = p.boxSizing === 'border-box' ? 0
      : px(p.paddingLeft) + px(p.paddingRight) + px(p.borderLeftWidth) + px(p.borderRightWidth);
    const edgeY = p.boxSizing === 'border-box' ? 0 : px(p.paddingTop) + px(p.paddingBottom) + px(p.borderTopWidth) + px(p.borderBottomWidth);
    if ([p.left, p.top, p.width, p.height].some(v => !/px$/.test(v))) return why;
    const l = h.left + host.clientLeft - host.scrollLeft + px(p.left) + px(p.marginLeft) + t[4];
    const u = h.top + host.clientTop - host.scrollTop + px(p.top) + px(p.marginTop) + t[5];
    if (x >= l - 1 && x <= l + px(p.width) + edge + 1 && y >= u - 1 && y <= u + px(p.height) + edgeY + 1) return why;
  }
  return '';
}

// the text and the ground of el at one point: { fg, bg }, { why } when unknown, null when the text is not seen there
function at(el, x, y, canvas) {
  const stack = document.elementsFromPoint(x, y), i = stack.indexOf(el);
  if (i < 0) return null;
  // a box listed before el covers the text, or is a child with a negative z-index under it: the list does not say which
  for (const e of stack.slice(0, i)) {
    const c = rgba(css(e).backgroundColor);
    if (e.matches(PICTURE) || image(css(e)) || !c || c.a > 0) return { why: name(e) + ' is over or under it' };
  }
  // opacity makes a group: what is in it is drawn first, then faded onto what is below
  const chain = [], groups = [];
  for (let a = el; a; a = a.parentElement) {
    chain.push(a);
    const cs = css(a);
    if (cs.filter !== 'none' || cs.mixBlendMode !== 'normal' || (cs.backdropFilter || 'none') !== 'none') return { why: 'a filter or a blend mode on ' + name(a) };
    if (+cs.opacity < 1) groups.push(a);
  }
  groups.push(null);
  const layers = [...stack.slice(i)], bare = rgba(css(de).backgroundColor), onCanvas = bare && bare.a === 0 && !image(css(de)) ? document.body : de;
  const fgc = rgba(css(el).webkitTextFillColor || css(el).color);
  if (!fgc) return { why: 'a colour that cannot be read' };
  let fg = null, bg = clear;
  const put = c => { bg = over(bg, c); if (fg) fg = over(fg, c); };
  for (const g of groups) {
    for (const e of [...layers]) {
      if (g && !g.contains(e)) continue;
      layers.splice(layers.indexOf(e), 1);
      const solid = bg.a > .999, own = chain.includes(e);
      if (solid) continue;
      const cs = css(e), over_ = pseudo(e, x, y);
      if (over_) return { why: over_ };
      if (!own && e.matches(PICTURE)) return { why: 'an image or a drawing (' + name(e) + ') behind it' };
      if (e === onCanvas) continue;
      if (image(cs)) return { why: image(cs) + ' on ' + name(e) + ' behind it' };
      let c = rgba(cs.backgroundColor);
      if (!c) return { why: 'a colour that cannot be read' };
      if (!own) for (let a = e; a && a !== g && !chain.includes(a); a = a.parentElement) c = fade(c, +css(a).opacity);
      put(c);
    }
    if (!fg) fg = over(fgc, bg);
    if (g) { fg = fade(fg, +css(g).opacity); bg = fade(bg, +css(g).opacity); }
  }
  if (bg.a < .999) {
    if (image(css(onCanvas))) return { why: image(css(onCanvas)) + ' on ' + name(onCanvas) + ' behind it' };
    put(rgba(css(onCanvas).backgroundColor) || clear); put(canvas);
  }
  return { fg, bg };
}

const sheet = document.createElement('style'), probe = document.createElement('i');
sheet.textContent = '* { pointer-events: auto !important; }';   // elementsFromPoint leaves out pointer-events: none
probe.style.cssText = 'display: none; color: Canvas';
de.append(sheet, probe);
const canvas = rgba(getComputedStyle(probe).color), places = new Map(), out = [];
for (const { target } of items) {
  const el = document.querySelector(target);
  if (!el) { out.push({ text: '', why: 'the element was not found again' }); continue; }
  const field = el.matches('input, select, textarea'), nodes = [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim());
  const text = (field ? el.value || el.placeholder || '' : nodes.map(n => n.nodeValue).join(' ')).trim().replace(/\s+/g, ' ').slice(0, 40);
  for (let a = el; a; a = a.parentElement) if (!places.has(a)) places.set(a, [a.scrollLeft, a.scrollTop]);
  const lines = () => field ? [el.getBoundingClientRect()] : nodes.flatMap(n => { const r = document.createRange(); r.selectNodeContents(n);
    return [...r.getClientRects()].filter(q => q.width > 0 && q.height > 0); });
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  let worst = null, why = '';
  for (let i = 0, n = lines().length; i < n; i++) {
    let q = lines()[i];
    if (q.top < innerHeight * .15 || q.bottom > innerHeight * .85) {
      scrollBy({ top: q.top + q.height / 2 - innerHeight / 2, behavior: 'instant' });
      q = lines()[i];
    }
    for (const fy of [.3, .5, .7]) for (const fx of [.02, .25, .5, .75, .98]) {
      const r = at(el, q.left + q.width * fx, q.top + q.height * fy, canvas);
      if (!r) continue;
      if (r.why) { why = why || r.why; continue; }
      const v = ratio(r.fg, r.bg);
      if (!worst || v < worst.ratio) worst = { fg: hex(r.fg), bg: hex(r.bg), ratio: v };
    }
  }
  out.push({ text, ...worst, why: why || (worst ? '' : 'no point of it can be reached on the screen') });
}
for (const [e, [x, y]] of places) if (e.scrollLeft !== x || e.scrollTop !== y) e.scrollTo({ left: x, top: y, behavior: 'instant' });
sheet.remove(); probe.remove();
return out;
}`;

const measure = (page: Page, items: Item[]) =>
  page.evaluate(`(${GROUNDS})(${JSON.stringify(items)})`) as Promise<Measured[]>;

export const check: Check = async (page) => {
  const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const where = (n: { target: unknown[] }) => n.target.map(String).join(' ');
  const findings = r.violations.flatMap(v => v.nodes.map(n => {
    const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
    const text = n.html.replace(/<[^>]*>/g, '').trim().slice(0, 40);
    return `${where(n)}: "${text}" is ${d.fgColor} on ${d.bgColor}, ${d.contrastRatio}:1 (needs ${d.expectedContrastRatio})`;
  }));
  const notes: string[] = [], items: Item[] = [];
  const unknown = (target: string, why: string) => notes.push(`${target}: contrast not measured: ${why}`);
  const open = r.incomplete.flatMap(v => v.nodes);
  const svg = open.length ? await page.evaluate(ts => ts.map(t => { try { return !!document.querySelector(t)?.closest('svg'); }
    catch { return false; } }), open.map(where)) : [];
  open.forEach((n, i) => {
    const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
    if (n.target.length > 1 || typeof n.target[0] !== 'string') unknown(where(n), 'text in a frame or a shadow tree');
    else if (svg[i]) unknown(where(n), 'SVG text');
    else if (d.messageKey === 'complexTextShadows') unknown(where(n), 'a text shadow');
    else items.push({ target: where(n), need: parseFloat(String(d.expectedContrastRatio)) || 4.5 });
  });
  let examined = r.passes.reduce((s, v) => s + v.nodes.length, 0) + findings.length;
  if (items.length) (await measure(page, items)).forEach((m, i) => {
    const { target, need } = items[i];
    // a low ratio at one point is a finding even when another point is unknown
    if (m.ratio !== undefined && m.ratio < need) {
      findings.push(`${target}: "${m.text}" is ${m.fg} on ${m.bg}, ${Math.floor(m.ratio * 100) / 100}:1 (needs ${need}:1)`);
    } else if (m.why) return unknown(target, m.why);
    examined++;
  });
  return { findings, notes, examined };
};
