import { Router } from "express";
import { allPlayers, getMatchById, matches } from "../data/players.js";
import { calcPlayerScore } from "../utils/recommendationEngine.js";

const router = Router();

// GET /api/stats/leaderboard
router.get("/leaderboard", (req, res) => {
  const players = req.query.matchId ? getMatchById(req.query.matchId || matches[0].id).playingXI : allPlayers;
  const scored = players
    .map(p => ({ ...p, score: calcPlayerScore(p).total }))
    .sort((a, b) => b.score - a.score);
  res.json({ success: true, data: scored });
});

// GET /api/stats/form-alerts — players with poor recent form
router.get("/form-alerts", (req, res) => {
  const players = req.query.matchId ? getMatchById(req.query.matchId || matches[0].id).playingXI : allPlayers;
  const alerts = players.filter(p => {
    const avg = p.recentForm.reduce((a, b) => a + b, 0) / 5;
    return avg < 25;
  });
  res.json({ success: true, count: alerts.length, data: alerts });
});

export default router;
