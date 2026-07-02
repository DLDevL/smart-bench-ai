import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMatchById } from "../data/players";
import PlayerCard from "../components/common/PlayerCard";
import { calcPlayerScore, getBenchPlayers, getOverseasCount, getPlayingPlayers, isBadForm } from "../utils/recommendationEngine";

const roles = ["All", "Batter", "Bowler", "All-Rounder", "Wicket-Keeper"];

export default function DashboardPage() {
  const { matchId } = useParams();
  const match = getMatchById(matchId);
  const playingPlayers = getPlayingPlayers(match);
  const benchPlayers = getBenchPlayers(match);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [sortBy, setSortBy] = useState("score");
  const [tab, setTab] = useState("playing");

  const players = tab === "playing" ? playingPlayers : benchPlayers;
  const teams = [...new Set(match.playingXI.map((player) => player.team))];
  const maxOverseas = match.series === "Indian Premier League 2026" ? 4 : 99;
  const poorForm = playingPlayers.filter(isBadForm);
  const topScorer = useMemo(() => [...match.playingXI].sort((a, b) => calcPlayerScore(b).total - calcPlayerScore(a).total)[0], [match]);

  const filtered = players
    .filter((player) => player.name.toLowerCase().includes(search.toLowerCase()) || player.team.toLowerCase().includes(search.toLowerCase()))
    .filter((player) => roleFilter === "All" || player.role === roleFilter)
    .sort((a, b) => {
      if (sortBy === "score") return calcPlayerScore(b).total - calcPlayerScore(a).total;
      if (sortBy === "form") return b.recentForm.reduce((x, y) => x + y, 0) - a.recentForm.reduce((x, y) => x + y, 0);
      if (sortBy === "fitness") return b.fitnessScore - a.fitnessScore;
      if (sortBy === "team") return a.team.localeCompare(b.team);
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#080706] px-4 pb-16 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 rounded-[2rem] border border-white/10 bg-[#12100f] p-5 shadow-2xl shadow-red-950/20 md:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#d7ff5f]">{match.series}</p>
              <h1 className="mt-2 text-4xl font-black">{match.shortTitle} Dashboard</h1>
              <p className="mt-2 text-slate-400">{match.venue}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#211d1a] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Status</p>
                <p className="mt-2 text-lg font-black text-red-200">{match.status}</p>
              </div>
              <div className="rounded-2xl bg-[#211d1a] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Score</p>
                <p className="mt-2 text-lg font-black text-[#d7ff5f]">{match.sourceScore}</p>
              </div>
              <div className="rounded-2xl bg-[#211d1a] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Source</p>
                <p className="mt-2 text-sm font-bold text-white">{match.source}</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 md:flex-row md:items-center">
            <p className="max-w-3xl text-sm leading-6 text-slate-400">{match.pitch}</p>
            <Link to={`/recommendation/${match.id}`} className="rounded-xl bg-[#d7ff5f] px-5 py-3 text-center font-black text-slate-950 transition hover:bg-lime-200">
              Run AI bench review
            </Link>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: "Playing 12", val: playingPlayers.length },
            { label: "Bench Options", val: benchPlayers.length },
            { label: "Overseas Rule", val: maxOverseas === 4 ? `${getOverseasCount(playingPlayers)}/4` : "N/A" },
            { label: "Bad Form Alerts", val: poorForm.length },
            { label: "Top Score", val: calcPlayerScore(topScorer).total },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-[#12100f] p-4 backdrop-blur-xl">
              <div className="text-3xl font-black text-white">{item.val}</div>
              <div className="mt-1 text-sm text-slate-400">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          {teams.map((team) => {
            const teamPlaying = playingPlayers.filter((player) => player.team === team);
            const teamBench = benchPlayers.filter((player) => player.team === team);
            return (
              <div key={team} className="rounded-2xl border border-white/10 bg-[#12100f] p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black">{team}</h2>
                    <p className="text-sm text-slate-400">{teamPlaying.length} playing, {teamBench.length} bench</p>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                    {maxOverseas === 4 ? `Overseas ${getOverseasCount(teamPlaying)}/4` : "No overseas cap"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-8 flex flex-col gap-4 lg:flex-row">
          <div className="flex rounded-xl border border-white/10 bg-[#12100f] p-1">
            {["playing", "bench"].map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-lg px-5 py-2.5 text-sm font-bold capitalize transition ${tab === item ? "bg-[#d7ff5f] text-slate-950" : "text-slate-400 hover:text-white"}`}
              >
                {item === "playing" ? "Playing 12" : "Bench"}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search player or team"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-[#12100f] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#d7ff5f]/60 focus:outline-none"
          />

          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white focus:outline-none">
            {roles.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>

          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white focus:outline-none">
            <option value="score">Sort: Score</option>
            <option value="form">Sort: Recent Form</option>
            <option value="fitness">Sort: Fitness</option>
            <option value="team">Sort: Team</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              highlight={calcPlayerScore(player).total >= 75}
              dim={isBadForm(player)}
            />
          ))}
        </div>

        {!filtered.length && <div className="py-20 text-center text-slate-500">No players match your filters.</div>}
      </div>
    </div>
  );
}


