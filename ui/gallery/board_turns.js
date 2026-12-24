// The music that a radar, a bloom and a strip show on a page of the gallery, and its clock. The three draw only when they are told to, and an app with a clock tells them in a frame of its own; a page has none, so each gets loop() of the library.
// The clock goes when a hand was there, for some seconds more, and then it stands: at rest nothing moves on the page. Parts that begin together show one music.
import * as radar from './instruments/radar.js';
import * as bloom from './instruments/bloom.js';
import * as strip from './instruments/strip.js';
import { loop, still } from './instruments/frames.js';
import { tone } from './board_sound.js';

const KIND = { radar, bloom, strip }, GOES = 16, LIFE = 1.5, STAGE = 2.6, CALM = 0.5; // s: how long it goes after a hand; the life of a hit; a chord; between two pictures with less motion
const FIRST = 29.45; // s: where it stands at the start, on the way from one chord to the next
// six chords of four voices, each with its bass; MIDI. The voices go one after the other
const CHORDS = [[52, 57, 60, 65], [50, 58, 62, 65], [55, 58, 63, 70], [52, 55, 64, 72], [53, 60, 65, 69], [49, 55, 64, 67]], BASS = [38, 34, 43, 36, 41, 33], LAG = 0.07, GLIDE = 0.42;
// from the middle out: where the dots of a ring are at 0, and how many turns it makes in a second
const RINGS = [[[0.1], 1 / 7], [[0.35, 0.85], 1 / 11], [[0.6], 1 / 9], [[0.05, 0.4], 1 / 15], [[0.24, 0.9], 1 / 21]];
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], round = (n, of) => ((n % of) + of) % of, pitch = step => round(step, 12);
const HELD = 800, musics = new WeakMap(), late = new WeakMap(); // ms

/** The value of voice k at a time, in stages. */
function voice(k, t) {
  const n = Math.floor(t), x = Math.min(1, Math.max(0, (t - n - k * LAG) / GLIDE)), [from, to] = [n - 1, n].map(i => (k < 4 ? CHORDS[round(i, 6)][k] : BASS[round(i, 6)]));
  return from + (to - from) * x * x * (3 - 2 * x);
}
const voices = t => [0, 1, 2, 3].map(k => voice(k, t));
/** The note of a ring: a voice of the chord of now, the inner rings an octave over it. */
const sounds = (ring, time) => CHORDS[round(Math.floor(time / STAGE), 6)][3 - ring % 4] + (ring < 4 ? 12 : 0);

const DATA = {
  radar: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, rings: RINGS.map(([dots, speed]) => dots.map(d => round(d + speed * time, 1))), hits: m.hits, time: m.lived, life: LIFE }),
  bloom: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, turn: time / STAGE, length: 1, stages: 6, lines: 4, low: 47, high: 74, at: voices }),
  strip: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, low: 33, high: 72, notes: [...voices(time / STAGE), voice(4, time / STAGE)], on: step => { const n = round(Math.floor(time / STAGE), 6); return [...CHORDS[n], BASS[n]].some(v => pitch(v) === pitch(step)); }, name: step => NAMES[pitch(step)] + (Math.floor(step / 12) - 1) }),
};

/** One frame of the clock, for all parts of a music. What is over in it: the hits of the dots that passed a mark that is on, and a new chord. */
function pass(m, now) {
  // out of view the picture stands and the time of the hand goes on: a person who comes back later finds it at rest
  const passed = Math.max(0, now - (m.was ?? now)) / 1000, by = Math.min(0.1, passed);
  m.was = now;
  m.lived += passed; // a hit fades in the time of the hand too: with `by` the hits of before went on for 1.5 s in front of a person who came back
  m.hits = m.hits.filter(h => m.lived - h.at < LIFE);
  m.left -= passed;
  if (m.left <= 0) return;
  const from = m.time, to = m.time += by;
  const marks = m.radar && radar.marksOf(m.radar).map(b => b.getAttribute('aria-pressed') === 'true');
  if (marks) RINGS.forEach(([dots, speed], ring) => dots.forEach((d, dot) => {
    const at = Math.floor((d + speed * to) * marks.length + 1e-9);
    if (at === Math.floor((d + speed * from) * marks.length + 1e-9) || !marks[round(at, marks.length)]) return;
    m.hits.push({ ring, dot, at: m.lived });
    if (m.heard.has('radar')) tone(sounds(ring, to), 0.3);
  }));
  if (m.heard.has('bloom') && Math.floor(from / STAGE) !== Math.floor(to / STAGE)) for (const note of CHORDS[round(Math.floor(to / STAGE), 6)]) tone(note, 0.16);
}

/** Parts that show one music. A part that has one keeps it. */
export function begin(parts) {
  const m = { time: FIRST, lived: 0, left: 0, hits: [], heard: new Set(), loops: [], radar: parts.find(p => p.dataset.part === 'radar') };
  for (const part of parts.filter(p => !musics.has(p))) {
    const name = part.dataset.part, kind = KIND[name];
    let shown, asked = true;
    kind.feed(part, () => DATA[name](part, m, still(part) ? Math.floor(m.time / CALM) * CALM : m.time));
    const one = loop(part, now => {
      const was = m.time, calm = still(part);
      if (m.was !== now) pass(m, now);
      const size = `${part.clientWidth} ${part.clientHeight} ${devicePixelRatio} `, next = size + (calm ? `${Math.floor(m.time / CALM)} ${m.hits.length}` : `${m.time} ${m.hits.length ? m.lived : ''}`);
      if (asked || next !== shown) kind.draw(part, m.time * 1000);
      shown = next; asked = false;
      return m.left > 0 || m.hits.length > 0 || was !== m.time;
    });
    m.loops.push(() => { asked = true; one.go(); });
    musics.set(part, m);
  }
}
const all = m => { for (const go of m.loops) go(); };
/** The drawing of a look on a part, now and from now on. It is drawn a second time when a look that holds its colours back has them (esc: 0.7 s): a canvas does not change with them. */
export function wear(part, look) { if (!musics.has(part)) begin([part]); KIND[part.dataset.part].wear(part, look); all(musics.get(part)); clearTimeout(late.get(part)); late.set(part, setTimeout(all, HELD, musics.get(part))); }
/** Let the music of a part go, for some seconds or for as long as the page says (0: it stands). heard: what of it sounds too, when the sound of the page is on. */
export function go(part, seconds = GOES, heard = []) { const m = musics.get(part); if (!m) return; if (m.left <= 0) { m.heard.clear(); m.was = undefined; } m.left = seconds; for (const name of heard) m.heard.add(name); all(m); }
/** What a hand did, from partchange: the music goes, and what was picked sounds. */
export function touched(part, { stage, line, on }) {
  const m = musics.get(part);
  if (!m) return;
  go(part, Math.max(m.left, GOES), [part.dataset.part]);
  if (stage >= 0) for (const [k, note] of CHORDS[stage].entries()) if (line < 0 || line === k) tone(note, line < 0 ? 0.16 : 0.4);
  if (on) tone(sounds(0, m.time), 0.2);
}
