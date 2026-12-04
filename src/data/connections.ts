import type { Connection } from './types';

/**
 * « Tout est lié » — relations choisies à la main et justifiées une à une.
 * Une relation n'est jamais présentée comme une causalité si elle ne l'est pas :
 * le champ `kind` dit de quelle nature est le lien.
 */
export const CONNECTIONS: Connection[] = [
  {
    a: 'deeplearning',
    b: 'alphafold',
    kind: 'Dépendance technique',
    text: 'AlphaFold est un réseau de neurones profond : il hérite directement des méthodes d’apprentissage qui se sont imposées après 2012.',
  },
  {
    a: 'alphafold',
    b: 'f-ia-science',
    kind: 'Prolongement possible',
    text: 'Le succès d’AlphaFold nourrit l’idée d’une IA utile à d’autres sciences. Ce n’est encore qu’un scénario.',
  },
  {
    a: 'ips',
    b: 'crispr',
    kind: 'Méthodes combinées',
    text: 'Les laboratoires associent couramment cellules iPS et édition du génome pour reproduire une maladie en culture et y tester des corrections.',
  },
  {
    a: 'crispr',
    b: 'f-therapies',
    kind: 'Prolongement possible',
    text: 'La première thérapie fondée sur CRISPR est autorisée en 2023. La rendre accessible au plus grand nombre reste à faire.',
  },
  {
    a: 'mrna',
    b: 'polio',
    kind: 'Même combat',
    text: 'Un vaccin ne protège que s’il atteint les personnes. L’éradication de la polio sauvage en Afrique rappelle que la logistique et la confiance comptent autant que la molécule.',
  },
  {
    a: 'gw',
    b: 'blackhole',
    kind: 'Même cadre scientifique',
    text: 'Deux observations indépendantes des trous noirs — par les ondes gravitationnelles et par l’image radio — confrontées toutes deux aux prédictions de la relativité générale.',
  },
  {
    a: 'gw',
    b: 'higgs',
    kind: 'Science à grande échelle',
    text: 'LIGO comme le LHC reposent sur des collaborations de plus d’un millier de scientifiques et sur des décennies d’investissement public.',
  },
  {
    a: 'blackhole',
    b: 'jwst',
    kind: 'Nouvelles fenêtres',
    text: 'Ondes radio millimétriques pour l’EHT, infrarouge pour Webb : chaque nouvelle fenêtre d’observation révèle des objets invisibles autrement.',
  },
  {
    a: 'jwst',
    b: 'f-biosignatures',
    kind: 'Prolongement possible',
    text: 'Webb analyse déjà l’atmosphère d’exoplanètes. Y chercher des signes de vie demandera des instruments encore plus sensibles.',
  },
  {
    a: 'solar',
    b: 'paris',
    kind: 'Condition favorable',
    text: 'La chute du coût du solaire rend les objectifs de réduction d’émissions plus atteignables économiquement — sans les garantir.',
  },
  {
    a: 'paris',
    b: 'f-renouvelables',
    kind: 'Cadre commun',
    text: 'L’appel à tripler les capacités renouvelables d’ici 2030 a été adopté en 2023 lors du premier bilan mondial prévu par l’Accord de Paris.',
  },
  {
    a: 'solar',
    b: 'f-renouvelables',
    kind: 'Condition favorable',
    text: 'Tripler les capacités n’est envisageable que parce que le solaire et les batteries sont devenus bon marché.',
  },
  {
    a: 'ozone',
    b: 'paris',
    kind: 'Précédent',
    text: 'Le Protocole de Montréal montre qu’un traité mondial peut inverser une dégradation planétaire. Son amendement de Kigali vise aussi des gaz à effet de serre.',
  },
  {
    a: 'ozone',
    b: 'f-ozone',
    kind: 'Projection publiée',
    text: 'Les premiers signes de guérison observés en 2016 s’inscrivent dans une trajectoire de rétablissement projetée jusqu’au milieu du siècle.',
  },
  {
    a: 'seedvault',
    b: 'f-30x30',
    kind: 'Stratégies complémentaires',
    text: 'Conserver des graines hors des champs et protéger les milieux vivants sont deux façons complémentaires de préserver la biodiversité.',
  },
  {
    a: 'fusion',
    b: 'f-fusion',
    kind: 'Prolongement possible',
    text: 'L’ignition de 2022 est un résultat de physique. Une centrale électrique à fusion reste une hypothèse.',
  },
  {
    a: 'crpd',
    b: 'f-bibliotheque',
    kind: 'Fondement',
    text: 'Faire de l’accès à l’information un droit, en 2006, est le point de départ de l’idée d’un savoir réellement ouvert à tous.',
  },
];

export const connectionId = (c: Connection) => `${c.a}~${c.b}`;

export function connectionsOf(id: string): Connection[] {
  return CONNECTIONS.filter((c) => c.a === id || c.b === id);
}

export function otherEnd(c: Connection, id: string): string {
  return c.a === id ? c.b : c.a;
}
