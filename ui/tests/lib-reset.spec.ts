// A reset, and right after it a script, or on a busy machine a person: what comes after the reset stays, and nothing of the time before it comes back.
// The browser puts the first values back when the event `reset` is over, and tells nobody. Each case here writes before any timer can run, in the same turn as reset().
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const TWO = bare('at-name').replace('<li data-el="option" data-value="mill">', '<li data-el="option" data-value="front-2"><span data-el="name">Front Desk</span> <span data-el="more">Lisbon</span></li><li data-el="option" data-value="mill">');
const FIELD = '<div data-part="field" data-el="field"><label data-el="label" for="q">Day</label><input data-el="input" id="q" required><p data-el="error" hidden>Write a day</p></div>';
const form = (inside: string) => `<form id="form">${inside}<button type="reset">Empty</button></form>`;
const start = async (page: Page, html: string, shadow = false) => { await page.unrouteAll(); await open(page, html, { shadow }); };
/** Code in the page. rest(): the timers of the library have run. */
const run = (page: Page, code: string) => page.evaluate(`(async () => {
  const form = one('#form'), input = one('[data-el="input"]'), value = one('[data-el="value"]'), rest = () => new Promise(done => setTimeout(done, 30)), say = (e, ...types) => { for (const type of types) e.dispatchEvent(new Event(type, { bubbles: true })); }, write = (e, text) => { e.value = text; say(e, 'input'); };
  ${code} })()`);
const PICK = `input.value = '@lis'; input.focus(); input.setSelectionRange(4, 4); say(input, 'input'); [...root.querySelectorAll('[data-el="option"]')].find(o => o.dataset.value === 'front-2').click(); const picked = value.value;`;

