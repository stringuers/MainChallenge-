import type { LeverId } from './types';

/**
 * Le Laboratoire des possibles — modèle QUALITATIF et volontairement simple.
 * Il ne prédit rien. Il rend visibles des dépendances que le musée documente.
 * Aucune probabilité n'est calculée ni affichée.
 */
export interface Lever {
  id: LeverId;
  name: string;
  question: string;
  levels: [string, string, string];
}

export const LEVERS: Lever[] = [
  {
    id: 'energie',
    name: 'Énergie propre',
    question: 'À quel rythme les énergies sans carbone se déploient-elles ?',
    levels: ['Le déploiement ralentit', 'Il suit la tendance actuelle', 'Il s’accélère nettement'],
  },
  {
    id: 'recherche',
    name: 'Recherche scientifique',
    question: 'Quel soutien pour la recherche publique et ouverte ?',
    levels: ['Soutien en recul', 'Soutien stable', 'Soutien renforcé et ouvert'],
  },
  {
    id: 'education',
    name: 'Éducation',
    question: 'Qui a accès à une éducation scientifique de qualité ?',
    levels: ['L’accès se réduit', 'Il progresse lentement', 'Il s’élargit partout'],
  },
  {
    id: 'cooperation',
    name: 'Coopération internationale',
    question: 'Les pays travaillent-ils ensemble ?',
    levels: ['Chacun pour soi', 'Coopération inégale', 'Coopération soutenue'],
  },
  {
    id: 'nature',
    name: 'Protection de l’environnement',
    question: 'Les milieux vivants sont-ils protégés et restaurés ?',
    levels: ['Protection affaiblie', 'Protection partielle', 'Protection et restauration'],
  },
  {
    id: 'acces',
    name: 'Accessibilité des technologies',
    question: 'Les innovations atteignent-elles celles et ceux qui en ont besoin ?',
    levels: ['Réservées à quelques-uns', 'Diffusion lente', 'Largement partagées'],
  },
];

export interface Horizon {
  id: string;
  name: string;
  /** Poids qualitatifs : 2 = déterminant, 1 = contribue. Absent = pas de lien documenté ici. */
  deps: Partial<Record<LeverId, 1 | 2>>;
  why: string;
  states: [string, string, string];
}

export const HORIZONS: Horizon[] = [
  {
    id: 'climat',
    name: 'Un climat stabilisé',
    deps: { energie: 2, cooperation: 2, nature: 1, acces: 1 },
    why: 'L’Accord de Paris repose sur la coopération ; la baisse des émissions dépend d’abord de l’énergie.',
    states: [
      'Dans cette configuration, l’objectif s’éloigne.',
      'Dans cette configuration, tout reste ouvert.',
      'Dans cette configuration, l’objectif devient plus accessible.',
    ],
  },
  {
    id: 'sante',
    name: 'La santé pour tous',
    deps: { recherche: 2, acces: 2, cooperation: 1, education: 1 },
    why: 'Vaccins à ARNm, CRISPR, polio : la découverte ne suffit pas sans accès ni campagnes coordonnées.',
    states: [
      'Les avancées existent mais profitent à peu de monde.',
      'Les progrès se poursuivent, inégalement.',
      'Les avancées ont plus de chances d’atteindre le plus grand nombre.',
    ],
  },
  {
    id: 'savoir',
    name: 'Une connaissance partagée',
    deps: { education: 2, recherche: 2, acces: 1, cooperation: 1 },
    why: 'AlphaFold n’existe que grâce à des décennies de données ouvertes, produites et partagées par la communauté.',
    states: [
      'Le savoir se referme et se concentre.',
      'Le savoir circule, avec des zones d’ombre.',
      'Le savoir a plus de chances de circuler largement.',
    ],
  },
  {
    id: 'vivant',
    name: 'Un vivant préservé',
    deps: { nature: 2, cooperation: 1, energie: 1, education: 1 },
    why: 'L’ozone montre qu’une protection tenue dans la durée produit des effets mesurables.',
    states: [
      'Les pressions sur les milieux s’accentuent.',
      'Protection et dégradation coexistent.',
      'La restauration devient plus plausible.',
    ],
  },
  {
    id: 'exploration',
    name: 'De nouvelles frontières',
    deps: { recherche: 2, cooperation: 2, education: 1 },
    why: 'Webb, le LHC, LIGO, l’EHT : aucune de ces machines n’est l’œuvre d’un seul pays.',
    states: [
      'Les grands instruments deviennent rares.',
      'Quelques grands projets avancent.',
      'De nouveaux grands projets deviennent envisageables.',
    ],
  },
];

export const DEFAULT_LAB: Record<LeverId, number> = {
  energie: 1,
  recherche: 1,
  education: 1,
  cooperation: 1,
  nature: 1,
  acces: 1,
};

/** Tendance qualitative d'un horizon : -1 s'éloigne · 0 ouvert · 1 plus accessible. */
export function horizonTrend(h: Horizon, lab: Record<string, number>): -1 | 0 | 1 {
  let score = 0;
  let max = 0;
  for (const [lever, weight] of Object.entries(h.deps)) {
    const level = lab[lever] ?? 1;
    score += (level - 1) * (weight as number);
    max += weight as number;
  }
  const ratio = max ? score / max : 0;
  if (ratio >= 0.34) return 1;
  if (ratio <= -0.34) return -1;
  return 0;
}

/** État des hypothèses d'un scénario au regard des leviers choisis. */
export function scenarioStatus(levers: LeverId[] | undefined, lab: Record<string, number>): -1 | 0 | 1 {
  if (!levers || levers.length === 0) return 0;
  const levels = levers.map((l) => lab[l] ?? 1);
  if (levels.some((l) => l === 0)) return -1;
  if (levels.every((l) => l >= 1) && levels.filter((l) => l === 2).length >= Math.ceil(levels.length / 2)) return 1;
  return 0;
}

export const STATUS_LABEL: Record<string, string> = {
  '-1': 'Conditions fragilisées',
  '0': 'Tout reste ouvert',
  '1': 'Conditions plus favorables',
};

export const LAB_LIMITS: string[] = [
  'Ce modèle est qualitatif : il additionne des influences choisies par les auteurs du musée, il ne simule pas le monde.',
  'Il ne produit aucune probabilité et aucune date.',
  'Il ignore les surprises — bonnes ou mauvaises —, les conflits, les crises et les découvertes imprévues.',
  'Les liens retenus s’appuient sur les expositions du musée ; d’autres liens existent et ne sont pas représentés.',
  'Six leviers ne résument pas l’humanité : cultures, institutions et choix individuels comptent tout autant.',
];
