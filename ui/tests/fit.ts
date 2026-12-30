// Does each word have its room? What a person cannot read or cannot hit, on the page as it stands now: a text that is cut, one that runs over its box or over its neighbour, two things to press with less than 8 px between them.
// The two functions run in the page, so they use nothing from outside.

/** Each word 40 percent longer, as another language makes it. Numbers stay. */
export function longer() {
  const grow = (words: string) => words.replace(/\p{L}{2,}/gu, w => w + w.slice(0, Math.ceil(w.length * .4)).toLowerCase());
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!n.parentElement!.closest('script, style')) { const more = grow(n.data); if (more !== n.data) n.data = more; }
  for (const one of document.querySelectorAll('[placeholder]')) one.setAttribute('placeholder', grow(one.getAttribute('placeholder')!));
}

/** What is wrong, one line for each fault. `within`: a selector, for one box that lies over the page. */
export function misfits(within = 'body') {
  type Box = { left: number; right: number; top: number; bottom: number };
  const found: string[] = [], wide = document.documentElement.clientWidth, high = innerHeight;
  const meet = (a: Box, b: Box) => ({ left: Math.max(a.left, b.left), right: Math.min(a.right, b.right), top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) });
  const some = (r: Box, least = 1) => r.right - r.left > least && r.bottom - r.top > least;
  const named = (e: Element) => `${e.closest('[data-part]')?.getAttribute('data-part') ?? 'page'} ${(e as HTMLElement).dataset?.el ?? e.localName} "${(e.getAttribute('aria-label') || e.textContent!.trim() || '').replace(/\s+/g, ' ').slice(0, 24)}"`;
  const roll = (v: string) => v === 'auto' || v === 'scroll', shut = (v: string) => v === 'hidden' || v === 'clip';
  const inner = (e: Element) => { const r = e.getBoundingClientRect(); return { left: r.left + e.clientLeft, right: r.left + e.clientLeft + e.clientWidth, top: r.top + e.clientTop, bottom: r.top + e.clientTop + e.clientHeight }; };
  /** What is left of `r` when all that lies round `e` has taken its part. `cut`: something that no one can scroll took it. */
  const left = (e: Element, r: Box) => {
    let now = r, cut = false, over = getComputedStyle(e).position;
    for (let n = e; n && n !== document.body; n = n.parentElement!) {
      const s = getComputedStyle(n);
      if (n !== e && over === 'fixed') break;
      if (n !== e && over === 'absolute' && s.position === 'static') continue; // it is measured from another box, and this one does not clip it
      if ((shut(s.overflowX) || shut(s.overflowY) || roll(s.overflowX) || roll(s.overflowY)) && s.display !== 'inline') {
        const b = inner(n); if (n === e && n.matches('input, textarea')) { over = s.position; continue; }
        if (shut(s.overflowX)) { if (now.left < b.left - 1 || now.right > b.right + 1) cut = true; }
        if (shut(s.overflowY)) { if (now.top < b.top - 2 || now.bottom > b.bottom + 2) cut = true; }
        now = meet(now, b);
      }
      over = s.position;
    }
    return { now, cut };
  };
  const seen = (e: Element) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  /** Is it on top at its middle? A row that has gone under what stays is not. */
  const onTop = (e: Element, r: Box) => { const m = meet(r, { left: 0, top: 0, right: wide, bottom: high }); if (!some(m)) return false; const at = document.elementFromPoint((m.left + m.right) / 2, (m.top + m.bottom) / 2); return !!at && (e.contains(at) || at.contains(e) || !!at.closest('label')?.contains(e)); };

  const words: { e: HTMLElement; all: Box[] }[] = [];
  for (const e of document.querySelectorAll<HTMLElement>(`${within} *`)) {
    if (e.closest('svg, script, style, option') || !seen(e)) continue;
    let small = false; for (let n: Element | null = e; n && n !== document.body; n = n.parentElement) { const r = n.getBoundingClientRect(); small ||= r.width < 2 || r.height < 2; } if (small) continue; // for a screen reader alone
    if (e.matches('input[placeholder]') && !(e as HTMLInputElement).value) {
      const c = document.createElement('canvas').getContext('2d')!, s = getComputedStyle(e), room = e.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((n, k) => n + parseFloat(s[k as 'paddingLeft']), 0) /* its clientWidth is another one in a search */; c.font = s.font;
      if (c.measureText((e as HTMLInputElement).placeholder).width > room + 1) found.push(`cut: ${named(e)}`);
      continue;
    }
    const texts = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent!.trim()); if (!texts.length) continue;
    const rects = texts.flatMap(n => { const range = document.createRange(); range.selectNodeContents(n); return [...range.getClientRects()]; }).filter(r => r.width > 1);
    const parts = rects.map(r => left(e, r)), all = parts.map(p => p.now).filter(r => some(r));
    if (parts.some(p => p.cut)) found.push(`cut: ${named(e)}`);
    // the box that a person sees round the words: the nearest one that is pressed, a cell, or one with a ground or an edge
    let box: Element | null = e; for (; box && box !== document.body; box = box.parentElement) { const s = getComputedStyle(box); if (box.matches('button, a[href], td, th') || s.display !== 'inline' && (s.borderTopWidth !== '0px' || !/rgba\(.+, 0\)|transparent/.test(s.backgroundColor))) break; }
    if (box && box !== document.body && getComputedStyle(box).display !== 'inline') { const b = box.getBoundingClientRect(); if (rects.some(r => r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 2 || r.bottom > b.bottom + 2) && !roll(getComputedStyle(box).overflowX) && !roll(getComputedStyle(box).overflowY)) found.push(`over its box: ${named(e)}`); }
    if (all.some(r => r.right > wide + 1 || r.left < -1)) found.push(`out of the window: ${named(e)}`);
    const top = all.filter(r => onTop(e, r)); if (top.length) words.push({ e, all: top });
  }
  /** The letters themselves, and not the room that a font keeps over and under them: a tall face with a low line has rows whose rooms meet and whose letters do not. */
  const pen = document.createElement('canvas').getContext('2d')!;
  const ink = (e: Element, r: Box) => { const s = getComputedStyle(e); pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = pen.measureText('Hg'), line = r.top + m.fontBoundingBoxAscent; return { left: r.left, right: r.right /* a DOMRect gives nothing to a spread */, top: Math.max(r.top, line - m.actualBoundingBoxAscent), bottom: Math.min(r.bottom, line + m.actualBoundingBoxDescent) }; };
  for (const one of words) one.all = one.all.map(r => ink(one.e, r));
  words.forEach((a, i) => { for (const b of words.slice(i + 1)) if (a.all.some(p => b.all.some(q => { const m = meet(p, q); return m.right - m.left > 1 && m.bottom - m.top > 1; }))) found.push(`over its neighbour: ${named(a.e)} and ${named(b.e)}`); });

  const press = [...document.querySelectorAll<HTMLElement>(`${within} :is(button, a[href], input:not([type="hidden"]), select, textarea, [role="switch"])`)].filter(e => seen(e) && !e.matches('p a, :disabled')).map(e => {
    const label = e.matches('[type="checkbox"], [type="radio"]') ? e.closest('label') : null, of = label ?? e; return { e, r: left(of, of.getBoundingClientRect()).now };
  }).filter(({ e, r }) => some(r, 2) && onTop(e, r));
  press.forEach((a, i) => { for (const b of press.slice(i + 1)) {
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const gap = Math.max(b.r.left - a.r.right, a.r.left - b.r.right, b.r.top - a.r.bottom, a.r.top - b.r.bottom);
    if (gap < 7.5) found.push(`${Math.round(gap)} px between: ${named(a.e)} and ${named(b.e)}`);
  } });
  return [...new Set(found)];
}
