import type { ComponentType, LazyExoticComponent } from 'react';

/**
 * Points d'intégration pour les défis complémentaires de la Nuit de l'Info.
 *
 * Le musée est complet sans aucun module. Pour en brancher un :
 *   1. créer le composant dans src/modules/<nom>/ ;
 *   2. l'ajouter à CHALLENGE_MODULES ci-dessous avec React.lazy ;
 *   3. choisir son emplacement (`slot`).
 *
 * Exemple (assistant de visite, IA frugale, etc.) :
 *   {
 *     id: 'assistant',
 *     title: 'Assistant de visite',
 *     description: 'Module IA frugale intégré au musée.',
 *     slot: 'page',
 *     component: lazy(() => import('../modules/assistant/Assistant')),
 *   }
 */
export interface ChallengeModuleProps {
  /** Identifiant de l'exposition courante quand le module est monté dans une exposition. */
  exhibitId?: string;
}

export interface ChallengeModule {
  id: string;
  title: string;
  description: string;
  /** 'page' : accessible via #/modules/<id> et listé dans « À propos ». 'exhibit' : affiché en bas de chaque exposition. */
  slot: 'page' | 'exhibit';
  component: LazyExoticComponent<ComponentType<ChallengeModuleProps>>;
}

export const CHALLENGE_MODULES: ChallengeModule[] = [];
