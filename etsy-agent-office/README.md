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

The app currently runs with an in-memory repository so the foundation is easy to test locally. Supabase-ready schema and adapter boundaries are included for the next persistence step.

Set these environment variables when a Supabase project is ready:

```powershell
$env:VITE_SUPABASE_URL="https://your-project.supabase.co"
$env:VITE_SUPABASE_ANON_KEY="your-anon-key"
```

Apply `supabase/schema.sql` to create the tables. Row-level security is enabled deny-by-default, so add least-privilege policies before using browser persistence with a real project. The current Supabase adapter stores whole snapshots, so add optimistic concurrency, append-only writes, or an RPC update path before running multiple browser tabs or headless workers against the same project.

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
