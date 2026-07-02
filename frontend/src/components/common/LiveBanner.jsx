export default function LiveBanner({ source, loading }) {
  if (loading) return (
    <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-xs text-gray-400">
      <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />Fetching data...
    </div>
  );
  return source === "api" ? (
    <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-xs text-emerald-400">
      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />Live data · Cricbuzz API
    </div>
  ) : (
    <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-xs text-gray-400">
      <div className="w-2 h-2 rounded-full bg-gray-500" />Sample data · Add RAPIDAPI_KEY in backend/.env for live stats
    </div>
  );
}


