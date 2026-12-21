import test from "node:test";
import assert from "node:assert/strict";
import election from "./election.js";

const { countElectionMethods, validateProfile } = election;

const candidates = [
  { id: "a", name: "Ana" },
  { id: "b", name: "Bilal" },
  { id: "c", name: "Chloé" },
];

function bloc(id, size, ranking, grades = { a: 3, b: 3, c: 3 }) {
  return { id, name: id, size, ranking, grades };
}

test("transferts du second tour et de l’IRV suivent les classements complets", () => {
  const blocs = [
    bloc("a-first", 400, ["a", "b", "c"]),
    bloc("b-first", 350, ["b", "c", "a"]),
    bloc("c-first", 250, ["c", "a", "b"]),
  ];
  const result = countElectionMethods(candidates, blocs, 2);

  assert.deepEqual(result.plurality.winners, ["a"]);
  assert.deepEqual(result.twoRound.winners, ["a"]);
  assert.deepEqual(result.twoRound.secondRound, [
    { id: "a", score: 650 },
    { id: "b", score: 350 },
  ]);
  assert.deepEqual(result.instantRunoff.winners, ["a"]);
  assert.deepEqual(result.instantRunoff.rounds[1].totals, [
    { id: "a", score: 650 },
    { id: "b", score: 350 },
  ]);
});

test("le seuil d’approbation change bien les candidats approuvés", () => {
  const blocs = [
    bloc("a-first", 400, ["a", "b", "c"]),
    bloc("b-first", 350, ["b", "c", "a"]),
    bloc("c-first", 250, ["c", "a", "b"]),
  ];

  assert.deepEqual(countElectionMethods(candidates, blocs, 1).approval.winners, ["a"]);
  assert.deepEqual(countElectionMethods(candidates, blocs, 2).approval.winners, ["b"]);
});

test("Borda expose la répartition des rangs de chaque candidat", () => {
  const blocs = [
    bloc("one", 600, ["a", "b", "c"]),
    bloc("two", 400, ["b", "c", "a"]),
  ];
  const result = countElectionMethods(candidates, blocs, 2);

  assert.deepEqual(result.borda.rankCounts.a, [600, 0, 400]);
  assert.deepEqual(result.borda.rankCounts.b, [400, 600, 0]);
  assert.deepEqual(result.borda.rankCounts.c, [0, 400, 600]);
});

test("le cycle de Condorcet est signalé et Copeland est départagé par Borda", () => {
  const blocs = [
    bloc("a-first", 480, ["a", "b", "c"]),
    bloc("b-first", 280, ["b", "c", "a"]),
    bloc("c-first", 240, ["c", "a", "b"]),
  ];
  const result = countElectionMethods(candidates, blocs, 2);

  assert.deepEqual(result.condorcet.condorcetWinners, []);
  assert.deepEqual(result.condorcet.winners, ["a"]);
  assert.equal(result.condorcet.pairwise.a.b, 720);
  assert.equal(result.condorcet.pairwise.b.c, 760);
  assert.equal(result.condorcet.pairwise.c.a, 520);
});

test("le jugement majoritaire choisit la meilleure mention médiane", () => {
  const blocs = [
    bloc("one", 600, ["a", "b", "c"], { a: 4, b: 3, c: 1 }),
    bloc("two", 400, ["b", "c", "a"], { a: 2, b: 5, c: 3 }),
  ];
  const result = countElectionMethods(candidates, blocs, 2);

  assert.equal(result.majorityJudgment.medians.a, 4);
  assert.equal(result.majorityJudgment.medians.b, 3);
  assert.deepEqual(result.majorityJudgment.gradeCounts.a, [0, 0, 400, 0, 600, 0]);
  assert.deepEqual(result.majorityJudgment.gradeCounts.b, [0, 0, 0, 600, 0, 400]);
  assert.deepEqual(result.majorityJudgment.winners, ["a"]);
});

test("les effectifs doivent totaliser exactement 1 000 et les rangs être uniques", () => {
  const blocs = [
    bloc("one", 500, ["a", "b", "c"]),
    bloc("two", 499, ["a", "a", "c"]),
  ];

  assert.ok(validateProfile(candidates, blocs).some((error) => error.includes("totaliser 1000")));
  assert.ok(validateProfile(candidates, blocs).some((error) => error.includes("classer chaque candidat")));
  assert.throws(() => countElectionMethods(candidates, blocs), /totaliser 1000/);
});
