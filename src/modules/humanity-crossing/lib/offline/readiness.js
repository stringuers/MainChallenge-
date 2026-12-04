// Offline readiness: prepares the cache and verifies it entry by entry against the
// build manifest. A group is only "ready" if every one of its files is really cached.
const CACHE_PREFIX = "crossing-";
const META_CACHE = "crossing-meta";
const MANIFEST_URL = `${import.meta.env.BASE_URL}precache-manifest.json`;

export const GROUPS = ["app", "scene3d", "models", "games", "icons"];

export function offlineSupported() {
  return "serviceWorker" in navigator && "caches" in window && import.meta.env.PROD;
}

async function loadManifest() {
  try {
    const response = await fetch(MANIFEST_URL, { cache: "no-cache" });
    if (response.ok) return await response.json();
  } catch {
    /* offline: fall back to the cached copy */
  }
  const cached = await caches.match(MANIFEST_URL);
  return cached ? cached.json() : null;
}

async function cacheFor(version) {
  const meta = await caches.open(META_CACHE);
  await meta.put(`${import.meta.env.BASE_URL}current-version`, new Response(version));
  return caches.open(CACHE_PREFIX + version);
}

export async function verifyOffline() {
  const result = {
    supported: offlineSupported(),
    serviceWorker: Boolean(navigator.serviceWorker?.controller),
    groups: Object.fromEntries(GROUPS.map((g) => [g, { cached: 0, total: 0, bytes: 0 }])),
    status: "not-ready",
  };
  if (!result.supported) return result;

  const manifest = await loadManifest();
  if (!manifest) return result;
  const cache = await caches.open(CACHE_PREFIX + manifest.version);
  for (const file of manifest.files) {
    const group = result.groups[file.group] ?? result.groups.app;
    group.total += 1;
    group.bytes += file.bytes;
    if (await cache.match(file.url, { ignoreVary: true })) group.cached += 1;
  }
  const complete = (g) => g.total > 0 && g.cached === g.total;
  const g = result.groups;
  if (complete(g.app) && complete(g.scene3d) && complete(g.models) && complete(g.games) && complete(g.icons) && result.serviceWorker) {
    result.status = "ready";
  } else if (complete(g.app) && complete(g.games)) {
    result.status = "partial"; // usable offline in 2D, or before the worker controls the page
  }
  return result;
}

export async function prepareOffline(onProgress) {
  if (!offlineSupported()) throw new Error("unsupported");
  await navigator.serviceWorker.ready;
  const manifest = await loadManifest();
  if (!manifest) throw new Error("manifest");
  const cache = await cacheFor(manifest.version);
  const manifestResponse = await fetch(MANIFEST_URL, { cache: "no-cache" }).catch(() => null);
  if (manifestResponse?.ok) await cache.put(MANIFEST_URL, manifestResponse);

  let done = 0;
  const failed = [];
  for (const file of manifest.files) {
    if (!(await cache.match(file.url, { ignoreVary: true }))) {
      try {
        await cache.add(new Request(file.url, { cache: "reload" }));
      } catch {
        failed.push(file.url);
      }
    }
    done += 1;
    onProgress?.(done / manifest.files.length);
  }
  return { failed };
}
