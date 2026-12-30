// Film in its place: a film beside its text. First there is a still picture of the page itself, with a button; the film comes with the tap, in the same place, and nothing is asked of another host before that. The words say so.
// The place has its size from the first moment, with a network and without one.
//   import { fill } from './instruments/film.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { name: 'How to tie it', src: 'https://player.example/embed/42', host: 'Example', page: 'https://player.example/42', still: 'stills/tie.jpg', length: '2:14', ratio: '16 / 9', text: ['…'], steps: ['…'], words });
//   part.addEventListener('partchange', e => { const { phase } = e.detail; … });      play, stop, fail: { why }
import { define, give, named, send, set } from '../core.js';

const PART = 'film', LATE = 15_000; // ms: how long a player may take before the words say that it does not come
const OWN = /\.(mp4|m4v|webm|mov|ogv)$/i;
/** The English words. {name}, {host} and {length} are filled in. */
export const WORDS = {
  play: 'Play', label: 'Play the film: {name}', stop: 'Stop', page: 'Open it at {host}',
  rest: 'Plays from {host}. Nothing loads from there before you tap.', own: 'The film loads when you tap.', waits: 'The film is on its way.', plays: 'It plays from {host}. If nothing shows, open it there.', playsOwn: 'The film plays.',
  offline: 'There is no network. The film plays when it is back. The text is here.', back: 'The network is back. Tap Play.', late: 'The film does not come. Try it again, or open it at {host}.', lateOwn: 'The film does not come. Try it again.',
};
const films = new WeakMap(), playing = new Set(); // part -> { data, words, state, late }
const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) el.dataset[k] = v; el.append(...inside); return el; };
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
const here = () => document.baseURI, addressOf = text => new URL(text, here());
/** Does it come from the page itself? A picture inside the page (data:, blob:) does. */
const isOwn = url => ['data:', 'blob:'].includes(url.protocol) || (url.protocol === 'file:' ? location.protocol === 'file:' : url.origin === location.origin);

/** The film and its text. The same call again with other words, in another language, does not stop a film that plays. */
export function fill(part, data) {
  const was = films.get(part), url = addressOf(data.src), still = data.still && addressOf(data.still);
  if (!['https:', 'http:', 'data:', 'blob:', 'file:'].includes(url.protocol)) throw new Error(`film: "${data.src}" is no address of a film`);
  // the one promise of this part: a still of another host would break it before a person taps
  if (still && !isOwn(still)) throw new Error(`film: the still of "${data.name}" is at ${still.host}. Put a copy of it beside the page: nothing may load from another host before a tap`);
  const page = data.page && addressOf(data.page);
  if (page && !/^https?:|^file:/.test(page.protocol)) throw new Error(`film: "${data.page}" is no address of a page`);
  const same = was && was.data.src === data.src, host = data.host ?? url.hostname.replace(/^www\./, '');
  // the film that goes takes the focus with it, when that was on Stop or in the film
  const had = was && !same && (was.holds || was.state === 'rest') && part.contains(part.getRootNode().activeElement) && !named(part, 'text').contains(part.getRootNode().activeElement);
  if (was && !same) out(part);
  const w = { data, url, page: page?.href, own: isOwn(url) && !data.host, host, words: { ...WORDS, ...data.words }, state: same ? was.state : 'rest', late: 0, holds: same ? was.holds : null };
  if (same) { clearTimeout(was.late); if (was.state === 'waits') wait(part, w); }
  films.set(part, w);
  if (data.lang) part.lang = data.lang;
  const frame = named(part, 'frame');
  frame.style.setProperty('--film-ratio', data.ratio ?? '16 / 9');
  frame.style.setProperty('--film-wide', ratioOf(data.ratio ?? '16 / 9'));
  if (!same || !frame.childElementCount) {
    const button = make('button', { play: '' }, make('i', { sign: '' }), make('span', { word: '' }), make('span', { length: '' }));
    button.type = 'button';
    frame.replaceChildren(...still ? [picture(still.href)] : [], button);
  }
  else if (still?.href !== was.still) { frame.querySelector('[data-still]')?.remove(); if (still) frame.prepend(picture(still.href)); }
  w.still = still?.href;
  const button = frame.querySelector('[data-play]');
  write(button.querySelector('[data-word]'), w.words.play); write(button.querySelector('[data-length]'), data.length ?? '');
  set(button, 'aria-label', [said(w.words.label, { name: data.name }), data.length].filter(Boolean).join(', '));
  write(named(part, 'name'), data.name);
  const ways = named(part, 'ways');
  if (!ways.childElementCount) { const stop = make('button', { stop: '' }); stop.type = 'button'; ways.append(stop, make('a', { page: '' })); }
  const [stop, link] = ways.children;
  write(stop, w.words.stop);
  link.hidden = !page;
  if (page) { link.href = page.href; write(link, said(w.words.page, { host })); }
  w.wrote = data.text !== undefined || !!data.steps;
  if (w.wrote || was?.wrote && !same) named(part, 'text').replaceChildren(...[data.text ?? []].flat().map(t => make('p', {}, t)), ...data.steps ? [make('ol', { steps: '' }, ...data.steps.map(t => make('li', {}, t)))] : []);
  show(part, w);
  if (had) button.focus({ preventScroll: true });
}
const ratioOf = text => { const [w, h = 1] = String(text).split('/').map(Number); if (!(w > 0 && h > 0)) throw new Error(`film: "${text}" is no ratio: write 16 / 9`); return w / h; };
const write = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
function picture(src) {
  const img = make('img', { still: '' });
  img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
  // a still that does not come leaves the place as it is: the button and the name are there
  img.addEventListener('error', () => { img.hidden = true; });
  img.src = src;
  return img;
}
/** The page in line with the state: rest, waits, plays, offline, back, late. */
function show(part, w) {
  const { state, words, own, host } = w, frame = named(part, 'frame'), on = !!w.holds;
  set(part, 'data-state', state);
  frame.querySelector('[data-play]').hidden = on;
  named(part, 'ways').firstElementChild.hidden = !on;
  write(named(part, 'said'), said(own ? { rest: words.own, plays: words.playsOwn, late: words.lateOwn }[state] ?? words[state] : words[state], { host }));
}
const to = (part, w, state) => { w.state = state; show(part, w); };

