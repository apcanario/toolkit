{
  const data = {"lib":"@layer art {\n[data-art] { position: absolute !important; pointer-events: none !important; inset: 0; z-index: -1; display: block; margin: 0; overflow: clip; contain: layout style; }\n[data-with-art] { position: relative; isolation: isolate; }\n[data-part=\"button\"][data-kind=\"main\"] { width: var(--a-main-wide, revert-layer); }\n@media (prefers-reduced-motion: reduce) { [data-art], [data-art]::before, [data-art]::after, [data-art] *, [data-art] *::before, [data-art] *::after { animation: none !important; transition: none !important; } }\n@media (forced-colors: active) { [data-art] { display: none !important; } }\n}\n[hidden] { display: none !important; }\n:where(html:has([data-part=\"sheet\"]:modal)) { overflow: hidden; }\n:where(input:not([type=\"range\"], [type=\"checkbox\"], [type=\"radio\"]), textarea, select) { font-size: max(16px, 1em); }\n[data-part=\"search\"] input::-webkit-search-cancel-button { display: none; }\n:where([data-part=\"table\"]) { overflow: auto; max-width: 100%; }\n:where([data-part=\"table\"] table) { width: 100%; border-collapse: separate; border-spacing: 0; }\n:where([data-part=\"table\"]) :where(th, td) { text-align: start; white-space: nowrap; }\n:where([data-part=\"table\"]) :where(th, td)[data-number] { text-align: end; font-variant-numeric: tabular-nums; }\n:where([data-part=\"table\"] caption) { position: sticky; inset-inline-start: 0; width: max-content; text-align: start; }\n:where([data-part=\"table\"] thead th) { position: sticky; top: 0; z-index: 1; }\n:where([data-part=\"table\"] tr > :first-child) { position: sticky; inset-inline-start: 0; }\n:where([data-part=\"table\"] thead tr > :first-child) { z-index: 2; }\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n \n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n \n\n\n\n\n\n","frame":":host { all: initial; display: block; }\n[data-grid] { display: grid; height: 100%; gap: 4px 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 230px 214px 214px 214px 214px 214px; }\n[data-item]:where(:not(button)) { display: grid; grid-template: minmax(0, 1fr) 24px / minmax(0, 1fr); gap: 6px; min-width: 0; min-height: 0; contain: size; content-visibility: auto; }\n[data-cell] { all: initial; forced-color-adjust: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); min-width: 0; min-height: 0; }\n[data-cell] > [data-part=\"toast\"] { order: 1; }\n[data-form] { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); grid-template-rows: 366px 366px 220px 158px 180px 180px 236px 266px 222px 266px 366px 320px; }\n:host([data-mode=\"dark\"]) [data-cell] [type=\"date\"] { color-scheme: dark; }\n:host([data-mode=\"light\"]) [data-cell] { color-scheme: light; }\n@media (min-width: 720px) { [data-form] { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 394px 220px 180px 266px 266px 366px; } }\n@media (min-width: 1000px) { [data-form] { grid-template: \"a b c\" 220px \"a b d\" 158px / minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr); } [data-form] > [data-item] { grid-area: auto; } [data-form] > :nth-child(-n+2) { grid-row: 1 / 3; } [data-form] { grid-auto-rows: 236px 266px 366px; } [data-form] > [data-item=\"table\"] { grid-column: span 2; } }\n[data-board] { display: block; }\n[data-board-group] { display: block; }\n[data-board-name] { min-height: 82px; } [data-board-group=\"actions\"] > [data-board-name] { min-height: 44px; }\n[data-board-undrawn] { grid-area: 1 / 1; display: grid; place-content: center; } [data-board-undrawn] ~ [data-cell] { grid-area: 1 / 1; }  :is([data-board-waits], [data-board-sleeps]) > * { display: none !important; }\n[data-board-tiles] > [data-item=\"popover\"], [data-board-tiles] > [data-item=\"menu\"], [data-board-tiles] > [data-item=\"tooltip\"], [data-board-tiles] > [data-item=\"toolbar\"], [data-board-tiles] > [data-item=\"tag\"], [data-board-tiles] > [data-item=\"top-bar\"], [data-board-tiles] > [data-item=\"breadcrumbs\"], [data-board-tiles] > [data-item=\"many-tabs\"], [data-board-tiles] > [data-item=\"dialog\"] { min-height: 172px; }\n[data-board-tiles] { display: grid; gap: 8px 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); contain-intrinsic-height: auto 1000px; }\n[data-board-tiles] > [data-item] { grid-area: auto; min-height: 230px; }\n[data-board-tiles] > :is([data-board-plain], [data-board-wide]) { grid-column: 1 / -1; }\n[data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"], [data-item=\"alert\"]) { min-height: 366px; } [data-board-tiles] > [data-item=\"fixed-fields\"] { min-height: 232px; } [data-board-tiles] > [data-item=\"form-buttons\"] { min-height: 172px; } [data-board-tiles] > [data-item=\"card\"] { min-height: 244px; }\n[data-board-tiles] > :is([data-item=\"select\"], [data-item=\"search\"], [data-item=\"combobox\"], [data-item=\"multiselect\"]) { min-height: 180px; } [data-board-tiles] > [data-item=\"waiting\"] { min-height: 246px; } [data-board-tiles] > [data-item=\"danger\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"link\"] { min-height: 266px; } [data-board-tiles] > [data-item=\"checkbox\"] { min-height: 276px; } [data-board-tiles] > [data-item=\"radio\"] { min-height: 228px; } [data-board-tiles] > [data-item=\"table\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"form\"] { min-height: 550px; } [data-board-tiles] > [data-item=\"side-nav\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"pagination\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"nothing-here\"] { min-height: 276px; } [data-board-tiles] > [data-item=\"work-table\"] { min-height: 506px; } [data-board-tiles] > [data-item=\"pick-rows\"] { min-height: 516px; } [data-board-tiles] > [data-item=\"side-panel\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"table-bar\"] { min-height: 306px; } [data-board-tiles] > [data-item=\"record-facts\"] { min-height: 530px; } [data-board-tiles] > [data-item=\"right-click\"] { min-height: 206px; } [data-board-tiles] > [data-item=\"field-extras\"] { min-height: 368px; } [data-board-tiles] > [data-item=\"date-range\"] { min-height: 226px; } [data-board-tiles] > [data-item=\"range-slider\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"edit-in-place\"] { min-height: 264px; } [data-board-tiles] > [data-item=\"upload\"] { min-height: 520px; } [data-board-tiles] > [data-item=\"page-head\"] { min-height: 346px; } [data-board-tiles] > [data-item=\"form-steps\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"tree\"] { min-height: 292px; } [data-board-tiles] > [data-item=\"open-rows\"] { min-height: 440px; } [data-board-tiles] > [data-item=\"table-in-levels\"] { min-height: 540px; } [data-board-tiles] > [data-item=\"filter-rules\"] { min-height: 790px; } [data-board-tiles] > [data-item=\"two-lists\"] { min-height: 980px; } [data-board-tiles] > [data-item=\"comments\"] { min-height: 1070px; } [data-board-tiles] > [data-item=\"large-picture\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"machine-mark\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"month\"] { min-height: 418px; } [data-board-tiles] > [data-item=\"date\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"any-colour\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"at-name\"] { min-height: 240px; } [data-board-tiles] > [data-item=\"text-editor\"] { min-height: 470px; } [data-board-tiles] > [data-item=\"picture-row\"] { min-height: 380px; } [data-board-tiles] > [data-item=\"chart\"] { min-height: 660px; } [data-board-tiles] > [data-item=\"plan\"] { min-height: 730px; } [data-board-tiles] > [data-item=\"doors\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"compare\"] { min-height: 460px; } [data-board-tiles] > [data-item=\"stage\"] { min-height: 500px; } [data-board-tiles] > [data-item=\"handles\"] { min-height: 990px; } [data-board-tiles] > [data-item=\"page-strip\"] { min-height: 640px; } [data-board-tiles] > [data-item=\"signature\"] { min-height: 490px; } [data-board-tiles] > [data-item=\"file-preview\"] { min-height: 620px; } [data-board-tiles] > [data-item=\"foot-bar\"] { min-height: 172px; } [data-board-tiles] > [data-item=\"stars\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"two-panes\"] { min-height: 230px; } [data-board-tiles] > [data-item=\"large-number\"] { min-height: 570px; } [data-board-tiles] > [data-item=\"history\"] { min-height: 590px; } [data-board-tiles] > [data-item=\"number-field\"] { min-height: 262px; } [data-board-tiles] > [data-item=\"switch-field\"] { min-height: 298px; } [data-board-tiles] > [data-item=\"tag-field\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"huge-table\"] { min-height: 430px; } [data-board-tiles] > [data-item=\"list-to-select\"] { min-height: 310px; } [data-board-tiles] > [data-item=\"person\"] { min-height: 306px; } [data-board-tiles] > [data-item=\"error-page\"] { min-height: 466px; } [data-board-tiles] > [data-item=\"used-space\"] { min-height: 576px; } [data-board-tiles] > [data-item=\"grey-forms\"] { min-height: 296px; } [data-board-tiles] > [data-item=\"button-group\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"pick-in-levels\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"time-field\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"cut-words\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"message-to-close\"] { min-height: 596px; } [data-board-tiles] > [data-item=\"app-message\"] { min-height: 186px; } [data-board-tiles] > [data-item=\"move-by-hand\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"count\"] { min-height: 260px; }\n@media (prefers-reduced-motion: reduce) { [data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"], [data-item=\"fixed-fields\"], [data-item=\"checkbox\"], [data-item=\"radio\"]) :is(input, textarea) { will-change: transform; } }\n@media (max-width: 359px) { [data-board-tiles] { grid-template-columns: minmax(0, 1fr); } }\n@media (min-width: 720px) {\n[data-board-tiles] { gap: 12px 16px; } [data-board-tiles] > :is([data-board-plain], [data-board-wide]) { grid-column: auto; }\n[data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"]) { min-height: 394px; } [data-board-tiles] > [data-item=\"table\"] { min-height: 366px; }\n}\n@media (min-width: 1000px) { [data-board-tiles] { grid-template-columns: repeat(auto-fill, minmax(288px, 1fr)); } }\n@media (max-width: 359px) { [data-grid] { grid-template-columns: minmax(0, 1fr); grid-template-rows: 230px; grid-auto-rows: 214px; } }\n@media (min-width: 720px) {\n[data-grid] { gap: 8px 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: 226px repeat(3, minmax(210px, 1fr)); }\n}\n@media (min-width: 1000px) {\n[data-grid] { grid-template-areas: \"button choice switch slider slider\" \"tabs tabs sheet disclosure pager\" \"field card sheet row toast\"; grid-template-rows: minmax(226px, 1.1fr) minmax(204px, 1fr) minmax(204px, 1fr); grid-template-columns: repeat(5, minmax(0, 1fr)); }\n[data-grid] > [data-item] { grid-area: var(--item); }\n}\n@media (min-width: 1700px) {\n[data-grid] { gap: 12px 20px; grid-template-areas: \"button choice switch slider slider tabs\" \"sheet disclosure disclosure pager field field\" \"sheet card card row row toast\"; grid-template-rows: minmax(226px, 1fr) minmax(214px, 1fr) minmax(214px, 1fr); grid-template-columns: repeat(6, minmax(0, 1fr)); }\n}\n@media (min-width: 720px) and (max-width: 999px) { [data-board-tiles] > [data-item=\"toolbar\"] { min-height: 264px; } }\n[data-board-tiles] > [data-item=\"code-block\"] { min-height: 320px; }\n[data-board-tiles] > [data-item=\"qr-code\"] { min-height: 460px; }\n[data-board-tiles] > [data-item=\"skip-link\"] { min-height: 170px; }\n[data-item=\"button\"]{--item:button}[data-item=\"choice\"]{--item:choice}[data-item=\"switch\"]{--item:switch}[data-item=\"slider\"]{--item:slider}[data-item=\"tabs\"]{--item:tabs}[data-item=\"sheet\"]{--item:sheet}[data-item=\"disclosure\"]{--item:disclosure}[data-item=\"pager\"]{--item:pager}[data-item=\"field\"]{--item:field}[data-item=\"card\"]{--item:card}[data-item=\"row\"]{--item:row}[data-item=\"toast\"]{--item:toast}:where([data-part=\"slider\"]){--at:0.7}[data-grid]{display:block!important}[data-grid]>[data-item]{display:block!important;height:100%;contain:none!important;content-visibility:visible!important}[data-cell]{height:100%}[data-cell=\"drawer\"]{contain:layout paint}","fronts":{"minimal":{"name":"minimal","new":{"modes":[],"parts":[]},"invented":true},"esc":{"name":"esc","new":{"modes":["light"],"parts":["switch","pager","field","row","toast"]}},"ram":{"name":"ram","new":{"modes":["dark"],"parts":["switch","slider"]}},"wado":{"name":"wado","new":{"modes":[],"parts":["switch","slider","tabs","pager","toast"]}},"rdr":{"name":"rdr","new":{"modes":["light"],"parts":["switch","sheet","disclosure","field","row","toast"]}},"academy":{"name":"academy","new":{"modes":[],"parts":["choice","switch","slider","field","toast"]}},"rstr":{"name":"rstr","new":{"modes":["light"],"parts":["disclosure","row","toast"]}},"rlx":{"name":"rlx","new":{"modes":[],"parts":["button","choice","switch","slider","tabs","sheet","disclosure","pager","field","card","row","toast"]}},"grv":{"name":"grv","new":{"modes":["dark"],"parts":["disclosure","row","toast"]}},"portfolio":{"name":"portfolio","new":{"modes":[],"parts":["choice","switch","slider","sheet","field","toast"]}},"rcl":{"name":"rcl","new":{"modes":[],"parts":["slider","toast"]}},"fantasy":{"name":"fantasy","new":{"modes":[],"parts":[]},"invented":true},"scifi":{"name":"scifi","new":{"modes":[],"parts":[]},"invented":true},"eightbit":{"name":"eightbit","new":{"modes":[],"parts":[]},"invented":true},"tube":{"name":"tube","new":{"modes":[],"parts":[]},"invented":true}}}, base = new URL('../looks/', document.currentScript.src), live = document.getElementById('live');
  const names = [...live.querySelectorAll('.played-cap')].map(cap => cap.slot);
  if (names.length) data.played.bare = Object.fromEntries(names.map(name => [name, data.played.bare[name]])); else delete data.played;
  document.head.append(Object.assign(document.createElement('script'), { type: 'application/json', id: 'fronts', textContent: JSON.stringify(data) }));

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
      const text = look.invented ? 'A theme made for armory, yours to take' : 'The theme of an app, yours to take';
      if (line.textContent !== text) line.textContent = text;
      try { sessionStorage.setItem(KEY, JSON.stringify({ theme, mode })); } catch { /* private: the look stays for this page */ }
      if (chip && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: chip.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft - (bar.clientWidth - chip.offsetWidth) / 2 });
    },
  };
}
'use strict';
{
const $core = (() => {
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'aria-busy', 'hidden', 'min', 'max', 'data-text', 'data-at', 'data-count', 'data-is', 'data-controlled', 'src'];
let ids = 0;

function define(name, part) { PARTS.set(name, part); }

const all = (el, selector) => [...el.querySelectorAll(selector)];
const within = (el, selector) => [...el.matches?.(selector) ? [el] : [], ...all(el, selector)];
const named = (el, name) => el.querySelector(`[data-el="${name}"]`);
const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
const partOf = (e, name) => e.target.closest?.(`[data-part="${name}"]`);
const idOf = (el, root) => { while (!el.id) { const id = `part-${++ids}`; if (!root.getElementById(id)) el.id = id; } return el.id; };
const isSeen = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && !el.closest('details:not([open]) > :not(summary)');
const holdTop = (box, top = box.scrollTop) => { setTimeout(() => setTimeout(() => { if (box.scrollTop !== top) box.scrollTop = top; })); };
const is = (el, name) => el.getAttribute(name) === 'true';
const isOff = el => el.disabled || is(el, 'aria-disabled');
const isControlled = el => el.hasAttribute('data-controlled');
const send = (el, detail) => el.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail })) && !isControlled(el);
const write = (el, text) => {
  const node = [...el?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
function turn(el, state) {
  if (!el || isOff(el)) return;
  const on = !is(el, state);
  if (send(el, { on })) set(el, state, on);
}

function redrawn(el, item, id, root, focused, find) {
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (now === el && el.contains(item)) return false;
  if (now) {
    sync(now);
    if (focused && (!root.activeElement || root.activeElement === document.body)) find(now)?.focus();
  }
  return true;
}

const free = item => !isOff(item) && !item.hidden;
const chosen = (items, state) => items.find(i => is(i, state));
function rove(items, on) {
  const stop = on && free(on) ? on : items.find(free);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
}
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
function pick(group, item, root, { items, state, many = false }) {
  if (isOff(item) || (!many && is(item, state))) return;
  const value = valueOf(item), on = !many || !is(item, state), focused = item === root.activeElement, id = group.id, go = send(group, { value, on, item });
  if (redrawn(group, item, id, root, focused, now => all(now, items).find(i => valueOf(i) === value)) || !go) return;
  if (many) set(item, state, on);
  else for (const other of all(group, items)) set(other, state, other === item);
  sync(group);
}
function arrows(e, group, root, kind) {
  const item = e.target.closest?.(kind.items);
  if (!item || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = all(group, kind.items).filter(free), at = list.indexOf(item), next = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
  const to = { ArrowRight: at + next, ArrowLeft: at - next, Home: 0, End: list.length - 1, ...kind.upDown && { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  goal.focus();
  if (!kind.many) pick(group, goal, root, kind);
}

const owed = new Set();
const pay = one => { if (owed.delete(one) && !one.e.defaultPrevented) one.run(); };
function afterReset(e, run) { const one = { e, run }; owed.add(one); setTimeout(resetDone); }
const resetDone = () => { for (const one of owed) if (!one.e.eventPhase) pay(one); };

const ASKED = new WeakMap(), waits = new Set();
let art, coming;
function asked(root) {
  const at = root.documentElement ?? root.querySelector?.('[data-place]'), names = at && getComputedStyle(at).getPropertyValue('--a-art').trim();
  if (at) ASKED.set(root, names === 'none' ? '' : names);
}
function adorn(el, root) {
  if (!ASKED.has(root)) asked(root);
  const names = ASKED.get(root);
  if (art) art.adorn(el, names);
  else if (names) {
    waits.add(root);
    coming ??= import('./art.js').then(file => { art = file; for (const one of waits) for (const el of all(one, EACH)) adorn(el, one); waits.clear(); }, error => { console.error(error); coming = undefined; }); // it did not come: the next look at a part asks again
  }
}

const look = (el, root) => { adorn(el, root); const part = PARTS.get(el.dataset.part); part?.strokes?.(el); if (!isControlled(el)) part?.sync?.(el, root); };
function sync(el) {
  resetDone();
  const root = el.getRootNode();
  if (el === root) asked(root);
  for (const one of within(el, EACH)) look(one, root);
  for (const part of PARTS.values()) part.opens?.(el, root);
}

function turned(e) {
  const at = e.target, back = e.key === 'ArrowRight';
  if (!back && e.key !== 'ArrowLeft' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !at.matches?.('input:is([type="range"], [type="radio"])') || getComputedStyle(at).direction !== 'rtl' || getComputedStyle(at).writingMode !== 'horizontal-tb') return; // one that stands upright has its least value below with rtl
  if (at.type === 'radio') {
    const list = all(at.getRootNode(), 'input[type="radio"]').filter(one => one === at || one.name && one.name === at.name && one.form === at.form && !one.matches(':disabled') && isSeen(one)), to = list[(list.indexOf(at) + (back ? -1 : 1) + list.length) % list.length];
    e.preventDefault();
    if (to !== at) { to.focus(); to.click(); }
    return;
  }
  if (at.step === 'any') return;
  e.preventDefault();
  const was = at.value;
  if (back) at.stepDown(); else at.stepUp();
  if (at.value !== was) for (const type of ['input', 'change']) at.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController(), { signal } = off;
  for (const type of new Set([...PARTS.values()].flatMap(part => Object.keys(part.on ?? {})))) root.addEventListener(type, resetDone, { signal, capture: true });
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    root.addEventListener(type, e => handler(e, root), { signal, capture: ['close', 'cancel', 'invalid', 'submit', 'beforetoggle', 'toggle', 'load', 'error'].includes(type) });
  }
  root.addEventListener('keydown', turned, { signal });
  sync(root);
  root.addEventListener('reset', /** @param {any} e */ ({ target }) => setTimeout(() => { if (target.isConnected) sync(target); }), { signal });
  addEventListener('pageshow', () => sync(root), { signal });
  const seen = new MutationObserver(records => {
    resetDone();
    const added = new Set(), changed = new Set();
    const round = el => { for (let up = el?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up); };
    const spoken = out => { if (out) round(root.getElementById(out.getAttribute('for'))); };
    for (const r of records) {
      if (ASKED.get(root) && ((r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest('[data-art]') || r.addedNodes.length && [...r.addedNodes].every(node => /** @type {any} */ (node).hasAttribute?.('data-art')))) continue;
      const at = /** @type {any} */ (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      round(at);
      spoken(at?.closest('output[for]'));
      for (const node of r.removedNodes) if (node.nodeType === 1) for (const el of within(node, EACH)) if (!el.isConnected) { art?.unart(el); PARTS.get(el.dataset.part)?.gone?.(el); }
      for (const node of r.addedNodes) if (node.nodeType === 1) { added.add(node); within(node, 'output[for]').forEach(spoken); }
    }
    const inAdded = el => !!el && (added.has(el) || inAdded(el.parentElement));
    for (const el of added) if (el.isConnected && !inAdded(el.parentElement)) sync(el);
    for (const el of changed) if (el.isConnected && !inAdded(el)) look(el, root);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
  return () => { off.abort(); seen.disconnect(); waits.delete(root); if (art) for (const el of all(root, EACH)) art.unart(el); roots.delete(root); };
}
return { define, all, within, named, set, give, partOf, idOf, isSeen, holdTop, isOff, isControlled, send, write, turn, redrawn, chosen, rove, pick, arrows, afterReset, resetDone, sync, mount };
})();
const $entry = (() => {
const { afterReset, all, give, idOf, isControlled, named, partOf, send, set } = $core;

const outside = (form, selector) => form.localName !== 'form' ? [] : [...Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form)].filter(one => !form.contains(one)).map(one => one.closest(selector)).filter(Boolean);

function withSets(selector, again) {
  const watched = new WeakSet();
  return el => { for (let set = el.parentElement?.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) {
    if (watched.has(set)) continue;
    const here = set;
    watched.add(here);
    new MutationObserver(() => all(here, selector).forEach(again)).observe(here, { attributeFilter: ['disabled'] });
  } };
}

const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

const entry = name => ({
  sync(el, root) {
    const input = named(el, 'input'), label = named(el, 'label'), error = named(el, 'error');
    if (!input) return;
    if (label?.localName === 'label' && !label.contains(input)) give(label, 'for', idOf(input, root));
    const wrong = !!error && !error.hidden && error.textContent.trim() !== '';
    if (error) give(error, 'role', 'alert');
    const own = [named(el, 'hint'), error].filter(Boolean).map(x => idOf(x, root)), others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && !own.includes(id));
    const ids = [...others, ...own.filter(id => { const x = root.getElementById(id); return x && !x.hidden && x.textContent.trim(); })].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
    if (error) set(input, 'aria-invalid', wrong);
  },
  on: {
    input(e) { judge(partOf(e, name), false); },
    change(e) { judge(partOf(e, name), true); },
    invalid(e) { judge(partOf(e, name), true); },
    reset(e) { const { target } = e; afterReset(e, () => { const mine = `[data-part="${name}"]`; for (const el of [...all(target, mine), ...outside(target, mine)]) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});
return { outside, withSets, judge, entry };
})();
const $hang = (() => {
const { all, isControlled, send, set } = $core;

const GAP = 4, EDGE = 8, OPEN = ':popover-open'; // px: between the button and the box, and from the box to the edge of the window
const hung = new WeakMap(); // box -> what ends its hold
const used = new WeakMap(); // box -> what it was opened at: the focus goes back to there
const pressed = new WeakMap(); // box -> the one of its buttons that opened it
const given = new WeakSet(); // the boxes that hide() has closed: the focus is back already, and the browser tells of it later
const alone = new WeakSet(); // the boxes that had one button when they opened: the next one that is alone is that one, whatever its value
const open = []; // the boxes that are open, the last one on top: { box, close }

const openersOf = (box, root) => all(root, `[popovertarget="${CSS.escape(box.id)}"]`).filter(button => box.id && !box.contains(button));
const kindOf = name => name.startsWith('[') ? name : `[data-part="${name}"]`;
const boxOf = (button, name, root) => { const box = button && root.getElementById(button.getAttribute('popovertarget')); return box?.matches(kindOf(name)) && !box.contains(button) ? box : null; };
const isOpen = box => box.matches(OPEN);

const PAIR = '[data-part="split-button"]';
const holderOf = (box, at) => { const pair = box.matches(`${PAIR} > [data-part="menu"]`) && box.parentElement; return pair && at.nodeType === 1 && pair.contains(at) ? pair : at; };
const above = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
function inView(at) {
  let { left, top, right, bottom } = at.getBoundingClientRect();
  const cut = r => { left = Math.max(left, r.left); top = Math.max(top, r.top); right = Math.min(right, r.right); bottom = Math.min(bottom, r.bottom); };
  const { clientWidth, clientHeight } = document.documentElement;
  cut({ left: 0, top: 0, right: clientWidth, bottom: clientHeight });
  const point = at.nodeType !== 1;
  for (let el = point ? at.of : at, on = true, out = false; on && el; el = above(el)) {
    const s = getComputedStyle(el);
    if (out && s.position === 'static' && s.transform === 'none' && s.translate === 'none' && s.scale === 'none' && s.rotate === 'none' && s.filter === 'none' && !/paint|layout|strict|content/.test(s.contain)) continue;
    out = s.position === 'absolute';
    if (el !== at && el !== document.body && el !== document.documentElement && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) cut(el.getBoundingClientRect());
    on = s.position !== 'fixed'; // what is over the page is fixed too
  }
  return point ? right >= left && bottom >= top : right > left && bottom > top;
}

const own = new WeakMap(); // box -> its own size, with no limit but the window
function measure(box, put) {
  const scrolled = [box, ...all(box, '*')].filter(el => el.scrollTop || el.scrollLeft).map(el => [el, el.scrollTop, el.scrollLeft]);
  put('--hang-high', 'none');
  own.set(box, [box.offsetWidth, box.offsetHeight]);
  return () => { for (const [el, top, left] of scrolled) { if (el.scrollTop !== top) el.scrollTop = top; if (el.scrollLeft !== left) el.scrollLeft = left; } };
}
function place(box, at, anew = true) {
  const r = holderOf(box, at).getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement, rtl = getComputedStyle(at.nodeType === 1 ? at : box).direction === 'rtl';
  const fits = { over: r.top - GAP - EDGE, under: high - EDGE - r.bottom - GAP, left: r.left - GAP - EDGE, right: wide - EDGE - r.right - GAP };
  const put = (name, value) => { if (box.style.getPropertyValue(name) !== value) box.style.setProperty(name, value); };
  put('--hang-wide', `${Math.max(0, wide - 2 * EDGE)}px`);
  put('--hang-at', `${r.width}px`); // for a box that is as wide as what it hangs on
  const restore = anew || !own.has(box) ? measure(box, put) : null, [w, h] = own.get(box), [ahead, back] = rtl ? ['left', 'right'] : ['right', 'left'];
  const beside = box.dataset.side === 'beside' ? fits[ahead] >= w ? ahead : fits[back] >= w ? back : null : null;
  const [first, other] = box.dataset.side === 'over' ? ['over', 'under'] : ['under', 'over'], side = beside ?? (fits[first] >= h || fits[first] >= fits[other] ? first : other);
  const most = Math.max(0, beside ? high - 2 * EDGE : fits[side]), tall = Math.min(h, most);
  const keep = (v, size, room) => Math.round(Math.max(EDGE, Math.min(v, room - EDGE - size)));
  put('--hang-high', `${Math.floor(most)}px`);
  put('left', `${keep(side === 'left' ? r.left - GAP - w : side === 'right' ? r.right + GAP : rtl !== (at.nodeType === 1 && box.dataset.from === 'end') ? r.right - w : r.left, w, wide)}px`);
  put('top', `${keep(side === 'over' ? r.top - GAP - tall : side === 'under' ? r.bottom + GAP : r.top, tall, high)}px`);
  restore?.();
  set(box, 'data-hangs', side);
}

const usedBy = box => pressed.get(box) ?? used.get(box);
const press = (box, button) => { used.set(box, button); pressed.set(box, button); };
function drawn(old, all) {
  const value = old.getAttribute('value'), same = all.filter(button => value !== null ? button.getAttribute('value') === value : !button.hasAttribute('value'));
  return (old.id && all.find(button => button.id === old.id)) || (same.length === 1 ? same[0] : null);
}
const tell = (box, root, on) => { if (isControlled(box)) return; const all = openersOf(box, root), one = pressed.get(box); for (const button of all) set(button, 'aria-expanded', on && (button === one || !all.includes(one))); };
function hang(box, at, close = () => hide(box)) {
  hung.get(box)?.();
  const off = new AbortController();
  const isEl = at.nodeType === 1, home = (isEl ? at : box).getRootNode();
  let asked = 0, looked = 0, last = '';
  const stop = () => { off.abort(); sizes.disconnect(); cancelAnimationFrame(asked); cancelAnimationFrame(looked); hung.delete(box); leave(box); };
  const again = (anew = true) => {
    if (!box.isConnected) { tell(box, home, false); return stop(); }
    if (!isOpen(box)) return stop();
    const old = pressed.get(box);
    if (old && !old.isConnected) {
      const all = openersOf(box, home), now = alone.has(box) && all.length === 1 ? all[0] : drawn(old, all), held = used.get(box);
      if (!now) return close();
      pressed.set(box, now);
      if (!held || held.nodeType === 1 && !held.isConnected) used.set(box, now);
      if (isEl && !at.isConnected) at = now;
      tell(box, home, true);
    }
    if (inView(at)) place(box, at, anew); else close();
  };
  const look = () => { looked = requestAnimationFrame(look); const r = holderOf(box, at).getBoundingClientRect(), now = [r.x, r.y, r.width, r.height, at.isConnected, pressed.get(box)?.isConnected, box.isConnected].join(); if (now !== last) { const first = !last; last = now; if (!first) again(false); } };
  const sizes = new ResizeObserver(() => { cancelAnimationFrame(asked); asked = requestAnimationFrame(() => again()); });
  hung.set(box, stop);
  enter(box, close);
  addEventListener('resize', () => again(), { signal: off.signal });
  box.addEventListener('beforetoggle', e => { if (e.target === box && e.newState === 'closed') stop(); }, { signal: off.signal });
  sizes.observe(box);
  place(box, at);
  look();
  return stop;
}
const leave = box => { const i = open.findIndex(one => one.box === box); if (i >= 0) open.splice(i, 1); if (!open.length) document.removeEventListener('keydown', escape, true); };
function enter(box, close) { leave(box); open.push({ box, close }); document.addEventListener('keydown', escape, true); }
function escape(e) {
  while (open.length && !isOpen(open.at(-1).box)) leave(open.at(-1).box);
  const top = open.at(-1);
  if (e.key !== 'Escape' || e.isComposing || !top || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  top.close();
}

function show(box, at) {
  if (at) used.set(box, at);
  if (at && !isOpen(box)) { if (at.nodeType === 1 && openersOf(box, box.getRootNode()).includes(at)) pressed.set(box, at); else pressed.delete(box); }
  if (!isOpen(box)) box.showPopover(at?.nodeType === 1 ? { source: at } : {});
  if (!isOpen(box)) return false;
  if (!hung.has(box)) hold(box, box.getRootNode());
  return true;
}
function hide(box) {
  if (!isOpen(box)) return;
  box.hidePopover();
  back(box);
  given.add(box);
}
const openerOf = (box, root) => { const at = used.get(box); return at && (at.nodeType !== 1 || at.isConnected) ? at : openersOf(box, root)[0]; };
function hold(box, root) {
  const all = openersOf(box, root);
  if (pressed.get(box)?.isConnected === false) pressed.delete(box);
  const at = openerOf(box, root);
  if (!pressed.has(box) && all.includes(at)) pressed.set(box, at);
  if (all.length === 1) alone.add(box); else alone.delete(box);
  if (at) hang(box, at);
}
function back(box) {
  const root = box.getRootNode(), at = root.activeElement, opener = openerOf(box, root);
  if ((!at || at === document.body || box.contains(at)) && (root.nodeType !== 9 || !document.activeElement || document.activeElement === document.body || box.contains(document.activeElement))) opener?.focus?.({ preventScroll: true });
}

const holds = (box, el) => box.contains(el) || open.some(one => one.box !== box && one.box.contains(el) && used.get(one.box)?.nodeType === 1 && box.contains(used.get(one.box)));
const listens = (name, refuses = () => false, more = _ => ({})) => ({
  click(e, root) { const button = e.target.closest?.('[popovertarget]'), box = boxOf(button, name, root); if (box) press(box, button); },
  beforetoggle(e, root) {
    const box = e.target, on = e.newState === 'open';
    if (!box.matches?.(kindOf(name)) || on && isOpen(box)) return;
    if (on && refuses(box)) return e.preventDefault();
    const go = send(box, { open: on, ...more(box) });
    if (on && !go && !isControlled(box)) return e.preventDefault();
    tell(box, root, on);
    if (on) { given.delete(box); enter(box, () => hide(box)); }
    if (on) requestAnimationFrame(() => { if (box.isConnected && isOpen(box) && !hung.has(box)) hold(box, root); });
    else { hung.get(box)?.(); leave(box); }
  },
  toggle(e) { if (e.target.matches?.(kindOf(name)) && e.newState === 'closed' && !isOpen(e.target) && !given.delete(e.target)) back(e.target); },
  focusout(e, root) {
    const to = e.relatedTarget;
    if (!to) return;
    for (let box = e.target.closest?.(kindOf(name)); box; box = box.parentElement?.closest(kindOf(name))) if (isOpen(box) && !holds(box, to) && !openersOf(box, root).includes(to)) box.hidePopover();
  },
});
return { openersOf, boxOf, isOpen, place, usedBy, hang, show, hide, listens };
})();
const $skip = (() => {
const { give } = $core;

function skip(e, link) {
  const [page, id] = link?.getAttribute('href')?.split('#') ?? [], root = link?.getRootNode();
  if (!id || page && link.href.split('#')[0] !== location.href.split('#')[0]) return;
  let goal = root.getElementById(id);
  try { goal ??= root.getElementById(decodeURIComponent(id)); } catch { /* a % that stands for itself */ }
  if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
  goal.scrollIntoView({ block: 'start' });
}
return { skip };
})();
const $button = (() => {
const { define, partOf, turn } = $core;

define('button', {
  on: { click(e) { const el = partOf(e, 'button'); if (el?.hasAttribute('aria-pressed')) turn(el, 'aria-pressed'); } },
});
return {  };
})();
const $choice = (() => {
const { all, arrows, chosen, define, give, isControlled, named, partOf, pick, rove, set, sync } = $core;

const PART = 'choice', ITEMS = '[data-el="item"]';
const kind = el => { const many = el.hasAttribute('data-many'); return { items: ITEMS, state: many ? 'aria-pressed' : 'aria-checked', many, upDown: true }; };
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
const carrierOf = el => { const one = named(el, 'value'); return one?.localName === 'textarea' ? one : null; };
const linesOf = carrier => carrier.value.split('\n').filter(Boolean);
const said = new WeakMap(); // the textarea -> the lines that it and the items last said

function agree(el, items, { state, many }) {
  const carrier = carrierOf(el), on = () => items.filter(item => item.getAttribute(state) === 'true').map(valueOf).join('\n');
  if (!carrier || !items.length) return;
  give(carrier, 'autocomplete', 'off');
  const had = said.get(carrier);
  if (had === undefined && !carrier.value) carrier.defaultValue = on();
  else if (carrier.value !== had) {
    const lines = linesOf(carrier), now = items.filter(item => lines.includes(valueOf(item)));
    for (const item of items) set(item, state, many ? now.includes(item) : item === now[0]);
  }
  if (carrier.value !== on()) carrier.value = on();
  said.set(carrier, carrier.value);
}
function heard(el, does) {
  if (!isControlled(el)) agree(el, all(el, ITEMS), kind(el));
  const carrier = carrierOf(el), had = carrier?.value;
  does();
  if (carrier?.isConnected && !isControlled(el) && carrier.value !== had) carrier.dispatchEvent(new Event('change', { bubbles: true }));
}

define(PART, {
  sync(el) {
    const how = kind(el), { state, many } = how, items = all(el, ITEMS);
    give(el, 'role', many ? 'group' : 'radiogroup');
    for (const item of items) { if (!many) give(item, 'role', 'radio'); give(item, state, false); }
    agree(el, items, how);
    if (!many) rove(items, chosen(items, state));
  },
  on: {
    click(e, root) { const el = partOf(e, PART), item = el && e.target.closest(ITEMS); if (item) heard(el, () => pick(el, item, root, kind(el))); },
    keydown(e, root) { const el = partOf(e, PART); if (el) heard(el, () => arrows(e, el, root, kind(el))); },
    formdata(e, root) {
      for (const el of all(root, `[data-part="${PART}"]`)) {
        const carrier = carrierOf(el), name = carrier?.name;
        if (!name || carrier.form !== e.target || carrier.disabled) continue;
        const had = e.formData.getAll(name), at = had.findIndex(one => typeof one === 'string' && one.replaceAll('\r\n', '\n') === carrier.value);
        if (at < 0) continue;
        e.formData.delete(name);
        for (const one of [...had.slice(0, at), ...linesOf(carrier), ...had.slice(at + 1)]) e.formData.append(name, one);
      }
    },
    reset({ target }, root) { setTimeout(() => { for (const el of all(root, `[data-part="${PART}"]`)) if (carrierOf(el)?.form === target && !target.contains(el)) sync(el); }); },
  },
});
return {  };
})();
const $switch = (() => {
const { define, give, partOf, turn } = $core;

define('switch', {
  sync(el) { give(el, 'role', 'switch'); give(el, 'aria-checked', false); },
  on: { click(e) { turn(partOf(e, 'switch'), 'aria-checked'); } },
});
return {  };
})();
const $slider = (() => {
const { define, give, named, partOf, send, set, sync, within, write } = $core;

const last = new WeakMap(), held = new Set(); // range -> the step that its value was in; the sliders with a finger on them
function stepOf(part, range) {
  const min = +(range.min || 0), max = +(range.max || 100), n = +part.dataset.ticks;
  return max > min && n > 0 ? Math.floor((range.value - min) * n / (max - min)) : 0;
}
const ticked = e => { const part = partOf(e, 'slider'); return part?.hasAttribute('data-ticks') && named(part, 'input') === e.target ? part : null; };
const read = e => { const part = ticked(e); if (part) last.set(e.target, stepOf(part, e.target)); return part; };
const letGo = () => { for (const part of held) part.removeAttribute('data-held'); held.clear(); };

define('slider', {
  sync(el, root) {
    const range = named(el, 'input');
    if (!range) return;
    const out = named(el, 'output') ?? (range.id && root.querySelector(`output[for="${CSS.escape(range.id)}"]`));
    const min = +(range.min || 0), max = +(range.max || 100), at = max > min ? (range.value - min) / (max - min) : 0;
    if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
    if (!out) return;
    if (el.dataset.text) write(out, el.dataset.text.replace('{value}', range.value));
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  opens(el) { for (const part of within(el, '[data-part="slider"][data-ticks]')) { const range = named(part, 'input'); if (range && !last.has(range)) last.set(range, stepOf(part, range)); } },
  on: {
    input(e) {
      const el = partOf(e, 'slider'), part = ticked(e);
      if (el) sync(el);
      if (!part) return;
      const from = last.get(e.target), tick = stepOf(part, e.target);
      last.set(e.target, tick);
      if (from !== undefined && tick !== from) send(part, { tick, from, value: e.target.value });
    },
    pointerdown(e) { const part = read(e); if (part) { held.add(part); set(part, 'data-held', ''); } },
    pointerup: letGo,
    pointercancel: letGo,
    keydown: read,
  },
});
return {  };
})();
const $tabs = (() => {
const { all, arrows, chosen, define, give, idOf, isControlled, isOff, partOf, pick, rove, set, sync } = $core;

const KIND = { items: '[data-el="tab"]', state: 'aria-selected' };
const panelOf = (tab, root) => root.getElementById(tab.getAttribute('aria-controls') ?? '');

define('tabs', {
  sync(el, root) {
    const tabs = all(el, KIND.items), on = chosen(tabs, KIND.state) ?? tabs.find(t => !isOff(t) && !t.hidden), panels = new Map();
    give(el, 'role', 'tablist');
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, KIND.state, tab === on);
      const panel = panelOf(tab, root);
      if (panel && (tab === on || !panels.has(panel))) panels.set(panel, tab);
    }
    rove(tabs, on);
    for (const [panel, tab] of panels) {
      give(panel, 'role', 'tabpanel');
      set(panel, 'aria-labelledby', idOf(tab, root));
      if (panel.hidden !== (tab !== on)) panel.hidden = tab !== on;
    }
  },
  opens(el, root) {
    if (!root.querySelectorAll || el === root) return;
    for (const bar of all(root, '[data-part="tabs"]')) if (!isControlled(bar) && !el.contains(bar) && all(bar, KIND.items).some(tab => { const panel = panelOf(tab, root); return panel && el.contains(panel) && !panel.hasAttribute('aria-labelledby'); })) sync(bar);
  },
  on: {
    click(e, root) { const el = partOf(e, 'tabs'), item = el && e.target.closest(KIND.items); if (item) pick(el, item, root, KIND); },
    keydown(e, root) { const el = partOf(e, 'tabs'); if (el) arrows(e, el, root, KIND); },
  },
});
return {  };
})();
const $sheet = (() => {
const { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } = $core;

const LIGHT = 'closedBy' in (globalThis.HTMLDialogElement?.prototype ?? {});
const MODAL = CSS.supports('selector(:modal)') ? ':modal' : '[open]';
const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && isSeen(x));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
const isModal = el => el.matches(MODAL);
const onScrim = (e, name) => {
  if (!e.target.matches?.(`[data-part="${name}"]${MODAL}`)) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const used = new WeakMap();
const openerOf = (el, root) => { const was = used.get(el); return was && !was.isConnected ? was.id && root.getElementById(was.id) || null : was ?? null; };
const openersOf = (el, root) => all(root, `[data-opens="${CSS.escape(el.id)}"]`);
const listens = () => {};
function begin(el, opener) {
  if (!opener) return;
  used.set(el, opener);
  const root = el.getRootNode(), at = openerOf(el, root);
  if (root.activeElement !== at) at?.focus({ preventScroll: true });
}
function placeIn(root) {
  const at = root.activeElement, marks = at?.isContentEditable && (root.getSelection?.() ?? document.getSelection()), range = marks?.rangeCount ? marks.getRangeAt(0).cloneRange() : null;
  return () => { if (range && root.activeElement === at && at.contains(range.startContainer)) { marks.removeAllRanges(); marks.addRange(range); } };
}
function back(el, root) {
  const takes = to => { to?.focus(); return !!to && root.activeElement === to; };
  const opener = openerOf(el, root), menu = opener?.closest('[popover]');
  if ([opener, ...menu?.id ? all(root, `[popovertarget="${CSS.escape(menu.id)}"]`) : [], ...openersOf(el, root)].some(takes)) return;
  all(root, 'dialog[open]').filter(other => other !== el).some(other => takes(named(other, 'heading')) || takes(stopsIn(other)[0]));
}

const drawnAgain = (el, root) => el.isConnected ? el : el.id && root.getElementById(el.id) || null;

function modal(name, { open = el => el.showModal(), close = (el, value) => el.close(value), again, tells = false } = {}) {
  const may = (el, detail) => tells ? send(el, detail) : !isControlled(el) || send(el, detail);
  const shut = (el, root, value) => {
    const now = drawnAgain(el, root);
    if (!now) return;
    if (now !== el && used.has(el)) used.set(now, used.get(el));
    close(now, value);
    if (now !== el && [null, document.body].includes(root.activeElement)) back(now, root);
  };
  const leave = (el, value) => { const root = el.getRootNode(); if (may(el, { open: false })) shut(el, root, value); };
  const ask = el => { if (el.requestClose && !isControlled(el)) el.requestClose(); else leave(el); };
  let down = false;
  return {
    may, leave,
    sync(el, root) {
      if (LIGHT) give(el, 'closedby', 'any');
      const head = named(el, 'heading'), known = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && root.getElementById(id));
      if (head && !known && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head, root));
    },
    opens(el) {
      for (const opener of within(el, '[data-opens]')) give(opener, 'aria-haspopup', 'dialog');
      for (const one of within(el, `[data-part="${name}"]`)) one.addEventListener('click', listens);
    },
    on: {
      pointerdown(e) { down = !(LIGHT && e.target.closedBy === 'any') && onScrim(e, name) && (!tells || e.target.getAttribute('closedby') === 'any'); },
      click(e, root) {
        if (down && onScrim(e, name)) return ask(e.target);
        const opener = e.target.closest?.('[data-opens]'), el = opener && root.getElementById(opener.dataset.opens);
        if (el?.dataset.part === name) {
          if (el.open) again?.(el, opener, e);
          else if (may(el, tells ? { open: true, item: opener } : { open: true })) { const now = drawnAgain(el, root); if (now) { used.set(now, opener); open(now, opener); } }
        }
        const button = e.target.closest?.('[data-el="close"]'), own = button?.closest('dialog[data-part], [data-part="toast"]');
        if (own?.dataset.part === name) leave(own, button.value);
      },
      cancel(e, root) {
        if (e.target.dataset?.part !== name) return;
        if (!may(e.target, { open: false })) e.preventDefault(); else if (!e.target.isConnected) shut(e.target, root);
      },
      keydown(e, root) {
        const el = partOf(e, name);
        if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !el?.matches(MODAL) || e.target.closest('dialog') !== el) return;
        const stops = stopsIn(el), at = root.activeElement;
        if (stops.length && at !== (e.shiftKey ? stops[0] : stops.at(-1)) && !(e.shiftKey && at === el)) return;
        e.preventDefault();
        (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
      },
      close(e, root) {
        const el = e.target, at = root.activeElement;
        if (el.dataset?.part === name && !el.open && (!at || at === document.body || el.contains(at))) back(el, root);
      },
    },
  };
}

define('sheet', modal('sheet'));
return { stopsIn, isModal, used, openerOf, openersOf, begin, placeIn, back, drawnAgain, modal };
})();
const $disclosure = (() => {
const { all, define, give, idOf, isOff, partOf, send, set } = $core;

const folds = new WeakMap(); // the fold that a details waits for

const elementOf = (el, name) => all(el, `[data-el="${name}"]`).find(x => x.parentElement.closest('[data-part]') === el);
const isOpen = button => button.getAttribute('aria-expanded') === 'true';
function sync(el, root) {
  const button = el.localName !== 'details' && elementOf(el, 'head'), body = button && elementOf(el, 'body');
  if (!body) return;
  give(button, 'aria-expanded', false);
  give(button, 'aria-controls', idOf(body, root));
  body.inert = !isOpen(button);
  el.toggleAttribute('data-open', isOpen(button));
}

define('disclosure', {
  sync,
  on: {
    click(e, root) {
      const head = e.defaultPrevented ? null : e.target.closest?.('[data-el="head"]'), part = head && partOf(e, 'disclosure');
      if (part && part.localName !== 'details' && elementOf(part, 'head') === head) {
        const open = !isOpen(head);
        if (!isOff(head) && send(part, { open })) { set(head, 'aria-expanded', open); sync(part, root); }
        return;
      }
      const summary = e.target.closest?.('summary'), el = summary?.parentElement;
      if (!el || el !== partOf(e, 'disclosure') || e.defaultPrevented) return;
      const own = e.target.closest('a[href], button, input, select, textarea');
      if (own && summary.contains(own)) return;
      const fold = { open: !el.open || folds.has(el) };
      if (!send(el, fold)) return e.preventDefault();
      folds.delete(el);
      if (fold.open ? el.open : fold.until) e.preventDefault();
      if (fold.open || !fold.until) return;
      folds.set(el, fold);
      const end = () => { if (folds.get(el) === fold) { folds.delete(el); el.open = false; } };
      Promise.resolve(fold.until).then(end, end);
    },
  },
});
return {  };
})();
const $pager = (() => {
const { all, define, give, isOff, named, partOf, redrawn, send, set, sync, write } = $core;

const place = el => {
  const count = el.hasAttribute('data-count') ? +el.dataset.count || 0 : Infinity;
  return { count, at: Math.min(Math.max(+el.dataset.at || 1, 1), count) };
};

define('pager', {
  sync(el) {
    const { at, count } = place(el), text = el.dataset.text;
    give(el, 'role', 'group');
    for (const button of all(el, '[data-step]')) { const to = at + +button.dataset.step; set(button, 'aria-disabled', to < 1 || to > count); }
    if (text && (count < Infinity || !text.includes('{count}'))) write(named(el, 'output'), text.replace('{at}', at).replace('{count}', count));
  },
  on: {
    click(e, root) {
      const el = partOf(e, 'pager'), button = el && e.target.closest('[data-step]');
      if (!button || isOff(button)) return;
      const { step } = button.dataset, at = place(el).at + +step, focused = button === root.activeElement, id = el.id, go = send(el, { at });
      if (redrawn(el, button, id, root, focused, now => now.querySelector(`[data-step="${CSS.escape(step)}"]`)) || !go) return;
      el.dataset.at = at;
      sync(el);
    },
  },
});
return {  };
})();
const $field = (() => {
const { define } = $core;
const { entry } = $entry;

define('field', entry('field'));
return {  };
})();
const $toast = (() => {
const { define, give, isControlled, isOff, named, partOf, send, write } = $core;

const TIME = 6000, timers = new WeakMap(), from = new WeakMap();
const noteOf = el => named(el, 'note');
const isOpen = el => !!noteOf(el)?.matches(':popover-open');
const stop = el => { clearTimeout(timers.get(el)); timers.delete(el); };

function hide(el, why, root) {
  stop(el);
  if (!isOpen(el) || !send(el, { open: false, why })) return;
  const note = noteOf(el), had = note.contains(root.activeElement), back = from.get(el);
  note.hidePopover();
  if (had && back?.isConnected) back.focus();
}
function start(el) {
  stop(el);
  const time = +(el.dataset.time ?? TIME), root = el.getRootNode(), note = noteOf(el);
  if (!time || !note || note.contains(root.activeElement) || note.matches(':hover')) return;
  timers.set(el, setTimeout(() => { if (el.isConnected) document.hidden ? start(el) : hide(el, 'time', root); }, time));
}
const shown = new Set();
let later;
const through = (value, e) => { clearTimeout(later); for (const note of shown) if (!e?.composedPath().includes(note)) note.style.pointerEvents = note.isConnected ? value : (shown.delete(note), ''); };
const down = e => { through(''); through('none', e); }, click = () => through('');
const up = () => { later = setTimeout(click, 400); }; // the click of a touch comes after this, and a swipe has none
function slipsIn(note) {
  shown.add(note);
  for (const [type, on] of Object.entries({ pointerdown: down, click, pointerup: up, pointercancel: up })) document.addEventListener(type, on, true); // the same one is added one time only
}
function toast(el, text, opener) {
  if (opener) from.set(el, opener);
  if (!send(el, { open: true, text })) return;
  const note = noteOf(el);
  if (!isOpen(el)) note.showPopover();
  slipsIn(note);
  if (text) write(named(el, 'text'), text);
  start(el);
}
const inNote = e => { const el = partOf(e, 'toast'); return el && !isControlled(el) && isOpen(el) ? el : null; };

define('toast', {
  sync(el) { give(el, 'role', 'status'); },
  on: {
    click(e, root) {
      const opener = e.target.closest?.('[data-toasts]'), el = opener && root.getElementById(opener.dataset.toasts);
      if (el && !isOff(opener)) toast(el, opener.dataset.text, opener);
      const button = e.target.closest?.('[data-el="close"], [data-el="action"]'), own = button && partOf(e, 'toast');
      if (own) hide(own, button.dataset.el, root);
    },
    keydown(e, root) { const el = partOf(e, 'toast'); if (el && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); hide(el, 'close', root); } },
    focusin(e) { const el = inNote(e); if (el) stop(el); },
    focusout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
    pointerover(e) { const el = inNote(e); if (el) stop(el); },
    pointerout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
  },
});
return { slipsIn, toast };
})();
const $contents = (() => {
const { all, define, isControlled, send, set } = $core;

const PART = 'contents', SLACK = 40; // px: a place that is this near under the line is read already
const following = new Set(), roots = new WeakSet();
const linksOf = el => all(el, '[data-el="link"]');
function placeOf(link, root) {
  const name = link.getAttribute('href')?.slice(1) ?? '';
  try { return root.getElementById(name) ?? root.getElementById(decodeURIComponent(name)); } catch { return null; }
}

function mark(el) {
  linksOf(el).forEach((link, i) => {
    if (i + 1 === +el.dataset.at) set(link, 'aria-current', el.dataset.current ?? 'true'); else if (link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
}
function paneOf(place) {
  for (let at = place?.parentElement; at && at !== document.body; at = at.parentElement) if (at.scrollHeight > at.clientHeight && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return null;
}
function read(el, root) {
  const over = root.getElementById(el.dataset.under ?? '') ?? el.closest('[data-el="bar"]'), places = linksOf(el).map(link => placeOf(link, root)), pane = paneOf(places.find(Boolean));
  const box = pane?.getBoundingClientRect(), line = el.dataset.line ? (box?.top ?? 0) + (box?.height ?? innerHeight) * parseFloat(el.dataset.line) / 100 : Math.max(0, over?.getBoundingClientRect().bottom ?? 0, box?.top ?? 0) + SLACK;
  let at = 0;
  places.forEach((place, i) => {
    if (place?.getClientRects().length) at = place.getBoundingClientRect().top <= line ? i + 1 : at || 1;
  });
  return at;
}
function follow(root) {
  for (const el of following) {
    if (!el.isConnected || !el.hasAttribute('data-follow')) { following.delete(el); continue; }
    if (el.getRootNode() !== root) continue;
    const at = read(el, root);
    if (at && at !== +el.dataset.at && send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' })) { el.dataset.at = at; mark(el); }
  }
}
function hear(root) {
  if (roots.has(root)) return;
  roots.add(root);
  root.addEventListener('scroll', e => { if (e.target !== root && following.size) follow(root); }, { capture: true, passive: true });
}

define(PART, {
  sync(el, root = el.getRootNode()) {
    if (el.hasAttribute('data-follow') && !isControlled(el)) {
      if (!following.has(el)) { following.add(el); hear(root); }
      if (!el.hasAttribute('data-at')) el.dataset.at = read(el, root) || 1;
    } else following.delete(el);
    if (el.hasAttribute('data-at')) mark(el);
  },
  on: { scroll(e, root) { if (following.size) follow(root); } },
});
return { placeOf };
})();
const $reader = (() => {
const { placeOf } = $contents;
const { all, define, isSeen, named, partOf, send, set, sync, write } = $core;

const PART = 'reader', STEP = '[data-el="step"]';
const drawn = new WeakMap(); // reader -> the place, the whole and the count that it shows: what a link opened after the last step stays open until one of them changes
let hand = false; // the last press was of a finger or a mouse: Space scrolls the page then, and does not open the list
const stepsOf = el => all(el, STEP).filter(step => step.parentElement.closest('[data-part]') === el), isWhole = el => el.hasAttribute('data-whole');
const stepOf = (el, target) => stepsOf(el).find(step => step.contains(target));
const shut = el => { const menu = named(el, 'menu'); if (menu?.open) menu.open = false; };

function head(el) {
  const at = +el.dataset.at, step = stepsOf(el)[at - 1];
  if (at > 1 || isWhole(el)) return (named(step, 'head') ?? step).scrollIntoView();
  let pane = step.parentElement;
  while (pane && pane !== document.body && !(pane.scrollHeight > pane.clientHeight && /auto|scroll/.test(getComputedStyle(pane).overflowY))) pane = pane.parentElement;
  (pane && pane !== document.body ? pane : window).scrollTo(0, 0);
  if (el.hasAttribute('data-top')) return;
  const top = (named(step, 'head') ?? step).getBoundingClientRect().top;
  if (top > (pane && pane !== document.body ? pane.getBoundingClientRect().bottom : innerHeight)) (named(step, 'head') ?? step).scrollIntoView();
}
function lost(el) {
  const at = /** @type {any} */ (el.getRootNode()).activeElement;
  return !!at && at !== document.body && !isSeen(at);
}
function follow(el, step) {
  const at = step && named(step, 'head');
  if (at?.hasAttribute('tabindex') && lost(el)) at.focus({ preventScroll: true });
}
function move(el, to, by) {
  const count = stepsOf(el).length, at = Math.min(Math.max(to, 1), count);
  if (at !== +el.dataset.at && !send(el, { at, count, by })) return false;
  el.dataset.at = at;
  drawn.delete(el);
  sync(el);
  return true;
}
function turnWhole(el, on) {
  if (!send(el, { whole: on, at: +el.dataset.at })) return false;
  el.toggleAttribute('data-whole', on);
  shut(el);
  sync(el);
  if (!hand && lost(el)) named(el, 'menu')?.querySelector('summary')?.focus({ preventScroll: true });
  if (!on || +el.dataset.at > 1) head(el);
  return true;
}
function reveal(target) {
  const el = target.closest(`[data-part="${PART}"]`), step = el && stepOf(el, target);
  if (el && step && !isWhole(el)) { const at = stepsOf(el).indexOf(step) + 1; if (at && at !== +el.dataset.at && !move(el, at, 'link')) return; }
  if (el && target.closest('[data-el="end"]')) el.setAttribute('data-end', '');
  for (let round = target.closest('details'); round; round = round.parentElement?.closest('details')) round.open = true;
  if (el) { shut(el); follow(el, step); }
  target.scrollIntoView();
}

define(PART, {
  sync(el) {
    const steps = stepsOf(el), count = steps.length;
    if (!count) return;
    const at = Math.min(Math.max(Math.trunc(el.dataset.at) || 1, 1), count), whole = isWhole(el), contents = el.querySelector('[data-part="contents"]');
    set(el, 'data-at', at);
    set(el, 'data-count', count);
    steps.forEach((step, i) => step.toggleAttribute('data-on', whole || i + 1 === at));
    if (contents) { set(contents, 'data-at', at); contents.toggleAttribute('data-follow', whole); sync(contents); }
    const link = contents && all(contents, '[data-el="link"]')[at - 1];
    write(named(el, 'number'), String(at));
    if (link) write(named(el, 'title'), (named(link, 'words') ?? link).textContent);
    for (const bar of all(el, '[data-el="progress"]')) { const share = (at / count).toFixed(4); if (bar.style.getPropertyValue('--at') !== share) bar.style.setProperty('--at', share); }
    const button = named(el, 'whole'), now = `${at} ${whole} ${count}`;
    if (button) set(button, 'aria-pressed', whole);
    if (drawn.get(el) !== now) { drawn.set(el, now); el.toggleAttribute('data-end', whole || at === count); }
  },
  on: {
    pointerdown() { hand = true; },
    keydown() { hand = false; },
    click(e, root) {
      for (const menu of all(root, `[data-part="${PART}"] [data-el="menu"][open]`)) if (!menu.contains(e.target) && !menu.closest('[hidden]')) menu.open = false;
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href^="#"]'), el = link && partOf(e, PART), target = el && placeOf(link, root);
      if (!target || !el.contains(target)) return;
      e.preventDefault();
      const at = link.dataset.el === 'link' ? stepsOf(el).indexOf(stepOf(el, target)) + 1 : 0;
      if (!at || isWhole(el)) return reveal(target);
      shut(el);
      if (move(el, at, 'link')) { follow(el, stepsOf(el)[at - 1]); head(el); }
    },
    partchange(e) {
      const el = partOf(e, PART), { on, at } = e.detail ?? {};
      if (!el || el === e.target || e.defaultPrevented) return;
      if (e.target.dataset.el === 'whole' && typeof on === 'boolean') { if (!turnWhole(el, on)) e.preventDefault(); }
      else if (e.target.dataset.part === 'contents' && e.detail.by === 'scroll' && !move(el, at, 'scroll')) e.preventDefault();
    },
  },
});
return { reveal };
})();
const $drawer = (() => {
const { all, define, give, isControlled, isSeen, named, partOf, send, set, within } = $core;

const PART = 'drawer', OPEN = `[data-part="${PART}"][data-open]`;
const heard = new WeakMap(); // root -> the media queries that it hears
const used = new WeakMap(); // drawer -> the opener that a person used
const held = new WeakMap(); // drawer -> the page behind it that it holds inert
const holders = new WeakMap(); // that page -> the open drawers that hold it. One that the app made inert has none, and stays so
const isSide = el => !!el.dataset.side && matchMedia(el.dataset.side).matches;
const headOf = group => named(group, 'head'), isUnfolded = group => headOf(group)?.getAttribute('aria-expanded') === 'true';
const of = (root, name, el) => all(root, `[data-${name}="${CSS.escape(el.id)}"]`);
const listens = () => {};

function hold(el, page) {
  const was = held.get(el);
  if (was === page) return;
  if (was) {
    held.delete(el);
    holders.get(was).delete(el);
    if (![...holders.get(was)].some(other => other.isConnected)) { holders.delete(was); was.inert = false; }
  }
  if (!page || page.inert && !holders.has(page)) return;
  holders.set(page, (holders.get(page) ?? new Set()).add(el));
  held.set(el, page);
  page.inert = true;
}
function draw(el, root, open) {
  el.toggleAttribute('data-open', open);
  for (const scrim of of(root, 'scrim', el)) { scrim.toggleAttribute('data-open', open); scrim.addEventListener('click', listens); }
  for (const opener of of(root, 'drawer', el)) set(opener, 'aria-expanded', open);
  set(el, 'aria-hidden', !open && !isSide(el));
  hold(el, open && !isSide(el) ? root.getElementById(el.dataset.behind ?? '') : null);
}
function open(el, root) {
  if (!send(el, { open: true, group: null })) return;
  draw(el, root, true);
  all(el, '[aria-current]').filter(item => !item.closest('[hidden]')).pop()?.scrollIntoView({ block: 'center' });
  named(el, 'close')?.focus();
}
function shut(el) {
  if (!el.hasAttribute('data-open') || !send(el, { open: false, group: null })) return false;
  draw(el, el.getRootNode(), false);
  return true;
}
const back = (el, root) => { if (shut(el)) [used.get(el), ...of(root, 'drawer', el)].find(opener => opener?.isConnected && isSeen(opener))?.focus({ preventScroll: true }); };
const others = group => { const set_ = group.closest('[data-accordion]'); return set_ ? all(set_, '[data-el="group"]').filter(other => !other.contains(group) && isUnfolded(other)) : []; };
function unfold(group) {
  for (const other of others(group)) set(headOf(other), 'aria-expanded', false);
  set(headOf(group), 'aria-expanded', true);
}

define(PART, {
  sync(el, root = el.getRootNode()) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, `[data-part="${PART}"]`)) if (one.dataset.side === media && !shut(one) && !isControlled(one)) draw(one, root, one.hasAttribute('data-open')); }); }
    if (isSide(el) && el.hasAttribute('data-open')) shut(el);
    draw(el, root, el.hasAttribute('data-open'));
    for (const group of all(el, '[data-el="group"]')) if (headOf(group)) give(headOf(group), 'aria-expanded', false);
    for (const one of within(el, '[data-accordion]')) all(one, '[data-el="group"]').filter(isUnfolded).slice(1).forEach(group => set(headOf(group), 'aria-expanded', false));
  },
  opens(el, root) {
    for (const at of within(el, '[data-drawer], [data-scrim]')) { const one = root.getElementById(at.dataset.drawer ?? at.dataset.scrim); if (one && !isControlled(one)) draw(one, root, one.hasAttribute('data-open')); }
  },
  on: {
    click(e, root) {
      const at = e.target.closest?.('[data-drawer], [data-scrim]');
      if (at) {
        const el = root.getElementById(at.dataset.drawer ?? at.dataset.scrim);
        if (!el) { at.removeAttribute('data-open'); if (at.dataset.drawer) set(at, 'aria-expanded', false); return; }
        if (el.dataset.part !== PART) return;
        if (!at.dataset.drawer || el.hasAttribute('data-open')) return back(el, root);
        used.set(el, at);
        return open(el, root);
      }
      const el = partOf(e, PART), head = el && e.target.closest('[data-el="head"]'), group = head?.closest('[data-el="group"]');
      if (!el) return;
      if (e.target.closest('[data-el="close"]')) return back(el, root);
      if (group && headOf(group) === head) {
        const on = !isUnfolded(group), closes = on ? others(group) : [];
        if (send(el, { open: on, group, closes })) on ? unfold(group) : set(head, 'aria-expanded', false);
      } else if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.target.closest('a[href]')) shut(el);
    },
    keydown(e, root) {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog:modal') && !root.querySelector('dialog:modal')) for (const el of all(root, OPEN)) { e.preventDefault(); back(el, root); }
    },
  },
});
return { shut, unfold };
})();
const $continue = (() => {
const { define, named, set } = $core;

function resume(el, place) {
  const link = named(el, 'link'), start = named(el, 'start'), words = named(el, 'words');
  if (place) {
    set(link, 'href', place.href);
    if (words && words.textContent !== place.words) words.textContent = place.words;
  }
  link.hidden = !place;
  if (start) start.hidden = !!place;
}

define('continue', {});
return { resume };
})();
const $wide = (() => {
const { define, give, isControlled, named, set } = $core;

const PART = 'wide', AIR = 12; // px of the empty margin that stay in view before the drawing
const seen = new WeakSet(), stops = new WeakSet(); // the frames that are heard; those that this file made a stop for the keyboard
const cueOf = el => el.nextElementSibling?.dataset.el === 'cue' ? el.nextElementSibling : null;

function edges(el) {
  const rest = el.scrollWidth - el.clientWidth, x = el.scrollLeft + (getComputedStyle(el).direction === 'rtl' ? rest : 0);
  const left = x > (+el.dataset.begin || 0) + 1, right = x < rest - 1, more = (left ? 'l' : '') + (right ? 'r' : '');
  if (more) set(el, 'data-more', more); else if (el.hasAttribute('data-more')) el.removeAttribute('data-more');
}
function begin(el) {
  const drawing = named(el, 'drawing');
  if (!drawing || el.hasAttribute('data-begin')) return;
  const width = drawing.getBoundingClientRect().width, from = Math.max(0, (+el.dataset.from || 0) * width - AIR);
  el.scrollLeft = Math.max(from, (+el.dataset.to || 0) * width - el.clientWidth);
  set(el, 'data-begin', from);
}
function measure(el) {
  if (!el.clientWidth) return;
  const more = el.scrollWidth > el.clientWidth + 1, cue = cueOf(el);
  if (cue && cue.hidden === more) cue.hidden = !more;
  if (more && !el.hasAttribute('tabindex') && (el.ariaLabel || el.hasAttribute('aria-labelledby'))) { stops.add(el); set(el, 'tabindex', 0); give(el, 'role', 'region'); }
  else if (!more && stops.delete(el)) el.removeAttribute('tabindex');
  if (more) begin(el);
  edges(el);
}
const sizes = new ResizeObserver(list => { for (const { target } of list) if (!isControlled(target)) measure(target); });

define(PART, {
  sync(el) {
    if (!seen.has(el)) { seen.add(el); el.addEventListener('scroll', () => edges(el), { passive: true }); sizes.observe(el); }
    measure(el);
  },
});
return {  };
})();
const $copy = (() => {
const { define, isOff, named, partOf, send } = $core;

const PART = 'copy', SAID = 1600, HELD = 8000; // ms that the button says it: done, and refused, for then a person has something to do
const shown = new WeakMap(); // button -> what it says now for a while: { words, own: its words at rest, timer }
const waits = new WeakSet(); // the clipboard has not answered yet

function wordsIn(button) {
  const texts = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) { const text = /** @type {Text} */ (texts.currentNode); if (text.data.trim()) return text; }
  return null;
}
function say(el, button, state, words) {
  const text = wordsIn(button), was = shown.get(button);
  clearTimeout(was?.timer);
  if (state) {
    button.dataset.state = state;
    shown.set(button, { words, own: was ? was.own : text?.data, timer: setTimeout(() => say(el, button), state === 'copied' ? SAID : HELD) });
    if (text) text.data = words;
  } else {
    delete button.dataset.state;
    shown.delete(button);
    if (text && text.data === was?.words) text.data = was.own;
  }
  const said = named(el, 'said');
  if (said) said.textContent = words ?? '';
}

define(PART, {
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="button"]'), from = button && named(el, 'text');
      if (!from || isOff(button) || button.dataset.state === 'copied' || waits.has(button)) return;
      const text = from.value ?? from.textContent, [done, refused] = (el.dataset.words ?? 'Copied|Selected: copy it by hand').split('|');
      if (!send(el, { text })) return;
      const late = setTimeout(() => waits.delete(button), HELD), answered = () => { clearTimeout(late); waits.delete(button); };
      const ok = () => { answered(); say(el, button, 'copied', done); };
      const no = () => {
        answered();
        if (from.select) from.select(); else getSelection().selectAllChildren(from);
        say(el, button, 'refused', refused);
      };
      waits.add(button);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, no); else no();
    },
  },
});
return {  };
})();
const $theme = (() => {
const { define, isOff, partOf, send, set } = $core;

const PART = 'theme', MODES = ['dark', 'light'];
const pageOf = (el, root) => (el.dataset.for && root.getElementById(el.dataset.for)) || document.documentElement;
const bySystem = () => matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

define(PART, {
  sync(el, root = el.getRootNode()) {
    const page = pageOf(el, root), name = el.dataset.attribute;
    if (name && !MODES.includes(page.getAttribute(name))) set(page, name, bySystem());
  },
  on: {
    click(e, root) {
      const el = partOf(e, PART);
      if (!el || isOff(el)) return;
      const page = pageOf(el, root), name = el.dataset.attribute ?? 'data-theme', chosen = page.getAttribute(name), now = MODES.includes(chosen) ? chosen : bySystem();
      const value = now === 'dark' ? 'light' : 'dark';
      if (send(el, { value })) set(page, name, value);
    },
  },
});
return {  };
})();
const $tooltip = (() => {
const { define, give, isControlled, send } = $core;
const { hang, isOpen } = $hang;

const WAIT = 500, LEAVE = 200, WARM = 400; // ms: the mouse rests this long, has this long for the way to the words, and the next control answers at once so long after one was read
let now = null, next, end, warm = -Infinity, pressed = null, hand = null; // now: { el, at, stop }. hand: the control that a pointer took last, until a key is pressed

function of(e, root) {
  for (let at = e.target.closest?.('[aria-describedby], [aria-labelledby]'); at; at = at.parentElement?.closest('[aria-describedby], [aria-labelledby]'))
    for (const id of `${at.getAttribute('aria-describedby') ?? ''} ${at.getAttribute('aria-labelledby') ?? ''}`.split(/\s+/).filter(Boolean)) { const el = root.getElementById(id); if (el?.dataset.part === 'tooltip') return { el, at }; }
  return null;
}
const same = one => one && now?.at === one.at;
function show(el, at) {
  clearTimeout(next); clearTimeout(end);
  if (now?.el === el && now.at === at) return;
  close();
  if (!at.isConnected || !el.isConnected || !send(el, { open: true }) && !isControlled(el)) return;
  el.showPopover();
  now = { el, at };
  now.stop = hang(el, at, close);
}
function close() {
  clearTimeout(next); clearTimeout(end);
  if (!now) return;
  const { el, stop } = now;
  now = null;
  stop?.();
  warm = performance.now();
  if (!el.isConnected || !isOpen(el)) return;
  send(el, { open: false });
  el.hidePopover();
}
const inWords = (e, to = e.target) => !!now && to?.nodeType === 1 && now.el.contains(to);

define('tooltip', {
  sync(el) { give(el, 'role', 'tooltip'); },
  on: {
    pointerover(e, root) {
      if (e.pointerType === 'touch') return;
      const one = of(e, root);
      if (inWords(e) || same(one)) return clearTimeout(end);
      if (!one || one.at === pressed || !one.el.hasAttribute('popover')) return;
      clearTimeout(next);
      next = setTimeout(show, now || performance.now() - warm < WARM ? 0 : WAIT, one.el, one.at);
    },
    pointerout(e, root) {
      const one = of(e, root), to = e.relatedTarget;
      if (one && one.at.contains(to) || inWords(e, to)) return;
      if (one) { clearTimeout(next); pressed = null; }
      if ((same(one) || inWords(e)) && !(now.at === root.activeElement && now.at.matches(':focus-visible'))) { clearTimeout(end); end = setTimeout(close, LEAVE); }
    },
    focusin(e, root) { const one = of(e, root); if (one && one.at === e.target && one.at !== hand && one.at.matches(':focus-visible')) { clearTimeout(next); next = setTimeout(() => { if (one.at.getRootNode().activeElement === one.at) show(one.el, one.at); }); } },
    focusout(e) { if (now?.at === e.target) close(); },
    pointerdown(e, root) { const one = of(e, root); clearTimeout(next); hand = one?.at ?? null; if (one) { pressed = one.at; if (same(one)) close(); } },
    keydown() { hand = null; },
    click(e, root) { const one = of(e, root); if (same(one)) close(); },
  },
});
return { show, close };
})();
const $top_bar = (() => {
const { all, define, isControlled, named, partOf, set } = $core;
const { hide, isOpen, listens } = $hang;
const { skip } = $skip;

const PART = 'top-bar', BAR = `[data-part="${PART}"]`, FOLD = `${BAR} [data-el="fold"]`, AWAY = 'data-away', CAN = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
const widths = new WeakMap(), shared = listens(FOLD);
const NOW = '[aria-current]:not([aria-current="false"])';
const buttonOf = (el, fold) => fold.id ? all(el, `[data-el="open"][popovertarget="${CSS.escape(fold.id)}"]`)[0] : undefined;
const pairs = el => all(el, FOLD).flatMap(fold => { const button = buttonOf(el, fold); return button ? [[fold, button]] : []; });
const put = (one, away) => { if (one.hasAttribute(AWAY) !== away) one.toggleAttribute(AWAY, away); };
function fold(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  put(button, !on);
}
function isOver(el) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = name => parseFloat(s[name]), left = r.left + px('borderLeftWidth') + px('paddingLeft'), right = r.right - px('borderRightWidth') - px('paddingRight');
  return [...el.children].some(one => {
    if (one.hasAttribute('popover') || !one.getClientRects().length || /absolute|fixed/.test(getComputedStyle(one).position)) return false;
    const { left: a, right: b } = one.getBoundingClientRect();
    return a < left - .5 || b > right + .5;
  });
}
function fit(el) {
  if (isControlled(el) || !el.getClientRects().length) return;
  const list = pairs(el), wide = el.clientWidth;
  if (list.some(([box]) => box.hasAttribute('popover') && isOpen(box)) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one row: with no script it is as many as it needs
  const at = el.getRootNode().activeElement, held = at && list.find(([box, button]) => box.contains(at) || button.contains(at));
  for (const [box, button] of list) fold(box, button, false);
  for (const [box, button] of list.toReversed()) { if (!isOver(el)) break; fold(box, button, true); }
  if (held) { const [box, button] = held, on = box.hasAttribute('popover'); if (on !== button.contains(at)) (on ? button : box.querySelector(NOW) ?? box.querySelector(CAN))?.focus({ preventScroll: true }); }
}
function tell(el) {
  for (const [box, button] of pairs(el)) {
    set(button, 'aria-expanded', box.hasAttribute('popover') && isOpen(box));
    const now = named(button, 'now'), current = now && box.querySelector(NOW);
    if (now) { const words = current?.textContent.trim().replace(/\s+/g, ' ') ?? ''; if (now.textContent !== words) now.textContent = words; }
  }
}
const seen = new WeakSet(), waits = new Set();
let sizes, marks, frame = 0;
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(BAR)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(BAR)))) if (one && !isControlled(one)) tell(one); });
  if (!seen.has(el)) marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  for (const one of [el, ...el.children]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { tell(el); fit(el); watch(el); },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      skip(e, partOf(e, PART) && e.target.closest('[data-el="skip"]'));
      const box = e.target.closest?.(`${FOLD}[popover]`);
      if (box && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest('a[href]')) hide(box);
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const box = e.target, field = e.newState === 'open' && box.matches(FOLD) && isOpen(box) && !box.querySelector('a[href]') && box.querySelector('input:not([type="hidden"], :disabled)');
      if (field) field.focus({ preventScroll: true });
    },
  },
});
return {  };
})();
const $side_nav = (() => {
const { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } = $core;
const { hide, isOpen, listens, openersOf } = $hang;
const { close } = $tooltip;

const PART = 'side-nav', NAV = `[data-part="${PART}"]`, BODY = `${NAV} [data-el="body"]`, RAIL = 'data-rail', AWAY = 'data-away', NOW = '[aria-current]:not([aria-current="false"])';
const kept = new WeakMap(); // the head of a group -> did it stand open before the menu became a rail?
const heard = new WeakMap(); // root -> the media queries that it hears
const shared = listens(BODY);
const isSide = el => !el.dataset.side || matchMedia(el.dataset.side).matches;
const isRail = el => el.hasAttribute(RAIL) && !el.hasAttribute('popover');
const groups = el => all(el, '[data-el="group"]').flatMap(group => { const head = named(group, 'head'), body = named(group, 'body'); return head && body ? [[head, body]] : []; });
const drop = (one, ...names) => { for (const name of names) one.removeAttribute(name); };
function unhang(box) { for (const name of ['left', 'top', '--hang-wide', '--hang-high', '--hang-at']) box.style.removeProperty(name); drop(box, 'data-hangs', ...box.getAttribute('style') ? [] : ['style']); }
const startOf = el => [...all(el, NOW), ...all(el, '[data-el="link"], [data-el="head"]')].find(isSeen);

function stand(el, root) {
  const side = isSide(el), openers = openersOf(el, root), at = root.activeElement, held = !!at && el.contains(at), turns = el.hasAttribute('popover') === side;
  if (turns) { if (side) el.removeAttribute('popover'); else el.setAttribute('popover', ''); }
  for (const button of openers) { if (button.hasAttribute(AWAY) !== side) button.toggleAttribute(AWAY, side); set(button, 'aria-expanded', !side && isOpen(el)); }
  if (!turns || !held && !openers.includes(at)) return;
  const goal = side ? held && isSeen(at) ? at : startOf(el) : openers.find(isSeen);
  if (goal !== root.activeElement) goal?.focus({ preventScroll: true });
}
function names(el, rail) {
  for (const row of all(el, '[data-el="link"], [data-el="head"], [data-el="rail"]')) {
    const words = named(row, 'words'), is = words?.dataset.part === 'tooltip';
    if (!words || row.closest('[data-el="body"]') || is === rail) continue;
    if (rail) { set(words, 'data-part', 'tooltip'); set(words, 'role', 'tooltip'); set(words, 'popover', 'manual'); give(words, 'data-side', 'beside'); set(row, 'aria-labelledby', idOf(words, el.getRootNode())); }
    else { close(); drop(words, 'data-part', 'role', 'popover', 'data-side'); unhang(words); drop(row, 'aria-labelledby'); }
  }
}
function boxes(el, rail) {
  const at = el.getRootNode().activeElement;
  for (const [head, body] of groups(el)) {
    const is = body.hasAttribute('popover'), held = is !== rail && body.contains(at);
    if (rail && !is) {
      kept.set(head, head.getAttribute('aria-expanded') === 'true');
      set(body, 'popover', ''); give(body, 'data-side', 'beside'); set(head, 'popovertarget', idOf(body, el.getRootNode()));
    } else if (!rail && is) {
      drop(body, 'popover', 'data-side'); unhang(body); drop(head, 'popovertarget');
      set(head, 'aria-expanded', !!kept.get(head));
    }
    if (rail) set(head, 'aria-expanded', isOpen(body)); else give(head, 'aria-expanded', false);
    if (held && !isSeen(at)) head.focus({ preventScroll: true });
  }
}
function tell(el) {
  for (const [head, body] of groups(el)) {
    if (body.querySelector(NOW) && (isRail(el) || head.getAttribute('aria-expanded') !== 'true')) set(head, 'aria-current', 'true');
    else if (head.getAttribute('aria-current') === 'true') head.removeAttribute('aria-current');
  }
}
function draw(el, root = el.getRootNode()) {
  stand(el, root);
  const rail = isRail(el), button = named(el, 'rail');
  if (button) set(button, 'aria-expanded', !rail);
  names(el, rail);
  boxes(el, rail);
  tell(el);
}

const seen = new WeakSet();
let marks;
function watch(el) {
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(NAV)))) if (one?.isConnected && !isControlled(one)) draw(one); });
  if (!seen.has(el)) { seen.add(el); marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current', RAIL] }); }
}
const navOf = e => e.target.matches?.(NAV) ? e.target : null;

