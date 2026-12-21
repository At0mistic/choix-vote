const SCENARIOS = [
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
    id: "cycle-condorcet",
    name: "Cycle de Condorcet",
    category: "Cas limite",
    description: "A bat B, B bat C et C bat A en duel. Aucun candidat ne domine tous les autres.",
    assumptions: "Trois blocs de taille proche rendent le cycle visible sans dépendre d’une égalité exacte.",
    candidates: [
      { id: "cycle-a", name: "Aster" },
      { id: "cycle-b", name: "Boréal" },
      { id: "cycle-c", name: "Céleste" },
    ],
    blocs: [
      {
        id: "cycle-a-bloc",
        name: "Bloc Aster",
        size: 340,
        ranking: ["cycle-a", "cycle-b", "cycle-c"],
        grades: { "cycle-a": 5, "cycle-b": 3, "cycle-c": 1 },
      },
      {
        id: "cycle-b-bloc",
        name: "Bloc Boréal",
        size: 330,
        ranking: ["cycle-b", "cycle-c", "cycle-a"],
        grades: { "cycle-b": 5, "cycle-c": 3, "cycle-a": 1 },
      },
      {
        id: "cycle-c-bloc",
        name: "Bloc Céleste",
        size: 330,
        ranking: ["cycle-c", "cycle-a", "cycle-b"],
        grades: { "cycle-c": 5, "cycle-a": 3, "cycle-b": 1 },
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

function getScenarioById(id) {
  return SCENARIOS.find((scenario) => scenario.id === id);
}

const SandboxScenarios = { SCENARIOS, getScenarioById };

if (typeof module !== "undefined" && module.exports) {
  module.exports = SandboxScenarios;
} else {
  globalThis.SandboxScenarios = SandboxScenarios;
}
