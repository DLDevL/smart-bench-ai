import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { matches } from "../../data/players";

const defaultMatch = matches[0].id;

const links = [
  { to: "/", label: "Home" },
  { to: `/dashboard/${defaultMatch}`, label: "Dashboard" },
  { to: `/recommendation/${defaultMatch}`, label: "AI Pick" },
  { to: `/compare/${defaultMatch}`, label: "Compare" },
  { to: `/stats/${defaultMatch}`, label: "Stats" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400 text-sm font-black text-slate-950">SB</div>
            <span className="text-lg font-black text-white">
              Smart<span className="text-emerald-300">Bench</span><span className="ml-1 text-xs text-sky-300">AI</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const active = link.to === "/" ? pathname === "/" : pathname.startsWith(link.to.split("/")[1] ? `/${link.to.split("/")[1]}` : link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`rounded-lg px-4 py-2 text-sm font-bold transition ${active ? "bg-emerald-400/20 text-emerald-300" : "text-slate-400 hover:bg-white/10 hover:text-white"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <span className="text-xs font-bold text-slate-500">Cricket mode</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>

          <button className="text-slate-300 md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle navigation">
            <span className="text-2xl font-black">{open ? "x" : "="}</span>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-b border-white/10 bg-slate-950 px-4 pb-4 md:hidden">
          {links.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-bold text-slate-300">
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}


