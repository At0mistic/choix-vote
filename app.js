(() => {
const { GRADES, VOTER_COUNT, countElectionMethods, validateProfile } = window.Election;
const { SCENARIOS, getScenarioById } = window.SandboxScenarios;

const colors = ["#69bd90", "#eea36c", "#8ba6e2", "#c39be0", "#e7d16e", "#71cbd0"];
const methodLabels = [
  { key: "plurality", label: "Pluralité" },
  { key: "twoRound", label: "Deux tours" },
  { key: "instantRunoff", label: "Vote alternatif" },
  { key: "approval", label: "Approbation" },
  { key: "borda", label: "Borda" },
  { key: "condorcet", label: "Condorcet" },
  { key: "majorityJudgment", label: "Jugement majoritaire" },
];
const rankColors = ["#55ad72", "#93c588", "#d9c46e", "#e88a57", "#d95d53", "#8f4f45"];

let candidates = [];
let blocs = [];
let approvalCount = 2;
let activeScenarioId = "france-2027-presidentielle";
let isCustom = false;
let comparisonSnapshot = null;
let selectedPopulationBlocId = null;
let nextCandidateId = 1;
let nextBlocId = 1;
const expandedBlocIds = new Set();
const collapsedResultMethods = new Set([
  "plurality",
  "twoRound",
  "instantRunoff",
  "approval",
  "borda",
  "condorcet",
  "majorityJudgment",
]);

const candidateList = document.querySelector("#candidate-list");
const blocList = document.querySelector("#bloc-list");
const approvalSelect = document.querySelector("#approval-threshold");
const populationStatus = document.querySelector("#population-status");
const validationMessage = document.querySelector("#validation-message");
const resultsElement = document.querySelector("#results");
const addCandidateButton = document.querySelector("#add-candidate");
const scenarioSelect = document.querySelector("#scenario-select");
const scenarioLoadButton = document.querySelector("#scenario-load");
const scenarioResetButton = document.querySelector("#scenario-reset");
const compareToggleButton = document.querySelector("#compare-toggle");
const scenarioCategory = document.querySelector("#scenario-category");
const scenarioDescription = document.querySelector("#scenario-description");
const scenarioAssumptions = document.querySelector("#scenario-assumptions");
const scenarioPhotoCredits = document.querySelector("#scenario-photo-credits");
const scenarioSource = document.querySelector("#scenario-source");
const comparisonBanner = document.querySelector("#comparison-banner");
const comparisonLabel = document.querySelector("#comparison-label");
const comparisonSummary = document.querySelector("#comparison-summary");
const populationGrid = document.querySelector("#population-grid");
const populationLegend = document.querySelector("#population-legend");
const populationInspector = document.querySelector("#population-inspector");

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatNumber(number) {
  return new Intl.NumberFormat("fr-FR").format(number);
}

function candidateName(id) {
  return candidates.find((candidate) => candidate.id === id)?.name.trim() || "Sans nom";
}

function candidateColor(id) {
  return colors[candidates.findIndex((candidate) => candidate.id === id) % colors.length];
}

function candidateAvatar(id, className, alt = "") {
  const candidate = candidates.find(({ id: candidateId }) => candidateId === id);
  if (!candidate?.photoUrl) {
    return `<span class="${className}" style="background:${candidateColor(id)}" aria-hidden="true">${escapeHtml(candidateName(id).slice(0, 1).toUpperCase())}</span>`;
  }
  return `<img class="${className} candidate-photo" src="${escapeHtml(candidate.photoUrl)}" alt="${escapeHtml(alt)}" style="--candidate-color:${candidateColor(id)}" loading="lazy">`;
}

function currentScenarioName() {
  return isCustom ? "Configuration personnalisée" : getScenarioById(activeScenarioId)?.name ?? "Scénario";
}

function markCustom() {
  isCustom = true;
  renderScenarioPicker();
  renderScenarioDetails();
}

function loadScenario(id) {
  const scenario = getScenarioById(id);
  if (!scenario) return;
  candidates = clone(scenario.candidates);
  blocs = clone(scenario.blocs);
  approvalCount = scenario.approvalCount;
  activeScenarioId = scenario.id;
  isCustom = false;
  selectedPopulationBlocId = blocs[0]?.id ?? null;
  nextCandidateId = 1;
  nextBlocId = 1;
  refresh({ rebuild: true });
}

function renderScenarioPicker() {
  const customOption = isCustom
    ? `<option value="custom" selected>Configuration personnalisée</option>`
    : "";
  scenarioSelect.innerHTML = [
    ...SCENARIOS.map((scenario) =>
      `<option value="${scenario.id}" ${scenario.id === activeScenarioId && !isCustom ? "selected" : ""}>${escapeHtml(scenario.name)}</option>`),
    customOption,
  ].join("");
  scenarioSelect.value = isCustom ? "custom" : activeScenarioId;
  scenarioLoadButton.disabled = isCustom;
  scenarioLoadButton.setAttribute("aria-disabled", String(isCustom));
}

function renderScenarioDetails() {
  if (isCustom) {
    scenarioCategory.textContent = "Configuration modifiée";
    scenarioDescription.textContent = "Vous partez d’un scénario préconfiguré et avez modifié sa population ou ses candidats.";
    scenarioAssumptions.textContent = "Les changements restent visibles dans les résultats; utilisez « Réinitialiser » pour retrouver le scénario de départ.";
    scenarioPhotoCredits.hidden = true;
    scenarioSource.hidden = true;
    return;
  }

  const scenario = getScenarioById(activeScenarioId);
  if (!scenario) return;
  scenarioCategory.textContent = scenario.category;
  scenarioDescription.textContent = scenario.description;
  scenarioAssumptions.textContent = scenario.assumptions;
  scenarioPhotoCredits.hidden = !scenario.photoCredits?.length;
  scenarioPhotoCredits.innerHTML = scenario.photoCredits?.length
    ? `Portraits : ${scenario.photoCredits.map(({ label, url }) =>
      `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`).join(" · ")}`
    : "";
  scenarioSource.hidden = !scenario.sourceUrl;
  if (scenario.sourceUrl) {
    scenarioSource.href = scenario.sourceUrl;
    scenarioSource.innerHTML = `${escapeHtml(scenario.sourceName)} · ${escapeHtml(scenario.sourceDate)} <span aria-hidden="true">↗</span>`;
  }
}

function renderCandidates() {
  candidateList.innerHTML = candidates.map((candidate, index) => `
    <div class="candidate-edit">
      <span class="candidate-dot" style="background:${candidateColor(candidate.id)}" aria-hidden="true"></span>
      <label>
        <span class="sr-only">Nom du candidat ${index + 1}</span>
        <input type="text" data-candidate-name="${candidate.id}" value="${escapeHtml(candidate.name)}" maxlength="32" aria-label="Nom du candidat ${index + 1}">
      </label>
      <button class="remove-button" type="button" data-remove-candidate="${candidate.id}" aria-label="Supprimer ${escapeHtml(candidate.name)}" ${candidates.length <= 3 ? "disabled" : ""}>×</button>
    </div>
  `).join("");
  addCandidateButton.disabled = candidates.length >= 6;
  addCandidateButton.setAttribute("aria-disabled", String(candidates.length >= 6));
  renderApprovalOptions();
}

function renderApprovalOptions() {
  const selected = Math.min(approvalCount, candidates.length);
  approvalCount = selected;
  approvalSelect.innerHTML = candidates.map((_, index) => `
    <option value="${index + 1}" ${selected === index + 1 ? "selected" : ""}>${index + 1}</option>
  `).join("");
}

function renderBlocs() {
  blocList.innerHTML = blocs.map((bloc, blocIndex) => {
    const expanded = expandedBlocIds.has(bloc.id);
    const rankOptions = (selectedRank) => candidates.map((_, index) => `
      <option value="${index + 1}" ${selectedRank === index + 1 ? "selected" : ""}>${index + 1}${index === 0 ? "er" : "e"}</option>
    `).join("");
    const gradeOptions = (selectedGrade) => GRADES.map(({ value, label }) => `
      <option value="${value}" ${selectedGrade === value ? "selected" : ""}>${label}</option>
    `).join("");
    const rows = candidates.map((candidate) => {
      const rank = bloc.ranking.indexOf(candidate.id) + 1;
      return `
        <tr>
          <td><span class="bloc-candidate"><i class="candidate-dot" style="background:${candidateColor(candidate.id)}" aria-hidden="true"></i><span data-candidate-label="${candidate.id}">${escapeHtml(candidateName(candidate.id))}</span></span></td>
          <td><label class="sr-only" for="rank-${bloc.id}-${candidate.id}">Rang de ${escapeHtml(candidateName(candidate.id))}, bloc ${blocIndex + 1}</label><select id="rank-${bloc.id}-${candidate.id}" data-rank-bloc="${bloc.id}" data-rank-candidate="${candidate.id}">${rankOptions(rank)}</select></td>
          <td><label class="sr-only" for="grade-${bloc.id}-${candidate.id}">Mention de ${escapeHtml(candidateName(candidate.id))}, bloc ${blocIndex + 1}</label><select id="grade-${bloc.id}-${candidate.id}" data-grade-bloc="${bloc.id}" data-grade-candidate="${candidate.id}">${gradeOptions(bloc.grades[candidate.id])}</select></td>
        </tr>
      `;
    }).join("");

    return `
      <article class="bloc-card">
        <div class="bloc-card-head">
          <label for="bloc-name-${bloc.id}"><input id="bloc-name-${bloc.id}" type="text" maxlength="36" value="${escapeHtml(bloc.name)}" data-bloc-name="${bloc.id}" aria-label="Nom du bloc ${blocIndex + 1}"></label>
          <label class="bloc-size" for="bloc-size-${bloc.id}"><input id="bloc-size-${bloc.id}" type="number" min="0" max="${VOTER_COUNT}" step="1" value="${bloc.size}" data-bloc-size="${bloc.id}" aria-label="Effectif du bloc ${blocIndex + 1}"><span>électeurs</span></label>
          <button class="result-toggle" type="button" data-toggle-bloc="${bloc.id}" data-bloc-label="${escapeHtml(bloc.name)}" aria-expanded="${expanded}" aria-controls="bloc-details-${bloc.id}" aria-label="${expanded ? "Plier" : "Déplier"} les préférences du bloc ${escapeHtml(bloc.name)}">
            <span class="result-toggle-arrow" aria-hidden="true"></span>
          </button>
          <button class="remove-button" type="button" data-remove-bloc="${bloc.id}" aria-label="Supprimer le bloc ${escapeHtml(bloc.name)}">×</button>
        </div>
        <div class="bloc-details" id="bloc-details-${bloc.id}" ${expanded ? "" : "hidden"}>
          <table class="bloc-table">
            <thead><tr><th scope="col">Candidat</th><th scope="col">Rang</th><th scope="col">Mention</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    `;
  }).join("");
}

function populationDot(bloc, index) {
  const firstChoice = bloc.ranking[0];
  const label = `${bloc.name} — ${candidateName(firstChoice)} — électeur ${index + 1}`;
  return `<span class="population-dot" style="--dot-color:${candidateColor(firstChoice)}" data-population-bloc="${bloc.id}" title="${escapeHtml(label)}" aria-hidden="true"></span>`;
}

function renderPopulation() {
  const dots = [];
  for (const bloc of blocs) {
    const size = Number.isInteger(bloc.size) && bloc.size > 0 ? bloc.size : 0;
    for (let index = 0; index < size && dots.length < VOTER_COUNT; index += 1) {
      dots.push(populationDot(bloc, index));
    }
  }
  while (dots.length < VOTER_COUNT) {
    dots.push(`<span class="population-dot is-empty" aria-hidden="true"></span>`);
  }
  populationGrid.innerHTML = dots.join("");
  populationGrid.setAttribute("aria-label", `Répartition visuelle de ${VOTER_COUNT} points représentant la population`);

  populationLegend.innerHTML = blocs.map((bloc) => {
    const firstChoice = bloc.ranking[0];
    const active = selectedPopulationBlocId === bloc.id;
    return `
      <button type="button" data-population-bloc="${bloc.id}" aria-pressed="${active}">
        <i style="background:${candidateColor(firstChoice)}"></i>
        <span>${escapeHtml(bloc.name)}</span>
        <b>${formatNumber(Number.isFinite(bloc.size) ? bloc.size : 0)}</b>
      </button>
    `;
  }).join("");

  if (!blocs.some(({ id }) => id === selectedPopulationBlocId)) {
    selectedPopulationBlocId = blocs[0]?.id ?? null;
  }
  renderPopulationInspector();
}

function renderPopulationInspector() {
  const bloc = blocs.find(({ id }) => id === selectedPopulationBlocId);
  if (!bloc) {
    populationInspector.innerHTML = `<p>Sélectionnez un bloc pour lire ses préférences.</p>`;
    return;
  }
  const ranking = bloc.ranking.map((id, index) => `
    <li><span>${index + 1}</span><b style="color:${candidateColor(id)}">${escapeHtml(candidateName(id))}</b><em>${escapeHtml(GRADES[bloc.grades[id]]?.label ?? "—")}</em></li>
  `).join("");
  populationInspector.innerHTML = `
    <span>Bloc sélectionné</span>
    <h3>${escapeHtml(bloc.name)}</h3>
    <p><strong>${formatNumber(Number.isFinite(bloc.size) ? bloc.size : 0)}</strong> électeurs</p>
    <ol>${ranking}</ol>
  `;
}

function selectPopulationBloc(id) {
  if (!blocs.some((bloc) => bloc.id === id)) return;
  selectedPopulationBlocId = id;
  populationLegend.querySelectorAll("[data-population-bloc]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.populationBloc === id));
  });
  renderPopulationInspector();
}

function renderScoreRows(rows, maximum = null) {
  const scores = rows.map(({ score }) => score);
  const maxScore = maximum ?? Math.max(...scores, 1);
  return `<div class="score-list">${rows
    .sort((a, b) => b.score - a.score)
    .map(({ id, score, displayScore }) => {
      const percentage = Math.max(0, Math.min(100, (score / maxScore) * 100));
      return `
        <div class="score-row">
          ${candidateAvatar(id, "score-letter", candidateName(id))}
          <span class="score-track" aria-hidden="true"><span class="score-bar" style="width:${percentage}%;background:${candidateColor(id)}"></span></span>
          <span class="score-value">${escapeHtml(displayScore ?? formatNumber(score))}</span>
        </div>
      `;
    }).join("")}</div>`;
}

function renderCountDistribution(rows, metricLabel) {
  const renderedRows = rows.map(({ id, count }) => {
    const percentage = (count / VOTER_COUNT) * 100;
    return `
      <div class="count-row">
        <div class="count-head">
          <span class="count-name">${candidateAvatar(id, "count-avatar", candidateName(id))}<b>${escapeHtml(candidateName(id))}</b></span>
          <span>${formatNumber(count)} · ${Math.round(percentage)} %</span>
        </div>
        <div class="count-track" role="img" aria-label="${escapeHtml(candidateName(id))} : ${Math.round(percentage)} % ${escapeHtml(metricLabel)}">
          <span class="count-filled" style="width:${percentage}%;background:${candidateColor(id)}"></span>
          <span class="count-rest"></span>
        </div>
      </div>
    `;
  }).join("");
  return `<div class="count-distribution">${renderedRows}</div>`;
}

function renderVoteCountDistribution(rows) {
  return renderCountDistribution(rows.map(({ id, score }) => ({ id, count: score })), "de voix");
}

function renderRoundDistribution(label, rows) {
  return `
    <div class="method-round">
      <span class="method-round-label">${escapeHtml(label)}</span>
      ${renderVoteCountDistribution(rows)}
    </div>
  `;
}

function renderTwoRoundDistribution({ firstRound, secondRound }) {
  const rounds = [renderRoundDistribution("Premier tour", firstRound)];
  if (secondRound) rounds.push(renderRoundDistribution("Second tour", secondRound));
  return `<div class="method-distribution">${rounds.join("")}</div>`;
}

function renderInstantRunoffDistribution(rounds) {
  return `
    <div class="method-distribution">
      ${rounds.map((round, index) => `
        <div class="method-round">
          <span class="method-round-label">Tour ${index + 1}</span>
          ${renderVoteCountDistribution(round.totals)}
          ${round.eliminated.length > 0
            ? `<p class="method-round-eliminated">Éliminé${round.eliminated.length > 1 ? "s" : ""} : ${round.eliminated.map((id) => escapeHtml(candidateName(id))).join(" · ")}</p>`
            : ""}
        </div>
      `).join("")}
    </div>
  `;
}

function renderApprovalDistribution(totals) {
  return renderCountDistribution(
    candidates.map(({ id }) => ({ id, count: totals[id] })),
    "approuvé",
  );
}

function renderBordaDistribution({ totals, rankCounts }) {
  const rows = candidates.map(({ id }) => {
    const segments = rankCounts[id].map((count, rank) =>
      `<span class="borda-segment" style="width:${(count / VOTER_COUNT) * 100}%;background:${rankColors[rank]}" title="${rank + 1}${rank === 0 ? "er" : "e"} : ${formatNumber(count)} voix"></span>`
    ).join("");
    return `
      <div class="borda-row">
        <div class="borda-head">
          <span class="borda-name">${candidateAvatar(id, "borda-avatar", candidateName(id))}<b>${escapeHtml(candidateName(id))}</b></span>
          <span>${formatNumber(totals[id])} pts</span>
        </div>
        <div class="borda-track" role="img" aria-label="${escapeHtml(candidateName(id))} : répartition des rangs">${segments}</div>
      </div>
    `;
  }).join("");
  const legend = candidates.map((_, rank) =>
    `<span><i style="background:${rankColors[rank]}"></i>${rank + 1}${rank === 0 ? "er" : "e"}</span>`
  ).join("");
  return `<div class="borda-distribution">${rows}<p class="borda-legend">${legend}</p></div>`;
}

function renderCondorcetMatrix(pairwise) {
  const header = candidates.map(({ id }) =>
    `<th scope="col"><span class="pairwise-candidate-name">${escapeHtml(candidateName(id))}</span></th>`
  ).join("");
  const rows = candidates.map(({ id }) => `
    <tr>
      <th scope="row"><span class="pairwise-candidate-name">${escapeHtml(candidateName(id))}</span></th>
      ${candidates.map(({ id: opponentId }) => {
        if (id === opponentId) return `<td class="pairwise-cell is-diagonal" aria-label="—">—</td>`;
        const votes = pairwise[id][opponentId];
        const percentage = Math.round((votes / VOTER_COUNT) * 100);
        const outcome = votes > VOTER_COUNT / 2 ? "is-win" : votes < VOTER_COUNT / 2 ? "is-loss" : "is-tie";
        return `<td class="pairwise-cell ${outcome}" aria-label="${escapeHtml(candidateName(id))} : ${percentage} % contre ${escapeHtml(candidateName(opponentId))}">${percentage}%</td>`;
      }).join("")}
    </tr>
  `).join("");
  return `
    <div class="pairwise-scroll">
      <table class="pairwise-table">
        <caption>Voix du candidat en ligne contre le candidat en colonne</caption>
        <thead><tr><th scope="col">Candidat</th>${header}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function renderWinner(winnerIds) {
  const names = winnerIds.map((id) => escapeHtml(candidateName(id))).join(" · ");
  const first = winnerIds[0];
  return `<div class="result-winner">${candidateAvatar(first, "winner-token")}<span><span class="winner-names">${names}</span> · ${winnerIds.length > 1 ? "ex æquo" : "vainqueur"}</span></div>`;
}

function renderMajorityJudgmentDistribution({ gradeCounts, medians }) {
  const gradeColors = ["#d95d53", "#e88a57", "#d9c46e", "#93c588", "#55ad72", "#268a63"];
  const rows = candidates.map(({ id }) => {
    const counts = gradeCounts[id];
    const total = counts.reduce((sum, count) => sum + count, 0);
    const median = medians[id];
    const segments = counts.map((count, grade) =>
      `<span class="majority-segment" style="width:${total > 0 ? (count / total) * 100 : 0}%;background:${gradeColors[grade]}"></span>`
    ).join("");
    return `
      <div class="majority-row">
        <div class="majority-row-head">
          <span>${escapeHtml(candidateName(id))}</span>
          <b>${escapeHtml(GRADES[median]?.label ?? "—")}</b>
        </div>
        <div class="majority-track" role="img" aria-label="${escapeHtml(candidateName(id))} : distribution des mentions, médiane ${escapeHtml(GRADES[median]?.label ?? "—")}">${segments}<span class="majority-marker" style="left:50%" aria-hidden="true"></span></div>
      </div>
    `;
  }).join("");

  return `
    <div class="majority-distribution">
      ${rows}
      <p class="majority-note"><span aria-hidden="true"></span> Trait à 50 %</p>
    </div>
  `;
}

function resultCard(title, subtitle, winners, rows, note = "", maximum = null, comparison = null, detailHtml = "", methodKey = "") {
  const comparisonHtml = comparison
    ? `<p class="result-comparison ${comparison.changed ? "is-changed" : "is-stable"}"><span>Avant :</span> ${escapeHtml(comparison.before)} <b>→</b> ${escapeHtml(comparison.after)}</p>`
    : "";
  const collapsed = collapsedResultMethods.has(methodKey);
  return `
    <article class="result-card ${comparison?.changed ? "has-change" : ""}">
      <div class="result-title">
        <h3>${title}</h3>
        <div class="result-title-meta">
          <span>${subtitle}</span>
          <button class="result-toggle" type="button" data-toggle-result="${methodKey}" data-result-label="${escapeHtml(title)}" aria-expanded="${!collapsed}" aria-controls="result-detail-${methodKey}" aria-label="${collapsed ? "Déplier" : "Plier"} la visualisation de ${escapeHtml(title)}">
            <span class="result-toggle-arrow" aria-hidden="true"></span>
          </button>
        </div>
      </div>
      ${renderWinner(winners)}
      <div class="result-detail" id="result-detail-${methodKey}" ${collapsed ? "hidden" : ""}>
        ${rows.length > 0 ? renderScoreRows(rows, maximum) : ""}
        ${detailHtml}
      </div>
      ${comparisonHtml}
      <p class="result-note">${note}</p>
    </article>
  `;
}

function winnerNames(winnerIds, candidateSet) {
  return winnerIds.map((id) => candidateSet.find((candidate) => candidate.id === id)?.name.trim() || "Sans nom");
}

function buildComparisonData(currentCounts) {
  if (!comparisonSnapshot) return null;
  const beforeCounts = countElectionMethods(
    comparisonSnapshot.candidates,
    comparisonSnapshot.blocs,
    comparisonSnapshot.approvalCount,
  );
  return Object.fromEntries(methodLabels.map(({ key, label }) => {
    const before = winnerNames(beforeCounts[key].winners, comparisonSnapshot.candidates).join(" · ");
    const after = winnerNames(currentCounts[key].winners, candidates).join(" · ");
    return [key, { label, before, after, changed: before !== after }];
  }));
}

function renderComparisonSummary(comparisonData) {
  if (!comparisonSnapshot) {
    comparisonBanner.hidden = true;
    comparisonSummary.innerHTML = "";
    return;
  }

  comparisonBanner.hidden = false;
  comparisonLabel.textContent = `${comparisonSnapshot.name} → ${currentScenarioName()}`;
  if (!comparisonData) {
    comparisonSummary.innerHTML = `<strong>Complétez la configuration pour comparer les résultats.</strong>`;
    return;
  }

  const changed = Object.values(comparisonData).filter(({ changed: hasChanged }) => hasChanged);
  if (changed.length === 0) {
    comparisonSummary.innerHTML = `<strong>Aucun vainqueur ne change.</strong><span>La variante conserve les mêmes issues pour les sept méthodes.</span>`;
    return;
  }
  comparisonSummary.innerHTML = `
    <strong>${changed.length} méthode${changed.length > 1 ? "s" : ""} changent</strong>
    <span>${changed.map(({ label }) => label).join(" · ")}</span>
  `;
}

function snapshotState() {
  return {
    candidates: clone(candidates),
    blocs: clone(blocs),
    approvalCount,
    name: currentScenarioName(),
  };
}

function toggleComparison() {
  if (!comparisonSnapshot) {
    const errors = validateProfile(candidates, blocs);
    if (errors.length > 0) {
      comparisonSummary.innerHTML = `<strong>Complétez la population avant de créer une comparaison.</strong>`;
      return;
    }
    comparisonSnapshot = snapshotState();
    compareToggleButton.textContent = "Arrêter la comparaison";
  } else {
    comparisonSnapshot = null;
    compareToggleButton.textContent = "Dupliquer pour comparer";
  }
  renderResults();
}

function renderResults() {
  const errors = validateProfile(candidates, blocs);
  const total = blocs.reduce((sum, bloc) => sum + (Number.isFinite(bloc.size) ? bloc.size : 0), 0);
  populationStatus.textContent = `${formatNumber(total)} / ${formatNumber(VOTER_COUNT)} électeurs`;
  populationStatus.classList.toggle("is-valid", total === VOTER_COUNT && errors.length === 0);
  validationMessage.textContent = errors.join(" ");

  if (errors.length > 0) {
    comparisonSummary.innerHTML = `<strong>Complétez la population pour afficher la comparaison.</strong>`;
    resultsElement.innerHTML = `<div class="results-empty">Complétez la population et les préférences pour afficher les résultats.</div>`;
    return;
  }

  const counts = countElectionMethods(candidates, blocs, approvalCount);
  const comparisonData = buildComparisonData(counts);
  renderComparisonSummary(comparisonData);
  const toRows = (totals) => candidates.map(({ id }) => ({ id, score: totals[id] }));
  const pluralityRows = toRows(counts.plurality.totals);
  const methodCards = [
    resultCard("Pluralité", "1er choix", counts.plurality.winners, [], "Voix de premier choix.", null, comparisonData?.plurality, renderVoteCountDistribution(pluralityRows), "plurality"),
    resultCard("Deux tours", counts.twoRound.secondRound ? "second tour" : "tour unique", counts.twoRound.winners, [], counts.twoRound.note, null, comparisonData?.twoRound, renderTwoRoundDistribution(counts.twoRound), "twoRound"),
    resultCard("Vote alternatif", "IRV", counts.instantRunoff.winners, [], `${counts.instantRunoff.rounds.length} tour${counts.instantRunoff.rounds.length > 1 ? "s" : ""} de décompte; transferts successifs.`, null, comparisonData?.instantRunoff, renderInstantRunoffDistribution(counts.instantRunoff.rounds), "instantRunoff"),
    resultCard("Approbation", `top ${approvalCount}`, counts.approval.winners, [], "Chaque bloc approuve ses N premiers.", null, comparisonData?.approval, renderApprovalDistribution(counts.approval.totals), "approval"),
    resultCard("Borda", "points", counts.borda.winners, [], "N − 1 points au 1er rang, puis 0 au dernier.", null, comparisonData?.borda, renderBordaDistribution(counts.borda), "borda"),
    resultCard("Condorcet", "Copeland", counts.condorcet.winners, [], counts.condorcet.condorcetWinners.length > 0 ? "Vainqueur de Condorcet : bat chacun en duel." : "Pas de vainqueur de Condorcet; Borda départage les scores de Copeland à égalité.", null, comparisonData?.condorcet, renderCondorcetMatrix(counts.condorcet.pairwise), "condorcet"),
    resultCard("Jugement majoritaire", "mention médiane", counts.majorityJudgment.winners, [], counts.majorityJudgment.tieBreakRounds > 0 ? `Médiane la plus basse en cas de nombre pair; départage en ${counts.majorityJudgment.tieBreakRounds} étape${counts.majorityJudgment.tieBreakRounds > 1 ? "s" : ""}.` : "La mention médiane la plus basse départage le nombre pair de bulletins.", null, comparisonData?.majorityJudgment, renderMajorityJudgmentDistribution(counts.majorityJudgment), "majorityJudgment"),
  ];
  resultsElement.innerHTML = methodCards.join("");
}

function refresh({ rebuild = false } = {}) {
  if (rebuild) {
    renderCandidates();
    renderBlocs();
  }
  renderScenarioPicker();
  renderScenarioDetails();
  renderPopulation();
  renderResults();
}

scenarioLoadButton.addEventListener("click", () => {
  if (scenarioSelect.value !== "custom") loadScenario(scenarioSelect.value);
});

scenarioResetButton.addEventListener("click", () => {
  loadScenario(activeScenarioId);
});

scenarioSelect.addEventListener("change", () => {
  const custom = scenarioSelect.value === "custom";
  scenarioLoadButton.disabled = custom;
  scenarioLoadButton.setAttribute("aria-disabled", String(custom));
});

compareToggleButton.addEventListener("click", toggleComparison);

document.querySelector("#add-candidate").addEventListener("click", () => {
  if (candidates.length >= 6) return;
  const id = `custom-c${nextCandidateId++}`;
  const name = `Candidat ${candidates.length + 1}`;
  candidates = [...candidates, { id, name }];
  blocs = blocs.map((bloc) => ({
    ...bloc,
    ranking: [...bloc.ranking, id],
    grades: { ...bloc.grades, [id]: 3 },
  }));
  markCustom();
  refresh({ rebuild: true });
});

document.querySelector("#add-bloc").addEventListener("click", () => {
  const id = `custom-b${nextBlocId++}`;
  blocs = [...blocs, {
    id,
    name: `Nouveau bloc ${blocs.length + 1}`,
    size: 0,
    ranking: candidates.map(({ id: candidateId }) => candidateId),
    grades: Object.fromEntries(candidates.map(({ id: candidateId }) => [candidateId, 3])),
  }];
  markCustom();
  refresh({ rebuild: true });
});

document.addEventListener("input", (event) => {
  const { target } = event;
  if (target.matches("[data-candidate-name]")) {
    const candidate = candidates.find(({ id }) => id === target.dataset.candidateName);
    if (candidate) candidate.name = target.value;
    markCustom();
    blocList.querySelectorAll(`[data-candidate-label="${target.dataset.candidateName}"]`).forEach((label) => {
      label.textContent = target.value.trim() || "Sans nom";
    });
    renderPopulation();
    renderResults();
  } else if (target.matches("[data-bloc-name]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.blocName);
    if (bloc) bloc.name = target.value;
    markCustom();
    renderPopulation();
    renderResults();
  } else if (target.matches("[data-bloc-size]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.blocSize);
    if (bloc) bloc.size = target.value.trim() === "" ? Number.NaN : Number(target.value);
    markCustom();
    renderPopulation();
    renderResults();
  }
});

document.addEventListener("change", (event) => {
  const { target } = event;
  if (target.matches("[data-rank-bloc]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.rankBloc);
    if (bloc) {
      const candidateId = target.dataset.rankCandidate;
      const newRank = Number(target.value) - 1;
      const oldRank = bloc.ranking.indexOf(candidateId);
      const otherCandidate = bloc.ranking[newRank];
      bloc.ranking[oldRank] = otherCandidate;
      bloc.ranking[newRank] = candidateId;
      blocList.querySelectorAll(`[data-rank-bloc="${bloc.id}"]`).forEach((select) => {
        select.value = String(bloc.ranking.indexOf(select.dataset.rankCandidate) + 1);
      });

      markCustom();
      renderPopulation();
      renderResults();
    }
  } else if (target.matches("[data-grade-bloc]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.gradeBloc);
    if (bloc) {
      bloc.grades[target.dataset.gradeCandidate] = Number(target.value);
      markCustom();
      renderPopulation();
      renderResults();
    }
  } else if (target.matches("#approval-threshold")) {
    approvalCount = Number(target.value);
    markCustom();
    renderResults();
  } else if (target.matches("[data-candidate-name]")) {
    renderCandidates();
    renderBlocs();
  }
});

document.addEventListener("click", (event) => {
  const toggleBloc = event.target.closest?.("[data-toggle-bloc]");
  if (toggleBloc) {
    const blocId = toggleBloc.dataset.toggleBloc;
    const details = document.querySelector(`#bloc-details-${blocId}`);
    if (!details) return;
    const expanded = toggleBloc.getAttribute("aria-expanded") === "true";
    if (expanded) expandedBlocIds.delete(blocId);
    else expandedBlocIds.add(blocId);
    toggleBloc.setAttribute("aria-expanded", String(!expanded));
    toggleBloc.setAttribute("aria-label", `${expanded ? "Déplier" : "Plier"} les préférences du bloc ${toggleBloc.dataset.blocLabel}`);
    details.hidden = expanded;
    return;
  }

  const toggleButton = event.target.closest?.("[data-toggle-result]");
  if (toggleButton) {
    const methodKey = toggleButton.dataset.toggleResult;
    const detail = document.querySelector(`#result-detail-${methodKey}`);
    if (!detail) return;
    const expanded = toggleButton.getAttribute("aria-expanded") === "true";
    if (expanded) collapsedResultMethods.add(methodKey);
    else collapsedResultMethods.delete(methodKey);
    toggleButton.setAttribute("aria-expanded", String(!expanded));
    toggleButton.setAttribute("aria-label", `${expanded ? "Déplier" : "Plier"} la visualisation de ${toggleButton.dataset.resultLabel}`);
    detail.hidden = expanded;
    return;
  }

  const populationTarget = event.target.closest("[data-population-bloc]");
  if (populationTarget) {
    selectPopulationBloc(populationTarget.dataset.populationBloc);
    return;
  }

  const removeCandidate = event.target.closest("[data-remove-candidate]");
  if (removeCandidate && candidates.length > 3) {
    const id = removeCandidate.dataset.removeCandidate;
    candidates = candidates.filter((candidate) => candidate.id !== id);
    blocs = blocs.map((bloc) => {
      const grades = { ...bloc.grades };
      delete grades[id];
      return {
        ...bloc,
        ranking: bloc.ranking.filter((candidateId) => candidateId !== id),
        grades,
      };
    });
    markCustom();
    refresh({ rebuild: true });
    return;
  }

  const removeBloc = event.target.closest("[data-remove-bloc]");
  if (removeBloc && blocs.length > 1) {
    blocs = blocs.filter((bloc) => bloc.id !== removeBloc.dataset.removeBloc);
    markCustom();
    refresh({ rebuild: true });
  }
});

loadScenario(activeScenarioId);
})();
