import { config } from "dotenv";

config();

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "";
const CRICBUZZ_HOST = "cricbuzz-cricket.p.rapidapi.com";

async function rapidFetch(host, path) {
  if (!RAPIDAPI_KEY) throw new Error("No RAPIDAPI_KEY - add it to backend/.env");

  const res = await fetch(`https://${host}${path}`, {
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": host,
    },
  });

  if (!res.ok) throw new Error(`RapidAPI ${res.status}: ${path}`);
  return res.json();
}

export const getLiveMatches = () => rapidFetch(CRICBUZZ_HOST, "/matches/v1/recent");
export const getScorecard = (matchId) => rapidFetch(CRICBUZZ_HOST, `/mcenter/v1/${matchId}/scard`);
export const getPlayerStats = (playerId) => rapidFetch(CRICBUZZ_HOST, `/stats/v1/player/${playerId}`);
export const getSquad = (seriesId) => rapidFetch(CRICBUZZ_HOST, `/series/v1/${seriesId}/squad`);
export const getBattingRankings = (format = "t20") => rapidFetch(CRICBUZZ_HOST, `/stats/v1/rankings/batsmen?formatType=${format}`);
export const getBowlingRankings = (format = "t20") => rapidFetch(CRICBUZZ_HOST, `/stats/v1/rankings/bowlers?formatType=${format}`);

export function normaliseCricbuzzPlayer(raw, recentScorecards = []) {
  const batting = raw?.stats?.find((stat) => stat.type === "batting") || {};
  const bowling = raw?.stats?.find((stat) => stat.type === "bowling") || {};
  const recentForm = recentScorecards
    .flatMap((scorecard) => scorecard?.innings || [])
    .filter((innings) => innings?.playerId === raw?.id)
    .slice(0, 4)
    .map((innings) => innings?.runs || 0);
  const recentWickets = recentScorecards
    .flatMap((scorecard) => scorecard?.innings || [])
    .filter((innings) => innings?.playerId === raw?.id)
    .slice(0, 4)
    .map((innings) => innings?.wickets || 0);

  return {
    id: raw.id,
    name: raw.name,
    role: mapRole(raw.role),
    team: raw.team || "Unknown",
    country: raw.country || "N/A",
    isOverseas: false,
    avatar: raw.name.split(" ").map((word) => word[0]).join("").slice(0, 3),
    color: "#10b981",
    stats: {
      runs: Number.parseInt(batting?.Runs || 0, 10),
      battingAvg: Number.parseFloat(batting?.Ave || 0),
      strikeRate: Number.parseFloat(batting?.SR || 0),
      wickets: Number.parseInt(bowling?.Wkts || 0, 10),
      economy: Number.parseFloat(bowling?.Econ || 0),
      catches: Number.parseInt(raw?.catches || 0, 10),
      matches: Number.parseInt(batting?.Mat || 0, 10),
    },
    recentForm: recentForm.length ? recentForm : [0, 0, 0, 0],
    recentWickets: recentWickets.length ? recentWickets : [0, 0, 0, 0],
    currentMatch: { runs: 0, balls: 0, wickets: 0, overs: 0, runsConceded: 0 },
    fitnessScore: 90,
    consistencyScore: calcConsistency(recentForm),
    matchesPlayed: Number.parseInt(batting?.Mat || 0, 10),
    inSquad: "playing",
  };
}

function mapRole(role = "") {
  const normalized = role.toLowerCase();
  if (normalized.includes("all")) return "All-Rounder";
  if (normalized.includes("bowl")) return "Bowler";
  if (normalized.includes("keep")) return "Wicket-Keeper";
  return "Batter";
}

function calcConsistency(scores = []) {
  if (!scores.length) return 50;
  const mean = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  const stdDev = Math.sqrt(scores.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / scores.length);
  return Math.max(0, Math.round(100 - (stdDev / 50) * 100));
}
