const VOTER_COUNT = 1000;

const GRADES = [
  { value: 0, label: "À rejeter" },
  { value: 1, label: "Insuffisant" },
  { value: 2, label: "Passable" },
  { value: 3, label: "Assez bien" },
  { value: 4, label: "Bien" },
  { value: 5, label: "Très bien" },
];

function validateProfile(candidates, blocs) {
  const errors = [];
  if (candidates.length < 3 || candidates.length > 6) {
    errors.push("Il faut entre 3 et 6 candidats.");
  }

  const normalizedNames = candidates.map(({ name }) => name.trim().toLocaleLowerCase("fr"));
  if (normalizedNames.some((name) => !name)) {
    errors.push("Donnez un nom à chaque candidat.");
  }
  if (new Set(normalizedNames).size !== normalizedNames.length) {
    errors.push("Chaque candidat doit avoir un nom distinct.");
  }

  if (blocs.length === 0) {
    errors.push("Ajoutez au moins un bloc d’électeurs.");
  }

  let total = 0;
  for (const [index, bloc] of blocs.entries()) {
    if (!Number.isInteger(bloc.size) || bloc.size < 0) {
      errors.push(`L’effectif du bloc ${index + 1} doit être un entier positif ou nul.`);
    } else {
      total += bloc.size;
    }

    const ranking = bloc.ranking;
    if (
      ranking.length !== candidates.length ||
      new Set(ranking).size !== candidates.length ||
      candidates.some(({ id }) => !ranking.includes(id))
    ) {
      errors.push(`Le bloc ${index + 1} doit classer chaque candidat une seule fois.`);
    }

    if (candidates.some(({ id }) => !Number.isInteger(bloc.grades[id]) || bloc.grades[id] < 0 || bloc.grades[id] >= GRADES.length)) {
      errors.push(`Le bloc ${index + 1} doit attribuer une mention à chaque candidat.`);
    }
  }
  if (total !== VOTER_COUNT) {
    errors.push(`Les effectifs doivent totaliser ${VOTER_COUNT} électeurs (actuellement ${total}).`);
  }

  return errors;
}

function sumFirstChoices(candidates, blocs) {
  const totals = Object.fromEntries(candidates.map(({ id }) => [id, 0]));
  for (const bloc of blocs) {
    totals[bloc.ranking[0]] += bloc.size;
  }
  return totals;
}

function getWinners(totals, candidateIds) {
  const highest = Math.max(...candidateIds.map((id) => totals[id]));
  return candidateIds.filter((id) => totals[id] === highest);
}

function scoreRows(totals, candidateIds) {
  return candidateIds.map((id) => ({ id, score: totals[id] }));
}

function countTwoRound(candidates, blocs, firstRound) {
  const candidateIds = candidates.map(({ id }) => id);
  const firstWinner = candidateIds.find((id) => firstRound[id] > VOTER_COUNT / 2);
  if (firstWinner) {
    return {
      winners: [firstWinner],
      firstRound: scoreRows(firstRound, candidateIds),
      secondRound: null,
      finalists: [],
      note: "Élu dès le premier tour à la majorité absolue.",
    };
  }

  const sortedVotes = [...candidateIds].map((id) => firstRound[id]).sort((a, b) => b - a);
  const qualificationCutoff = sortedVotes[Math.min(1, sortedVotes.length - 1)];
  const finalists = candidateIds.filter((id) => firstRound[id] >= qualificationCutoff);
  const secondRound = Object.fromEntries(finalists.map((id) => [id, 0]));

  for (const bloc of blocs) {
    const preferredFinalist = bloc.ranking.find((id) => finalists.includes(id));
    secondRound[preferredFinalist] += bloc.size;
  }

  return {
    winners: getWinners(secondRound, finalists),
    firstRound: scoreRows(firstRound, candidateIds),
    secondRound: scoreRows(secondRound, finalists),
    finalists,
    note: finalists.length > 2
      ? "Plus de deux candidats sont à égalité au seuil de qualification; tous avancent."
      : "Second tour calculé selon le premier choix restant de chaque bloc.",
  };
}

