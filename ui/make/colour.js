// The colours of a kit. OKLCH for what a person means, sRGB for what a screen shows, WCAG for what one can read.
// The starter has four colours, and colours() finds them. A real look has up to forty, in pictures and gradients that nobody can list as pairs. So repaint() turns the hue and holds the luminance
// of each: a ratio of two colours is a ratio of their luminance, so what could be read in the look can be read in the kit.

const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const bytes = hex => [0, 2, 4].map(i => parseInt(hex.replace('#', '').slice(i, i + 2), 16));
export const hexOf = rgb => rgb.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const toLight = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const toScreen = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - .055;
function screen([l, c, h]) {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const [L, M, S] = [l + .3963377774 * a + .2158037573 * b, l - .1055613458 * a - .0638541728 * b, l - .0894841775 * a - 1.291485548 * b].map(v => v ** 3);
  return [4.0767416621 * L - 3.3077115913 * M + .2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - .3413193965 * S, -.0041960863 * L - .7034186147 * M + 1.707614701 * S].map(toScreen);
}
const oklchOf = rgb => {
  const [r, g, b] = rgb.map(toLight);
  const [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
};
export const oklch = hex => oklchOf(bytes(hex).map(v => v / 255));
/** The colour on a screen, with as much of its strength as a screen has at this lightness. */
export function fit([l, c, h]) {
  const inside = rgb => rgb.every(v => v > -.001 && v < 1.001);
  if (inside(screen([l, c, h]))) return screen([l, c, h]);
  let low = 0, high = c;
  for (let i = 0; i < 12; i++) { const mid = (low + high) / 2; if (inside(screen([l, mid, h]))) low = mid; else high = mid; }
  return screen([l, low, h]);
}
const colour = lch => `#${hexOf(fit(lch))}`;
const lumOf = rgb => { const [r, g, b] = rgb.map(v => toLight(clamp(v, 0, 1))); return .2126 * r + .7152 * g + .0722 * b; };
export const luminance = hex => lumOf(bytes(hex).map(v => v / 255));
export const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
/** color-mix(in srgb, a part%, b), as the CSS of the look does it. */
export const mix = (a, part, b) => { const [x, y] = [bytes(a), bytes(b)]; return `#${hexOf(x.map((v, i) => (v * part + y[i] * (100 - part)) / 25500))}`; };

// ---- the starter: four colours, and each pair of them that is painted ----
/** Each pair that a person must read or find: [what, one colour, the other, the least, whose colour repairs it]. The mixes are those of components.css and of more.css. */
export function pairs({ ground, text, accent, line }) {
  const wash = mix(text, 9, ground), soft = mix(text, 74, ground);
  return [
    ['words', text, ground, 4.5, 'text'], ['words under a hand', text, mix(text, 20, ground), 4.5, 'text'],
    ['soft words', soft, ground, 4.5, 'text'], ['soft words on a wash', soft, wash, 4.5, 'text'],
    ['controls', line, ground, 3, 'line'], ['controls on a wash', line, wash, 3, 'line'],
    ['words on the first button', ground, mix(text, 86, line), 4.5, 'text'], ['words on the first button, pressed', ground, mix(text, 70, line), 4.5, 'text'],
    ['words on the main colour', ground, accent, 4.5, 'accent'], ['words on the main colour, near a hand', ground, mix(accent, 86, line), 4.5, 'accent'],
    ['words on the main colour, pressed', ground, mix(accent, 78, text), 4.5, 'accent'],
    ['a link on a wash', accent, wash, 4.5, 'accent'],
    ['words on a tint of the main colour', text, mix(accent, 24, ground), 4.5, 'text'],
  ];
}
const holds = (four, whose) => pairs(four).every(([, a, b, least, repairs]) => repairs !== whose || ratio(a, b) >= least);
const hueOf = kit => kit.ground < 0 ? 250 : 75;

/** Light and dark of a kit of the starter: { light: { ground, text, accent, line }, dark: … }. */
export function colours(kit) {
  const far = Math.abs(kit.ground) / 10, hue = hueOf(kit), wish = oklch(kit.main), out = {};
  for (const mode of ['light', 'dark']) {
    const dark = mode === 'dark', away = dark ? 1 : -1;            // the way from the ground to the words
    const two = kit.blend === 'two' ? .05 : 0;                     // two colours need a ground that is not white and not black
    const four = { ground: colour(dark ? [.209 + .012 * far + two, .028 * far, hue] : [1 - .045 * far - two, .03 * far, hue]) };
    // from its place away from the ground, step by step, until it is as strong as the wish and each pair of it holds
    const go = (name, [l, c, h], enough) => { for (; ; l += away * .004) { four[name] = colour([clamp(l, 0, 1), c, h]); if ((dark ? l >= 1 : l <= 0) || enough(four[name]) && holds(four, name)) return; } };
    const strength = 11.9 + .34 * kit.contrast + .052 * kit.contrast ** 2; // of the words: 11.9:1 to 20.5:1, or all that there is. Under 11.9 the soft words, 74 % of them, have no 4.5:1
    four.accent = four.line = four.ground;
    go('text', [dark ? .5 : .6, .03 * far, hue], hex => ratio(hex, four.ground) >= strength);
    // a strong tint of the main colour can ask the words for more, and stronger words ask the others again
    for (let i = 0; i < 4 && !(i && ['text', 'line', 'accent'].every(name => holds(four, name))); i++) {
      if (i) go('text', oklch(four.text), () => true);
      go('line', [dark ? .3 : .9, .02 * far, hue], hex => ratio(hex, four.ground) >= 3.2 + .12 * kit.contrast);
      go('accent', wish, () => true);
    }
    out[mode] = four;
  }
  return out;
}

// ---- a real look ----
/** A colour of a token as [r, g, b, alpha], 0 to 1; null: it is none. */
export function parse(css) {
  let m = /^#([0-9a-f]{3,8})$/i.exec(css);
  if (m) { const h = m[1].length < 5 ? [...m[1]].map(c => c + c).join('') : m[1]; return [0, 2, 4, 6].map(i => i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1); }
  m = /^rgba?\(([^()]*)\)$/i.exec(css);
  if (!m) return null;
  const n = m[1].split(/[\s,/]+/).filter(Boolean).map(v => v.endsWith('%') ? parseFloat(v) / 100 : +v);
  return n.length < 3 || n.some(Number.isNaN) ? null : [n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1];
}
const print = (rgb, alpha) => alpha >= 1 ? `#${hexOf(rgb)}` : `rgb(${rgb.map(v => Math.round(clamp(v, 0, 1) * 255)).join(' ')} / ${Math.round(alpha * 1000) / 1000})`;
/** The colour of this strength and hue that has this luminance. */
function withLuminance(Y, c, h) {
  let low = 0, high = 1, rgb;
  for (let i = 0; i < 16; i++) { const mid = (low + high) / 2; rgb = fit([mid, c, h]); if (lumOf(rgb) < Y) low = mid; else high = mid; }
  return rgb;
}
const BLACK = Math.log(.05), WHITE = Math.log(1.05), height = Y => Math.log(Y + .05);
const turnOf = (a, b) => ((b - a) % 360 + 540) % 360 - 180;

export function repaint(kit, look) {
  const { light, dark } = look.tokens, sets = { light: { ...light }, dark: { ...dark } }, all = { light, dark: { ...light, ...dark } }, four = {};
  const plain = !kit.main && !kit.ground && !kit.contrast && kit.blend === 'none';
  for (const mode of ['light', 'dark']) {
    const from = all[mode], role = name => parse(from[look.roles[name]] ?? '') ?? [0, 0, 0, 1];
    const old = Object.fromEntries(Object.entries(from).map(([name, value]) => [name, parse(value)]).filter(([, rgb]) => rgb));
    if (!plain) {
      const heights = Object.values(old).filter(rgb => rgb[3] === 1).map(rgb => height(lumOf(rgb))), low = Math.min(...heights), high = Math.max(...heights), night = lumOf(role('ground')) < lumOf(role('text'));
      // strong: the way from the darkest to the lightest colour becomes as long as it can be, so each ratio of two colours grows
      const share = kit.contrast / 10;
      let [to, up] = [low + (BLACK - low) * share, high + (WHITE - high) * share];
      // a tint needs a ground that is not white and not black. All the others go along, as far as there is place; what is missing makes each ratio smaller, and `spare` says how much this look has
      const far = Math.abs(kit.ground) / 10, want = Math.max(.1 * far, kit.blend === 'two' ? night ? .05 : .13 : 0), spare = Math.max(0, 1 - Math.log(4.7) / Math.log(Math.max(4.7, look.plates.least?.[mode] ?? 4.7)));
      const room = spare * (high - low);
      if (want) {
        if (night) { const floor = Math.min(Math.max(to, height(.075 * want)), to + (WHITE - up) + room); up = Math.min(WHITE, up + floor - to); four.held ||= floor < height(.075 * want) - .02; to = floor; }
        else { const roof = Math.max(Math.min(up, height(1 - want)), up - (to - BLACK) - room); to = Math.max(BLACK, to - (up - roof)); four.held ||= roof > height(1 - want) + .02; up = roof; }
      }
      const stretch = high > low ? (up - to) / (high - low) : 1;
      const accent = oklchOf(role('accent')), wish = kit.main ? oklch(kit.main) : accent, turn = turnOf(accent[2], wish[2]), grow = accent[1] > .02 ? clamp(wish[1] / accent[1], 0, 1.8) : 1;
      const paint = (rgb, name) => {
        let [, c, h] = oklchOf(rgb);
        const near = accent[1] < .03 ? name === look.roles.accent : c > .03 && Math.abs(turnOf(accent[2], h)) < 22;
        if (kit.main && c > .025 && (near || kit.turn === 'all')) { h += turn; c *= near ? grow : clamp(grow, .55, 1.25); }
        if (kit.main && near && accent[1] < .03) [c, h] = [wish[1], wish[2]];
        if (far && c < .055) {                                      // a grey, a paper, an ink: warm or cool, the ends less than the middle
          const add = .032 * far, x = c * Math.cos(h * Math.PI / 180) * (1 - far * .7) + add * Math.cos(hueOf(kit) * Math.PI / 180), y = c * Math.sin(h * Math.PI / 180) * (1 - far * .7) + add * Math.sin(hueOf(kit) * Math.PI / 180);
          [c, h] = [Math.hypot(x, y), Math.atan2(y, x) * 180 / Math.PI];
        }
        const Y = Math.exp(clamp(to + stretch * (height(lumOf(rgb)) - low), BLACK, WHITE)) - .05;
        return print(withLuminance(Y, c, (h + 360) % 360), rgb[3]);
      };
      for (const [name, value] of Object.entries(from)) {
        // a colour, or a line, a shadow or a gradient with colours in it
        const made = value.replace(/#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi, one => { const rgb = parse(one); return rgb ? paint(rgb, name) : one; });
        if (made === value && mode === 'dark' && !(name in dark) && sets.light[name] === made) continue;
        if (mode === 'light') sets.light[name] = made; else if (made !== sets.light[name]) sets.dark[name] = made; else delete sets.dark[name];
      }
    }
    const now = { ...sets.light, ...mode === 'dark' ? sets.dark : {} };
    four[mode] = Object.fromEntries(['ground', 'text', 'accent', 'line'].map(name => { const rgb = parse(now[look.roles[name]] ?? '') ?? [0, 0, 0, 1]; return [name, `#${hexOf(rgb.slice(0, 3))}`]; }));
  }
  return { ...sets, four };
}
