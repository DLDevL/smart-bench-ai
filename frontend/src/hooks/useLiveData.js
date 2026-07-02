import { useState, useEffect } from "react";
import { playingXI, benchPlayers } from "../data/players";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export function usePlayers() {
  const [data,    setData]    = useState({ playingXI, benchPlayers });
  const [loading, setLoading] = useState(false);
  const [source,  setSource]  = useState("local");
  const [error,   setError]   = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE}/players`)
      .then(r => r.json())
      .then(res => {
        if (cancelled) return;
        if (res.success && res.data?.length) {
          setData({ playingXI: res.data.filter(p => p.inSquad==="playing"), benchPlayers: res.data.filter(p => p.inSquad==="bench") });
          setSource("api");
        }
      })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { ...data, loading, source, error };
}

export function useLiveMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/live/matches`).then(r=>r.json()).then(res=>{ if(res.data) setMatches(res.data); }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);
  return { matches, loading };
}
