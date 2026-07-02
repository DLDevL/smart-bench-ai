import { Router } from "express";
import { getMatchById, matches } from "../data/players.js";
import { getBenchPlayers, getPlayingPlayers, getRecommendation } from "../utils/recommendationEngine.js";

const router = Router();

// GET /api/recommend?matchId=mi-vs-rcb - main AI recommendation
router.get("/", (req, res) => {
  const match = getMatchById(req.query.matchId || matches[0].id);
  const result = getRecommendation(getPlayingPlayers(match), getBenchPlayers(match), { maxOverseas: 4 });
  if (!result) return res.status(400).json({ success: false, message: "No valid recommendation found." });
  res.json({ success: true, match: { id: match.id, title: match.title }, data: result });
});

export default router;
