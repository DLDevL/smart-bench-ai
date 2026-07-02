import { useState } from "react";
import { useParams } from "react-router-dom";
import { getMatchById } from "../data/players";
import { calcPlayerScore } from "../utils/recommendationEngine";
import { Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const statKeys = [
  { key: "score", label: "AI Score", fn: (player) => calcPlayerScore(player).total },
  { key: "form", label: "Recent Form", fn: (player) => Math.round(player.recentForm.reduce((sum, value) => sum + value, 0) / player.recentForm.length) },
  { key: "battingAvg", label: "Bat Avg", fn: (player) => player.stats.battingAvg },
  { key: "strikeRate", label: "Strike Rate", fn: (player) => player.stats.strikeRate },
  { key: "wickets", label: "Wickets", fn: (player) => player.stats.wickets },
  { key: "fitness", label: "Fitness", fn: (player) => player.fitnessScore },
];

export default function ComparePage() {
  const { matchId } = useParams();
  const match = getMatchById(matchId);
  const players = match.playingXI;
  const [p1Id, setP1Id] = useState(players[0].id);
  const [p2Id, setP2Id] = useState(players[Math.min(2, players.length - 1)].id);

  const p1 = players.find((player) => player.id === Number(p1Id)) || players[0];
  const p2 = players.find((player) => player.id === Number(p2Id)) || players[1];
  const s1 = calcPlayerScore(p1);
  const s2 = calcPlayerScore(p2);

  const radarData = statKeys.map((stat) => ({
    stat: stat.label,
    [p1.name]: Math.min(100, stat.fn(p1)),
    [p2.name]: Math.min(100, stat.fn(p2)),
  }));

  const barData = statKeys.map((stat) => ({
    name: stat.label,
    [p1.name]: stat.fn(p1),
    [p2.name]: stat.fn(p2),
  }));

  return (
    <div className="min-h-screen bg-slate-950 px-4 pb-16 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-emerald-300">{match.shortTitle}</p>
          <h1 className="mt-2 text-4xl font-black">Player Comparison</h1>
          <p className="mt-2 text-slate-400">Compare playing and bench options from this selected match.</p>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          {[{ value: p1Id, set: setP1Id, label: "Player 1" }, { value: p2Id, set: setP2Id, label: "Player 2" }].map((selector) => (
            <label key={selector.label} className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{selector.label}</span>
              <select value={selector.value} onChange={(event) => selector.set(event.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white focus:outline-none">
                {players.map((player) => <option key={player.id} value={player.id}>{player.name} - {player.team} ({player.role})</option>)}
              </select>
            </label>
          ))}
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <ScorePanel player={p1} score={s1.total} color="emerald" />
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <p className="text-sm text-slate-500">Stronger profile</p>
            <h2 className="mt-2 text-2xl font-black">{s1.total >= s2.total ? p1.name : p2.name}</h2>
            <p className="mt-2 text-sm font-bold text-emerald-300">{Math.abs(s1.total - s2.total).toFixed(1)} point gap</p>
          </div>
          <ScorePanel player={p2} score={s2.total} color="amber" />
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="mb-4 text-lg font-black">Radar view</h3>
            <ResponsiveContainer width="100%" height={310}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff20" />
                <PolarAngleAxis dataKey="stat" tick={{ fill: "#cbd5e1", fontSize: 11 }} />
                <Radar name={p1.name} dataKey={p1.name} stroke="#34d399" fill="#34d399" fillOpacity={0.22} />
                <Radar name={p2.name} dataKey={p2.name} stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.18} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="mb-4 text-lg font-black">Stat bars</h3>
            <ResponsiveContainer width="100%" height={310}>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
                <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} width={82} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #ffffff20", borderRadius: 12 }} />
                <Legend />
                <Bar dataKey={p1.name} fill="#34d399" radius={[0, 6, 6, 0]} />
                <Bar dataKey={p2.name} fill="#f59e0b" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="grid grid-cols-3 bg-white/5 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
            <span>{p1.name}</span>
            <span className="text-center">Metric</span>
            <span className="text-right">{p2.name}</span>
          </div>
          {statKeys.map((stat) => {
            const v1 = stat.fn(p1);
            const v2 = stat.fn(p2);
            return (
              <div key={stat.key} className="grid grid-cols-3 items-center border-t border-white/10 px-5 py-4">
                <span className={`font-black ${v1 >= v2 ? "text-emerald-300" : "text-slate-400"}`}>{v1}</span>
                <span className="text-center text-sm text-slate-500">{stat.label}</span>
                <span className={`text-right font-black ${v2 >= v1 ? "text-amber-300" : "text-slate-400"}`}>{v2}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ScorePanel({ player, score, color }) {
  const text = color === "emerald" ? "text-emerald-300" : "text-amber-300";
  const bg = color === "emerald" ? "bg-emerald-400/10 border-emerald-400/25" : "bg-amber-400/10 border-amber-400/25";

  return (
    <div className={`rounded-2xl border p-6 text-center ${bg}`}>
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl text-sm font-black text-slate-950" style={{ background: player.color }}>{player.avatar}</div>
      <h2 className="font-black">{player.name}</h2>
      <p className="mt-1 text-sm text-slate-400">{player.team}</p>
      <p className={`mt-4 text-4xl font-black ${text}`}>{score}</p>
    </div>
  );
}


