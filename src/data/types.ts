export type WorldId = 'vivant' | 'intelligence' | 'planete' | 'transformation' | 'inconnu' | 'humanite';

/** Classification de la preuve — affichée partout, jamais par la seule couleur. */
export type Evidence = 'histoire' | 'recherche' | 'plausible' | 'imagine' | 'question';

/** Archétypes d'exposition (section 12 du cahier de création). */
export type Archetype = 'objet' | 'decouverte' | 'systeme' | 'recit' | 'comparaison' | 'futur';

export type LeverId = 'energie' | 'recherche' | 'education' | 'cooperation' | 'nature' | 'acces';

export interface Source {
  /** Référence précise : auteurs, revue, année. */
  label: string;
  /** Ce que cette source établit. */
  detail: string;
  url: string;
}

export interface Exhibit {
  id: string;
  title: string;
  /** Titre court pour les étiquettes et la sculpture. */
  short: string;
  year: number;
  dateLabel: string;
  world: WorldId;
  evidence: Evidence;
  archetype: Archetype;
  /** Phrase d'accroche. */
  hook: string;
  challenge: string;
  discovery: string;
  impact: string;
  contributors: string;
  limits: string;
  next: string;
  sources: Source[];
  /** Clé de l'interaction scientifique (voir src/interactives). */
  interactive: string;
  /** Provenance des éléments visuels. */
  asset: string;
  /** Uniquement pour les futurs possibles. */
  assumptions?: string[];
  obstacles?: string[];
  levers?: LeverId[];
}

export interface World {
  id: WorldId;
  n: string;
  name: string;
  question: string;
  subjects: string[];
  language: string;
  signature: string;
  accent: string;
}

export interface Connection {
  a: string;
  b: string;
  kind: string;
  text: string;
}

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  histoire: 'Histoire documentée',
  recherche: 'Recherche en cours',
  plausible: 'Scénario plausible',
  imagine: 'Futur imaginé',
  question: 'Question ouverte',
};

export const EVIDENCE_HELP: Record<Evidence, string> = {
  histoire: 'Fait établi, appuyé par des publications ou des textes officiels cités.',
  recherche: 'Travaux réels en cours ; les résultats ne sont pas acquis.',
  plausible: 'Possibilité fondée sur des engagements ou des projections publiés, sans garantie.',
  imagine: 'Hypothèse d’anticipation : rien ne permet d’affirmer qu’elle se réalisera.',
  question: 'Personne ne connaît encore la réponse.',
};

export const ARCHETYPE_LABEL: Record<Archetype, string> = {
  objet: 'L’objet scientifique',
  decouverte: 'La découverte',
  systeme: 'Le système',
  recit: 'Le récit humain',
  comparaison: 'La comparaison',
  futur: 'Le futur possible',
};
