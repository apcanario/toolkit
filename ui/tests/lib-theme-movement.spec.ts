// How doors, compare and file-preview move is of the theme: a trial theme sets the kind, the time and the curve by values alone, in each theme of the base. With no value they move as the base does.
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { bare, open } from './desk-page';

const UI = new URL('../', import.meta.url), read = (file: string) => readFileSync(new URL(file, UI), 'utf8');
const THEMES = readdirSync(new URL('fronts', UI)).filter(n => existsSync(new URL(`fronts/${n}/theme.css`, UI)));
const GREEN = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><path fill="green" d="M0 0h300v200H0z"/></svg>');
const PREVIEW = '<div data-part="file-preview" data-el="file-preview"><div data-el="text"><span data-el="name">may.pdf</span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>';
type Moves = Record<string, [number, string]>; // what moves -> its time and its curve
type Case = { part: string; name: string; html: string; wide: number; act: string; base: string[] | ((theme: string) => string[]); /* the time and the curve of the base, when they are not those for all */ of?: string; twice?: true; trial: Record<string, string>; moves: Moves; /* of the base only these are asked for: the rest are colours, with the time for all */ only?: string };
const BOUNCE = 'cubic-bezier(0.3, 1.6, 0.5, 1)', trial = { '--doors-slide': `flex-grow 700ms ${BOUNCE}, visibility 500ms linear` };
const DOORS = { part: 'doors', name: '--doors-slide', html: bare('doors'), act: 'part.querySelectorAll(\'[aria-expanded="false"]\')[0].click()', twice: true, trial } as const;
const CASES: Case[] = [
  { ...DOORS, wide: 900, base: ['flex-grow', 'visibility'], moves: { 'flex-grow': [700, BOUNCE], visibility: [500, 'linear'] } },
  { ...DOORS, wide: 200, base: ['flex-grow', 'grid-template-rows', 'padding-bottom', 'padding-top', 'visibility'], moves: { 'flex-grow': [700, BOUNCE], visibility: [500, 'linear'] } },
  { part: 'compare', name: '--compare-glide', html: bare('compare'), wide: 600, act: 'part.querySelector(\'[data-el="more"]\').click()', base: ['scale'], trial: { '--compare-glide': 'scale 900ms steps(3)' }, moves: { scale: [900, 'steps(3)'] } },
  { part: 'file-preview', name: '--preview-come', html: PREVIEW, wide: 300, act: `const img = part.querySelector('img'); await new Promise(done => { img.addEventListener('load', done, { once: true }); img.src = '${GREEN}'; })`, base: [], trial: { '--preview-come': `opacity 600ms linear, scale 800ms ${BOUNCE}`, '--preview-from-ink': '0', '--preview-from-size': '.5' }, moves: { opacity: [600, 'linear'], scale: [800, BOUNCE] } },
  // AR-22.2
  { part: 'tabs', name: '--tabs-move', html: bare('tabs'), wide: 340, act: 'part.querySelectorAll(\'[data-el="tab"]\')[1].click()', base: theme => ['color', 'scale::after', ...theme === 'portfolio' ? ['background-color'] : []], trial: { '--tabs-move': `scale 700ms ${BOUNCE}` }, moves: { 'scale::after': [700, BOUNCE] } },
  { part: 'switch', name: '--switch-slide', html: bare('switch').split('\n')[0], wide: 340, act: 'part.setAttribute("aria-checked", "false")', only: 'translate::before', base: ['translate::before'], trial: { '--switch-slide': `translate 700ms ${BOUNCE}` }, moves: { 'translate::before': [700, BOUNCE] } },
  { part: 'tiles', name: '--tiles-open', html: bare('tiles').replace(' data-open', '').replace('aria-expanded="true"', 'aria-expanded="false"').replace('aria-labelledby="tile-stove-title"', '$& hidden'), wide: 340, act: 'part.querySelector(\'[data-el="panel"]\').hidden = false; part.querySelector(\'[data-el="place"]\').dataset.open = ""', of: 'var(--a-slide) var(--a-slide-ease)', only: 'grid-template-rows', base: ['grid-template-rows'], trial: { '--tiles-open': 'grid-template-rows 700ms steps(3)' }, moves: { 'grid-template-rows': [700, 'steps(3)'] } },
  { part: 'sheet', name: '--sheet-come', html: bare('sheet'), wide: 340, act: 'part.showModal()', of: 'var(--a-sheet)', base: theme => [theme === 'portfolio' ? 'clip-path' : 'translate', 'opacity::backdrop'], trial: { '--a-sheet-from': '0 40px', '--sheet-come': `translate 700ms ${BOUNCE}, opacity 500ms linear` }, moves: { translate: [700, BOUNCE], 'opacity::backdrop': [500, 'linear'] } },
  { part: 'toast', name: '--toast-come', html: bare('toast'), wide: 340, act: 'part.querySelector("[popover]").showPopover()', of: 'var(--a-note)', base: ['opacity', 'translate'], trial: { '--toast-come': `translate 700ms ${BOUNCE}` }, moves: { translate: [700, BOUNCE] } },
  { part: 'disclosure', name: '--disclosure-open', html: bare('disclosure').split('</details>')[1] + '</details>', wide: 340, act: 'part.open = true', of: 'var(--a-turn) var(--a-ease)', only: 'opacity|rotate::after', base: ['opacity', 'rotate::after'], trial: { '--disclosure-open': 'rotate 700ms steps(3)' }, moves: { 'rotate::after': [700, 'steps(3)'] } },
];
const drawingOf = (part: string) => read(`lib/draw/${part}.css`);
const values = (all: Record<string, string>) => `:root { ${Object.entries(all).map(([name, value]) => `${name}: ${value};`).join(' ')} }`;
/** What of the part itself moves after the act, and not what moves in a button in it. fast: the time and the curve that the theme has for all. */
async function movesOf(page: Page, theme: string, one: Case, own = '', drawing = drawingOf(one.part)) {
  // the values of a theme are for the box of a board, :host; in a page, as in an app, they stand on :root
  const css = ['lib/draw/names.css', `fronts/${theme}/design/tokens.css`, 'lib/draw/button.css'].map(read).join('\n').replace(/:host(?:\(([^)]*)\))?/g, ':root$1') + drawing + read(`fronts/${theme}/theme.css`) + own + ` #host { width: ${one.wide}px }`;
  await open(page, one.html, { css });
  const got = await page.evaluate(async ([name, act, of]) => {
    const part = document.querySelector<HTMLElement>(`[data-part="${name}"]`)!, frames = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    await Promise.all([...part.querySelectorAll('img')].map(img => img.getAttribute('src') && img.decode().catch(() => 0))); await frames();
    const probe = document.createElement('i'); probe.style.transition = `opacity ${of}`; document.body.append(probe); const { transitionDuration, transitionTimingFunction } = getComputedStyle(probe);
    await new Function('part', `return (async () => { ${act} })()`)(part);
    const moves: Record<string, [number, string]> = {};
    for (const a of document.getAnimations()) { const { target, pseudoElement } = a.effect as KeyframeEffect; if (target?.closest('[data-part]') !== part) continue; const t = a.effect!.getTiming(); moves[((a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName) + (pseudoElement ?? '')] = [Number(t.duration), t.easing!]; }
    if (!(parseFloat(transitionDuration) > 0)) throw new Error('the theme has no time: its values did not come');
    return { moves, fast: [parseFloat(transitionDuration) * 1000, transitionTimingFunction] as [number, string] };
  }, [one.part, one.act, one.of ?? 'var(--a-fast) var(--a-ease)']);
  await page.unrouteAll(); return got;
}
const baseOf = (one: Case, theme: string) => typeof one.base === 'function' ? one.base(theme) : one.base, sorted = (moves: Moves) => Object.keys(moves).sort();

