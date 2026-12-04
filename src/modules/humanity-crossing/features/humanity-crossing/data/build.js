// "Build the crossing" puzzle. Each level is a cross-section with slots; every
// component has exactly one correct slot and an explanation shown once placed.
export const COMPONENTS = {
  rails: {
    icon: "🛤️",
    name: { fr: "Voie ferrée", en: "Railway track" },
    explain: {
      fr: "Les rails sont fixés sur des blocs de béton posés sur une dalle, au fond du tunnel.",
      en: "The rails sit on concrete blocks set into a slab at the bottom of the tunnel.",
    },
  },
  catenary: {
    icon: "⚡",
    name: { fr: "Caténaire 25 kV", en: "25 kV overhead line" },
    explain: {
      fr: "Le fil électrique est suspendu au-dessus de la voie : le train y capte le courant avec son pantographe.",
      en: "The power wire hangs above the track: the train picks up current with its pantograph.",
    },
  },
  lighting: {
    icon: "💡",
    name: { fr: "Éclairage", en: "Lighting" },
    explain: {
      fr: "Les lampes sont fixées en hauteur sur la paroi pour éclairer la voie et le trottoir sans gêner les trains.",
      en: "Lamps are fixed high on the wall to light the track and walkway without getting in the way of trains.",
    },
  },
  walkway: {
    icon: "🚶",
    name: { fr: "Trottoir d'évacuation", en: "Evacuation walkway" },
    explain: {
      fr: "Un trottoir longe la voie : en cas d'évacuation, on marche jusqu'au rameau le plus proche.",
      en: "A walkway runs beside the track: in an evacuation, people walk to the nearest cross-passage.",
    },
  },
  cooling: {
    icon: "💧",
    name: { fr: "Tuyaux de refroidissement", en: "Cooling pipes" },
    explain: {
      fr: "De l'eau glacée circule dans des tuyaux le long de la paroi pour évacuer la chaleur des trains.",
      en: "Chilled water flows through pipes along the wall to carry away the heat from trains.",
    },
  },
  cables: {
    icon: "🔌",
    name: { fr: "Câbles de signalisation", en: "Signalling cables" },
    explain: {
      fr: "Des chemins de câbles portent l'énergie, les télécoms et la signalisation qui guide les trains.",
      en: "Cable trays carry power, telecoms and the signalling that guides the trains.",
    },
  },
  service: {
    icon: "🛻",
    name: { fr: "Tunnel de service", en: "Service tunnel" },
    explain: {
      fr: "Au milieu, un tunnel plus petit sert à l'entretien et de refuge sûr en cas d'urgence.",
      en: "In the middle, a smaller tunnel is used for maintenance and as a safe refuge in an emergency.",
    },
  },
  "cross-passage": {
    icon: "🚪",
    name: { fr: "Rameau de communication", en: "Cross-passage" },
    explain: {
      fr: "Tous les 375 m, un passage relie le tunnel ferroviaire au tunnel de service.",
      en: "Every 375 m, a passage links the rail tunnel to the service tunnel.",
    },
  },
  "piston-duct": {
    icon: "🌬️",
    name: { fr: "Conduit de détente", en: "Piston relief duct" },
    explain: {
      fr: "Au-dessus du tunnel de service, des conduits relient les deux tunnels ferroviaires pour équilibrer la pression de l'air.",
      en: "Above the service tunnel, ducts connect the two rail tunnels to balance the air pressure.",
    },
  },
  ventilation: {
    icon: "🌀",
    name: { fr: "Ventilation", en: "Ventilation" },
    explain: {
      fr: "De l'air frais est soufflé dans le tunnel de service, maintenu en légère surpression pour que la fumée n'y entre pas.",
      en: "Fresh air is blown into the service tunnel, kept at slightly higher pressure so smoke stays out.",
    },
  },
};

// Slot coordinates are in % of the diagram. `diagram` picks the illustration.
export const BUILD_LEVELS = [
  {
    id: "l1",
    difficulty: "easy",
    diagram: "single",
    slots: [
      { id: "a", x: 50, y: 82, accepts: "rails", label: { fr: "En bas, au centre", en: "Bottom, centre" } },
      { id: "b", x: 50, y: 22, accepts: "catenary", label: { fr: "En haut, au centre", en: "Top, centre" } },
      { id: "c", x: 22, y: 30, accepts: "lighting", label: { fr: "En haut de la paroi", en: "High on the wall" } },
    ],
  },
  {
    id: "l2",
    difficulty: "medium",
    diagram: "single",
    slots: [
      { id: "a", x: 50, y: 82, accepts: "rails", label: { fr: "En bas, au centre", en: "Bottom, centre" } },
      { id: "b", x: 50, y: 22, accepts: "catenary", label: { fr: "En haut, au centre", en: "Top, centre" } },
      { id: "c", x: 22, y: 30, accepts: "lighting", label: { fr: "En haut de la paroi gauche", en: "High on the left wall" } },
      { id: "d", x: 18, y: 72, accepts: "walkway", label: { fr: "Bas de la paroi gauche", en: "Bottom of the left wall" } },
      { id: "e", x: 82, y: 66, accepts: "cooling", label: { fr: "Bas de la paroi droite", en: "Bottom of the right wall" } },
      { id: "f", x: 82, y: 40, accepts: "cables", label: { fr: "Milieu de la paroi droite", en: "Middle of the right wall" } },
    ],
  },
  {
    id: "l3",
    difficulty: "hard",
    diagram: "system",
    slots: [
      { id: "a", x: 50, y: 62, accepts: "service", label: { fr: "Le petit tube central", en: "The small middle tube" } },
      { id: "b", x: 38, y: 62, accepts: "cross-passage", label: { fr: "Entre le tube gauche et le tube central", en: "Between the left and middle tubes" } },
      { id: "c", x: 50, y: 26, accepts: "piston-duct", label: { fr: "Au-dessus, reliant les deux grands tubes", en: "Above, linking the two large tubes" } },
      { id: "d", x: 50, y: 82, accepts: "ventilation", label: { fr: "Sous le tube central", en: "Below the middle tube" } },
      { id: "e", x: 20, y: 70, accepts: "rails", label: { fr: "Au fond du tube gauche", en: "Bottom of the left tube" } },
      { id: "f", x: 80, y: 45, accepts: "catenary", label: { fr: "En haut du tube droit", en: "Top of the right tube" } },
    ],
  },
];
