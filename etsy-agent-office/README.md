# Etsy Agent Office

Windows-first sandbox app for an autonomous Etsy agent department. The app renders a top-down office, runs simulated Etsy research and listing-prep cycles, creates Board Room reports, and writes manual-export listing packages.

## Commands

```powershell
npm install
npm run dev
npm test
npm run build
npm run e2e
npm run run:cycle
npm run write:export
```

`npm run dev` serves the app at `http://127.0.0.1:5173`. `npm run write:export` runs a fresh headless sandbox cycle and writes review packages under `exports/`; generated package folders are ignored by Git.

## Current Flow

1. Open the office dashboard.
2. Click `Run cycle` or start 15-minute auto-run.
3. Review the Board Room report.
4. Approve or reject each export package with a note.
5. Approved packages appear in `Production`.
6. Click `Export Approved Packages` to generate browser-visible `manifest.md` and `listing.json` content.
7. Use that generated content for manual Etsy listing prep.

Rejected listing titles are avoided during later cycles in the same dashboard session. The optional `npm run write:export` command still exists for headless smoke runs, but the normal dashboard flow no longer requires PowerShell export generation.

The dashboard and headless export script do not share state yet. The dashboard review queue is in-memory, while `npm run write:export` creates a new deterministic sandbox cycle. Shared persistence is the next Supabase wiring step.

## Safety Boundary

This version does not publish to Etsy, spend money, message customers, change account settings, scrape private account data, or automate uploads. Agents prepare reviewable exports only. Human approval remains required before any real marketplace action.

## Supabase

The dashboard can persist the whole office snapshot to Supabase so cycles, review queues, production packages, decisions, and memory items survive page reloads and can be reused across sessions. Without Supabase settings, the app uses browser `localStorage`; if browser storage is unavailable, it falls back to in-memory state for the current session.

Set these environment variables before starting Vite:

```powershell
$env:VITE_SUPABASE_URL="https://your-project.supabase.co"
$env:VITE_SUPABASE_ANON_KEY="your-anon-key"
$env:VITE_OFFICE_PERSISTENCE="supabase"
$env:VITE_OFFICE_SNAPSHOT_ID="default"
```

`VITE_OFFICE_PERSISTENCE` supports four modes:

- `auto`: use Supabase when URL and anon key are present, otherwise use `localStorage` with memory fallback.
- `supabase`: require Supabase settings and persist the configured snapshot row.
- `local`: force browser `localStorage` persistence.
- `memory`: force in-memory state only.

Apply `supabase/schema.sql` in the Supabase SQL editor before using Supabase persistence. Row-level security is enabled on every table. The schema includes commented owner-run sandbox policies that allow anon `select`, `insert`, and `update` only on the `office_snapshots` row where `id = 'default'`. Those examples are for a private owner-run sandbox only: any holder of the anon key could read or upsert that single snapshot row, so they are not production marketplace security.

This phase stores whole office snapshots. Later phases can move persistence toward append-only events, normalized tables, authenticated users, and multi-worker conflict handling.

## Migration Notes

The code is split so the UI, domain cycle logic, repository boundary, scheduler, and headless scripts can move independently. A later Mac/OpenClaw setup can run the same cycle/export scripts on a schedule while this dashboard remains the check-in surface.

Useful foundation files:

- `src/domain/cycles.ts`: deterministic Etsy sandbox cycle generation.
- `src/domain/exports.ts`: manual listing export builders.
- `src/data/repository.ts`: memory and localStorage repository boundary.
- `src/data/supabaseClient.ts`: Supabase client setup.
- `src/data/supabaseRepository.ts`: Supabase snapshot repository adapter.
- `src/workers/runCycle.ts`: single-cycle orchestration.
- `src/workers/scheduler.ts`: browser auto-run loop.
- `scripts/run-cycle.ts`: headless cycle smoke run.
- `scripts/write-export.ts`: manual-export package writer.
