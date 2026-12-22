// The hook of the board for the files that `board_build.py --files` writes. The host page gives one object, before board.js runs:
//   globalThis.switchboard = {
//     load(name)              needed: a promise of { css, markup, under } of a look that is not in the page (under: the HTML of #under, if the page has one)
//     shown({ theme, mode })  if the page follows: called in the same frame as each swap and each change of the mode, and one time at the start
//     failed(name, error)     if the page has its own answer: true when it gave one, and the board then says nothing
//   }
(() => {
  const get = async (url, as) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[as](); };
  // the faces of a look are for the document
  const linked = href => document.querySelector(`link[rel="stylesheet"][href="${href}"]`) ? null : new Promise((done, no) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror() { link.remove(); no(new Error(href)); } });
    document.head.append(link);
  });
  globalThis.switchboard = {
    async load(name) {
      const [css, look] = await Promise.all([get(`${name}/look.css`, 'text'), get(`${name}/look.json`, 'json'), linked(`${name}/page.css`)]);
      return { css, ...look };
    },
  };
})();
