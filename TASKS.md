# TASKS: SalesAnalyst

Estimated total: about 17 days at 3 to 4 hours per day. Tick each box when done. A phase is finished only when its "Done when" check passes.

## Phase 0: Setup (Day 1)
- [x] Create repo `salesanalyst` with `client/`, `server/`, `docs/`, `test-data/`
- [x] Add `.gitignore` (node_modules, .env, uploads/, *.duckdb)
- [x] Server: install express, cors, express-rate-limit, multer, @duckdb/node-api, nodemon
- [x] Set `"type": "module"` and dev/start scripts in `server/package.json`
- [x] Server: `/api/health` endpoint with CORS and rate limit
- [x] Client: create Vite React app, install axios, recharts, lucide-react
- [x] Client: call `/api/health` and show the result
- [x] Download 3 different test CSVs into `test-data/`
- [x] Copy the six docs into `docs/`
- [ ] First commit

**Done when:** React shows "Server is ok" from the Express API.

## Phase 1: Upload and profiling (Days 2-3)
- [x] `POST /api/upload` with multer (size and type limits)
- [x] Server-generated numeric id and `upload_<id>` table via `read_csv_auto`
- [x] Profiler: type, missing count, unique count per column
- [x] Return id, columns, and 5 sample rows
- [x] Error handling for bad or empty files
- [x] Central error handler middleware

**Done when:** any of the 3 test CSVs returns correct columns, types, and sample rows.

## Phase 2: Roles and safety layer (Day 4)
- [x] `guessRole()` (date, metric, dimension, id, text)
- [x] `safeColumn()` whitelist helper
- [x] Id validation helper (`^\d+$`)
- [x] `POST /api/roles/:id` to save confirmed roles
- [x] Unit tests for all helpers
- [x] Injection test cases from `RULES.md` pass

**Done when:** all security tests pass and role guesses look sensible on the 3 CSVs.

## Phase 3: Query engine (Days 5-7)
- [x] `buildQuery()` with whitelist and parameters
- [x] Shared filter object (date range, dimension values, metric range)
- [x] `POST /api/report/:id/kpis`
- [x] `POST /api/report/:id/trend` (day, month, year)
- [x] `POST /api/report/:id/top`
- [x] `POST /api/report/:id/share`
- [x] In-memory cache with TTL

**Done when:** Postman returns correct numbers on all 3 CSVs and invalid columns return 400.

## Phase 4: Design system and layout (Days 8-9)
- [x] `tokens.css` and global styles from `DESIGN.md`
- [x] Sidebar component with nav, active state, dataset chip
- [x] App shell with top bar and page routing
- [x] Reusable `Card`, `KpiItem`, `Button`, `Skeleton`
- [x] Upload page with drag and drop
- [x] Roles page with editable role dropdowns and "Build dashboard"

**Done when:** you can upload, confirm roles, and land on an empty dashboard layout that matches the reference style.

## Phase 5: Dashboard widgets (Days 10-12)
- [x] KPI row with glowing circle icons
- [x] Segmented share bar (top 3 segments)
- [x] Grouped stacked capsule bar chart with dashed guides
- [x] Transactions card
- [x] Stepped block chart (share of top 3 values)
- [x] Filter panel (multi-select, date range, slider) wired to all charts
- [x] Loading, empty, and error states

**Done when:** changing a filter updates every widget, and all 3 CSVs produce a full dashboard without code changes.

## Phase 6: Quality, insights, export (Days 13-14)
- [x] `GET /api/quality/:id` and Quality page
- [x] Rule-based insights (top-N share, peak period, trend up or down)
- [x] Insights page and dashboard insights card
- [x] CSV export of filtered data
- [x] Scheduled cleanup of expired uploads (1 hour)

**Done when:** quality counts match a manual check and the exported CSV opens correctly in Excel.

## Phase 7: Responsive, testing, deploy (Days 15-17)
- [x] Responsive layout (collapsed sidebar, bottom tabs on mobile)
- [x] Accessibility pass (contrast, focus ring, chart text alternatives)
- [x] Edge-case tests (empty file, one row, no date column, all text, wrong type)
- [ ] Deploy backend to Render with env vars
- [ ] Deploy frontend to Vercel with `VITE_API_URL`
- [x] README: problem, architecture, screenshots, live link, sample findings, limitations
- [ ] Short demo GIF or video

**Done when:** a stranger can open the live link, upload a new CSV, and get a full dashboard.

## Backlog (only after the MVP is complete)
- [x] Sample dataset buttons on the Upload page
- [ ] Light theme toggle
- [ ] Chart type switcher
- [ ] Redis cache for multi-instance scaling
- [ ] Multi-file join
