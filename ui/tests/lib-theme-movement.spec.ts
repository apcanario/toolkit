// How doors, compare and file-preview move is of the theme: a trial theme sets the kind, the time and the curve by values alone, in each theme of the base. With no value they move as the base does.
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { bare, open } from './desk-page';

const UI = new URL('../', import.meta.url), read = (file: string) => readFileSync(new URL(file, UI), 'utf8');
const THEMES = readdirSync(new URL('fronts', UI)).filter(n => existsSync(new URL(`fronts/${n}/theme.css`, UI)));
const GREEN = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><path fill="green" d="M0 0h300v200H0z"/></svg>');
const PREVIEW = '<div data-part="file-preview" data-el="file-preview"><div data-el="text"><span data-el="name">may.pdf</span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>';
type Moves = Record<string, [number, string]>; // what moves -> its time and its curve
type Case = { part: string; name: string; html: string; wide: number; act: string; base: string[]; twice?: true; trial: Record<string, string>; moves: Moves };
const BOUNCE = 'cubic-bezier(0.3, 1.6, 0.5, 1)', trial = { '--doors-slide': `flex-grow 700ms ${BOUNCE}, visibility 500ms linear` };
const DOORS = { part: 'doors', name: '--doors-slide', html: bare('doors'), act: 'part.querySelectorAll(\'[aria-expanded="false"]\')[0].click()', twice: true, trial } as const;
const CASES: Case[] = [
  { ...DOORS, wide: 900, base: ['flex-grow', 'visibility'], moves: { 'flex-grow': [700, BOUNCE], visibility: [500, 'linear'] } },
  { ...DOORS, wide: 200, base: ['flex-grow', 'grid-template-rows', 'padding-bottom', 'padding-top', 'visibility'], moves: { 'flex-grow': [700, BOUNCE], visibility: [500, 'linear'] } },
  { part: 'compare', name: '--compare-glide', html: bare('compare'), wide: 600, act: 'part.querySelector(\'[data-el="more"]\').click()', base: ['scale'], trial: { '--compare-glide': 'scale 900ms steps(3)' }, moves: { scale: [900, 'steps(3)'] } },
  { part: 'file-preview', name: '--preview-come', html: PREVIEW, wide: 300, act: `const img = part.querySelector('img'); await new Promise(done => { img.addEventListener('load', done, { once: true }); img.src = '${GREEN}'; })`, base: [], trial: { '--preview-come': `opacity 600ms linear, scale 800ms ${BOUNCE}`, '--preview-from-ink': '0', '--preview-from-size': '.5' }, moves: { opacity: [600, 'linear'], scale: [800, BOUNCE] } },
];
const drawingOf = (part: string) => read(`lib/draw/${part}.css`);
const values = (all: Record<string, string>) => `:root { ${Object.entries(all).map(([name, value]) => `${name}: ${value};`).join(' ')} }`;
/** What of the part itself moves after the act, and not what moves in a button in it. fast: the time and the curve that the theme has for all. */
async function movesOf(page: Page, theme: string, one: Case, own = '', drawing = drawingOf(one.part)) {
  // the values of a theme are for the box of a board, :host; in a page, as in an app, they stand on :root
  const css = ['lib/draw/names.css', `fronts/${theme}/design/tokens.css`, 'lib/draw/button.css'].map(read).join('\n').replace(/:host(?:\(([^)]*)\))?/g, ':root$1') + drawing + read(`fronts/${theme}/theme.css`) + own + ` #host { width: ${one.wide}px }`;
  await open(page, one.html, { css });
  const got = await page.evaluate(async ([name, act]) => {
    const part = document.querySelector<HTMLElement>(`[data-part="${name}"]`)!, frames = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    await Promise.all([...part.querySelectorAll('img')].map(img => img.getAttribute('src') && img.decode().catch(() => 0))); await frames();
    const probe = document.createElement('i'); probe.style.transition = 'opacity var(--a-fast) var(--a-ease)'; document.body.append(probe); const { transitionDuration, transitionTimingFunction } = getComputedStyle(probe);
    await new Function('part', `return (async () => { ${act} })()`)(part);
    const moves: Record<string, [number, string]> = {};
    for (const a of document.getAnimations()) { const { target, pseudoElement } = a.effect as KeyframeEffect; if (target?.closest('[data-part]') !== part) continue; const t = a.effect!.getTiming(); moves[((a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName) + (pseudoElement ?? '')] = [Number(t.duration), t.easing!]; }
    if (!(parseFloat(transitionDuration) > 0)) throw new Error('the theme has no time: its values did not come');
    return { moves, fast: [parseFloat(transitionDuration) * 1000, transitionTimingFunction] as [number, string] };
  }, [one.part, one.act]);
  await page.unrouteAll(); return got;
}
const sorted = (moves: Moves) => Object.keys(moves).sort();

