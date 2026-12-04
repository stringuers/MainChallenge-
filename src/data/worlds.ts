import type { World, WorldId } from './types';

export const WORLDS: World[] = [
  {
    id: 'vivant',
    n: '01',
    name: 'Le Vivant',
    question: 'Comment protéger et améliorer la vie ?',
    subjects: ['Santé', 'Médecine', 'Génétique', 'Biologie', 'Santé publique', 'Accessibilité'],
    language: 'Membranes, structures moléculaires, illustrations scientifiques en couches.',
    signature: 'Explorer les couches d’un mécanisme, étape par étape.',
    accent: '#C9705C',
  },
  {
    id: 'intelligence',
    n: '02',
    name: 'L’Intelligence',
    question: 'Comment repousser les frontières de la connaissance ?',
    subjects: ['Intelligence artificielle', 'Informatique', 'Découverte scientifique', 'Éducation', 'Communication'],
    language: 'Géométries précises, réseaux, fragments d’archives numériques.',
    signature: 'Suivre la propagation de l’information dans un réseau.',
    accent: '#D8D2C4',
  },
  {
    id: 'planete',
    n: '03',
    name: 'La Planète',
    question: 'Comment préserver notre seule maison ?',
    subjects: ['Climat', 'Biodiversité', 'Eau', 'Agriculture durable', 'Restauration', 'Résilience'],
    language: 'Formes topographiques, strates géologiques, contours organiques.',
    signature: 'Lire un système environnemental et ses dépendances.',
    accent: '#809A9C',
  },
  {
    id: 'transformation',
    n: '04',
    name: 'La Transformation',
    question: 'Comment transformer l’énergie et la matière de manière responsable ?',
    subjects: ['Énergies renouvelables', 'Stockage', 'Matériaux', 'Infrastructures', 'Recherche énergétique'],
    language: 'Structures cinétiques, cuivre, chemins de lumière.',
    signature: 'Comparer des technologies avec des hypothèses transparentes.',
    accent: '#E9B479',
  },
  {
    id: 'inconnu',
    n: '05',
    name: 'L’Inconnu',
    question: 'Jusqu’où la curiosité humaine peut-elle nous mener ?',
    subjects: ['Exploration spatiale', 'Astronomie', 'Science fondamentale', 'Instruments'],
    language: 'Perspectives profondes, géométrie orbitale, échelle monumentale.',
    signature: 'Manipuler un objet scientifique et ses composants.',
    accent: '#A9BDBE',
  },
  {
    id: 'humanite',
    n: '06',
    name: 'L’Humanité',
    question: 'Que pouvons-nous accomplir ensemble ?',
    subjects: ['Coopération', 'Culture', 'Progrès social', 'Inclusion', 'Savoir collectif'],
    language: 'Récits humains, matières d’archives chaleureuses, typographie éditoriale.',
    signature: 'Reconstituer un récit collectif à partir de mémoires liées.',
    accent: '#D9A98A',
  },
];

export const WORLD_INDEX: Record<WorldId, number> = {
  vivant: 0,
  intelligence: 1,
  planete: 2,
  transformation: 3,
  inconnu: 4,
  humanite: 5,
};

export const worldOf = (id: WorldId) => WORLDS[WORLD_INDEX[id]];
