(() => {
const { GRADES, VOTER_COUNT, countElectionMethods, validateProfile } = window.Election;

const colors = ["#69bd90", "#eea36c", "#8ba6e2", "#c39be0", "#e7d16e", "#71cbd0"];
const initialCandidates = [
  { id: "c1", name: "Ana" },
  { id: "c2", name: "Bilal" },
  { id: "c3", name: "Chloé" },
];

let candidates = initialCandidates;
let nextCandidateId = 4;
let nextBlocId = 4;
let blocs = [
  { id: "b1", name: "Les convaincus d’Ana", size: 480, ranking: ["c1", "c2", "c3"], grades: { c1: 5, c2: 4, c3: 2 } },
  { id: "b2", name: "Les convaincus de Bilal", size: 280, ranking: ["c2", "c3", "c1"], grades: { c1: 3, c2: 4, c3: 5 } },
  { id: "b3", name: "Les convaincus de Chloé", size: 240, ranking: ["c3", "c1", "c2"], grades: { c1: 4, c2: 2, c3: 5 } },
];
let approvalCount = 2;

const candidateList = document.querySelector("#candidate-list");
const blocList = document.querySelector("#bloc-list");
const approvalSelect = document.querySelector("#approval-threshold");
const populationStatus = document.querySelector("#population-status");
const validationMessage = document.querySelector("#validation-message");
const resultsElement = document.querySelector("#results");
const addCandidateButton = document.querySelector("#add-candidate");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function candidateName(id) {
  return candidates.find((candidate) => candidate.id === id)?.name.trim() || "Sans nom";
}

function candidateColor(id) {
  return colors[candidates.findIndex((candidate) => candidate.id === id) % colors.length];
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
          <button class="remove-button" type="button" data-remove-bloc="${bloc.id}" aria-label="Supprimer le bloc ${escapeHtml(bloc.name)}">×</button>
        </div>
        <table class="bloc-table">
          <thead><tr><th scope="col">Candidat</th><th scope="col">Rang</th><th scope="col">Mention</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </article>
    `;
  }).join("");
}

function formatNumber(number) {
  return new Intl.NumberFormat("fr-FR").format(number);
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
          <span class="score-letter" style="color:${candidateColor(id)}">${escapeHtml(candidateName(id).slice(0, 1).toUpperCase())}</span>
          <span class="score-track" aria-hidden="true"><span class="score-bar" style="width:${percentage}%;background:${candidateColor(id)}"></span></span>
          <span class="score-value">${escapeHtml(displayScore ?? formatNumber(score))}</span>
        </div>
      `;
    }).join("")}</div>`;
}

function renderWinner(winnerIds) {
  const names = winnerIds.map((id) => escapeHtml(candidateName(id))).join(" · ");
  const first = winnerIds[0];
  return `<div class="result-winner"><span class="winner-token" style="background:${candidateColor(first)}">${escapeHtml(candidateName(first).slice(0, 1).toUpperCase())}</span><span><span class="winner-names">${names}</span> · ${winnerIds.length > 1 ? "ex æquo" : "vainqueur"}</span></div>`;
}

function resultCard(title, subtitle, winners, rows, note = "", maximum = null) {
  return `
    <article class="result-card">
      <div class="result-title"><h3>${title}</h3><span>${subtitle}</span></div>
      ${renderWinner(winners)}
      ${renderScoreRows(rows, maximum)}
      <p class="result-note">${note}</p>
    </article>
  `;
}

function renderResults() {
  const errors = validateProfile(candidates, blocs);
  const total = blocs.reduce((sum, bloc) => sum + (Number.isFinite(bloc.size) ? bloc.size : 0), 0);
  populationStatus.textContent = `${formatNumber(total)} / ${formatNumber(VOTER_COUNT)} électeurs`;
  populationStatus.classList.toggle("is-valid", total === VOTER_COUNT && errors.length === 0);
  validationMessage.textContent = errors.join(" ");

  if (errors.length > 0) {
    resultsElement.innerHTML = `<div class="results-empty">Complétez la population et les préférences pour afficher les résultats.</div>`;
    return;
  }

  const counts = countElectionMethods(candidates, blocs, approvalCount);
  const toRows = (totals) => candidates.map(({ id }) => ({ id, score: totals[id] }));
  const methodCards = [
    resultCard("Pluralité", "1er choix", counts.plurality.winners, toRows(counts.plurality.totals), "Voix de premier choix."),
    resultCard("Deux tours", counts.twoRound.secondRound ? "second tour" : "tour unique", counts.twoRound.winners, counts.twoRound.secondRound ?? counts.twoRound.firstRound, counts.twoRound.note),
    resultCard("Vote alternatif", "IRV", counts.instantRunoff.winners, counts.instantRunoff.rounds.at(-1).totals, `${counts.instantRunoff.rounds.length} tour${counts.instantRunoff.rounds.length > 1 ? "s" : ""} de décompte; transferts successifs.`),
    resultCard("Approbation", `top ${approvalCount}`, counts.approval.winners, toRows(counts.approval.totals), "Chaque bloc approuve ses N premiers."),
    resultCard("Borda", "points", counts.borda.winners, toRows(counts.borda.totals), "N − 1 points au 1er rang, puis 0 au dernier."),
    resultCard("Condorcet", "Copeland", counts.condorcet.winners, toRows(counts.condorcet.copeland), counts.condorcet.condorcetWinners.length > 0 ? "Vainqueur de Condorcet : bat chacun en duel." : "Pas de vainqueur de Condorcet; Borda départage les scores de Copeland à égalité."),
    resultCard("Jugement majoritaire", "mention médiane", counts.majorityJudgment.winners, candidates.map(({ id }) => ({ id, score: counts.majorityJudgment.medians[id], displayScore: GRADES[counts.majorityJudgment.medians[id]]?.label ?? "—" })), counts.majorityJudgment.tieBreakRounds > 0 ? `Médiane la plus basse en cas de nombre pair; départage en ${counts.majorityJudgment.tieBreakRounds} étape${counts.majorityJudgment.tieBreakRounds > 1 ? "s" : ""}.` : "La mention médiane la plus basse départage le nombre pair de bulletins.", GRADES.length - 1),
  ];
  resultsElement.innerHTML = methodCards.join("");
}

function refresh({ rebuild = false } = {}) {
  if (rebuild) {
    renderCandidates();
    renderBlocs();
  }
  renderResults();
}

document.querySelector("#add-candidate").addEventListener("click", () => {
  if (candidates.length >= 6) return;
  const id = `c${nextCandidateId++}`;
  const name = `Candidat ${candidates.length + 1}`;
  candidates = [...candidates, { id, name }];
  blocs = blocs.map((bloc) => ({
    ...bloc,
    ranking: [...bloc.ranking, id],
    grades: { ...bloc.grades, [id]: 3 },
  }));
  refresh({ rebuild: true });
});

document.querySelector("#add-bloc").addEventListener("click", () => {
  const id = `b${nextBlocId++}`;
  blocs = [...blocs, {
    id,
    name: `Nouveau bloc ${blocs.length + 1}`,
    size: 0,
    ranking: candidates.map(({ id: candidateId }) => candidateId),
    grades: Object.fromEntries(candidates.map(({ id: candidateId }) => [candidateId, 3])),
  }];
  refresh({ rebuild: true });
});

document.addEventListener("input", (event) => {
  const { target } = event;
  if (target.matches("[data-candidate-name]")) {
    const candidate = candidates.find(({ id }) => id === target.dataset.candidateName);
    if (candidate) candidate.name = target.value;
    blocList.querySelectorAll(`[data-candidate-label="${target.dataset.candidateName}"]`).forEach((label) => {
      label.textContent = target.value.trim() || "Sans nom";
    });
    renderResults();
  } else if (target.matches("[data-bloc-name]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.blocName);
    if (bloc) bloc.name = target.value;
    renderResults();
  } else if (target.matches("[data-bloc-size]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.blocSize);
    if (bloc) bloc.size = target.value.trim() === "" ? Number.NaN : Number(target.value);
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
      renderResults();
    }
  } else if (target.matches("[data-grade-bloc]")) {
    const bloc = blocs.find(({ id }) => id === target.dataset.gradeBloc);
    if (bloc) {
      bloc.grades[target.dataset.gradeCandidate] = Number(target.value);
      renderResults();
    }
  } else if (target.matches("#approval-threshold")) {
    approvalCount = Number(target.value);
    renderResults();
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-candidate-name]")) {
    renderCandidates();
    renderBlocs();
  }
});

document.addEventListener("click", (event) => {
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
    refresh({ rebuild: true });
    return;
  }

  const removeBloc = event.target.closest("[data-remove-bloc]");
  if (removeBloc && blocs.length > 1) {
    blocs = blocs.filter((bloc) => bloc.id !== removeBloc.dataset.removeBloc);
    refresh({ rebuild: true });
  }
});

refresh({ rebuild: true });
})();