define(PART, {
  sync(el, root) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, NAV)) if (one.dataset.side === media && !isControlled(one)) draw(one, root); }); }
    draw(el, root);
    watch(el);
  },
  opens(el, root) { for (const button of within(el, '[popovertarget]')) { const nav = root.getElementById(button.getAttribute('popovertarget')); if (nav?.matches(NAV) && !nav.contains(button) && !isControlled(nav)) stand(nav, root); } },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART);
      if (!el || e.button) return;
      const head = e.target.closest('[data-el="head"]'), body = head && named(head.closest('[data-el="group"]'), 'body');
      if (e.target.closest('[data-el="rail"]')) { const rail = !el.hasAttribute(RAIL); if (send(el, { rail })) el.toggleAttribute(RAIL, rail); }
      else if (e.target.closest('[data-el="close"]')) hide(el);
      else if (body && !body.hasAttribute('popover')) { const open = head.getAttribute('aria-expanded') !== 'true'; if (send(body, { open }) && !isControlled(el)) { set(head, 'aria-expanded', open); tell(el); } }
      else if (e.target.closest('a[href]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const box = e.target.closest(`${BODY}[popover]`); if (box) hide(box); else if (el.hasAttribute('popover')) hide(el); }
    },
    partchange(e) { if (e.detail?.open && e.target.dataset.part === 'tooltip' && e.target.closest(`${NAV} [data-el="head"][aria-expanded="true"]`)) e.preventDefault(); },
    beforetoggle(e, root) {
      const el = navOf(e), open = e.newState === 'open';
      if (!el) return shared.beforetoggle(e, root);
      const go = send(el, { open });
      if (open && !go && !isControlled(el)) return e.preventDefault();
      if (!isControlled(el)) for (const button of openersOf(el, root)) set(button, 'aria-expanded', open);
    },
    toggle(e, root) {
      const el = navOf(e);
      if (!el) return shared.toggle(e, root);
      const on = isOpen(el), at = root.activeElement;
      if (e.newState === 'open' && on && !el.contains(at)) startOf(el)?.focus();
      else if (e.newState === 'closed' && !on && (!at || at === document.body || el.contains(at)) && [null, document.body, root.host].includes(document.activeElement)) openersOf(el, root).find(isSeen)?.focus({ preventScroll: true });
    },
    focusout(e, root) {
      shared.focusout(e, root);
      const el = partOf(e, PART), to = e.relatedTarget;
      if (to && el?.hasAttribute('popover') && isOpen(el) && !el.contains(to) && !openersOf(el, root).includes(to)) el.hidePopover();
    },
  },
});
return {  };
})();
const $board = (() => {

const { mount } = $core;

const FACES = 600, LATE = 10_000, PAUSE = 300, SLOW = 1000, READ = 8000;
const { lib, frame, fronts, played } = JSON.parse(document.getElementById('fronts').textContent), hook = globalThis.switchboard ?? {};
const page = document.documentElement, host = document.getElementById('grid'), grid = host.shadowRoot, bar = document.getElementById('themes'), items = bar.getElementsByClassName('switch');
const names = Object.keys(fronts), whole = !!grid.querySelector('[data-board]');
const asked = new URLSearchParams(location.search);
const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const template = html => { const t = document.createElement('template'); t.innerHTML = html; return t; };
const pieces = new Map(), piecedSheet = css => {
  const sheet = sheetOf(css);
  pieces.set(sheet, ['', ...css.split(/\/\*part:([\w -]*)\*\//)].flatMap((names, i, cut) => i % 2 || !cut[i + 1].trim() ? [] : [{ parts: names ? names.split(' ') : null, css: cut[i + 1], sheet: null }]));
  return sheet;
};
const ALWAYS = [piecedSheet(lib), sheetOf(frame)], PLAYED = piecedSheet(played?.css ?? '');
const CELLED = ':has(> [data-place])', SEEN = '[data-board-seen]';
function needed(sheets, at) {
  const parts = new Set(at.flatMap(one => [...one.dataset ? [one] : [], ...one.querySelectorAll('[data-part], [data-cell]')].flatMap(el => [el.dataset.part, el.dataset.cell])));
  return sheets.flatMap(sheet => pieces.get(sheet)?.filter(one => !one.parts || one.parts.some(p => parts.has(p))).map(one => one.sheet ??= sheetOf(one.css.replaceAll(CELLED, SEEN))) ?? [sheet]);
}
const CUT = sheetOf('@layer cut; :host, *, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }');

const read = text => /^[0-9a-f]{1,4}-?[0-9a-f]{0,4}$/i.test(text ?? '') ? parseInt(text.replace('-', ''), 16) >>> 0 : null, chance = () => crypto.getRandomValues(new Uint32Array(1))[0];
const said = seed => seed.toString(16).toUpperCase().padStart(8, '0').replace(/^(....)/, '$1-'), seeds = [];
let seed = said(read(asked.get('seed')) ?? chance());
const throws = name => !!fronts[name].own?.draw, later = globalThis.requestIdleCallback ?? (f => setTimeout(f, 60));
function throwOf(front) { for (const one of Object.values(front.markup)) front.own.draw(one.content, read(seed)); }
host.dataset.seed = seed;
function another(next, back = false) {
  if (!back) seeds.push(seed);
  seed = now.seed = next;
  for (const at of [host, ...marked()]) at.dataset.seed = seed;
  later(() => { for (const front of Object.values(fronts)) if (front.markup && front.own?.draw) throwOf(front); });
  seedShown();
  stay();
  queueMicrotask(() => { for (const follow of after) follow(false); });
}
const hosts = [];
const marked = () => hosts.flatMap(f => f());
const starts = (root, name) => fronts[name].own?.start(root) ?? (() => {});
function seedShown() {
  const bar = document.getElementById('seed');
  if (!bar) return;
  const on = throws(now.theme);
  page.toggleAttribute('data-throws', on);
  bar.hidden = !on;
  bar.querySelector('output').textContent = `#${seed}`;
  bar.querySelector('[value="back"]').disabled = !seeds.length;
}

const still = grid.querySelector('[data-look]'), dressed = still.dataset.look;
const instruments = played ?? { css: '', bare: {} };
function spread(html, bare) {
  const own = template(html), live = template(bare).content;
  for (const at of ['field', 'lane', 'finger', 'step', 'row', 'channel', 'mark', 'entry', 'sphere'].map(name => `[data-el="${name}"]:not([data-centre])`)) {
    const one = own.content.querySelector(at);
    if (at.includes('"mark"') && one?.closest('[data-el="sphere"]')) continue;
    if (own.content.querySelectorAll(at).length > 1) continue;
    const many = (at.includes('"step"') && live.querySelector('[data-el="row"]') || live).querySelectorAll(at).length;
    for (let i = 1; one && i < many; i++) one.after(one.cloneNode(true));
    if (!many) one?.remove();
  }
  for (const el of own.content.querySelectorAll('[data-el]')) if (!live.querySelector(`[data-el="${el.dataset.el}"]`)) el.removeAttribute('data-el');
  return own;
}
function take(name, { css, markup, under, instruments: own }) {
  const front = fronts[name];
  front.markup = Object.fromEntries(Object.entries(markup).map(([part, html]) => [part, template(html)]));
  front.under = under;
  front.worn = {};
  const made = new Map(), once = css => made.get(css) ?? made.set(css, sheetOf(css)).get(css);
  for (const [part, { html, css }] of Object.entries(own ?? {})) if (instruments.bare[part]) { front.markup[part] = spread(html, instruments.bare[part]); front.worn[part] = once(css); }
  const [mine, form] = css.split('/*form*/');
  front.sheet = sheetOf(mine);
  if (form !== undefined) {
    front.form = piecedSheet(form);
  }
  front.own = globalThis.switchboardFronts?.[name];
  if (front.own?.draw) later(() => throwOf(front));
}
for (const name of names) if (fronts[name].markup) take(name, { css: still.textContent, ...fronts[name] });

const within = (ms, promise) => { let late; return Promise.race([promise, new Promise((_, no) => { const wait = more => { const from = performance.now(); late = setTimeout(() => { if (more && performance.now() - from > ms + 500) wait(false); else no(new Error('too late')); }, ms); }; wait(true); })]).finally(() => clearTimeout(late)); };
const faces = name => Promise.all([...document.fonts].filter(f => f.family.replace(/["']/g, '').startsWith(`${name}/`)).map(f => f.load().catch(() => {})));
const loads = {};
const load = name => fronts[name].sheet ? Promise.resolve() : loads[name] ??= (async () => {
  const look = await within(LATE, hook.load(name));
  await within(FACES, faces(name)).catch(() => {});
  take(name, look);
})().catch(e => { delete loads[name]; throw e; });
const near = name => { if (fronts[name]) load(name).then(() => warm([name]), () => {}); };

const ATOMIC = 'moveBefore' in Element.prototype, places = new WeakMap(), rolled = ({ target }) => { if (target.dataset?.el) places.set(target, [target.scrollLeft, target.scrollTop]); };
const roll = one => { for (const el of Object.values(one.live).flat()) { const at = places.get(el); if (at?.some(Boolean) && el.scrollWidth) el.scrollTo({ left: at[0], top: at[1], behavior: 'instant' }); } };
const outer = (root, places) => [root, ...places].flatMap(at => [...at.children]).filter(el => !el.dataset.el && !el.parentElement?.matches('select, table, [data-place] [data-el]') && !['own', 'line', 'field'].some(name => name in el.dataset)); // the options, the rows, a line for a column and a field for a column are the app's, and what says so (data-own): no look stamps them. In a part that the base draws ([data-place]) all of it is the app's, as the cells of a row
const cellsOf = root => (ATOMIC || root.addEventListener('scroll', rolled, { capture: true, passive: true }), [...root.querySelectorAll('[data-cell]')].map(cell => {
  const live = {};
  for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
  return { cell, part: cell.dataset.cell, live, stamped: outer(cell, cell.querySelectorAll('[data-el]')) };
}));
const cells = cellsOf(grid);
const move = ATOMIC ? (to, el, before) => to.moveBefore(el, before) : (to, el, before) => to.insertBefore(el, before);

function dress(one, name) {
  const { cell, live, stamped } = one, stamp = fronts[name].markup[one.part].content.cloneNode(true), places = [...stamp.querySelectorAll('[data-el]')], used = {};
  one.stamped = outer(stamp, places);
  cell.append(stamp);
  for (const place of places) {
    const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
    el.className = place.className;
    if (!el.matches('dialog, [popover], [data-part="toast"]') || el.matches('[popover] [popover]:not(:popover-open)')) move(place.parentNode, el, place);
    el.append(...place.childNodes);
    place.remove();
  }
  for (const old of stamped) old.remove();
  if (!ATOMIC && !('boardSleeps' in cell.dataset)) roll(one);
}
const plain = part => whole && !!grid.querySelector(`[data-board-plain] > [data-cell="${part}"]`);
const placed = (name, part) => !!fronts[name].markup?.[part]?.content.querySelector('[data-place]');
const sheets = (name, form) => [...ALWAYS, fronts[name].sheet, ...form && fronts[name].form ? [fronts[name].form] : []];
const drawingsOf = ({ form }, parts) => pieces.get(form).filter(one => !one.parts || one.parts.some(p => parts.has(p))).map(one => one.own ??= sheetOf(one.css));
const partly = new WeakMap();
function inFrame(root, name, form, shown) {
  partly.set(root, () => { partly.delete(root); root.adoptedStyleSheets = [...sheets(name, form), ...root.adoptedStyleSheets.includes(CUT) ? [CUT] : []]; });
  return needed(sheets(name, form), shown);
}
const BY_SCRIPT = ['choice', 'disclosure'];
function worn(name, part) {
  const front = fronts[name], own = front.worn?.[part];
  if (!own) return own;
  if (!placed(name, part) || !front.form) return [PLAYED, ...sheets(name), own];
  const parts = new Set([part, ...BY_SCRIPT, ...[...front.markup[part].content.querySelectorAll('[data-part]')].map(el => el.dataset.part)]);
  return [PLAYED, ...sheets(name), ...drawingsOf(front, parts), own];
}
const draws = (name, part) => !fronts[name].markup || !!fronts[name].markup[part];
const invented = name => !!fronts[name].invented;
const scripts = new WeakMap();
const far = new Set(), late = new Set(), OPEN = 'dialog[open], :popover-open';
const SLEEPS = whole && navigator.vendor.startsWith('Apple'), asleep = new Set();
let began = false;
const mayWait = (cell, focus = grid.activeElement) => (far.has(cell.parentElement) || groups.unseen(cell)) && !(focus && cell.contains(focus)) && !cell.querySelector(OPEN);
function sleep(one) { asleep.add(one); one.cell.style.contentVisibility = 'hidden'; one.cell.dataset.boardSleeps = ''; }
const groups = { leave() {}, back() {}, unseen() {} };
function overtake(list) {
  groups.back(list.map(({ cell }) => cell.parentElement.parentElement));
  if (!list.length) return;
  partly.get(grid)?.();
  if (!SLEEPS) atOnce(grid);
  const undressed = list.filter(one => late.delete(one));
  for (const one of undressed) dress(one, now.theme);
  for (const one of list) { asleep.delete(one); one.cell.style.contentVisibility = ''; delete one.cell.dataset.boardSleeps; }
  if (SLEEPS) for (const one of list) roll(one);
  if (!undressed.length) return;
  scripts.get(grid)?.();
  scripts.set(grid, starts(grid, now.theme));
}
const waiting = () => [...SLEEPS ? asleep : late];
let waking = 0;
function wake() {
  const mine = ++waking, more = () => {
    if (mine !== waking) return;
    const until = host.getAnimations().some(a => a instanceof CSSTransition) ? 0 : performance.now() + 60;
    while (asleep.size && performance.now() < until) { overtake([...asleep].slice(0, 4)); host.offsetHeight; } // the read has the browser work them out now, so the time counts them
    if (asleep.size) requestAnimationFrame(() => setTimeout(more));
  };
  more();
}
function inSight(all, meet, ahead = .1) {
  const bar = document.getElementById('bar'), covered = () => bar && getComputedStyle(bar).position === 'fixed' ? `${(ahead ? 16 : 0) - bar.offsetHeight}px` : `${ahead * 100}%`;
  let seen, foot;
  const watch = () => { const now = covered(); if (now === foot) return; foot = now; seen?.disconnect(); seen = new IntersectionObserver(meet, { rootMargin: `${ahead * 100}% 0px ${now}` }); for (const one of all) seen.observe(one); };
  watch();
  addEventListener('resize', watch);
}
if (SLEEPS) {
  for (const one of cells) if (!one.cell.querySelector(OPEN)) sleep(one);
  const near = cells.filter(({ cell }) => { const { top, bottom } = cell.parentElement.getBoundingClientRect(); return bottom > -innerHeight * .1 && top < innerHeight * 1.1; });
  overtake(near);
  addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'F3' || e.metaKey || e.ctrlKey) overtake(waiting()); }, { capture: true });
  addEventListener('beforeprint', () => overtake(waiting()));
}
if (whole) {
  inSight(cells.map(one => one.cell.parentElement), list => {
    const came = new Set();
    for (const { target, isIntersecting, boundingClientRect } of list) if (isIntersecting || !boundingClientRect.height) { far.delete(target); came.add(target); } else far.add(target);
    overtake(waiting().filter(one => came.has(one.cell.parentElement)));
  });
}
function wear(root, cells, name, form) {
  form ||= cells.some(one => placed(name, one.part));
  const focus = root.activeElement, caret = focus?.matches('input[type="text"], input[type="password"], input[type="search"], textarea') && [focus.selectionStart, focus.selectionEnd, focus.selectionDirection];
  const all = whole && root === grid, hold = new Set(all ? cells.filter(one => draws(name, one.part) && mayWait(one.cell, focus)) : []);
  if (all) waking++;
  root.adoptedStyleSheets = [...inFrame(root, name, form, cells.filter(one => !hold.has(one) && draws(name, one.part)).map(one => one.cell)), CUT];
  for (const el of [...root.children]) if (el.matches('style, link')) el.remove();
  scripts.get(root)?.();
  if (all) { late.clear(); if (began) asleep.clear(); }
  for (const one of cells) {
    const { cell, part } = one, has = draws(name, part), wait = hold.has(one);
    cell.toggleAttribute('data-board-seen', !wait && has && placed(name, part));
    if (all) {
      const note = cell.parentElement.querySelector('[data-board-undrawn]');
      cell.parentElement.style.display = has || note ? '' : 'none'; if (wait && SLEEPS) sleep(one); else if (!asleep.has(one)) { cell.style.contentVisibility = wait ? 'hidden' : ''; delete cell.dataset.boardSleeps; }
      if (note) { cell.toggleAttribute('data-board-waits', !has); note.style.display = has ? 'none' : ''; }
    }
    if (wait) late.add(one); else if (has) dress(one, name);
  }
  if (all) groups.leave(name, hold);
  scripts.set(root, starts(root, name));
  if (focus && root.activeElement !== focus) { focus.focus({ preventScroll: true }); if (caret) focus.setSelectionRange(...caret); }
}
const settled = (root, name, form) => { partly.get(root)?.(); if (root.adoptedStyleSheets.includes(CUT)) root.adoptedStyleSheets = sheets(name, form || [...root.querySelectorAll('[data-cell]')].some(cell => placed(name, cell.dataset.cell))); };
function atOnce(root) {
  const put = (...cut) => { root.adoptedStyleSheets = [...root.adoptedStyleSheets.filter(s => s !== CUT), ...cut]; };
  put(CUT);
  requestAnimationFrame(() => setTimeout(put));
}
const lock = root => { for (const sheet of root.querySelectorAll('dialog')) new MutationObserver(() => page.toggleAttribute('data-sheet-open', sheet.matches('dialog:modal'))).observe(sheet, { attributeFilter: ['open'] }); };

const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', picked = {};
const now = { theme: dressed, mode: host.dataset.mode, part: null, seed };
const after = [];
const modeOf = name => { const has = ['light', 'dark'].filter(m => !fronts[name].new.modes.includes(m)); return picked[name] ?? (has.length === 1 ? has[0] : system); };
const address = () => `?${new URLSearchParams({ theme: now.theme, mode: now.mode, ...now.part && { part: now.part }, ...(throws(now.theme) || now.part && Object.keys(fronts).some(throws)) && { seed } })}${location.hash}`;
const stay = () => { try { history.replaceState(history.state, '', address()); } catch { /* a frame with no address of its own */ } };

function rested(then) {
  let mine = 0, rest;
  return () => {
    const one = ++mine;
    clearTimeout(rest);
    requestAnimationFrame(() => setTimeout(() => { if (one === mine) rest = setTimeout(then, PAUSE); }));
  };
}
const calm = rested(() => {
  groups.back();
  if (SLEEPS) wake(); else overtake([...late]);
  const under = document.getElementById('under'), front = fronts[now.theme];
  if (under && front.under && below !== now.theme) { under.innerHTML = front.under; below = now.theme; }
});
let turn = 0, below = dressed, fresh = true;
function show(theme, mode = now.part ? now.mode : modeOf(theme)) {
  const front = fronts[theme], other = theme !== now.theme, swap = other || (still.isConnected && !!front.sheet);
  if (fresh && !swap && mode !== host.dataset.mode) atOnce(grid);
  fresh = false;
  const was = host.dataset.mode;
  host.dataset.mode = page.dataset.mode = mode;
  if (swap) wear(grid, cells, theme, whole);
  else if (SLEEPS && mode !== was) { waking++; for (const one of cells) if (mayWait(one.cell)) sleep(one); }
  Object.assign(now, { theme, mode });
  for (const item of items) item.setAttribute('aria-checked', item.value === theme);
  for (const group of bar.children) { const at = [...group.querySelectorAll('.switch')].findIndex(item => item.value === theme); group.toggleAttribute('data-on', at >= 0); if (at >= 0) group.style.setProperty('--i', at); }
  document.getElementById('mode').setAttribute('aria-pressed', mode === 'dark');
  seedShown();
  stay();
  for (const follow of after) follow(other);
  hook.shown?.({ theme, mode });
  const mine = ++turn;
  requestAnimationFrame(() => setTimeout(() => {
    if (turn !== mine) return;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(page).getPropertyValue('--ground');
    settled(grid, theme, whole);
  }));
  calm();
}

let wanted = null, words = 0;
function tell(text) {
  clearTimeout(words);
  const said = document.getElementById('said');
  if (said && said.textContent !== text) said.textContent = text;
}
function settle() {
  wanted = null;
  tell('');
  for (const item of items) item.removeAttribute('aria-busy');
}
function want(name, mode) {
  settle();
  if (fronts[name].sheet || name === now.theme) return show(name, mode);
  wanted = name;
  for (const item of items) if (item.value === name) item.setAttribute('aria-busy', 'true');
  words = setTimeout(() => tell(`Loading ${fronts[name].name}`), SLOW);
  load(name).then(() => { if (wanted === name) { settle(); show(name, mode); } }, error => {
    if (wanted !== name) return;
    settle();
    if (!hook.failed?.(name, error)) { tell(`${fronts[name].name} did not load. Try it again.`); words = setTimeout(() => tell(''), READ); }
  });
}

for (const a of bar.querySelectorAll('a')) {
  const item = Object.assign(document.createElement('button'), { className: a.className, type: 'button', value: a.dataset.value });
  item.dataset.el = 'item';
  item.append(...a.childNodes);
  a.replaceWith(item);
}
bar.dataset.part = 'choice';

const first = names.includes(asked.get('theme')) ? asked.get('theme') : names[0];
if (['light', 'dark'].includes(asked.get('mode'))) picked[first] = asked.get('mode');
if (first !== dressed && !fronts[first].sheet) show(dressed);
want(first);
mount(grid);
mount(document);
lock(grid);
began = true;
if (SLEEPS) {
  host.offsetHeight;
  if (!still.isConnected) settled(grid, now.theme, whole);
  overtake(waiting());
}

bar.addEventListener('partchange', e => { e.preventDefault(); want(e.detail.value); });
bar.addEventListener('click', e => { if (wanted && e.target.closest('.switch')?.value === now.theme) settle(); });
for (const type of ['pointerover', 'pointerdown', 'focusin']) bar.addEventListener(type, e => near(e.target.closest('.switch')?.value));
document.getElementById('seed')?.addEventListener('click', e => { const button = e.target.closest('button'); if (button?.value === 'new') another(said(chance())); else if (button && seeds.length) another(seeds.pop(), true); });
document.getElementById('mode').addEventListener('partchange', e => { e.preventDefault(); picked[now.theme] = e.detail.on ? 'dark' : 'light'; show(now.theme, picked[now.theme]); });
document.addEventListener('keydown', e => {
  const at = e.composedPath()[0], name = names[e.key - 1];
  if (!name || e.ctrlKey || e.metaKey || e.altKey || at.matches?.('input:not([type="range"]), textarea, select, [contenteditable]')) return;
  want(name);
});
const next = e => e.target.closest?.('[data-el="next"]') && names[(names.indexOf(wanted ?? now.theme) + 1) % names.length];
grid.addEventListener('click', e => { const name = next(e); if (name) want(name); });
for (const type of ['pointerover', 'focusin']) grid.addEventListener(type, e => { const name = next(e); if (name) near(name); });
document.addEventListener('touchstart', () => {}, { passive: true });

const drawn = () => new Promise(done => requestAnimationFrame(() => setTimeout(done))), warmed = new Set([dressed]);
async function warm(list) {
  list = list.filter(name => !warmed.has(name) && name !== now.theme);
  if (!list.length || !host.clientWidth) return;
  for (const name of list) warmed.add(name);
  const away = document.createElement('div'), root = away.attachShadow({ mode: 'closed' });
  away.inert = true;
  away.ariaHidden = 'true';
  away.style.cssText = `position:fixed;inset:0 auto auto 0;z-index:9;width:${host.clientWidth}px;height:100%;overflow:hidden;opacity:.001;pointer-events:none`;
  root.append(grid.querySelector('[data-board], [data-grid]').cloneNode(true));
  const copies = cellsOf(root).filter((one, i) => { const out = SLEEPS && far.has(cells[i].cell.parentElement); one.cell.toggleAttribute('data-board-sleeps', out); one.cell.style.contentVisibility = ''; return !out; });
  groups.back(root.querySelectorAll('[data-board-tiles]'));
  document.body.append(away);
  for (const name of list) {
    away.dataset.mode = modeOf(name);
    root.adoptedStyleSheets = [...sheets(name, whole || copies.some(one => placed(name, one.part))), CUT];
    for (const one of copies) { const has = draws(name, one.part); one.cell.toggleAttribute('data-board-waits', !has); if (has) dress(one, name); }
    await drawn();
    await drawn();
  }
  away.remove();
}
const here = names.filter(name => fronts[name].sheet);
Promise.all(here.map(faces)).then(() => warm(here));
load(dressed).then(() => { if (now.theme === dressed && still.isConnected && fronts[dressed].own) { scripts.get(grid)?.(); scripts.set(grid, starts(grid, dressed)); seedShown(); stay(); } if (now.theme === dressed) for (const follow of after) follow(false); }, () => {});
function begun() { requestAnimationFrame(() => requestAnimationFrame(() => { for (const id of ['grid', 'form']) { const root = document.getElementById(id)?.shadowRoot; if (root?.host.getBoundingClientRect()) root.querySelector('[data-begin]')?.remove(); } })); }
if (document.readyState === 'complete') begun(); else addEventListener('load', begun, { once: true });
return { asked, needed, hosts, starts, instruments, load, cellsOf, cells, dress, plain, placed, sheets, worn, draws, invented, far, SLEEPS, groups, overtake, waiting, inSight, wear, settled, atOnce, lock, now, after, address, stay, rested, want };
})();
const $beside = (() => {

const root = document.getElementById('grid').shadowRoot;
let top = 0;
root.addEventListener('click', () => { top = scrollY; }, true);
root.addEventListener('click', e => {
  if (scrollY !== top) scrollTo({ top, behavior: 'instant' });
  const link = e.target.closest?.('a[href]');
  if (!link) return;
  e.preventDefault();
  const way = link.closest('[data-part="continue"]'), place = root.getElementById(link.hash.slice(1)), pane = place?.closest('[data-el="pane"]');
  if (way) { const [last, start] = ['link', 'start'].map(name => way.querySelector(`[data-el="${name}"]`)), other = link === last ? start : last; last.hidden = other === start; start.hidden = !last.hidden; other.focus({ preventScroll: true }); }
  if (pane) { pane.lastElementChild.style.marginBottom = `${pane.clientHeight}px`; pane.scrollTop += place.getBoundingClientRect().top - pane.getBoundingClientRect().top; }
});
root.addEventListener('partchange', e => { if (e.target.dataset.part === 'theme') { e.preventDefault(); document.getElementById('mode').click(); } });
return {  };
})();
const $page = (() => {
const { isSeen, mount } = $core;

const KEY = Symbol.for('toolkit.lib.roots');
if (!globalThis[KEY]?.has(document)) mount(document); // the board did it already where there is one

const onward = () => { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && 'moved' in to.dataset) location.replace(to.href); };
onward();
addEventListener('hashchange', onward);

const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const heard = make('p', { className: 'hush', role: 'status' });
document.body.append(heard);
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or no https */ }
  const box = make('textarea', { value: text, className: 'hush' });
  document.body.append(box);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
document.addEventListener('click', async e => {
  const button = e.target.closest('.copy');
  if (!button) return;
  const { of } = button.dataset, here = (of ? document.querySelector(`.example iframe[src$="/${of}"]`)?.closest('.example') : button.closest('figure'))?.querySelector('pre code');
  const code = here?.textContent ?? await fetch(`${button.dataset.from}.json`).then(r => r.json()).then(part => part.examples.find(e => e.page.endsWith(`/${of}`)).code, () => '');
  const text = of ? [...document.querySelectorAll('.code code')].find(c => c.textContent.includes('<!-- the example -->')).textContent.replace('<!-- the example -->', () => code) : code;
  const done = !!code && await copy(text), word = button.dataset.word ??= button.textContent;
  button.focus();
  button.textContent = heard.textContent = done ? 'Copied' : 'Select it';
  if (!done && here) getSelection().selectAllChildren(here);
  setTimeout(() => { button.textContent = word; heard.textContent = ''; }, 2000);
});
document.addEventListener('click', e => {
  const more = e.target.closest('.more');
  if (more) { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', open); more.dataset.word ??= more.textContent; more.textContent = open ? 'Show less' : more.dataset.word; }
});

const allLooks = document.getElementById('all-looks'), themes = document.getElementById('themes');
allLooks?.addEventListener('click', () => { const open = allLooks.getAttribute('aria-expanded') !== 'true'; allLooks.setAttribute('aria-expanded', open); allLooks.dataset.word ??= allLooks.textContent; allLooks.textContent = open ? 'One row' : allLooks.dataset.word; });
if (themes) { const edges = () => { themes.toggleAttribute('data-before', themes.scrollLeft > 2); themes.toggleAttribute('data-after', themes.scrollLeft + themes.clientWidth < themes.scrollWidth - 2); }; themes.addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe(themes); }
const forms = document.querySelector('.forms'), tiles = document.getElementById('played');
if (forms) {
  const names = [...forms.children].map(item => item.value), first = document.querySelector('.copy.form');
  const follow = () => { const on = forms.querySelector('[aria-checked="true"]'); if (!first) return; first.hidden = !on?.dataset.of; if (on?.dataset.of) Object.assign(first.dataset, { of: on.dataset.of, from: on.dataset.from }); };
  new MutationObserver(follow).observe(forms, { subtree: true, attributeFilter: ['aria-checked'] });
  follow();
  forms.addEventListener('partchange', e => tiles.scrollTo({ left: names.indexOf(e.detail.value) * (tiles.clientWidth + 12), behavior: 'instant' }));
  tiles.addEventListener('scroll', () => { const at = Math.round(tiles.scrollLeft / (tiles.clientWidth + 12)); [...forms.children].forEach((item, i) => { if (item.getAttribute('aria-checked') !== String(i === at)) item.setAttribute('aria-checked', i === at); }); }, { passive: true });
}

const find = document.getElementById('find'), query = document.getElementById('query');
let came = 'ready' in find.dataset;
const bring = () => {
  if (came || 'ready' in find.dataset) return;
  came = true;
  document.head.append(make('script', { src: `${find.dataset.from}js/find.js`, onerror() { this.remove(); came = false; find.dataset.open = ''; document.getElementById('found-now').textContent = 'The search did not load. Type again.'; } }));
};
query.addEventListener('focus', bring);
query.addEventListener('input', bring);
find.addEventListener('submit', e => { e.preventDefault(); if (!('ready' in find.dataset)) find.dataset.waits = 'go'; });
query.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !('ready' in find.dataset)) { e.preventDefault(); find.dataset.waits = 'open'; } });
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.composedPath()[0].closest?.('input, textarea, select, [contenteditable], [role="textbox"], dialog[open]')) return;
  e.preventDefault();
  query.focus();
  query.select();
});
if (document.activeElement === query) bring();

