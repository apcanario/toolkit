// The words by kind of a piece of code (lib/code-words.js): what is marked in each language, and what stays plain.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wordsOf } from './lib/code-words.js';

const marked = (language, text) => wordsOf(text, language).map(([kind, from, to]) => `${kind} ${text.slice(from, to)}`);

test('JavaScript and TypeScript: comments, strings, numbers, keywords', () => {
  assert.deepEqual(marked('js', 'const a = 0x1F; // no "string" here\nif (a.default) return `x ${"}" + `y`} z`;'), ['keyword const', 'number 0x1F', 'comment // no "string" here', 'keyword if', 'keyword return', 'string `x ${"}" + `y`} z`']);
  assert.deepEqual(marked('ts', "type Id = string; /* a\n'b' */ const x = { type: 1 };"), ['keyword type', 'keyword string', "comment /* a\n'b' */", 'keyword const', 'number 1']);
  assert.deepEqual(marked('js', 'x = /\\/*"/g; y = 4 / 2 / 1;'), ['string /\\/*"/g', 'number 4', 'number 2', 'number 1'], 'a pattern opens no comment, and a division is no pattern');
});
test('HTML: names of tags and attributes, values, comments, and the code of style and script', () => {
  assert.deepEqual(marked('html', '<!-- <b> --><a href="#x" hidden data-n=2>5 < 6 & more</a>'), ['comment <!-- <b> -->', 'name a', 'name href', 'string "#x"', 'name hidden', 'name data-n', 'string 2', 'name a']);
  assert.deepEqual(marked('html', "<style>a { color: red }</style><script>let t = '</p>';</script>"), ['name style', 'name a', 'name color', 'name style', 'name script', 'keyword let', "string '</p>'", 'name script']);
});
test('CSS: properties and tags, not classes, ids or values', () => {
  assert.deepEqual(marked('css', '@media (min-width: 40em) { a:hover, .card > #add { color: #fff; margin: -1.5rem !important } }'), ['keyword @media', 'name min-width', 'number 40em', 'name a', 'name color', 'number #fff', 'name margin', 'number -1.5rem', 'keyword !important']);
});
test('JSON: a key is a name, a value a string', () => {
  assert.deepEqual(marked('json', '{"a": "b", "n": -1.5e2, "t": true}'), ['name "a"', 'string "b"', 'name "n"', 'number -1.5e2', 'name "t"', 'keyword true']);
});
test('shell: a # in a word or a string opens no comment, and a keyword only where a command begins', () => {
  assert.deepEqual(marked('sh', 'for f in *.js; do echo "$f # no" ${#f} a#b 3; done # yes\necho if'), ['keyword for', 'keyword in', 'keyword do', 'string "$f # no"', 'number 3', 'keyword done', 'comment # yes']);
  assert.deepEqual(marked('bash', 'cat <<EOF\nif "x\nEOF\nexit 1'), ['string if "x\n', 'keyword exit', 'number 1']);
});
test('another language, none, and a name of an object stay plain; so does a very long text', () => {
  for (const language of ['cobol', '', undefined, 'constructor', '__proto__']) assert.deepEqual(marked(language, 'if "x" // 1'), [], String(language));
  assert.deepEqual(marked('js', ' '.repeat(200001) + '1'), []);
});
test('a text that is cut in the middle breaks nothing, and the words stay in order', () => {
  const text = '<a x="1"><!-- y --><script>`a ${ "b" /* c</script> d # "\' \\';
  for (const language of ['html', 'js', 'css', 'json', 'sh']) for (let i = 0; i <= text.length; i++) {
    let at = 0;
    for (const [, from, to] of wordsOf(text.slice(0, i), language)) { assert.ok(from >= at && to > from && to <= i, `${language} ${i}: ${from} ${to}`); at = to; }
  }
});