function countInstantRunoff(candidates, blocs) {
  let remaining = candidates.map(({ id }) => id);
  const rounds = [];
  let winners = [];

  while (remaining.length > 0) {
    const totals = Object.fromEntries(remaining.map((id) => [id, 0]));
    for (const bloc of blocs) {
      const currentChoice = bloc.ranking.find((id) => remaining.includes(id));
      totals[currentChoice] += bloc.size;
    }

    const round = { totals: scoreRows(totals, remaining), eliminated: [] };
    rounds.push(round);
    if (remaining.length === 1 || Math.max(...remaining.map((id) => totals[id])) > VOTER_COUNT / 2) {
      winners = getWinners(totals, remaining);
      break;
    }

    const lowest = Math.min(...remaining.map((id) => totals[id]));
    const eliminated = remaining.filter((id) => totals[id] === lowest);
    if (eliminated.length === remaining.length) {
      winners = [...remaining];
      break;
    }
    round.eliminated = eliminated;
    remaining = remaining.filter((id) => !eliminated.includes(id));
  }

  return { winners, rounds };
}

function countApproval(candidates, blocs, approvalCount) {
  const totals = Object.fromEntries(candidates.map(({ id }) => [id, 0]));
  for (const bloc of blocs) {
    for (const id of bloc.ranking.slice(0, approvalCount)) {
      totals[id] += bloc.size;
    }
  }
  return { winners: getWinners(totals, candidates.map(({ id }) => id)), totals };
}

function countBorda(candidates, blocs) {
  const totals = Object.fromEntries(candidates.map(({ id }) => [id, 0]));
  const rankCounts = Object.fromEntries(
    candidates.map(({ id }) => [id, Array.from({ length: candidates.length }, () => 0)]),
  );
  const lastPlaceScore = candidates.length - 1;
  for (const bloc of blocs) {
    bloc.ranking.forEach((id, rank) => {
      totals[id] += (lastPlaceScore - rank) * bloc.size;
      rankCounts[id][rank] += bloc.size;
    });
  }
  return { totals, rankCounts };
}

function countCondorcet(candidates, blocs, bordaTotals) {
  const candidateIds = candidates.map(({ id }) => id);
  const pairwise = Object.fromEntries(candidateIds.map((id) => [id, {}]));
  const copeland = Object.fromEntries(candidateIds.map((id) => [id, 0]));

  for (let first = 0; first < candidateIds.length; first += 1) {
    for (let second = first + 1; second < candidateIds.length; second += 1) {
      const firstId = candidateIds[first];
      const secondId = candidateIds[second];
      let firstVotes = 0;
      let secondVotes = 0;
      for (const bloc of blocs) {
        const firstRank = bloc.ranking.indexOf(firstId);
        const secondRank = bloc.ranking.indexOf(secondId);
        if (firstRank < secondRank) firstVotes += bloc.size;
        else secondVotes += bloc.size;
      }

      pairwise[firstId][secondId] = firstVotes;
      pairwise[secondId][firstId] = secondVotes;
      if (firstVotes > secondVotes) copeland[firstId] += 1;
      else if (secondVotes > firstVotes) copeland[secondId] += 1;
      else {
        copeland[firstId] += 0.5;
        copeland[secondId] += 0.5;
      }
    }
  }

  const condorcetWinners = candidateIds.filter((id) =>
    candidateIds.every((opponent) => id === opponent || pairwise[id][opponent] > pairwise[opponent][id]),
  );
  const highestCopeland = Math.max(...candidateIds.map((id) => copeland[id]));
  let finalists = candidateIds.filter((id) => copeland[id] === highestCopeland);
  if (finalists.length > 1) {
    const highestBorda = Math.max(...finalists.map((id) => bordaTotals[id]));
    finalists = finalists.filter((id) => bordaTotals[id] === highestBorda);
  }

  return {
    winners: condorcetWinners.length > 0 ? condorcetWinners : finalists,
    condorcetWinners,
    pairwise,
    copeland,
    bordaTotals,
  };
}

