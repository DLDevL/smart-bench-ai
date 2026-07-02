export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-400 text-xs font-black text-slate-950">SB</div>
          <span className="font-black text-white">SmartBench<span className="text-emerald-300">AI</span></span>
        </div>
        <p className="text-center text-sm text-slate-500">AI cricket bench recommendations with Cricbuzz, ESPNcricinfo, RapidAPI, and Supabase-ready structure.</p>
        <div className="flex gap-3 text-xs font-bold text-slate-500">
          <span>Cricket only</span>
          <span>/</span>
          <span>4 overseas cap</span>
          <span>/</span>
          <span>Role-aware swaps</span>
        </div>
      </div>
    </footer>
  );
}


