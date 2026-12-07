# DECISIONS: SalesAnalyst

A log of significant technical and product decisions. Add a new entry whenever a choice is made that would be hard to remember or explain later.

Format: **Context, Decision, Alternatives, Consequences.**

---

## D-001: Build a dynamic-schema dashboard instead of a fixed-schema one
- **Date:** Dec 2026
- **Context:** The target use is any sales CSV, and each CSV has different columns. A fixed schema would break on new files.
- **Decision:** Profile every upload, detect column roles, and generate filters and charts from those roles.
- **Alternatives:** (a) Config-based column mapping per known dataset. (b) A fixed canonical schema with a column-mapping UI.
- **Consequences:** Works on unseen CSVs and demos well. Role detection is heuristic, so a confirmation step is required.

## D-002: Use DuckDB as the data engine instead of MySQL
- **Context:** Tables must be created on the fly with unknown columns and types.
- **Decision:** Use embedded DuckDB with `read_csv_auto` so types are inferred and SQL runs directly on the CSV data.
- **Alternatives:** MySQL with generated `CREATE TABLE` statements, or Pandas in a separate Python service.
- **Consequences:** No separate database server and fast analytical queries. Data is temporary on free hosting, so uploads are session-based.

## D-003: Role confirmation step is mandatory
- **Context:** Heuristics can misclassify columns (for example a ZIP code detected as a metric).
- **Decision:** Show detected roles on a confirmation page and let the user override them.
- **Alternatives:** Fully automatic detection.
- **Consequences:** One extra click, but far fewer wrong dashboards.

## D-004: SQL injection protection through whitelist, parameters, and server-generated names
- **Context:** Column names come from user selections and cannot be passed as `?` parameters.
- **Decision:** Values use parameters. Column names must be in the profiled whitelist and are double-quoted. Table names are server-generated and ids are validated as digits.
- **Alternatives:** Escaping strings manually, or an ORM.
- **Consequences:** Small amount of extra code, strong protection, and a clear interview talking point. See `RULES.md`.

## D-005: Upload limits of 10 MB and 100,000 rows
- **Context:** Free hosting has limited memory and CPU.
- **Decision:** Enforce size, row, and file-type limits at upload.
- **Alternatives:** No limits, or streaming very large files.
- **Consequences:** Predictable performance. Very large datasets are out of scope for v1.

## D-006: In-memory cache with TTL
- **Context:** The same filter combinations are requested repeatedly.
- **Decision:** Cache report responses in memory (5-minute TTL), keyed by upload id, endpoint, and filters.
- **Alternatives:** Redis, or no cache.
- **Consequences:** Simple and fast on a single instance. Move to Redis if the backend scales horizontally.

## D-007: Temporary uploads with automatic cleanup
- **Context:** Render's free tier does not provide permanent storage, and keeping user data long term adds privacy concerns.
- **Decision:** Delete each upload after 1 hour with a scheduled cleanup job.
- **Alternatives:** Persistent storage with user accounts.
- **Consequences:** No login needed and less privacy risk. Users must re-upload after expiry.

## D-008: React with Vite and Recharts on the frontend
- **Context:** Experience with React already exists, and the dashboard needs several chart types.
- **Decision:** Vite for the build tool, Recharts for charts with custom rounded bar shapes.
- **Alternatives:** Chart.js, D3, Next.js.
- **Consequences:** Fast development. The capsule-style bars and stepped blocks need custom shapes, so some charts are built with plain SVG or CSS.

## D-009: Dark, card-based UI with a left sidebar
- **Context:** A reference dashboard image was provided, and the same look is required across the whole app.
- **Decision:** Adopt its tokens: dark surfaces, orange, yellow, green, and purple accents, rounded cards, and capsule bars. Details in `DESIGN.md`.
- **Alternatives:** Light default theme or a UI library such as MUI.
- **Consequences:** Distinctive look and full control. Contrast and accessibility need checking manually.

## D-010: Deploy the frontend on Vercel and the backend on Render
- **Context:** Both have free tiers and the same setup was used in earlier projects.
- **Decision:** Separate deployments with environment-based URLs (`VITE_API_URL`, `CLIENT_URL`).
- **Alternatives:** A single server serving both, or other cloud providers.
- **Consequences:** Easy deployment. Render's free tier sleeps when idle, so the first request can be slow, and this is documented in the README.

## D-011: Pandas is not part of v1
- **Context:** DuckDB already handles type inference, profiling, and cleaning checks.
- **Decision:** Skip a separate Pandas pipeline in v1.
- **Alternatives:** A Python preprocessing step or notebook.
- **Consequences:** Simpler stack. Pandas goes on the resume only if it is actually used (for example, in an exploratory notebook added later).

## D-012: Rule-based insights instead of machine learning
- **Context:** Insights should be explainable and quick to build.
- **Decision:** Generate insights from simple rules: top-N share, peak period, and trend direction.
- **Alternatives:** Statistical models or LLM-generated summaries.
- **Consequences:** Predictable and testable output. It will not discover complex patterns.

---

## Template for new entries

```
## D-0XX: Title
- Date:
- Context:
- Decision:
- Alternatives:
- Consequences:
```
