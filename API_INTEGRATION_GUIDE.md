# 📡 API Integration Guide — Smart Bench AI

A step-by-step guide to plugging in real live cricket data.

---

## 1. Cricbuzz via RapidAPI (Recommended — Free tier available)

### Step 1 — Get your free API key
1. Go to https://rapidapi.com/auth/sign-up and create an account
2. Search for **"Cricbuzz Cricket"** → https://rapidapi.com/cricketapilive/api/cricbuzz-cricket
3. Click **Subscribe to Test** → choose the **FREE** plan
4. Copy your key from the header: `X-RapidAPI-Key`

### Step 2 — Add key to your project
```bash
# In smart-bench-ai/backend/
cp .env.example .env
# Edit .env and set:
RAPIDAPI_KEY=your_key_here
```

### Step 3 — Test it
```bash
curl --request GET \
  --url https://cricbuzz-cricket.p.rapidapi.com/matches/v1/recent \
  --header 'X-RapidAPI-Key: YOUR_KEY' \
  --header 'X-RapidAPI-Host: cricbuzz-cricket.p.rapidapi.com'
```

### Available endpoints (already coded in `backend/services/cricketApi.js`):
| Route | What it fetches |
|-------|----------------|
| `GET /api/live/matches` | Recent + live matches |
| `GET /api/live/scorecard/:matchId` | Full scorecard with player runs/wickets |
| `GET /api/live/rankings?format=t20&type=batting` | ICC T20 batting rankings |
| `GET /api/live/rankings?format=t20&type=bowling` | ICC T20 bowling rankings |

---

## 2. Cricsheet (100% Free — No API key)

Cricsheet provides ball-by-ball data in JSON format. Perfect for calculating accurate recent form.

### Download the data
```bash
# T20 Internationals (recommended for SmartBench)
curl -o t20s.zip https://cricsheet.org/downloads/t20s_male_json.zip
unzip t20s.zip -d cricsheet_data/

# IPL data
curl -o ipl.zip https://cricsheet.org/downloads/ipl_male_json.zip
unzip ipl.zip -d ipl_data/
```

### Parse recent form (Node.js example)
```javascript
import fs from "fs";
import path from "path";

// Each file = one match. Read last 10 matches.
function getRecentFormForPlayer(playerName, matchFiles) {
  const scores = [];
  for (const file of matchFiles.slice(-10)) {
    const match = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const innings of match.innings) {
      for (const over of innings.overs) {
        for (const delivery of over.deliveries) {
          if (delivery.batter === playerName) {
            scores.push(delivery.runs.batter);
          }
        }
      }
    }
  }
  // Group by innings and sum
  return scores; // array of per-innings runs
}
```

### JSON structure
```json
{
  "info": { "teams": ["India", "Australia"], "dates": ["2024-11-22"] },
  "innings": [
    {
      "team": "India",
      "overs": [
        {
          "over": 0,
          "deliveries": [
            { "batter": "RG Sharma", "bowler": "PJ Cummins", "runs": { "batter": 4, "extras": 0, "total": 4 } }
          ]
        }
      ]
    }
  ]
}
```

---

## 3. ESPNcricinfo (Scraping — Advanced)

No official API. Use `cheerio` for HTML scraping.

```bash
npm install cheerio axios
```

```javascript
import axios from "axios";
import * as cheerio from "cheerio";

async function scrapePlayerStats(playerId) {
  // Example: Virat Kohli = 253802
  const url = `https://www.espncricinfo.com/cricketers/player-${playerId}`;
  const { data } = await axios.get(url, {
    headers: { "User-Agent": "Mozilla/5.0" }
  });
  const $ = cheerio.load(data);
  // Parse batting stats table
  const stats = {};
  $(".ds-table tbody tr").first().find("td").each((i, el) => {
    stats[i] = $(el).text().trim();
  });
  return stats;
}
```

> ⚠️ Scraping ESPNcricinfo may violate their ToS. Use only for personal/educational projects.

---

## 4. Kaggle Cricket Datasets (Best for AI training)

Perfect for improving the recommendation algorithm with historical data.

### Recommended datasets:
- **IPL Complete Dataset**: https://www.kaggle.com/datasets/patrickb1912/ipl-complete-dataset-20082020
- **T20 World Cup**: https://www.kaggle.com/datasets/veeralakrishna/icc-t20-world-cup
- **ODI Player Stats**: https://www.kaggle.com/datasets/jayfrompenn/cricket-odi-2021-stats

### Use with the recommendation engine:
1. Download CSV from Kaggle
2. Load with `csv-parse` in Node.js
3. Map columns to the `player` object format
4. Feed into `getRecommendation()` — no other changes needed

```javascript
import { parse } from "csv-parse/sync";
import fs from "fs";

const csv   = fs.readFileSync("ipl_stats.csv", "utf8");
const rows  = parse(csv, { columns: true });
const players = rows.map(r => ({
  id:           parseInt(r.player_id),
  name:         r.player_name,
  role:         r.playing_role,
  stats: {
    runs:       parseInt(r.runs),
    battingAvg: parseFloat(r.batting_avg),
    strikeRate: parseFloat(r.strike_rate),
    wickets:    parseInt(r.wickets),
    economy:    parseFloat(r.economy),
  },
  recentForm:   [/* compute from recent matches */],
  fitnessScore: 85,
  consistencyScore: 70,
  matchesPlayed: parseInt(r.matches),
  inSquad: "playing",
}));
```

---

## 5. Supabase Database Setup

Store players persistently so you can edit them via an admin panel.

```sql
-- Run in Supabase SQL editor
CREATE TABLE players (
  id               SERIAL PRIMARY KEY,
  name             TEXT NOT NULL,
  role             TEXT NOT NULL,
  country          TEXT DEFAULT 'IND',
  avatar           TEXT,
  color            TEXT DEFAULT '#10b981',
  stats            JSONB DEFAULT '{}',
  recent_form      INTEGER[] DEFAULT '{0,0,0,0,0}',
  recent_wickets   INTEGER[] DEFAULT '{0,0,0,0,0}',
  fitness_score    INTEGER DEFAULT 85,
  consistency_score INTEGER DEFAULT 70,
  matches_played   INTEGER DEFAULT 0,
  in_squad         TEXT DEFAULT 'bench',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Seed with your playing XI
INSERT INTO players (name, role, stats, recent_form, in_squad) VALUES
  ('Rohit Sharma',  'Batsman', '{"runs":8780,"battingAvg":48.3,"strikeRate":89.6}', '{78,12,45,9,62}',  'playing'),
  ('Jasprit Bumrah','Bowler',  '{"wickets":380,"economy":4.6}',                    '{0,0,0,0,0}',       'playing');
```

```javascript
// backend/services/supabase.js
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

export async function getAllPlayers() {
  const { data, error } = await supabase.from("players").select("*").order("id");
  if (error) throw error;
  return data;
}
```

---

## Priority recommendation

| Source | Cost | Ease | Best for |
|--------|------|------|----------|
| **Cricsheet** | Free | Medium | Historical form, ball-by-ball analysis |
| **RapidAPI Cricbuzz** | Free tier | Easy | Live scores, current rankings |
| **Kaggle datasets** | Free | Easy | AI model training, historical stats |
| **ESPNcricinfo scraping** | Free | Hard | Detailed career stats |
| **Supabase** | Free tier | Easy | Persisting + editing player data |

Start with **Cricsheet** (no key, download once) + **RapidAPI** (for live scores). That combination gives you everything SmartBench AI needs.
