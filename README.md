# Smart Bench AI

Modern full-stack cricket analytics platform that recommends which underperforming playing-12 player should be benched and which same-team bench player should replace them.

The app is cricket-only. It uses realistic multi-match sample data inspired by live score-centre workflows, and is structured so Cricbuzz, ESPNcricinfo, RapidAPI sports APIs, or Supabase can be connected later.

## Features

- Match selection home page with a strong cricket-first hero.
- Match-specific dashboard for current playing players and bench options.
- Mixed player dataset across Indian and overseas players, not just one country.
- AI recommendation engine using current match output plus last four match form.
- IPL-style overseas rule: max 4 overseas players per team playing 12.
- Role-safe swaps: batter for batter/WK, bowler for bowler, all-rounder for all-rounder.
- Player comparison page with radar and bar charts.
- Statistics page with form trends, strike-rate comparison, economy trends, and top performers.
- Search, role filter, sorting, top score, and bad-form alerts.
- Express API routes for players, recommendation, stats, and future live match data.
- Supabase-ready backend structure.

## Tech Stack

- Frontend: React + Vite
- Styling: Tailwind CSS
- Charts: Recharts
- Backend: Node.js + Express
- Database target: Supabase PostgreSQL
- Deployment targets: Vercel/Netlify for frontend, Render/Railway for backend

## Project Structure

```txt
smart-bench-ai/
  frontend/
    src/
      components/common/
      data/players.js
      pages/
      utils/recommendationEngine.js
  backend/
    data/players.js
    routes/
    services/cricketApi.js
    utils/recommendationEngine.js
    server.js
```

## How The Recommendation Algorithm Works

Each player gets a 0-100 composite score:

| Component | Weight | Meaning |
| --- | ---: | --- |
| Recent form | 30% | Last four matches plus current match output |
| Overall stats | 25% | Batting average, strike rate, wickets, economy, catches |
| Consistency | 20% | Reliability score from recent performances |
| Role impact | 15% | Role-specific value in the current match context |
| Fitness | 10% | Match readiness |

The engine then:

1. Scores all current playing players.
2. Prioritizes players in bad current form and poor last-four-match form.
3. Searches that player team's bench only.
4. Keeps replacements role-compatible.
5. Checks the team still has 4 or fewer overseas players.
6. Selects the strongest valid bench replacement and generates a plain-English explanation.

## Run Locally

Install and run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

Install and run the backend:

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```txt
http://localhost:3001
```

Useful API examples:

```txt
GET /api/players?matchId=mi-vs-rcb
GET /api/players?matchId=mi-vs-rcb&squad=bench
GET /api/recommend?matchId=mi-vs-rcb
GET /api/stats/leaderboard?matchId=mi-vs-rcb
GET /api/live/matches
```

## Supabase Later

Create tables such as:

```sql
create table matches (
  id text primary key,
  title text not null,
  short_title text,
  series text,
  venue text,
  status text,
  start_time text,
  pitch text
);

create table players (
  id bigint primary key,
  match_id text references matches(id),
  name text not null,
  role text not null,
  team text not null,
  country text,
  is_overseas boolean default false,
  in_squad text check (in_squad in ('playing', 'bench')),
  stats jsonb,
  recent_form integer[],
  recent_wickets integer[],
  current_match jsonb,
  fitness_score integer,
  consistency_score integer
);
```

Add this to `backend/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

Then install the client in `backend`:

```bash
npm install @supabase/supabase-js
```

Replace the static imports in `backend/data/players.js` with Supabase queries, keeping the same player shape so the recommendation engine does not need to change.

## Cricbuzz / ESPNcricinfo / RapidAPI Integration

The backend already includes `backend/services/cricketApi.js` for future live data.

For Cricbuzz via RapidAPI:

```env
RAPIDAPI_KEY=your-key
```

Then use:

```txt
GET /api/live/matches
GET /api/live/scorecard/:matchId
GET /api/live/rankings?format=t20&type=batting
```

The current app uses realistic local sample fixtures because Cricbuzz data requires an API provider/key. Once connected, map scorecards and squads into the existing `player` object format.

## Deployment

Frontend:

```bash
cd frontend
npm run build
```

Deploy `frontend/dist` to Vercel or Netlify.

Backend:

```bash
cd backend
npm start
```

Deploy the backend folder to Render or Railway and set:

```env
FRONTEND_URL=https://your-frontend-domain.com
RAPIDAPI_KEY=optional
SUPABASE_URL=optional
SUPABASE_ANON_KEY=optional
```
