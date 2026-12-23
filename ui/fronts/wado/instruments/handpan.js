// wado: a step. The foot comes down hard on its place, the line from the place before runs to it, and the foot stays on the floor in ink until the next steps are done.
const moves = new WeakMap(), before = new WeakMap(), STAY = 2200;
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
const middle = (field, box) => { const r = field.getBoundingClientRect(); return [(r.x + r.width / 2 - box.x) / box.width * 100, (r.y + r.height / 2 - box.y) / box.height * 100].map(v => v.toFixed(1)); };
export const look = {
  hit(field, note, still) {
    if (note.by === 'app') return;
    const part = field.closest('[data-part]'), foot = field.querySelector('.tread'), name = field.querySelector('.call'), way = part.querySelector('.way'), box = way.ownerSVGElement.getBoundingClientRect(), from = before.get(part);
    before.set(part, field);
    const red = 'var(--accent)', ink = 'var(--text-primary)', big = 1.5 + 0.6 * note.strength;
    run(foot, still ? [{ opacity: 1, color: red }, { opacity: 1, color: red, offset: 0.4 }, { opacity: 0, color: ink }]
      : [{ opacity: 0, color: red, transform: `scale(${big})`, easing: 'cubic-bezier(.5, 0, 1, .6)' }, { opacity: 1, color: red, transform: 'scale(.9)', offset: 0.035 }, { opacity: 1, color: red, transform: 'none', offset: 0.09 }, { opacity: 1, color: red, transform: 'none', offset: 0.36 }, { opacity: 1, color: ink, transform: 'none', offset: 0.5 }, { opacity: 0, color: ink, transform: 'none' }], { duration: STAY });
    run(name, [{ color: 'var(--on-accent)' }, { color: 'var(--on-accent)', offset: 0.36 }, { color: 'var(--surface-bg)', offset: 0.5 }, { color: 'var(--surface-bg)', offset: 0.8 }, { }], { duration: STAY });
    // the floor answers: the light of the red goes out round the foot
    if (!still) { const ring = field.appendChild(document.createElement('i')), gone = () => ring.remove(); ring.style.cssText = 'position:absolute;inset:0;border-radius:50%;border:3px solid var(--accent-ink)'; ring.animate([{ transform: 'scale(.8)', opacity: 0.9 }, { transform: `scale(${1.5 + note.strength})`, opacity: 0 }], { duration: 460, easing: 'ease-out' }).finished.then(gone, gone); }
    if (!from || from === field || !part.contains(from)) return;
    const [x0, y0] = middle(from, box), [x1, y1] = middle(field, box);
    way.setAttribute('d', `M${x0} ${y0}L${x1} ${y1}`);
    way.setAttribute('pathLength', '1');
    run(way, still ? [{ opacity: 1 }, { opacity: 0 }] : [{ strokeDasharray: '0 2', opacity: 1, easing: 'ease-out' }, { strokeDasharray: '1 2', opacity: 1, offset: 0.12 }, { strokeDasharray: '1 2', opacity: 1, offset: 0.45 }, { strokeDasharray: '1 2', opacity: 0 }], { duration: STAY * 0.7, fill: 'forwards' });
    if (still) moves.get(way).finished.then(() => way.setAttribute('d', ''), () => {});
  },
};
