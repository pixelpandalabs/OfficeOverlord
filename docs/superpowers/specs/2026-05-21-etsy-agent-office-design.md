# Etsy Agent Office v1 Design

## Purpose

Etsy Agent Office v1 is a Windows-first, local web app that runs an autonomous Etsy research and listing-prep department inside a top-down agent office visualization. The first version is built to produce useful manual-export Etsy listing packages as quickly as possible while keeping all account, spending, publishing, and customer-facing actions behind a human approval boundary.

The system should feel like a small agent company: a CEO agent coordinates the work, departments occupy visible rooms, agents show what they are working on, and the Board Room produces regular gameplans. The foundation must be expandable for other business ideas and portable later to a Mac/OpenClaw-style always-on runtime once the workflow proves valuable.

## Operating Model

The first release runs multiple autonomous work cycles per day so progress can be checked frequently while the process is still being tuned. Each cycle updates agent statuses, produces research or listing artifacts, and ends with a Board Room update.

Once the process is reliable, the cadence can shift toward one polished daily report plus urgent alerts when a meaningful opportunity, blocker, or required decision appears.

The system starts in sandbox/manual-export mode:

- Agents may research markets, score opportunities, generate concepts, draft listing content, and prepare export packages.
- Agents may not publish listings, spend money, change real account settings, message customers, or take marketplace actions without a later explicit integration and permission system.
- The account connection path is part of the architecture, but not part of v1 execution.

## Recommended Approach

Use a Windows-first foundation that is ready for a later OpenClaw/Mac migration.

This approach gives the fastest path to a working local system while avoiding lock-in to a specific agent runtime. The core app, data model, agent playbooks, task queues, and export format should remain useful even if the execution layer later moves to OpenClaw.

Alternatives considered:

- Build OpenClaw-first: closer to the reference workflow, but adds setup and runtime risk before the Etsy pipeline proves useful.
- Build automation-only first: fastest path to output, but misses the top-down office experience and agent company model.
- Build UI-only first: fastest visual prototype, but delays the revenue-focused Etsy workflow.

The chosen approach is a thin but real office UI plus one real Etsy sandbox pipeline.

## System Architecture

The app has four layers:

1. Office UI
   - Browser-based app showing the top-down office, rooms, agents, task state, Board Room updates, and export queue.
   - Built with React, Vite, and TypeScript.
   - Uses Phaser 3 for the top-down game-like office environment.

2. Agent Orchestrator
   - Runs scheduled work cycles.
   - Assigns tasks to agents.
   - Records status, artifacts, reports, and required decisions.
   - Can run locally on Windows at first and later headlessly on a Mac/OpenClaw box.

3. Etsy Sandbox Pipeline
   - Performs Etsy-focused research and listing preparation.
   - Produces manual-export packages instead of touching a real Etsy account.
   - Stores research rationale, generated concepts, risk notes, and listing drafts.

4. Data Layer
   - Uses Supabase as the preferred database.
   - Stores agents, departments, tasks, runs, ideas, reports, exports, approvals, rejections, and memory.
   - Starts with local generated asset folders and Supabase metadata.
   - Can later move assets to Supabase Storage or another object store.

The agent logic must not depend on the visual office. The office displays task and agent state, but the orchestrator should be able to run without the UI.

## Top-Down Office Visualization

Use Phaser 3 embedded in the React app for the office view. Phaser is a better fit than plain HTML/CSS because agents need to move, animate, sit at desks, enter meetings, and respond to task state changes. Three.js is intentionally deferred because a 2D top-down style matches the reference experience and gets to a useful v1 faster.

Initial rooms:

- CEO Office
- Board Room
- Etsy Department
- Export Center
- Systems Room

Each room has a clear purpose. Agents are visible in rooms and show status through position, animation, icon badges, and an inspectable detail panel. Examples:

- Researching
- Scoring
- Drafting
- Reviewing risk
- Preparing export
- Waiting for approval
- Blocked

The office map can start with simple tile and sprite assets. Later, a separate digital assets department can create improved room packs, agent sprites, and visual resources that may also become sellable products.

## Etsy Department v1

The first department focuses on generating Etsy-ready listing packages without account access.

Agents:

- CEO Agent: sets priorities, reviews department output, writes Board Room summaries, and highlights decisions needed from the user.
- Market Scout: finds product categories, niches, phrases, seasonal angles, style patterns, and competitor signals.
- Opportunity Analyst: scores ideas by demand signal, competition, novelty, production effort, seasonality, and risk.
- Creative Director: converts high-scoring opportunities into print and product concepts.
- Listing Writer: drafts titles, descriptions, tags, materials, buyer-facing positioning, and upload notes.
- Compliance Reviewer: flags trademark, copyright, policy, celebrity, brand-name, medical, financial, and other risky claims.
- Export Manager: packages ready drafts into manual-upload folders and structured data.

