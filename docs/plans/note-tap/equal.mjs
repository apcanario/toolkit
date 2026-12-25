// The same random touches to core.js from before the step NOTE-TAP and to the file of now: which touchmove does noThrow() hold? One finger or two, on, in and beside the place, in each form.
// They must agree in all but one case: the form for a way to the side, a touch-action that has no pinch-zoom, and two fingers down of which one is to the side of where it began.
// There the new file may hold more, never less.
//   VERIFY_CHROMIUM=... node docs/plans/note-tap/equal.mjs [rounds, when not 2000]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../../../', import.meta.url), BEFORE = '7f066370', rounds = +(process.argv[2] ?? 2000);
const files = { old: execFileSync('git', ['show', `${BEFORE}:ui/lib/core.js`], { cwd: root, encoding: 'utf8' }), now: readFileSync(new URL('ui/lib/strokes.js', root), 'utf8') };
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ hasTouch: true });
await page.route('http://equal.test/**', r => { const name = new URL(r.request().url()).pathname.slice(1, -3); return files[name] ? r.fulfill({ contentType: 'text/javascript', body: files[name] }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>equal</title>' }); });
await page.goto('http://equal.test/');
const out = await page.evaluate(async rounds => {
  const libs = [await import('/old.js'), await import('/now.js')];
  let seed = 7; const chance = () => (seed = seed * 48271 % 2147483647) / 2147483647, one = list => list[Math.floor(chance() * list.length)];
  const count = { moves: 0, held: 0, more: 0, differ: [] };
  for (let n = 0; n < rounds; n++) {
    const own = one(['none', 'pan-y', 'pan-y', 'pan-y pinch-zoom', 'auto']), round = one(['auto', 'auto', 'none', 'pan-y', 'manipulation']), side = chance() < .6, anew = chance() < .2, extra = chance() < .3;
    const both = libs.map(({ noThrow }) => {
      const box = document.createElement('div'); box.style.touchAction = round;
      box.innerHTML = `<section><div class="what" style="touch-action: ${own}"><b>in</b></div><i>free</i></section><u>beside</u>`; document.body.append(box);
      noThrow(box.firstChild, '.what', side); noThrow(box.firstChild, '.what', side); if (extra) noThrow(box.firstChild, 'i', !side);
      return box;
    });
    const fingers = new Map(), steps = 3 + Math.floor(chance() * 14); let was = '';
    const tell = (type, id, cancelable) => {
      const all = [...fingers.values()], f = fingers.get(id);
      return both.map((box, k) => {
        const touch = g => new Touch({ identifier: g.id, target: g.at[k], clientX: g.x, clientY: g.y });
        const left = all.filter(g => type !== 'touchend' || g !== f), moved = type === 'touchmove' ? all.filter(g => g.at[k] === f.at[k]) : [f];
        const e = new TouchEvent(type, { bubbles: true, composed: true, cancelable, touches: left.map(touch), targetTouches: left.filter(g => g.at[k] === f.at[k]).map(touch), changedTouches: moved.map(touch) });
        f.at[k].dispatchEvent(e); return e.defaultPrevented;
      });
    };
    for (let s = 0; s < steps; s++) {
      const id = chance() < .6 ? 1 : 2, f = fingers.get(id);
      if (!f) { const spot = one(['.what', 'b', 'i', 'u', 'section']); fingers.set(id, { id, spot, x: 100, y: 100, at: both.map(b => b.querySelector(spot)) }); tell('touchstart', id, true); was += ` down${id}:${spot}`; if (anew) for (const b of both) { const w = b.querySelector('.what'); w.innerHTML = w.innerHTML; } continue; }
      if (chance() < .12) { tell('touchend', id, true); fingers.delete(id); was += ` up${id}`; continue; }
      f.x += one([0, 1, -1, 4, 30, -30]); f.y += one([0, 0, 1, -1, 4, 30, -30]); was += ` ${id}:${f.x},${f.y}`;
      const [a, b] = tell('touchmove', id, chance() < .95), free = (side || extra) && fingers.size > 1 && [own, round].some(v => /^(none|pan[^z]*)$/.test(v)) && [...fingers.values()].some(g => g.at[0] === f.at[0] && Math.abs(g.x - 100) - Math.abs(g.y - 100) > -5);
      count.moves++; count.held += a;
      if (a !== b) if (free && b) count.more++; else count.differ.push(`own ${own}, round ${round}, side ${side}, extra ${extra}: old ${a}, now ${b}:${was}`);
    }
    for (const b of both) b.remove();
  }
  return count;
}, rounds);
await browser.close();
console.log(`${rounds} rounds, ${out.moves} moves, held by both or the old one: ${out.held}; held only now, two fingers to the side with no zoom: ${out.more}; other differences: ${out.differ.length}`);
for (const d of out.differ.slice(0, 5)) console.log(d);
process.exitCode = out.differ.length ? 1 : 0;
