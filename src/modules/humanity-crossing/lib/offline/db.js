// Minimal IndexedDB key-value store. Everything the visitor does (progress, scores,
// discoveries, preferences) is saved here first; nothing is sent to a server.
const DB_NAME = "humanity-crossing";
const STORE = "kv";
let dbPromise;

function open() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB unavailable"));
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      const db = request.result;
      // Another tab wants to upgrade or delete the database: let go, so it is never
      // blocked forever (the next call reopens).
      db.onversionchange = () => {
        db.close();
        dbPromise = undefined;
      };
      resolve(db);
    };
    request.onerror = () => {
      dbPromise = undefined;
      reject(request.error);
    };
    request.onblocked = () => console.warn("[db] open blocked by another tab");
  });
  return dbPromise;
}

function run(mode, action) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(request?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export const dbGet = (key) => run("readonly", (store) => store.get(key));
export const dbSet = (key, value) => run("readwrite", (store) => store.put(value, key));
export const dbDelete = (key) => run("readwrite", (store) => store.delete(key));
