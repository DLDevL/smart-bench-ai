/**
 * Live data routes — proxies external cricket APIs.
 * Falls back to local sample data gracefully if no API key is set.
 */
import { Router } from "express";
import { getLiveMatches, getScorecard, getBattingRankings, getBowlingRankings } from "../services/cricketApi.js";
import { allPlayers, matches } from "../data/players.js";

const router = Router();

// GET /api/live/matches — live/recent matches from Cricbuzz
router.get("/matches", async (req, res) => {
  try {
    const data = await getLiveMatches();
    res.json({ success: true, source: "cricbuzz", data });
  } catch (err) {
    res.json({ success: true, source: "local_fallback", message: err.message, data: matches });
  }
});

// GET /api/live/scorecard/:matchId
router.get("/scorecard/:matchId", async (req, res) => {
  try {
    const data = await getScorecard(req.params.matchId);
    res.json({ success: true, source: "cricbuzz", data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/live/rankings?format=t20&type=batting
router.get("/rankings", async (req, res) => {
  const { format = "t20", type = "batting" } = req.query;
  try {
    const data = type === "bowling"
      ? await getBowlingRankings(format)
      : await getBattingRankings(format);
    res.json({ success: true, source: "cricbuzz", data });
  } catch (err) {
    // fallback: sort local players by relevant stat
    const fallback = [...allPlayers].sort((a, b) =>
      type === "bowling" ? a.stats.economy - b.stats.economy : b.stats.battingAvg - a.stats.battingAvg
    );
    res.json({ success: true, source: "local_fallback", message: err.message, data: fallback });
  }
});
export default router;
