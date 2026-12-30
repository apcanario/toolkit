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

// The work must be about linear in the length of the text. Not a tight clock: the same text at two sizes, 8 times apart. Linear gives about 8, the square 64.
const work = (language, part, size) => {
  const text = part.repeat(Math.ceil(size / part.length)).slice(0, size);
  let least = Infinity;
  for (let i = 0; i < 3 && least > 20; i++) { const a = performance.now(); wordsOf(text, language); least = Math.min(least, performance.now() - a); }
  return least;
};
const HARD = {
  json: ['\\"key\\":\\"value\\",', '"\\', '\\"', '/*', '{"a":'],
  js: ['\\"key\\":\\"value\\",', "\\'", '/[', '=/[', '(/\\/', '`${\\"', "`${\\'", '"\\\n', '++/', 'if(', '/*'],
  css: ['ab, ', 'a: ', '#abc ', 'a:b ', 'a ', '\\"', "\\'", '/*', '! '],
  html: ['<!', '<?', '<!--', '<a x="', "<a x='", '<script>`${</script>', '<script>\\"</script>', '<style>a </style>', '<script></script>', '<a '],
  sh: ['${', '\\"', "\\'", '<<A ', '$((', '((1<<n ', '"${', 'a=', '<<"'],
};
for (const [language, parts] of Object.entries(HARD)) test(`${language}: a text with no end to what it begins takes work in step with its length`, () => {
  for (const part of parts) {
    const small = work(language, part, 6000), large = work(language, part, 48000);
    assert.ok(large < 24 * Math.max(small, 5), `${JSON.stringify(part)}: ${small.toFixed(1)} ms at 6,000 letters, ${large.toFixed(1)} ms at 48,000`);
  }
});

test('HTML: the code of script and style ends before its closing tag', () => {
  const after = ['name p', 'name class', 'string "b"', 'name p'];
  assert.deepEqual(marked('html', '<script>// x</script><p class="b">t</p>'), ['name script', 'comment // x', 'name script', ...after]);
  assert.deepEqual(marked('html', '<script>/* x</script><p class="b">t</p>'), ['name script', 'comment /* x', 'name script', ...after]);
  assert.deepEqual(marked('html', '<script>let a = "</script><p class="b">t</p>'), ['name script', 'keyword let', 'name script', ...after]);
  assert.deepEqual(marked('html', '<style>/* a</style><p class="b">t</p>'), ['name style', 'comment /* a', 'name style', ...after]);
  assert.deepEqual(marked('html', '<script>`a ${</script><p class="b">t</p>'), ['name script', 'string `a ${', 'name script', ...after]);
});
test('JavaScript: after ++ and -- a "/" divides', () => {
  assert.deepEqual(marked('js', 'i++ / 2 + j / 3'), ['number 2', 'number 3']);
  assert.deepEqual(marked('js', '(h-- / 2); a = 3 / 4'), ['number 2', 'number 3', 'number 4']);
});
test('JavaScript: after the head of if, while and for a "/" begins a pattern, after another ")" it divides', () => {
  assert.deepEqual(marked('js', "if (x) /'/.test(y); let z = 'a'"), ['keyword if', "string /'/", 'keyword let', "string 'a'"]);
  assert.deepEqual(marked('js', "while (f(a)) /\"/g.exec(s); for await (x of y) /'/.test(x)"), ['keyword while', 'string /"/g', 'keyword for', 'keyword await', 'keyword of', "string /'/"]);
  assert.deepEqual(marked('js', 'x = (a) / 2 / f(b) / 3; o.if(a) / 4 / 5'), ['number 2', 'number 3', 'number 4', 'number 5']);
  assert.deepEqual(marked('js', "else /'/.test(y)"), ['keyword else', "string /'/"]);
});
test('jsx and tsx stay plain: the reader does not know markup in code', () => {
  for (const language of ['jsx', 'tsx']) assert.deepEqual(marked(language, 'return <b>x</b>;'), [], language);
});
test('shell: a shift is no here-document', () => {
  assert.deepEqual(marked('sh', 'y=$(( a << b ))\nexit 1'), ['keyword exit', 'number 1']);
  assert.deepEqual(marked('sh', 'x=$((1<<n)); (( m <<= s ))\nexit 1'), ['number 1', 'keyword exit', 'number 1']);
  assert.deepEqual(marked('sh', 'for ((i=(1<<k); i; i--)); do cat <<E\nt\nE\ndone'), ['keyword for', 'number 1', 'keyword do', 'string t\n', 'keyword done']);
});
test('shell: the word that closes a here-document can have any sign, and a backslash before it', () => {
  assert.deepEqual(marked('sh', 'cat <<END-X\nif\nEND-X\nexit 1'), ['string if\n', 'keyword exit', 'number 1']);
  assert.deepEqual(marked('sh', 'cat <<\\EOF\nif\nEOF\nexit 1'), ['string if\n', 'keyword exit', 'number 1']);
  assert.deepEqual(marked('sh', 'cat <<-"a.b c"\nif\n\ta.b c\nexit 1'), ['string if\n', 'keyword exit', 'number 1']);
});
test('CSS: each tag of a selector with spaces, and a property after a rule in a rule', () => {
  assert.deepEqual(marked('css', 'ul li a { x: y }'), ['name ul', 'name li', 'name a', 'name x']);
  assert.deepEqual(marked('css', '.card li:hover a, #x p { }'), ['name li', 'name a', 'name p']);
  assert.deepEqual(marked('css', '.a { &:hover { x: y } color: red; margin: 0 }'), ['name x', 'name color', 'name margin', 'number 0']);
  assert.deepEqual(marked('css', '@media screen and (min-width: 1px) { a[type="x" i] { } }'), ['keyword @media', 'name min-width', 'number 1px', 'name a', 'name type', 'string "x"']);
});
test('shell: a here-string is no here-document', () => {
  assert.deepEqual(marked('sh', 'cat <<<EOF\nexit 1'), ['keyword exit', 'number 1']);
});
