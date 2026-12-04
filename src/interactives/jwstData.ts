/** Données éditoriales du télescope Webb (sans three.js : utilisables hors 3D). */

/** Informations éditoriales sur les grands ensembles de l'observatoire. */
export const JWST_PARTS = [
  {
    id: 'primary',
    name: 'Miroir primaire',
    text: 'Dix-huit segments hexagonaux en béryllium, recouverts d’une très fine couche d’or qui réfléchit particulièrement bien l’infrarouge. Assemblés, ils forment un miroir de 6,5 mètres.',
  },
  {
    id: 'secondary',
    name: 'Miroir secondaire',
    text: 'Porté par trois bras dépliés dans l’espace, il renvoie la lumière collectée vers les instruments, à travers l’ouverture au centre du miroir primaire.',
  },
  {
    id: 'shield',
    name: 'Bouclier thermique',
    text: 'Cinq couches d’un film plus fin qu’un cheveu, sur une surface comparable à un court de tennis. Côté Soleil, il fait chaud ; côté télescope, la température descend vers −230 °C.',
  },
  {
    id: 'isim',
    name: 'Module d’instruments',
    text: 'Derrière le miroir, quatre instruments scientifiques — NIRCam, NIRSpec, MIRI et FGS/NIRISS — réalisent images et spectres dans l’infrarouge.',
  },
  {
    id: 'bus',
    name: 'Plateforme et panneau solaire',
    text: 'Côté chaud, sous le bouclier : l’ordinateur de bord, la propulsion, les communications avec la Terre et le panneau solaire qui alimente l’ensemble.',
  },
];

/** Orientation de consultation [inclinaison, rotation] par composant. */
export const JWST_VIEWS: Record<string, [number, number]> = {
  primary: [0.12, -0.35],
  secondary: [0.1, -1.2],
  shield: [0.75, -0.6],
  isim: [0.2, 2.5],
  bus: [-0.75, -0.7],
};

/** Étapes du déploiement, pour le texte qui accompagne le curseur. */
export function unfoldStep(u: number): { label: string; text: string } {
  if (u < 0.08) return { label: 'Replié pour le lancement', text: 'Trop grand pour la coiffe de la fusée, le télescope voyage plié sur lui-même, comme un origami.' };
  if (u < 0.45) return { label: 'Le bouclier se déploie', text: 'Les cinq couches du bouclier thermique se tendent les unes au-dessus des autres pour mettre le télescope à l’ombre.' };
  if (u < 0.7) return { label: 'Le miroir secondaire se lève', text: 'Ses trois bras le placent face au miroir primaire, à quelques mètres de distance.' };
  if (u < 1) return { label: 'Les ailes du miroir s’ouvrent', text: 'Les deux ailes latérales, de trois segments chacune, pivotent pour compléter le miroir.' };
  return { label: 'Déployé', text: 'Dix-huit segments alignés avec une précision de quelques nanomètres agissent comme un seul miroir de 6,5 mètres.' };
}
