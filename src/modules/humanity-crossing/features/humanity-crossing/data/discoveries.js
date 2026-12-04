// Treasure-hunt discoveries. Each one appears as an inspection point in the tunnel
// (`at` = journey position, `side` = which wall) and as a hidden object in the
// illustrated cutaway (`spot`, in % of the illustration).
// Facts are limited to widely documented ones (Getlink/Eurotunnel public material,
// ICE/ASCE engineering histories); see docs/sources.md.
export const DISCOVERIES = [
  {
    id: "tbm",
    icon: "⚙️",
    at: 0.1,
    side: "right",
    spot: { x: 12, y: 70 },
    title: { fr: "Le tunnelier", en: "The boring machine" },
    fact: {
      fr: "Onze tunneliers ont creusé les trois tunnels, depuis la France et depuis l'Angleterre.",
      en: "Eleven tunnel boring machines dug the three tunnels, from both France and England.",
    },
  },
  {
    id: "chalk",
    icon: "🪨",
    at: 0.15,
    side: "left",
    spot: { x: 30, y: 86 },
    title: { fr: "La craie bleue", en: "Chalk marl" },
    fact: {
      fr: "Le tunnel suit surtout une couche de craie bleue : une roche assez tendre à creuser et peu perméable à l'eau.",
      en: "The tunnel mostly follows a layer of chalk marl: rock that is fairly easy to bore and resists water.",
    },
  },
  {
    id: "catenary",
    icon: "⚡",
    at: 0.27,
    side: "top",
    spot: { x: 25, y: 49 },
    title: { fr: "La caténaire", en: "The overhead line" },
    fact: {
      fr: "Les trains sont alimentés par une caténaire en 25 000 volts, en courant alternatif.",
      en: "Trains draw power from an overhead line at 25,000 volts AC.",
    },
  },
  {
    id: "cross-passage",
    icon: "🚪",
    at: 0.33,
    side: "left",
    spot: { x: 40, y: 72 },
    title: { fr: "Le rameau de communication", en: "The cross-passage" },
    fact: {
      fr: "Tous les 375 m, un rameau relie chaque tunnel ferroviaire au tunnel de service central, pour l'entretien et l'évacuation.",
      en: "Every 375 m, a cross-passage links each rail tunnel to the central service tunnel, for maintenance and evacuation.",
    },
  },
  {
    id: "breakthrough",
    icon: "🤝",
    at: 0.45,
    side: "right",
    spot: { x: 63, y: 80 },
    title: { fr: "La jonction", en: "The breakthrough" },
    fact: {
      fr: "Le 1er décembre 1990, les équipes française et britannique se sont rejointes sous la mer, dans le tunnel de service.",
      en: "On 1 December 1990, the French and British teams met beneath the sea, in the service tunnel.",
    },
  },
  {
    id: "piston-duct",
    icon: "🌬️",
    at: 0.55,
    side: "top",
    spot: { x: 50, y: 46 },
    title: { fr: "Le conduit de détente", en: "The piston relief duct" },
    fact: {
      fr: "Tous les 250 m, des conduits relient les deux tunnels ferroviaires pour évacuer l'air poussé par les trains (l'effet piston).",
      en: "Every 250 m, ducts connect the two rail tunnels to release the air pushed ahead of trains (the piston effect).",
    },
  },
  {
    id: "cooling",
    icon: "💧",
    at: 0.72,
    side: "right",
    spot: { x: 82, y: 72 },
    title: { fr: "Le refroidissement", en: "The cooling pipes" },
    fact: {
      fr: "Des canalisations d'eau glacée refroidissent le tunnel, car les trains et les équipements produisent beaucoup de chaleur.",
      en: "Chilled-water pipes cool the tunnel, because trains and equipment give off a lot of heat.",
    },
  },
  {
    id: "opening",
    icon: "🎗️",
    at: 0.8,
    side: "left",
    spot: { x: 90, y: 52 },
    title: { fr: "L'inauguration", en: "The opening" },
    fact: {
      fr: "Le tunnel a été inauguré le 6 mai 1994 par la reine Elizabeth II et le président François Mitterrand.",
      en: "The tunnel was opened on 6 May 1994 by Queen Elizabeth II and President François Mitterrand.",
    },
  },
];
