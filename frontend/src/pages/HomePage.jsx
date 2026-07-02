import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { matches, series } from "../data/players";

const currentDate = "May 18, 2026";

export default function HomePage() {
  const [selectedSeriesId, setSelectedSeriesId] = useState(series[0].id);
  const [panel, setPanel] = useState("schedule");
  const selectedSeries = series.find((item) => item.id === selectedSeriesId) || series[0];

  const currentMatches = matches.filter((match) => match.status.toLowerCase().includes("current") || match.status.toLowerCase().includes("upcoming"));
  const recentMatches = matches.filter((match) => !currentMatches.includes(match));
  const middleMatch = currentMatches[0] || matches[0];
  const sideMatches = [...currentMatches.slice(1), ...recentMatches].slice(0, 4);

  const seriesMatches = useMemo(
    () => selectedSeries.matchIds.map((id) => matches.find((match) => match.id === id)).filter(Boolean),
    [selectedSeries]
  );

  return (
    <div className="min-h-screen bg-[#080706] text-white">
      <section className="relative overflow-hidden px-4 pb-12 pt-28 sm:px-6 lg:pt-32">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(175,37,33,0.22),rgba(8,7,6,0)_38%),radial-gradient(circle_at_78%_16%,rgba(215,255,95,0.16),transparent_26%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080706] to-transparent" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-5 inline-flex rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200">
                Cricbuzz-style cricket centre - {currentDate}
              </div>
              <h1 className="max-w-4xl text-5xl font-black leading-tight tracking-normal text-white sm:text-6xl">
                Current scores in focus. Recent form on both sides.
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
                Pick any ongoing tournament or series, view its schedule and points table, then run the bench recommendation from last 3-4 match form.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#12100f] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Selection rule</p>
              <p className="mt-2 max-w-xs text-sm text-slate-300">
                IPL keeps the 4-foreigner playing-12 cap. Other international series use role and form only.
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[0.85fr_1.3fr_0.85fr]">
            <SideStack title="Recent / Other Current" matches={sideMatches.slice(0, 2)} />
            <MatchSpotlight match={middleMatch} />
            <SideStack title="Recent Results" matches={sideMatches.slice(2, 4)} />
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#d7ff5f]">Ongoing tournaments and series</p>
              <h2 className="mt-2 text-3xl font-black">Schedule and Points Table</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {series.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedSeriesId(item.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-black transition ${selectedSeries.id === item.id ? "bg-[#d7ff5f] text-slate-950" : "border border-white/10 bg-[#12100f] text-slate-300 hover:bg-[#1b1715]"}`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[#12100f] p-5">
            <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{selectedSeries.type}</p>
                <h3 className="mt-1 text-2xl font-black">{selectedSeries.name}</h3>
                <p className="mt-1 text-sm text-slate-400">{selectedSeries.dates} - current date: {selectedSeries.currentDate}</p>
              </div>
              <div className="flex rounded-xl border border-white/10 bg-[#080706] p-1">
                <button onClick={() => setPanel("schedule")} className={`rounded-lg px-4 py-2 text-sm font-black ${panel === "schedule" ? "bg-[#d7ff5f] text-slate-950" : "text-slate-400"}`}>
                  Schedule
                </button>
                <button onClick={() => setPanel("points")} className={`rounded-lg px-4 py-2 text-sm font-black ${panel === "points" ? "bg-[#d7ff5f] text-slate-950" : "text-slate-400"}`}>
                  Points Table
                </button>
              </div>
            </div>

            {panel === "schedule" ? <ScheduleTable rows={selectedSeries.schedule} /> : <PointsTable rows={selectedSeries.pointsTable} />}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5">
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#d7ff5f]">Reviewable matches</p>
            <h2 className="mt-2 text-3xl font-black">{selectedSeries.name}</h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {seriesMatches.map((match) => <MatchCard key={match.id} match={match} />)}
          </div>
        </div>
      </section>
    </div>
  );
}

function MatchSpotlight({ match }) {
  return (
    <div className="rounded-[2rem] border border-[#d7ff5f]/30 bg-[#12100f] p-6 shadow-2xl shadow-red-950/30">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d7ff5f]">Current score centre</p>
          <h2 className="mt-3 text-4xl font-black leading-tight">{match.title}</h2>
        </div>
        <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold text-red-200">{match.status}</span>
      </div>
      <p className="text-lg font-black text-[#d7ff5f]">{match.sourceScore}</p>
      <p className="mt-3 text-sm leading-6 text-slate-400">{match.venue}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{match.pitch}</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <Metric label="Series" value={match.series.replace("Indian Premier League", "IPL")} />
        <Metric label="Date" value={currentDate} />
        <Metric label="Rule" value={match.series === "Indian Premier League 2026" ? "4 overseas" : "Role only"} />
      </div>
      <Link to={`/dashboard/${match.id}`} className="mt-6 block rounded-xl bg-[#d7ff5f] px-4 py-3 text-center font-black text-slate-950 transition hover:bg-lime-200">
        Review this match
      </Link>
    </div>
  );
}

function SideStack({ title, matches }) {
  return (
    <div className="space-y-4">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{title}</p>
      {matches.map((match) => <MiniMatch key={match.id} match={match} />)}
    </div>
  );
}

function MiniMatch({ match }) {
  return (
    <Link to={`/dashboard/${match.id}`} className="block rounded-2xl border border-white/10 bg-[#12100f] p-4 transition hover:border-[#d7ff5f]/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{match.series}</p>
          <h3 className="mt-2 text-lg font-black">{match.shortTitle}</h3>
        </div>
        <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] font-bold text-slate-300">{match.status}</span>
      </div>
      <p className="mt-3 text-sm font-black text-[#d7ff5f]">{match.sourceScore}</p>
      <p className="mt-2 line-clamp-2 text-xs text-slate-500">{match.venue}</p>
    </Link>
  );
}

function MatchCard({ match }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-[#12100f] p-5 transition hover:border-[#d7ff5f]/40">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{match.series}</p>
      <h3 className="mt-2 text-xl font-black text-white">{match.title}</h3>
      <p className="mt-2 text-sm font-semibold text-[#d7ff5f]">{match.sourceScore}</p>
      <p className="mt-2 text-sm text-slate-400">{match.venue}</p>
      <Link to={`/dashboard/${match.id}`} className="mt-5 block rounded-xl bg-[#d7ff5f] px-4 py-3 text-center font-black text-slate-950 transition hover:bg-lime-200">
        Review this match
      </Link>
    </article>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#211d1a] p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-black text-white">{value}</p>
    </div>
  );
}

function ScheduleTable({ rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-[0.18em] text-slate-500">
          <tr><th className="px-4 py-3 text-left">Date</th><th className="px-4 py-3 text-left">Match</th><th className="px-4 py-3 text-left">Venue</th><th className="px-4 py-3 text-right">Status</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.date}-${row.match}`} className="border-t border-white/10">
              <td className="px-4 py-3 text-slate-300">{row.date}</td>
              <td className="px-4 py-3 font-bold text-white">{row.match}</td>
              <td className="px-4 py-3 text-slate-400">{row.venue}</td>
              <td className="px-4 py-3 text-right font-bold text-[#d7ff5f]">{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PointsTable({ rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-[0.18em] text-slate-500">
          <tr><th className="px-4 py-3 text-left">Team</th><th className="px-4 py-3 text-right">P</th><th className="px-4 py-3 text-right">W</th><th className="px-4 py-3 text-right">L</th><th className="px-4 py-3 text-right">Pts</th><th className="px-4 py-3 text-right">NRR / State</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team} className="border-t border-white/10">
              <td className="px-4 py-3 font-bold text-white">{row.team}</td>
              <td className="px-4 py-3 text-right text-slate-300">{row.played}</td>
              <td className="px-4 py-3 text-right text-slate-300">{row.won}</td>
              <td className="px-4 py-3 text-right text-slate-300">{row.lost}</td>
              <td className="px-4 py-3 text-right font-black text-[#d7ff5f]">{row.points}</td>
              <td className="px-4 py-3 text-right text-slate-300">{row.nrr}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
