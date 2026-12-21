const SCENARIO_DATA = [
  {
    id: "france-2024-europeennes",
    name: "France — Européennes 2024",
    category: "Base nationale",
    description: "Une base de départ à six familles électorales, construite à partir des résultats nationaux des élections européennes de 2024.",
    sourceName: "Ministère de l’Intérieur — Résultats des élections européennes 2024",
    sourceUrl: "https://www.archives-resultats-elections.interieur.gouv.fr/resultats/europeennes2024/ensemble_geographique/index.php",
    sourceDate: "9 juin 2024",
    assumptions: "Les premiers choix reprennent approximativement les parts nationales enregistrées. Les classements secondaires et les mentions sont une reconstruction pédagogique, pas une mesure de sondage.",
    candidates: [
      { id: "fr-rn", name: "RN" },
      { id: "fr-ensemble", name: "Ensemble" },
      { id: "fr-ps", name: "PS–Place publique" },
      { id: "fr-lfi", name: "LFI" },
      { id: "fr-lr", name: "Les Républicains" },
      { id: "fr-autres", name: "Autres listes" },
    ],
    blocs: [
      {
        id: "fr-rn-bloc",
        name: "Premier choix RN",
        size: 314,
        ranking: ["fr-rn", "fr-lr", "fr-ensemble", "fr-autres", "fr-ps", "fr-lfi"],
        grades: { "fr-rn": 5, "fr-lr": 4, "fr-ensemble": 2, "fr-autres": 2, "fr-ps": 1, "fr-lfi": 0 },
      },
      {
        id: "fr-ensemble-bloc",
        name: "Premier choix Ensemble",
        size: 146,
        ranking: ["fr-ensemble", "fr-lr", "fr-ps", "fr-autres", "fr-rn", "fr-lfi"],
        grades: { "fr-ensemble": 5, "fr-lr": 4, "fr-ps": 3, "fr-autres": 2, "fr-rn": 1, "fr-lfi": 0 },
      },
      {
        id: "fr-ps-bloc",
        name: "Premier choix PS–Place publique",
        size: 138,
        ranking: ["fr-ps", "fr-ensemble", "fr-lfi", "fr-autres", "fr-lr", "fr-rn"],
        grades: { "fr-ps": 5, "fr-ensemble": 4, "fr-lfi": 3, "fr-autres": 2, "fr-lr": 1, "fr-rn": 0 },
      },
      {
        id: "fr-lfi-bloc",
        name: "Premier choix LFI",
        size: 99,
        ranking: ["fr-lfi", "fr-ps", "fr-ensemble", "fr-autres", "fr-lr", "fr-rn"],
        grades: { "fr-lfi": 5, "fr-ps": 4, "fr-ensemble": 3, "fr-autres": 2, "fr-lr": 1, "fr-rn": 0 },
      },
      {
        id: "fr-lr-bloc",
        name: "Premier choix Les Républicains",
        size: 73,
        ranking: ["fr-lr", "fr-ensemble", "fr-rn", "fr-autres", "fr-ps", "fr-lfi"],
        grades: { "fr-lr": 5, "fr-ensemble": 4, "fr-rn": 3, "fr-autres": 2, "fr-ps": 1, "fr-lfi": 0 },
      },
      {
        id: "fr-autres-bloc",
        name: "Autres premiers choix",
        size: 230,
        ranking: ["fr-autres", "fr-ensemble", "fr-ps", "fr-lr", "fr-lfi", "fr-rn"],
        grades: { "fr-autres": 5, "fr-ensemble": 3, "fr-ps": 3, "fr-lr": 2, "fr-lfi": 1, "fr-rn": 0 },
      },
    ],
    approvalCount: 2,
  },
  {
    id: "duel-serre",
    name: "Duel serré",
    category: "Cas pédagogique",
    description: "Deux candidats sont proches, tandis qu’un troisième candidat peut transférer ses voix selon son classement.",
    assumptions: "Les trois blocs sont volontairement simplifiés pour rendre visibles les transferts de voix et les effets du second tour.",
    candidates: [
      { id: "duel-a", name: "Armand" },
      { id: "duel-b", name: "Bérénice" },
      { id: "duel-c", name: "Camille" },
    ],
    blocs: [
      {
        id: "duel-a-bloc",
        name: "Bloc Armand",
        size: 390,
        ranking: ["duel-a", "duel-b", "duel-c"],
        grades: { "duel-a": 5, "duel-b": 3, "duel-c": 1 },
      },
      {
        id: "duel-b-bloc",
        name: "Bloc Bérénice",
        size: 370,
        ranking: ["duel-b", "duel-a", "duel-c"],
        grades: { "duel-b": 5, "duel-a": 4, "duel-c": 2 },
      },
      {
        id: "duel-c-bloc",
        name: "Bloc Camille",
        size: 240,
        ranking: ["duel-c", "duel-a", "duel-b"],
        grades: { "duel-c": 5, "duel-a": 4, "duel-b": 2 },
      },
    ],
    approvalCount: 2,
  },
  {
    id: "france-2027-presidentielle",
    name: "France — Présidentielle 2027",
    category: "Base nationale",
    description: "Une projection pédagogique des intentions de vote pour l’élection présidentielle de 2027, fondée sur la dernière hypothèse publiée par IFOP.",
    sourceName: "IFOP pour LCI, Le Figaro et Sud Radio — enquête du 14 au 16 décembre 2026",
    sourceUrl: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123025-resultats-ensemble.pdf",
    sourceDate: "16 décembre 2026",
    photoCredits: [
      { label: "Marine Le Pen — Vox España, CC0", url: "https://commons.wikimedia.org/wiki/File:Marine_Le_Pen_2025_(cropped).jpg" },
      { label: "Jean-Luc Mélenchon — jlm2017.fr, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Jean_Luc_M%C3%A9lenchon_en_mai_2026-_55261894422_(cropped).jpg" },
      { label: "David Lisnard — Grégor Sauvagère, CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:David_Lisnard_en_2026.jpg" },
      { label: "Raphaël Glucksmann — © European Union / EP", url: "https://commons.wikimedia.org/wiki/File:1720448398743_20240708_GLUCKSMANN_Raphael_FR_006.jpg" },
      { label: "Édouard Philippe — Wasasaq8, CC0", url: "https://commons.wikimedia.org/wiki/File:Edouard_Philippe_3x4_crop.jpg" },
    ],
    assumptions: "Les premiers choix reprennent l’hypothèse A de l’enquête : Marine Le Pen 31,5 %, Jean-Luc Mélenchon 19 %, David Lisnard 17 %, Raphaël Glucksmann 11,5 %, Édouard Philippe 6 %, puis 15 % regroupés dans « Autres ». Les classements secondaires et les mentions sont une reconstruction pédagogique, pas une mesure de sondage.",
    candidates: [
      { id: "pres27-mlp", name: "Marine Le Pen", photoUrl: "assets/candidates/marine-le-pen.jpg" },
      { id: "pres27-jlm", name: "Jean-Luc Mélenchon", photoUrl: "assets/candidates/jean-luc-melenchon.jpg" },
      { id: "pres27-dl", name: "David Lisnard", photoUrl: "assets/candidates/david-lisnard.jpg" },
      { id: "pres27-rg", name: "Raphaël Glucksmann", photoUrl: "assets/candidates/raphael-glucksmann.jpg" },
      { id: "pres27-ep", name: "Édouard Philippe", photoUrl: "assets/candidates/edouard-philippe.jpg" },
      { id: "pres27-autres", name: "Autres" },
    ],
    blocs: [
      {
        id: "pres27-mlp-bloc",
        name: "Premier choix Marine Le Pen",
        size: 315,
        ranking: ["pres27-mlp", "pres27-dl", "pres27-ep", "pres27-autres", "pres27-rg", "pres27-jlm"],
        grades: { "pres27-mlp": 5, "pres27-dl": 4, "pres27-ep": 3, "pres27-autres": 2, "pres27-rg": 1, "pres27-jlm": 0 },
      },
      {
        id: "pres27-jlm-bloc",
        name: "Premier choix Jean-Luc Mélenchon",
        size: 190,
        ranking: ["pres27-jlm", "pres27-rg", "pres27-autres", "pres27-ep", "pres27-dl", "pres27-mlp"],
        grades: { "pres27-jlm": 5, "pres27-rg": 4, "pres27-autres": 3, "pres27-ep": 2, "pres27-dl": 1, "pres27-mlp": 0 },
      },
      {
        id: "pres27-dl-bloc",
        name: "Premier choix David Lisnard",
        size: 170,
        ranking: ["pres27-dl", "pres27-ep", "pres27-mlp", "pres27-autres", "pres27-rg", "pres27-jlm"],
        grades: { "pres27-dl": 5, "pres27-ep": 4, "pres27-mlp": 3, "pres27-autres": 2, "pres27-rg": 1, "pres27-jlm": 0 },
      },
      {
        id: "pres27-rg-bloc",
        name: "Premier choix Raphaël Glucksmann",
        size: 115,
        ranking: ["pres27-rg", "pres27-ep", "pres27-jlm", "pres27-autres", "pres27-dl", "pres27-mlp"],
        grades: { "pres27-rg": 5, "pres27-ep": 4, "pres27-jlm": 3, "pres27-autres": 2, "pres27-dl": 1, "pres27-mlp": 0 },
      },
      {
        id: "pres27-ep-bloc",
        name: "Premier choix Édouard Philippe",
        size: 60,
        ranking: ["pres27-ep", "pres27-dl", "pres27-rg", "pres27-autres", "pres27-mlp", "pres27-jlm"],
        grades: { "pres27-ep": 5, "pres27-dl": 4, "pres27-rg": 3, "pres27-autres": 2, "pres27-mlp": 1, "pres27-jlm": 0 },
      },
      {
        id: "pres27-autres-bloc",
        name: "Autres premiers choix",
        size: 150,
        ranking: ["pres27-autres", "pres27-ep", "pres27-dl", "pres27-rg", "pres27-jlm", "pres27-mlp"],
        grades: { "pres27-autres": 5, "pres27-ep": 3, "pres27-dl": 3, "pres27-rg": 2, "pres27-jlm": 1, "pres27-mlp": 0 },
      },
    ],
    approvalCount: 2,
  },
  {
    id: "vote-strategique",
    name: "Vote stratégique",
    category: "Incitations",
    description: "Un candidat moins apprécié peut devenir décisif lorsque les électeurs anticipent l’élimination d’un autre candidat.",
    assumptions: "Ce scénario montre une configuration où les préférences sincères rendent les incitations tactiques particulièrement visibles.",
    candidates: [
      { id: "strategic-a", name: "Aline" },
      { id: "strategic-b", name: "Baptiste" },
      { id: "strategic-c", name: "Clara" },
    ],
    blocs: [
      {
        id: "strategic-a-bloc",
        name: "Bloc Aline",
        size: 400,
        ranking: ["strategic-a", "strategic-b", "strategic-c"],
        grades: { "strategic-a": 5, "strategic-b": 3, "strategic-c": 1 },
      },
      {
        id: "strategic-b-bloc",
        name: "Bloc Baptiste",
        size: 350,
        ranking: ["strategic-b", "strategic-c", "strategic-a"],
        grades: { "strategic-b": 5, "strategic-c": 3, "strategic-a": 1 },
      },
      {
        id: "strategic-c-bloc",
        name: "Bloc Clara",
        size: 250,
        ranking: ["strategic-c", "strategic-a", "strategic-b"],
        grades: { "strategic-c": 5, "strategic-a": 4, "strategic-b": 2 },
      },
    ],
    approvalCount: 2,
  },
  {
    id: "electorat-fragmente",
    name: "Électorat fragmenté",
    category: "Multiplicité",
    description: "Cinq candidats proches, pour observer la sensibilité aux éliminations successives et aux reports de voix.",
    assumptions: "Les blocs sont construits comme une fragmentation régulière, sans majorité nette au premier choix.",
    candidates: [
      { id: "fragment-a", name: "Ada" },
      { id: "fragment-b", name: "Basile" },
      { id: "fragment-c", name: "Cora" },
      { id: "fragment-d", name: "Dalia" },
      { id: "fragment-e", name: "Émile" },
    ],
    blocs: [
      {
        id: "fragment-a-bloc",
        name: "Bloc Ada",
        size: 220,
        ranking: ["fragment-a", "fragment-b", "fragment-c", "fragment-d", "fragment-e"],
        grades: { "fragment-a": 5, "fragment-b": 4, "fragment-c": 3, "fragment-d": 2, "fragment-e": 1 },
      },
      {
        id: "fragment-b-bloc",
        name: "Bloc Basile",
        size: 210,
        ranking: ["fragment-b", "fragment-c", "fragment-d", "fragment-e", "fragment-a"],
        grades: { "fragment-b": 5, "fragment-c": 4, "fragment-d": 3, "fragment-e": 2, "fragment-a": 1 },
      },
      {
        id: "fragment-c-bloc",
        name: "Bloc Cora",
        size: 200,
        ranking: ["fragment-c", "fragment-d", "fragment-e", "fragment-a", "fragment-b"],
        grades: { "fragment-c": 5, "fragment-d": 4, "fragment-e": 3, "fragment-a": 2, "fragment-b": 1 },
      },
      {
        id: "fragment-d-bloc",
        name: "Bloc Dalia",
        size: 190,
        ranking: ["fragment-d", "fragment-e", "fragment-a", "fragment-b", "fragment-c"],
        grades: { "fragment-d": 5, "fragment-e": 4, "fragment-a": 3, "fragment-b": 2, "fragment-c": 1 },
      },
      {
        id: "fragment-e-bloc",
        name: "Bloc Émile",
        size: 180,
        ranking: ["fragment-e", "fragment-a", "fragment-b", "fragment-c", "fragment-d"],
        grades: { "fragment-e": 5, "fragment-a": 4, "fragment-b": 3, "fragment-c": 2, "fragment-d": 1 },
      },
    ],
    approvalCount: 2,
  },
];

const DEFAULT_SCENARIO_ID = "france-2027-presidentielle";
const SCENARIOS = [
  ...SCENARIO_DATA.filter(({ id }) => id === DEFAULT_SCENARIO_ID),
  ...SCENARIO_DATA.filter(({ id }) => id !== DEFAULT_SCENARIO_ID),
];

function getScenarioById(id) {
  return SCENARIOS.find((scenario) => scenario.id === id);
}

const SandboxScenarios = { SCENARIOS, getScenarioById };

if (typeof module !== "undefined" && module.exports) {
  module.exports = SandboxScenarios;
} else {
  globalThis.SandboxScenarios = SandboxScenarios;
}
