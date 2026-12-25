// 2, The slot. The machine has no picture. Each part has a slot, and what a person does comes out of it as a printed ticket.
// The ticket says the word or the value, and chance sets the type: the layout, the voice, the ink.
const two = (() => {
  // Each layout sets the text t in a box of w by h. c = [ground, ink, second, third], v = three voices, k = a number from 0 to 1.
  const half = t => t.includes(' ') ? t.split(' ') : t.length > 3 ? [t.slice(0, Math.ceil(t.length / 2)), t.slice(Math.ceil(t.length / 2))] : [t];
  const inkWide = (t, v) => { const b = word(t, v); return b.w / b.h; };
  const LAYOUT = {
    calm: (t, w, h, c, v, k) => rect(0, 0, w, 2, c[1]) + set(t, v[0], 0, h * .5, w * .6, h * .46, c[1], { at: [0, 1] }),
    full: (t, w, h, c, v) => set(t, v[0], 0, 0, w, h, c[1], { most: 2.4, at: [.5, .5] }),
    crop: (t, w, h, c, v) => { const b = inkWide(t, v[0]), hh = Math.min(h * 1.4, w * 1.05 / b * 1.5); return rect(-20, h * .62, w + 40, h, clear(c[1], 3, c[2], c[3], c[0])) + set(t, v[0], 0, h - hh * .88, w, hh, c[1], { most: 1.7, at: [0, 0] }); },
    lines: (t, w, h, c, v) => [clear(c[0], 2.5, c[2], c[3], c[1]), c[1], clear(c[0], 2.5, c[3], c[2], c[1])].map((q, i) => set(t, v[0], 0, i * h / 3, w, h / 3 - 4, q, { most: 3 })).join(''),
    first: (t, w, h, c, v) => { const a = [...t][0], rest = t.slice(1).trim() || a, f = Math.min(w * .5, h * Math.min(1.1, inkWide(a, v[0]))); return set(a, v[0], 0, 0, f, h, clear(c[0], 2.5, c[2], c[3], c[1]), { most: 1.5 }) + rect(f + 7, 0, w - f - 7, 5, c[1]) + set(rest, v[1], f + 7, 12, w - f - 7, h - 12, c[1], { most: 2.2, at: [0, 1] }); },
    stair: (t, w, h, c, v) => { const l = [...t.replace(' ', '')], s = w / l.length; return l.map((q, i) => { const y = h * .52 * (1 - i / Math.max(1, l.length - 1)); return rect(i * s, y + h * .48 + 3, s - 3, h, i % 2 ? c[3] : c[2]) + set(q, v[0], i * s, y, s - 3, h * .48, c[1], { most: 1.6, at: [.5, 1] }); }).join(''); },
    side: (t, w, h, c, v) => { const s = Math.min(w * .5, h * .8); return rect(s + 8, -20, w, h + 40, c[2]) + path(`M${n(s + 8)} ${n(h + 20)}L${n(w + 20)} ${n(h * .3)}V${n(h + 20)}Z`, c[3]) + group(`translate(0 ${n(h)}) rotate(-90)`, set(t, v[0], 0, 0, h, s, c[1], { most: 2.6, at: [0, .5] })); },
    halves: (t, w, h, c, v) => { const l = half(t), hh = h / l.length; return l.map((q, i) => (i ? rect(-20, hh, w + 40, hh + 20, c[1]) : '') + set(q, v[0], 0, i * hh + (i ? 6 : 0), w, hh - (l.length > 1 ? 6 : 0), i ? c[0] : c[1], { most: 2.6 })).join(''); },
    cells: (t, w, h, c, v) => { const l = [...t.replace(' ', '')], s = w / l.length, col = [[c[1], c[0]], [c[2], c[1]], [c[3], c[1]]]; return l.map((q, i) => { const [g, a] = col[i % 3], y = i % 2 ? h * .1 : 0; return rect(i * s, y, s - 2, h * .9, contrast(g, a) < 3 ? c[1] : g) + set(q, v[i % 3], i * s + 5, y + 7, s - 12, h * .9 - 14, contrast(g, a) < 3 ? c[0] : a, { most: 2.2, at: [.5, .5] }); }).join(''); },
    grow: (t, w, h, c, v) => { const l = [...t.replace(' ', '')]; let x = 0; const s = l.map((_, i) => 1 + i * .45), sum = s.reduce((a, b) => a + b, 0); return rect(-20, h * .9, w + 40, h, c[2]) + l.map((q, i) => { const ww = s[i] / sum * w, hh = h * .9 * (.5 + .5 * i / Math.max(1, l.length - 1)), g = set(q, v[0], x, h * .9 - hh, ww - 3, hh, c[1], { most: 2.4, at: [0, 1] }); x += ww; return g; }).join(''); },
    echo: (t, w, h, c, v) => [[10, c[3]], [5, c[2]], [0, c[1]]].map(([o, q]) => set(t, v[0], o, o, w - 11, h - 11, q, { most: 2.2, at: [0, .5] })).join(''),
    tilt: (t, w, h, c, v, k) => { const a = Math.min(11, Math.atan(h * .34 / w) * 57.3) * (k > .5 ? -1 : 1); let d = ''; for (let x = -h; x < w + h; x += 15) d += `M${n(x)} ${n(h + 20)}l${n(h + 40)} ${n(-h - 40)}h6l${n(-h - 40)} ${n(h + 40)}z`; return path(d, c[3]) + group(`rotate(${a} ${n(w / 2)} ${n(h / 2)})`, rect(-60, h * .2, w + 120, h * .6, c[1]) + set(t, v[0], 8, h * .28, w - 16, h * .44, c[0], { most: 2.4, at: [.5, .5] })); },
  };
  // Two words in a layout of single letters: each word has a line of its own.
  for (const k of ['stair', 'cells', 'grow']) { const one = LAYOUT[k]; LAYOUT[k] = (t, w, h, c, v, q) => t.length < 8 ? one(t, w, h, c, v, q) : t.split(' ').map((l, i) => cut(-20, i * h / 2, w + 40, h / 2 - 5, group(`translate(0 ${n(i * h / 2)})`, one(l, w, h / 2 - 5, c, v, q)))).join(''); }
  const NAMES = Object.keys(LAYOUT).filter(k => k !== 'calm'), CALM = [['calm'], ['full'], ['side', 'halves'], ['halves', 'crop'], ['stair', 'lines'], ['grow', 'crop'], ['cells', 'stair'], ['echo'], ['tilt']];

  // The tickets of the board; `energy` picks its layout by its value, so its card in the stack is only ink and voice.
  const IDS = ['start', 'again', 'word', 'haptics', 'card', 'day', 'tempo', 'drums', 'keys', 'motion', 'week', 'year', 'bass'];
  function deal(seed, press, kept) {
    const r = rng(mix(seed, 'slot')), layout = stack(r, NAMES), ink = stack(r, PALS), voices = VOICES.filter(v => v !== 'mono'), voice = stack(r, voices), lead = stack(r, voices), T = {};
    for (const id of [...IDS, 'level', 'energy']) { const v = [lead()]; while (v.length < 3) { const x = voice(); if (!v.includes(x)) v.push(x); } T[id] = { layout: layout(), pal: ink(), voice: v, k: r.next(), no: Math.floor(r.next() * 9000) + 1000 }; }
    // A press prints the next ticket: another layout, ink and number, all from the seed and the count of the press.
    for (const [id, c] of Object.entries(press)) if (T[id]) { const q = rng(mix(seed, id + c)), was = NAMES.indexOf(T[id].layout); T[id] = { layout: NAMES[(was + c * 5) % NAMES.length], pal: PALS[(PALS.indexOf(T[id].pal) + c * 3) % PALS.length], voice: shuffle(q, [...T[id].voice]), k: q.next(), no: T[id].no + c }; }
    return { ...T, ...kept };
  }

  const TEAR = 7, EDGE = 'stroke="var(--rim)" stroke-width="1"';
  /** A ticket that hangs: straight in the slot, notches at the tear line, teeth at the foot. */
  function shape(w, h, stub) {
    const y = h - stub, teeth = Math.round(w / 9), s = w / teeth;
    let d = stub ? `M0 0H${n(w)}V${n(y - 5)}a5 5 0 0 0 0 10V${n(h - TEAR)}` : `M0 0H${n(w)}V${n(h - TEAR)}`;
    for (let i = teeth; i > 0; i--) d += `L${n((i - .5) * s)} ${n(h)}L${n((i - 1) * s)} ${n(h - TEAR)}`;
    return stub ? d + `V${n(y + 5)}a5 5 0 0 0 0-10Z` : d + 'Z';
  }
  const bars = (no, x, y, w, h, c) => { const r = rng(no); let d = '', at = 0; while (at < w - 3) { const b = 1 + Math.floor(r.next() * 3); d += `M${n(x + at)} ${n(y)}h${b}v${n(h)}h${-b}z`; at += b + 1 + Math.floor(r.next() * 3); } return path(d, c); };
  function ticket(t, text, w, h, { layout = t.layout, kept = false, stub = 0, top = 10, side = 10, note = 'No ' + t.no } = {}) {
    if (layout === 'first' && /[ \d]/.test(text)) layout = 'halves';
    if (text.length < 2 && layout !== 'calm') layout = 'full';
    const c = INKS[t.pal], y = h - stub, big = stub > 30;
    if (!stub) return `<g class="slip">${path(shape(w, h, 0), c[0])}${cut(0, 0, w, h - TEAR - 4, group(`translate(${side} ${top})`, LAYOUT[layout](text, w - side * 2, h - TEAR - 6 - top, c, t.voice, t.k)))}${path(shape(w, h, 0), 'none', EDGE)}</g>`;
    return `<g class="slip">${path(shape(w, h, stub), c[0])}${cut(0, 0, w, y - 5, group(`translate(${side} ${top})`, LAYOUT[layout](text, w - side * 2, y - top - 9, c, t.voice, t.k)))}`
      + `<path d="M8 ${n(y)}H${n(w - 8)}" stroke="${c[1]}" stroke-width="1.200" stroke-dasharray="3 3"/>${bars(t.no, side, y + 6, w * (big ? .33 : .42), stub - TEAR - 8, c[1])}${small(note, w - side, y + (big ? 24 : 14), big ? 11 : 7.5, c[1], 1)}${path(shape(w, h, stub), 'none', EDGE)}${kept ? disc(w * (big ? .5 : .56), y + (big ? 17 : 10.5), 5.5, 'var(--inner)') : disc(w * (big ? .5 : .56), y + (big ? 17 : 10.5), 4.5, 'none', `stroke="${c[1]}" stroke-width="1.300" stroke-dasharray="2 1.600"`)}</g>`;
  }
  /** The slider: a tape that comes out sideways. Its length is the value, and its ink runs out in dots. */
  function tape(t, w, h, v) {
    const c = INKS[t.pal], end = 11 + (w - 22) * v / 100, s = 7.5; let d = '';
    for (let x = end - s / 2, i = 0; x > -s && i < 12; x -= s, i++) for (let y = s / 2, q = 0; y < h; y += s, q++) { const e = Math.min(s * .74, 1 + i * .52); d += `M${n(x - e)} ${n(y)}a${n(e)} ${n(e)} 0 1 0 ${n(e * 2)} 0a${n(e)} ${n(e)} 0 1 0 ${n(-e * 2)} 0`; }
    let edge = `M0 0H${n(end - 4)}`; for (let i = 0; i < h / 8; i++) edge += `L${n(end)} ${n(i * 8 + 4)}L${n(end - 4)} ${n(i * 8 + 8)}`;
    return `<g class="slip">${path(edge + 'H0Z', c[0])}${cut(0, 0, Math.max(1, end - 5), h, path(d, c[2]) + rect(-99, 0, 99 + end - s * 12, h, c[2]))}</g>`;
  }

  /** Crop marks round the type of the card; at the foot in the other ink when the ground is dark there. */
  const crop = (t, w, h) => { const c = INKS[t.pal], low = !['lines', 'grow', 'cells', 'stair', 'tilt'].includes(t.layout), at = [14, 20, w - 28, h - 80], one = (ink, y) => cut(0, y, w, h / 2, marks(...at, ink, 3, 6)); return one(c[1], 0) + one(low ? c[0] : c[1], h / 2); };
  function paint(id, w, h, T, S) {
    if (id === 'level') return tape(T.level, w, h, S.level);
    if (id === 'energy') return ticket(T.energy, String(S.energy), w, h, { layout: (c => c[Math.floor(T.energy.k * c.length)])(CALM[Math.min(8, Math.floor(S.energy / 100 * 9))]) });
    if (id === 'tempo') return ticket(T.tempo, `${S.tempo} BPM`, w, h, { stub: 24, kept: 'tempo' in S.kept });
    if (id === 'word') return ticket(T.word, (S.word || '?').toUpperCase(), w, h);
    if (id === 'again') return ticket(T.again, S.again ? '×2' : '×1', w, h);
    if (id === 'card') return ticket(T.card, 'SLOW WATER', w, h, { kept: 'card' in S.kept, stub: 42, top: 22, side: 14, note: '40 min', layout: { calm: 'halves', first: 'halves', crop: 'halves', full: 'halves', echo: 'halves', side: 'lines', tilt: 'tilt' }[T.card.layout] || T.card.layout }) + crop(T.card, w, h);
    if (id === 'tabs') { const t = TABS[S.tab]; return ticket(T[t.toLowerCase()], { Day: 'THU 24', Week: 'WK 52', Year: '2026' }[t], w, h); }
    if (id === 'start') return ticket(T.start, 'START', w, h, { stub: 24, kept: 'start' in S.kept });
    const name = { haptics: 'BUZZ', motion: 'MOVE', drums: 'DRUMS', bass: 'BASS', keys: 'KEYS' }[id], v = { true: 'on', false: 'off' }[S[id]] || S[id], small = { crop: 'full', lines: 'full', halves: 'full', side: 'cells', first: 'echo' }, one = (text, high) => ticket(T[id], text, w, high, { layout: high < h ? 'full' : small[T[id].layout] || T[id].layout, top: 11, side: 8 });
    return v === 'on' ? one(name, h) : v === 'off' ? '' : one(v === 'wait' ? 'NEXT' : 'LAST', h * .58);   // waiting: a short ticket is out, and it says so
  }
  /** Printed line by line out of the slot. */
  function move(p) { const s = p.querySelector('.slip'); s?.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 420, easing: 'steps(12)' }); }

  const slot = (id, w, h, cls = '') => ['start', 'card', 'tempo'].includes(id) ? `<button class="slot ${cls}" data-keep="${id}" aria-label="Keep this ticket">${print(id, w, h)}</button>` : `<div class="slot ${cls}">${print(id, w, h)}</div>`;
  const html = u => `
    <section class="tile wide" data-tile="start"><div class="plate">${part.start()}</div>${slot('start', 342, 124)}</section>
    <section class="tile" data-tile="again"><div class="plate">${part.again()}</div>${slot('again', 151, 104)}</section>
    <section class="tile" data-tile="field"><div class="plate">${part.field(u)}</div>${slot('word', 151, 84)}</section>
    <section class="tile" data-tile="switch"><div class="plate">${part.sw('haptics', 'Haptics')}</div>${slot('haptics', 151, 56)}<div class="plate">${part.sw('motion', 'Motion')}</div>${slot('motion', 151, 56)}</section>
    <section class="tile" data-tile="slider"><div class="plate">${part.slider(u)}<div class="side">${print('level', 162, 144)}</div></div></section>
    <section class="tile tall" data-tile="card"><div class="plate words"><h3>Slow water</h3><p>Rain and a handpan, for a long evening.</p></div>${slot('card', 151, 236)}</section>
    <section class="tile" data-tile="tabs"><div class="plate">${part.tabs()}</div>${slot('tabs', 151, 92)}</section>
    <section class="tile" data-tile="dial"><div class="plate">${part.dial(u)}</div>${slot('energy', 151, 96)}</section>
    <section class="tile wide" data-tile="number"><div class="plate">${part.number()}</div>${slot('tempo', 342, 88)}</section>
    <section class="tile wide" data-tile="queue"><div class="plate trio">${part.wait('drums', 'Drums')}${part.wait('bass', 'Bass')}${part.wait('keys', 'Keys')}</div><div class="trio">${slot('drums', 106, 74)}${slot('bass', 106, 74)}${slot('keys', 106, 74)}</div></section>`;
  return { id: 'two', starts: ['start'], html, deal, paint, move, keep: (T, k) => T[k] };
})();
