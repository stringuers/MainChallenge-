# Provenance

Repris de [tweylib/DocAgent](https://github.com/tweylib/DocAgent), commit `b485436`
(« Prepare a free Render demo with private API configuration »).

Copié : `config.py`, `main.py`, `pytest.ini`, `.env.example`, `docagent/`, `agents/`, `utils/`, `knowledge/`, `ui/`, `tests/`.
Non copié : `documents/` (PDF de l'ancien RAG Chroma, inutilisés par l'API), `docs/`, scripts d'évaluation,
`utils/evaluation.py` et `utils/langsmith_logger.py` (dépendent de `langchain.smith`, hors dépendances d'exécution).

Modifié, pour Vercel où seul `/api/*` atteint la fonction Python :
- `docagent/api.py` : documentation de l'API sous `/api/docs`, `/api/redoc`, `/api/openapi.json` ;
- `ui/museum.html`, `ui/index.html` : liens vers `/api/docs`.

Tout le reste est identique ; les 96 tests de DocAgent passent sur cette copie (Python 3.12).
L'intégration (fonction, garde-fous, publication des pages) vit hors de ce dossier : `api/index.py`, `vite.config.ts`, `vercel.json`.