// ---- the film ----
/** Play it, as a tap on the button does. One film at a time: another one that plays goes back to its still. */
export function play(part) { return start(part, 'app'); }
function start(part, by) {
  const w = films.get(part);
  if (!w || w.holds) return false;
  if (!send(part, { phase: 'play', by }) || films.get(part) !== w) return false;
  if (!navigator.onLine && !['data:', 'blob:', 'file:'].includes(w.url.protocol)) { asked.add(part); to(part, w, 'offline'); send(part, { phase: 'fail', why: 'offline' }); return false; }
  const at = part.getRootNode().activeElement, had = part.contains(at) && !!at.closest('[data-play]');
  for (const other of [...playing]) if (other !== part) { back(other); if (other.isConnected) send(other, { phase: 'stop', by: 'other' }); }
  if (films.get(part) !== w || w.holds) return false;
  const file = OWN.test(w.url.pathname) || w.data.file, film = document.createElement(file ? 'video' : 'iframe');
  film.dataset.film = '';
  if (file) {
    Object.assign(film, { controls: true, autoplay: true, playsInline: true, src: w.url.href });
    film.setAttribute('aria-label', w.data.name);
    film.addEventListener('loadeddata', () => came(part, film), { once: true });
    film.addEventListener('error', () => fail(part, film, 'late'), { once: true });
  } else {
    const url = new URL(w.url);
    // the tap was for the film, so the player begins at once
    if (url.protocol.startsWith('http') && !url.searchParams.has('autoplay')) url.search += `${url.search ? '&' : '?'}autoplay=1`;
    Object.assign(film, { title: w.data.name, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', src: url.href });
    film.addEventListener('load', () => came(part, film), { once: true });
  }
  w.holds = film;
  playing.add(part);
  wait(part, w);
  named(part, 'frame').append(film);
  w.win = film.contentWindow;
  leaves(part);
  to(part, w, 'waits');
  if (had) film.focus({ preventScroll: true });
  return true;
}
function wait(part, w) { clearTimeout(w.late); w.late = setTimeout(() => { if (films.get(part) === w && w.state === 'waits') fail(part, w.holds, 'late'); }, LATE); }
function came(part, film) { const w = films.get(part); if (w?.holds !== film) return; clearTimeout(w.late); to(part, w, 'plays'); }
function fail(part, film, why) {
  const w = films.get(part);
  if (w?.holds !== film) return;
  const had = part.contains(part.getRootNode().activeElement);
  out(part);
  to(part, w, why);
  if (had) named(part, 'frame').querySelector('[data-play]').focus({ preventScroll: true });
  send(part, { phase: 'fail', why });
}
/** The film goes, and with it all that it holds of the other host; the still is there again. */
function out(part) { const w = films.get(part); clearTimeout(w.late); w.holds?.remove(); w.holds = null; w.state = 'rest'; playing.delete(part); }
/** The still again, with the focus on its button when it was on Stop or in the film. */
function back(part) {
  const had = part.contains(part.getRootNode().activeElement);
  out(part); show(part, films.get(part));
  if (had && part.isConnected) named(part, 'frame').querySelector('[data-play]').focus({ preventScroll: true });
}
// A part that leaves the page while its film plays: the browser would load the film again when it comes back, with no tap
const watched = new WeakSet(), away = globalThis.MutationObserver && new MutationObserver(() => { for (const part of [...playing]) { const w = films.get(part); if (!part.isConnected || w.win && w.holds.contentWindow !== w.win) back(part); } });
function leaves(part) { for (let at = part.getRootNode(); at; at = at.host?.getRootNode()) if (!watched.has(at)) { watched.add(at); away.observe(at, { childList: true, subtree: true }); } }
export function stop(part, by = 'app') {
  const w = films.get(part);
  if (!w?.holds || !send(part, { phase: 'stop', by }) || films.get(part) !== w) return false;
  back(part);
  return true;
}
export const state = part => films.get(part)?.state;

// the network that comes back says so on each film that asked for it; it plays nothing by itself
const asked = new Set();
globalThis.addEventListener?.('online', () => { for (const part of asked) { const w = films.get(part); if (w?.state === 'offline') to(part, w, 'back'); } asked.clear(); });

define(PART, {
  sync(part) {
    const data = named(part, 'data');
    give(part, 'role', 'group');
    if (data && !films.has(part) && named(part, 'frame')) fill(part, JSON.parse(data.textContent));
    const name = named(part, 'name');
    if (name?.textContent && !part.hasAttribute('aria-labelledby')) set(part, 'aria-label', name.textContent);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('button');
      if (!b || !films.has(part)) return;
      const by = e.detail ? 'hand' : 'key';
      if (b.dataset.play !== undefined) start(part, by); else if (b.dataset.stop !== undefined) stop(part, by);
    },
  },
});
