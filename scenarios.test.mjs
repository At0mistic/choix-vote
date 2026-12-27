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
  assert.match(france.assumptions, /hypothèses pédagogiques/);
});

test("le scénario présidentiel 2027 reprend la source IFOP et ses parts publiées", () => {
  const presidentielle = SCENARIOS.find(({ id }) => id === "france-2027-presidentielle");

  assert.ok(presidentielle);
  assert.equal(presidentielle.sourceDate, "16 décembre 2026");
  assert.equal(
    presidentielle.sourceUrl,
    "https://www.ifopgroup.com/wp-content/uploads/2026/12/123025-resultats-ensemble.pdf",
  );
  assert.match(presidentielle.sourceName, /IFOP pour LCI, Le Figaro et Sud Radio/);
  assert.equal(presidentielle.assumptions, "Source des premiers choix : hypothèse A de l’enquête IFOP.");
  assert.doesNotMatch(presidentielle.assumptions, /%|31,5|Marine Le Pen/);
  assert.deepEqual(
    presidentielle.blocs.map(({ size }) => size),
    [315, 190, 170, 115, 60, 150],
  );
  assert.deepEqual(
    presidentielle.candidates.slice(0, 5).map(({ photoUrl }) => photoUrl),
    [
      "assets/candidates/marine-le-pen.jpg",
      "assets/candidates/jean-luc-melenchon.jpg",
      "assets/candidates/david-lisnard.jpg",
      "assets/candidates/raphael-glucksmann.jpg",
      "assets/candidates/edouard-philippe.jpg",
    ],
  );
  assert.equal(presidentielle.photoCredits.length, 5);
  assert.ok(presidentielle.photoCredits.every(({ label, url }) => label && url.startsWith("https://commons.wikimedia.org/")));
});

test("le scénario présidentiel 2027 est premier dans la liste", () => {
  assert.equal(SCENARIOS[0].id, "france-2027-presidentielle");
});