Each run should produce a small, reviewable batch. A reasonable starting target is 3-5 candidate product ideas per cycle, with only the strongest ideas moving toward listing drafts.

## Export Package

A completed manual-export package contains:

- Structured listing data as JSON and/or spreadsheet rows.
- Product type recommendation.
- Title.
- Description.
- Tags.
- Pricing suggestion.
- Niche rationale.
- Competition and demand notes.
- Design prompt.
- Mockup prompt or generated mockup path when available.
- Compliance and risk notes.
- Upload checklist.

For the earliest version, generated images can start as prompts and placeholders. Once the pipeline is stable, the system can connect image generation and mockup production.

## Board Room Updates

Every work cycle ends with a Board Room update. The Board Room is both a visual room in the office and a report object in the data model.

Each update should include:

- What each agent completed.
- Top opportunities found.
- Listing packages created or advanced.
- Risks or blocked items.
- Decisions requested from the user.
- Recommended next actions.

The CEO Agent owns the report and should keep it concise enough to scan quickly.

## Feedback And Memory

The system must learn from user review. Approvals, rejections, edits, and notes are recorded as memory and used in later scoring.

Examples:

- Avoid niches the user rejects.
- Prefer product categories the user approves.
- Track repeated compliance risks.
- Remember seasonal opportunities.
- Avoid generating near-duplicate ideas.

The memory system should be explicit and inspectable, not hidden inside prompts only.

## Account Integration Path

The app is designed for future account connection but does not require it in v1.

Future account-connected actions may include:

- Etsy API integration.
- Print-on-demand provider integration.
- Asset upload.
- Listing creation.
- Listing updates.
- Order/customer workflow.

These actions must be permissioned separately. Publishing, spending, account changes, and customer-facing messages should require explicit approval until the user intentionally relaxes that boundary.

## Scheduling

The first version should support multiple scheduled cycles per day. The exact cadence can be configurable, but the system should default to frequent progress updates during early tuning.

Later steady state can shift to one daily Board Room report plus urgent alerts.

The scheduler should be implemented in the agent/orchestrator layer rather than the Phaser UI so it can later run headlessly.

## Data Model

Initial Supabase tables should cover:

- departments
- agents
- agent_statuses
- work_cycles
- tasks
- ideas
- opportunity_scores
- listing_drafts
- export_packages
- board_reports
- review_decisions
- memory_items
- settings

The schema should prioritize traceability: every listing draft should be traceable back to the research, score, agent outputs, and user decisions that produced it.

## Error Handling

The system should record failures as visible task states rather than silently skipping work.

Examples:

- Research source unavailable.
- LLM or image generation failed.
- Supabase write failed.
- Export folder could not be created.
- Compliance review blocked an idea.

Blocked tasks should appear in the office UI and in the Board Room update with a recommended next action.

## Testing And Verification

The first implementation should include focused tests for:

- Agent task state transitions.
- Opportunity scoring.
- Export package generation.
- Supabase data mapping where practical.
- Board Room report creation.

Frontend verification should include Playwright checks for:

- Office view renders.
- Agent statuses appear.
- Selecting an agent opens details.
- Board Room report displays.
- Export queue displays completed packages.

Phaser rendering should be checked in browser screenshots to confirm the office scene is nonblank and agents are visible.

## Migration To Mac/OpenClaw

The initial app runs on the current Windows machine. The long-term path is to move the worker/orchestrator layer to a Mac/OpenClaw-style always-on runtime once the foundation proves useful.

To keep that migration clean:

- Keep agent playbooks separate from UI code.
- Keep scheduling separate from UI code.
- Store persistent state in Supabase.
- Keep exports in a predictable file/folder format.
- Treat external marketplace access as a pluggable integration.

The UI can remain a browser app even if the workers later run somewhere else.

## Out Of Scope For v1

- Direct Etsy publishing.
- Real account automation.
- Customer messaging.
- Paid ad management.
- Automatic purchasing or spending.
- Fully autonomous legal/compliance decisions.
- Multi-marketplace expansion beyond the Etsy foundation.
- 3D office visualization.

## Success Criteria

The v1 foundation is successful when:

- The user can open a local web app and see a top-down agent office.
- Etsy agents visibly work through multiple cycles per day.
- The Board Room produces useful progress updates.
- The system creates manual-export Etsy listing packages.
- The user can approve, reject, or comment on outputs.
- The system remembers feedback for future cycles.
- The architecture can later support account integration and Mac/OpenClaw execution without a rewrite.
