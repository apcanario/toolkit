// Storage: one database of the app in IndexedDB, with its versions, and work in whole transactions: all of it is written, or nothing.
// The app owns the names, the versions, the stores and the steps from one version to the next.

/**
 * @template T
 * @param {IDBRequest<T>} req
 * @returns {Promise<T>}
 */
export const done = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

/** @param {IDBTransaction} tx @returns {Promise<void>} */
const finished = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('transaction aborted'));
});

/** @typedef {{ version: number, stores: Record<string, [IDBValidKey, any][]> }} Copy */

/**
 * @param {string} name
 * @param {number} version
 * @param {(db: IDBDatabase, from: number, tx: IDBTransaction) => void} upgrade
 * @param {IDBFactory} [idb]
 * @returns {Promise<{ db: IDBDatabase, run: <T>(stores: string | string[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => T | Promise<T>) => Promise<T>, exportAll: () => Promise<Copy>, importAll: (copy: Copy) => Promise<void>, close: () => void }>}
 */
export function openDb(name, version, upgrade, idb = globalThis.indexedDB) {
  return new Promise((resolve, reject) => {
    const req = idb.open(name, version);
    req.onupgradeneeded = (e) => upgrade(req.result, e.oldVersion, /** @type {IDBTransaction} */ (req.transaction));
    req.onsuccess = () => resolve(work(req.result));
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('database blocked by another tab'));
  });
}

/** @param {IDBDatabase} db */
function work(db) {
  /** @type {<T>(stores: string | string[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => T | Promise<T>) => Promise<T>} */
  const run = async (stores, mode, fn) => {
    const tx = db.transaction(stores, mode), end = finished(tx);
    let out;
    try {
      out = await fn(tx);
    } catch (err) {
      try { tx.abort(); } catch { /* it is over already */ }
      await end.catch(() => {});
      throw err;
    }
    await end;                                                             // the answer comes when it is written, not before
    return out;
  };
  const names = () => [...db.objectStoreNames];

  return {
    db,
    run,
    exportAll: () => run(names(), 'readonly', async (tx) => {
      /** @type {[string, [IDBValidKey, any][]][]} */
      const stores = [];
      for (const name of names()) {
        const store = tx.objectStore(name), keys = await done(store.getAllKeys()), values = await done(store.getAll());
        stores.push([name, keys.map((key, i) => [key, values[i]])]);
      }
      return { version: db.version, stores: Object.fromEntries(stores) };
    }),
    /** @param {Copy} copy */
    importAll: async (copy) => {
      if (copy?.version !== db.version) throw new Error(`a copy of version ${copy?.version}, and the database has ${db.version}`);
      const [there, here] = [Object.keys(copy.stores ?? {}), names()].map((list) => JSON.stringify(list.sort()));
      if (there !== here) throw new Error(`a copy with the stores ${there}, and the database has ${here}`);
      await run(names(), 'readwrite', (tx) => {
        for (const name of names()) {
          const store = tx.objectStore(name);
          store.clear();
          for (const [key, value] of copy.stores[name]) if (store.keyPath === null) store.put(value, key); else store.put(value);
        }
      });
    },
    close: () => db.close(),
  };
}
