// What `ui/take.py --look` writes is the look that the gallery shows. The gallery puts a part in a shadow root with all the CSS of the look; a person has it in a plain page,
// with the CSS of the parts that were taken and no other. Each part alone, in each look to take and in both modes: each computed style of each element is the same.
// The files are those of HEAD, as take.py takes them.
import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('..', import.meta.url)), LOOKS = readdirSync(`${UI}concepts`).filter(look => existsSync(`${UI}concepts/${look}/design/tokens.css`)); // the starter has none: nobody takes it
// this file compares a drawing by hand with the gallery. A theme with a theme.css has none: lib-example.spec.ts holds it in an app, and test_base.py its markup
const HAND = LOOKS.filter(look => !existsSync(`${UI}concepts/${look}/theme.css`));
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
whole = text(f"ui/concepts/{look}/design/tokens.css") + "".join(take.apart(text(n))[1] for n in (f"ui/concepts/{look}/components.css", f"ui/concepts/{look}/plain.css") if n in at.there)
extra = take.apart(text(f"ui/concepts/{look}/extra.css"))[1]
reading = take.apart(text(f"ui/concepts/{look}/reader.css"))[1]
for name in sorted(at.there):
    kind = re.fullmatch(r"ui/lib/(parts|instruments)/([\\w-]+)\\.html", name)
    if not kind or "." in kind[2] or f"ui/concepts/{look}/{'markup' if kind[1] == 'parts' else 'instruments'}/{kind[2]}.html" not in at.there: continue
    parts = sorted(set(re.findall(r'data-part="([\\w-]+)"', text(name)))) if kind[1] == "instruments" else [kind[2]]
    got = take.look_of(look, parts, at)
    # what the base draws too has the one markup now (AR-22). An older page has the drawing by hand in its cell: that markup, with the CSS that a person gets today
    one = take.look_of(look, parts, at, by_hand=True)[f"look/markup/{kind[2]}.html"].decode()
    layout = "".join(text(n) for n in ["ui/lib/lib.css", "ui/lib/instruments/instruments.css", *(f"ui/lib/{folder}{p}.css" for folder in ("", "instruments/") for p in parts)] if n in at.there)
    contract = f"ui/lib/instruments/{kind[2]}.json"
    shared = json.loads(text(contract)).get("drawn_in", kind[2]) if contract in at.there else kind[2]
    drawn = next((s for s in (f"ui/concepts/{look}/instruments/{n}.css" for n in (kind[2], parts[0], shared)) if s in at.there), None) if kind[1] == "instruments" else None
    # a part that holds another one (two spheres) has the CSS of that one too, as ui/gallery/board_build.py gives it
    held = [s for p in parts if p != kind[2] and f'<div data-el="{p}"></div>' in text(f"ui/concepts/{look}/instruments/{kind[2]}.html") and (s := f"ui/concepts/{look}/instruments/{p}.css") in at.there] if kind[1] == "instruments" else []
    out[kind[2]] = {"html": one, "css": re.sub(r"@import [^;]*;", "", got["look/look.css"].decode()), "layout": layout, "gallery": whole + (extra if "x-g" in one else "") + (reading if "r-g" in one else "") + "".join(take.apart(text(s))[1] for s in [*held, drawn] if s)}
