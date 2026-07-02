import { Router } from "express";
import { allPlayers, getMatchById, matches } from "../data/players.js";
import { getBenchPlayers, getPlayingPlayers } from "../utils/recommendationEngine.js";

const router = Router();

// GET /api/players — all players
router.get("/", (req, res) => {
  const { role, squad, matchId } = req.query;
  const match = getMatchById(matchId || matches[0].id);
  let players = matchId ? match.playingXI : allPlayers;
  if (squad === "playing") players = getPlayingPlayers(match);
  else if (squad === "bench") players = getBenchPlayers(match);
  if (role) players = players.filter(p => p.role.toLowerCase() === role.toLowerCase());
  res.json({ success: true, count: players.length, data: players });
});

// GET /api/players/:id
router.get("/:id", (req, res) => {
  const player = allPlayers.find(p => p.id === Number(req.params.id));
  if (!player) return res.status(404).json({ success: false, message: "Player not found" });
  res.json({ success: true, data: player });
});

export default router;
