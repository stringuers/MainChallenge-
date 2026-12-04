// Registers the service worker in production builds only (Vite's dev server
// rebuilds modules on the fly, which a cache-first worker would break).
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => console.warn("Service worker registration failed", error));
  });
}
