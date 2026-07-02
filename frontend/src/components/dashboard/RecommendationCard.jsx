import { generateExplanation } from "../../utils/recommendationEngine";

export default function RecommendationCard({ recommendation }) {
  const { benchPlayer, replacement, scoreDiff, shouldRecommend } = recommendation;

  if (!shouldRecommend) {
    return (
      <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-8 text-center">
        <div className="text-4xl mb-3">✅</div>
        <h3 className="text-white font-bold text-lg mb-2">Team is Balanced</h3>
        <p className="text-gray-400 text-sm">
          The performance gap between playing XI and bench players is minimal.
          No changes are currently recommended.
        </p>
      </div>
    );
  }

  const explanation = generateExplanation(benchPlayer, replacement);

  return (
    <div className="rounded-2xl border border-[#00d4ff]/20 bg-[#00d4ff]/[0.03] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#00d4ff]/10 flex items-center justify-center">
            <span className="text-lg">🤖</span>
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">AI Recommendation</h3>
            <p className="text-gray-500 text-xs">Based on weighted performance analysis</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/20">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" />
          <span className="text-[#00d4ff] text-xs font-medium">+{scoreDiff} pts gap</span>
        </div>
      </div>

      {/* Swap visual */}
      <div className="px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Player to bench */}
          <div className="flex-1 text-center">
            <div className="inline-flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-black text-lg font-display mb-3">
                {benchPlayer.avatar}
              </div>
              <div className="text-white font-bold">{benchPlayer.name}</div>
              <div className="text-gray-500 text-xs mt-0.5">{benchPlayer.role}</div>
              <div className="mt-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                BENCH
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
              <svg viewBox="0 0 24 24" className="w-5 h-5 rotate-90 sm:rotate-0" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 16L12 21L17 16M7 8L12 3L17 8M12 3V21" />
              </svg>
            </div>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest hidden sm:block">Replace</span>
          </div>

          {/* Replacement */}
          <div className="flex-1 text-center">
            <div className="inline-flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 font-black text-lg font-display mb-3">
                {replacement.avatar}
              </div>
              <div className="text-white font-bold">{replacement.name}</div>
              <div className="text-gray-500 text-xs mt-0.5">{replacement.role}</div>
              <div className="mt-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold">
                PLAY
              </div>
            </div>
          </div>
        </div>

        {/* Score comparison */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <ScorePanel player={benchPlayer} color="red" label="Current Score" />
          <ScorePanel player={replacement} color="green" label="Replacement Score" />
        </div>

        {/* AI Explanation */}
        <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="flex items-start gap-3">
            <span className="text-lg mt-0.5">💬</span>
            <p className="text-gray-400 text-sm leading-relaxed italic">
              "{explanation}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScorePanel({ player, color, label }) {
  const isRed = color === "red";
  const { calcPlayerScore } = require("../../utils/recommendationEngine");
  // Use inline calculation to avoid re-importing
  const score = (() => {
    try {
      return calcPlayerScore(player).total;
    } catch {
      return "—";
    }
  })();

  return (
    <div className={`p-4 rounded-xl border text-center
      ${isRed ? "border-red-500/20 bg-red-500/5" : "border-green-500/20 bg-green-500/5"}`}>
      <div className={`text-3xl font-black font-display ${isRed ? "text-red-400" : "text-green-400"}`}>
        {typeof score === "number" ? score.toFixed(1) : score}
      </div>
      <div className="text-gray-500 text-xs mt-1">{label}</div>
      <div className="text-white text-xs font-semibold mt-1">{player.name}</div>
    </div>
  );
}


