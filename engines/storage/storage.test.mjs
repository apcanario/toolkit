import assert from 'node:assert/strict';
import { each } from '../each.mjs';

// A small IndexedDB: enough for what the engine asks of it. Each transaction works on a copy, and the copy takes the place of the stores when it is complete.
function fake() {
  const bases = new Map(), soon = fn => setTimeout(fn, 0), stopped = () => new DOMException('stopped', 'AbortError');
  const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  function transaction(base, names, mode, after = () => {}) {
    const mine = new Map([...base.stores].map(([n, s]) => [n, { ...s, rows: new Map(s.rows) }]));
    let open = 0, state = 'on';
    const tx = { error: null, objectStore: n => { if (state !== 'on') throw new DOMException('it has finished', 'InvalidStateError'); if (names && !names.includes(n)) throw new DOMException(n, 'NotFoundError'); return store(mine.get(n)); }, abort: () => end(false) };
    const end = good => { if (state !== 'on') throw new DOMException('it has finished', 'InvalidStateError'); state = good ? 'complete' : 'aborted'; if (good && mode !== 'readonly') base.stores = mine; after(good); soon(() => (good ? tx.oncomplete : tx.onabort)?.()); };
    const idle = () => soon(() => { if (!open && state === 'on') end(true); });
    const ask = work => {
      const q = { result: undefined, error: null }; open++;
      soon(() => { open--;
        if (state !== 'on') { q.error = stopped(); q.onerror?.(); return; }
        try { q.result = work(); } catch (e) { q.error = e; q.onerror?.(); tx.onerror?.(); if (state === 'on') { tx.error = e; end(false); } return; }
        q.onsuccess?.(); idle(); });
      return q;
    };
    const store = s => {
      const put = (value, key, add) => { if (mode === 'readonly') throw new DOMException('read only', 'ReadOnlyError'); if ((s.keyPath === null) !== (key !== undefined)) throw new DOMException('the key', 'DataError'); const kept = structuredClone(value), k = key ?? kept[s.keyPath]; return ask(() => { if (add && s.rows.has(k)) throw new DOMException('twice', 'ConstraintError'); s.rows.set(k, kept); return k; }); };
      const keys = () => [...s.rows.keys()].sort(order);
      return { keyPath: s.keyPath, get: k => ask(() => structuredClone(s.rows.get(k))), put: (v, k) => put(v, k), add: (v, k) => put(v, k, true), delete: k => ask(() => { s.rows.delete(k); }), clear: () => ask(() => s.rows.clear()), getAllKeys: () => ask(keys), getAll: () => ask(() => keys().map(k => structuredClone(s.rows.get(k)))) };
    };
    idle();
    return { tx, mine };
  }
  const connect = base => {
    const db = { get version() { return base.version; }, get objectStoreNames() { return [...base.stores.keys()].sort(order); }, close: () => { base.open.delete(db); base.waits?.(); },
      transaction: (n, mode = 'readonly') => { if (!base.open.has(db)) throw new DOMException('closed', 'InvalidStateError'); return transaction(base, [n].flat(), mode).tx; } };
    base.open.add(db);
    return db;
  };
  return { open(name, version) {
    const q = { result: null, error: null, transaction: null }, base = bases.get(name) ?? { version: 0, stores: new Map(), open: new Set() }; bases.set(name, base);
    const go = () => {
      if (version < base.version) { q.error = new DOMException('a later version is there', 'VersionError'); q.onerror?.(); return; }
      const ready = () => { q.result = connect(base); q.onsuccess?.(); };
      if (version === base.version) return ready();
      const from = base.version, { tx, mine } = transaction(base, null, 'versionchange', good => { base.version = good ? version : from; soon(() => { if (good) ready(); else { q.error = stopped(); q.onerror?.(); } }); });
      q.transaction = tx; q.result = { createObjectStore: (n, { keyPath = null } = {}) => { mine.set(n, { keyPath, rows: new Map() }); return tx.objectStore(n); }, objectStoreNames: { contains: n => mine.has(n) } };
      try { q.onupgradeneeded?.({ oldVersion: from, newVersion: version }); } catch { tx.abort(); }
    };
    soon(() => { if (version > base.version) for (const db of [...base.open]) db.onversionchange?.(); if (version > base.version && base.open.size) { q.onblocked?.(); base.waits = () => { if (!base.open.size) { base.waits = null; soon(go); } }; } else go(); });
    return q;
  } };
}

