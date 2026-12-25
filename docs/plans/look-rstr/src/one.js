// 1, Three strips. A sheet is cut in three, and chance draws each strip from another poster. All figures have the same width at the
// two cuts, so any head stands on any middle on any foot. A strip is 200 wide and 100 high; the figure is between 0 and 200.
const one = (() => {
  // [name, path in the ink, path in the second colour, more as [path, colour number]]
  const HEAD = [
    ['Dome', 'M0 100A100 100 0 0 1 200 100Z', 'M62 100A38 38 0 0 1 138 100Z'],
    ['Peak', 'M0 100L100 0L200 100Z', 'M50 100L100 50L150 100Z'],
    ['Stairs', 'M0 100V67H33V33H67V0H133V33H167V67H200V100Z', 'M80 40H120V100H80Z'],
    ['Eyes', 'M0 100V50A50 50 0 0 1 100 50A50 50 0 0 1 200 50V100Z', 'M28 52a22 22 0 1 0 44 0a22 22 0 1 0-44 0M128 52a22 22 0 1 0 44 0a22 22 0 1 0-44 0'],
    ['Crown', 'M0 100V4L50 54L100 4L150 54L200 4V100Z', 'M0 76H200V100H0Z'],
    ['Fan', 'M100 100L0 100L8 56ZM100 100L30 24L64 6ZM100 100L136 6L170 24ZM100 100L192 56L200 100Z', 'M100 100L8 56L30 24ZM100 100L64 6L136 6ZM100 100L170 24L192 56Z'],
    ['Slope', 'M0 100L200 0V100Z', 'M100 100L200 50V100Z'],
    ['Sail', 'M0 100V0C110 0 200 44 200 100Z', 'M0 100V46C60 46 104 70 104 100Z'],
    ['Comb', 'M0 100V60H40V100ZM40 100V22H80V100ZM120 100V40H160V100Z', 'M80 100V0H120V100ZM160 100V70H200V100Z'],
    ['Tower', 'M0 100V58H112V0H172V58H200V100Z', 'M22 28a26 26 0 1 0 52 0a26 26 0 1 0-52 0M130 18H154V42H130Z'],
    ['Horns', 'M0 100V0C8 48 48 66 100 66C152 66 192 48 200 0V100Z', 'M74 28a26 26 0 1 0 52 0a26 26 0 1 0-52 0'],
  ];
  const BELLY = [
    ['Port', 'M0 0H200V100H0Z', 'M66 50a34 34 0 1 0 68 0a34 34 0 1 0-68 0'],
    ['Glass', 'M0 0H200L128 50L200 100H0L72 50Z', 'M0 0L72 50L0 100ZM200 0L128 50L200 100Z'],
    ['Pipes', 'M0 0H40V100H0ZM80 0H120V100H80ZM160 0H200V100H160Z', 'M40 0H80V100H40ZM120 0H160V100H120Z'],
    ['Barrel', 'M0 0H200C262 18 262 82 200 100H0C-62 82-62 18 0 0Z', 'M-46 40H246V60H-46Z'],
    ['Saw', 'M0 0H200L160 25L200 50L160 75L200 100H0L40 75L0 50L40 25Z', 'M84 0H116V100H84Z'],
    ['Check', 'M0 0H50V50H0ZM100 0H150V50H100ZM50 50H100V100H50ZM150 50H200V100H150Z', 'M50 0H100V50H50ZM150 0H200V50H150ZM0 50H50V100H0ZM100 50H150V100H100Z'],
    ['Arrow', 'M0 0H200L262 50L200 100H0L62 50Z', 'M0 0H60L122 50L60 100H0L62 50Z'],
    ['Ribs', 'M0 0H200V15H0ZM0 28H200V43H0ZM0 57H200V72H0ZM0 85H200V100H0Z', 'M84 0H116V100H84Z'],
    ['Eye', 'M0 0H200V100H0Z', 'M14 50Q100-26 186 50Q100 126 14 50Z', [['M78 50a22 22 0 1 0 44 0a22 22 0 1 0-44 0', 1]]],
    ['Shares', 'M0 0H200L0 100Z', 'M200 0V100H0Z'],
    ['Lens', 'M0 0H200A60 60 0 0 0 200 100H0A60 60 0 0 0 0 0Z', 'M100 8L142 50L100 92L58 50Z'],
  ];
  const FOOT = [
    ['Bowl', 'M0 0A100 100 0 0 0 200 0Z', 'M62 0A38 38 0 0 0 138 0Z'],
    ['Tip', 'M0 0H200L100 100Z', 'M50 0H150L100 50Z'],
    ['Legs', 'M0 0H200V100H140V34H60V100H0Z', 'M76 74a24 24 0 1 0 48 0a24 24 0 1 0-48 0'],
    ['Steps', 'M0 0H200V33H167V67H133V100H67V67H33V33H0Z', 'M80 0H120V60H80Z'],
    ['Wheels', 'M0 0H200V48H0Z', 'M8 62a38 38 0 1 0 76 0a38 38 0 1 0-76 0M116 62a38 38 0 1 0 76 0a38 38 0 1 0-76 0'],
    ['Drip', 'M0 0H40V44H0ZM40 0H80V92H40ZM120 0H160V62H120Z', 'M80 0H120V76H80ZM160 0H200V30H160Z'],
    ['Base', 'M0 0H200L250 100H-50Z', 'M-26 52H226L250 100H-50Z'],
    ['Skirt', 'M100 0L0 0L8 44ZM100 0L30 76L64 94ZM100 0L136 94L170 76ZM100 0L192 44L200 0Z', 'M100 0L8 44L30 76ZM100 0L64 94L136 94ZM100 0L170 76L192 44Z'],
    ['Door', 'M0 0H200V100H152V72A52 52 0 0 0 48 72V100H0Z', 'M68 100V74A32 32 0 0 1 132 74V100Z'],
    ['Sea', 'M0 0H200V30H0Z', 'M-300 44Q-275 26-250 44T-200 44T-150 44T-100 44T-50 44T0 44T50 44T100 44T150 44T200 44T250 44T300 44T350 44T400 44T450 44T500 44V100H-300Z'],
    ['Keel', 'M0 0H200C200 60 158 100 100 100V44H0Z', 'M0 44H100V100C44 100 0 78 0 44Z'],
  ];
  const DECK = [HEAD, BELLY, FOOT];
  const PIC = ['haptics', 'motion', 'dial', 'drums', 'bass', 'keys'];      // the posters with a figure; `start` is dealt last
  const CUT = ['again', 'word', 'tempo', 'day', 'week', 'year', 'card'];   // the posters where the words are the picture

  const THIN = ['serif', 'mono'];                                          // in one word at most one of these: two thin ones do not hold it
  const TONES = PALS.filter(p => contrast(INKS[p][2], '#F2EFE8') > 2 && contrast(INKS[p][2], '#141414') > 1.8);   // the inks of the slider: seen on paper, and on the machine by night

  function deal(seed, press, kept) {
    const r = rng(mix(seed, 'strips')), T = {}, ink = stack(r, PALS);
    const decks = DECK.map((d, i) => { const held = kept[`start${i}`]; return stack(r, d.filter(s => !held || s !== held.shape)); });
    // A strip never has the ground of the one over it: the cut has to be seen.
    const inks = () => { const out = []; while (out.length < 3) { const p = ink(); if (!out.length || !near(INKS[out.at(-1)][0], INKS[p][0])) out.push(p); } return out; };
    const FAT = VOICES.filter(v => !THIN.includes(v)), fat = stack(r, FAT), thin = stack(r, THIN);
    const throwOne = take => { const p = inks(); return [0, 1, 2].map(i => ({ shape: take[i](), pal: p[i], field: Math.floor(r.next() * 7), slip: r.next() * 2 - 1 })); };
    for (const id of PIC) T[id] = throwOne(decks);
    T.dialB = throwOne(decks);
    for (const id of CUT) { const p = inks(), v = r.next() < .6 ? [thin()] : []; while (v.length < 3) { const x = fat(); if (!v.includes(x)) v.push(x); } shuffle(r, v); T[id] = p.map((pal, i) => ({ pal, voice: v[i] })); }
    const tone3 = [], tint = stack(r, TONES); while (tone3.length < 3) { const p = tint(); if (!tone3.some(q => near(INKS[q][2], INKS[p][2]))) tone3.push(p); }
    T.level = tone3.map(pal => ({ pal })); T.screens = shuffle(r, [0, 1, 2]);
    // Start takes only what is left in the stacks, so a press never prints a figure that is on the board already.
    const rest = decks.map((take, i) => { const left = []; const used = [...PIC, 'dialB'].map(id => T[id][i].shape); for (let k = 0; k < 11; k++) { const s = take(); if (!used.includes(s) && !left.includes(s)) left.push(s); } return left; });
    const k = press.start || 0;
    for (let i = 0; i < k; i++) inks();
    T.start = throwOne(rest.map(left => () => left[k % left.length]));
    for (let i = 0; i < 3; i++) if (kept[`start${i}`]) T.start[i] = kept[`start${i}`];
    // Beside a strip that is kept the new one takes another ink when the cut would not be seen.
    for (let k2 = 0; k2 < 2; k2++) for (let i = 0; i < 3; i++) if (!kept[`start${i}`]) { let g = 0; while (g++ < 30 && [i - 1, i + 1].some(j => T.start[j] && near(INKS[T.start[j].pal][0], INKS[T.start[i].pal][0]))) T.start[i] = { ...T.start[i], pal: ink() }; }
    return T;
  }

  // What stands beside the figure, over the whole width of a strip.
  function field(f, w, u, c) {
    if (f === 2) return [.2, .5, .8].map(y => rect(0, u * y - 1, w, 2, c)).join('');
    if (f === 3) return rect(0, 0, w * .11, u, c);
    if (f === 4) { let d = ''; for (let x = -u; x < w + u; x += u * .34) d += `M${n(x)} ${n(u)}l${n(u)} ${n(-u)}h${n(u * .13)}l${n(-u)} ${n(u)}z`; return path(d, c); }
    if (f === 5) return path(`M${n(w)} 0v${n(u)}h${n(-u)}z`, c);
    if (f === 6) { let d = ''; for (let x = 3; x < w; x += 9) d += `M${n(x)} 0h2v${n(u)}h-2z`; return path(d, c); }
    return '';
  }
  function figure(s, i, w, u, { pal = s.pal, plain = false, cx = w / 2 } = {}) {
    const [g, a, b, c] = INKS[pal], k = u / 100, [, d1, d2, more = []] = s.shape;
    return rect(0, 0, w, u, g) + (plain ? '' : field(s.field, w, u, c)) + group(`translate(${n(cx - 100 * k)}) scale(${k.toFixed(5)})`, path(d1, a) + path(d2, b) + more.map(([d, q]) => path(d, [g, a, b, c][q])).join(''));
  }
  const blank = (s, w, u) => { const k = u / 100; return `<rect width="${n(w)}" height="${n(u)}" class="blank"/>` + `<g class="line" transform="translate(${n(w / 2 - 100 * k)}) scale(${k.toFixed(5)})"><path d="${s.shape[1]}"/></g>`; };
  /** Three strips under each other, each in a window of its own: that is what rolls. */
  const strips = (w, h, draw, count = 3) => { const u = h / count; return Array.from({ length: count }, (_, i) => `<svg class="strip" x="0" y="${n(i * u)}" width="${n(w)}" height="${n(u - 1)}" viewBox="0 0 ${n(w)} ${n(u - 1)}" overflow="hidden"><g>${draw(i, u)}</g></svg>`).join(''); };

  /** Words cut in three: each letter has one box in all voices, so the three parts of it meet at the cuts. */
  function cutWord(lines, set3, w, h, pad = 7) {
    const gap = 5, lh = (h - pad * 2 - gap * (lines.length - 1)) / lines.length;
    const box = lines.map((line, li) => {
      const ls = [...line].filter(c => c !== ' '), ratio = ls.map(c => Math.max(.2, set3.reduce((t, s) => { const [, a, b, d, e] = letter(c, s.voice); return t + (d - a) / Math.max(1, e - b); }, 0) / 3));
      const g = ls.length > 5 ? 3 : 4, k = (w - pad * 2 - g * (ls.length - 1)) / ratio.reduce((a, b) => a + b, 0); let x = pad;
      return ls.map((c, i) => { const cw = ratio[i] * k, at = [c, x, pad + li * (lh + gap), cw, lh]; x += cw + g; return at; });
    }).flat();
    return strips(w, h, (i, u) => { const [g, a] = INKS[set3[i].pal]; return rect(0, 0, w, u, g) + group(`translate(0 ${n(-i * u)})`, box.map(([c, x, y, bw, bh]) => set(c, set3[i].voice, x, y, bw, bh, a, { most: 99 })).join('')); });
  }

  /** The level in ink: full up to the value, and from there each strip runs out in a screen of its own. */
  function tone(T, w, h, v) {
    const end = w * v / 100, run = Math.min(46, end * 1.5);
    return strips(w, h, (i, u) => {
      if (!v) return rect(0, 0, w, u, '#F2EFE8');
      const g = '#F2EFE8', b = INKS[T.level[i].pal][2], step = u / 4, kind = T.screens[i]; let d = '';
      for (let x = Math.floor(end / step) * step; x < w; x += step) {
        const q = Math.max(0, 1 - (x + step / 2 - end) / run);
        if (kind === 1) { d += `M${n(Math.max(end, x))} 0h${n(step * q * .8)}v${n(u)}h${n(-step * q * .8)}z`; continue; }
        for (let y = step / 2, k = 0; y < u; y += step, k++) {
          const e = step * .56 * q, cx = x + step / 2 + (kind === 2 && k % 2 ? step / 2 : 0);
          d += kind ? `M${n(cx)} ${n(y - e * 1.150)}l${n(e * 1.150)} ${n(e * 1.150)}l${n(-e * 1.150)} ${n(e * 1.150)}l${n(-e * 1.150)} ${n(-e * 1.150)}z` : `M${n(cx - e)} ${n(y)}a${n(e)} ${n(e)} 0 1 0 ${n(e * 2)} 0a${n(e)} ${n(e)} 0 1 0 ${n(-e * 2)} 0`;
        }
      }
      return rect(0, 0, w, u, g) + path(d, b) + rect(0, 0, end, u, b);
    });
  }

  function paint(id, w, h, T, S) {
    if (id === 'level') return tone(T, w, h, S.level);
    if (id === 'word') return cutWord([(S.word || '?').toUpperCase()], T.word, w, h);
    if (id === 'tempo') return cutWord([String(S.tempo)], T.tempo, w, h, 6);
    if (id === 'tabs') { const t = TABS[S.tab]; return cutWord([t.toUpperCase()], T[t.toLowerCase()], w, h); }
    if (id === 'card') return cutWord(['SLOW', 'WATER'], T.card, w, h, 10);
    if (id === 'again') {                                                  // on: the three strips are the same throw
      const s = S.again ? [T.again[0], T.again[0], T.again[0]] : T.again;
      return strips(w, h, (i, u) => { const [g, a] = INKS[s[i].pal]; return rect(0, 0, w, u, g) + set('AGAIN', s[i].voice, 7, 6, w - 14, u - 13, a, { most: 1.1, at: [0, .5] }); });
    }
    if (id === 'energy') {
      const v = S.energy, wild = Math.max(0, v - 30) / 70, t = T.dial, two = T.dialB;
      return strips(w, h, (i, u) => {
        const pal = v < 34 ? t[0].pal : t[i].pal, cx = w / 2 + t[i].slip * wild * w * .3, at = figure(t[i], i, w, u, { pal, plain: v < 50, cx });
        return v <= 66 ? at : at + cut(w * (.5 + t[i].slip * .14), 0, w, u, figure(two[i], i, w, u, { cx: cx + u * .4 }));
      });
    }
    const state = id === 'start' ? 'on' : id in S ? { true: 'on', false: 'off' }[S[id]] || S[id] : 'on';
    return strips(w, h, (i, u) => {
      const s = T[id][i], ink = figure(s, i, w, u), off = blank(s, w, u);
      if (state === 'on') return ink;
      if (state === 'off') return off;
      return (state === 'wait') === (i === 0) ? ink : off;                  // the first of three has turned, the other two wait for the bar
    });
  }

  /** The strips roll like three drums: the old one goes out, the new one comes in, one after the other. */
  function move(p, old) {
    const was = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); was.innerHTML = old || '';
    [...p.children].forEach((s, i) => {
      const from = was.children[i], g = s.firstElementChild; if (!from || !g || from.innerHTML === s.innerHTML) return;
      const h = s.viewBox.baseVal.height, up = i % 2 ? 1 : -1, o = from.firstElementChild; s.append(o);
      const t = { duration: 260 + i * 110, easing: 'cubic-bezier(.3,1.250,.5,1)', fill: 'backwards' };
      g.animate([{ transform: `translateY(${-up * h}px)` }, { transform: 'none' }], t);
      o.animate([{ transform: 'none' }, { transform: `translateY(${up * h}px)` }], { ...t, fill: 'forwards' }).onfinish = () => o.remove();
    });
  }

  const hold = (i, name) => `<button class="hold" data-keep="start${i}"><span class="vh">Keep</span>${icon('open')}${icon('shut')}<span>${name}<small data-out="s${i}"></small></span></button>`;
  const html = u => `
    <section class="tile wide start" data-tile="start"><div class="stage">${print('start', 206, 168)}<div class="holds">${hold(0, 'Head')}${hold(1, 'Middle')}${hold(2, 'Foot')}</div></div>${part.start()}</section>
    <section class="tile" data-tile="again">${print('again', 167, 105)}${part.again()}</section>
    <section class="tile" data-tile="field">${print('word', 167, 87)}${part.field(u)}</section>
    <section class="tile rows" data-tile="switch"><div>${print('haptics', 56, 75)}${part.sw('haptics', 'Haptics')}</div><div>${print('motion', 56, 75)}${part.sw('motion', 'Motion')}</div></section>
    <section class="tile" data-tile="slider">${print('level', 167, 84)}${part.slider(u)}</section>
    <section class="tile tall" data-tile="card"><div class="sheet"><svg class="crop" viewBox="0 0 167 219" aria-hidden="true">${marks(12, 12, 143, 195, 'var(--ink)', 2, 7)}</svg>${print('card', 143, 195)}</div><div class="words"><h3>Slow water</h3><p>Rain and a handpan, for a long evening.</p><b class="ticket">40 min</b></div></section>
    <section class="tile" data-tile="tabs">${print('tabs', 167, 93)}${part.tabs()}</section>
    <section class="tile" data-tile="dial">${print('energy', 167, 93)}${part.dial(u)}</section>
    <section class="tile wide duo" data-tile="number">${part.number()}${print('tempo', 172, 72)}</section>
    <section class="tile wide trio" data-tile="queue">${[['drums', 'Drums'], ['bass', 'Bass'], ['keys', 'Keys']].map(([k, t]) => `<div>${print(k, 114, 84)}${part.wait(k, t)}</div>`).join('')}</section>`;
  const words = (el, T) => T.start.forEach((s, i) => { el.querySelector(`[data-out="s${i}"]`).textContent = s.shape[0]; });
  return { id: 'one', starts: ['start0', 'start1', 'start2'], html, deal, paint, move, words, keep: (T, k) => T.start[+k.at(-1)] };
})();
