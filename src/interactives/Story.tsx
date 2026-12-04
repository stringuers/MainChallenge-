import { useState } from 'react';
import { hash, rng } from '../lib/hooks';

interface Memory {
  date: string;
  title: string;
  text: string;
}
interface Tale {
  intro: string;
  memories: Memory[];
  closing: string;
}

/** Récits reconstitués à partir de faits datés et documentés — aucun témoignage inventé. */
const DATA: Record<string, Tale> = {
  polio: {
    intro: 'Six mémoires dispersées. Rattachez-les pour reconstituer trente-deux ans d’effort collectif.',
    memories: [
      { date: '1988', title: 'Une promesse mondiale', text: 'L’Assemblée mondiale de la santé lance l’Initiative mondiale pour l’éradication de la poliomyélite. Le virus sauvage circule alors dans plus de cent pays.' },
      { date: '1996', title: 'Un continent se mobilise', text: 'Nelson Mandela lance la campagne « Bouter la polio hors d’Afrique ». Des journées nationales de vaccination s’organisent pays par pays.' },
      { date: 'Années 2000–2010', title: 'Porte après porte', text: 'Des vaccinatrices et vaccinateurs, souvent bénévoles, passent de maison en maison. Des responsables locaux et religieux, des survivants de la polio répondent aux doutes.' },
      { date: 'Août 2016', title: 'Le dernier cas', text: 'Le dernier cas de polio sauvage du continent est détecté dans l’État de Borno, au Nigéria, dans une zone difficile d’accès.' },
      { date: '2016 – 2020', title: 'Prouver l’absence', text: 'Quatre années de surveillance sans nouveau cas. Une commission indépendante vérifie les données de chacun des 47 pays.' },
      { date: '25 août 2020', title: 'La certification', text: 'La Région africaine de l’OMS est déclarée exempte de poliovirus sauvage. C’est la cinquième des six régions du monde.' },
    ],
    closing: 'Le récit n’est pas terminé : le virus sauvage circule encore en Afghanistan et au Pakistan, et des flambées liées au virus dérivé du vaccin persistent. La dernière page reste à écrire.',
  },
  crpd: {
    intro: 'Six mémoires dispersées. Rattachez-les pour suivre le chemin d’une idée devenue traité.',
    memories: [
      { date: 'Décembre 2001', title: 'Une proposition', text: 'À l’initiative du Mexique, l’Assemblée générale des Nations unies crée un comité chargé d’étudier une convention sur les droits des personnes handicapées.' },
      { date: '2002 – 2006', title: 'Rien sur nous sans nous', text: 'Huit sessions de négociation. Les organisations de personnes handicapées y participent directement — une première à cette échelle pour un traité des droits humains.' },
      { date: '13 décembre 2006', title: 'L’adoption', text: 'L’Assemblée générale adopte la Convention. Le handicap y est défini par les obstacles que la société dresse, pas seulement par la déficience.' },
      { date: '30 mars 2007', title: 'L’ouverture à la signature', text: 'Quatre-vingt-deux pays signent le premier jour, un record pour une convention des Nations unies.' },
      { date: '3 mai 2008', title: 'L’entrée en vigueur', text: 'Le texte devient contraignant pour les États qui l’ont ratifié. L’accessibilité — y compris celle de l’information et du numérique — devient une obligation.' },
      { date: '2013', title: 'Le droit de lire', text: 'Le Traité de Marrakech facilite la production et l’échange de livres en formats accessibles pour les personnes aveugles ou malvoyantes.' },
    ],
    closing: 'Un traité ne change pas le monde à lui seul. Il donne des droits que des personnes peuvent invoquer — à l’école, au travail, devant un écran.',
  },
};

/** Archétype « Le récit humain » : on reconstitue une histoire collective, mémoire après mémoire. */
export function Story({ id, onEngage }: { id: string; onEngage: () => void }) {
  const data = DATA[id];
  const [found, setFound] = useState<number[]>([]);
  if (!data) return null;
  const r = rng(hash(id));
  // ordre de dispersion déterministe
  const scattered = data.memories.map((_, i) => ({ i, k: r() })).sort((a, b) => a.k - b.k);
  const done = found.length === data.memories.length;

  const attach = (i: number) => {
    setFound((f) => {
      if (f.includes(i)) return f;
      const next = [...f, i];
      if (next.length >= 3) onEngage();
      return next;
    });
  };

  return (
    <div className="ix ix-story">
      <div className="story-scatter">
        <p className="ix-intro">{data.intro}</p>
        <ul>
          {scattered.map(({ i, k }) => {
            const mem = data.memories[i];
            const on = found.includes(i);
            return (
              <li key={i} style={{ ['--tilt' as string]: `${((k - 0.5) * 5).toFixed(2)}deg` }}>
                <button type="button" className={on ? 'is-found' : ''} onClick={() => attach(i)} aria-pressed={on}>
                  <span className="story-date">{mem.date}</span>
                  <span className="story-title">{mem.title}</span>
                  <span className="story-state">{on ? 'Rattachée au récit' : 'Rattacher cette mémoire'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="story-thread" aria-live="polite">
        <h3>
          Le récit reconstitué <span>{found.length} / {data.memories.length}</span>
        </h3>
        {found.length === 0 && <p className="story-empty">Le fil est vide. Choisissez une première mémoire.</p>}
        <ol>
          {data.memories.map((mem, i) =>
            found.includes(i) ? (
              <li key={i}>
                <span className="story-date">{mem.date}</span>
                <strong>{mem.title}</strong>
                <p>{mem.text}</p>
              </li>
            ) : (
              <li key={i} className="is-missing" aria-hidden="true">
                <span className="story-date">·····</span>
              </li>
            ),
          )}
        </ol>
        {done && <p className="story-closing">{data.closing}</p>}
        <p className="ix-note">Récit composé à partir de dates et de faits documentés. Aucun témoignage n’a été inventé.</p>
      </div>
    </div>
  );
}
