import { EVIDENCE_HELP, EVIDENCE_LABEL, EXHIBITS, isFuture } from '../data';
import type { Evidence } from '../data';
import { CHALLENGE_MODULES } from '../data/modules';
import { EvidenceTag, Locator } from '../components/Evidence';
import { hasWebGL, useDocumentTitle } from '../lib/hooks';
import { href } from '../lib/router';
import { sound } from '../lib/sound';
import { actions, useAtlas } from '../lib/store';

export function Sources() {
  useDocumentTitle('Sources');
  const history = EXHIBITS.filter((e) => !isFuture(e));
  const futures = EXHIBITS.filter(isFuture);
  return (
    <section className="page page-sources">
      <Locator items={['Sources']} />
      <h1>
        Sources <em>et preuves</em>
      </h1>
      <p className="page-lede">
        Chaque affirmation historique du musée renvoie à une publication scientifique ou à un texte officiel précis. Les futurs possibles citent ce qui est documenté aujourd’hui — jamais leur propre réalisation.
      </p>

      <h2>Les cinq classifications</h2>
      <dl className="class-list">
        {(Object.keys(EVIDENCE_LABEL) as Evidence[]).map((k) => (
          <div key={k}>
            <dt>
              <EvidenceTag evidence={k} />
            </dt>
            <dd>{EVIDENCE_HELP[k]}</dd>
          </div>
        ))}
      </dl>

      <h2>Histoire documentée, 2006 – 2026</h2>
      <ol className="src-list">
        {history.map((e) => (
          <li key={e.id}>
            <h3>
              <span>{e.year}</span> <a href={href(`/expo/${e.id}`)}>{e.title}</a>
            </h3>
            <ul>
              {e.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer noopener">
                    {s.label}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                  <span>{s.detail}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2>Bases documentées des futurs possibles</h2>
      <ol className="src-list">
        {futures.map((e) => (
          <li key={e.id}>
            <h3>
              <span>{e.year}</span> <a href={href(`/expo/${e.id}`)}>{e.title}</a> <EvidenceTag evidence={e.evidence} compact />
            </h3>
            <ul>
              {e.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer noopener">
                    {s.label}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                  <span>{s.detail}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h2>Éléments visuels et sonores</h2>
      <p>
        Toutes les images du musée sont des illustrations originales : dessins vectoriels, géométrie procédurale et modèles 3D générés par le code. Aucune photographie ni aucun modèle tiers n’est utilisé. L’atmosphère sonore est synthétisée dans le navigateur. Les simulations (histogramme du boson de Higgs, forme d’onde gravitationnelle, anneau du trou noir, petit réseau de neurones) sont pédagogiques et signalées comme telles : elles ne reproduisent pas les données des expériences.
      </p>
      <p>Polices : Newsreader et Space Grotesk, distribuées sous licence SIL Open Font License 1.1 et hébergées avec le musée.</p>
    </section>
  );
}

export function Accessibility() {
  useDocumentTitle('Accessibilité');
  const { prefs } = useAtlas();
  const webgl = hasWebGL();
  return (
    <section className="page page-a11y">
      <Locator items={['Accessibilité']} />
      <h1>
        Un musée <em>ouvert à toutes et tous</em>
      </h1>
      <p className="page-lede">
        Toutes les expositions se visitent sans 3D, sans animation, sans son et sans souris. La version accessible n’est pas une version réduite : elle donne accès aux mêmes contenus et aux mêmes interactions.
      </p>

      <h2>Vos réglages</h2>
      <div className="prefs">
        <label className="pref">
          <input type="checkbox" checked={prefs.accessible} onChange={(e) => actions.setPrefs({ accessible: e.target.checked })} />
          <span>
            <strong>Version accessible</strong>
            Remplace les scènes 3D par des compositions équivalentes en SVG et HTML, et réduit les animations.
            {!webgl && ' La 3D n’est pas disponible sur cet appareil : cette version est déjà utilisée.'}
          </span>
        </label>
        <label className="pref">
          <input type="checkbox" checked={prefs.motion === 'reduced'} onChange={(e) => actions.setPrefs({ motion: e.target.checked ? 'reduced' : 'auto' })} />
          <span>
            <strong>Réduire les animations</strong>
            Supprime les mouvements de caméra, les rotations et les transitions longues. Le réglage de votre système est respecté automatiquement.
          </span>
        </label>
        <label className="pref">
          <input type="checkbox" checked={prefs.reading === 'night'} onChange={(e) => actions.setPrefs({ reading: e.target.checked ? 'night' : 'paper' })} />
          <span>
            <strong>Lecture sur fond sombre</strong>
            Par défaut, les textes longs se lisent sur un papier d’archive clair. Cochez pour un fond sombre.
          </span>
        </label>
        <label className="pref">
          <input
            type="checkbox"
            checked={prefs.sound}
            onChange={(e) => {
              actions.setPrefs({ sound: e.target.checked });
              sound.setEnabled(e.target.checked);
            }}
          />
          <span>
            <strong>Atmosphère sonore</strong>
            Coupée par défaut, jamais lancée automatiquement. Le musée reste entièrement compréhensible sans le son.
          </span>
        </label>
        <label className="pref pref-range">
          <span>
            <strong>Volume</strong>
          </span>
          <input type="range" min={0} max={1} step={0.05} value={prefs.volume} onChange={(e) => actions.setPrefs({ volume: Number(e.target.value) })} />
        </label>
      </div>

      <h2>Au clavier</h2>
      <dl className="keys">
        <div>
          <dt>
            <kbd>Tab</kbd>
          </dt>
          <dd>Parcourir tous les éléments interactifs ; le focus est toujours visible.</dd>
        </div>
        <div>
          <dt>
            <kbd>/</kbd>
          </dt>
          <dd>Ouvrir la recherche.</dd>
        </div>
        <div>
          <dt>
            <kbd>←</kbd> <kbd>→</kbd>
          </dt>
          <dd>Dans la chronologie : année précédente ou suivante.</dd>
        </div>
        <div>
          <dt>
            <kbd>Début</kbd> <kbd>Fin</kbd>
          </dt>
          <dd>Dans la chronologie : aller à 2006 ou à 2046.</dd>
        </div>
        <div>
          <dt>
            <kbd>Échap</kbd>
          </dt>
          <dd>Fermer le menu ou la recherche, passer l’introduction.</dd>
        </div>
      </dl>

      <h2>Ce qui a été prévu</h2>
      <ul className="a11y-list">
        <li>Structure sémantique : titres hiérarchisés, régions nommées, fil d’Ariane sur chaque vue.</li>
        <li>Chaque scène 3D ou visualisation possède un équivalent textuel ou une liste de commandes HTML.</li>
        <li>Le statut d’une information — fait, recherche, scénario, hypothèse, question — est indiqué par un texte et un motif de trait, jamais par la seule couleur.</li>
        <li>Aucune interaction ne dépend du survol : tout fonctionne au toucher et au clavier.</li>
        <li>Pas de clignotement ni de mouvement de caméra brusque ; toutes les animations peuvent être interrompues ou désactivées.</li>
        <li>Le son n’est jamais lancé automatiquement.</li>
      </ul>
      <p>
        Ce musée doit une partie de ses exigences à la <a href={href('/expo/crpd')}>Convention relative aux droits des personnes handicapées</a>, exposée dans le monde de l’Humanité.
      </p>
    </section>
  );
}

export function About() {
  useDocumentTitle('À propos');
  const mods = CHALLENGE_MODULES.filter((m) => m.slot === 'page');
  return (
    <section className="page page-about">
      <Locator items={['À propos']} />
      <h1>
        Le futur <em>se souvient de nous</em>
      </h1>
      <p className="page-lede">
        2046 — L’Atlas des possibles est un musée numérique des réussites de l’humanité entre 2006 et 2046, conçu pour la vingtième édition de la Nuit de l’Info.
      </p>

      <h2>Le point de départ</h2>
      <p>
        Le sujet 2026 imagine un voyageur projeté vingt ans dans le futur, revenu avec des souvenirs qui s’effacent, et lui demande de créer « le musée des réussites de l’Humanité ». Nous avons pris l’idée au pied de la lettre : le musée <em>est</em> cette mémoire en train de se recomposer. Chaque exposition explorée restaure un fragment d’une sculpture commune.
      </p>

      <h2>Deux moitiés, une frontière nette</h2>
      <p>
        De 2006 à 2026, le musée ne présente que des réussites documentées, avec leurs sources. De 2027 à 2046, il ne présente que des possibles, chacun avec ses hypothèses, ses obstacles et sa part d’incertitude. Il n’invente ni découverte, ni date, ni probabilité. Les années sans réussite vérifiée restent vides plutôt que remplies artificiellement.
      </p>

      <h2>Un musée qui ne pourrait pas exister en dur</h2>
      <p>
        Pas de couloirs ni d’avatar : on circule par le temps (le <a href={href('/chronologie')}>fleuve</a>), par les questions (les <a href={href('/mondes')}>six mondes</a>), par les relations (<a href={href('/liens')}>Tout est lié</a>) ou directement dans l’<a href={href('/observatoire')}>Observatoire</a>. Le <a href={href('/laboratoire')}>Laboratoire des possibles</a> permet de manipuler ce dont l’avenir dépend, sans prétendre le prédire.
      </p>

      <h2>Sobriété</h2>
      <p>
        Aucun compte, aucune base de données, aucun traceur. La progression est enregistrée sur votre appareil. La 3D n’est chargée que là où elle apporte quelque chose, s’arrête quand elle n’est pas visible et se remplace par du SVG à la demande. Les illustrations sont générées par le code : le musée ne télécharge aucune image.
      </p>

      {mods.length > 0 && (
        <>
          <h2>Modules complémentaires</h2>
          <ul className="a11y-list">
            {mods.map((m) => (
              <li key={m.id}>
                <a href={href(`/modules/${m.id}`)}>{m.title}</a> — {m.description}
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Technique</h2>
      <p>React, TypeScript, Vite, three.js pour les deux scènes 3D, SVG et CSS pour tout le reste. Voir aussi les <a href={href('/sources')}>sources</a> et la page <a href={href('/accessibilite')}>accessibilité</a>.</p>
    </section>
  );
}
