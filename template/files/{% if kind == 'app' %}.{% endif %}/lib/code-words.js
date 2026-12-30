// The words of a piece of code by kind: comment, string, number, keyword, name (of a tag, an attribute, a property, a key).
// wordsOf(text, language) gives [kind, from, to] in the order of the text. It reads the text and changes nothing. A language that is not here gives nothing.
// It is no parser: it knows enough to colour an example, and where it is not sure the text stays plain.

const MOST = 200000; // letters: a longer text stays plain, for the page must not stand still

const set = words => new Set(words.split(' '));
const JS = set('abstract any as asserts async await boolean break case catch class const continue debugger declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let namespace never new null number of override private protected public readonly return satisfies set static string super switch symbol this throw true try type typeof undefined unknown var void while with yield');
// these are a keyword only where a keyword can stand; elsewhere they are a name that a person chose
const SOFT = set('abstract any as asserts boolean declare from get infer is keyof namespace never number of override readonly satisfies set string symbol type unknown');
const SH = set('if then else elif fi for while until do done case esac in function select return export local readonly declare unset shift exit set trap source');
const OPENS = set('then do else elif if while until');

/** `rest` of the text from `i` by one sticky pattern: what it found, or null. */
const eat = (re, text, i) => { re.lastIndex = i; const m = re.exec(text); return m ? m[0] : null; };
const COMMENT = /\/\*[\s\S]*?(?:\*\/|$)/y, LINE = /\/\/[^\n]*/y, DOUBLE = /"(?:\\[\s\S]|[^"\\\n])*"/y, SINGLE = /'(?:\\[\s\S]|[^'\\\n])*'/y, SPACE = /\s+/y;
const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d+)(?:[eE][+-]?\d+)?)n?/y;
const WORD = /[\p{ID_Start}$_#][\p{ID_Continue}$‌‍]*/uy, REGEX = /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/y;

/** Where a template literal that begins at `i` ends: a `${ }` in it can hold strings and templates of its own. */
function template(text, i) {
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
    else { const found = eat(COMMENT, text, at) ?? eat(LINE, text, at) ?? eat(DOUBLE, text, at) ?? eat(SINGLE, text, at); if (found) at += found.length - 1; }
  }
  return text.length;
}

