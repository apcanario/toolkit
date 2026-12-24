// What `ui/take.py --look` writes is the look that the gallery shows. The gallery puts a part in a shadow root with all the CSS of the look; a person has it in a plain page,
// with the CSS of the parts that were taken and no other. Each part alone, in each look to take and in both modes: each computed style of each element is the same.
// The files are those of HEAD, as take.py takes them.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('..', import.meta.url)), LOOKS = readdirSync(`${UI}concepts`);
/** For a look: each piece of markup that it draws, with the CSS that comes for its parts alone, and with what the gallery gives the same piece. */
const pieces = (look: string) => JSON.parse(execFileSync('python3', ['-c', `
import json, re, sys
sys.path.insert(0, ${JSON.stringify(UI)})
import take
at = take.Clone(take.CLONE, "HEAD")
kept = {}
at.read = (lambda read: lambda name: kept.setdefault(name) or kept.update({name: read(name)}) or kept[name])(at.read)
look, out = sys.argv[1], {}
text = lambda name: at.read(name).decode()
whole = text(f"ui/concepts/{look}/design/tokens.css") + take.apart(text(f"ui/concepts/{look}/components.css"))[1]
for name in sorted(at.there):
    kind = re.fullmatch(r"ui/lib/(parts|instruments)/([\\w-]+)\\.html", name)
    if not kind or "." in kind[2] or f"ui/concepts/{look}/{'markup' if kind[1] == 'parts' else 'instruments'}/{kind[2]}.html" not in at.there: continue
    parts = sorted(set(re.findall(r'data-part="([\\w-]+)"', text(name)))) if kind[1] == "instruments" else [kind[2]]
    got = take.look_of(look, parts, at)
    layout = "".join(text(n) for n in ["ui/lib/lib.css", "ui/lib/instruments/instruments.css", *(f"ui/lib/instruments/{p}.css" for p in parts)] if n in at.there)
    drawn = next((s for s in (f"ui/concepts/{look}/instruments/{n}.css" for n in (kind[2], parts[0])) if s in at.there), None) if kind[1] == "instruments" else None
    out[kind[2]] = {"html": got[f"look/markup/{kind[2]}.html"].decode(), "css": got["look/look.css"].decode(), "layout": layout, "gallery": whole + (take.apart(text(drawn))[1] if drawn else "")}
print(json.dumps(out))
`, look], { encoding: 'utf8', maxBuffer: 1e8 }));

for (const look of LOOKS) test(`${look}: each part alone has the styles of the gallery, in both modes, and the rest of the page keeps its own`, async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 800, height: 900 });
  await page.route('http://copy.test/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title>' }));
  const all = Object.entries(pieces(look)) as [string, { html: string; css: string; layout: string; gallery: string }][];
  expect(all.length, '12 parts and the instruments').toBeGreaterThan(12);
  for (const [form, one] of all) for (const mode of ['light', 'dark']) {
    await page.goto('http://copy.test/');
    const wrong = await page.evaluate(async ([form, one, mode]) => {
      const still = '<style>*, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }</style>', mine = '<h2>A heading</h2><button>A button</button><p>Words</p>';
      const styles = (el: Element, pseudo?: string) => { const s = getComputedStyle(el, pseudo); return Object.fromEntries([...s].map(n => [n, s.getPropertyValue(n)])); };
      document.body.innerHTML = `<style>body { font: 17px serif; color: teal; margin: 0; } main { width: 330px; }</style>${still}<section>${mine}</section>`;
      const own = () => [...document.querySelectorAll('section, section *')].map(e => JSON.stringify(Object.entries(styles(e)).filter(([n]) => !n.startsWith('--')))); // a name that a look registers is on each element
      const before = own();
      document.head.insertAdjacentHTML('beforeend', `<style>${one.layout}</style><style>${one.css}</style>`);
      document.documentElement.dataset.mode = mode;
      document.body.insertAdjacentHTML('beforeend', `<main>${one.html}</main><div id="host" style="width:330px" data-mode="${mode}"></div>`);
      const host = document.getElementById('host')!, root = host.attachShadow({ mode: 'open' });
      const high = document.querySelector('main > [data-cell]')!.getBoundingClientRect().height;
      root.innerHTML = `<style>[data-cell] { all: initial; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: ${high}px; } [data-cell] > [data-part="toast"] { order: 1; }</style><style>${one.layout}</style><style>${one.gallery}</style>${still}${one.html}`;
      await document.fonts.ready;
      const faults = own().join() === before.join() ? [] as string[] : ['the look reaches the rest of the page'];
      const open = (at: ParentNode) => { at.querySelectorAll<HTMLElement>('[popover]').forEach(p => p.showPopover()); return [...at.querySelectorAll('[data-cell], [data-cell] *')]; };
      const compare = (a: Element[], b: Element[], when: string) => {
        if (a.length !== b.length || !a.length) faults.push(`${when}: ${a.length} elements and ${b.length}`);
        a.forEach((el, i) => { for (const pseudo of [undefined, '::before', '::after', '::placeholder']) { const x = styles(el, pseudo), y = styles(b[i], pseudo); for (const n in y) if (x[n] !== y[n] && !n.startsWith('--')) faults.push(`${when} <${el.tagName.toLowerCase()} class="${el.getAttribute('class') ?? ''}">${pseudo ?? ''} ${n}: ${x[n]?.slice(0, 80)} and not ${y[n].slice(0, 80)}`); } });
      };
      const [here, there] = [document.querySelector('main')!, root].map(at => [...at.querySelectorAll('[data-cell], [data-cell] *')]);
      // the cell itself has no size of a box in the look: only what is in it is compared
      compare(here.slice(1), there.slice(1), 'at rest');
      if (root.querySelector('[popover]')) compare(open(document.querySelector('main')!).slice(1), open(root).slice(1), 'with a note open');
      return faults;
    }, [form, one, mode] as const);
    expect(wrong.slice(0, 5), `${look} ${form} ${mode}`).toEqual([]);
  }
});
