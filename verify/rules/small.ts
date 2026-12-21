// small: no text under `small` px on screen (an SVG text at its size times the drawing's scale), unless `@min` names
// a lower minimum for it. With `knockout` set, each such SVG label sits on an opaque rect drawn just before it, in the
// page's ground colour (but labels of class v), covering the label's ink.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = []; let n = 0;
for (const el of document.body.querySelectorAll('*')) {
  if (['script', 'style', 'noscript', 'template'].includes(el.tagName.toLowerCase())) continue;
  if (![...el.childNodes].some(c => c.nodeType === 3 && c.nodeValue.trim()) || !el.getClientRects().length || hiddenish(el)) continue;
  n++;
  let px = parseFloat(getComputedStyle(el).fontSize);
  if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
  let floor = arg.minPx;
  for (const [min, s] of arg.named) if (matches(el, [s])) floor = Math.min(floor, min);
  if (px < floor - 0.05) out.push(sel(el) + ': "' + cut(el.textContent, 30) + '" is ' + px.toFixed(1) + ' px, under ' + floor + ' px');
}
const ink = document.createElement('canvas').getContext('2d'), ground = getComputedStyle(document.body).backgroundColor;
for (const t of arg.knockout ? document.querySelectorAll(arg.knockout) : []) {
  if (!t.getClientRects().length || hiddenish(t)) continue;
  const what = sel(t.ownerSVGElement) + ': the label "' + cut(t.textContent, 20) + '"', r = t.previousElementSibling;
  if (!r || r.tagName.toLowerCase() !== 'rect') { out.push(what + ' has no knockout (a rect drawn just under it)'); continue; }
  const cs = getComputedStyle(t), rc = getComputedStyle(r), op = parseFloat(rc.fillOpacity) * parseFloat(rc.opacity);
  if (!/^rgb\(/.test(rc.fill) || op < 1) { out.push(what + ': its knockout is not opaque (' + rc.fill + ' at ' + op + ')'); continue; }
  if (!t.classList.contains('v') && rc.fill !== ground) { out.push(what + ': its knockout is ' + rc.fill + ', not the ground ' + ground); continue; }
  ink.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  const m = ink.measureText(t.textContent), x = t.x.baseVal[0].value, y = t.y.baseVal[0].value, b = r.getBBox();
  const box = [x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + t.getComputedTextLength(), y + m.actualBoundingBoxDescent];
  if (box[0] < b.x - .05 || box[1] < b.y - .05 || box[2] > b.x + b.width + .05 || box[3] > b.y + b.height + .05)
    out.push(what + ' runs out of its knockout');
}
return { findings: out, examined: n };`, { minPx: o.t.small, named: o.min, knockout: o.knockout });
