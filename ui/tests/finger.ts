import type { Page } from '@playwright/test';

/** Fingers, by the words of Chromium: touch('touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...the places of those that are down). In Chromium real ones, through the browser's own input.
    WebKit has no such door. There the page gets the events that fingers make, and what the browser does with them is done here by its rules: the first move decides. When the page lets it go (preventDefault) and `touch-action` has that way,
    the finger is the browser's: the page hears pointercancel, and scrolls with it. Two fingers scroll nothing. So a part that takes a finger from the page, or gives none back, is red there too. */
export async function fingers(page: Page) {
  if (page.context().browser()!.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    return async (type: string, ...points: number[][]) => { await cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: points.map(([x, y], id) => ({ x, y, id })) }); };
  }
  return (type: string, ...points: number[][]) => page.evaluate(([type, points]) => {
    type Finger = { target: Element; x: number; y: number };
    const w = window as any, hand: { down: Map<number, Finger>; whose: '' | 'page' | 'browser' } = w.fingers ??= { down: new Map(), whose: '' }, { down } = hand;
    const deep = (root: Document | ShadowRoot, x: number, y: number): Element => { const el = root.elementFromPoint(x, y)!; return el.shadowRoot && el.shadowRoot !== root ? deep(el.shadowRoot, x, y) : el; };
    const pointer = (name: string, id: number, f: Finger) => f.target.dispatchEvent(new PointerEvent(name, { bubbles: true, composed: true, cancelable: name !== 'pointercancel', pointerId: 100 + id, pointerType: 'touch', isPrimary: !id, clientX: f.x, clientY: f.y, button: name === 'pointermove' ? -1 : 0, buttons: name === 'pointerup' || name === 'pointercancel' ? 0 : 1 }));
    const touch = (name: string, id: number, f: Finger) => {
      const e: any = new Event(name, { bubbles: true, composed: true, cancelable: name !== 'touchcancel' }), of = ([identifier, { target, x, y }]: [number, Finger]) => ({ identifier, target, clientX: x, clientY: y, pageX: x + scrollX, pageY: y + scrollY });
      e.touches = [...down].map(of); e.targetTouches = [...down].filter(([, d]) => d.target === f.target).map(of); e.changedTouches = [of([id, f])];
      return f.target.dispatchEvent(e);
    };
    /** May the browser scroll this way from here? The strictest touch-action of the element and all that it stands in. */
    const pans = (el: Element | null, way: 'pan-x' | 'pan-y'): boolean => { for (let at: any = el; at; at = at.assignedSlot ?? at.parentElement ?? at.getRootNode().host) { const s = getComputedStyle(at).touchAction; if (!/auto|manipulation/.test(s) && !s.includes(way)) return false; } return true; };
    const from = [...down.values()].map(f => ({ ...f }));
    for (const [id, [x, y]] of points.entries()) if (!down.has(id)) { const f = { target: deep(document, x, y), x, y }; down.set(id, f); pointer('pointerdown', id, f); touch('touchstart', id, f); }
    if (type === 'touchMove') {
      for (const [id, [x, y]] of points.entries()) Object.assign(down.get(id)!, { x, y });
      const f = down.get(0)!, dx = f.x - from[0].x, dy = f.y - from[0].y, free = [...down].map(([id, f]) => touch('touchmove', id, f)).every(Boolean);
      if (!hand.whose) { hand.whose = free && down.size === 1 && pans(f.target, Math.abs(dx) > Math.abs(dy) ? 'pan-x' : 'pan-y') ? 'browser' : 'page'; if (hand.whose === 'browser') pointer('pointercancel', 0, f); }
      if (hand.whose === 'browser') scrollBy({ left: -dx, top: -dy, behavior: 'instant' }); else for (const [id, f] of down) pointer('pointermove', id, f);
    }
    if (type === 'touchEnd' || type === 'touchCancel') { for (const [id, f] of [...down]) { down.delete(id); if (hand.whose !== 'browser') pointer(type === 'touchEnd' ? 'pointerup' : 'pointercancel', id, f); touch(type.toLowerCase(), id, f); } hand.whose = ''; }
  }, [type, points] as const);
}