// three shapes of data: rows with their own key and rows with a given one (ram), key and value (groovebox), blobs (rstr)
const notes = (db, from, tx) => {
  if (from < 1) { db.createObjectStore('meta'); db.createObjectStore('notes', { keyPath: 'id' }).put({ id: 'a', text: 'one' }); }
  if (from < 2) tx.objectStore('meta').put({ version: 2 }, 'meta');
};
const all = async s => JSON.parse(JSON.stringify(await s.exportAll()));
const START = { version: 2, stores: { meta: [['meta', { version: 2 }]], notes: [['a', { id: 'a', text: 'one' }]] } };

each(import.meta.url, ({ test, load }) => {
  const open = async (t, idb = fake()) => { const e = await load(t, { indexedDB: idb }); return { ...e, idb, s: await e.openDb('mine', 2, notes) }; };

  test('a new database: one call of upgrade, from 0', async t => {
    const { openDb } = await load(t, { indexedDB: fake() }), calls = [];
    const s = await openDb('mine', 3, (db, from, tx) => { calls.push([from, typeof tx.objectStore]); db.createObjectStore('x'); });
    assert.deepEqual(calls, [[0, 'function']]); assert.equal(s.db.version, 3); s.close();
  });
  test('an older one: the rows stay, upgrade changes them in the same transaction', async t => {
    const { openDb, done } = await load(t, { indexedDB: fake() });
    const one = await openDb('mine', 1, db => { db.createObjectStore('notes', { keyPath: 'id' }).put({ id: 'a', n: 1 }); }); one.close();
    const two = await openDb('mine', 2, (db, from, tx) => { assert.equal(from, 1); const os = tx.objectStore('notes'); done(os.get('a')).then(v => os.put({ ...v, n: v.n + 1 })); });
    assert.deepEqual((await all(two)).stores, { notes: [['a', { id: 'a', n: 2 }]] }); two.close();
    const again = await openDb('mine', 2, () => assert.fail('no upgrade for the same version')); again.close();
  });
  test('an upgrade that throws leaves the old version whole', async t => {
    const { openDb, idb, s } = await open(t); s.close();
    await assert.rejects(openDb('mine', 3, (db, from, tx) => { tx.objectStore('notes').clear(); throw new Error('a fault'); }), { name: 'AbortError' });
    const back = await openDb('mine', 2, notes, idb); assert.deepEqual(await all(back), START); back.close();
  });
  test('a later version, a refusal, no database: the promise fails', async t => {
    const { openDb, s } = await open(t); s.close();
    await assert.rejects(openDb('mine', 1, notes), { name: 'VersionError' });
    await assert.rejects(openDb('mine', 2, notes, /** @type {any} */ ({ open() { throw new DOMException('no', 'SecurityError'); } })), { name: 'SecurityError' });
    await assert.rejects(openDb('mine', 2, notes, /** @type {any} */ (null)), TypeError);
  });
  test('an older tab does not let go: it fails at once, and that upgrade goes on when the tab closes', async t => {
    const { openDb, s } = await open(t);
    let ran = 0; await assert.rejects(openDb('mine', 3, () => { ran++; }), /blocked/); assert.equal(ran, 0);
    s.close(); await new Promise(go => setTimeout(go, 20)); assert.equal(ran, 1);
    const later = await openDb('mine', 4, () => {}); assert.equal(later.db.version, 4, 'nobody has the connection of the open that failed, so it is closed'); later.close();
  });
  test('a tab that lets go in onversionchange does not stop a later version; the rows stay', async t => {
    const { openDb, s, idb } = await open(t);
    s.db.onversionchange = () => s.close();
    const later = await openDb('mine', 3, () => {}, idb);
    assert.deepEqual((await all(later)).stores, START.stores); later.close();
  });
  test('an open behind the blocked upgrade of another tab fails too; one of the version that is there, and one that runs its own upgrade, do not', async t => {
    t.mock.timers.enable({ apis: ['setInterval'] });
    const { openDb } = await load(t, {}), look = async (times = 1) => { for (let i = 0; i < times; i++) { t.mock.timers.tick(2000); await new Promise(go => setImmediate(go)); } };
    // a browser that never answers the open; `stored` is the version that it says is on the disk
    const never = stored => { const q = /** @type {any} */ ({}), at = { q, said: '' }; openDb('mine', 3, () => {}, /** @type {any} */ ({ open: () => q, databases: async () => [{ name: 'mine', version: stored }] })).catch(e => { at.said = e.message; }); return at; };
    const behind = never(2), there = never(3), own = never(2); own.q.onupgradeneeded({ oldVersion: 2 });
    await look(); assert.equal(behind.said, '', 'one look does not decide');
    await look(4); assert.match(behind.said, /blocked/); assert.equal(there.said, '', 'the version is there: no upgrade must begin'); assert.equal(own.said, '', 'its own upgrade runs');
  });
  test('an open that has its answer looks no more, and a browser that does not say its versions does not stop one', async t => {
    t.mock.timers.enable({ apis: ['setInterval'] });
    const { openDb } = await load(t, {}), turn = () => new Promise(go => setImmediate(go));
    const begin = databases => { const at = { q: /** @type {any} */ ({ result: { close: () => { at.closed = true; } } }), looks: 0, said: '', closed: false }; openDb('mine', 3, () => {}, /** @type {any} */ ({ open: () => at.q, databases: () => { at.looks++; return databases(); } })).then(() => { at.said = 'open'; }, e => { at.said = e.message; }); return at; };
    const refused = begin(async () => { throw new Error('no list here'); });
    for (let i = 0; i < 4; i++) { t.mock.timers.tick(2000); await turn(); }
    assert.equal(refused.looks, 4); assert.equal(refused.said, '', 'no list is no reason to give up');
    refused.q.onsuccess(); await turn(); t.mock.timers.tick(6000); await turn();
    assert.equal(refused.said, 'open'); assert.equal(refused.looks, 4, 'it has its answer, so nobody asks again');
    let tell = _ => {}; const late = begin(() => new Promise(go => { tell = go; }));
    t.mock.timers.tick(2000); const first = tell; t.mock.timers.tick(2000); const second = tell;
    late.q.onupgradeneeded({ oldVersion: 2 }); for (const say of [first, second]) say([{ name: 'mine', version: 2 }]);
    await turn(); assert.equal(late.said, '', 'the upgrade began while the browser looked: the look counts no more');
    late.q.onsuccess(); await turn(); assert.deepEqual([late.said, late.closed], ['open', false]);
  });
  test('stores of key and value: put over a key, delete one, read all', async t => {
    const { s, done } = await open(t), os = tx => tx.objectStore('meta');
    await s.run('meta', 'readwrite', tx => { os(tx).put({ bpm: 80 }, 'a'); os(tx).put({ bpm: 120 }, 'b'); });
    await s.run('meta', 'readwrite', tx => { os(tx).put({ bpm: 90 }, 'a'); os(tx).delete('b'); os(tx).delete('meta'); });
    assert.equal(await s.run('meta', 'readonly', tx => done(os(tx).get('b'))), undefined);
    assert.deepEqual(await s.run('meta', 'readonly', tx => done(os(tx).getAll())), [{ bpm: 90 }]);
  });
  test('run gives what fn gives, when it is written', async t => {
    const { s, done } = await open(t);
    assert.equal(await s.run('notes', 'readwrite', async tx => { const os = tx.objectStore('notes'), had = await done(os.get('a')); os.put({ id: 'b', text: `${had.text} more` }); return 'yes'; }), 'yes');
    assert.equal(await s.run(['notes', 'meta'], 'readonly', async tx => (await done(tx.objectStore('notes').get('b'))).text + (await done(tx.objectStore('meta').get('meta'))).version), 'one more2');
  });
  test('all or nothing: fn throws, a request fails, the browser ends it, a value cannot be kept', async t => {
    const { s, done } = await open(t), put = tx => tx.objectStore('notes').put({ id: 'z' });
    await assert.rejects(s.run(['notes'], 'readwrite', async tx => { await done(put(tx)); throw new Error('a fault'); }), /a fault/);
    await assert.rejects(s.run(['notes'], 'readwrite', async tx => { put(tx); await done(tx.objectStore('notes').add({ id: 'a' })); }), { name: 'ConstraintError' });
    await assert.rejects(s.run(['notes'], 'readwrite', tx => { put(tx); tx.objectStore('notes').add({ id: 'a' }); }), { name: 'ConstraintError' }, 'the reason of the browser, also when nobody waits for the request');
    await assert.rejects(s.run(['notes'], 'readwrite', async tx => { tx.objectStore('notes').add({ id: 'a' }); const next = done(tx.objectStore('notes').get('a')); await next; }), { name: 'ConstraintError' }, 'and when fn waits for a later one, which is only stopped');
    await assert.rejects(s.run(['notes'], 'readwrite', tx => { put(tx); tx.abort(); }), /aborted/);
    await assert.rejects(s.run(['notes'], 'readwrite', tx => { put(tx); tx.objectStore('notes').put({ id: 'y', f: () => 1 }); }), { name: 'DataCloneError' });
    assert.deepEqual(await all(s), START);
  });
  test('writes at the same time come one after the other; after close there is no work', async t => {
    const { s } = await open(t), add = id => s.run('notes', 'readwrite', tx => { tx.objectStore('notes').put({ id }); });
    await add('b'); await Promise.all(['c'].map(add));
    assert.deepEqual((await all(s)).stores.notes.map(r => r[0]), ['a', 'b', 'c']);
    s.close(); await assert.rejects(add('d'), { name: 'InvalidStateError' });
  });
  test('a copy goes out and comes in, also blobs and dates, with keys of the rows and keys that are given', async t => {
    const { s, openDb } = await open(t), blob = new Blob(['ink']), when = new Date(5);
    await s.run(['notes', 'meta'], 'readwrite', tx => { tx.objectStore('notes').put({ id: 'p', blob, when }); tx.objectStore('meta').put('plain', 'k'); });
    const copy = await s.exportAll();
    const other = await openDb('other', 2, notes); await other.run('notes', 'readwrite', tx => { tx.objectStore('notes').put({ id: 'gone' }); });
    await other.importAll(copy);
    const back = await other.exportAll(), row = back.stores.notes.find(r => r[0] === 'p')[1];
    assert.deepEqual(back.stores.notes.map(r => r[0]), ['a', 'p']); assert.deepEqual(back.stores.meta, copy.stores.meta);
    assert.equal(await row.blob.text(), 'ink'); assert.equal(row.when.getTime(), 5);
  });
  test('each row comes in, many and empty ones, and an empty store empties the one that is there', async t => {
    const { s } = await open(t), many = Array.from({ length: 1500 }, (_, i) => [`k${String(i).padStart(4, '0')}`, { id: `k${String(i).padStart(4, '0')}`, i }]);
    const plain = [['a', 0], ['b', null], ['c', ''], ['d', false], ['e', undefined]];
    await s.importAll({ version: 2, stores: { meta: plain, notes: many } });
    assert.deepEqual(await s.exportAll(), { version: 2, stores: { meta: plain, notes: many } });
    await s.importAll({ version: 2, stores: { meta: [], notes: [] } });
    assert.deepEqual(await s.exportAll(), { version: 2, stores: { meta: [], notes: [] } });
  });
  test('the browser ends the work while fn waits: the promise fails', async t => {
    const { s, done } = await open(t);
    await assert.rejects(s.run('notes', 'readwrite', async tx => { tx.objectStore('notes').put({ id: 'z' }); const q = done(tx.objectStore('notes').get('a')); tx.abort(); await q; }), { name: 'AbortError' });
    assert.deepEqual(await all(s), START);
  });
  test('an open that fails touches nothing: open is the one call that the factory gets', async t => {
    const { openDb } = await load(t, {}), calls = [];
    const idb = new Proxy({}, { get: (_, what) => () => { calls.push(what); const q = { error: new DOMException('?', 'UnknownError') }; setTimeout(() => q.onerror(), 0); return q; } });
    await assert.rejects(openDb('mine', 1, notes, /** @type {any} */ (idb)), { name: 'UnknownError' });
    await new Promise(go => setTimeout(go, 10)); assert.deepEqual(calls, ['open']);
  });
  test('a copy that does not fit changes nothing', async t => {
    const { s } = await open(t);
    for (const bad of [null, {}, { ...START, version: 1 }, { version: 2 }, { version: 2, stores: { notes: [] } }, { version: 2, stores: { ...START.stores, more: [] } }, { version: 2, stores: { 'meta,notes': [] } }]) await assert.rejects(s.importAll(/** @type {any} */ (bad)), /a copy/);
    await assert.rejects(s.importAll({ version: 2, stores: { ...START.stores, notes: [['q', { id: 'q', f: () => 1 }]] } }), { name: 'DataCloneError' });
    assert.deepEqual(await all(s), START);
  });
});
