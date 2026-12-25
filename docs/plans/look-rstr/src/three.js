// 3, The wall. Each throw is pasted over the one before it, and its edge tears. The parts are plates on a wall of posters.
// A tile is a piece of wall: an old poster, and over it one or two newer ones, each with a torn side that shows the white of the paper.
const three = (() => {
  const PAPER = '#f7f5ef';
  /** From one point to another with a torn line: steps of 5 to 11 px that go to both sides. */
  function torn(r, a, b, rough = 4) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, out = [a]; let at = 0, slow = 0;
    while ((at += 5 + r.next() * 6) < L - 3) { slow = slow * .7 + (r.next() - .5) * rough * 1.6; const o = slow + (r.next() - .5) * rough * .7; out.push([a[0] + dx * at - dy * o, a[1] + dy * at + dx * o]); }
    return out.concat([b]);
  }
  // What is printed on a sheet, larger than its tile: c = [ground, ink, second, third], v = voice, k = 0 to 1. w by h is the part in view.
  const SHEET = {
    halfsun: (w, h, c, v, k) => disc(w * (.3 + k * .4), h * .95, Math.min(w, h * 1.4) * .52, c[2]) + rect(0, h * .1, w, h * .08, c[1]) + rect(0, h * .24, w * .6, h * .04, c[1]),
    beams: (w, h, c, v, k) => { let d = ''; const s = 26 + k * 16; for (let x = -h * 1.2; x < w + h; x += s) d += `M${n(x)} ${n(h)}l${n(h * 1.1)} ${n(-h)}h${n(s * .5)}l${n(-h * 1.1)} ${n(h)}z`; return path(d, c[2]) + rect(w * .08, h * .12, w * .34, h * .4, c[1]); },
    quarter: (w, h, c, v, k) => { const s = h * .5; let o = ''; for (let i = 0; i * s < w; i++) for (let j = 0; j < 2; j++) { const x = i * s, y = j * s, q = Math.floor(k * 97 + i * 3 + j * 5) % 4, e = n(s); o += path([`M${n(x)} ${n(y)}h${e}a${e} ${e} 0 0 1 ${-e} ${e}z`, `M${n(x + s)} ${n(y)}v${e}a${e} ${e} 0 0 1 ${-e} ${-e}z`, `M${n(x + s)} ${n(y + s)}h${-e}a${e} ${e} 0 0 1 ${e} ${-e}z`, `M${n(x)} ${n(y + s)}v${-e}a${e} ${e} 0 0 1 ${e} ${e}z`][q], c[1 + (i + j) % 3]); } return o; },
    glyph: (w, h, c, v, k) => set('RSGQ&28'[Math.floor(k * 7)], v, w * .08, -h * .18, w * .95, h * 1.35, c[1], { most: 1.3, more: 'data-picture' }),
    peaks: (w, h, c, v, k) => path(`M0 ${n(h)}L${n(w * .3)} ${n(h * .25)}L${n(w * .55)} ${n(h)}Z`, c[1]) + path(`M${n(w * .3)} ${n(h)}L${n(w * .72)} ${n(h * .05)}L${n(w * 1.150)} ${n(h)}Z`, c[2]) + disc(w * .16, h * .2, h * .12, c[3]),
    blocks: (w, h, c, v, k) => rect(0, 0, w * .4, h * .55, c[2]) + rect(w * .4, h * .55, w, h, c[1]) + rect(w * (.52 + k * .2), h * .12, h * .3, h * .3, c[3]) + rect(w * .08, h * .68, w * .24, h * .1, c[1]),
    waves: (w, h, c) => [.2, .46, .72].map((y, i) => { let d = `M-20 ${n(h * y)}`; for (let x = -20; x < w + 60; x += 64) d += `q16-22 32 0t32 0`; return path(d, 'none', `stroke="${c[1 + i % 2]}" stroke-width="${n(h * .11)}"`); }).join(''),
    check: (w, h, c, v, k) => { const s = 22 + k * 10; let d = ''; for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) if ((i + j) % 2) d += `M${n(i * s)} ${n(j * s)}h${n(s)}v${n(s)}h${n(-s)}z`; return path(d, c[1]) + path(`M${n(w * .9)} 0L${n(w * .3)} ${n(h)}H${n(w * .62)}L${n(w * 1.2)} 0Z`, c[2]); },
    arrow: (w, h, c, v, k) => { const f = k > .5; return group(f ? `translate(${n(w)} 0) scale(-1 1)` : 'scale(1)', path(`M${n(-w * .1)} ${n(h * .32)}H${n(w * .5)}V${n(h * .02)}L${n(w * .98)} ${n(h * .5)}L${n(w * .5)} ${n(h * .98)}V${n(h * .68)}H${n(-w * .1)}Z`, c[1]) + rect(-w * .1, h * .45, w * .5, h * .1, c[3])); },
    crosses: (w, h, c) => { let d = ''; for (let i = 0; i * 34 < w + 30; i++) for (let j = 0; j * 34 < h + 30; j++) { const x = i * 34 + 8, y = j * 34 + 8; d += `M${x} ${y}l18 18M${x + 18} ${y}l-18 18`; } return path(d, 'none', `stroke="${c[2]}" stroke-width="6"`) + rect(w * .3, 0, w * .24, h, c[1]); },
    columns: (w, h, c, v, k) => [0, 1, 2, 3, 4, 5].map(i => { const q = ((k * 17 + i * .37) % 1) * .7 + .2; return rect(i * w / 6, h * (1 - q), w / 6 - 5, h, c[1 + i % 3]); }).join(''),
    note: (w, h, c, v) => [0, 1, 2, 3, 4, 5, 6].map(i => rect(w * .06, h * (.1 + i * .13), w * [.8, .7, .85, .5, .76, .82, .4][i], h * .06, i === 3 ? c[2] : c[1])).join(''),
  };
  const PRINTS = Object.keys(SHEET), IDS = ['start', 'again', 'word', 'tabs0', 'card', 'drums', 'keys', 'tabs1', 'tabs2', 'haptics', 'motion', 'level', 'energy', 'tempo', 'bass'];
  const WORDS = { start: 'START', again: 'AGAIN', tabs0: 'DAY', tabs1: 'WEEK', tabs2: 'YEAR', drums: 'DRUMS', bass: 'BASS', keys: 'KEYS', haptics: 'BUZZ', motion: 'MOVE' };
  const WAYS = ['bar', 'bare', 'band', 'echo'];                             // how a word is set. One word on the board, and only one, comes in three lines

  function deal(seed, press, kept) {
    const r = rng(mix(seed, 'wall')), sheet = stack(r, PRINTS), ink = stack(r, PALS), voice = stack(r, VOICES.filter(v => v !== 'mono')), T = {};
    const seen = new Set(), lead = stack(r, VOICES.filter(v => v !== 'mono'));
    // Two sheets on each other never have one ground, and no sheet comes two times on the board.
    const one = (q, last) => { const what = sheet(); let pal, i = 0; do pal = ink(); while (i++ < 40 && (seen.has(what + pal) || last && INKS[pal][0] === INKS[last.pal][0])); seen.add(what + pal); return { print: what, pal, voice: voice(), k: q.next(), side: q.next(), tilt: q.next() * 2 - 1, rough: Math.floor(q.next() * 1e6) }; };
    for (const id of IDS) { const a = one(r), b = one(r, a), c = one(r, b); c.voice = lead(); T[id] = [a, b, c]; if (id === 'energy') T[id].push(one(r, c), one(r), one(r)); }
    const how = stack(r, WAYS), lines = 1 + 2 * Math.floor(r.next() * 2);               // on Repeat or on Day
    IDS.forEach((id, i) => { T[id][2].how = i === lines ? 'lines' : how(); });
    // A press pastes one more: the newest, with its word, goes under the next one.
    for (let i = 0; i < (press.start || 0); i++) { const q = rng(mix(seed, 'start' + i)); T.start = [T.start[1], { ...T.start[2], word: true }, { ...one(q, T.start[2]), how: WAYS[(WAYS.indexOf(T.start[2].how) + 1) % 4], pal: PALS[(PALS.indexOf(T.start[2].pal) + 5) % PALS.length] }]; }
    return { ...T, ...kept };
  }

  const FREE = { start: 130, again: 108, word: 78, tabs: 102, queue: 80, small: 48, energy: 106, card: 272 };   // how much of a tile is over its plate: there the words stand
  let ids = 0, uid = '';
  /** A sheet of paper: its outline, the white of its torn edge, a shadow, and in it what is printed. */
  function paste(shape, rim, inside, cls = '') {
    const id = `${uid}-${ids++}`;
    return `<g class="${cls}"><path d="${rim}" fill="#000" opacity=".28" transform="translate(1.500 2.500)"/><path d="${rim}" fill="${PAPER}"/><clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${inside}</g></g>`;
  }
  const inside = (s, w, h, text) => {
    const c = INKS[s.pal];
    return rect(-60, -200, w + 120, h + 420, c[0]) + (text ? lettering(s, w, h, text) : SHEET[s.print](w, h, c, s.voice, s.k));
  };
  /** The word is the picture: large, over a bar or on bare ground. */
  function lettering(s, w, h, text) {
    const c = INKS[s.pal];
    const second = clear(c[1], 3, c[2], c[3], c[0]), third = clear(c[0], 2.5, c[2], c[3], c[1]);
    if (s.how === 'bar') return rect(-60, h * .56, w + 120, h + 200, second) + set(text, s.voice, 8, h * .12, w - 16, h * .76, c[1], { most: 2.6, at: [.5, .5] });
    if (s.how === 'band') return rect(-60, h * .14, w + 120, h * .72, c[1]) + set(text, s.voice, 10, h * .24, w - 20, h * .52, c[0], { most: 2.6, at: [.5, .5] });
    if (s.how === 'echo' && w > 110 && h > 56) { const e = Math.min(6, h * .07); return [[2, c[3]], [1, c[2]], [0, c[1]]].map(([i, q]) => set(text, s.voice, 8 + i * e, h * .1 + i * e, w - 16 - 2 * e, h * .8 - 2 * e, q, { most: 2.6, at: [.5, .5] })).join(''); }
    if (s.how === 'lines') return [0, 1, 2].map(i => set(text, s.voice, 8, h * (.05 + i * .32), w - 16, h * .27, i === 1 ? c[1] : third, { most: 2.4, at: [0, .5] })).join('');
    return set(text, s.voice, 8, h * .1, w - 16, h * .8, c[1], { most: 2.8, at: [.5, .5] });
  }
  /** A newer sheet that covers a share of the wall from the left, the right, the top or the foot. */
  function layer(s, w, h, share, text, cls, free = h) {
    const r = rng(s.rough), way = Math.floor(s.side * 4), lean = s.tilt * (way < 2 ? w : h) * .12, far = 30;
    const ends = [[[w * share + lean, -9], [w * share - lean, h + 9]], [[w * (1 - share) + lean, h + 9], [w * (1 - share) - lean, -9]], [[w + 9, h * share + lean], [-9, h * share - lean]], [[-9, h * (1 - share) + lean], [w + 9, h * (1 - share) - lean]]][way];
    const rest = [[[-far, h + far], [-far, -far]], [[w + far, -far], [w + far, h + far]], [[-far, -far], [w + far, -far]], [[w + far, h + far + 90], [-far, h + far + 90]]][way];
    const line = torn(r, ends[0], ends[1]), [ux, uy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][way], rim = line.map(([x, y]) => { const e = 2.5 + r.next() * 5; return [x + ux * e, y + uy * e]; });
    const [tx, ty] = text ? [way === 1 ? w * (1 - share) : 0, way === 3 ? h * (1 - share) + Math.abs(lean) : 0] : [0, 0], [tw, th] = text ? [way < 2 ? w * share : w, way < 2 ? free : way === 2 ? Math.min(free, h * share - Math.abs(lean)) : free - ty] : [w, h];
    return paste(poly([...line, ...rest]), poly([...rim, ...rest]), group(`translate(${n(tx)} ${n(ty)})`, inside(s, tw, th, text)), cls);
  }
  /** The bare wall: plaster, and what is left of old paper. */
  function bare(s, w, h) {
    const r = rng(s.rough); let o = `<rect width="${w}" height="${h}" class="plaster"/>`;
    for (let i = 0; i < 4; i++) { const x = r.next() * w, y = r.next() * h, a = 7 + r.next() * 15, p = []; for (let j = 0; j < 9; j++) { const g = j / 9 * 6.283, q = a * (.6 + r.next() * .6); p.push([x + Math.cos(g) * q * 1.5, y + Math.sin(g) * q]); } o += `<path d="${poly(p)}" class="scrap"/>`; }
    // Paste in strokes, and one corner that did not come off.
    for (let i = 0; i < 4; i++) o += `<path class="paste" d="M${n(w * .2)} ${n(h * (.1 + i * .16))}q${n(w * .4)} ${n(-10 + r.next() * 20)} ${n(w * .9)} ${n(-6 + r.next() * 12)}"/>`;
    const line = torn(r, [w * .3, -9], [-9, h * .3], 3);
    return o + paste(poly([...line, [-30, -30]]), poly([...line.map(([x, y]) => [x + 3, y + 3 + r.next() * 3]), [-30, -30]]), inside(s, w, h));
  }
  const wall = (t, w, h, text, share, free) => inside(t[0], w, h) + layer(t[1], w, h, .62, t[1].word && text, '', free) + layer({ ...t[2], side: text ? .5 + t[2].side / 2 : t[2].side }, w, h, share, text, 'new', free);

  function paint(id, w, h, T, S) {
    ids = 0; uid = `${S.uid}-${id}`;
    if (id === 'tabs') return wall(T[`tabs${S.tab}`], w, h, WORDS[`tabs${S.tab}`], .78, FREE.tabs);
    if (id === 'word') return wall(T.word, w, h, (S.word || '?').toUpperCase(), .86, FREE.word);
    if (id === 'tempo') {                                                  // each figure is a sheet of its own
      const t = T.tempo, d = [...String(S.tempo)], s = (w - 194) / d.length; let o = inside(t[0], w, h);
      d.forEach((q, i) => { const k = t[i % 3], c = INKS[t[(i + 1) % 3].pal], b = [8 + i * s + 2, 7, s - 4, h - 14], box = poly([[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]]); o += group(`rotate(${n(k.tilt * 5)} ${n(b[0] + b[2] / 2)} ${n(h / 2)})`, paste(box, box, rect(0, 0, w, h, c[0]) + set(q, k.voice, b[0] + 7, b[1] + 6, b[2] - 14, b[3] - 12, c[1], { most: 1.9, at: [.5, .5] }))); });
      return o;
    }
    if (id === 'level') {                                                  // the tear is the value
      const t = T.level, r = rng(t[2].rough), x = 11 + (w - 22) * S.level / 100, a = INKS[t[1].pal], line = torn(r, [x + 5, -9], [x - 5, h + 9], 3), rim = line.map(([p, q]) => [p + 3 + r.next() * 4, q]), rest = [[-30, h + 30], [-30, -30]]; let d = '';
      for (let i = 0, s = 8, p = x; p > -s; p -= s, i++) for (let q = 0, j = 0; q < h + s; q += s, j++) { const e = Math.min(s * .72, 1.200 + i * .42); d += `M${n(p - e + (j % 2 ? 4 : 0))} ${n(q)}a${n(e)} ${n(e)} 0 1 0 ${n(e * 2)} 0a${n(e)} ${n(e)} 0 1 0 ${n(-e * 2)} 0`; }
      return inside(t[0], w, h) + paste(poly([...line, ...rest]), poly([...rim, ...rest]), rect(-30, -30, w + 60, h + 60, a[0]) + path(d, clear(a[0], 2.5, a[2], a[3], a[1])), 'new');
    }
    if (id === 'energy') {                                                 // calm: one clean sheet. wild: up to six, and they lean
      const t = T.energy, v = S.energy, many = Math.floor(v / 100 * 5.99), c = INKS[t[0].pal], f = FREE.energy;
      let o = rect(0, 0, w, h, c[0]) + disc(w * (.3 + t[0].k * .4), f * .52, f * .3, c[2]);
      for (let i = 1; i <= many; i++) o += group(`rotate(${n((t[i].tilt < 0 ? -1 : 1) * v * .12)} ${n(w / 2)} ${n(f / 2)})`, layer({ ...t[i], side: ((i + Math.floor(t[0].side * 4)) % 4 + .5) / 4 }, w, f, [.7, .56, .46, .38, .3][i - 1]));
      return o;
    }
    if (id === 'card') {                                                   // the one whole poster, straight on the wall
      const t = T.card, s = t[2], c = INKS[s.pal], x = 14, y = 16, pw = w - 28, ph = FREE.card - 16, box = `M${x} ${y}h${pw}v${ph}h${-pw}z`;
      return inside(t[0], w, h) + layer(t[1], w, h, .5) + group(`rotate(${n(s.tilt * 1.200)} ${w / 2} ${h / 2})`, paste(box, box, rect(0, 0, w, h, c[0]) + set('SLOW', s.voice, x + 13, y + 14, pw - 26, ph * .24, c[1], { most: 2 }) + set('WATER', s.voice, x + 13, y + 21 + ph * .24, pw - 26, ph * .24, c[1], { most: 2 }) + cut(x, y + ph * .62, pw, ph * .3, group(`translate(${x} ${n(y + ph * .62)})`, SHEET[s.print](pw, ph * .3, c, s.voice, s.k))), 'new') + marks(x + 9, y + 9, pw - 18, ph - 18, c[1], 2, 5))
        + group(`rotate(-7 ${w - 50} ${h - 112})`, paste(`M${w - 86} ${h - 124}h76v26h-76z`, `M${w - 86} ${h - 124}h76v9a4 4 0 0 0 0 8v9h-76v-9a4 4 0 0 0 0-8z`, '') + small('40 min', w - 48, h - 105, 9.500, '#141414', .5));
    }
    if (id === 'start' || id === 'again') return wall(T[id], w, h, id === 'again' && S.again ? 'TWICE' : WORDS[id], id === 'start' ? .72 : .82, FREE[id]);
    // A switch: on, a fresh sheet. Off, the bare wall. Waiting: the sheet hangs by its upper half and shows its white back.
    const t = T[id], v = { true: 'on', false: 'off' }[S[id]] || S[id], high = w > 150 ? FREE.small : FREE.queue, full = inside(t[2], w, high, WORDS[id]);
    if (v === 'off') return bare(t[0], w, h);
    if (v === 'on') return `<g class="new">${full}</g>`;
    // The sheet is pasted to two thirds; the rest is rolled back and shows its white back. The word is in the part that is up.
    const a = w * .7, b = w * .62, sheet = `M0 0H${n(a)}L${n(b)} ${h}H0Z`, roll = `<path d="M${n(a)} 0L${n(b)} ${h}h-7L${n(a - 17)} 0Z" fill="#000" opacity=".25"/><path d="M${n(a + 4)} 0L${n(b + 4)} ${h}h-9L${n(a - 11)} 0Z" fill="${PAPER}"/><path d="M${n(a + 4)} 0L${n(b + 4)} ${h}h-3L${n(a)} 0Z" fill="#000" opacity=".18"/>`;
    return bare(t[0], w, h) + group(v === 'wait' ? 'scale(1)' : `translate(${w} 0) scale(-1 1)`, paste(sheet, sheet, v === 'wait' ? inside(t[2], a - 14, high, WORDS[id]) : inside({ ...t[2], how: 'none' }, w, h), 'new') + roll);
  }
  /** Pasted: the new sheet comes from a little higher and is pressed flat. */
  function move(p) { p.querySelector('.new')?.animate([{ transform: 'translate(6px,-18px) rotate(3deg) scale(1.060)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' }); }

  const pin = id => `<button class="pin" data-keep="${id}" aria-label="Keep this poster">${icon('open')}${icon('shut')}</button>`;
  const html = u => `
    <section class="tile wide" data-tile="start">${print('start', 374, 214)}<div class="plate">${part.start()}${pin('start')}</div></section>
    <section class="tile" data-tile="again">${print('again', 185, 176)}<div class="plate bare">${part.again()}</div></section>
    <section class="tile" data-tile="field">${print('word', 185, 176)}<div class="plate">${part.field(u)}</div></section>
    <section class="tile" data-tile="switch"><div class="half">${print('haptics', 185, 104)}<div class="plate">${part.sw('haptics', 'Haptics')}</div></div><div class="half">${print('motion', 185, 104)}<div class="plate">${part.sw('motion', 'Motion')}</div></div></section>
    <section class="tile" data-tile="slider">${print('level', 185, 212)}<div class="plate">${part.slider(u)}</div></section>
    <section class="tile tall" data-tile="card">${print('card', 185, 374)}<div class="plate words">${pin('card')}<h3>Slow water</h3><p>Rain and a handpan, for a long evening.</p></div></section>
    <section class="tile" data-tile="tabs">${print('tabs', 185, 172)}<div class="plate">${part.tabs()}</div></section>
    <section class="tile" data-tile="dial">${print('energy', 185, 198)}<div class="plate">${part.dial(u)}</div></section>
    <section class="tile wide duo" data-tile="number">${print('tempo', 374, 96)}<div class="plate">${part.number()}</div></section>
    <section class="tile wide trio" data-tile="queue">${[['drums', 'Drums'], ['bass', 'Bass'], ['keys', 'Keys']].map(([k, t]) => `<div class="half">${print(k, 122, 142)}<div class="plate">${part.wait(k, t)}</div></div>`).join('')}</section>`;
  return { id: 'three', starts: ['start'], html, deal, paint, move, keep: (T, k) => T[k] };
})();
