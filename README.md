# ScholarshipOwl Readiness Dashboard

A small full-stack admissions readiness dashboard, built for the ScholarshipOwl Senior Full Stack Developer technical task.

A student fills out a short intake form, picks a target program, and immediately sees a tailored checklist, a readiness score, a list of missing requirements, and a chronological timeline of milestones. Marking items complete updates the score and missing list immediately.

## Stack

| Layer | Choice | Why |
|---|---|---|
| API | Express + TypeScript | Lightweight, framework everyone recognizes, clean place to put services/repos |
| Data | SQLite (`better-sqlite3`) | Zero external services, persists across restarts, real SQL |
| Validation | Zod | Single source of truth for request shapes + clear error responses |
| UI | Nuxt 3 + Vue 3 + Tailwind | Suggested in the brief; file-based routing keeps pages discoverable |
| State | Pinia + localStorage | Keeps the current `profileId` across reloads |
| Tests | Vitest (unit + API integration + supertest), Playwright (UI) | Pure logic unit-tested; HTTP flow integration-tested; one browser E2E |

Why a monorepo: API and Web each have their own `package.json` and TS config, but install once at the root via npm workspaces and run with one command.

## Repo layout

```text
scholarshipowl/
  package.json                # workspaces root + scripts (dev/build/test)
  apps/
    api/                      # Express + SQLite + Zod
      src/
        app.ts                # express app factory (exported for tests)
        index.ts              # server bootstrap
        db/                   # schema.sql, connection, seed
        repos/                # SQLite access (program/profile/checklist)
        services/             # checklist + readiness (delegates pure math to readinessComputation.ts)
        routes/               # programs, profiles, checklist, readiness, timeline
        validation/schemas.ts # Zod schemas
      tests/readiness.test.ts           # HTTP integration: full readiness flow
      tests/unit/date.test.ts           # unit: ISO date helpers
      tests/unit/readinessComputation.test.ts  # unit: score, missing, milestones, timeline
    web/                      # Nuxt 3 + Tailwind + Pinia
      app.vue                 # root layout
      pages/                  # index, onboarding, programs, dashboard
      components/             # ReadinessScore, ChecklistGroup, Timeline, ...
      composables/useApi.ts   # fetch wrapper used everywhere
      stores/profile.ts       # current profile id + localStorage hydration
      tests/e2e/              # Playwright spec
  packages/
    shared/                   # TypeScript types shared by API + Web
```

## Prerequisites

- Node.js >= 20.12 (Node 24 was used during development; an `.nvmrc` pins this)
- npm >= 10

```bash
nvm use            # uses .nvmrc
```

## One-time setup

```bash
npm install                          # installs all workspaces
npm -w @app/web run test:install     # downloads Chromium for Playwright
```

## Run the app

```bash
npm run dev
```

This starts:
- **API** on http://localhost:4000
- **Web** on http://localhost:3000

Open http://localhost:3000 in your browser. The SQLite DB is auto-created at `apps/api/data/app.db` on first run and seeded with 6 programs.

Want to run them separately:
```bash
npm run dev:api
npm run dev:web
```

## Run tests

```bash
npm test          # runs API (vitest) then UI (playwright)
npm run test:api
npm run test:web
```

API tests include **unit** tests (no DB, no HTTP) under `apps/api/tests/unit/` — date math and readiness/timeline pure functions — and **integration** tests under `apps/api/tests/` that hit Express + SQLite. Run only unit tests:

```bash
npm -w @app/api run test:unit
# or from repo root:
npm run test:api:unit
```

The Playwright suite spins up its own isolated API + Web servers (on ports 4100 / 3100) against a throwaway SQLite file, so it doesn't touch your dev DB.

## Build

```bash
npm run build     # builds API to apps/api/dist and Web to apps/web/.output
```

## API surface

Base URL: `http://localhost:4000`

| Method | Path | Description |
|---|---|---|
| GET    | `/api/health` | Liveness probe |
| GET    | `/api/programs?degreeType=&q=&page=&pageSize=` | Paginated list with filters |
| GET    | `/api/programs/:id` | Program + requirements |
| POST   | `/api/profiles` | Create a student profile |
| GET    | `/api/profiles/:id` | Get a profile |
| PATCH  | `/api/profiles/:id` | Partial update |
| POST   | `/api/profiles/:profileId/programs/:programId/checklist` | Idempotent: creates the checklist for a (profile, program) pair, or returns the existing one |
| GET    | `/api/profiles/:profileId/programs/:programId/checklist` | List all checklist items with computed `dueDate` |
| PATCH  | `/api/profiles/:profileId/checklist/:requirementId` | Update `status` and/or `notes` |
| GET    | `/api/profiles/:profileId/programs/:programId/readiness` | Computed score, missing items, next milestones |
| GET    | `/api/profiles/:profileId/programs/:programId/timeline` | Chronologically sorted milestones + the deadline itself |

