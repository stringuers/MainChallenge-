// build 84cc1caf4260
/* 2046 — L'Atlas des possibles · service worker de la plateforme.
 *
 * Adapté du service worker de « The Humanity Crossing » (github.com/Meleknagat/Tunnel_project) :
 * - met en cache chaque fichier listé dans precache-manifest.json (écrit au build : le musée ET le module) ;
 * - toutes les adresses sont relatives à la portée du worker : le site marche à la racine comme dans un sous-dossier ;
 * - navigation : réseau d'abord (délai court) pour recevoir les mises à jour, sinon la page en cache ;
 *   le musée route sur #/…, donc toute navigation est servie par la même index.html ;
 * - fichiers : cache d'abord ;
 * - ping.txt n'est jamais mis en cache : la page s'en sert pour mesurer la vraie connexion ;
 * - /api/* (le Conservateur, DocAgent) passe toujours par le réseau. */

const CACHE_PREFIX = "crossing-";
const META_CACHE = "crossing-meta";
const SCOPE = self.registration.scope;
const at = (path) => new URL(path, SCOPE).href;
const MANIFEST_URL = at("precache-manifest.json");
const PING_PATH = new URL(at("ping.txt")).pathname;
const API_PATH = new URL(at("api/")).pathname;

async function currentCacheName() {
  const meta = await caches.open(META_CACHE);
  const response = await meta.match(at("current-version"));
  return response ? CACHE_PREFIX + (await response.text()) : null;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch(MANIFEST_URL, { cache: "no-store" });
      const manifest = await response.clone().json();
      const cache = await caches.open(CACHE_PREFIX + manifest.version);
      await cache.put(MANIFEST_URL, response);
      // Un par un : un échec isolé n'efface pas ce qui est déjà en cache.
      for (const file of manifest.files) {
        const url = at(file.url);
        if (await cache.match(url)) continue;
        try {
          await cache.add(new Request(url, { cache: "reload" }));
        } catch (error) {
          console.warn("[sw] mise en cache impossible", url, error);
        }
      }
      // Garder la version remplacée : une page encore ouverte dessus continue de fonctionner.
      const meta = await caches.open(META_CACHE);
      const previous = await meta.match(at("current-version"));
      const previousVersion = previous ? await previous.text() : null;
      if (previousVersion && previousVersion !== manifest.version) {
        await meta.put(at("previous-version"), new Response(previousVersion));
      }
      await meta.put(at("current-version"), new Response(manifest.version));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Garder la version courante et la précédente ; supprimer les plus anciennes.
      const meta = await caches.open(META_CACHE);
      const previous = await meta.match(at("previous-version"));
      const keep = new Set([await currentCacheName(), previous ? CACHE_PREFIX + (await previous.text()) : null]);
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== META_CACHE && !keep.has(name)).map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === PING_PATH) return; // toujours le vrai réseau
  // API du Conservateur (DocAgent) : réponses dynamiques, jamais mises en cache ni servies périmées.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith(API_PATH)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await withTimeout(fetch(request), 3500);
        } catch {
          const name = await currentCacheName();
          const cache = name ? await caches.open(name) : null;
          const shell = cache && ((await cache.match(at("index.html"), { ignoreVary: true })) || (await cache.match(SCOPE, { ignoreVary: true })));
          return shell || new Response("Hors ligne, et le site n'a pas encore été préparé sur cet appareil.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const name = await currentCacheName();
      const cache = name ? await caches.open(name) : null;
      // Les scripts de module sont demandés en CORS mais mis en cache sans : ignoreVary évite qu'un « Vary: Origin » masque la copie.
      const cached =
        (cache && ((await cache.match(request, { ignoreVary: true })) || (await cache.match(url.origin + url.pathname, { ignoreVary: true })))) ||
        // une page encore sur la version précédente demande ses propres noms de fichiers
        (await caches.match(request, { ignoreVary: true }));
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (cache && response.ok && response.type === "basic") cache.put(request, response.clone());
        return response;
      } catch {
        return new Response("", { status: 504, statusText: "Offline" });
      }
    })(),
  );
});
