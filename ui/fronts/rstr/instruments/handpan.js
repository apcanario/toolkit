// rstr: the poster, on a canvas. Two inks and a third where they cross, all flat. The place and the size of a disc are those of the live field: what one sees is what one hits.
const INKS = ['disk', 'second', 'cross', 'middle', 'on-middle'], TAU = Math.PI * 2;
const disc = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };

/** How many times the poster was printed: each hit of a hand is a print. */
const printed = new WeakMap();
export const look = {
  hit(field, note) { const part = field.closest('[data-part]'); if (note.by !== 'app') printed.set(part, (printed.get(part) ?? 0) + 1); },
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(box.width * k), h = Math.round(box.height * k), g = canvas.getContext('2d');
    if (!w) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, box.width, box.height);
    const style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()])), W = box.width, pitch = W * 0.052;
    const at = fields.map(f => { const r = f.el.getBoundingClientRect(); return { ...f, x: r.x + r.width / 2 - box.x, y: r.y + r.height / 2 - box.y, r: r.width / 2, mid: f.el.hasAttribute('data-centre') }; });
    const fill = (colour, list, draw) => { g.fillStyle = colour; g.beginPath(); list.forEach(draw); g.fill(); };
    // the first ink. A disc that is held is pressed: it is smaller by a tenth
    const whole = f => disc(g, f.x, f.y, f.r * (f.down && !still ? 0.9 : 1));
    fill(c.disk, at.filter(f => !f.mid), whole);
    const mids = at.filter(f => f.mid);
    fill(c.middle, mids, whole);
    // the satellite of the large disc
    fill(c.disk, mids, f => disc(g, f.x + f.r * 0.72, f.y - f.r * 0.72, f.r * 0.24));
    // the last note is the loud one: each note after it makes the rings of a note thinner, and three notes have rings
    const last = at.filter(f => f.level > 0).sort((a, b) => b.note.time - a.note.time).slice(0, 3);
    const rings = only => {
      for (const [older, f] of last.entries()) {
        const { note } = f, off = note.by === 'hand' ? f.r * 0.5 : 0, own = note.by === 'app', age = (now - note.time) / 1000, share = f.level / note.strength * Math.max(0.12, 0.62 ** older), x = f.x + note.at.x * off, y = f.y + note.at.y * off; // a slide enters at the edge of a disc: its rings are from the centre
        // a hard hit has more rings; they go out fast and then slowly. Less motion: they stand, and get thin
        const count = own ? 2 : Math.round(3 + 5 * note.strength), front = still ? f.r + count * pitch * 0.8 : f.r * 0.5 + W * 0.44 * (1 - Math.exp(-3.2 * age));
        for (let i = 0; i < count; i++) {
          const r = front - i * pitch, line = pitch * (own ? 0.2 : 0.74) * share * (1 - i / count * 0.7);
          if (r <= 1 || line < 0.35) continue;
          g.lineWidth = line; g.strokeStyle = only ?? (own ? c.disk : c.second);
          g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
        }
      }
    };
    // the small data line of a poster: a word over what it says. It is of what one plays: the lowest field, the highest one, and the number of the print
    const said = f => f?.el.textContent.replace(/\s+/g, '') ?? '', square = box.height < W * 1.1, size = Math.max(9.5, W * 0.031), left = W * (square ? 0.045 : 0.06);
    const lines = [['Low', said(fields[0])], ['High', said(fields.at(-1))], ['Edition', String((printed.get(part) ?? 0) + 1).padStart(2, '0')]];
    g.fillStyle = style.getPropertyValue('--type').trim(); g.font = `400 ${size}px ${style.getPropertyValue('--caption')}`; g.textBaseline = 'alphabetic';
    if (square) for (const [i, [word, value]] of [lines[0], lines[2]].entries()) { g.textAlign = i ? 'right' : 'left'; g.fillText(word, i ? W - left : left, box.height - left - size * 1.3); g.fillText(value, i ? W - left : left, box.height - left); }
    else { g.textAlign = 'left'; for (const [i, [word, value]] of lines.entries()) { const x = left + (W - 2 * left) * i / 3, y = box.height - W; g.fillText(word, x, y - size * 1.95); g.fillText(value, x, y - size * 0.75); } }
    if (!last.length) return;
    // the graphic has its box, the square at the foot, and the words have theirs
    g.save(); g.beginPath(); g.rect(0, box.height - W, W, W); g.clip();
    rings();
    // where an ink lies on a disc there is the third colour
    for (const [list, colour] of [[at.filter(f => !f.mid), c.cross], [mids, c['on-middle']]]) { g.save(); g.beginPath(); list.forEach(whole); g.clip(); rings(colour); g.restore(); }
    g.restore();
    // the name of a note stands on its own ink
    const core = f => disc(g, f.x, f.y, f.r * 0.46);
    fill(c.disk, at.filter(f => !f.mid), core); fill(c.middle, mids, core);
  },
};
