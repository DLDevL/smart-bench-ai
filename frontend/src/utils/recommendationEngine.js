const WEIGHTS = {
  recentForm: 0.3,
  overallStats: 0.25,
  consistency: 0.2,
  roleImpact: 0.15,
  fitness: 0.1,
};

const ROLE_COMPATIBILITY = {
  Batter: ["Batter", "Wicket-Keeper"],
  Bowler: ["Bowler"],
  "All-Rounder": ["All-Rounder"],
  "Wicket-Keeper": ["Wicket-Keeper", "Batter"],
};

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const normalise = (value, min, max) => (max === min ? 50 : clamp(((value - min) / (max - min)) * 100));
const average = (values = []) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);

export function getPlayingPlayers(match) {
  return match.playingXI.filter((player) => player.inSquad === "playing");
}

export function getBenchPlayers(match) {
  return match.playingXI.filter((player) => player.inSquad === "bench");
}

export function getOverseasCount(players) {
  return players.filter((player) => player.isOverseas).length;
}

export function rolesCompatible(playing, bench) {
  return (ROLE_COMPATIBILITY[playing.role] || [playing.role]).includes(bench.role);
}

export function calcRecentFormScore(player) {
  const runTrend = [...(player.recentForm || []), player.currentMatch?.runs || 0];
  const wicketTrend = [...(player.recentWickets || []), player.currentMatch?.wickets || 0];
  const avgRuns = average(runTrend);
  const avgWickets = average(wicketTrend);

  if (player.role === "Bowler") {
    const wicketScore = normalise(avgWickets, 0, 3.2);
    const economy = player.currentMatch?.overs ? player.currentMatch.runsConceded / player.currentMatch.overs : player.stats.economy;
    const economyScore = normalise(12 - economy, 0, 8);
    return wicketScore * 0.72 + economyScore * 0.28;
  }

  if (player.role === "All-Rounder") {
    return normalise(avgRuns, 8, 55) * 0.55 + normalise(avgWickets, 0, 2.2) * 0.45;
  }

  return normalise(avgRuns, 5, 65);
}

export function calcOverallStatsScore(player) {
  const { battingAvg, strikeRate, wickets, economy } = player.stats;

  if (player.role === "Bowler") {
    return normalise(wickets, 0, 180) * 0.58 + normalise(12 - economy, 0, 6) * 0.42;
  }

  if (player.role === "All-Rounder") {
    const batting = normalise(battingAvg, 12, 45) * 0.32 + normalise(strikeRate, 105, 180) * 0.24;
    const bowling = normalise(wickets, 0, 120) * 0.26 + normalise(12 - economy, 0, 6) * 0.18;
    return batting + bowling;
  }

  if (player.role === "Wicket-Keeper") {
    return normalise(battingAvg, 15, 48) * 0.42 + normalise(strikeRate, 110, 180) * 0.38 + normalise(player.stats.catches, 0, 150) * 0.2;
  }

  return normalise(battingAvg, 15, 45) * 0.48 + normalise(strikeRate, 110, 180) * 0.52;
}

export function calcRoleImpactScore(player) {
  const current = player.currentMatch || {};
  const currentStrikeRate = current.balls ? (current.runs / current.balls) * 100 : player.stats.strikeRate;

  if (player.role === "Bowler") {
    const economy = current.overs ? current.runsConceded / current.overs : player.stats.economy;
    return normalise(current.wickets || average(player.recentWickets), 0, 4) * 0.62 + normalise(12 - economy, 0, 7) * 0.38;
  }

  if (player.role === "All-Rounder") {
    return normalise(current.runs || average(player.recentForm), 5, 55) * 0.45 +
      normalise(current.wickets || average(player.recentWickets), 0, 3) * 0.4 +
      normalise(currentStrikeRate, 95, 185) * 0.15;
  }

  if (player.role === "Wicket-Keeper") {
    return normalise(current.runs || average(player.recentForm), 5, 60) * 0.68 +
      normalise(currentStrikeRate, 95, 185) * 0.22 +
      normalise(player.stats.catches, 0, 150) * 0.1;
  }

  return normalise(current.runs || average(player.recentForm), 5, 65) * 0.65 + normalise(currentStrikeRate, 95, 190) * 0.35;
}