print(json.dumps(out))
`, look], { encoding: 'utf8', maxBuffer: 1e8 }));

for (const look of HAND) for (const mode of ['light', 'dark']) test(`${look}, ${mode}: each part alone has the styles of the gallery, and the rest of the page keeps its own`, async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 800, height: 900 });
  await page.route('http://copy.test/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title>' }));
  const all = Object.entries(pieces(look)) as [string, { html: string; css: string; layout: string; gallery: string }][];
  expect(all.length, '12 parts and the instruments').toBeGreaterThan(12);
  for (const [form, one] of all) for (const open of one.html.includes(' popover') ? [false, true] : [false]) {
    await page.goto('http://copy.test/');
    const wrong = await page.evaluate(async ([one, mode, open]) => {
      const still = '<style>*, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }</style>', mine = '<h2>A heading</h2><button>A button</button><p>Words</p>';
      const styles = (el: Element, pseudo?: string) => { const s = getComputedStyle(el, pseudo); return Object.fromEntries([...s].map(n => [n, s.getPropertyValue(n)])); };
      document.body.innerHTML = `<style>body { font: 17px serif; color: teal; margin: 0; } main, #host { position: absolute; top: 200px; left: 0; width: 330px; }</style>${still}<section>${mine}</section>`;
      const own = () => [...document.querySelectorAll('body > section, body > section *')].map(e => JSON.stringify(Object.entries(styles(e)).filter(([n]) => !n.startsWith('--')))); // a name that a look registers is on each element
      const before = own();
      document.head.insertAdjacentHTML('beforeend', `<style>${one.layout}</style><style>${one.css}</style>`);
      document.documentElement.dataset.mode = mode;
      document.body.insertAdjacentHTML('beforeend', `<main>${one.html}</main><div id="host" style="width:330px" data-mode="${mode}"></div>`);
      // the two stand in one place: a popover that nobody has placed yet says where it stands in the page (WebKit)
      const host = document.getElementById('host')!, root = host.attachShadow({ mode: 'open' });
      const high = document.querySelector('main > [data-cell]')!.getBoundingClientRect().height;
      root.innerHTML = `<style>[data-cell] { all: initial; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: ${high}px; } [data-cell] > [data-part="toast"] { order: 1; }</style><style>${one.layout}</style><style>${one.gallery}</style>${still}${one.html}`;
      // the note opens before any style of the copy is read: WebKit keeps an answer of :has(:popover-open) in a shadow root that was read before
      if (open) for (const at of [document.querySelector('main')!, root]) at.querySelectorAll<HTMLElement>('[popover]').forEach(p => { p.popover = 'manual'; p.showPopover(); }); // of two that are `auto` one closes the other
      await document.fonts.ready;
      const faults = own().join() === before.join() ? [] as string[] : ['the look reaches the rest of the page'];
      const compare = (a: Element[], b: Element[], when: string) => {
        if (a.length !== b.length || !a.length) faults.push(`${when}: ${a.length} elements and ${b.length}`);
        a.forEach((el, i) => { for (const pseudo of [undefined, '::before', '::after', '::placeholder']) { const x = styles(el, pseudo), y = styles(b[i], pseudo); for (const n in y) if (x[n] !== y[n] && !n.startsWith('--')) faults.push(`${when} <${el.tagName.toLowerCase()} class="${el.getAttribute('class') ?? ''}">${pseudo ?? ''} ${n}: ${x[n]?.slice(0, 80)} and not ${y[n].slice(0, 80)}`); } });
      };
      const [here, there] = [document.querySelector('main')!, root].map(at => [...at.querySelectorAll('[data-cell], [data-cell] *')]);
      // the cell itself has no size of a box in the look: only what is in it is compared
      compare(here.slice(1), there.slice(1), open ? 'with a note open' : 'at rest');
      return faults;
    }, [one, mode, open] as const);
    expect(wrong.slice(0, 5), `${look} ${form} ${mode}${open ? ', a note open' : ''}`).toEqual([]);
  }
});

