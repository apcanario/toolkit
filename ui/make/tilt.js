// The tilt of a kit: a card leans to where the finger or the pointer is, and a button too. Optional: without this file nothing leans, and all else is as it was.
//   Load it as a classic script at the end of the page: src="look/tilt.js". How far: --tilt in look.css, 0 to 10
// It writes five numbers on the card, one time in a frame, and measures only when it comes to another card. While a finger drags a slider the card stands still.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let card = null, key = null, box, near, most = 0, point = null, held = false;
  const set = (el, values) => { for (const [name, v] of Object.entries(values)) el.style.setProperty(name, v); };
  const leave = () => { if (card) { card.removeAttribute('data-tilting'); set(card, { '--tilt-x': 0, '--tilt-y': 0 }); } if (key) set(key, { '--tilt-b': 0 }); card = key = null; };
  const draw = () => {
    const at = point;
    point = null;
    if (!at || !card) return;
    const x = (at.x - box.left) / box.width * 2 - 1, y = (at.y - box.top) / box.height * 2 - 1, hold = v => Math.max(-1, Math.min(1, v)).toFixed(3);
    set(card, { '--tilt-x': (-hold(y) * most).toFixed(2), '--tilt-y': (hold(x) * most).toFixed(2) });
    if (key) { const a = (at.x - near.left) / near.width * 2 - 1, b = (at.y - near.top) / near.height * 2 - 1; set(key, { '--tilt-bx': -hold(b), '--tilt-by': hold(a) || .001, '--tilt-b': (Math.min(1, Math.hypot(a, b)) * most * 1.6).toFixed(2) }); }
  };
  const move = e => {
    if (calm.matches || held) return;
    const path = e.composedPath(), over = path.find(n => n.matches?.('[data-cell]:not([data-played])')) ?? null, button = path.find(n => n.matches?.('button:not(:disabled)')) ?? null;
    if (over !== card || button !== key) {
      if (over !== card) leave(); else if (key) set(key, { '--tilt-b': 0 });
      if (over !== card && over) { most = parseFloat(getComputedStyle(over).getPropertyValue('--tilt')) || 0; if (!most) return; box = over.getBoundingClientRect(); }
      card = over; key = button;
      if (key) near = key.getBoundingClientRect();
      card?.setAttribute('data-tilting', '');
    }
    if (!card) return;
    if (!point) requestAnimationFrame(draw);
    point = { x: e.clientX, y: e.clientY };
  };
  addEventListener('pointerdown', e => { if (e.composedPath().some(n => n.matches?.('input, select, textarea'))) { leave(); held = true; } else move(e); }, { passive: true });
  addEventListener('pointermove', move, { passive: true });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { held = false; if (e.pointerType !== 'mouse') leave(); }, { passive: true });
  addEventListener('scroll', leave, { passive: true, capture: true });
  document.addEventListener('pointerleave', leave);
}
