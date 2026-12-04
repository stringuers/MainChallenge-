# 2046 — L'Atlas des possibles

> Le futur se souvient de nous.

Musée numérique des réussites de l'Humanité, 2006 → 2046, pour la 20ᵉ édition de la Nuit de l'Info (sujet 2026).
Chaque exposition explorée restaure un fragment d'une sculpture de mémoire commune.

## Lancer

```bash
npm install
npm run dev        # développement, http://localhost:5173
npm run build      # vérifie les types puis génère dist/
npm run preview    # sert dist/ en local
```

Node 20.19+ ou 22+ recommandé (Vite 8).

## Déployer

Le dossier `dist/` est déjà compilé et entièrement statique : déposez-le tel quel sur n'importe quel hébergeur
(GitHub Pages, Netlify, Vercel, serveur de l'école…). Chemins relatifs et routage par `#/…` : il fonctionne à la racine
comme dans un sous-dossier, sans configuration serveur. Il ne s'ouvre pas en double-cliquant sur `index.html`
(les modules JavaScript exigent http) : utilisez `npm run preview` ou un hébergeur.

## Ce que contient le musée

| Espace | Adresse | Rôle |
| --- | --- | --- |
| L'Éveil | `#/` | Ouverture plein écran, courte, que l'on peut passer |
| Observatoire | `#/observatoire` | Sculpture de mémoire en 3D, six mondes en orbite ; équivalent SVG sans WebGL |
| Fleuve du temps | `#/chronologie/2015` | Les 41 années ; défilement, flèches ← →, jalons, filtre par monde |
| Six mondes | `#/mondes/vivant` … | Six questions, six compositions différentes |
| Exposition | `#/expo/crispr` … | Interaction scientifique + sept questions + sources |
| Laboratoire des possibles | `#/laboratoire` | Six leviers, cinq horizons, modèle qualitatif explicite |
| Tout est lié | `#/liens/alphafold` | Graphe de relations révélé de proche en proche |
| Carnet de mémoire | `#/carnet` | Progression, salles gardées, réflexion privée, réinitialisation |
| Finale 2046 | `#/2046` | Conclusion, accessible à tout moment |
| Sources, Accessibilité, À propos | `#/sources` … | |

Catalogue : 16 réussites historiques documentées (2006–2023) et 8 futurs possibles (2030–2046), répartis sur les six mondes.

## Architecture

```
src/
  data/          contenu structuré — le seul endroit à modifier pour enrichir le musée
    catalogue.ts   HISTOIRE DOCUMENTÉE (avec sources)
    futures.ts     FUTURS POSSIBLES (hypothèses, obstacles) + questions ouvertes
    connections.ts relations « Tout est lié », justifiées une à une
    lab.ts         leviers, horizons et règles du Laboratoire
    worlds.ts      les six mondes
    modules.ts     points d'intégration des défis complémentaires
  lib/           routeur (#/), état local (localStorage), son (Web Audio), géométrie de la sculpture
  three/         socle 3D : rendu à la demande, pause hors écran, qualité adaptative, libération des ressources
  components/    coque et navigation, sculpture SVG, étiquettes de preuve, motifs des mondes
  interactives/  une interaction par archétype (mécanisme, système, signal, réseau, onde, anneau, récit, comparaison, futur, télescope 3D)
  views/         un fichier par espace du musée, chargé à la demande
  styles/        base (tokens), coque, vues, expositions
```

Dépendances d'exécution : `react`, `react-dom`, `three`, deux polices auto-hébergées, et pour le module hors ligne
`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `gsap`. Pas de backend, pas de base de données,
pas de compte, pas de traceur. La 3D (three.js) n'est téléchargée que sur l'Observatoire et la salle du télescope Webb.

## Hors ligne : la traversée du tunnel

Le site entier fonctionne sans réseau après une première visite en ligne :

- `public/sw.js` (service worker de la plateforme) met en cache **tout** le site — le musée et le module —
  d'après `dist/precache-manifest.json`, écrit au build par `vite.config.ts`. Adresses relatives : racine ou sous-dossier.
- Le module **The Humanity Crossing** (`src/modules/humanity-crossing/`, défi Getlink / Eurotunnel, repris de
  [Meleknagat/Tunnel_project](https://github.com/Meleknagat/Tunnel_project)) ne rend rien tant que la connexion est saine.
  Quand elle tombe ou devient trop lente (sonde `ping.txt`, jamais mise en cache), la traversée prend tout l'écran :
  carte, tunnel 3D, sept activités familiales, progression gardée dans le navigateur. Le musée passe en inerte derrière.
- Connexion rétablie et stable : la traversée se retire, le musée revient exactement où il était.

Tester : `npm run build && npm run preview`, ouvrir le site **en ligne** une première fois (le cache se prépare en
quelques secondes), puis couper le réseau (mode avion, ou DevTools › Network › Offline) et recharger.
Une toute première visite hors ligne ne peut rien afficher : rien n'a encore été téléchargé.

## Le Conservateur (DocAgent)

[DocAgent](https://github.com/tweylib/DocAgent) — « Le Conservateur d'Open Space » : guide conversationnel sourcé (RAG sur
les 75 exploits 2006–2046, recherche web), « parler 2046 », projection de métier depuis un CV, atelier de relecture.

| Où | Quoi |
| --- | --- |
| `/conservateur/` | ses pages (HTML/CSS/JS d'origine, adresses réécrites et vérifiées au build par `vite.config.ts`) |
| `/conservateur/atelier.html` | l'atelier documentaire |
| `/api/*` | son API FastAPI, fonction Python Vercel `api/index.py` (dépendances : `api/requirements.txt`) |
| `services/docagent/` | son code, repris tel quel (voir `services/docagent/PROVENANCE.md`) |

**Activer l'IA sur Vercel** — *Settings › Environment Variables*, puis redéployer :
`LLM_PROVIDER=groq`, `LLM_MODEL=openai/gpt-oss-120b`, `LLM_API_KEY=<clé Groq>`, `TAVILY_API_KEY=<clé Tavily>` (web).
Sans ces variables, le Conservateur tourne en **mode démo** : collection, cylindre, quiz et atelier d'exemple fonctionnent,
les réponses IA affichent « IA non connectée ». Les clés ne quittent jamais le serveur ; `/api/health` dit si elles sont configurées.

En local : `uv venv -p 3.12 .venv && uv pip install -r api/requirements.txt uvicorn`, puis
`.venv/bin/uvicorn api.index:app --port 8000` et `npm run build && npm run preview` (`/api` est relayé vers le port 8000).
Tests de DocAgent : `cd services/docagent && ../../.venv/bin/python -m pytest -q` (avec `pytest`).

Garde-fous du déploiement public (`api/index.py`) : 10 demandes IA par minute et 60 par heure et par visiteur, plafond par
instance, liste de toutes les fiches visiteurs fermée. Limites connues : ces compteurs sont propres à chaque instance
(compléter par une règle *Firewall* Vercel et un plafond de dépense chez Groq/Tavily) ; SQLite vit dans `/tmp`, donc
l'atelier de relecture peut perdre une analyse si Vercel change d'instance ; 60 s par requête ; envois de fichiers ≤ 4,5 Mo.

## Ajouter une exposition

1. Ajouter une entrée dans `src/data/catalogue.ts` (histoire) ou `src/data/futures.ts` (possible) en respectant le type `Exhibit`.
2. Choisir son interaction avec le champ `interactive` (`mechanism:<clé>`, `system:<clé>`, `compare:<clé>`, `story:<clé>`,
   `signal`, `network`, `chirp`, `ring`, `jwst`, `future`) et, si besoin, ajouter les données correspondantes dans `src/interactives/`.
3. Ajouter au moins une relation dans `src/data/connections.ts`.

La sculpture, la chronologie, la recherche, le graphe, le carnet et la finale se mettent à jour seuls.

## Brancher un défi complémentaire (IA frugale, etc.)

`src/data/modules.ts` expose un registre vide. Un module y déclare un composant chargé à la demande et un emplacement :
`page` (accessible via `#/modules/<id>`, listé dans « À propos ») ou `exhibit` (affiché au bas de chaque exposition,
avec l'identifiant de la salle en propriété). Le musée reste complet sans aucun module.

## Rigueur du contenu

- Aucun fait historique sans source ; aucune année remplie artificiellement.
- Les futurs sont étiquetés (recherche en cours, scénario plausible, futur imaginé, question ouverte), par un texte **et** un motif de trait.
- Aucune probabilité, aucune prévision chiffrée.
- Les simulations (histogramme du Higgs, forme d'onde, anneau du trou noir, petit réseau de neurones) sont pédagogiques et signalées comme telles.
- Toutes les images sont générées par le code : aucune photo, aucun modèle 3D tiers. Le son est synthétisé dans le navigateur.

### État de vérification des sources (4 décembre 2026)

Recoupés par une recherche en ligne pendant la conception : IRENA (coûts 2010–2023), OMS (certification polio, 25 août 2020),
Physical Review Letters 132, 065102 (ignition, 2,05 MJ → 3,1 MJ), Réserve du Svalbard (26 février 2008), Solomon et al. 2016 (ozone),
Gardner et al. 2023 (Webb), MHRA (Casgevy, 16 novembre 2023), décision COP28 (triplement des renouvelables), cible 3 de Kunming-Montréal,
évaluation OMM/PNUE 2022 (dates de rétablissement de l'ozone).

À rouvrir une fois avant la soutenance (rédigés de mémoire, non rouverts un par un) : les liens DOI des articles Cell 2006/2007,
Science 2012 (CRISPR), CACM 2017 (AlexNet), PRL 2016 (LIGO), ApJL 2019 (EHT), NEJM 2020, Immunity 2005, Nature 2021 et NAR 2024 (AlphaFold),
Physics Letters B 2012 (ATLAS, CMS), ainsi que les pages de la Collection des traités de l'ONU, d'undocs.org et de la CCNUCC.

## Accessibilité

Version sans WebGL équivalente (réglage ou repli automatique), navigation complète au clavier, focus visible,
`prefers-reduced-motion` respecté, équivalents textuels des visualisations, son jamais lancé automatiquement.
Non testé à ce jour avec un lecteur d'écran réel ni sur de vrais téléphones : à faire avant de l'affirmer.

## Licences

Polices Newsreader et Space Grotesk : SIL Open Font License 1.1 (paquets `@fontsource-variable`). three.js et React : MIT.
