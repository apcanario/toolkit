// The effects of a kit as CSS: depth, shadow, 3D, surface, two colours, an edge that glows, and how it moves. All of it is in look.css; only the tilt needs tilt.js, and without it a kit is whole.
// The rule that keeps words readable: what lies under words goes the way of the ground and never the way of the ink. A gloss on a red plate with white words makes the plate darker, on a white one with black words lighter.
// Where it goes: build.py has put a mark in each layer that paints a button or a tile. With an effect the mark becomes a variable in front of what the look draws there: the look keeps its own.
import { LOOKS } from './kit.js';

/** Is there an effect that needs the marks? */
export const effective = kit => kit.depth !== 'flat' || kit.shadow !== 'none' || kit.tilt > 0 || kit.lean > 0 || kit.thick > 0 || kit.surface !== 'matt' || kit.blend !== 'none' || kit.edge > 0;
/** The CSS of a look with its marks taken away, or made variables. */
export const unmark = (css, on) => css.replace(/«([bt])([is])(:none)?»/g, (_, kind, layer, none) => on ? `var(--fx-${kind}${layer})${none ? '' : ', '}` : none ? ' none' : '');

const NO_SHADOW = '0 0 transparent', NO_LAYER = 'linear-gradient(transparent, transparent)';
/** Where the light comes from, 0 to 7: over, then with the clock. What it throws goes the other way. */
const away = light => { const a = light * Math.PI / 4; return [-Math.sin(a), Math.cos(a)].map(v => Math.round(v * 100) / 100); };
const px = v => `${Math.round(v * 10) / 10}px`;
// White where the ink is dark, black where the ink is light, and nothing in the other case. A button has its ink at hand (currentColor, in each state). A tile holds words of more than one colour, so it asks its own ink and that of the look, and where the two differ nothing is laid on it.
const lift = a => `oklch(from currentColor 1 0 0 / calc(${a} * clamp(0, (.62 - l) * 99, 1)))`, sink = a => `oklch(from currentColor 0 0 0 / calc(${a} * clamp(0, (l - .62) * 99, 1)))`;
const day = a => `oklch(from color-mix(in oklab, currentColor, var(--fx-ink)) 1 0 0 / calc(${a} * clamp(0, (.44 - l) * 99, 1)))`, night = a => `oklch(from color-mix(in oklab, currentColor, var(--fx-ink)) 0 0 0 / calc(${a} * clamp(0, (l - .74) * 99, 1)))`;
const grain = v => encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${v} 0 0 0 0 ${v} 0 0 0 0 ${v} 0 0 0 .3 -.09"/></filter><rect width="160" height="160" filter="url(#g)"/></svg>`);

/** What lies on a plate, under its words: [for a button, for a tile]. */
const SURFACES = {
  matt: ['', ''],
  gloss: [`linear-gradient(${lift(.6)}, ${lift(.22)} 48%, transparent 50%), linear-gradient(transparent 50%, ${sink(.26)} 52%, ${sink(.1)})`, `linear-gradient(165deg, ${day(.5)}, transparent 42%), linear-gradient(345deg, ${night(.35)}, transparent 55%)`],
  glass: [`linear-gradient(120deg, ${lift(.55)}, transparent 32% 62%, ${lift(.35)}), linear-gradient(120deg, transparent, ${sink(.22)} 40%, transparent 70%)`, `linear-gradient(120deg, ${day(.6)}, transparent 26% 52%, ${day(.32)} 53%, transparent 70%), linear-gradient(120deg, transparent 10%, ${night(.3)} 45%, transparent 75%)`],
  metal: [`linear-gradient(100deg, ${lift(.1)}, ${lift(.55)} 18%, ${lift(.08)} 34%, ${lift(.6)} 52%, ${lift(.12)} 74%, ${lift(.45)}), linear-gradient(100deg, transparent, ${sink(.28)} 18%, transparent 34%, ${sink(.32)} 52%, transparent 74%, ${sink(.22)})`, `repeating-linear-gradient(90deg, ${day(.1)} 0 1px, transparent 1px 3px), linear-gradient(100deg, transparent, ${day(.45)} 22%, transparent 40%, ${day(.4)} 66%, transparent), linear-gradient(100deg, transparent, ${night(.35)} 22%, transparent 40%, ${night(.3)} 66%, transparent)`],
  paper: ['', `url("data:image/svg+xml,${grain(.5)}")`],
  lines: [`repeating-linear-gradient(${lift(.3)} 0 1px, transparent 1px 3px), repeating-linear-gradient(${sink(.22)} 0 1px, transparent 1px 3px)`, `repeating-linear-gradient(${day(.35)} 0 1px, transparent 1px 4px), repeating-linear-gradient(${night(.4)} 0 1px, transparent 1px 4px)`],
};

/** The CSS of the effects of a kit; '' when it has none. `look` is the look as build.py collected it, `round` the corner of its tile. */
export function effects(kit, look) {
  const corner = kit.look !== 'starter' && kit.corner !== (LOOKS[kit.look].corner ?? 0) ? kit.corner : null, plates = look.plates, out = [];
  const cell = 'div:where([data-cell])', named = ([list, pseudo]) => `${list.map(c => `.${c}`).join('')}${pseudo}`, all = kind => plates[kind].filter(p => p[0].length).map(named);
  if (corner !== null) {
    // a round button stays round, and a tile has the corner two steps larger than what lies in it
    const some = plates.button.filter(([, , r]) => r < 999).map(named);
    if (some.length) out.push(`${some.map(s => `${cell} ${s}${s.includes('::') ? '' : ':not(#x)'}`).join(', ')} { border-radius: ${corner}px; }`);
  }
  if (kit.size !== 100) out.push(`[data-cell] { zoom: ${kit.size / 100}; }`);
  const tile = corner !== null ? Math.round(corner * 1.25) : kit.look === 'starter' ? Math.max(kit.corner, 0) : plates.round;
  const role = name => `var(--${look.roles[name]})`;
  if (!effective(kit)) { if (corner !== null) out.push(roundTiles(tile)); return out.join('\n'); }

  const [x, y] = away(kit.light), h = kit.height, s = kit.strength, main = role('accent'), ink = role('text');
  const cast = [], inner = [], down = [], tileCast = [], tileInner = [];
  if (kit.thick) { cast.push(`0 ${px(kit.thick)} 0 var(--fx-side)`); down.push('0 1px 0 var(--fx-side)'); tileCast.push(`0 ${px(kit.thick)} 0 var(--fx-side)`); }
  const over = kit.thick;                                            // a shadow begins under the side of a thick plate
  if (kit.depth === 'raised') {
    inner.push(`inset ${px(-x * h * .35)} ${px(-y * h * .35)} ${px(h * .4)} rgb(255 255 255 / .55)`, `inset ${px(x * h * .35)} ${px(y * h * .35)} ${px(h * .4)} rgb(0 0 0 / .22)`);
    cast.push(`${px(x * h * .6)} ${px(y * h * .6 + over)} ${px(h * 1.3)} rgb(0 0 0 / .28)`);
    down.push(`inset ${px(x * h * .4)} ${px(y * h * .4)} ${px(h * .7)} rgb(0 0 0 / .3)`);
    tileCast.push(`${px(x * h)} ${px(y * h + over)} ${px(h * 2.4)} rgb(0 0 0 / .22)`); tileInner.push(`inset ${px(-x * 1.5)} ${px(-y * 1.5)} 2px rgb(255 255 255 / .6)`, `inset ${px(x * 1.5)} ${px(y * 1.5)} 2px rgb(0 0 0 / .18)`);
  }
  if (kit.depth === 'pressed') {
    // the light falls on the far edge of a hole
    inner.push(`inset ${px(x * h * .5)} ${px(y * h * .5)} ${px(h)} rgb(0 0 0 / .3)`, `inset ${px(-x * h * .3)} ${px(-y * h * .3)} ${px(h * .5)} rgb(255 255 255 / .35)`);
    down.push(`inset ${px(x * h * .8)} ${px(y * h * .8)} ${px(h * 1.4)} rgb(0 0 0 / .42)`);
    tileInner.push(`inset ${px(x * h * .9)} ${px(y * h * .9)} ${px(h * 1.8)} rgb(0 0 0 / .15)`, `inset ${px(-x * h * .4)} ${px(-y * h * .4)} ${px(h * .6)} rgb(255 255 255 / .4)`);
  }
  if (kit.depth === 'floating') {
    cast.push(`${px(x * h * 1.1)} ${px(y * h * 1.1 + over)} ${px(h * 2)} rgb(0 0 0 / .26)`, `${px(x * h * .3)} ${px(y * h * .3 + over)} ${px(h * .5)} rgb(0 0 0 / .16)`);
    down.push(`${px(x * h * .3)} ${px(y * h * .3)} ${px(h * .6)} rgb(0 0 0 / .3)`);
    tileCast.push(`${px(x * h * 2.6)} ${px(y * h * 2.6 + over)} ${px(h * 4.5)} rgb(0 0 0 / .26)`, `${px(x * h * .5)} ${px(y * h * .5 + over)} ${px(h)} rgb(0 0 0 / .14)`);
  }
  const steps = Math.round(2 + s * .8);
  const throws = {
    none: () => [],
    soft: by => [`${px(x * s * by)} ${px(y * s * by + over)} ${px(s * 2.6 * by)} rgb(0 0 0 / ${(.14 + s * .022).toFixed(2)})`],
    hard: by => [`${px(x * s * .8 * by)} ${px(y * s * .8 * by + over)} 0 ${ink}`],
    long: by => Array.from({ length: steps }, (_, i) => `${px(x * (i + 1) * 2 * by)} ${px(y * (i + 1) * 2 * by + over)} 0 color-mix(in srgb, color-mix(in srgb, ${main} 55%, ${ink}) ${Math.round(62 - 34 * i / steps)}%, transparent)`),
    coloured: by => [`${px(x * s * .9 * by)} ${px(y * s * .9 * by + over)} ${px(s * 2.4 * by)} color-mix(in srgb, ${main} ${40 + s * 4}%, transparent)`],
    // light is lighter than the thing that it comes from: a dark colour round a dark button is dirt
    glow: by => [`0 0 ${px(s * 1.3 * by * by)} color-mix(in srgb, color-mix(in oklab, ${main}, white 45%) ${40 + s * 4}%, transparent)`, `0 0 ${px(s * 3.4 * by * by)} color-mix(in srgb, color-mix(in oklab, ${main}, white 55%) ${24 + s * 3}%, transparent)`],
  }[kit.shadow];
  cast.push(...throws(.7)); tileCast.push(...throws(1.5));
  if (kit.edge) { const ring = by => [`0 0 0 1px ${main}`, `0 0 ${px(2 + kit.edge * by)} color-mix(in srgb, ${main} ${45 + kit.edge * 5}%, transparent)`]; cast.push(...ring(1)); down.push(...ring(1)); tileCast.push(...ring(2)); }

  const [button, page] = SURFACES[kit.surface], angle = kit.angle * 45;
  // two colours: only the hue of what lies under it changes (color), and the luminance stays where the look has it
  const two = kit.blend === 'two' ? a => `linear-gradient(${angle}deg, color-mix(in srgb, ${main} ${a}%, transparent), color-mix(in srgb, #${kit.second} ${a}%, transparent))` : null;
  // the mixing of the browser holds a brightness that is not quite the luminance: a little of the ground goes over it
  const even = `linear-gradient(${lift(.16)}, ${lift(.16)}), linear-gradient(${sink(.16)}, ${sink(.16)})`, evenPage = `linear-gradient(${day(.16)}, ${day(.16)}), linear-gradient(${night(.16)}, ${night(.16)})`;
  const layers = (surface, blend) => [surface, blend].filter(Boolean).join(', ') || NO_LAYER;
  const list = (...of) => of.flat().join(', ') || NO_SHADOW;
  const levelled = (surface, level) => two ? [surface, level].filter(Boolean).join(', ') : surface;
  const count = text => { let depth = 0, n = 1; for (const c of text) { if (c === '(') depth++; else if (c === ')') depth--; else if (c === ',' && !depth) n++; } return n; };
  const mode = surface => two ? `${[...Array(surface ? count(surface) : 0).fill('normal'), 'color', ...Array(6).fill('normal')].join(', ')}` : null;

  out.push(`[data-cell] {
  --fx-ink: ${ink};
  --fx-side: color-mix(in srgb, ${ink} 62%, ${role('ground')});
  --fx-bs: ${list(inner, cast)};
  --fx-down: ${list(down)};
  --fx-ts: ${list(tileInner)};
  --fx-bi: ${layers('', two?.(32))}; --fx-ti: ${layers('', two?.(34))};${two ? ` --fx-bm: ${mode('')}; --fx-tm: ${mode('')};` : ''}
  box-shadow: ${list(tileCast)};
}`);
  // a browser that does not know how to make a colour from another one has no surface, and all the rest
  if (kit.surface !== 'matt' || two) out.push(`@supports (color: oklch(from red l c h)) { [data-cell] { --fx-bi: ${layers(levelled(button, even), two?.(32))}; --fx-ti: ${layers(levelled(page, evenPage), two?.(34))};${two ? ` --fx-bm: ${mode(levelled(button, even))}; --fx-tm: ${mode(levelled(page, evenPage))};` : ''} } }`);
  if (two) out.push(`${all('button').map(s => `${cell} ${s}`).join(', ') || '.none'} { background-blend-mode: var(--fx-bm); }\n${[...all('tile').map(s => `${cell} > ${s}`), ...placed(look)].join(', ') || '.none'} { background-blend-mode: var(--fx-tm); }`);
  // at night the grain is black, and the two colours are weaker and not on a button, so that the ground does not come nearer to the words
  if (kit.surface === 'paper' || two) out.push(`@supports (color: oklch(from red l c h)) { [data-mode="dark"] [data-cell] {${two ? ` --fx-bi: ${layers(button, '')}; --fx-bm: normal;` : ''} --fx-ti: ${layers(levelled(kit.surface === 'paper' ? `url("data:image/svg+xml,${grain(0)}")` : page, evenPage), two?.(20))}; } }`);
  // a switch is known by its edge, and a glow round it would take that away
  out.push(`[data-cell] [role="switch"] { --fx-bs: ${list(inner)}; }
[data-cell] button:active { --fx-bs: var(--fx-down); }
[data-cell] button:focus-visible { --fx-bs: ${list(inner)}; }
[data-cell] :is(button:disabled, [aria-disabled="true"]) { --fx-bs: ${NO_SHADOW}; --fx-bi: ${NO_LAYER}; }`);
  // a plate goes down as far as it stands up. A button with no plate of its own stays: its word would go over what is drawn beside it
  const own = plates.button.filter(p => p[0].length).map(([list]) => `.${list.join('.')}`).join(', ') || '.none';
  if (kit.thick || kit.depth === 'floating' || kit.depth === 'raised') out.push(`[data-cell]:not([data-played]) button:is(${own}):active:not(:disabled) { translate: 0 ${px(kit.thick ? kit.thick - 1 : kit.depth === 'floating' ? 2 : 1)}; }`);
  if (kit.motion !== 'still') out.push(`[data-cell]:not([data-played]) button { transition: translate ${{ own: '90ms', springy: '320ms cubic-bezier(.3, 2.2, .5, 1)', slow: '260ms' }[kit.motion]}; }`);
  if (kit.lean || kit.tilt) {
    const lean = kit.lean * 1.4;
    // the dial and the number lean with the others. What a finger plays on stays straight: its places are measured
    if (kit.lean) out.push(`[data-cell]:is([data-cell="dial"], [data-cell="number-drag"], [data-cell="fader"], [data-cell="queued-switch"]) { transform: perspective(720px) rotateX(${px(lean * .45).replace('px', 'deg')}) rotateY(${px(-lean).replace('px', 'deg')}); }`);
    out.push(`[data-cell]:not([data-played]) { transform: perspective(720px) rotateX(calc(${px(lean * .45).replace('px', 'deg')} + var(--tilt-x, 0) * 1deg)) rotateY(calc(${px(-lean).replace('px', 'deg')} + var(--tilt-y, 0) * 1deg)); }`);
    if (kit.tilt) out.push(`[data-cell]:not([data-played]) { --tilt: ${kit.tilt}; transition: transform ${kit.motion === 'springy' ? '.5s cubic-bezier(.3, 1.8, .5, 1)' : kit.motion === 'still' ? '0s' : '.18s ease-out'}; }\n[data-cell][data-tilting] { transition: none; }`);
  }
  out.push(roundTiles(tile));
  out.push('@media (prefers-reduced-motion: reduce) { [data-cell][data-cell] { transform: none; transition: none; } [data-cell]:not([data-played]) button { translate: none !important; transition: none; } }');
  return out.join('\n');
}
/** The tile of a part that the base draws has no class: it is the place that the kit puts round it. */
const placed = look => look.base?.names ? ['[data-cell] > [data-place]'] : [];
const roundTiles = r => `[data-cell] { border-radius: ${r}px; }\n[data-cell] > :not(dialog, [data-part="toast"]) { border-radius: ${r}px; }`;
/** What a plate has that the look gives no layer: a shadow, and the surface on a plain colour. It comes before the look and has no weight, so each rule of the look wins. */
export const ground = look => { const of = kind => look.plates[kind].filter(p => p[0].length).map(([list, pseudo]) => `:where([data-cell]) :where(${list.map(c => `.${c}`).join('')})${pseudo}`).join(', ') || '.none'; return `${of('button')} { box-shadow: var(--fx-bs); background-image: var(--fx-bi); }\n${of('tile')} { box-shadow: var(--fx-ts); background-image: var(--fx-ti); }\n${look.base?.names ? ':where([data-cell]) > :where([data-place]) { box-shadow: var(--fx-ts); }\n' : ''}`; };
