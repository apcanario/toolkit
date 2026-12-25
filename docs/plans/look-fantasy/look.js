// What a part does: small, for these drawings only. The parts of the library are in ui/lib.
for (const look of document.querySelectorAll('.look')) {
  const $ = (s, el = look) => [...el.querySelectorAll(s)], one = (s, el = look) => el.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const say = (input) => {
    const at = (input.value - input.min) / (input.max - input.min), text = (input.dataset.text || '{}').replace('{}', input.value);
    const t = input.closest('.t').style;
    input.closest('.t').toggleAttribute('data-zero', at === 0); // at 0 there is no light
    t.setProperty('--at', at); for (const n of [20, 27]) t.setProperty('--at' + n, Math.round(at * n) / n); // a window of the dial is on or off, never half
    one(`output[for="${input.id}"]`).textContent = text;
    input.setAttribute('aria-valuetext', text);
    for (const b of $('.set', input.closest('.t'))) b.setAttribute('aria-pressed', b.dataset.set === input.value);
  };
  for (const input of $('input[type="range"]')) { input.addEventListener('input', () => say(input)); say(input); }
  for (const b of $('.set')) b.addEventListener('click', () => { const i = one('input', b.closest('.t')); i.value = b.dataset.set; say(i); });

  // the finger leaves its place on what it presses
  look.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--px', e.clientX - r.left + 'px'); b.style.setProperty('--py', e.clientY - r.top + 'px');
  }, { passive: true });
  look.addEventListener('touchstart', () => {}, { passive: true }); // Safari shows :active only with a listener

  const drag = (el, move) => {
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.held = { x: e.clientX, y: e.clientY }; move(e, true); });
    el.addEventListener('pointermove', e => { if (el.held) move(e); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { el.held = null; });
  };
  for (const el of $('[data-turn]')) {
    const input = one('input', el);
    let last, sum;
    drag(el, (e, first) => {
      const r = el.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI;
      if (first) { sum = +input.value; last = a; input.focus({ focusVisible: false, preventScroll: true }); return; }
      sum = clamp(sum + ((a - last + 540) % 360 - 180) / 270 * 100, 0, 100); last = a; input.value = Math.round(sum); say(input);
    });
  }
  for (const el of $('[data-drag]')) {
    const input = one('input', el); let from;
    drag(el, (e, first) => { if (first) from = +input.value; input.value = Math.round(from + (el.held.y - e.clientY) / 2 + (e.clientX - el.held.x) / 4); say(input); });
  }
  for (const pad of $('.pad')) {
    const t = pad.closest('.t'); let x = .7, y = .35;
    const show = () => { t.style.setProperty('--x', x); t.style.setProperty('--y', y); one('.vx', t).textContent = Math.round(x * 100); one('.vy', t).textContent = Math.round((1 - y) * 100); };
    drag(pad, e => { const r = pad.getBoundingClientRect(); x = clamp((e.clientX - r.left - 17) / (r.width - 34)); y = clamp((e.clientY - r.top - 17) / (r.height - 34)); show(); });
    pad.addEventListener('keydown', e => { const d = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[e.key]; if (!d) return; e.preventDefault(); x = clamp(x + d[0]); y = clamp(y + d[1]); show(); });
  }

  for (const s of $('.sw')) s.addEventListener('click', () => s.setAttribute('aria-checked', s.getAttribute('aria-checked') !== 'true'));
  // a queued switch waits for the next bar: here 2 seconds
  for (const q of $('.q')) {
    const word = one('small', q); let wait = 0;
    const turn = () => { const on = q.dataset.next === 'true'; q.setAttribute('aria-checked', on); delete q.dataset.wait; word.textContent = on ? 'On' : 'Off'; wait = 0; };
    q.addEventListener('click', () => {
      const on = q.getAttribute('aria-checked') === 'true';
      if (q.hasAttribute('data-wait')) { clearTimeout(wait); q.dataset.next = on; turn(); return; }
      q.dataset.next = !on; q.dataset.wait = ''; word.textContent = 'Next bar'; wait = setTimeout(turn, 2000);
    });
  }

  const tabs = $('[role="tab"]'), panel = one('.panel'), says = [['Thursday 24', 'Stretch, write, run.'], ['Week 52', 'Three runs, one rest.'], ['2026', 'One slow year.']];
  const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); panel.setAttribute('aria-labelledby', tabs[i].id); one('b', panel).textContent = says[i][0]; one('p', panel).textContent = says[i][1]; if (focus) tabs[i].focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + 3) % 3, true); } }); });

  // Start puts the light on behind the card
  const start = one('.main'), card = one('.t-card');
  start.addEventListener('click', () => { const on = card.toggleAttribute('data-on'); start.setAttribute('aria-pressed', on); one('span', start).textContent = on ? 'Stop' : 'Start'; });

  const title = one('.in input'), head = one('.t-card h4');
  title.addEventListener('input', () => { head.textContent = title.value || 'No title'; });

  const pager = one('.t-pager');
  // the dark part of the moon: its right limb, and the line where the light ends
  const phase = p => { const R = 56, c = .5523 * R, k = (2 * p - 1) * R, q = k * .5523; pager.style.setProperty('--phase', `path("M${R} 0C${R + c} 0 ${2 * R} ${R - c} ${2 * R} ${R}C${2 * R} ${R + c} ${R + c} ${2 * R} ${R} ${2 * R}C${R + q} ${2 * R} ${R + k} ${R + c} ${R + k} ${R}C${R + k} ${R - c} ${R + q} 0 ${R} 0Z")`); };
  phase(.5);
  const go = d => { const at = clamp(+pager.dataset.at + d, 1, 5); pager.dataset.at = at; pager.style.setProperty('--p', (at - 1) / 4); phase((at - 1) / 4); one('output', pager).textContent = `${at} of 5`; one('.back', pager).setAttribute('aria-disabled', at === 1); one('.next', pager).setAttribute('aria-disabled', at === 5); };
  one('.back', pager).addEventListener('click', () => go(-1)); one('.next', pager).addEventListener('click', () => go(1));

  // the pan: a hit at the touch, and at each field that a finger slides to
  const pan = one('.pan'), held = new Map();
  const hit = f => { f.dataset.hit = ''; clearTimeout(f.t); f.t = setTimeout(() => delete f.dataset.hit, 260); };
  const field = e => document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains('f') && pan.contains(n));
  const lift = e => { held.get(e.pointerId)?.removeAttribute('data-down'); held.delete(e.pointerId); };
  pan.addEventListener('pointerdown', e => { if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); const f = field(e); held.set(e.pointerId, f); if (f) { hit(f); f.dataset.down = ''; } });
  pan.addEventListener('pointermove', e => { if (!held.has(e.pointerId)) return; const f = field(e), old = held.get(e.pointerId); if (f === old) return; old?.removeAttribute('data-down'); held.set(e.pointerId, f); if (f) { hit(f); f.dataset.down = ''; } });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) pan.addEventListener(n, lift);
  for (const f of $('.f')) f.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) hit(f); });
}
