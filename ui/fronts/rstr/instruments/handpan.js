// rstr: the poster, on a canvas. Flat inks, no fade: what gets weaker gets thinner. The place and the size of a disc are those of the live field.
const INKS = ['disk', 'second', 'middle', 'type', 'sheet'], TAU = Math.PI * 2, SHOW = 520;
/** How many times the poster was printed: each hit of a hand is a print. */
const printed = new WeakMap();
export const look = {
  hit(field, note) { const part = field.closest('[data-part]'); if (note.by !== 'app') printed.set(part, (printed.get(part) ?? 0) + 1); },
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 40) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const disc = (x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    for (const f of fields) {
      const b = f.el.getBoundingClientRect(), x = b.x + b.width / 2 - box.x, y = b.y + b.height / 2 - box.y, r = b.width / 2, mid = f.el.hasAttribute('data-centre'), own = mid ? c.middle : c.disk;
      const age = f.note && f.level ? Math.max(0, now - f.note.time) / SHOW : 1, v = age < 1 ? (1 - age) ** 2 : 0, app = f.note?.by === 'app';
      // out of register: the second ink is a little beside the first, away from the hand, and comes back under it
      if (v > 0 && !app) {
        const a = f.note.at.x || f.note.at.y ? Math.atan2(-f.note.at.y, -f.note.at.x) : TAU / 8, off = (3 + 4 * f.note.strength) * (still ? 0.8 : v);
        disc(x + Math.cos(a) * off, y + Math.sin(a) * off, r, mid && own === c.second ? c.type : c.second);
      }
      disc(x, y, r, own);
      if (v > 0.02) { g.strokeStyle = app ? own : mid && own === c.second ? c.type : c.second; g.lineWidth = Math.max(0.6, 1.8 * v); g.beginPath(); g.arc(x, y, r + 6, 0, TAU); g.stroke(); }
      if (f.down) { g.strokeStyle = c.sheet; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r - 4.5, 0, TAU); g.stroke(); }
    }
    // the satellite of the large disc, and the marks of the printer
    const mid = fields.find(f => f.el.hasAttribute('data-centre'))?.el.getBoundingClientRect();
    if (mid) disc(mid.x + mid.width * 0.86 - box.x, mid.y + mid.height * 0.14 - box.y, mid.width * 0.075, c.disk);
    g.strokeStyle = c.type; g.lineWidth = 1;
    for (const [x, y, dx, dy] of [[10.5, H - 10.5, 1, -1], [W - 10.5, H - 10.5, -1, -1], [W - 10.5, 10.5, -1, 1]]) { g.beginPath(); g.moveTo(x + dx * 9, y); g.lineTo(x, y); g.lineTo(x, y + dy * 9); g.stroke(); }
    g.fillStyle = c.type; g.fillRect(14, 39, W - 28, 1.5);
    if (W < 270) return; // no room beside the title
    // the small data line of a poster: a word over what it says. It is of what one plays: the lowest field, the highest one, and the number of the print
    const said = f => f?.el.textContent.replace(/\s+/g, '') ?? '';
    g.fillStyle = c.type; g.font = `400 10px ${style.getPropertyValue('--caption')}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    for (const [i, [word, value]] of [['Low', said(fields[0])], ['High', said(fields.at(-1))], ['Edition', String((printed.get(part) ?? 0) + 1).padStart(2, '0')]].entries()) { const x = W - 158 + 46 * i; g.fillText(word, x, 21); g.fillText(value, x, 34); }
  },
};