// The page docs/pages/first-component.md: what it tells a person to write works as it stands. The names and the versions stand in install.md.
const PAGE = readFileSync(`${UI}docs/pages/first-component.md`, 'utf8'), blocks = (kind: string) => [...PAGE.matchAll(new RegExp(`^\`\`\`${kind}\\n([\\s\\S]*?)^\`\`\``, 'gm'))].map(m => m[1]);
/** A folder as the page makes it: the parts and the look that the command names, and the page with the markup in the place of the comment. */
let folder = ''; // of the last one
async function follow(page: Page, parts: string[], html: string) {
  const into = folder = mkdtempSync(join(tmpdir(), 'install-'));
  execFileSync('python3', [`${UI}take.py`, ...parts, '--look', 'minimal', '--into', join(into, 'lib')]);
  const whole = html.replace(/<!-- here: all that is in (\S+) -->/, (_, file) => readFileSync(join(into, file), 'utf8'));
  expect(whole, 'the page says where the markup goes').not.toBe(html);
  const said: string[] = [], lost: string[] = [];
  page.on('console', m => said.push(m.text()));
  page.on('pageerror', e => lost.push(String(e)));
  await page.route('http://my.page/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (!path) return r.fulfill({ contentType: 'text/html', body: whole });
    if (path === 'favicon.ico') return r.fulfill({ status: 204 });
    if (!existsSync(join(into, path))) { lost.push(path); return r.fulfill({ status: 404 }); }
    return r.fulfill({ contentType: ({ js: 'text/javascript', css: 'text/css' } as Record<string, string>)[path.split('.').pop()!] ?? 'application/octet-stream', body: readFileSync(join(into, path)) });
  });
  await page.goto('http://my.page/');
  return { said, lost };
}
test('first-component.md, the first one: the tabs stand in their look, change with a tap and with a key, and the console says which', async ({ page }) => {
  const { said, lost } = await follow(page, ['tabs'], blocks('html')[0]);
  await page.getByRole('tab', { name: 'Week' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Year', selected: true })).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Year' })).toBeVisible();
  expect(said).toEqual(['week', 'year']);
  // one markup for all themes: no box, and as high as what is in it
  await expect(page.locator('[data-cell]')).toHaveCount(0); expect(await page.getByRole('tab', { name: 'Year' }).evaluate(e => getComputedStyle(e).fontFamily)).toContain('Inter Tight');
  const ink = () => page.getByRole('tab', { name: 'Year' }).evaluate(e => getComputedStyle(e).color), byDay = await ink();
  await page.locator('html').evaluate(e => { e.dataset.mode = 'dark'; }); await expect.poll(ink, 'the dark mode has another ink').not.toBe(byDay);
  // the page has a style for each of its buttons and paragraphs, before the look: the drawing stays
  await page.mouse.move(700, 700);
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no way there: the end at once
  const drawn = () => page.locator('[data-el="tab"], [data-el="text"]').evaluateAll(all => all.map(e => { const s = getComputedStyle(e); return [s.background, s.padding, s.margin, s.border, s.fontFamily].join(); })), before = await drawn();
  await page.evaluate(() => document.head.insertAdjacentHTML('afterbegin', '<style>button { background: red; border: 9px solid; padding: 30px; font: 40px serif; } p { margin: 50px; }</style>'));
  expect(await drawn()).toEqual(before);
  // and a colour is one line in the CSS of the page, after the look, in the dark mode too
  await page.evaluate(() => document.head.insertAdjacentHTML('beforeend', '<style>:root, [data-mode], [data-size] { --a-ink: rgb(1, 2, 3) }</style>'));
  await expect(page.getByRole('tab', { name: 'Year' })).toHaveCSS('color', 'rgb(1, 2, 3)');
  expect(lost).toEqual([]);
});
test('first-component.md, the instrument: a hit is heard and drawn', async ({ page }) => {
  const { said, lost } = await follow(page, ['handpan'], blocks('html').find(b => b.includes('handpan'))!);
  await page.locator('[data-el="field"][value="69"]').click();
  expect(said.join()).toMatch(/^69 0?\.?\d+/);
  expect(lost).toEqual([]);
});
test('first-component.md, a button: it stands beside the tabs in its look, and says that it was pressed', async ({ page }) => {
  expect(PAGE).toContain("import './lib/button.js';");
  const { lost } = await follow(page, ['tabs', 'button'], blocks('html')[0].replace("import './lib/tabs.js';", "import './lib/tabs.js'; import './lib/button.js';").replace('<script', '<div id="here"></div>\n<script'));
  await page.locator('#here').evaluate((e, html) => { e.innerHTML = html; e.addEventListener('click', ({ target }) => { (target as HTMLElement).closest('button')!.dataset.heard = ''; }); for (const one of [...e.querySelectorAll('button')].slice(1)) one.remove(); }, readFileSync(join(folder, 'lib/look/markup/button.html'), 'utf8'));
  const button = page.locator('#here').getByRole('button');
  await expect(button).toHaveCount(1); await button.click(); await expect(button).toHaveAttribute('data-heard', '');
  expect(await button.evaluate(e => getComputedStyle(e).fontFamily)).toContain('Inter Tight');
  expect(lost).toEqual([]);
});
test('install.md: each name on the page is there, and the versions of the browsers are those of the table', () => {
  // the lists of names come from the data: the page as build.py fills it
  const PAGE = execFileSync('python3', ['-c', 'import sys\nfrom pathlib import Path\nsys.path.insert(0, sys.argv[1] + "docs")\nimport build\nlib = build.Library(Path(sys.argv[1]))\nprint(build.filled(lib, lib.pages["install"]))', UI], { encoding: 'utf8' });
  const has = (folder: string, end: string) => readdirSync(`${UI}lib/${folder}`).filter(n => n.endsWith(end)).map(n => n.slice(0, -end.length)), names = (line: string) => [...PAGE.match(new RegExp(`^(?:- \\*\\*)?${line}(?:\\*\\*)?: (.*)$`, 'm'))![1].matchAll(/`([\w-]+)`/g)].map(m => m[1]);
  const parts = Object.values(JSON.parse(readFileSync(`${UI}lib/groups.json`, 'utf8')) as Record<string, string>).flatMap(names);
  expect(parts.length).toBeGreaterThan(60);
  expect(parts.filter(n => ![...has('parts', '.json'), ...has('instruments', '.json')].includes(n))).toEqual([]);
  expect(names('Themes to take').sort()).toEqual(LOOKS.filter(l => PAGE.includes(`\`${l}\``)).sort());
  const { groups } = JSON.parse(readFileSync(`${UI}docs/data/browsers.json`, 'utf8')), most = (rows: any[]) => ['chrome', 'firefox', 'safari'].map(b => String(Math.max(...rows.map(g => +g.least[b].version))));
  const row = (start: string) => PAGE.split('\n').find(l => l.startsWith(`| ${start}`))!.split('|').slice(2, 5).map(c => c.trim()), of = (...n: string[]) => groups.filter((g: any) => n.some(x => g.name.startsWith(x)));
  expect(row('the components, with your own theme')).toEqual(most(of('standard')));
  expect(row('with an instrument')).toEqual(most(of('standard', 'instruments')));
  expect(row('with a theme to take')).toEqual(most(groups));
});
test('first-component.md, a sheet: a button of the page opens it when the one of the demo is deleted', async ({ page }) => {
  const { lost } = await follow(page, ['tabs', 'sheet'], blocks('html')[0].replace("import './lib/tabs.js';", "import './lib/tabs.js'; import './lib/sheet.js';").replace('<script', '<button data-opens="settings">Mine</button><div id="here"></div>\n<script'));
  const sheet = readFileSync(join(folder, 'lib/look/markup/sheet.html'), 'utf8').replace(/^<button[^\n]*Open sheet<\/button>\n/, '').replace('id="sheet"', 'id="settings"');
  expect(sheet).not.toContain('Open sheet');
  await page.locator('#here').evaluate((e, html) => { e.innerHTML = html; }, sheet);
  await page.getByRole('button', { name: 'Mine' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Mine' })).toBeFocused();
  expect(lost).toEqual([]);
});
