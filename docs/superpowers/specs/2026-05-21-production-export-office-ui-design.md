# Production Export And Office Movement Design

## Goal

Upgrade the Etsy Agent Office so approved ideas naturally move into production without requiring PowerShell, and make the top-down office easier to read and more alive. This is still a sandbox/manual-export system: it must not publish to Etsy, spend money, message customers, or automate real account actions.

## User Experience

After a user approves export packages, the app should clearly show what comes next. Approved packages move into a production area with an in-app export action. The user should be able to inspect export content directly in the browser instead of running `npm run write:export`.

The office map should feel like an agent office rather than a static diagram. Agents should visibly move or animate when a cycle runs, rooms should indicate active work, and labels should stop overlapping the rooms. Long task text belongs in panels or hover details, not directly on the map.

The future visual direction is cyberpunk/sci-fi sprites. This pass should prepare for sprites without requiring final artwork yet. Temporary shapes/badges are acceptable if they have clear asset slots and can later be replaced with provided sprite examples.

## Scope

### In-App Production Export

- Add a production/export section for approved packages.
- Add an `Export Approved Packages` action in the app.
- Generate export content from approved packages already in the current dashboard state.
- Show each approved package's `manifest.md` and `listing.json` content in readable in-browser panels.
- Provide copy-friendly controls for the generated content.
- Keep file-system writing as a later local-server or desktop bridge feature.

### Workflow Stages

The UI should separate packages by stage:

- `Needs Review`: ready packages requiring approve/reject.
- `Approved for Production`: approved packages that can be exported in-browser.
- `Reviewed / Rejected`: rejected or completed review history.

The Board Room should explain when no new packages are needed because existing packages already cover the active ideas.

### Office Visualization

- Remove long task text from the top-down map.
- Use compact agent markers with short names/status only.
- Add room activity highlighting when a cycle runs.
- Animate agents between their room positions and Board Room/export-related positions during or after a cycle.
- Keep labels inside room bounds or move them to stable badges.
- Preserve the current Phaser architecture so future cyberpunk sprite assets can replace temporary markers.

### Readability

- Make the right operations panel easier to scan.
- Group content into clear sections: Board Room, Review, Production, Memory/History.
- Ensure buttons and labels do not overflow narrow panel widths.
- Avoid decorative clutter; this is an operating console, not a landing page.

## Data Flow

The browser remains the source of truth for this pass. Approved packages are already present in `OfficeSnapshot.exports`; the production export view should derive its output from those packages using the existing export builders:

- `buildExportManifest(pkg)`
- `buildListingJson(pkg)`

No new persistence backend is required in this pass. The README should continue to state that shared durable persistence is a later Supabase step.

## Components

- `ProductionPanel`: shows approved packages and generated export content.
- `ExportQueue`: keeps active review separate from reviewed/rejected history.
- `BoardRoomPanel`: remains the planning/status surface.
- `OfficeScene`: handles room highlights, compact labels, and agent movement.
- `OfficeCanvas`: passes enough snapshot/activity state into Phaser for visual updates.

## Error Handling

- If there are no approved packages, the production area should show a calm empty state.
- Export generation should not fail for normal package data; if it does, show a visible error instead of silently doing nothing.
- Copy actions should show a small success state in the relevant package panel.

## Testing

- Unit tests for in-browser export generation from approved packages.
- UI tests that approve packages, show them in Production, and verify export content appears.
- Cycle tests that prevent duplicate packages from reappearing.
- E2E smoke test that still verifies the office canvas renders and a cycle updates the UI.

## Out Of Scope

- Real Etsy API integration.
- Publishing, uploading, spending, or messaging.
- File-system export from the browser.
- Final cyberpunk sprite generation or art direction selection.
- Supabase shared persistence.

## Open Asset Path

Future sprite work should accept user-provided examples and convert the current markers into a small sprite system:

- idle
- walking
- researching
- writing
- compliance review
- export/production

This pass should avoid hard-coding visuals that make that migration awkward.
