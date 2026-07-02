import { useState } from "react";
import { allPlayers } from "../data/players";
import { calcPlayerScore } from "../utils/recommendationEngine";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const PLAYER_A_COLOR = "#00d4ff";
const PLAYER_B_COLOR = "#ff6b35";

export default function ComparisonPage() {
  const [playerAId, setPlayerAId] = useState(allPlayers[0].id);
  const [playerBId, setPlayerBId] = useState(allPlayers[11].id);
  const [chartType, setChartType] = useState("radar");

  const playerA = allPlayers.find((p) => p.id === Number(playerAId));
  const playerB = allPlayers.find((p) => p.id === Number(playerBId));

  const scoreA = calcPlayerScore(playerA);
  const scoreB = calcPlayerScore(playerB);

  const radarData = [
    { subject: "Recent Form", A: scoreA.breakdown.recentForm, B: scoreB.breakdown.recentForm },
    { subject: "Overall Stats", A: scoreA.breakdown.overallStats, B: scoreB.breakdown.overallStats },
    { subject: "Consistency", A: scoreA.breakdown.consistency, B: scoreB.breakdown.consistency },
    { subject: "Role Impact", A: scoreA.breakdown.roleImpact, B: scoreB.breakdown.roleImpact },
    { subject: "Fitness", A: scoreA.breakdown.fitness, B: scoreB.breakdown.fitness },
  ];

  const barData = radarData.map((d) => ({
    ...d,
    subject: d.subject.split(" ")[0], // short label
  }));

  const formTrendData = playerA.batting.recentRuns.map((runs, i) => ({
    match: `M${i + 1}`,
    [playerA.name.split(" ")[0]]: runs,
    [playerB.name.split(" ")[0]]: playerB.batting.recentRuns[i],
  }));

  const roleColors = {
    Batsman: "#3b82f6",
    Bowler: "#ef4444",
    "All-Rounder": "#a855f7",
    "Wicket-Keeper Batsman": "#eab308",
  };

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-[#00d4ff] text-xs tracking-[4px] uppercase font-semibold">Analysis</span>
        <h1 className="text-3xl sm:text-4xl font-black font-display text-white mt-2">
          Player Comparison
        </h1>
        <p className="text-gray-500 mt-2">Head-to-head performance analysis</p>
      </div>

      {/* Player selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        <PlayerSelector
          label="Player A"
          value={playerAId}
          onChange={setPlayerAId}
          color={PLAYER_A_COLOR}
          player={playerA}
          score={scoreA}
          roleColors={roleColors}
        />
        <PlayerSelector
          label="Player B"
          value={playerBId}
          onChange={setPlayerBId}
          color={PLAYER_B_COLOR}
          player={playerB}
          score={scoreB}
          roleColors={roleColors}
        />
      </div>

      {/* Chart type switcher */}
      <div className="flex gap-2 mb-8">
        {[
          { id: "radar", label: "Radar Chart" },
          { id: "bar", label: "Bar Chart" },
          { id: "form", label: "Form Trend" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setChartType(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              chartType === t.id
                ? "bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 mb-8">
        <div className="h-72 sm:h-96">
          {chartType === "radar" && (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff10" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#6b7280", fontSize: 12 }} />
                <Radar name={playerA.name} dataKey="A" stroke={PLAYER_A_COLOR} fill={PLAYER_A_COLOR} fillOpacity={0.15} strokeWidth={2} />
                <Radar name={playerB.name} dataKey="B" stroke={PLAYER_B_COLOR} fill={PLAYER_B_COLOR} fillOpacity={0.15} strokeWidth={2} />
                <Legend wrapperStyle={{ color: "#9ca3af", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: "#0f1923", border: "1px solid #ffffff15", borderRadius: 8, color: "#fff", fontSize: 12 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          )}

          {chartType === "bar" && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="subject" tick={{ fill: "#6b7280", fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#6b7280", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: "#0f1923", border: "1px solid #ffffff15", borderRadius: 8, color: "#fff", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ color: "#9ca3af", fontSize: 12 }} />
                <Bar dataKey="A" name={playerA.name} fill={PLAYER_A_COLOR} radius={[4, 4, 0, 0]} fillOpacity={0.9} />
                <Bar dataKey="B" name={playerB.name} fill={PLAYER_B_COLOR} radius={[4, 4, 0, 0]} fillOpacity={0.9} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {chartType === "form" && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="match" tick={{ fill: "#6b7280", fontSize: 12 }} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: "#0f1923", border: "1px solid #ffffff15", borderRadius: 8, color: "#fff", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ color: "#9ca3af", fontSize: 12 }} />
                <Line type="monotone" dataKey={playerA.name.split(" ")[0]} stroke={PLAYER_A_COLOR} strokeWidth={2.5} dot={{ fill: PLAYER_A_COLOR, r: 4 }} />
                <Line type="monotone" dataKey={playerB.name.split(" ")[0]} stroke={PLAYER_B_COLOR} strokeWidth={2.5} dot={{ fill: PLAYER_B_COLOR, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Stat comparison table */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5">
          <h3 className="text-white font-bold">Detailed Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Metric</th>
                <th className="text-center px-6 py-3" style={{ color: PLAYER_A_COLOR }}>{playerA.name}</th>
                <th className="text-center px-6 py-3 text-gray-500 font-medium">—</th>
                <th className="text-center px-6 py-3" style={{ color: PLAYER_B_COLOR }}>{playerB.name}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Overall Score", valA: scoreA.total, valB: scoreB.total, higherBetter: true },
                { label: "Recent Form", valA: scoreA.breakdown.recentForm, valB: scoreB.breakdown.recentForm, higherBetter: true },
                { label: "Consistency", valA: scoreA.breakdown.consistency, valB: scoreB.breakdown.consistency, higherBetter: true },
                { label: "Fitness", valA: scoreA.breakdown.fitness, valB: scoreB.breakdown.fitness, higherBetter: true },
                { label: "Batting Average", valA: playerA.batting.average, valB: playerB.batting.average, higherBetter: true },
                { label: "Strike Rate", valA: playerA.batting.strikeRate, valB: playerB.batting.strikeRate, higherBetter: true },
                { label: "Total Runs", valA: playerA.batting.runs, valB: playerB.batting.runs, higherBetter: true },
                { label: "Wickets", valA: playerA.bowling.wickets, valB: playerB.bowling.wickets, higherBetter: true },
                { label: "Economy Rate", valA: playerA.bowling.economy || "—", valB: playerB.bowling.economy || "—", higherBetter: false },
              ].map((row, i) => {
                const aWins = row.higherBetter ? row.valA > row.valB : (row.valA !== "—" && row.valB !== "—" && row.valA < row.valB);
                const bWins = row.higherBetter ? row.valB > row.valA : (row.valA !== "—" && row.valB !== "—" && row.valB < row.valA);
                return (
                  <tr key={row.label} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-3 text-gray-400">{row.label}</td>
                    <td className={`px-6 py-3 text-center font-bold ${aWins ? "text-white" : "text-gray-500"}`}>
                      {aWins && <span className="mr-1 text-[#00d4ff]">✦</span>}{row.valA}
                    </td>
                    <td className="px-6 py-3 text-center text-gray-600">vs</td>
                    <td className={`px-6 py-3 text-center font-bold ${bWins ? "text-white" : "text-gray-500"}`}>
                      {bWins && <span className="mr-1" style={{ color: PLAYER_B_COLOR }}>✦</span>}{row.valB}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PlayerSelector({ label, value, onChange, color, player, score, roleColors }) {
  return (
    <div className="p-5 rounded-2xl border border-white/5 bg-white/[0.02]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color }}>{label}</span>
        <div className="text-2xl font-black font-display text-white">{score.total}</div>
      </div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none mb-3"
      >
        {allPlayers.map((p) => (
          <option key={p.id} value={p.id} className="bg-[#0f1923]">
            {p.name} — {p.role} {p.status === "playing" ? "(XI)" : "(Bench)"}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center font-black font-display text-sm"
          style={{ backgroundColor: color + "15", color }}
        >
          {player.avatar}
        </div>
        <div>
          <div className="text-white font-bold text-sm">{player.name}</div>
          <div className="text-xs" style={{ color: roleColors[player.role] || "#9ca3af" }}>
            {player.role}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">
            Form: {player.recentForm}/100 • Fitness: {player.fitnessScore}/100
          </div>
        </div>
      </div>
    </div>
  );
}


