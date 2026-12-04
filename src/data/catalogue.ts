import type { Exhibit } from './types';

const ORIGINAL = 'Illustration originale générée par le code du musée (SVG ou géométrie procédurale). Aucune image tierce.';
const doi = (d: string) => `https://doi.org/${d}`;

/**
 * HISTOIRE DOCUMENTÉE — 2006 → 2026.
 * Chaque entrée renvoie à une publication ou à un texte officiel précis.
 * Les chiffres cités proviennent de ces sources ; ne rien ajouter sans référence.
 */
export const HISTORY: Exhibit[] = [
  {
    id: 'ips',
    title: 'Reprogrammer une cellule adulte',
    short: 'Cellules iPS',
    year: 2006,
    dateLabel: 'Août 2006',
    world: 'vivant',
    evidence: 'histoire',
    archetype: 'decouverte',
    hook: 'Quatre gènes suffisent à ramener une cellule adulte à l’état de cellule souche.',
    challenge:
      'Les cellules souches embryonnaires peuvent devenir n’importe quel tissu, mais leur obtention soulève des questions éthiques et des problèmes de compatibilité avec le patient.',
    discovery:
      'À Kyoto, Kazutoshi Takahashi et Shinya Yamanaka montrent que quatre facteurs — Oct3/4, Sox2, c-Myc et Klf4 — introduits dans des cellules de peau de souris les reprogramment en cellules souches pluripotentes induites, dites iPS. La méthode est étendue aux cellules humaines dès 2007.',
    impact:
      'On peut désormais fabriquer en laboratoire des cellules propres à un patient pour étudier sa maladie, tester des médicaments et préparer des thérapies cellulaires.',
    contributors:
      'Kazutoshi Takahashi et Shinya Yamanaka (Université de Kyoto). Shinya Yamanaka partage le prix Nobel de physiologie ou médecine 2012 avec John Gurdon.',
    limits:
      'La reprogrammation reste peu efficace et peut introduire des anomalies génétiques. La plupart des thérapies dérivées de cellules iPS en sont encore au stade des essais cliniques.',
    next: 'Des essais explorent des greffes de cellules dérivées d’iPS, notamment pour la rétine et la maladie de Parkinson.',
    sources: [
      {
        label: 'Takahashi K., Yamanaka S., Cell 126, 663–676 (2006)',
        detail: 'Article fondateur : induction de cellules pluripotentes à partir de fibroblastes de souris par quatre facteurs.',
        url: doi('10.1016/j.cell.2006.07.024'),
      },
      {
        label: 'Takahashi K. et al., Cell 131, 861–872 (2007)',
        detail: 'Extension de la méthode aux fibroblastes humains adultes.',
        url: doi('10.1016/j.cell.2007.11.019'),
      },
    ],
    interactive: 'mechanism:ips',
    asset: ORIGINAL,
  },
  {
    id: 'crpd',
    title: 'L’accessibilité devient un droit',
    short: 'Convention handicap',
    year: 2006,
    dateLabel: '13 décembre 2006',
    world: 'humanite',
    evidence: 'histoire',
    archetype: 'recit',
    hook: '« Rien sur nous sans nous » : un traité négocié avec celles et ceux qu’il concerne.',
    challenge:
      'Pendant longtemps, le handicap a été traité comme une affaire de charité ou de médecine, rarement comme une question de droits. Écoles, transports, information : une grande partie du monde restait inaccessible.',
    discovery:
      'Le 13 décembre 2006, l’Assemblée générale des Nations unies adopte la Convention relative aux droits des personnes handicapées. L’accessibilité des bâtiments, des transports, de l’information et des technologies y devient une obligation des États.',
    impact:
      'Le traité entre en vigueur le 3 mai 2008. Il sert de fondement à des lois nationales sur l’accessibilité, y compris numérique — ce musée lui doit une partie de ses exigences.',
    contributors:
      'Les États membres de l’ONU et, fait notable, les organisations de personnes handicapées, associées aux négociations de 2002 à 2006.',
    limits:
      'Ratifier n’est pas appliquer : l’accès réel à l’école, à l’emploi ou au numérique reste très inégal d’un pays à l’autre.',
    next: 'En 2013, le Traité de Marrakech prolonge cet élan en facilitant l’accès aux livres pour les personnes aveugles ou malvoyantes.',
    sources: [
      {
        label: 'Nations unies, Collection des traités, chapitre IV-15',
        detail: 'Texte, date d’adoption, entrée en vigueur et état des ratifications de la Convention.',
        url: 'https://treaties.un.org/Pages/ViewDetails.aspx?src=TREATY&mtdsg_no=IV-15&chapter=4',
      },
      {
        label: 'Assemblée générale des Nations unies, résolution A/RES/61/106',
        detail: 'Résolution d’adoption de la Convention, 13 décembre 2006.',
        url: 'https://undocs.org/fr/A/RES/61/106',
      },
    ],
    interactive: 'story:crpd',
    asset: ORIGINAL,
  },
  {
    id: 'seedvault',
    title: 'Une arche de graines sous le permafrost',
    short: 'Réserve du Svalbard',
    year: 2008,
    dateLabel: '26 février 2008',
    world: 'planete',
    evidence: 'histoire',
    archetype: 'systeme',
    hook: 'Une copie de sauvegarde de l’agriculture mondiale, creusée dans une montagne arctique.',
    challenge:
      'Les banques de gènes qui conservent la diversité des plantes cultivées sont vulnérables aux guerres, aux catastrophes et au manque de moyens. Une collection perdue ne se reconstitue pas.',
    discovery:
      'Le 26 février 2008, la Réserve mondiale de semences du Svalbard ouvre près de Longyearbyen, en Norvège. Elle conserve au froid des doubles de semences confiés par des banques de gènes du monde entier, qui en restent propriétaires.',
    impact:
      'En 2015, le centre de recherche ICARDA, dont la banque de gènes d’Alep était devenue inaccessible à cause de la guerre en Syrie, effectue le premier retrait pour reconstituer ses collections.',
    contributors:
      'Le gouvernement norvégien, propriétaire du site, le centre nordique de ressources génétiques NordGen et le Crop Trust, avec les banques de gènes déposantes.',
    limits:
      'La Réserve ne garde que des doubles : elle ne remplace ni les banques de gènes locales ni la diversité vivante cultivée dans les champs. En 2017, de l’eau de fonte a pénétré dans le tunnel d’accès sans atteindre les graines, ce qui a conduit à des travaux d’étanchéité.',
    next: 'Protéger aussi les milieux où ces plantes évoluent : c’est l’un des enjeux des objectifs mondiaux de biodiversité pour 2030.',
    sources: [
      {
        label: 'Svalbard Global Seed Vault, « The History »',
        detail: 'Historique officiel : ouverture du 26 février 2008, partenariat Norvège – NordGen – Crop Trust.',
        url: 'https://www.seedvault.no/about/history/',
      },
      {
        label: 'Crop Trust, communiqué du 26 février 2008',
        detail: 'Annonce de l’ouverture et description du dispositif.',
        url: 'https://croptrust.org/resources/arctic-seed-vault-opens-doors-for-100-million-seeds',
      },
    ],
    interactive: 'system:seedvault',
    asset: ORIGINAL,
  },
  {
    id: 'higgs',
    title: 'Le boson de Higgs sort du bruit',
    short: 'Boson de Higgs',
    year: 2012,
    dateLabel: '4 juillet 2012',
    world: 'inconnu',
    evidence: 'histoire',
    archetype: 'decouverte',
    hook: 'Une particule prédite en 1964, observée quarante-huit ans plus tard.',
    challenge:
      'Le modèle standard de la physique supposait l’existence d’un champ donnant leur masse aux particules élémentaires. Sans la particule associée, l’édifice restait incomplet.',
    discovery:
      'Le 4 juillet 2012, les expériences ATLAS et CMS du CERN annoncent chacune l’observation d’une nouvelle particule d’une masse voisine de 125 GeV, compatible avec le boson de Higgs.',
    impact:
      'La dernière pièce manquante du modèle standard est confirmée. François Englert et Peter Higgs reçoivent le prix Nobel de physique 2013.',
    contributors:
      'Les collaborations ATLAS et CMS — plusieurs milliers de physiciennes, physiciens, ingénieures et ingénieurs de dizaines de pays — autour du Grand collisionneur de hadrons.',
    limits:
      'Le modèle standard n’explique ni la matière noire, ni la gravité, ni l’asymétrie entre matière et antimatière. La découverte ferme un chapitre plus qu’elle ne clôt la physique.',
    next: 'Mesurer les propriétés du boson avec une précision croissante, à la recherche du moindre écart avec la théorie.',
    sources: [
      {
        label: 'Collaboration ATLAS, Physics Letters B 716, 1–29 (2012)',
        detail: 'Observation d’une nouvelle particule dans la recherche du boson de Higgs.',
        url: doi('10.1016/j.physletb.2012.08.020'),
      },
      {
        label: 'Collaboration CMS, Physics Letters B 716, 30–61 (2012)',
        detail: 'Observation indépendante d’un nouveau boson à une masse de 125 GeV.',
        url: doi('10.1016/j.physletb.2012.08.021'),
      },
    ],
    interactive: 'signal',
    asset: ORIGINAL + ' L’histogramme est une simulation pédagogique, pas les données d’ATLAS ou de CMS.',
  },
  {
    id: 'crispr',
    title: 'CRISPR-Cas9, des ciseaux programmables',
    short: 'CRISPR-Cas9',
    year: 2012,
    dateLabel: 'Juin 2012',
    world: 'vivant',
    evidence: 'histoire',
    archetype: 'objet',
    hook: 'Un système de défense bactérien devient un outil pour réécrire l’ADN.',
    challenge:
      'Modifier un gène précis dans une cellule vivante était lent, coûteux et réservé à quelques laboratoires spécialisés.',
    discovery:
      'En 2012, l’équipe d’Emmanuelle Charpentier et Jennifer Doudna montre que la protéine Cas9, guidée par un court ARN que l’on peut concevoir à volonté, coupe l’ADN à l’endroit choisi.',
    impact:
      'L’édition du génome devient accessible à des milliers de laboratoires. En 2023, une première thérapie fondée sur CRISPR est autorisée pour la drépanocytose et la bêta-thalassémie : au Royaume-Uni le 16 novembre, aux États-Unis le 8 décembre.',
    contributors:
      'Martin Jinek, Krzysztof Chylinski, Ines Fonfara, Michael Hauer, Jennifer Doudna et Emmanuelle Charpentier. Emmanuelle Charpentier et Jennifer Doudna reçoivent le prix Nobel de chimie 2020. D’autres équipes, dont celles de Virginijus Šikšnys, Feng Zhang et George Church, ont contribué de façon décisive.',
    limits:
      'Coupures hors cible, difficulté à atteindre certains tissus, coût très élevé des traitements, et débat éthique sur toute modification transmissible à la descendance.',
    next: 'Rendre ces thérapies plus simples et moins chères : un futur possible, pas un acquis.',
    sources: [
      {
        label: 'Jinek M. et al., Science 337, 816–821 (2012)',
        detail: 'Démonstration qu’une endonucléase guidée par un ARN double programmable coupe l’ADN ciblé.',
        url: doi('10.1126/science.1225829'),
      },
      {
        label: 'MHRA (Royaume-Uni), communiqué du 16 novembre 2023',
        detail: 'Première autorisation au monde d’une thérapie fondée sur CRISPR (Casgevy).',
        url: 'https://www.gov.uk/government/news/mhra-authorises-world-first-gene-therapy-that-aims-to-cure-sickle-cell-disease-and-transfusion-dependent-thalassemia',
      },
    ],
    interactive: 'mechanism:crispr',
    asset: ORIGINAL,
  },
  {
    id: 'deeplearning',
    title: 'Les réseaux profonds apprennent à voir',
    short: 'Apprentissage profond',
    year: 2012,
    dateLabel: 'Automne 2012',
    world: 'intelligence',
    evidence: 'histoire',
    archetype: 'systeme',
    hook: 'En 2012, un réseau de neurones divise presque par deux l’erreur du meilleur concurrent.',
    challenge:
      'Faire reconnaître le contenu d’une image à une machine exigeait des règles écrites à la main, fragiles et limitées.',
    discovery:
      'Au concours ImageNet 2012, le réseau convolutif d’Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton, entraîné sur 1,2 million d’images avec des processeurs graphiques, atteint 15,3 % d’erreur « top-5 », contre 26,2 % pour le deuxième.',
    impact:
      'L’apprentissage profond s’impose en quelques années en vision, en traduction, en reconnaissance vocale, puis dans la recherche scientifique elle-même.',
    contributors:
      'Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton (Université de Toronto), appuyés sur des décennies de travaux, notamment ceux de Yann LeCun et Yoshua Bengio, et sur la base ImageNet dirigée par Fei-Fei Li.',
    limits:
      'Ces systèmes reproduisent les biais de leurs données, consomment beaucoup d’énergie, se trompent avec assurance et restent difficiles à expliquer.',
    next: 'Des architectures apparues ensuite, comme les transformeurs en 2017, étendent ces méthodes au langage et aux sciences.',
    sources: [
      {
        label: 'Krizhevsky A., Sutskever I., Hinton G. E., Communications of the ACM 60 (6), 84–90 (2017)',
        detail: 'Version de référence de l’article présenté à NeurIPS 2012 : architecture, entraînement et résultats sur ImageNet.',
        url: doi('10.1145/3065386'),
      },
    ],
    interactive: 'network',
    asset: ORIGINAL + ' Le petit réseau de démonstration a des poids fixés à la main.',
  },
  {
    id: 'paris',
    title: 'L’Accord de Paris',
    short: 'Accord de Paris',
    year: 2015,
    dateLabel: '12 décembre 2015',
    world: 'planete',
    evidence: 'histoire',
    archetype: 'systeme',
    hook: 'Presque tous les pays du monde se donnent un cap commun pour le climat.',
    challenge:
      'Le réchauffement est un problème collectif : aucun pays ne peut le résoudre seul, et chacun peut être tenté d’attendre que les autres agissent.',
    discovery:
      'Le 12 décembre 2015, la COP21 adopte l’Accord de Paris. Objectif : contenir le réchauffement nettement en dessous de 2 °C et poursuivre les efforts pour le limiter à 1,5 °C. Chaque pays présente sa propre contribution et doit la relever tous les cinq ans.',
    impact:
      'L’accord entre en vigueur le 4 novembre 2016. Il installe un cycle commun : s’engager, rendre des comptes, faire le bilan, relever l’ambition.',
    contributors:
      'Les Parties à la Convention-cadre des Nations unies sur les changements climatiques, la présidence française de la COP21, et d’innombrables scientifiques, villes, associations et négociateurs.',
    limits:
      'L’accord fixe un cap, pas des résultats : les engagements nationaux actuels ne suffisent pas à tenir 1,5 °C, et un pays peut s’en retirer.',
    next: 'Le premier bilan mondial, conclu en 2023, appelle à tripler les capacités renouvelables d’ici 2030.',
    sources: [
      {
        label: 'CCNUCC, « The Paris Agreement »',
        detail: 'Présentation officielle : objectifs, fonctionnement, dates d’adoption et d’entrée en vigueur.',
        url: 'https://unfccc.int/process-and-meetings/the-paris-agreement',
      },
      {
        label: 'Nations unies, Collection des traités, chapitre XXVII-7-d',
        detail: 'Texte de l’Accord et état des ratifications.',
        url: 'https://treaties.un.org/Pages/ViewDetails.aspx?src=TREATY&mtdsg_no=XXVII-7-d&chapter=27',
      },
    ],
    interactive: 'system:paris',
    asset: ORIGINAL,
  },
  {
    id: 'gw',
    title: 'La première onde gravitationnelle',
    short: 'Ondes gravitationnelles',
    year: 2015,
    dateLabel: '14 septembre 2015',
    world: 'inconnu',
    evidence: 'histoire',
    archetype: 'decouverte',
    hook: 'Un frémissement de l’espace-temps, parti il y a plus d’un milliard d’années.',
    challenge:
      'Einstein avait prédit en 1916 que des masses en mouvement font vibrer l’espace-temps, mais l’effet est si faible qu’il semblait impossible à mesurer.',
    discovery:
      'Le 14 septembre 2015, les deux détecteurs LIGO enregistrent le signal GW150914 : la fusion de deux trous noirs d’environ 36 et 29 masses solaires, à quelque 1,3 milliard d’années-lumière. L’équivalent de trois masses solaires est rayonné en ondes gravitationnelles en une fraction de seconde.',
    impact:
      'Une nouvelle façon d’observer l’Univers est née : écouter l’espace-temps plutôt que regarder la lumière. Rainer Weiss, Barry Barish et Kip Thorne reçoivent le prix Nobel de physique 2017.',
    contributors:
      'La collaboration scientifique LIGO et la collaboration Virgo : plus d’un millier de signataires pour l’article de découverte.',
    limits:
      'Avec deux détecteurs, la position de la source dans le ciel reste très imprécise, et seuls les événements les plus violents sont détectables.',
    next: 'En 2017, la fusion de deux étoiles à neutrons est observée à la fois en ondes gravitationnelles et en lumière. Des détecteurs spatiaux sont à l’étude pour les années 2030.',
    sources: [
      {
        label: 'Abbott B. P. et al. (LIGO Scientific Collaboration et Virgo Collaboration), Physical Review Letters 116, 061102 (2016)',
        detail: 'Observation d’ondes gravitationnelles issues de la fusion de deux trous noirs.',
        url: doi('10.1103/PhysRevLett.116.061102'),
      },
    ],
    interactive: 'chirp',
    asset: ORIGINAL + ' La forme d’onde est un modèle pédagogique simplifié, pas le signal mesuré.',
  },
  {
    id: 'ozone',
    title: 'La couche d’ozone commence à guérir',
    short: 'Guérison de l’ozone',
    year: 2016,
    dateLabel: 'Juillet 2016',
    world: 'planete',
    evidence: 'histoire',
    archetype: 'systeme',
    hook: 'La preuve qu’un traité mondial peut inverser une dégradation planétaire.',
    challenge:
      'Des gaz industriels, les chlorofluorocarbures, détruisaient l’ozone stratosphérique qui nous protège des ultraviolets. Un « trou » s’ouvrait chaque printemps austral au-dessus de l’Antarctique.',
    discovery:
      'En 2016, l’équipe de Susan Solomon identifie les premières « empreintes » d’une guérison : en septembre, le trou d’ozone antarctique a rétréci de plus de 4 millions de km² depuis 2000, conformément à ce qu’on attend de la baisse du chlore.',
    impact:
      'Le Protocole de Montréal, signé en 1987, fonctionne. En octobre 2016, son amendement de Kigali étend l’effort à des gaz réfrigérants à fort effet de serre, les HFC.',
    contributors:
      'Susan Solomon, Diane Ivy, Doug Kinnison, Michael Mills, Ryan Neely et Anja Schmidt, à la suite de Mario Molina, Sherwood Rowland et Paul Crutzen, prix Nobel de chimie 1995.',
    limits:
      'La guérison est lente et irrégulière : les éruptions volcaniques la perturbent, et un trou record a encore été observé en octobre 2015.',
    next: 'Selon l’évaluation scientifique OMM/PNUE de 2022, un retour aux valeurs de 1980 est attendu vers 2040 sur la majeure partie du globe et vers 2066 au-dessus de l’Antarctique.',
    sources: [
      {
        label: 'Solomon S. et al., Science 353, 269–274 (2016)',
        detail: 'Émergence de la guérison de la couche d’ozone antarctique, observations et modèles.',
        url: doi('10.1126/science.aae0061'),
      },
      {
        label: 'OMM/PNUE, Scientific Assessment of Ozone Depletion: 2022',
        detail: 'Évaluation quadriennale : état de la couche d’ozone et dates de rétablissement attendues.',
        url: 'https://csl.noaa.gov/assessments/ozone/2022/executivesummary/',
      },
    ],
    interactive: 'system:ozone',
    asset: ORIGINAL,
  },
  {
    id: 'blackhole',
    title: 'La première image d’un trou noir',
    short: 'Image de M87*',
    year: 2019,
    dateLabel: '10 avril 2019',
    world: 'inconnu',
    evidence: 'histoire',
    archetype: 'objet',
    hook: 'Un télescope de la taille de la Terre pour photographier une ombre.',
    challenge:
      'Vu d’ici, le trou noir au cœur de la galaxie M87 est si petit dans le ciel qu’aucun télescope isolé ne peut le résoudre.',
    discovery:
      'En combinant huit radiotélescopes répartis sur six sites, la collaboration Event Horizon Telescope reconstitue l’image d’un anneau lumineux entourant une ombre : M87*, à 55 millions d’années-lumière, environ 6,5 milliards de fois la masse du Soleil. Les observations datent d’avril 2017, l’image est publiée le 10 avril 2019.',
    impact:
      'La taille et la forme de l’ombre concordent avec les prédictions de la relativité générale pour un trou noir en rotation.',
    contributors:
      'La collaboration Event Horizon Telescope : plus de deux cents chercheuses et chercheurs, des observatoires du Chili à l’Antarctique en passant par Hawaï, l’Arizona, le Mexique et l’Espagne.',
    limits:
      'L’image est une reconstruction à partir de mesures incomplètes ; sa finesse reste limitée et elle ne montre pas l’horizon lui-même, mais la lumière déviée autour de lui.',
    next: 'En 2022, la même collaboration publie l’image de Sagittarius A*, le trou noir au centre de notre galaxie.',
    sources: [
      {
        label: 'Event Horizon Telescope Collaboration, The Astrophysical Journal Letters 875, L1 (2019)',
        detail: 'Premiers résultats sur M87 : l’ombre du trou noir supermassif.',
        url: doi('10.3847/2041-8213/ab0ec7'),
      },
    ],
    interactive: 'ring',
    asset: ORIGINAL + ' L’anneau affiché est une illustration, pas l’image publiée par l’EHT.',
  },
  {
    id: 'mrna',
    title: 'Les vaccins à ARN messager',
    short: 'Vaccins à ARNm',
    year: 2020,
    dateLabel: 'Décembre 2020',
    world: 'vivant',
    evidence: 'histoire',
    archetype: 'objet',
    hook: 'Moins d’un an entre la séquence d’un virus et un vaccin efficace.',
    challenge:
      'Face à une pandémie, concevoir, tester et produire un vaccin prenait habituellement de nombreuses années.',
    discovery:
      'Un ARN messager, enveloppé dans une nanoparticule de lipides, donne aux cellules la recette d’une protéine du virus. En décembre 2020, l’essai du vaccin BNT162b2 sur plus de 43 000 personnes rapporte 95 % d’efficacité contre le Covid-19.',
    impact:
      'Des milliards de doses sont administrées dans le monde. Katalin Karikó et Drew Weissman, dont les travaux de 2005 sur les nucléosides modifiés ont rendu l’ARNm utilisable, reçoivent le prix Nobel de physiologie ou médecine 2023.',
    contributors:
      'Katalin Karikó, Drew Weissman, les équipes de BioNTech, Pfizer et Moderna, les spécialistes des nanoparticules lipidiques — et les dizaines de milliers de volontaires des essais cliniques.',
    limits:
      'La protection contre l’infection diminue avec le temps et les variants ; la chaîne du froid complique la distribution ; l’accès aux doses a été très inégal entre pays riches et pays pauvres.',
    next: 'La même plateforme est testée contre d’autres maladies infectieuses et pour des vaccins personnalisés contre certains cancers.',
    sources: [
      {
        label: 'Polack F. P. et al., New England Journal of Medicine 383, 2603–2615 (2020)',
        detail: 'Sécurité et efficacité du vaccin à ARNm BNT162b2 contre le Covid-19.',
        url: doi('10.1056/NEJMoa2034577'),
      },
      {
        label: 'Karikó K. et al., Immunity 23, 165–175 (2005)',
        detail: 'Les nucléosides modifiés suppriment la réaction inflammatoire à l’ARN.',
        url: doi('10.1016/j.immuni.2005.06.008'),
      },
    ],
    interactive: 'mechanism:mrna',
    asset: ORIGINAL,
  },
  {
    id: 'polio',
    title: 'L’Afrique libérée de la polio sauvage',
    short: 'Polio sauvage, Afrique',
    year: 2020,
    dateLabel: '25 août 2020',
    world: 'humanite',
    evidence: 'histoire',
    archetype: 'recit',
    hook: 'Quarante-sept pays, des millions de vaccinatrices et vaccinateurs, un virus en moins.',
    challenge:
      'La poliomyélite paralysait chaque année des centaines de milliers d’enfants. L’arrêter suppose de vacciner partout, jusqu’au dernier village, y compris dans les zones de conflit.',
    discovery:
      'Le 25 août 2020, la Commission régionale de certification déclare la Région africaine de l’OMS exempte de poliovirus sauvage. Le dernier cas avait été détecté dans l’État de Borno, au Nigéria, en août 2016.',
    impact:
      'Cinq des six régions de l’OMS, soit plus de 90 % de la population mondiale, sont désormais exemptes de polio sauvage.',
    contributors:
      'Les gouvernements des 47 pays de la région, les agents de santé communautaires, les responsables locaux et religieux, des survivants de la polio, et l’Initiative mondiale pour l’éradication de la poliomyélite lancée en 1988.',
    limits:
      'Le poliovirus sauvage circule encore en Afghanistan et au Pakistan, et des flambées de poliovirus dérivé du vaccin persistent, y compris en Afrique.',
    next: 'L’éradication mondiale reste à accomplir : elle dépend de la vaccination de routine et de la surveillance.',
    sources: [
      {
        label: 'OMS, communiqué du 25 août 2020',
        detail: 'Certification de la Région africaine comme exempte de poliovirus sauvage.',
        url: 'https://www.who.int/news/item/25-08-2020-global-polio-eradication-initiative-applauds-who-african-region-for-wild-polio-free-certification',
      },
      {
        label: 'Africa Regional Commission for the Certification of Poliomyelitis Eradication, The Lancet Global Health 8, e1345 (2020)',
        detail: 'Processus de certification, enseignements de la période 2016–2020.',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7525084',
      },
    ],
    interactive: 'story:polio',
    asset: ORIGINAL,
  },
  {
    id: 'alphafold',
    title: 'AlphaFold prédit la forme des protéines',
    short: 'AlphaFold',
    year: 2021,
    dateLabel: 'Juillet 2021',
    world: 'intelligence',
    evidence: 'histoire',
    archetype: 'comparaison',
    hook: 'Un problème ouvert depuis cinquante ans, largement résolu par un réseau de neurones.',
    challenge:
      'La fonction d’une protéine dépend de sa forme en trois dimensions, mais la déterminer expérimentalement peut demander des mois, parfois des années.',
    discovery:
      'En 2021, l’équipe de DeepMind publie AlphaFold : un réseau de neurones qui prédit la structure d’une protéine à partir de sa séquence avec une précision souvent comparable à l’expérience.',
    impact:
      'Une base ouverte met à disposition plus de 200 millions de structures prédites. Demis Hassabis et John Jumper partagent le prix Nobel de chimie 2024 avec David Baker.',
    contributors:
      'John Jumper, Demis Hassabis et l’équipe AlphaFold de DeepMind, l’EMBL-EBI pour la base ouverte — et des décennies de structures expérimentales déposées par la communauté dans la Protein Data Bank, sans lesquelles rien n’aurait pu être appris.',
    limits:
      'Une prédiction n’est pas une mesure : la fiabilité varie selon les régions de la protéine, et les mouvements, les interactions et les effets des mutations restent difficiles à prévoir.',
    next: 'Étendre ces méthodes aux interactions entre molécules et à la conception de nouvelles protéines.',
    sources: [
      {
        label: 'Jumper J. et al., Nature 596, 583–589 (2021)',
        detail: 'Méthode et évaluation d’AlphaFold ; rappelle qu’environ 100 000 protéines uniques avaient une structure déterminée expérimentalement.',
        url: doi('10.1038/s41586-021-03819-2'),
      },
      {
        label: 'Varadi M. et al., Nucleic Acids Research 52, D368–D375 (2024)',
        detail: 'État de la base AlphaFold Protein Structure Database et de sa couverture.',
        url: doi('10.1093/nar/gkad1011'),
      },
    ],
    interactive: 'compare:alphafold',
    asset: ORIGINAL,
  },
  {
    id: 'jwst',
    title: 'Le télescope spatial James Webb',
    short: 'Télescope Webb',
    year: 2022,
    dateLabel: '12 juillet 2022',
    world: 'inconnu',
    evidence: 'histoire',
    archetype: 'objet',
    hook: 'Un miroir de 6,5 mètres, plié dans une fusée, déplié à 1,5 million de kilomètres.',
    challenge:
      'Pour voir les premières galaxies et sonder l’atmosphère d’autres mondes, il faut observer dans l’infrarouge, avec un très grand miroir maintenu à très basse température.',
    discovery:
      'Lancé le 25 décembre 2021 par une fusée Ariane 5, Webb déploie un miroir de 18 segments hexagonaux et un bouclier thermique à cinq couches, puis rejoint le point de Lagrange L2. Ses premières images scientifiques sont dévoilées le 12 juillet 2022.',
    impact:
      'Galaxies très lointaines, nurseries d’étoiles, composition de l’atmosphère d’exoplanètes : Webb livre des observations hors de portée des instruments précédents, avec une qualité d’image meilleure que prévu.',
    contributors:
      'La NASA, l’Agence spatiale européenne et l’Agence spatiale canadienne : environ 20 000 personnes ont participé au projet.',
    limits:
      'Trop éloigné pour être réparé par des astronautes, Webb dépend du bon fonctionnement de centaines de mécanismes. Sa durée de vie est limitée par son carburant, et le temps d’observation est très disputé.',
    next: 'Chercher, dans l’atmosphère de planètes rocheuses, des indices de conditions favorables à la vie.',
    sources: [
      {
        label: 'Gardner J. P. et al., Publications of the Astronomical Society of the Pacific 135, 068001 (2023)',
        detail: 'Description de la mission, de l’observatoire et de ses performances en orbite.',
        url: doi('10.1088/1538-3873/acd1b5'),
      },
    ],
    interactive: 'jwst',
    asset: 'Modèle 3D procédural original, simplifié et non à l’échelle exacte. Aucun modèle tiers.',
  },
  {
    id: 'fusion',
    title: 'La fusion dépasse le seuil d’ignition',
    short: 'Ignition par fusion',
    year: 2022,
    dateLabel: '5 décembre 2022',
    world: 'transformation',
    evidence: 'histoire',
    archetype: 'comparaison',
    hook: 'Pour la première fois, une réaction de fusion libère plus d’énergie que le laser n’en a fourni à la cible.',
    challenge:
      'Reproduire sur Terre la réaction qui fait briller les étoiles suppose de comprimer et chauffer la matière à des conditions extrêmes, sans y dépenser plus d’énergie qu’on en récupère.',
    discovery:
      'Le 5 décembre 2022, au National Ignition Facility, 2,05 mégajoules de lumière laser déclenchent une réaction qui en libère 3,1 : un gain de cible de 1,5.',
    impact:
      'C’est la première démonstration en laboratoire du « seuil scientifique de rentabilité », après plus de cinquante ans de recherche.',
    contributors:
      'La collaboration Indirect Drive ICF du Lawrence Livermore National Laboratory et ses partenaires : plus d’un millier de signataires.',
    limits:
      'Le gain ne compte que l’énergie laser arrivée sur la cible : l’installation consomme bien davantage d’électricité pour produire ce tir. Une centrale exigerait des gains bien plus élevés, plusieurs tirs par seconde et des cibles produites en série.',
    next: 'Répéter et amplifier le résultat. Produire de l’électricité par fusion reste une question ouverte.',
    sources: [
      {
        label: 'Abu-Shawareb H. et al. (Indirect Drive ICF Collaboration), Physical Review Letters 132, 065102 (2024)',
        detail: 'Obtention d’un gain de cible supérieur à un dans une expérience de fusion inertielle.',
        url: doi('10.1103/PhysRevLett.132.065102'),
      },
    ],
    interactive: 'compare:fusion',
    asset: ORIGINAL,
  },
  {
    id: 'solar',
    title: 'Le solaire devient l’électricité la moins chère',
    short: 'Coût du solaire',
    year: 2023,
    dateLabel: '2010 – 2023',
    world: 'transformation',
    evidence: 'histoire',
    archetype: 'comparaison',
    hook: 'En treize ans, le coût de l’électricité solaire a été divisé par dix.',
    challenge:
      'En 2010, l’électricité photovoltaïque coûtait plusieurs fois plus cher que celle des centrales à combustibles fossiles : difficile d’en faire le socle d’un système énergétique.',
    discovery:
      'Selon l’IRENA, le coût moyen mondial de l’électricité des nouvelles grandes centrales solaires passe de 0,460 dollar par kilowattheure en 2010 à 0,044 dollar en 2023 : une baisse de 90 %.',
    impact:
      'En 2023, le solaire photovoltaïque est en moyenne 56 % moins cher que les solutions fossiles, alors qu’il était 414 % plus cher en 2010. Le coût des projets de stockage par batteries a baissé de 89 % sur la même période.',
    contributors:
      'Des décennies de recherche sur les cellules photovoltaïques, des politiques publiques de soutien, et une industrie qui a changé d’échelle, en grande partie en Asie.',
    limits:
      'Le solaire ne produit pas la nuit : il faut du stockage, des réseaux et de la flexibilité. Le coût du financement reste bien plus élevé dans de nombreux pays en développement, et la fabrication pose ses propres questions de ressources et de recyclage.',
    next: 'Tripler les capacités renouvelables mondiales d’ici 2030 : un objectif adopté, pas encore atteint.',
    sources: [
      {
        label: 'IRENA, Renewable Power Generation Costs in 2023 (2024)',
        detail: 'Coûts moyens mondiaux pondérés de l’électricité renouvelable, 2010–2023.',
        url: 'https://www.irena.org/Publications/2024/Sep/Renewable-Power-Generation-Costs-in-2023',
      },
    ],
    interactive: 'compare:solar',
    asset: ORIGINAL,
  },
];
