# Supabase Persistence Design

## Goal

Make the Etsy Agent Office remember its work across browser reloads and future machine moves by wiring the existing repository boundary to Supabase when Supabase environment variables are configured.

## Scope

This phase persists the whole `OfficeSnapshot` as a durable snapshot. It covers the dashboard state the user currently cares about: latest cycle, Board Room report, generated ideas, scores, drafts, export packages, approval/rejection decisions expressed through package status, and memory items created from review notes.

This phase does not add Etsy API integration, marketplace publishing, user auth, multi-tab conflict resolution, normalized table writes, autonomous cloud workers, or Supabase Realtime.

## Architecture

The app will continue to depend on the `OfficeRepository` interface. A new repository factory will choose the best available persistence layer:

1. Supabase snapshot repository when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present.
2. Browser localStorage repository when Supabase is not configured or explicitly disabled for local development.
3. Memory fallback when browser storage is unavailable.

The existing `createSupabaseRepository` remains the Supabase adapter. It stores a single row in `office_snapshots` using the configured snapshot id, defaulting to `default`.

## App Behavior

On startup, the dashboard loads the repository snapshot before enabling normal cycle and review actions. While loading, the operations panel shows a clear loading state. If loading fails, the UI shows an error and keeps a safe initial snapshot visible.

When the user runs a cycle, approves a package, or rejects a package, the app saves the updated snapshot through the selected repository before updating the visible UI. If saving fails, the UI shows the error and does not silently claim the change was saved.

The operations panel shows a compact persistence status:

- `Supabase` when the app is using the Supabase adapter.
- `Local` when it is using localStorage.
- `Memory` when it is using memory fallback.

## Configuration

The app reads these Vite variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_OFFICE_SNAPSHOT_ID`, optional, defaults to `default`
- `VITE_OFFICE_PERSISTENCE`, optional, supports `auto`, `supabase`, `local`, and `memory`

`auto` is the default. In `auto`, Supabase wins when configured; otherwise localStorage is used. `supabase` requires valid Supabase config and reports a setup error if missing. `local` skips Supabase and uses localStorage. `memory` skips durable storage.

## Supabase Schema

The existing `supabase/schema.sql` keeps `office_snapshots` as the required table for this phase. Because browser clients use the anon key, the README must explain that the deny-by-default RLS section is safe for planning but needs a deliberate policy before live browser persistence will save from the deployed dashboard.

For the local owner-run sandbox, the first supported setup is a simple policy allowing anon select and upsert on `office_snapshots`. That is acceptable for a private sandbox project but should not be presented as production marketplace security.

## Error Handling

Repository load and save failures are surfaced in the UI using the existing operation error area. Supabase errors remain wrapped with action context so the user can tell whether loading or saving failed.

When Supabase is selected but misconfigured, the app should say that Supabase persistence needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

When Supabase is unavailable in `auto`, the app falls back to local persistence without showing an error.

## Testing

Repository tests will cover persistence selection, explicit modes, fallback behavior, configured snapshot id, and missing Supabase environment handling.

UI tests will cover startup loading from a provided repository, persistence status text, saved approval state, and save failure messaging.

The existing e2e smoke should continue to pass. It can run in local persistence mode without requiring real Supabase credentials.

## Migration Path

This phase gives the app durable state now. A later phase can replace whole-snapshot writes with append-only cycle/review events or normalized table writes without changing the UI's dependency on `OfficeRepository`.
