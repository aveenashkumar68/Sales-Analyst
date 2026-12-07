# PRD: SalesAnalyst

## 1. Overview

**SalesAnalyst** is a full-stack web app that turns any uploaded sales CSV into an interactive analytics dashboard. It profiles the file, detects what each column means, builds filters automatically, and shows KPIs, trends, breakdowns, and plain-English insights, with no fixed schema and no manual setup per dataset.

## 2. Problem

- Business teams and students often have raw CSV exports with different column names and structures.
- Building a dashboard for each file by hand (Excel pivots, BI tools) is slow and repetitive.
- Fixed-schema dashboards break the moment a CSV has different fields.

## 3. Goals

1. Accept any reasonably clean sales-style CSV and produce a working dashboard in under a minute.
2. Auto-detect column roles (date, metric, dimension, id, text) and let the user correct them.
3. Generate filters, KPIs, charts, and insights dynamically from the detected schema.
4. Show data-quality information (missing values, duplicates) so users can trust the numbers.
5. Be safe against SQL injection and abusive uploads.

## 4. Non-goals (for v1)

- No user accounts or login.
- No multi-file joins.
- No real-time or streaming data.
- No machine-learning forecasting.
- No support for Excel (.xlsx) or other formats (CSV only).
- No permanent storage of uploaded data (temporary sessions only).

## 5. Target users

| User | Need |
|---|---|
| Analyst / student | Quickly explore a dataset without writing code |
| Small-business owner | See sales performance from an exported CSV |
| Recruiter / interviewer | Open a live link, try their own CSV, and see it work |

## 6. User stories

1. As a user, I upload a CSV and see its columns, types, and a sample of rows.
2. As a user, I confirm or change the detected role of each column.
3. As a user, I filter by date range, category values, and metric range.
4. As a user, I see KPI cards, a trend chart, a top-N breakdown, and a share breakdown that update with my filters.
5. As a user, I read short insights such as "Top 3 categories drove 62% of revenue."
6. As a user, I see a data-quality summary (missing values, duplicate rows, dropped rows).
7. As a user, I export the filtered data as CSV.

## 7. Features

### MVP (must have)
- CSV upload (drag and drop) with size and type limits
- Column profiling and role detection
- Role confirmation screen
- Auto-generated filters
- KPI cards, trend chart, top-N chart, share/distribution chart
- Sidebar navigation and dark dashboard UI (see DESIGN.md)
- Safe dynamic SQL (see RULES.md)

### Should have
- Insights panel (rule-based text)
- Data-quality report
- CSV export of filtered data
- Temporary session cleanup

### Could have
- Saved sample datasets for one-click demo
- Light theme toggle
- Multiple chart type switcher

## 8. Functional requirements

| ID | Requirement |
|---|---|
| FR-1 | Accept only `.csv` files up to 10 MB and 100,000 rows |
| FR-2 | Detect column type and role for every column after upload |
| FR-3 | Let the user override any detected role before analysis |
| FR-4 | Build filters from roles: dimension to multi-select, date to range, metric to min/max |
| FR-5 | All report queries use whitelisted columns and parameterized values |
| FR-6 | Each report endpoint responds in under 2 seconds for 100k rows |
| FR-7 | Show clear empty, loading, and error states |
| FR-8 | Delete uploaded data automatically after a fixed time (1 hour) |

## 9. Success metrics

- Works correctly on at least 3 structurally different public CSVs.
- Dashboard renders within 3 seconds of confirming roles.
- All injection test cases are rejected (see RULES.md).
- Live demo link works on first load for a reviewer.

## 10. Constraints and assumptions

- Free-tier hosting (Vercel for frontend, Render for backend), so the first request after idle may be slow and storage is not permanent.
- Input CSVs have a header row and are roughly tabular.
- Role detection is heuristic and can be wrong, which is why confirmation is required.

## 11. Risks

| Risk | Mitigation |
|---|---|
| Wrong role guess | Confirmation step, editable roles |
| SQL injection via column names | Whitelist, quoting, server-generated table names |
| Huge or malformed files | Size/row limits, error handling |
| Free-tier cold starts | Note in README, loading state in UI |
| Scope creep | Finish MVP first, then should-haves |
