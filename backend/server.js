import express from "express";
import cors from "cors";
import { config } from "dotenv";
import playersRouter from "./routes/players.js";
import recommendRouter from "./routes/recommend.js";
import statsRouter from "./routes/stats.js";
import liveRouter from "./routes/live.js";

config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.use("/api/players", playersRouter);
app.use("/api/recommend", recommendRouter);
app.use("/api/stats", statsRouter);
app.use("/api/live", liveRouter);

app.get("/api/health", (_, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "2.0.0",
    apis: {
      cricbuzz: process.env.RAPIDAPI_KEY ? "configured" : "no key - set RAPIDAPI_KEY in .env",
      cricsheet: "free source - download zip from cricsheet.org/downloads",
      supabase: process.env.SUPABASE_URL ? "configured" : "not configured",
    },
  });
});

app.listen(PORT, () => {
  console.log(`\nSmart Bench AI v2.0 - http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   RapidAPI key: ${process.env.RAPIDAPI_KEY ? "set" : "not set - live data disabled"}\n`);
});
