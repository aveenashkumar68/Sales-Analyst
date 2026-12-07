# RULES: SalesAnalyst

Rules that apply to every change in this project, whether written by hand or with an AI assistant.

## 1. Security rules (non-negotiable)

1. **Values use parameters.** Any user-supplied value goes into SQL through `?` placeholders, never string concatenation.
2. **Column names use a whitelist.** A column name is allowed only if it exists in the profiled column list for that upload. Wrap allowed names in double quotes.
3. **Table names are server-generated.** Format `upload_<number>`. Any id coming back from the client must match `^\d+$` before use.
4. **Upload limits.** `.csv` only, 10 MB maximum, 100,000 rows maximum. Reject anything else with a clear error.
5. **Rate limit** all `/api` routes (100 requests per 15 minutes per IP).
6. **CORS** allows only the configured `CLIENT_URL`.
7. **Never log** file contents or full request bodies.
8. **Secrets** live in `.env` files and are never committed.

### Required security tests
- A column name like `Sales"; DROP TABLE x; --` is rejected with 400.
- An id like `1; DROP TABLE x` is rejected with 400.
- A filter value like `South'; DROP TABLE x; --` is treated as plain text and returns no rows.
- A 20 MB file and a `.exe` file are both rejected.

## 2. Coding rules

- JavaScript with ES modules on both client and server.
- One responsibility per file: routes handle HTTP, services hold logic, utils are pure helpers.
- Functions stay under about 40 lines. Split if longer.
- No unused code, no commented-out blocks in commits.
- Use `async/await` and always handle errors through the central error handler.
- Validate every request body before using it.
- Naming: `camelCase` for variables and functions, `PascalCase` for React components, `kebab-case` for file names of non-components.

## 3. API rules

- JSON in and out, with consistent errors: `{ "error": "message", "code": "SHORT_CODE" }`.
- Correct status codes: 200, 400, 404, 413, 429, 500.
- Report endpoints never return more than 1,000 rows. Aggregate in SQL, not in JavaScript.
- Every report endpoint accepts the same shared filter object.

## 4. Frontend rules

- Use the design tokens in `DESIGN.md`. No hard-coded colors or sizes in components.
- Every data view has loading, empty, and error states.
- Keep server data in hooks (`useReport`) and UI state in components.
- Components stay presentational where possible, with data passed as props.
- Charts must have a text alternative.

## 5. Git rules

- Small commits with a clear message: `feat: add upload endpoint`, `fix: reject invalid ids`, `docs: update tasks`.
- One branch per phase: `phase-1-upload`, `phase-2-roles`, and so on. Merge when the phase's "done when" check passes.
- Commit at least once per working session.
- `.gitignore` includes `node_modules`, `.env`, `uploads/`, `*.duckdb`, and any large test data.

## 6. Testing rules

- Unit-test the safety helpers (`safeColumn`, id validation) and `guessRole`.
- Manually test every phase on at least 3 structurally different CSVs.
- Test edge cases: empty file, one row, no date column, all-text columns, wrong file type.

## 7. Documentation rules

- Update `TASKS.md` when a task is finished.
- Record every significant technical choice in `DECISIONS.md`.
- README must include: problem, architecture diagram, screenshots, live link, findings from a sample dataset, and known limitations.

## 8. Honesty rules (for the resume and README)

- Only claim features that are built and working.
- Every number on the resume comes from real testing (files tested, endpoints built, rows processed).
- List Pandas only if it is actually used in the project.
- State limitations plainly (heuristic role detection, free-tier cold starts).