All non-2xx responses use a consistent shape:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": {} } }
```
Codes: `NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `INTERNAL`.

## How the rules from the brief are implemented

| Brief rule | Where in code |
|---|---|
| `dueDate = applicationDeadline - dueOffsetDays` | `apps/api/src/util/date.ts` (`subtractDays`), called wherever an item is returned |
| Missing = no item or `status !== COMPLETE` | `apps/api/src/services/readinessService.ts` |
| `readinessScore = completed required / total required` | Same file; defaults to `1` when there are no required items |
| Idempotent checklist generation | `apps/api/src/services/checklistService.ts` — `getOrCreate` |
| Timeline ordered chronologically | Same file (`readinessService.timeline`) — sorted ascending by date |
| Reactive UI updates | `apps/web/pages/dashboard/[profileId]/[programId].vue` — optimistic update on checkbox toggle, then re-fetches readiness + timeline for source of truth |

## Architecture diagram

```
Browser ── /api/* ───────► Express :4000
   │                          │
   │                          ├─ routes/         (HTTP)
   │                          ├─ services/       (business logic, computed readiness)
   │                          ├─ repos/          (SQLite access)
   │                          └─ data/app.db     (SQLite file, auto-seeded)
   │
   └─ Nuxt :3000  (pages + components + Pinia + useApi composable)
```

## Tradeoffs and what I'd do with more time

- **No auth.** Profile ID is the only identity, persisted in `localStorage`. Real product needs sessions/JWT, password reset, etc.
- **Optimistic UI without explicit rollback animations.** On a `PATCH` failure I revert the local state and surface the API error, but a real product would use a small toast/snackbar library or XState for richer transitions.
- **Hand-rolled SQL via `better-sqlite3` instead of an ORM.** Faster to write for 4 tables; for a real product I'd switch to Drizzle for type-safe queries and migrations.
- **No GraphQL.** REST was the lower-risk pick for the timebox; with more time, a GraphQL layer would shine the moment we add counselor views, mobile apps, or per-field permissions.
- **No reminder system, multi-program comparison, or counselor notes** (the brief's stretch goals). The schema is already shaped to support all three: an additional `counselor_note` table keyed by `(checklist_item_id)` would slot in cleanly, and "multi-program compare" is just `GET /api/profiles/:id/readiness` aggregated across selected programs.
- **Limited test coverage** — unit tests for date helpers and readiness/timeline pure logic, one HTTP integration test on the API, and one E2E on the UI. With more time I'd add:
  - Pure-function unit tests on `computeReadiness` with property-based testing (fast-check) over random requirement sets.
  - Component tests for `ChecklistGroup` and `Timeline` to assert grouping/sorting independently of the dashboard.
  - Negative path tests for 4xx/5xx error rendering in the UI.
- **No CI configuration.** A `.github/workflows/ci.yml` running `npm ci && npm run build && npm test` would be a natural next step.
- **No deployment story.** The API is a regular Node app and the Web app produces a Nitro output (`.output/`) that runs on Node, Vercel, Cloudflare Workers, etc. Both are deployable straight away; a `Dockerfile` per app would be ~10 lines.

## Notable design choices

- **API and UI are separate processes,** not a single Nuxt full-stack app. This costs a tiny bit of dev orchestration (`concurrently` handles it) but the API becomes consumable by any future client (mobile, counselor portal) without modification.
- **The checklist generation endpoint is idempotent.** A student revisiting `/dashboard/...` always sees the same checklist with their persisted status — directly addressing the brief's "Persistence" acceptance criterion.
- **`dueDate`, `readinessScore`, `missingRequirements`, and `timeline` are all derived, not stored.** This guarantees they stay in sync with checklist status without invariant maintenance.
- **Shared types in `packages/shared`** — both API responses and UI props use the same TypeScript interfaces, so contract drift surfaces at compile time.

## Acceptance criteria checklist

- [x] Checklist generates correctly based on program requirements
- [x] Due dates compute consistently from offsets/deadlines
- [x] Readiness score updates immediately upon status changes
- [x] Missing requirements list stays in sync with checklist status
- [x] Timeline events are ordered chronologically
- [x] Basic tests for one API flow and one UI flow
- [x] Local run instructions
- [x] Documented tradeoffs
