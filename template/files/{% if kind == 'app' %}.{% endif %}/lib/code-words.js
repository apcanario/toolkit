// The words of a piece of code by kind: comment, string, number, keyword, name (of a tag, an attribute, a property, a key).
// wordsOf(text, language) gives [kind, from, to] in the order of the text. It reads the text and changes nothing. A language that is not here gives nothing.
// It is no parser: it knows enough to colour an example, and where it is not sure the text stays plain.
// The work is in step with the length of the text. A pattern that may find no end is not tried again from each next sign: what it saw is kept, for one text.

const MOST = 200000; // letters: a longer text stays plain, for the page must not stand still

const set = words => new Set(words.split(' '));
const JS = set('abstract any as asserts async await boolean break case catch class const continue debugger declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let namespace never new null number of override private protected public readonly return satisfies set static string super switch symbol this throw true try type typeof undefined unknown var void while with yield');
// these are a keyword only where a keyword can stand; elsewhere they are a name that a person chose
const SOFT = set('abstract any as asserts boolean declare from get infer is keyof namespace never number of override readonly satisfies set string symbol type unknown');
const SH = set('if then else elif fi for while until do done case esac in function select return export local readonly declare unset shift exit set trap source');
const OPENS = set('then do else elif if while until');

/** `rest` of the text from `i` by one sticky pattern: what it found, or null. */
const eat = (re, text, i) => { re.lastIndex = i; const m = re.exec(text); return m ? m[0] : null; };
const COMMENT = /\/\*[\s\S]*?(?:\*\/|$)/y, LINE = /\/\/[^\n]*/y, SPACE = /\s+/y;
const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d+)(?:[eE][+-]?\d+)?)n?/y;
const WORD = /[\p{ID_Start}$_#][\p{ID_Continue}$‌‍]*/uy, FLAGS = /[a-z]*/y;
// a string from its quote up to where it must end: in code a line break ends it, in a shell it does not, and between ' of a shell a "\" is a letter
const QUOTED = { '"': /"[^"\\\n]*(?:\\[\s\S][^"\\\n]*)*/y, "'": /'[^'\\\n]*(?:\\[\s\S][^'\\\n]*)*/y };
const SHELL = { '"': /"[^"\\]*(?:\\[\s\S][^"\\]*)*/y, "'": /'[^']*/y };

/** For one text: the string that begins at `i`, with its two quotes, or null. After a quote with no end, each like quote up to where the reading stopped stands behind a "\" and has no end either. `i` never goes back. */
function quotes(text, forms = QUOTED) {
  const dead = {};
  return i => {
    const quote = text[i];
    if (!Object.hasOwn(forms, quote) || i < dead[quote]) return null;
    const end = i + eat(forms[quote], text, i).length;
    if (text[end] === quote) return text.slice(i, end + 1);
    dead[quote] = end;
    return null;
  };
}

/** For one text: where `what` stands first at `from` or later, else the length of the text. `from` never goes back. */
function next(text, what) {
  const re = new RegExp(what, 'g');
  let at = -1;
  return from => { if (from > at) { re.lastIndex = from; at = re.exec(text)?.index ?? text.length; } return at; };
}

/** For one text: the pattern of JavaScript that begins with the "/" at `i`, or null. A place from which no end was found, in or out of a [ ], is not read again. */
function patterns(text) {
  const dead = new Set();
  return i => {
    if (text[i + 1] === '*' || text[i + 1] === '/') return null;
    const seen = [];
    let set = 0; // in a [ ]
    for (let at = i + 1; at < text.length && text[at] !== '\n' && !dead.has(at * 2 + set); at++) {
      const c = text[at];
      seen.push(at * 2 + set);
      if (c === '\\') { if (text[++at] === '\n') break; }
      else if (set) { if (c === ']') set = 0; }
      else if (c === '[') set = 1;
      else if (c === '/') return text.slice(i, at + 1) + eat(FLAGS, text, at + 1);
    }
    for (const place of seen) dead.add(place);
    return null;
  };
}

/** Where a template literal that begins at `i` ends: a `${ }` in it can hold strings and templates of its own. */
function template(text, i, quoted) {
  const deep = []; // for each `${` that is open: the braces in it
  let inside = true;
  for (let at = i + 1; at < text.length; at++) {
    const c = text[at];
    if (inside) {
      if (c === '\\') at++;
      else if (c === '`') { if (!deep.length) return at + 1; inside = false; }
      else if (c === '$' && text[at + 1] === '{') { deep.push(0); inside = false; at++; }
    } else if (c === '`') inside = true;
    else if (c === '{') deep[deep.length - 1]++;
    else if (c === '}') { if (!deep[deep.length - 1]) { deep.pop(); inside = true; } else deep[deep.length - 1]--; }
    else { const found = eat(COMMENT, text, at) ?? eat(LINE, text, at) ?? quoted(at); if (found) at += found.length - 1; }
  }
  return text.length;
}

// the words before a "(" after whose ")" a statement begins, and the words after which a "/" begins a pattern
const HEADS = set('if while for with'), BEFORE = set('return typeof case yield await else do throw');

function script(text, out) {
  const quoted = quotes(text), pattern = patterns(text), heads = []; // for each "(" that is open: is it the head of a statement
  let last = '', word, i = 0; // the last thing that is no space and no comment: after it a "/" begins a pattern or divides
  while (i < text.length) {
    const c = text[i];
    let found;
    if ((found = eat(SPACE, text, i))) { i += found.length; continue; }
    if ((found = eat(COMMENT, text, i) ?? eat(LINE, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    if ((found = quoted(i))) { out.push(['string', i, i += found.length]); last = 'a'; continue; }
    if (c === '`') { out.push(['string', i, i = template(text, i, quoted)]); last = 'a'; continue; }
    if (c === '/' && (!last || '(,=:[!&|?{};+-*%<>~^'.includes(last) || BEFORE.has(last)) && (found = pattern(i))) { out.push(['string', i, i += found.length]); last = 'a'; continue; }
    if ((word = eat(WORD, text, i))) {
      const next = text.slice(i + word.length, i + word.length + 40);
      if (JS.has(word) && last !== '.' && !/^\s*[:(=.,)]/.test(SOFT.has(word) ? next : '')) out.push(['keyword', i, i + word.length]);
      i += word.length;
      // "for await (" is a head as "for (" is; a name after a "." is no word of the language
      if (!(word === 'await' && last === 'for')) last = JS.has(word) && last !== '.' ? word : 'a';
      continue;
    }
    if ((found = eat(NUMBER, text, i))) { out.push(['number', i, i += found.length]); last = 'a'; continue; }
    // "++" and "--" stand by a value: a "/" after them divides
    if ((c === '+' || c === '-') && text[i + 1] === c) { last = 'a'; i += 2; continue; }
    if (c === '(') heads.push(HEADS.has(last));
    last = c === ')' && heads.pop() ? ';' : c; i++;
  }
}

function json(text, out) {
  const quoted = quotes(text);
  let i = 0;
  while (i < text.length) {
    let found;
    if ((found = eat(COMMENT, text, i) ?? eat(LINE, text, i))) out.push(['comment', i, i += found.length]);
    else if (text[i] === '"' && (found = quoted(i))) out.push([/^\s*:/.test(text.slice(i + found.length, i + found.length + 40)) ? 'name' : 'string', i, i += found.length]);
    else if ((found = eat(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, text, i))) out.push(['number', i, i += found.length]);
    else if ((found = eat(/[A-Za-z_]\w*/y, text, i))) { if (['true', 'false', 'null'].includes(found)) out.push(['keyword', i, i + found.length]); i += found.length; }
    else i++;
  }
}

// a name before a ":" is a property, but not when a "{" comes before the next ";" or "}": then it is part of a selector, as a:hover
const COLON = /\s*:/y;
function sheet(text, out) {
  const quoted = quotes(text), stop = next(text, '[;{}]');
  const opens = from => text[stop(from)] === '{'; // a "{" comes before the next ";" or "}": what stands at `from` is in a selector
  let last = '{', spaced = false, rule = false, deep = 0, i = 0; // the last sign that is no space; is there a space after it; in the head of an @ rule; in ( ) or [ ]
  while (i < text.length) {
    const c = text[i];
    let found;
    if ((found = eat(SPACE, text, i))) { i += found.length; spaced = true; continue; }
    if ((found = eat(COMMENT, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    if ((found = quoted(i))) out.push(['string', i, i + found.length]);
    else if ((found = eat(/@[\w-]+|!\s*important\b/y, text, i))) { out.push(['keyword', i, i + found.length]); rule ||= c === '@'; }
    else if ((found = eat(/#[\da-fA-F]{3,8}(?![\w-])/y, text, i)) && !opens(i + found.length)) out.push(['number', i, i + found.length]);
    else if ((found = eat(/[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:%|[a-zA-Z]+)?/y, text, i))) out.push(['number', i, i + found.length]);
    else if ((found = eat(/(?:--|-?[a-zA-Z_\u0080-￿])(?:\\.|[\w\-\u0080-￿])*/y, text, i))) {
      const end = i + found.length, property = '{;}'.includes(last) && (COLON.lastIndex = end, COLON.test(text)) && !opens(COLON.lastIndex);
      // a tag or an attribute in a selector: after a sign of a selector, or after a space behind a name, as "ul li"
      const tag = !property && ('{};,>+~[('.includes(last) || spaced && !rule && !deep && 'a*])'.includes(last)) && opens(end);
      if (property || tag) out.push(['name', i, end]);
    } else found = c;
    if (c === '(' || c === '[') deep++;
    else if ((c === ')' || c === ']') && deep) deep--;
    else if (c === '{' || c === '}' || c === ';') { rule = false; deep = 0; }
    last = found[found.length - 1].match(/[\w-]/) ? 'a' : found[found.length - 1];
    spaced = false;
    i += found.length;
  }
}

function markup(text, out) {
  const gt = next(text, '>'), asked = next(text, '\\?>'), end = text.length;
  let i = 0;
  while (i < end) {
    let found;
    if ((found = eat(/<!--[\s\S]*?(?:-->|$)/y, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    // <!doctype …> and <?xml …?>
    const last = text.startsWith('<!', i) ? gt(i + 2) : text.startsWith('<?', i) ? asked(i + 2) + 1 : end;
    if (last < end) { out.push(['keyword', i, i = last + 1]); continue; }
    const open = eat(/<\/?(?=[A-Za-z])/y, text, i);
    if (!open) { i++; continue; }
    i += open.length;
    const tag = eat(/[^\s/>]+/y, text, i);
    out.push(['name', i, i += tag.length]);
    while (i < end && text[i] !== '>' && text[i] !== '<') {
      if ((found = eat(SPACE, text, i))) i += found.length;
      else if ((found = eat(/=\s*/y, text, i))) {
        i += found.length;
        const value = eat(/"[^"]*"|'[^']*'|[^\s>"'`=<]+/y, text, i);
        if (value) out.push(['string', i, i += value.length]);
      } else if ((found = eat(/[^\s"'<>/=]+/y, text, i))) out.push(['name', i, i += found.length]);
      else i++;
    }
    const raw = open === '<' && /^(script|style)$/i.exec(tag);
    if (!raw || text[i] !== '>') continue;
    const close = new RegExp(`</${tag}`, 'ig');
    close.lastIndex = ++i;
    const to = Math.min(close.exec(text)?.index ?? end, end);
    // the code is read by itself, so that nothing in it sees the closing tag or what comes after
    for (const [kind, from, stop] of read(raw[1].toLowerCase() === 'style' ? sheet : script, text.slice(i, to))) out.push([kind, i + from, i + stop]);
    i = to;
  }
}

// <<WORD, <<-"a word", <<\WORD: what follows, from the next line to the line of the word, is one string
const HERE = /<<-?[ \t]*(?:(["'])((?:(?!\1)[^\n])+)\1|\\?([A-Za-z_][^\s;|&()<>"'\\`$]*))/y;
function shell(text, out) {
  const quoted = quotes(text, SHELL), brace = next(text, '[}\\n]'), end = text.length;
  let command = true, loop = false, ends = [], math = 0, i = 0; // does a command begin here; the words that close the here-documents of this line; in (( )) the "(" that are open: there "<<" shifts
  while (i < end) {
    const c = text[i];
    let found;
    if (c === '\n') {
      i++; command = true; loop = false;
      for (const word of ends) {
        const close = new RegExp(`^\\t*${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'mg');
        close.lastIndex = i;
        const at = close.exec(text), to = at ? at.index : end;
        if (to > i) out.push(['string', i, to]);
        i = at ? close.lastIndex + 1 : end;
      }
      ends = [];
      continue;
    }
    if ((found = eat(/[ \t\r]+/y, text, i))) { i += found.length; continue; }
    if (c === '#' && (!i || /[\s;|&()]/.test(text[i - 1]))) { found = eat(/[^\n]*/y, text, i); out.push(['comment', i, i += found.length]); continue; }
    if ((found = eat(/\\[\s\S]/y, text, i))) { i += 2; continue; }
    if (text.startsWith('<<<', i)) { i += 3; continue; }
    HERE.lastIndex = i;
    const here = !math && HERE.exec(text);
    if (here) { ends.push(here[2] ?? here[3]); i = HERE.lastIndex; continue; }
    if ((found = quoted(i))) { out.push(['string', i, i += found.length]); command = false; continue; }
    if (text.startsWith('${', i) && text[brace(i + 2)] === '}') { i = brace(i + 2) + 1; command = false; continue; }
    if ((found = eat(/\$[\w#?@*!$-]/y, text, i))) { i += found.length; command = false; continue; }
    if ((found = eat(/[;|&(){}]/y, text, i))) {
      if (c === '(' && (math || text[i + 1] === '(')) math++;
      else if (c === ')' && math) math--;
      i++; command = true; continue;
    }
    if ((found = eat(/[^\s;|&()<>"'$\\{}]+/y, text, i))) {
      const keyword = SH.has(found) && (command || found === 'in' && loop || found === 'do' && loop);
      if (keyword) out.push(['keyword', i, i + found.length]);
      else if (/^\d+$/.test(found)) out.push(['number', i, i + found.length]);
      loop ||= command && (found === 'for' || found === 'case' || found === 'select');
      command = keyword && OPENS.has(found) || /^[A-Za-z_]\w*=/.test(found);
      i += found.length; continue;
    }
    i++;
  }
}

const READERS = { js: script, javascript: script, mjs: script, cjs: script, ts: script, typescript: script, json, jsonc: json, css: sheet, html: markup, xml: markup, svg: markup, sh: shell, shell, bash: shell, zsh: shell };

/** The words that one reader finds in a text. */
const read = (reader, text, out = []) => { reader(text, out); return out; };

/** @param {string} text @param {string} [language] @returns {[string, number, number][]} */
export function wordsOf(text, language) {
  const of = String(language ?? '').toLowerCase();
  return Object.hasOwn(READERS, of) && text.length <= MOST ? read(READERS[of], text) : [];
}
