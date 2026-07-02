import { Link, useParams } from "react-router-dom";
import { getMatchById } from "../data/players";
import { calcPlayerScore, getBenchPlayers, getOverseasCount, getPlayingPlayers, getRecommendation } from "../utils/recommendationEngine";

const ScoreBar = ({ label, val, color }) => (
  <div>
    <div className="mb-1 flex justify-between text-xs">
      <span className="text-slate-400">{label}</span>
      <span className="font-bold text-white">{val}</span>
    </div>
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full" style={{ width: `${val}%`, background: color }} />
    </div>
  </div>
);

const MiniPlayer = ({ player, tone }) => {
  const score = calcPlayerScore(player);
  const accent = tone === "danger" ? "#fb7185" : "#34d399";

  return (
    <div className={`rounded-2xl border p-6 text-center ${tone === "danger" ? "border-rose-400/25 bg-rose-500/10" : "border-emerald-400/25 bg-emerald-400/10"}`}>
      <p className="mb-4 text-xs font-black uppercase tracking-[0.2em]" style={{ color: accent }}>
        {tone === "danger" ? "Bench this player" : "Bring in"}
      </p>
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-black text-slate-950" style={{ background: player.color }}>
        {player.avatar}
      </div>
      <h3 className="text-2xl font-black text-white">{player.name}</h3>
      <p className="mt-1 text-sm text-slate-400">{player.team} - {player.role}</p>
      <div className="mt-5 text-5xl font-black" style={{ color: accent }}>{score.total}</div>
      <p className="text-xs text-slate-500">composite score</p>
      <div className="mt-5 space-y-3 text-left">
        <ScoreBar label="Recent form" val={score.breakdown.recentForm} color={accent} />
        <ScoreBar label="Overall stats" val={score.breakdown.overallStats} color={accent} />
        <ScoreBar label="Role impact" val={score.breakdown.roleImpact} color={accent} />
        <ScoreBar label="Fitness" val={score.breakdown.fitness} color={accent} />
      </div>
    </div>
  );
};

export default function RecommendationPage() {
  const { matchId } = useParams();
  const match = getMatchById(matchId);
  const playingPlayers = getPlayingPlayers(match);
  const benchPlayers = getBenchPlayers(match);
  const maxOverseas = match.series === "Indian Premier League 2026" ? 4 : 99;
  const result = getRecommendation(playingPlayers, benchPlayers, { maxOverseas });

  if (!result) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 pt-32 text-center text-slate-400">
        No safe recommendation is possible for this match without breaking role balance or the overseas-player rule.
      </div>
    );
  }

  const { bench, replace, explanation, allXIScores, allBenchScores } = result;
  const afterSwap = playingPlayers
    .filter((player) => player.team === bench.team)
    .map((player) => (player.id === bench.id ? replace : player));

  return (
    <div className="min-h-screen bg-slate-950 px-4 pb-16 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-emerald-300">AI bench room</p>
          <h1 className="mt-2 text-4xl font-black">Smart Bench Pick: {match.shortTitle}</h1>
          <p className="mt-2 text-slate-400">{match.requiredBalance}</p>
        </div>

        <div className="mb-8 rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-5 shadow-2xl shadow-emerald-950/20 md:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_0.55fr_1fr]">
            <MiniPlayer player={bench} tone="danger" />
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl font-black">
                VS
              </div>
              <p className="text-sm font-bold text-slate-300">Role match</p>
              <p className="mt-1 text-xs text-slate-500">{bench.role} replaced by {replace.role}</p>
              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Overseas after swap</p>
                <p className="mt-2 text-3xl font-black text-white">{maxOverseas === 4 ? `${getOverseasCount(afterSwap)}/4` : "N/A"}</p>
              </div>
            </div>
            <MiniPlayer player={replace} tone="success" />
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-sm font-black text-slate-950">AI</div>
            <h2 className="text-xl font-black">Why this recommendation?</h2>
          </div>
          <p className="leading-7 text-slate-300">{explanation}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ScoreList title="Playing 12 ranking" players={allXIScores} focusId={bench.id} tone="danger" />
          <ScoreList title="Bench ranking" players={allBenchScores} focusId={replace.id} tone="success" />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to={`/dashboard/${match.id}`} className="rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-center font-bold text-white transition hover:bg-white/20">
            Back to dashboard
          </Link>
          <Link to={`/compare/${match.id}`} className="rounded-xl bg-emerald-400 px-5 py-3 text-center font-black text-slate-950 transition hover:bg-emerald-300">
            Compare players
          </Link>
        </div>
      </div>
    </div>
  );
}

function ScoreList({ title, players, focusId, tone }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <h3 className="mb-4 text-lg font-black">{title}</h3>
      <div className="space-y-3">
        {players.map((player, index) => (
          <div key={player.id} className={`flex items-center gap-3 rounded-xl p-3 ${player.id === focusId ? (tone === "danger" ? "bg-rose-500/10" : "bg-emerald-400/10") : "bg-slate-950/30"}`}>
            <span className="w-6 text-sm font-bold text-slate-500">{index + 1}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-black text-slate-950" style={{ background: player.color }}>{player.avatar}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{player.name}</p>
              <p className="truncate text-xs text-slate-500">{player.team} - {player.role}</p>
            </div>
            <span className="text-xl font-black text-white">{player.scoreData.total}</span>
          </div>
        ))}
      </div>
    </div>
  );
}