const menu = document.querySelector('.side'), own = menu?.querySelector('[aria-current="page"]'), marks = [...document.querySelectorAll('.side a[href^="#"]')];
const keep = (id, open) => { try { sessionStorage.setItem('library menu', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('library menu')), [id]: open })); } catch { /* private: it stays for this page */ } };
menu?.addEventListener('partchange', e => { if (e.target.dataset.el === 'body') keep(e.target.id, e.detail.open); });
menu?.addEventListener('click', e => {
  const link = e.target.closest('a[data-el="link"]');
  if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (link !== own) return keep(`places-${link.pathname.split('/').at(-1).replace('.html', '')}`, true);
  if (!own.hasAttribute('aria-controls')) return;
  e.preventDefault();
  e.stopPropagation();
  const open = own.getAttribute('aria-expanded') !== 'true';
  own.setAttribute('aria-expanded', open);
  keep(own.getAttribute('aria-controls'), open);
});
own?.addEventListener('keydown', e => { if (e.key === ' ' && own.hasAttribute('aria-controls')) { e.preventDefault(); if (!e.repeat) own.click(); } });
if (own && !menu.hasAttribute('popover')) {
  const now = [...menu.querySelectorAll('[data-el="head"][aria-current]'), own].findLast(isSeen);
  if (now) menu.scrollTop += now.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 3;
  const name = menu.querySelector('h2'), foot = menu.getBoundingClientRect().top + name.offsetHeight + parseFloat(getComputedStyle(name).top), half = [...menu.querySelectorAll('a')].filter(isSeen).map(a => a.getBoundingClientRect()).find(r => r.top <= foot && r.bottom > foot);
  if (half && menu.scrollTop) menu.scrollTop += half.top - foot + 6;
}
if (marks.length) {
  const at = [...new Set(marks.map(a => a.hash.slice(1)))].map(id => document.getElementById(id));
  let wait = 0;
  const look = () => { wait = 0; const now = at.findLast(h => h.getBoundingClientRect().top < innerHeight / 3); for (const a of marks) a.toggleAttribute('data-now', !!now && a.hash === `#${now.id}`); };
  addEventListener('scroll', () => { wait ||= requestAnimationFrame(look); }, { passive: true });
  look();
}

for (const a of document.querySelectorAll('.files a')) a.download = '';

const frames = [...document.querySelectorAll('.live iframe')];
const left = (frame, to) => { frame.closest('figure').querySelector('.left').textContent = to; };
addEventListener('message', e => {
  const frame = frames.find(f => f.contentWindow === e.source), { high, to } = e.data?.example ?? {};
  if (!frame) return;
  if (high) frame.height = Math.max(high, 48);
  if (to) left(frame, `It left the page for ${to}`);
});
for (const frame of frames) {
  const src = frame.getAttribute('src');
  let loads = 0;
  frame.addEventListener('load', () => { if ((loads += 1) % 2 === 0) { left(frame, 'It left the page'); frame.src = src; } });
}
return {  };
})();
}
