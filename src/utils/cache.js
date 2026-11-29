/** Tiny in-process TTL cache for hot, read-mostly payloads (home, meta). */
export function createCache({ ttlMs = 60_000, max = 200 } = {}) {
  const store = new Map();
  return {
    async wrap(key, loader) {
      const hit = store.get(key);
      if (hit && hit.expires > Date.now()) return hit.value;
      const value = await loader();
      if (store.size >= max) store.delete(store.keys().next().value);
      store.set(key, { value, expires: Date.now() + ttlMs });
      return value;
    },
    clear() {
      store.clear();
    },
  };
}

export const homeCache = createCache({ ttlMs: 60_000 });
export const metaCache = createCache({ ttlMs: 5 * 60_000 });

export function invalidatePublicCaches() {
  homeCache.clear();
  metaCache.clear();
}
