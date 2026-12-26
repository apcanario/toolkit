// The tilt of a kit: a card leans to where the finger or the pointer is. Optional: without this file nothing leans, and all else is as it was.
//   Load it as a classic script at the end of the page: src="look/tilt.js". How far: --tilt in look.css, 0 to 10
// It writes two numbers on the card, one time in a frame, and measures only when it comes to another card. While a finger drags a slider the card stands still.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let card = null, box, most = 0, point = null, held = false;
  const set = (el, values) => { for (const [name, v] of Object.entries(values)) el.style.setProperty(name, v); };
  const leave = () => { if (card) { card.removeAttribute('data-tilting'); set(card, { '--tilt-x': 0, '--tilt-y': 0 }); } card = null; };
  const draw = () => {
    const at = point;
    point = null;
    if (!at || !card) return;
    const x = (at.x - box.left) / box.width * 2 - 1, y = (at.y - box.top) / box.height * 2 - 1, hold = v => Math.max(-1, Math.min(1, v)).toFixed(3);
    set(card, { '--tilt-x': (-hold(y) * most).toFixed(2), '--tilt-y': (hold(x) * most).toFixed(2) });
  };
  const move = e => {
    if (calm.matches || held) return;
    const path = e.composedPath(), over = path.find(n => n.matches?.('[data-cell]:not([data-played])')) ?? null;
    if (over !== card) {
      leave();
      if (over) { most = parseFloat(getComputedStyle(over).getPropertyValue('--tilt')) || 0; if (!most) return; box = over.getBoundingClientRect(); }
      card = over;
      card?.setAttribute('data-tilting', '');
    }
    if (!card) return;
    if (!point) requestAnimationFrame(draw);
    point = { x: e.clientX, y: e.clientY };
  };
  addEventListener('pointerdown', e => { if (e.composedPath().some(n => n.matches?.('input, select, textarea'))) { leave(); held = true; } else move(e); }, { passive: true });
  addEventListener('pointermove', move, { passive: true });
  calm.addEventListener('change', leave);
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { held = false; if (e.pointerType !== 'mouse') leave(); }, { passive: true });
  addEventListener('scroll', leave, { passive: true, capture: true });
  document.addEventListener('pointerleave', leave);
}
