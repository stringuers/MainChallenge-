import { useState } from 'react';

interface Item {
  tag: string;
  label: string;
  value: number;
  display: string;
  note: string;
}
interface Cmp {
  mode: 'bars' | 'areas';
  title: string;
  unit: string;
  before: Item;
  after: Item;
  /** Grandeur hors échelle, mentionnée mais non mesurée ici. */
  beyond?: { label: string; note: string };
  reading: string;
  assumptions: string[];
  reveal: string;
}

const DATA: Record<string, Cmp> = {
  solar: {
    mode: 'bars',
    title: 'Coût moyen mondial de l’électricité des nouvelles grandes centrales solaires',
    unit: 'dollar par kilowattheure',
    before: { tag: '2010', label: '2010', value: 0.46, display: '0,460 $', note: 'Environ cinq fois le coût des solutions fossiles de l’époque (414 % plus cher).' },
    after: { tag: '2023', label: '2023', value: 0.044, display: '0,044 $', note: 'En moyenne 56 % moins cher que les solutions fossiles.' },
    reading: 'Pour produire 100 kilowattheures — quelques jours de consommation d’un foyer —, il fallait compter environ 46 dollars en 2010, contre 4,40 dollars en 2023.',
    assumptions: [
      'Coût actualisé moyen pondéré (LCOE) des projets mis en service dans l’année, en dollars constants de 2023.',
      'Moyenne mondiale : les coûts réels varient fortement selon l’ensoleillement et le coût du financement.',
      'Ne comprend ni le stockage, ni le renforcement des réseaux.',
    ],
    reveal: 'Révéler 2023',
  },
  fusion: {
    mode: 'bars',
    title: 'Bilan d’énergie du tir du 5 décembre 2022',
    unit: 'mégajoule',
    before: { tag: 'Entrée', label: 'Énergie laser sur la cible', value: 2.05, display: '2,05 MJ', note: 'Lumière ultraviolette concentrée par 192 faisceaux sur une capsule de quelques millimètres.' },
    after: { tag: 'Sortie', label: 'Énergie de fusion libérée', value: 3.1, display: '3,1 MJ', note: 'Gain de cible : 1,5. Le seuil scientifique de rentabilité est franchi.' },
    beyond: { label: 'Électricité consommée par l’installation pour ce tir', note: 'Bien supérieure aux deux barres ci-dessus — non représentée, faute d’échelle commune lisible.' },
    reading: 'La réaction a rendu une fois et demie l’énergie que le laser a déposée sur la cible. C’est un seuil de physique, pas encore un bilan de centrale.',
    assumptions: [
      'Le gain compare l’énergie de fusion à l’énergie laser arrivée sur la cible, pas à l’électricité tirée du réseau.',
      'Un seul tir : une centrale devrait en enchaîner plusieurs par seconde.',
    ],
    reveal: 'Révéler l’énergie libérée',
  },
  alphafold: {
    mode: 'areas',
    title: 'Structures de protéines disponibles',
    unit: 'structure',
    before: { tag: 'Mesurées', label: 'Déterminées par l’expérience', value: 100_000, display: '≈ 100 000', note: 'Protéines uniques dont la structure avait été mesurée, après soixante ans d’efforts.' },
    after: { tag: 'Prédites', label: 'Prédites par AlphaFold', value: 200_000_000, display: '> 200 millions', note: 'Structures calculées, mises à disposition dans une base ouverte.' },
    reading: 'Le petit carré tient environ deux mille fois dans le grand. Mais les deux ne sont pas de même nature : à gauche des mesures, à droite des prédictions de fiabilité variable.',
    assumptions: [
      'Les surfaces sont proportionnelles aux nombres.',
      'Une prédiction n’est pas une mesure : chaque structure prédite est accompagnée d’un indice de confiance.',
      'Les prédictions n’existent que parce que les mesures ont servi à entraîner le modèle.',
    ],
    reveal: 'Révéler les prédictions',
  },
};

/** Archétype « La comparaison » : un avant, un après, et les hypothèses écrites en clair. */
export function Compare({ id, onEngage }: { id: string; onEngage: () => void }) {
  const data = DATA[id];
  const [revealed, setRevealed] = useState(false);
  if (!data) return null;
  const max = Math.max(data.before.value, data.after.value);
  const reveal = () => {
    setRevealed(true);
    onEngage();
  };
  const side = (v: number) => Math.sqrt(v / max) * 100;

  return (
    <div className="ix ix-compare">
      <div className="ix-stage">
        <figure className={`cmp cmp-${data.mode}${revealed ? ' is-revealed' : ''}`}>
          <figcaption>{data.title}</figcaption>
          {data.mode === 'bars' ? (
            <div className="cmp-bars">
              {[data.before, data.after].map((it, i) => (
                <div key={it.tag} className={`cmp-row${i === 1 ? ' is-after' : ''}`}>
                  <span className="cmp-tag">{it.tag}</span>
                  <span className="cmp-track">
                    <span className="cmp-bar" style={{ width: `${(i === 1 && !revealed ? 0 : it.value / max) * 100}%` }} />
                  </span>
                  <span className="cmp-val">{i === 1 && !revealed ? '?' : it.display}</span>
                  <span className="cmp-label">{it.label}</span>
                </div>
              ))}
              {data.beyond && (
                <div className="cmp-row is-beyond">
                  <span className="cmp-tag">Hors échelle</span>
                  <span className="cmp-track">
                    <span className="cmp-bar" />
                  </span>
                  <span className="cmp-val">≫</span>
                  <span className="cmp-label">
                    {data.beyond.label}. {data.beyond.note}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="cmp-areas">
              <div className="cmp-area-box">
                <span className="cmp-sq cmp-sq-after" style={{ width: revealed ? `${side(data.after.value)}%` : '0%' }} />
                <span className="cmp-sq cmp-sq-before" style={{ width: `${Math.max(1.4, side(data.before.value))}%` }} />
              </div>
              <ul className="cmp-area-legend">
                <li>
                  <span className="sw sw-solid" aria-hidden="true" />
                  <strong>{data.before.display}</strong> {data.before.label}
                </li>
                <li>
                  <span className="sw sw-hatch" aria-hidden="true" />
                  <strong>{revealed ? data.after.display : '?'}</strong> {data.after.label}
                </li>
              </ul>
            </div>
          )}
        </figure>
      </div>
      <div className="ix-panel">
        <div className="mech-text" aria-live="polite">
          <h3>{revealed ? data.after.tag : data.before.tag}</h3>
          <p>{revealed ? data.after.note : data.before.note}</p>
          {revealed && <p>{data.reading}</p>}
        </div>
        <div className="ix-controls">
          {!revealed ? (
            <button type="button" className="btn-primary" onClick={reveal}>
              {data.reveal}
            </button>
          ) : (
            <button type="button" className="btn-line" onClick={() => setRevealed(false)}>
              Revenir à « {data.before.tag} »
            </button>
          )}
        </div>
        <details className="ix-assume" open={revealed}>
          <summary>Hypothèses et limites de la comparaison</summary>
          <ul>
            {data.assumptions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
        <p className="ix-note">Chiffres tirés des sources citées plus bas. Unité : {data.unit}.</p>
      </div>
    </div>
  );
}