for (const theme of THEMES) test(`${theme}: a trial theme sets the kind, the time and the curve by values alone; with none it is the movement of the base`, async ({ page }) => {
  for (const one of CASES) {
    const say = `${one.part}, ${one.wide} px`, { moves: all, fast } = await movesOf(page, theme, one), moves = Object.fromEntries(Object.entries(all).filter(([name]) => !one.only || one.only.split('|').includes(name)));
    expect(sorted(moves), `${say}: the base`).toEqual([...baseOf(one, theme)].sort());
    for (const [ms, curve] of Object.values(moves)) { expect(ms, `${say}: the time of the base`).toBeCloseTo(one.twice ? Math.min(fast[0] * 2, 400) : fast[0], 3); expect(curve, `${say}: the curve of the base`).toBe(fast[1]); }
    expect((await movesOf(page, theme, one, values(one.trial))).moves, `${say}: the trial`).toEqual(one.moves);
    expect((await movesOf(page, theme, one, values({ [one.name]: 'none' }))).moves, `${say}: none`).toEqual({});
  }
});
test('with less motion nothing moves, whatever the theme says', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); for (const one of CASES) expect((await movesOf(page, 'rcl', one, values(one.trial))).moves, one.part).toEqual({});
});
/** Where the movement of a part of AR-22.2 stands, so a fixed one is planted there. */
const PLANTED: Record<string, string> = { tabs: ' [data-part="tabs"] [data-el="tab"]::after { transition: scale 333ms ease !important }', switch: ' [data-part="switch"]::before { transition: translate 333ms ease !important }', tiles: ' [data-part="tiles"] [data-el="place"] { transition: grid-template-rows 333ms ease !important }', sheet: ' [data-part="sheet"] { transition: translate 333ms ease !important }', toast: ' [data-part="toast"] [data-el="note"] { transition: translate 333ms ease !important }', disclosure: ' [data-part="disclosure"] [data-el="summary"]::after { transition: rotate 333ms ease !important }' };
test('a planted movement that is fixed in the drawing is found: the trial does not reach it', async ({ page }) => {
  for (const one of CASES) {
    const was = drawingOf(one.part), planted = `${was} [data-part="${one.part}"] :is([data-el="door"], [data-el="body"], img) { transition: ${baseOf(one, 'rcl')[0] ?? 'opacity'} 333ms ease !important }${PLANTED[one.part] ?? ''}`;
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
    else if (name === 'box-shadow') { if (!/^var\(--a-[a-z-]+\)$/.test(value) /* the name of a theme */ && !/^(?:inset )?0 0 0 [1-4]px \S+$/.test(value)) all.push(says); } // a ring of some px with no blur is a mark, and no shadow
    else if (/^(?:text-shadow|filter|backdrop-filter|scroll-behavior)$/.test(name)) all.push(says);
  }
  if (/@keyframes|@starting-style/.test(css)) all.push('@keyframes or @starting-style');
  return all;
}
const PLANTS = ['transition: opacity 200ms ease', 'transition: var(--own, opacity 200ms)', 'transition: var(--own, opacity var(--a-fast) ease-in)', 'transition: var(--own, opacity var(--a-fast) linear(0, 1.2, 1))', 'transition-duration: .2s', 'transition-timing-function: ease-in-out', 'animation: come 1s', 'animation-iteration-count: 3',
  '--own: opacity 200ms', '--own: opacity var(--a-fast) step-end', '--slide: 400ms ease', 'box-shadow: 0 4px 12px #000', 'box-shadow: 0 0 0 40px #000', 'filter: blur(2px)', 'scroll-behavior: smooth'];
test('no movement, shadow, fade or bounce is fixed in the two sheets of each part; a planted one is found', () => {
  // what comes from nothing needs @starting-style: there it says from where, in names, and no time. None has a @keyframes
  const BEGINS = ['sheet', 'toast', 'disclosure'], asked = (part: string, css: string) => { if (BEGINS.includes(part)) expect(css, part).not.toContain('@keyframes'); return fixed(css).filter(f => !BEGINS.includes(part) || f !== '@keyframes or @starting-style'); };
  for (const part of ['doors', 'compare', 'file-preview', 'tabs', 'choice', 'disclosure', 'row', 'switch', 'tiles', 'gallery', 'sheet', 'toast', 'alert', 'danger']) {
    const css = (existsSync(new URL(`lib/${part}.css`, UI)) ? read(`lib/${part}.css`) : '') + drawingOf(part); expect(asked(part, css), part).toEqual([]);
    for (const plant of PLANTS) expect(asked(part, `${css} [data-part="${part}"] { ${plant} }`), `${part}: ${plant}`).toEqual([plant]);
  }
});