export function calcPlayerScore(player) {
  const recentForm = calcRecentFormScore(player);
  const overallStats = calcOverallStatsScore(player);
  const consistency = player.consistencyScore;
  const roleImpact = calcRoleImpactScore(player);
  const fitness = player.fitnessScore;

  const total =
    recentForm * WEIGHTS.recentForm +
    overallStats * WEIGHTS.overallStats +
    consistency * WEIGHTS.consistency +
    roleImpact * WEIGHTS.roleImpact +
    fitness * WEIGHTS.fitness;

  return {
    total: Math.round(total * 10) / 10,
    breakdown: {
      recentForm: Math.round(recentForm),
      overallStats: Math.round(overallStats),
      consistency,
      roleImpact: Math.round(roleImpact),
      fitness,
    },
  };
}

export function isBadForm(player) {
  const recentAverage = average(player.recentForm || []);
  const currentRuns = player.currentMatch?.runs || 0;
  const currentWickets = player.currentMatch?.wickets || 0;

  if (player.role === "Bowler") {
    return average(player.recentWickets || []) < 1.25 && currentWickets === 0;
  }

  if (player.role === "All-Rounder") {
    return recentAverage < 24 && average(player.recentWickets || []) < 0.8 && currentRuns < 18 && currentWickets === 0;
  }

  return recentAverage < 24 && currentRuns < 20;
}

export function wouldRespectOverseasLimit(playingPlayers, outgoing, incoming, maxOverseas = 4) {
  const sameTeamPlaying = playingPlayers.filter((player) => player.team === outgoing.team);
  const afterSwap = sameTeamPlaying.map((player) => (player.id === outgoing.id ? incoming : player));
  return getOverseasCount(afterSwap) <= maxOverseas;
}

export function getRecommendation(playingPlayers, benchPlayers, options = {}) {
  const maxOverseas = options.maxOverseas || 4;
  const xiScored = playingPlayers.map((player) => ({ ...player, scoreData: calcPlayerScore(player), badForm: isBadForm(player) }));
  const benchScored = benchPlayers.map((player) => ({ ...player, scoreData: calcPlayerScore(player), badForm: isBadForm(player) }));

  const sortedWeakLinks = [...xiScored].sort((a, b) => {
    if (a.badForm !== b.badForm) return a.badForm ? -1 : 1;
    return a.scoreData.total - b.scoreData.total;
  });

  for (const weak of sortedWeakLinks) {
    const candidates = benchScored
      .filter((candidate) => candidate.team === weak.team)
      .filter((candidate) => rolesCompatible(weak, candidate))
      .filter((candidate) => wouldRespectOverseasLimit(playingPlayers, weak, candidate, maxOverseas))
      .filter((candidate) => candidate.scoreData.total > weak.scoreData.total || weak.badForm)
      .sort((a, b) => b.scoreData.total - a.scoreData.total);

    if (candidates.length) {
      const replacement = candidates[0];
      return {
        bench: weak,
        replace: replacement,
        explanation: buildExplanation(weak, replacement, playingPlayers, maxOverseas),
        allXIScores: xiScored.sort((a, b) => b.scoreData.total - a.scoreData.total),
        allBenchScores: benchScored.sort((a, b) => b.scoreData.total - a.scoreData.total),
      };
    }
  }

  return null;
}

function buildExplanation(weak, replacement, playingPlayers, maxOverseas) {
  const weakRecent = average(weak.recentForm).toFixed(1);
  const replacementRecent = average(replacement.recentForm).toFixed(1);
  const roleText = weak.role === replacement.role ? weak.role.toLowerCase() : `${weak.role.toLowerCase()} to ${replacement.role.toLowerCase()}`;
  const overseasAfter = getOverseasCount(
    playingPlayers
      .filter((player) => player.team === weak.team)
      .map((player) => (player.id === weak.id ? replacement : player))
  );

  return `${weak.name} is the bench candidate because the current match output and last four games are both trending low: ${weakRecent} average recent runs and a ${weak.scoreData.total}/100 score. ${replacement.name} is the best same-team ${roleText} option on the bench with ${replacementRecent} recent average, stronger consistency (${replacement.consistencyScore} vs ${weak.consistencyScore}), and a ${replacement.scoreData.total}/100 score. The swap also keeps the overseas count at ${overseasAfter}/${maxOverseas}.`;
}
