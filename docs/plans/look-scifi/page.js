const all = (css, root = document) => [...root.querySelectorAll(css)];
const asked = new URLSearchParams(location.search), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// which direction, and day or night
function show(look, mode) {
  if (look) { root.dataset.look = look; all('[data-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === look)); }
  if (mode) { root.dataset.mode = mode; all('.set:not([data-fixed])').forEach(s => { s.dataset.mode = mode; }); all('[data-to-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.toMode === mode)); }
}
all('[data-fixed]').forEach(s => { s.dataset.mode = s.dataset.fixed; });
show(['glass', 'seam', 'metal'].includes(asked.get('look')) ? asked.get('look') : 'glass', asked.get('mode') === 'light' ? 'light' : 'dark');
all('[data-pick]').forEach(b => b.addEventListener('click', () => { const top = b.closest('.bar') ? null : document.querySelector('#parts'); show(b.dataset.pick); if (top) top.scrollIntoView(); lean(); }));
all('[data-to-mode]').forEach(b => b.addEventListener('click', () => show(null, b.dataset.toMode)));

// a value: --at on the part, the words, the marks that count
function horn(at) { // the gap of the dial of direction 2: from the start to the value, wider and wider
  if (at < .01) return '';
  const n = 40, p = (d, r) => { const a = (d - 90) * Math.PI / 180; return `${(72 + r * Math.cos(a)).toFixed(1)} ${(72 + r * Math.sin(a)).toFixed(1)}`; }, out = [], back = [];
  for (let i = 0; i <= n; i++) { const t = at * i / n, d = -135 + 270 * t; out.push(p(d, 59 + 14 * t)); back.unshift(p(d, 56)); }
  return `M${out.join('L')}L${back.join('L')}Z`;
}
function put(input) {
  const part = input.closest('[data-v]'), at = (input.value - input.min) / (input.max - input.min);
  part.style.setProperty('--at', at);
  const words = part.querySelector('output'); if (words) words.textContent = `${input.value} %`;
  all('[data-from]', part).forEach(e => e.classList.toggle('in', at * 100 > +e.dataset.from));
  all('[data-said]', part).forEach(e => { e.textContent = input.value; });
  all('[data-horn]', part).forEach(e => e.setAttribute('d', horn(at)));
}
all('.seam .shut').forEach(e => e.setAttribute('d', 'M29.6 114.4A60 60 0 1 1 114.4 114.4'));
all('[data-v] input').forEach(i => { i.addEventListener('input', () => { put(i); }); put(i); });
all('.num input').forEach(i => i.addEventListener('change', () => { i.value = Math.min(i.max, Math.max(i.min, Math.round(i.value) || i.min)); put(i); }));

// up is more: the dial and the scale of the number go with the way of the finger, the fader stays under it
all('[data-drag]').forEach(el => {
  const input = el.querySelector('input'), how = el.dataset.drag, hold = how === 'scale' ? el.querySelector('.scale') : el;
  let from = null;
  hold.addEventListener('pointerdown', e => { from = { y: e.clientY, v: +input.value }; hold.setPointerCapture(e.pointerId); el.dataset.held = ''; if (how === 'rise') move(e); if (how !== 'scale') { e.preventDefault(); input.focus({ preventScroll: true }); } });
  const move = e => {
    if (!from) return;
    const wide = input.max - input.min, box = el.getBoundingClientRect();
    const v = how === 'rise' ? +input.min + wide * (box.bottom - 14 - e.clientY) / (box.height - 28) : from.v + wide * (from.y - e.clientY) / 200;
    input.value = Math.round(Math.min(input.max, Math.max(input.min, v))); put(input);
  };
  hold.addEventListener('pointermove', move);
  for (const end of ['pointerup', 'pointercancel']) hold.addEventListener(end, () => { from = null; delete el.dataset.held; });
});
all('[data-pad]').forEach(el => {
  const at = { x: .7, y: .2 }, set = (x, y) => { at.x = Math.min(1, Math.max(0, x)); at.y = Math.min(1, Math.max(0, y)); el.style.setProperty('--x', at.x); el.style.setProperty('--y', at.y); };
  const move = e => { const b = el.getBoundingClientRect(); set((e.clientX - b.left - 22) / (b.width - 44), 1 - (e.clientY - b.top - 22) / (b.height - 44)); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.dataset.held = ''; move(e); });
  el.addEventListener('pointermove', e => { if ('held' in el.dataset) move(e); });
  for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, () => { delete el.dataset.held; });
  el.addEventListener('keydown', e => { const to = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (to) { e.preventDefault(); set(at.x + to[0], at.y + to[1]); } });
});

// a change passes through the sheets of direction 1
const jump = el => { if (!el.closest('.glass') || calm.matches) return; el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); setTimeout(() => el.classList.remove('jump'), 220); };
all('.sw input').forEach(i => i.addEventListener('change', () => jump(i.nextElementSibling)));
all('.tabs').forEach(part => {
  const tabs = all('[role="tab"]', part), panel = part.querySelector('.panel'), says = [['Thu 24 Dec', 'Stretch, write, run.'], ['Week 52', 'Three runs, one long.'], ['2026', 'Ten apps, one library.']];
  const choose = n => { tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; }); panel.children[0].textContent = says[n][0]; panel.children[1].textContent = says[n][1]; jump(tabs[n]); };
  tabs.forEach((t, n) => { t.addEventListener('click', () => choose(n)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { const to = (n + d) % 3; choose(to); tabs[to].focus(); } }); });
});
all('.gridp').forEach(part => {
  const steps = all('.grid button', part), play = part.querySelector('.play'); let clock = 0, now = -1, paint = null;
  const turn = (b, on) => { if ((b.getAttribute('aria-pressed') === 'true') !== on) { b.setAttribute('aria-pressed', on); jump(b); } };
  steps.forEach(b => b.addEventListener('click', e => { if (!e.detail) turn(b, b.getAttribute('aria-pressed') !== 'true'); }));
  part.querySelector('.grid').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { paint = b.getAttribute('aria-pressed') !== 'true'; turn(b, paint); } });
  part.querySelector('.grid').addEventListener('pointermove', e => { if (paint === null) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('button'); if (steps.includes(b)) turn(b, paint); });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { paint = null; });
  const stop = () => { clearInterval(clock); clock = 0; steps[now]?.classList.remove('now'); now = -1; play.setAttribute('aria-pressed', 'false'); play.setAttribute('aria-label', 'Play'); };
  play.addEventListener('click', () => { if (clock) return stop(); play.setAttribute('aria-pressed', 'true'); play.setAttribute('aria-label', 'Stop'); clock = setInterval(() => { if (!part.offsetParent) return stop(); steps[now]?.classList.remove('now'); now = (now + 1) % 16; steps[now].classList.add('now'); }, 170); });
});
all('[data-save]').forEach(b => { const word = b.querySelector('b'); let back = 0; b.addEventListener('click', () => { clearTimeout(back); word.textContent = 'Saved'; back = setTimeout(() => { word.textContent = 'Save'; }, 1200); }); });
all('[data-sheet]').forEach(b => { const sheet = b.closest('.set').querySelector('dialog'); b.addEventListener('click', () => sheet.showModal()); sheet.querySelector('[data-done]').addEventListener('click', () => sheet.close()); sheet.addEventListener('click', e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) sheet.close(); }); });

// direction 1: the sheets stand apart, so the ones behind move less when the page goes by
let asks = 0;
function lean() { asks = 0; if (calm.matches) return; const high = innerHeight; const seen = all('.glass :is(.part, .cell)').map(e => [e, e.getBoundingClientRect()]); for (const [e, b] of seen) if (b.height && b.bottom > 0 && b.top < high) e.style.setProperty('--ty', ((b.top + b.height / 2) / high * 2 - 1).toFixed(2)); }
addEventListener('scroll', () => { asks ||= requestAnimationFrame(lean); }, { passive: true });
lean();
