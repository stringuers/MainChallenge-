# The Humanity Crossing — module hors ligne

Repris de [Meleknagat/Tunnel_project](https://github.com/Meleknagat/Tunnel_project) (commit `9098bf2`),
défi Getlink / Eurotunnel de la Nuit de l'Info 2026 : une traversée du tunnel sous la Manche qui
continue sans réseau. `features/` et `lib/` sont copiés tels quels, à quatre exceptions près :

- les adresses absolues (`/ping.txt`, `/sw.js`, `/precache-manifest.json`, `/assets/channel-crossing/`)
  sont relatives à `import.meta.env.BASE_URL`, pour fonctionner à la racine comme dans un sous-dossier ;
- le lien d'évitement déplace le focus au lieu d'écrire `#main` dans l'adresse (le musée route sur `#/…`).

Intégration : `index.js` (service worker de la plateforme + conteneur plein écran), `mount.jsx`,
`host.css`. Le service worker est `public/sw.js` ; la liste des fichiers à mettre en cache est écrite
au build par `vite.config.ts` (`dist/precache-manifest.json`).
