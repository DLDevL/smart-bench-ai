import { calcPlayerScore } from "../../utils/recommendationEngine";

const roleColors = {
  Batter: "text-amber-300 bg-amber-400/10 border-amber-400/20",
  Bowler: "text-rose-300 bg-rose-400/10 border-rose-400/20",
  "All-Rounder": "text-violet-300 bg-violet-400/10 border-violet-400/20",
  "Wicket-Keeper": "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
};

const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

export default function PlayerCard({ player, highlight, dim, onClick }) {
  const { total } = calcPlayerScore(player);
  const avgForm = average(player.recentForm);
  const current = player.currentMatch || {};

  return (
    <div
      onClick={onClick}
      className={`group rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/20 ${
        highlight ? "border-emerald-400/40 bg-emerald-400/10" : ""
      } ${dim ? "border-rose-400/30 bg-rose-500/10" : ""} ${
        !highlight && !dim ? "border-white/10 bg-white/5 hover:border-white/20" : ""
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black text-slate-950" style={{ background: player.color }}>
            {player.avatar}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-black text-white">{player.name}</h3>
            <p className="truncate text-xs text-slate-500">{player.team}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black" style={{ color: player.color }}>{total}</div>
          <div className="text-xs text-slate-500">score</div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-1 text-xs font-bold ${roleColors[player.role] || "border-white/10 bg-white/10 text-slate-300"}`}>
          {player.role}
        </span>
        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs font-bold text-slate-300">
          {player.country}
        </span>
        {player.isOverseas && <span className="rounded-full bg-sky-400/10 px-2 py-1 text-xs font-bold text-sky-300">Overseas</span>}
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Avg", val: player.stats.battingAvg },
          { label: "SR", val: player.stats.strikeRate },
          { label: "Wkts", val: player.stats.wickets },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white/5 p-2">
            <div className="text-sm font-black text-white">{stat.val}</div>
            <div className="text-xs text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="mb-4 rounded-xl bg-slate-950/40 p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-400">Current match</span>
          <span className={dim ? "font-bold text-rose-300" : "font-bold text-emerald-300"}>
            {current.runs || 0} runs / {current.wickets || 0} wkts
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
          <span>{current.balls || 0} balls faced</span>
          <span className="text-right">{current.overs || 0} overs bowled</span>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-1.5">
        <span className="mr-1 text-xs text-slate-500">Last 4</span>
        {player.recentForm.map((runs, index) => (
          <div key={`${player.id}-${index}`} className={`h-2 flex-1 rounded-full ${runs >= 45 ? "bg-emerald-400" : runs >= 24 ? "bg-amber-400" : "bg-rose-400"}`} />
        ))}
        <span className="ml-1 text-xs text-slate-400">{avgForm.toFixed(0)} avg</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${total}%`, background: player.color }} />
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
        <span className="text-xs text-slate-400">Fitness {player.fitnessScore}%</span>
        <span className="text-xs text-slate-500">Consistency {player.consistencyScore}</span>
      </div>
    </div>
  );
}


