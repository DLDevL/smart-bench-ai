import { calcPlayerScore } from "../../utils/recommendationEngine";

const roleColors = {
  Batsman: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  Bowler: "text-red-400 bg-red-400/10 border-red-400/20",
  "All-Rounder": "text-purple-400 bg-purple-400/10 border-purple-400/20",
  "Wicket-Keeper Batsman": "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
};

function ScoreBar({ value, color = "#00d4ff" }) {
  return (
    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.min(value, 100)}%`, backgroundColor: color }}
      />
    </div>
  );
}

function FormDot({ runs }) {
  const color =
    runs >= 50 ? "#22c55e" : runs >= 25 ? "#eab308" : "#ef4444";
  return (
    <div
      className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
      style={{ backgroundColor: color + "20", color }}
      title={`${runs} runs`}
    >
      {runs}
    </div>
  );
}

export default function PlayerCard({ player, highlight = null, compact = false }) {
  const { total, breakdown } = calcPlayerScore(player);
  const roleCls = roleColors[player.role] || "text-gray-400 bg-gray-400/10 border-gray-400/20";
  const isWeak = highlight === "weak";
  const isStrong = highlight === "strong";

  return (
    <div
      className={`relative rounded-2xl border p-5 transition-all duration-300 group hover:scale-[1.01]
        ${isWeak ? "border-red-500/30 bg-red-500/[0.04] shadow-lg shadow-red-500/10" :
          isStrong ? "border-green-500/30 bg-green-500/[0.04] shadow-lg shadow-green-500/10" :
          "border-white/5 bg-white/[0.02] hover:border-white/10"}`}
    >
      {/* Highlight badge */}
      {isWeak && (
        <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500 text-white shadow">
          ⚠ Bench Candidate
        </div>
      )}
      {isStrong && (
        <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-500 text-white shadow">
          ✦ Best Replacement
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00d4ff]/20 to-[#0066ff]/20 border border-[#00d4ff]/20 flex items-center justify-center text-[#00d4ff] font-black text-sm font-display">
            {player.avatar}
          </div>
          <div>
            <div className="text-white font-bold text-sm">{player.name}</div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${roleCls}`}>
              {player.role}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black font-display text-white">{total}</div>
          <div className="text-[10px] text-gray-500">Score</div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {(player.role === "Batsman" || player.role === "Wicket-Keeper Batsman") ? (
          <>
            <Stat label="Runs" value={player.batting.runs.toLocaleString()} />
            <Stat label="Average" value={player.batting.average} />
            <Stat label="SR" value={player.batting.strikeRate} />
          </>
        ) : player.role === "Bowler" ? (
          <>
            <Stat label="Wickets" value={player.bowling.wickets} />
            <Stat label="Economy" value={player.bowling.economy} />
            <Stat label="Avg" value={player.bowling.average} />
          </>
        ) : (
          <>
            <Stat label="Runs" value={player.batting.runs.toLocaleString()} />
            <Stat label="Wickets" value={player.bowling.wickets} />
            <Stat label="Economy" value={player.bowling.economy} />
          </>
        )}
      </div>

      {/* Recent form */}
      <div className="mb-4">
        <div className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider">Recent Form</div>
        <div className="flex gap-1">
          {player.batting.recentRuns.map((r, i) => (
            <FormDot key={i} runs={r} />
          ))}
          {player.role === "Bowler" && player.bowling.recentWickets.map((w, i) => (
            <div
              key={`w${i}`}
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
              style={{ backgroundColor: w >= 2 ? "#22c55e20" : w === 1 ? "#eab30820" : "#ef444420",
                       color: w >= 2 ? "#22c55e" : w === 1 ? "#eab308" : "#ef4444" }}
              title={`${w}W`}
            >
              {w}W
            </div>
          ))}
        </div>
      </div>

      {/* Score breakdown bars */}
      {!compact && (
        <div className="space-y-2 pt-3 border-t border-white/5">
          {[
            { label: "Form", val: breakdown.recentForm, color: "#00d4ff" },
            { label: "Consistency", val: breakdown.consistency, color: "#0099ff" },
            { label: "Fitness", val: breakdown.fitness, color: "#22c55e" },
          ].map((b) => (
            <div key={b.label} className="flex items-center gap-2">
              <span className="text-[10px] text-gray-500 w-16">{b.label}</span>
              <div className="flex-1">
                <ScoreBar value={b.val} color={b.color} />
              </div>
              <span className="text-[10px] text-gray-400 w-6 text-right">{b.val}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="text-center">
      <div className="text-white font-bold text-sm">{value}</div>
      <div className="text-gray-500 text-[10px]">{label}</div>
    </div>
  );
}