function countMajorityJudgment(candidates, blocs) {
  const originalCounts = Object.fromEntries(
    candidates.map(({ id }) => [id, Array.from({ length: GRADES.length }, () => 0)]),
  );
  for (const bloc of blocs) {
    for (const candidate of candidates) {
      originalCounts[candidate.id][bloc.grades[candidate.id]] += bloc.size;
    }
  }
  const medianFromCounts = (counts) => {
    const total = counts.reduce((sum, count) => sum + count, 0);
    if (total === 0) return null;
    const medianIndex = Math.floor((total - 1) / 2);
    let cumulative = 0;
    for (let grade = 0; grade < counts.length; grade += 1) {
      cumulative += counts[grade];
      if (cumulative > medianIndex) return grade;
    }
    return null;
  };
  const medians = Object.fromEntries(
    candidates.map(({ id }) => [id, medianFromCounts(originalCounts[id])]),
  );
  const highestMedian = Math.max(...Object.values(medians));
  let finalists = candidates.filter(({ id }) => medians[id] === highestMedian).map(({ id }) => id);
  const countsForTieBreak = Object.fromEntries(
    finalists.map((id) => [id, [...originalCounts[id]]]),
  );
  let tieBreakRounds = 0;

  while (finalists.length > 1) {
    tieBreakRounds += 1;
    for (const id of finalists) {
      const median = medianFromCounts(countsForTieBreak[id]);
      if (median === null) continue;
      countsForTieBreak[id][median] -= 1;
    }
    const nextMedians = Object.fromEntries(
      finalists.map((id) => [id, medianFromCounts(countsForTieBreak[id])]),
    );
    const remainingMedians = Object.values(nextMedians).filter((value) => value !== null);
    if (remainingMedians.length === 0) break;
    const nextHighest = Math.max(...remainingMedians);
    const nextFinalists = finalists.filter((id) => nextMedians[id] === nextHighest);
    if (nextFinalists.length === finalists.length) break;
    finalists = nextFinalists;
  }

  return { winners: finalists, medians, tieBreakRounds, gradeCounts: originalCounts };
}

function countElectionMethods(candidates, blocs, approvalCount = 2) {
  const errors = validateProfile(candidates, blocs);
  if (errors.length > 0) {
    throw new Error(errors.join(" "));
  }
  if (!Number.isInteger(approvalCount) || approvalCount < 1 || approvalCount > candidates.length) {
    throw new RangeError("Le seuil d’approbation doit être compris entre 1 et le nombre de candidats.");
  }

  const firstRound = sumFirstChoices(candidates, blocs);
  const borda = countBorda(candidates, blocs);
  const bordaTotals = borda.totals;
  return {
    plurality: {
      winners: getWinners(firstRound, candidates.map(({ id }) => id)),
      totals: firstRound,
    },
    twoRound: countTwoRound(candidates, blocs, firstRound),
    instantRunoff: countInstantRunoff(candidates, blocs),
    approval: countApproval(candidates, blocs, approvalCount),
    borda: {
      winners: getWinners(bordaTotals, candidates.map(({ id }) => id)),
      totals: bordaTotals,
      rankCounts: borda.rankCounts,
    },
    condorcet: countCondorcet(candidates, blocs, bordaTotals),
    majorityJudgment: countMajorityJudgment(candidates, blocs),
  };
}

const Election = { GRADES, VOTER_COUNT, countElectionMethods, validateProfile };
if (typeof module !== "undefined" && module.exports) {
  module.exports = Election;
} else {
  globalThis.Election = Election;
}
