import "./host.css";

/**
 * THE HUMANITY CROSSING — module hors ligne du défi Getlink / Eurotunnel,
 * repris de github.com/Meleknagat/Tunnel_project (dossiers features/ et lib/).
 *
 * Contrat avec le musée :
 * - connexion saine : le module ne rend rien, le musée reste seul à l'écran ;
 * - connexion perdue ou dégradée : la traversée prend tout l'écran, le musée passe en inerte ;
 * - connexion rétablie et stable : la traversée se retire, le musée reprend sa place.
 * Le service worker de la plateforme (public/sw.js) met en cache le musée ET le module,
 * ce qui permet de recharger la page sans réseau.
 */

let started = false;

/** Enregistre le service worker de toute la plateforme (build de production uniquement). */
export function registerPlatformServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const register = () =>
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error) => console.warn("[hors ligne] enregistrement du service worker impossible", error));
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

/** Monte la traversée dans un conteneur plein écran, au-dessus du musée. */
export function mountOfflineCrossing() {
  if (started || typeof document === "undefined") return;
  const host = document.createElement("div");
  host.id = "traversee";
  host.className = "traversee";
  document.body.appendChild(host);

  // Le musée devient inerte tant que la traversée occupe l'écran (clavier, lecteurs d'écran, défilement).
  const museum = document.getElementById("root");
  const sync = () => {
    const active = host.childElementCount > 0;
    if (museum) museum.inert = active;
    document.documentElement.classList.toggle("traversee-active", active);
  };
  new MutationObserver(sync).observe(host, { childList: true });

  const start = () => {
    if (started) return;
    started = true;
    import("./mount.jsx")
      .then((m) => m.mount(host))
      .catch((error) => {
        started = false;
        console.warn("[hors ligne] module de traversée indisponible", error);
      });
  };
  // Hors ligne dès l'ouverture : tout de suite. Sinon après le premier affichage du musée.
  if (!navigator.onLine) start();
  else if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2500 });
  else window.setTimeout(start, 1200);
  window.addEventListener("offline", start);
}
