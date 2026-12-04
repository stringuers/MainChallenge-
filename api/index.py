"""Fonction Vercel : l'API de DocAgent (« Le Conservateur ») derrière /api/*.

Le code de DocAgent est repris dans services/docagent/ (github.com/tweylib/DocAgent). Cette fonction :
- rend ce dossier importable et place la base SQLite dans /tmp (seul emplacement inscriptible sur Vercel) ;
- construit l'application FastAPI d'origine, sans la modifier ;
- ajoute une garde de déploiement public, que le README de DocAgent demande pour une intégration publique :
  limites de requêtes sur les points d'entrée qui appellent l'IA ou analysent un fichier, et fermeture de la
  liste de toutes les fiches des visiteurs.

Les clés (LLM_API_KEY, TAVILY_API_KEY) restent des variables d'environnement Vercel : jamais dans le dépôt,
jamais envoyées au navigateur. Sans elles, DocAgent fonctionne en mode démo (LLM_PROVIDER=demo).
"""
import os
import re
import sys
import time
from collections import deque
from pathlib import Path

SERVICE = Path(__file__).resolve().parent.parent / 'services' / 'docagent'
sys.path.insert(0, str(SERVICE))
# À définir AVANT d'importer la configuration de DocAgent, qui lit l'environnement au chargement.
os.environ.setdefault('DOCAGENT_DATABASE', '/tmp/docagent/docagent.sqlite3')
os.environ.setdefault('LANGSMITH_TRACING', 'false')

from starlette.responses import JSONResponse  # noqa: E402

from docagent.api import create_app  # noqa: E402

app = create_app()

# Points d'entrée coûteux : appels au fournisseur IA (quota payant) ou lecture de fichiers.
COSTLY = re.compile(
    r'^/api/(chat|analyses|museum/chat|museum/memories|roles/extract|roles/project|language/2046'
    r'|analyses/[a-f0-9]{32}/future-language|import)$'
)
PER_MINUTE = int(os.getenv('DOCAGENT_LIMIT_PER_MINUTE', '10'))
PER_HOUR = int(os.getenv('DOCAGENT_LIMIT_PER_HOUR', '60'))
INSTANCE_PER_HOUR = int(os.getenv('DOCAGENT_LIMIT_INSTANCE_PER_HOUR', '600'))
_visits: dict[str, deque] = {}
_instance: deque = deque()


def _client(request) -> str:
    # Vercel renseigne x-real-ip et x-forwarded-for avec l'adresse réelle du client.
    forwarded = request.headers.get('x-forwarded-for', '').split(',')[0].strip()
    return request.headers.get('x-real-ip') or forwarded or (request.client.host if request.client else 'inconnu')


def _too_many(request) -> bool:
    now = time.monotonic()
    while _instance and now - _instance[0] > 3600:
        _instance.popleft()
    key = _client(request)
    hits = _visits.setdefault(key, deque())
    while hits and now - hits[0] > 3600:
        hits.popleft()
    recent = sum(1 for t in hits if now - t <= 60)
    if recent >= PER_MINUTE or len(hits) >= PER_HOUR or len(_instance) >= INSTANCE_PER_HOUR:
        return True
    hits.append(now)
    _instance.append(now)
    if len(_visits) > 5000:  # mémoire bornée : on oublie les visiteurs inactifs
        for k in [k for k, v in _visits.items() if not v or now - v[-1] > 3600]:
            del _visits[k]
    return False


@app.middleware('http')
async def public_guard(request, call_next):
    path = request.url.path
    # La liste complète exposerait les souvenirs de tous les visiteurs ; l'interface ne l'utilise pas.
    # Chaque fiche reste accessible par son identifiant aléatoire (/api/museum/cards/{id}).
    if request.method == 'GET' and path == '/api/museum/cards':
        return JSONResponse({'detail': 'Introuvable.'}, status_code=404, headers={'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'})
    if request.method in ('POST', 'PATCH') and COSTLY.match(path) and _too_many(request):
        return JSONResponse(
            {'detail': 'Beaucoup de demandes en peu de temps : patientez une minute avant de réessayer.',
             'code': 'rate_limited', 'retryable': True},
            status_code=429, headers={'Retry-After': '60', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'},
        )
    return await call_next(request)
