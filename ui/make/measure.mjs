// What a person sees of a kit, from the pixels: each word against what is really behind it, also over a gloss, a gradient or a picture. For sweep.mjs and the tests.
// Two pictures of a page, one with the letters and one without. Where they differ stands a letter; what the second one has there is its ground. The worst tenth of a word counts, as in ui/front-check.mjs.

/** The words of the page: [where, how large, the ink, the least that it needs]. In the page. */
const wordsOf = () => {
  const out = [], paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = css => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = '#000'; paint.fillStyle = css; paint.fillRect(0, 0, 1, 1); return [...paint.getImageData(0, 0, 1, 1).data]; };
  const roots = [document, ...[...document.querySelectorAll('*')].map(e => e.shadowRoot).filter(Boolean)];
  for (const root of roots) for (const cell of root.querySelectorAll('[data-cell]')) {
    const tile = [...cell.children].find(c => !c.matches('dialog, [data-part="toast"]')), room = tile?.getBoundingClientRect();
    const add = (el, rect, text) => {
      if (rect.width < 3 || rect.height < 3 || rect.bottom < 0 || rect.top > innerHeight) return;
      let seen = 1;
      for (let at = el; at && at !== cell; at = at.parentElement) seen *= +getComputedStyle(at).opacity;
      const s = getComputedStyle(el), size = parseFloat(s.fontSize) * (parseFloat(getComputedStyle(cell).zoom) || 1), ink = rgba(s.webkitTextFillColor);
      if (seen < .05 || !ink[3]) return;
      const cut = room && !cell.hasAttribute('data-played') ? Math.max(room.left - rect.left, rect.right - room.right, rect.bottom - room.bottom) : 0;
      out.push({ cell: cell.dataset.cell, text: text.trim().slice(0, 24), box: [rect.left, rect.top, rect.width, rect.height], ink: [ink[0], ink[1], ink[2], ink[3] / 255 * seen], least: size >= 23.9 || size >= 18.6 && +s.fontWeight >= 700 ? 3 : 4.5, cut: Math.round(cut) });
    };
    const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!n.data.trim() || !el.checkVisibility({ visibilityProperty: true }) || el.closest('dialog:not([open]), [popover]:not(:popover-open), :disabled, [aria-disabled="true"], label:has(:disabled), select, svg')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) add(el, r, n.data);
    }
    // a control with no word of its own: what is drawn in its box stands out from what is round it, 3:1
    for (const el of cell.querySelectorAll('input:not(:disabled), [role="switch"]:not(:disabled)')) {
      const r = el.getBoundingClientRect();
      if (r.width > 12 && r.bottom < innerHeight - 4 && r.top > 4 && el.checkVisibility() && !el.closest('dialog:not([open])')) out.push({ cell: cell.dataset.cell, text: `(${el.type === 'button' ? 'switch' : el.type} ${el.getAttribute('aria-checked') ?? el.checked ?? ''})`, box: [r.left, r.top, r.width, r.height], ink: null, least: 3, cut: 0 });
    }
    for (const el of cell.querySelectorAll('input:not([type="range"], [type="checkbox"], [type="radio"], :disabled)')) if (el.value && el.checkVisibility() && !el.closest('dialog:not([open])')) add(el, el.getBoundingClientRect(), el.value);
  }
  return out;
};
const compare = async ([a, b, words, scale]) => {
  const read = async data => { const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), g = new OffscreenCanvas(image.width, image.height).getContext('2d'); g.drawImage(image, 0, 0); return g.getImageData(0, 0, image.width, image.height); };
  const [A, B] = await Promise.all([read(a), read(b)]), lin = new Float64Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const light = (r, g, b) => .2126 * lin[r] + .7152 * lin[g] + .0722 * lin[b];
  return words.map(w => {
    const [x, y] = w.box.map(v => Math.round(v * scale)), [wide, high] = [0, 1].map(i => Math.round((w.box[i] + w.box[i + 2]) * scale) - Math.round(w.box[i] * scale)), found = []; // to the edge as the browser rounds it, or a line there is missed
    if (!w.ink) {
      const at = (i, j) => { const k = (Math.min(B.height - 1, Math.max(0, j)) * B.width + Math.min(B.width - 1, Math.max(0, i))) * 4; return light(B.data[k], B.data[k + 1], B.data[k + 2]); }, round = [];
      for (let i = x; i < x + wide; i += 2) round.push(at(i, y - 3), at(i, y + high + 3));
      const back = round.sort((m, n) => m - n)[round.length >> 1];
      for (let j = y; j < y + high; j++) for (let i = x; i < x + wide; i++) { const v = at(i, j); found.push((Math.max(v, back) + .05) / (Math.min(v, back) + .05)); }
      found.sort((m, n) => m - n);
      return { ...w, ratio: found[Math.max(0, found.length - 24)] };       // as large as a mark of 24 pixels
    }
    for (let j = Math.max(0, y); j < Math.min(B.height, y + high); j++) for (let i = Math.max(0, x); i < Math.min(B.width, x + wide); i++) {
      const at = (j * B.width + i) * 4;
      if (Math.abs(A.data[at] - B.data[at]) + Math.abs(A.data[at + 1] - B.data[at + 1]) + Math.abs(A.data[at + 2] - B.data[at + 2]) < 60) continue;
      const back = [0, 1, 2].map(k => B.data[at + k]), ink = back.map((v, k) => Math.round(w.ink[k] * w.ink[3] + v * (1 - w.ink[3])));
      const [p, q] = [light(...back), light(...ink)].sort((m, n) => n - m);
      found.push((p + .05) / (q + .05));
    }
    found.sort((m, n) => m - n);
    return { ...w, ratio: found.length < 6 ? null : found[Math.floor(found.length / 10)] };
  });
};
/** Each word of the page with its contrast: { cell, text, ratio, least, cut }. `eye` is another page, that compares the pictures. */
export async function measure(page, eye) {
  // what comes in with a fade is in: a loop goes on
  await page.evaluate(() => { for (const a of document.getAnimations()) { const { endTime } = a.effect.getComputedTiming(); if (Number.isFinite(endTime)) try { a.finish(); } catch { /* it stands still */ } } });
  const words = await page.evaluate(wordsOf), hide = 'html.no-letters * { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; }';
  const shot = () => page.screenshot({ animations: 'disabled', scale: 'css' }).then(b => b.toString('base64'));
  const a = await shot();
  await page.evaluate(css => { const roots = [document.head ?? document.documentElement, ...[...document.querySelectorAll('*')].map(e => e.shadowRoot).filter(Boolean)]; for (const root of roots) { const s = document.createElement('style'); s.className = 'hide-letters'; s.textContent = root === document.head ? css : css.replaceAll('html.no-letters ', ''); root.append(s); } document.documentElement.classList.add('no-letters'); }, hide);
  const b = await shot();
  await page.evaluate(() => { document.documentElement.classList.remove('no-letters'); for (const root of [document, ...[...document.querySelectorAll('*')].map(e => e.shadowRoot).filter(Boolean)]) root.querySelectorAll('.hide-letters').forEach(s => s.remove()); });
  return eye.evaluate(compare, [a, b, words, 1]);
}