function script(text, out, i, end) {
  let last = '', word; // the last thing that is no space and no comment: after it a "/" begins a pattern or divides
  while (i < end) {
    const c = text[i];
    let found;
    if ((found = eat(SPACE, text, i))) { i += found.length; continue; }
    if ((found = eat(COMMENT, text, i) ?? eat(LINE, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    if ((found = eat(DOUBLE, text, i) ?? eat(SINGLE, text, i))) { out.push(['string', i, i += found.length]); last = 'a'; continue; }
    if (c === '`') { out.push(['string', i, i = Math.min(template(text, i), end)]); last = 'a'; continue; }
    if (c === '/' && (!last || '(,=:[!&|?{};+-*%<>~^'.includes(last) || ['return', 'typeof', 'case', 'yield', 'await'].includes(last)) && (found = eat(REGEX, text, i))) { out.push(['string', i, i += found.length]); last = 'a'; continue; }
    if ((word = eat(WORD, text, i))) {
      const next = text.slice(i + word.length, i + word.length + 40);
      if (JS.has(word) && last !== '.' && !/^\s*[:(=.,)]/.test(SOFT.has(word) ? next : '')) out.push(['keyword', i, i + word.length]);
      i += word.length; last = JS.has(word) ? word : 'a'; continue;
    }
    if ((found = eat(NUMBER, text, i))) { out.push(['number', i, i += found.length]); last = 'a'; continue; }
    last = c; i++;
  }
}

function json(text, out, i, end) {
  while (i < end) {
    let found;
    if ((found = eat(COMMENT, text, i) ?? eat(LINE, text, i))) out.push(['comment', i, i += found.length]);
    else if ((found = eat(DOUBLE, text, i))) out.push([/^\s*:/.test(text.slice(i + found.length, i + found.length + 40)) ? 'name' : 'string', i, i += found.length]);
    else if ((found = eat(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y, text, i))) out.push(['number', i, i += found.length]);
    else if ((found = eat(/[A-Za-z_]\w*/y, text, i))) { if (['true', 'false', 'null'].includes(found)) out.push(['keyword', i, i + found.length]); i += found.length; }
    else i++;
  }
}

// a name before a ":" is a property, but not when a "{" comes before the next ";" or "}": then it is part of a selector, as a:hover
const PROPERTY = /\s*:(?![^;{}]*\{)/y, SELECTOR = /[^;{}]*\{/y;
function sheet(text, out, i, end) {
  let last = '{'; // the last sign that is no space
  while (i < end) {
    const c = text[i];
    let found;
    if ((found = eat(SPACE, text, i))) { i += found.length; continue; }
    if ((found = eat(COMMENT, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    if ((found = eat(DOUBLE, text, i) ?? eat(SINGLE, text, i))) out.push(['string', i, i + found.length]);
    else if ((found = eat(/@[\w-]+|!\s*important\b/y, text, i))) out.push(['keyword', i, i + found.length]);
    else if ((found = eat(/#[\da-fA-F]{3,8}(?![\w-])/y, text, i)) && !eat(SELECTOR, text, i)) out.push(['number', i, i + found.length]);
    else if ((found = eat(/[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:%|[a-zA-Z]+)?/y, text, i))) out.push(['number', i, i + found.length]);
    else if ((found = eat(/(?:--|-?[a-zA-Z_\u0080-￿])(?:\\.|[\w\-\u0080-￿])*/y, text, i))) {
      const property = '{;'.includes(last) && (PROPERTY.lastIndex = i + found.length, PROPERTY.test(text));
      // a tag or an attribute in a selector
      const tag = !property && '{};,>+~[('.includes(last) && eat(SELECTOR, text, i);
      if (property || tag) out.push(['name', i, i + found.length]);
    } else found = c;
    last = found[found.length - 1].match(/[\w-]/) ? 'a' : found[found.length - 1];
    i += found.length;
  }
}

function markup(text, out, i, end) {
  while (i < end) {
    let found;
    if ((found = eat(/<!--[\s\S]*?(?:-->|$)/y, text, i))) { out.push(['comment', i, i += found.length]); continue; }
    if ((found = eat(/<![^>]*>|<\?[\s\S]*?\?>/y, text, i))) { out.push(['keyword', i, i += found.length]); continue; }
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
    (raw[1].toLowerCase() === 'style' ? sheet : script)(text, out, i, to);
    i = to;
  }
}

function shell(text, out, i, end) {
  let command = true, loop = false, ends = []; // does a command begin here; the words that close the here-documents of this line
  while (i < end) {
    const c = text[i];
    let found;
    if (c === '\n') {
      i++; command = true; loop = false;
      for (const word of ends) {
        const close = new RegExp(`^\\t*${word}$`, 'mg');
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
    if ((found = eat(/<<(?!<)-?[ \t]*(["']?)([A-Za-z_]\w*)\1/y, text, i))) { ends.push(found.match(/[A-Za-z_]\w*/)[0]); i += found.length; continue; }
    if ((found = eat(/'[^']*'|"(?:\\[\s\S]|[^"\\])*"/y, text, i))) { out.push(['string', i, i += found.length]); command = false; continue; }
    if ((found = eat(/\$(?:\{[^}\n]*\}|[\w#?@*!$-])/y, text, i))) { i += found.length; command = false; continue; }
    if ((found = eat(/[;|&(){}]/y, text, i))) { i++; command = true; continue; }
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

const READERS = { js: script, javascript: script, mjs: script, cjs: script, jsx: script, ts: script, typescript: script, tsx: script, json, jsonc: json, css: sheet, html: markup, xml: markup, svg: markup, sh: shell, shell, bash: shell, zsh: shell };

/** @param {string} text @param {string} [language] @returns {[string, number, number][]} */
export function wordsOf(text, language) {
  const of = String(language ?? '').toLowerCase(), out = [];
  if (Object.hasOwn(READERS, of) && text.length <= MOST) READERS[of](text, out, 0, text.length);
  return out;
}
