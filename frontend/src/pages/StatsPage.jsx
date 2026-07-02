import { useParams } from "react-router-dom";
import { getMatchById } from "../data/players";
import { calcPlayerScore } from "../utils/recommendationEngine";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const shortName = (name) => name.split(" ").slice(-1)[0];

export default function StatsPage() {
  const { matchId } = useParams();
  const match = getMatchById(matchId);
  const players = match.playingXI;
  const topPlayers = [...players].map((player) => ({ ...player, score: calcPlayerScore(player).total })).sort((a, b) => b.score - a.score);
  const trendPlayers = topPlayers.slice(0, 6);

  const formTrendData = [0, 1, 2, 3].map((index) => {
    const point = { match: `M-${4 - index}` };
    trendPlayers.forEach((player) => {
      point[shortName(player.name)] = player.recentForm[index];
    });
    return point;
  });

  const strikeRateData = players
    .filter((player) => player.stats.strikeRate > 0)
    .sort((a, b) => b.stats.strikeRate - a.stats.strikeRate)
    .slice(0, 10)
    .map((player) => ({ name: shortName(player.name), strikeRate: player.stats.strikeRate }));

  const economyData = players
    .filter((player) => player.stats.economy > 0)
    .sort((a, b) => a.stats.economy - b.stats.economy)
    .map((player) => ({ name: shortName(player.name), economy: player.stats.economy }));

  const scoreData = topPlayers.map((player) => ({ name: shortName(player.name), score: player.score }));

  return (
    <div className="min-h-screen bg-slate-950 px-4 pb-16 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-emerald-300">{match.shortTitle}</p>
          <h1 className="mt-2 text-4xl font-black">Statistics Visualisation</h1>
          <p className="mt-2 text-slate-400">Form trends, strike-rate comparison, current scores, and bowling economy for this match.</p>
        </div>

        <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <h3 className="mb-4 text-lg font-black">Recent form trends</h3>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={formTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="match" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #ffffff20", borderRadius: 12 }} />
              <Legend />
              {trendPlayers.map((player, index) => (
                <Area key={player.id} type="monotone" dataKey={shortName(player.name)} stroke={player.color} fill={player.color} fillOpacity={0.14 + index * 0.01} strokeWidth={2} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          <ChartCard title="Strike-rate comparison" data={strikeRateData} dataKey="strikeRate" fill="#34d399" />
          <ChartCard title="Bowling economy trends" data={economyData} dataKey="economy" fill="#f59e0b" />
        </div>

        <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <h3 className="mb-4 text-lg font-black">AI composite scores</h3>
          <ResponsiveContainer width="100%" height={420}>
            <BarChart data={scoreData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} width={92} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #ffffff20", borderRadius: 12 }} />
              <Bar dataKey="score" fill="#38bdf8" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-5 py-4">
            <h3 className="text-lg font-black">Top-performing players</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-[0.18em] text-slate-500">
                  <th className="px-5 py-3 text-left">#</th>
                  <th className="px-5 py-3 text-left">Player</th>
                  <th className="px-5 py-3 text-left">Team</th>
                  <th className="px-5 py-3 text-left">Role</th>
                  <th className="px-5 py-3 text-right">Score</th>
                  <th className="px-5 py-3 text-right">Runs</th>
                  <th className="px-5 py-3 text-right">Wkts</th>
                  <th className="px-5 py-3 text-right">Fitness</th>
                </tr>
              </thead>
              <tbody>
                {topPlayers.slice(0, 12).map((player, index) => (
                  <tr key={player.id} className="border-b border-white/5">
                    <td className="px-5 py-4 text-slate-500">{index + 1}</td>
                    <td className="px-5 py-4 font-bold text-white">{player.name}</td>
                    <td className="px-5 py-4 text-slate-400">{player.team}</td>
                    <td className="px-5 py-4 text-slate-400">{player.role}</td>
                    <td className="px-5 py-4 text-right font-black text-emerald-300">{player.score}</td>
                    <td className="px-5 py-4 text-right text-slate-300">{player.currentMatch?.runs || 0}</td>
                    <td className="px-5 py-4 text-right text-slate-300">{player.currentMatch?.wickets || 0}</td>
                    <td className="px-5 py-4 text-right text-slate-300">{player.fitnessScore}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, data, dataKey, fill }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <h3 className="mb-4 text-lg font-black">{title}</h3>
      <ResponsiveContainer width="100%" height={290}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
          <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #ffffff20", borderRadius: 12 }} />
          <Bar dataKey={dataKey} fill={fill} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}


