import test from "node:test";
import assert from "node:assert/strict";
import scenarios from "./scenarios.js";
import election from "./election.js";

const { SCENARIOS } = scenarios;
const { validateProfile, countElectionMethods } = election;

test("tous les scénarios forment une population valide de 1 000 électeurs", () => {
  for (const scenario of SCENARIOS) {
    assert.deepEqual(validateProfile(scenario.candidates, scenario.blocs), [], scenario.id);
    assert.equal(
      scenario.blocs.reduce((sum, bloc) => sum + bloc.size, 0),
      1000,
      scenario.id,
    );
    assert.doesNotThrow(
      () => countElectionMethods(scenario.candidates, scenario.blocs, scenario.approvalCount),
      scenario.id,
    );
  }
});

test("la base France est datée, sourcée et clairement décrite comme illustrative", () => {
  const france = SCENARIOS.find(({ id }) => id === "france-2024-europeennes");

  assert.ok(france);
  assert.equal(france.sourceDate, "9 juin 2024");
  assert.match(france.sourceUrl, /^https:\/\/www\.archives-resultats-elections\.interieur\.gouv\.fr\/resultats\/europeennes2024\//);
  assert.match(france.assumptions, /reconstruction pédagogique/);
});
