// Before the board (ui/gallery/board.js) runs: the data that it reads, and the one hook that it asks for a look.
// The board on a page of the site has one part, or the instruments of that page. Its files are in looks/ (build.py).
{
  const data = {/* DATA */}, base = new URL('../looks/', document.currentScript.src), live = document.getElementById('live');
  const names = [...live.querySelectorAll('.played-cap')].map(cap => cap.slot);
  if (names.length) data.played.bare = Object.fromEntries(names.map(name => [name, data.played.bare[name]])); else delete data.played;
  // a page of the site scrolls: a swipe that begins on these two is of the page
  for (const name of names.filter(name => ['radar', 'bloom'].includes(name))) data.played.bare[name] = data.played.bare[name].replace('data-part=', 'data-swipe="page" data-part=');
  document.head.append(Object.assign(document.createElement('script'), { type: 'application/json', id: 'fronts', textContent: JSON.stringify(data) }));

  // the look that a person picked goes with them from page to page; an address that names one is stronger
  const KEY = 'library look', kept = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } })();
  if (data.fronts[kept?.theme] && !new URLSearchParams(location.search).has('theme')) try { history.replaceState(null, '', `?${new URLSearchParams(kept)}${location.hash}`); } catch { /* a page with no address of its own */ }

  const get = async (path, as) => { const r = await fetch(new URL(path, base)); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r[as](); };
  const came = (tag, more) => new Promise((done, no) => { document.head.append(Object.assign(document.createElement(tag), more, { onload: done, onerror() { this.remove(); no(new Error(more.href ?? more.src)); } })); });
  const faces = name => { const { href } = new URL(`${name}/page.css`, base); return [...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href === href) ? null : came('link', { rel: 'stylesheet', href }); };
  const line = document.getElementById('look-line'), bar = document.getElementById('themes');
  globalThis.switchboard = {
    async load(name) {
      const [css, look] = await Promise.all([get(`${name}/${live.dataset.css ?? 'look'}.css`, 'text'), get(`${name}/${live.dataset.page}.json`, 'json'), faces(name)]);
      if (names.length && !globalThis.switchboardLooks?.[name]) await came('script', { src: new URL(`${name}/instruments.js`, base).href });
      return { css, ...look };
    },
    shown({ theme, mode }) {
      const look = data.fronts[theme], chip = bar.querySelector(`[value="${theme}"]`);
      const text = look.invented ? 'A playground look, yours to take' : 'The look of an app, an example';
      if (line.textContent !== text) line.textContent = text;
      try { sessionStorage.setItem(KEY, JSON.stringify({ theme, mode })); } catch { /* private: the look stays for this page */ }
      // the row moves, the page does not
      if (chip && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: chip.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft - (bar.clientWidth - chip.offsetWidth) / 2 });
    },
  };
}