for (const theme of THEMES) test(`${theme}: a trial theme sets the kind, the time and the curve by values alone; with none it is the movement of the base`, async ({ page }) => {
  for (const one of CASES) {
    const say = `${one.part}, ${one.wide} px`, { moves, fast } = await movesOf(page, theme, one);
    expect(sorted(moves), `${say}: the base`).toEqual(one.base);
    for (const [ms, curve] of Object.values(moves)) { expect(ms, `${say}: the time of the base`).toBeCloseTo(one.twice ? Math.min(fast[0] * 2, 400) : fast[0], 3); expect(curve, `${say}: the curve of the base`).toBe(fast[1]); }
    expect((await movesOf(page, theme, one, values(one.trial))).moves, `${say}: the trial`).toEqual(one.moves);
    expect((await movesOf(page, theme, one, values({ [one.name]: 'none' }))).moves, `${say}: none`).toEqual({});
  }
});
test('with less motion nothing moves, whatever the theme says', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); for (const one of CASES) expect((await movesOf(page, 'rcl', one, values(one.trial))).moves, one.part).toEqual({});
});
test('a planted movement that is fixed in the drawing is found: the trial does not reach it', async ({ page }) => {
  for (const one of CASES) {
    const was = drawingOf(one.part), planted = `${was} [data-part="${one.part}"] :is([data-el="door"], [data-el="body"], img) { transition: ${one.base[0] ?? 'opacity'} 333ms ease !important }`;
    expect((await movesOf(page, 'rcl', one, values(one.trial), planted)).moves, `${one.part}, ${one.wide} px`).not.toEqual(one.moves);
  }
});

const TIMED = /(?<![\w-])(?:[\d.]+m?s\b|cubic-bezier\(|steps\(|linear\(|(?:ease(?:-in)?(?:-out)?|linear|step-(?:start|end))(?![\w-]))/; // a time or a curve that is written out; var(--a-ease) is none
const BASE = ['--slide: min(var(--a-fast) * 2, 400ms) var(--a-ease)']; // what the base falls back to in --doors-slide: a theme that sets that name does not meet it
/** What is fixed in a sheet: a movement that is not of a name, a time or a curve in what a name falls back to or in a name of the sheet itself, a shadow that is not a thin sharp ring, a blur. */
function fixed(css: string) {
  const all: string[] = [];
  for (const [, name, said] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?<=[{;\s])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    const value = said.replace(/\s*!important\s*$/, '').trim(), says = `${name}: ${value}`;
    if (value === 'none' || BASE.includes(says)) continue;
    if (name.startsWith('--')) { if (TIMED.test(value)) all.push(says); }
    else if (/^(?:transition|animation)/.test(name)) { if (!/^var\(--[a-z-]+(,.*)?\)$/s.test(value) || TIMED.test(value)) all.push(says); }
    else if (name === 'box-shadow') { if (!/^(?:inset )?0 0 0 [1-4]px \S+$/.test(value)) all.push(says); } // a ring of some px with no blur is a mark, and no shadow
    else if (/^(?:text-shadow|filter|backdrop-filter|scroll-behavior)$/.test(name)) all.push(says);
  }
  if (/@keyframes|@starting-style/.test(css)) all.push('@keyframes or @starting-style');
  return all;
}
const PLANTS = ['transition: opacity 200ms ease', 'transition: var(--own, opacity 200ms)', 'transition: var(--own, opacity var(--a-fast) ease-in)', 'transition: var(--own, opacity var(--a-fast) linear(0, 1.2, 1))', 'transition-duration: .2s', 'transition-timing-function: ease-in-out', 'animation: come 1s', 'animation-iteration-count: 3',
  '--own: opacity 200ms', '--own: opacity var(--a-fast) step-end', '--slide: 400ms ease', 'box-shadow: 0 4px 12px #000', 'box-shadow: 0 0 0 40px #000', 'filter: blur(2px)', 'scroll-behavior: smooth'];
test('no movement, shadow, fade or bounce is fixed in the two sheets of each part; a planted one is found', () => {
  for (const part of ['doors', 'compare', 'file-preview']) {
    const css = read(`lib/${part}.css`) + drawingOf(part); expect(fixed(css), part).toEqual([]);
    for (const plant of PLANTS) expect(fixed(`${css} [data-part="${part}"] { ${plant} }`), `${part}: ${plant}`).toEqual([plant]);
  }
});
