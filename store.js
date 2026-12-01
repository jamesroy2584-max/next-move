/* On-device storage. localStorage for tasks, IndexedDB for photos. Falls back to memory when blocked. */
window.store = (() => {
  let mem = {}, ls = null;
  try { ls = window.localStorage; ls.setItem("_t", "1"); ls.removeItem("_t"); } catch (e) { ls = null; }
  return {
    get(k, d) { try { const v = ls ? ls.getItem(k) : mem[k]; return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { const s = JSON.stringify(v); if (ls) { try { ls.setItem(k, s); return; } catch (e) {} } mem[k] = s; },
    persistent: !!ls
  };
})();

window.photos = (() => {
  const mem = new Map();
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const r = indexedDB.open("wdidn", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("photos");
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    if (!d) return null;
    return new Promise((res) => {
      try {
        const t = d.transaction("photos", mode), s = t.objectStore("photos");
        const r = fn(s);
        r.onsuccess = () => res(r.result ?? null);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  return {
    async get(id) { if (mem.has(id)) return mem.get(id); const v = await tx("readonly", (s) => s.get(id)); if (v) mem.set(id, v); return v; },
    async set(id, data) { mem.set(id, data); await tx("readwrite", (s) => s.put(data, id)); },
    async del(id) { mem.delete(id); await tx("readwrite", (s) => s.delete(id)); },
    async all() { const d = await db(); if (!d) return Object.fromEntries(mem); const keys = (await tx("readonly", (s) => s.getAllKeys())) || []; const out = {}; for (const k of keys) out[k] = await this.get(k); for (const [k, v] of mem) out[k] = v; return out; }
  };
})();
