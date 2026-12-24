// The page: in each look the same two worlds. The parts do not know each other; what follows is all that an app writes to tie them: it hears an event, and says it to the others.
const { mount } = $core, { groups: only, select, fill: fillOne, wear } = $sphere, card = $picked_card, rail = $filter_rail, { beds, kitchen, cardOf, sectionsOf } = $data, root = document.documentElement;
const WORLDS = { garden: beds(), kitchen: kitchen() }, START = { garden: 'rose', kitchen: 'fig-bread' };
const scenes = [...document.querySelectorAll('figure')].map(figure => {
  const look = figure.dataset.look, hosts = [...figure.querySelectorAll('.host')], [railPart, swapPart, cardPart] = hosts.map(h => h.shadowRoot.querySelector('[data-part]')), balls = Object.fromEntries([...swapPart.querySelectorAll('[data-part="sphere"]')].map(b => [b.dataset.value, b])), sets = {};
  let now = 'garden';
  for (const h of hosts) mount(h.shadowRoot);
  const seen = () => { const { points } = WORLDS[now], on = new Set(sets[now]?.states ?? Object.keys(WORLDS[now].words.states)); return { ...WORLDS[now], points: points.filter(p => on.has(p.state)) }; };
  const show = (id, options) => card.show(cardPart, cardOf(seen(), id, sets[now]), options);
  // the card says what is chosen, so the ball is still for a screen reader
  for (const [name, ball] of Object.entries(balls)) { for (const n of ['title', 'note']) ball.querySelector(`[data-el="${n}"]`).setAttribute('aria-live', 'off'); fillOne(ball, { ...WORLDS[name], groups: WORLDS[name].groups }); }
  rail.fill(railPart, { sections: sectionsOf(WORLDS.garden) });
  swapPart.addEventListener('partchange', e => {
    const { phase, id, to } = e.detail;
    if (phase === 'choose') show(id);
    else if (phase === 'back') card.close(cardPart);
    else if (phase === 'group') { sets[now] = { ...rail.chosen(railPart), groups: WORLDS[now].groups.map(g => g.id).filter(g => g === e.detail.group ? e.detail.on : rail.chosen(railPart).groups.includes(g)) }; rail.set(railPart, sets[now]); }
    else if (phase === 'swap') { now = to; rail.fill(railPart, { sections: sectionsOf(WORLDS[now]), set: sets[now] }); const kept = $sphere.chosen(balls[now]); if (kept === null) card.close(cardPart); else show(kept, { focus: false }); }
  });
  cardPart.addEventListener('partchange', e => {
    const { phase, id, act } = e.detail;
    if (phase === 'back') select(balls[now], null);
    else if (phase === 'go' || act === 'next') { const next = phase === 'go' ? id : cardOf(seen(), id, sets[now]).near[0]?.id; if (next) { select(balls[now], next); show(next); } }
  });
  railPart.addEventListener('partchange', e => {
    const { section, set } = e.detail, ball = balls[now];
    sets[now] = set;
    if (section === 'states') fillOne(ball, seen());
    if (section !== 'order') only(ball, set.groups);
    const kept = $sphere.chosen(ball);
    if (kept === null) card.close(cardPart); else show(kept, { focus: false });
  });
  return { look, hosts, balls: Object.values(balls) };
});
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const { look, hosts, balls } of scenes) { for (const h of hosts) h.dataset.mode = root.dataset.mode; for (const ball of balls) wear(ball, LOOKS[look]); } };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
// for the tests (ui/tests/lib-world2.spec.ts)
globalThis.world2 = { scenes, sphere: $sphere, looks: LOOKS };
