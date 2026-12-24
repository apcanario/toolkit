import assert from 'node:assert/strict';
import { each } from '../each.mjs';

const file = (name = 'take.mp3', type = 'audio/mpeg') => ({ name, type, size: 3 });
// a page: links that are made, put in, clicked and taken out; addresses that are made and given back
function page() {
  const said = [], urls = new Set(); let n = 0;
  const document = { body: { appendChild: a => { a.in = true; said.push('in'); } },
    createElement: tag => ({ tag, in: false, click() { said.push(`click ${this.download} ${this.href} ${this.in ? 'in the page' : 'loose'}`); }, remove() { this.in = false; said.push('out'); } }) };
  const URL = { createObjectURL: f => { const u = `blob:${++n}:${f.name}`; urls.add(u); return u; }, revokeObjectURL: u => { urls.delete(u); said.push(`gone ${u}`); } };
  return { said, urls, document, URL };
}
const phone = (can = true, answer = async () => {}) => { const got = []; return { got, navigator: { canShare: d => { got.push(['can', d]); return can; }, share: async d => { got.push(['share', d]); return answer(d); } } }; };

each(import.meta.url, ({ test, load }) => {
  test('canShare asks the browser with the files, and says what it said', async t => {
    for (const can of [true, false]) {
      const p = phone(can), { canShare } = await load(t, { navigator: p.navigator }), files = [file()];
      assert.equal(canShare(files), can);
      assert.deepEqual(p.got, [['can', { files }]]);
    }
  });
  test('canShare: no navigator, no canShare, no share, an answer that is not true, a browser that throws: false, and no throw', async t => {
    for (const navigator of [undefined, {}, { canShare: () => true }, { share: async () => {} }, { canShare: () => 1, share: async () => {} }, { canShare() { throw new Error('no'); }, share: async () => {} }]) {
      const { canShare } = await load(t, { navigator });
      assert.equal(canShare([file()]), false);
    }
  });
  test('share gives the files and what is said about them to the share sheet, one time', async t => {
    const p = phone(), { share } = await load(t, { navigator: p.navigator }), files = [file(), file('b.jpg', 'image/jpeg')];
    assert.equal(await share(files, { title: 'A take' }), true);
    assert.equal(await share(files), true);
    assert.deepEqual(p.got, [['share', { title: 'A take', files }], ['share', { files }]]);
  });
  test('share: what is said about the files cannot take their place', async t => {
    const p = phone(), { share } = await load(t, { navigator: p.navigator }), files = [file()];
    await share(files, { title: 't', files: [] });
    assert.deepEqual(p.got[0][1].files, files);
  });
  test('share: the person leaves the sheet, the browser refuses, there is no share, no navigator: false, and no rejection', async t => {
    for (const navigator of [phone(true, async () => { throw new Error('AbortError'); }).navigator, { share() { throw new TypeError('not allowed'); } }, {}, undefined]) {
      const { share } = await load(t, { navigator });
      assert.equal(await share([file()], { title: 'x' }), false);
    }
  });
  test('save starts one download with the name of the file, from a link that is in the page, and takes the link out again', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const p = page(), { save } = await load(t, { document: p.document, URL: p.URL });
    assert.equal(save(file('Night bus.mp3')), true);
    assert.deepEqual(p.said, ['in', 'click Night bus.mp3 blob:1:Night bus.mp3 in the page', 'out']);
  });
  test('save keeps the address for 60 s, or for as long as the app says, and then gives it back', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const p = page(), { save } = await load(t, { document: p.document, URL: p.URL });
    save(file('a.mp3')); save(file('b.jpg'), 4000);
    t.mock.timers.tick(3999); assert.equal(p.urls.size, 2);
    t.mock.timers.tick(1); assert.deepEqual([...p.urls], ['blob:1:a.mp3']);
    t.mock.timers.tick(55999); assert.equal(p.urls.size, 1);
    t.mock.timers.tick(1); assert.equal(p.urls.size, 0);
  });
  test('save: two files are two downloads, each with its own address', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const p = page(), { save } = await load(t, { document: p.document, URL: p.URL });
    save(file('1.jpg')); save(file('2.jpg'));
    assert.deepEqual(p.said.filter(l => l.startsWith('click')), ['click 1.jpg blob:1:1.jpg in the page', 'click 2.jpg blob:2:2.jpg in the page']);
  });
  test('save: no document, no body yet, no addresses: false, and no throw', async t => {
    const p = page();
    for (const browser of [{ document: undefined, URL: p.URL }, { document: { createElement: p.document.createElement }, URL: p.URL }, { document: p.document, URL: {} }]) {
      const { save } = await load(t, browser);
      assert.equal(save(file()), false);
    }
    assert.deepEqual(p.said, []);
  });
});