for (const shadow of [false, true]) test(`at-name, ${shadow ? 'in a shadow root' : 'in the document'}: who was picked before a reset is not picked in what is written right after it`, async ({ page }) => {
  await start(page, form(TWO), shadow);
  expect(await run(page, `${PICK} form.reset(); write(input, '@Front Desk'); const now = value.value; await rest(); return [picked, now, value.value];`)).toEqual(['front-2', '', '']);
  // with no event: sync(), or a look at the names
  expect(await run(page, `write(input, ''); ${PICK} form.reset(); input.value = '@Front Desk'; const names = lib['at-name'].namesIn(one('[data-part="at-name"]')).length; sync(one('[data-part="at-name"]')); return [picked, names, value.value];`)).toEqual(['front-2', 0, '']);
  // and one who is picked after the reset stays picked when the timer runs
  expect(await run(page, `form.reset(); ${PICK} await rest(); return [picked, value.value];`)).toEqual(['front-2', 'front-2']);
});
test('at-name: the value of a saved note is of the text of that note, and of no text that is written after a reset', async ({ page }) => {
  await start(page, form(TWO.replace(/(<textarea[^>]*data-el="input"[^>]*>)[^<]*/, '$1Ask @Front Desk today').replace(/(<textarea[^>]*data-el="value"[^>]*>)[^<]*/, '$1front-2')));
  expect(await run(page, `const first = value.value; form.reset(); await rest(); const back = value.value; write(input, '@Pedro'); const other = value.value; form.reset(); write(input, 'Tell @Front Desk'); return [input.defaultValue, first, back, other, value.value];`)).toEqual(['Ask @Front Desk today', 'front-2', 'front-2', 'pedro', '']);
});
test('a reset that the app stopped takes no pick, and while its event runs nothing is let go', async ({ page }) => {
  await start(page, form(TWO));
  expect(await run(page, `${PICK} form.addEventListener('reset', e => { say(input, 'input'); window.during = value.value; e.preventDefault(); }, { once: true }); form.reset(); say(input, 'input'); await rest(); return [during, value.value, input.value];`)).toEqual(['front-2', 'front-2', '@Front Desk ']);
});
test('combobox and multiselect: the words that come after a reset stay, and the app is asked for them', async ({ page }) => {
  const asks = (name: string) => form(bare(name).replace(`data-part="${name}"`, `data-part="${name}" data-asks`)), ASKED = `const asked = []; root.addEventListener('partchange', e => { if ('text' in e.detail) asked.push(e.detail.text); }); form.reset(); write(input, 'bra'); await new Promise(done => setTimeout(done, 300)); return [asked.at(-1), one('[data-el="box"]').matches(':popover-open'), input.value];`;
  await start(page, form(bare('combobox').replace('value="Porto"', '').replace('value="opo"', '')));
  expect(await run(page, `write(input, 'Braga'); say(input, 'change'); const had = value.value; form.reset(); write(input, 'Braga'); await rest(); const kept = [input.value, value.value]; say(input, 'change'); return [had, ...kept, value.value];`), 'the same words as before').toEqual(['bga', 'Braga', '', 'bga']);
  for (const name of ['combobox', 'multiselect']) { await start(page, asks(name)); expect(await run(page, ASKED), name).toEqual(['bra', true, 'bra']); }
  await start(page, form(bare('combobox'))); expect(await run(page, `form.reset(); lib.combobox.open(one('[data-part="combobox"]')); await rest(); return one('[data-el="box"]').matches(':popover-open');`), 'opened in code').toBe(true);
  expect(await run(page, `write(input, 'Braga'); say(input, 'change'); form.reset(); await rest(); return [input.value, value.value, input.validity.valid];`), 'the first pick is back, with its words').toEqual(['Porto', 'opo', true]);
});
test('combobox: words that a script writes after a reset with no event stay, and the first value does not go out with them; also outside the form', async ({ page }) => {
  const FIRST = bare('combobox'), NONE = FIRST.replace('value="Porto"', '').replace('value="opo"', ''), out = (html: string) => form('') + html.replaceAll('<input', '<input form="form"'), PUT = `write(input, 'Braga'); say(input, 'change'); await rest(); form.reset();`, NOW = 'await rest(); return [input.value, value.value, input.validity.valid];';
  for (const [where, html] of [['inside', form(FIRST)], ['outside', out(FIRST)]]) {
    await start(page, html);
    for (const how of ['', "sync(one('[data-part=\"combobox\"]'));", "one('[data-el=\"list\"]').append(document.createElement('li'));"]) expect(await run(page, `${PUT} input.value = 'zzz'; ${how} ${NOW}`), `${where} ${how}`).toEqual(['zzz', '', false]);
    expect(await run(page, `${PUT} ${NOW}`), where).toEqual(['Porto', 'opo', true]);
    expect(await run(page, `${PUT} input.value = 'x'; value.value = 'bga'; ${NOW}`), `${where}: the app wrote the value too`).toEqual(['Braga', 'bga', true]);
  }
  // the markup has the first value and no words, and the app writes both again
  await start(page, form(FIRST.replace('value="Porto"', ''))); expect(await run(page, `${PUT} input.value = 'Porto'; value.value = 'opo'; sync(one('[data-part="combobox"]')); ${NOW}`)).toEqual(['Porto', 'opo', true]);
  await start(page, out(NONE)); expect(await run(page, `${PUT} write(input, 'Braga'); await rest(); return [input.value, value.value];`)).toEqual(['Braga', '']);
});
test('upload: the file of before the reset does not come back, and the new one is there', async ({ page }) => {
  await start(page, form(bare('upload')));
  expect(await run(page, `const files = one('input[type="file"]'), put = name => { const box = new DataTransfer(); box.items.add(new File([name], name, { type: 'application/pdf' })); files.files = box.files; say(files, 'input', 'change'); }, inside = () => [...files.files].map(f => f.name), rows = () => [...root.querySelectorAll('[data-el="row"]:not([hidden]) [data-el="label"]')].map(l => l.textContent).filter(name => /^[ab][.]/.test(name));
    files.removeAttribute('accept'); put('a.pdf'); const first = inside(); form.reset(); put('b.pdf'); await rest(); return [first, inside(), rows()];`)).toEqual([['a.pdf'], ['b.pdf'], ['b.pdf']]);
});
test('text-editor: a letter right after a reset goes into the first text, and the old one is gone', async ({ page }) => {
  await start(page, form(bare('text-editor')));
  expect(await run(page, `const area = one('[data-el="area"]'), text = one('[data-part="text-editor"] textarea'), first = text.value; area.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, 'zzz'); const old = text.value; form.reset(); area.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true })); document.execCommand('insertText', false, 'x'); await rest(); return [old === first, old.includes('zzz'), text.value.includes('zzz'), text.value.replace('x', '').length === first.length];`)).toEqual([false, true, false, true]);
});
test('field and form: an error that comes after a reset is told, and stays', async ({ page }) => {
  await start(page, form(FIELD)); expect(await run(page, `form.reset(); form.reportValidity(); await rest(); return one('[data-el="error"]').hidden;`)).toBe(false);
  await start(page, `<form id="form" data-part="form"><div data-el="errors" hidden><h2 data-el="heading">Not yet</h2><ul><li data-el="line" hidden><a href="#q">Write a day</a></li></ul></div>${FIELD}<button>Send</button></form>`);
  expect(await run(page, `form.reset(); form.requestSubmit(); await rest(); return [one('[data-el="errors"]').hidden, one('[data-el="error"]').hidden];`)).toEqual([false, false]);
});
test('month, two-lists, form-steps: a step, a choice and a place that come after a reset stay', async ({ page }) => {
  await start(page, form(bare('month'))); expect(await run(page, `const title = () => one('[data-el="title"]').textContent, was = title(); form.reset(); one('[data-el="after"]').click(); const next = title(); await rest(); return [next !== was, title() === next];`)).toEqual([true, true]);
  await start(page, form(bare('two-lists'))); expect(await run(page, `const to = () => root.querySelectorAll('[data-el="to"] [data-el="item"]').length, was = to(), item = root.querySelector('[data-el="from"] [data-el="item"]:not([aria-disabled="true"])'); form.reset(); item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); const now = to(); await rest(); return [now > was, to() === now];`)).toEqual([true, true]);
  await start(page, bare('form-steps')); expect(await run(page, `const el = one('[data-part="form-steps"]'), steps = [...el.querySelectorAll(':scope > [data-el="steps"] button[value]')], now = () => steps.findIndex(s => s.hasAttribute('aria-current')); el.querySelector('form').reset(); lib['form-steps'].open(el, steps[1].value); await rest(); return now();`)).toBe(1);
});
