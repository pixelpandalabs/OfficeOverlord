# Etsy Agent Office Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first Windows-local Etsy Agent Office app with a top-down Phaser office, simulated autonomous Etsy department cycles, Supabase-ready persistence boundaries, Board Room reports, review feedback, and manual-export listing packages.

**Architecture:** Create a new `etsy-agent-office` React/Vite/TypeScript app. Keep domain logic, persistence, worker orchestration, export generation, and Phaser rendering in separate modules so the worker layer can later move to Mac/OpenClaw without rewriting the UI.

**Tech Stack:** React, Vite, TypeScript, Phaser 3, Supabase JS client, Vitest, React Testing Library, Playwright, Node scripts.

---

## File Structure

Create a new project at `etsy-agent-office/`.

- `etsy-agent-office/package.json`: scripts and dependencies.
- `etsy-agent-office/index.html`: Vite HTML entry.
- `etsy-agent-office/vite.config.ts`: Vite and Vitest configuration.
- `etsy-agent-office/tsconfig.json`: TypeScript configuration.
- `etsy-agent-office/playwright.config.ts`: browser verification configuration.
- `etsy-agent-office/src/main.tsx`: React entrypoint.
- `etsy-agent-office/src/App.tsx`: top-level app shell.
- `etsy-agent-office/src/styles.css`: full app styling.
- `etsy-agent-office/src/domain/types.ts`: shared domain types.
- `etsy-agent-office/src/domain/seed.ts`: initial departments, rooms, agents, and settings.
- `etsy-agent-office/src/domain/scoring.ts`: opportunity scoring.
- `etsy-agent-office/src/domain/cycles.ts`: autonomous work-cycle generation.
- `etsy-agent-office/src/domain/exports.ts`: manual-export package builder.
- `etsy-agent-office/src/domain/memory.ts`: feedback-to-memory helpers.
- `etsy-agent-office/src/data/repository.ts`: repository interface plus in-memory/local implementation.
- `etsy-agent-office/src/data/supabaseClient.ts`: optional Supabase client creation.
- `etsy-agent-office/src/data/supabaseRepository.ts`: Supabase repository adapter matching the same interface.
- `etsy-agent-office/supabase/schema.sql`: initial Supabase schema for snapshot storage and traceable normalized records.
- `etsy-agent-office/src/office/OfficeScene.ts`: Phaser scene.
- `etsy-agent-office/src/office/OfficeCanvas.tsx`: React wrapper around Phaser.
- `etsy-agent-office/src/ui/AgentDetailPanel.tsx`: selected agent/task details.
- `etsy-agent-office/src/ui/BoardRoomPanel.tsx`: latest Board Room report.
- `etsy-agent-office/src/ui/ExportQueue.tsx`: export package review area.
- `etsy-agent-office/src/ui/ReviewControls.tsx`: approve/reject/comment controls.
- `etsy-agent-office/src/workers/scheduler.ts`: browser-safe cycle scheduler.
- `etsy-agent-office/src/workers/runCycle.ts`: single cycle orchestration.
- `etsy-agent-office/scripts/run-cycle.ts`: command-line cycle runner for future headless execution.
- `etsy-agent-office/scripts/write-export.ts`: command-line export writer.
- `etsy-agent-office/tests/domain/*.test.ts`: domain tests.
- `etsy-agent-office/tests/data/*.test.ts`: repository tests.
- `etsy-agent-office/tests/ui/*.test.tsx`: React component tests.
- `etsy-agent-office/tests/e2e/office.spec.ts`: Playwright verification.
- `etsy-agent-office/exports/.gitkeep`: local export root.

## Task 1: Scaffold The App

**Files:**
- Create: `etsy-agent-office/package.json`
- Create: `etsy-agent-office/index.html`
- Create: `etsy-agent-office/vite.config.ts`
- Create: `etsy-agent-office/tsconfig.json`
- Create: `etsy-agent-office/playwright.config.ts`
- Create: `etsy-agent-office/src/main.tsx`
- Create: `etsy-agent-office/src/App.tsx`
- Create: `etsy-agent-office/src/styles.css`
- Create: `etsy-agent-office/exports/.gitkeep`

- [ ] **Step 1: Create project folders**

Run:

```powershell
New-Item -ItemType Directory -Force etsy-agent-office, etsy-agent-office\src, etsy-agent-office\src\domain, etsy-agent-office\src\data, etsy-agent-office\src\office, etsy-agent-office\src\ui, etsy-agent-office\src\workers, etsy-agent-office\scripts, etsy-agent-office\tests\domain, etsy-agent-office\tests\data, etsy-agent-office\tests\ui, etsy-agent-office\tests\e2e, etsy-agent-office\exports
New-Item -ItemType File -Force etsy-agent-office\exports\.gitkeep
```

Expected: directories exist and no error is printed.

- [ ] **Step 2: Add `package.json`**

Create `etsy-agent-office/package.json`:

```json
{
  "name": "etsy-agent-office",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test",
    "run:cycle": "tsx scripts/run-cycle.ts",
    "write:export": "tsx scripts/write-export.ts"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.45.4",
    "phaser": "^3.85.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@playwright/test": "^1.48.2",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@types/node": "^22.7.5",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.2",
    "jsdom": "^25.0.1",
    "tsx": "^4.19.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.3"
  }
}
```

- [ ] **Step 3: Add config and entry files**

Create `etsy-agent-office/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Etsy Agent Office</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `etsy-agent-office/vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: []
  }
});
```

Create `etsy-agent-office/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src", "tests", "scripts"],
  "references": []
}
```

Create `etsy-agent-office/playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "on-first-retry"
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: true,
    timeout: 120_000
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
```

Create `etsy-agent-office/src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `etsy-agent-office/src/App.tsx`:

```tsx
export function App() {
  return (
    <main className="app-shell">
      <section className="office-stage" aria-label="Top-down office">
        <div className="office-fallback">Etsy Agent Office</div>
      </section>
      <aside className="ops-panel" aria-label="Operations panel">
        <h1>Etsy Agent Office</h1>
        <p>Foundation online. Agent systems are ready for the first build task.</p>
      </aside>
    </main>
  );
}
```

Create `etsy-agent-office/src/styles.css`:

```css
:root {
  color: #17201a;
  background: #f4f0e8;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
textarea {
  font: inherit;
}

.app-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  min-height: 100vh;
  background: #f4f0e8;
}

.office-stage {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #dce5d3;
}

.office-fallback {
  display: grid;
  min-height: 100vh;
  place-items: center;
  color: #23362a;
  font-size: 1.5rem;
  font-weight: 700;
}

.ops-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  border-left: 1px solid #c9c1b3;
  background: #fbfaf7;
  padding: 20px;
}

.ops-panel h1 {
  margin: 0;
  color: #18281d;
  font-size: 1.35rem;
}

.ops-panel p {
  margin: 0;
  color: #4c594f;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .office-stage {
    min-height: 58vh;
  }

  .office-fallback {
    min-height: 58vh;
  }

  .ops-panel {
    border-left: 0;
    border-top: 1px solid #c9c1b3;
  }
}
```

- [ ] **Step 4: Install dependencies**

Run:

```powershell
npm install
```

Expected: `node_modules` and `package-lock.json` are created.

- [ ] **Step 5: Verify scaffold**

Run:

```powershell
npm run build
```

Expected: TypeScript check and Vite build complete successfully.

- [ ] **Step 6: Commit scaffold**

Run:

```powershell
git add etsy-agent-office
git commit -m "feat: scaffold Etsy agent office app"
```

Expected: commit succeeds with the new app scaffold.

## Task 2: Define Domain Types, Seed Office, And Opportunity Scoring

**Files:**
- Create: `etsy-agent-office/src/domain/types.ts`
- Create: `etsy-agent-office/src/domain/seed.ts`
- Create: `etsy-agent-office/src/domain/scoring.ts`
- Test: `etsy-agent-office/tests/domain/scoring.test.ts`

- [ ] **Step 1: Write scoring test**

Create `etsy-agent-office/tests/domain/scoring.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { scoreOpportunity } from "../../src/domain/scoring";
import type { IdeaCandidate } from "../../src/domain/types";

describe("scoreOpportunity", () => {
  it("prioritizes demand, novelty, low effort, and low risk", () => {
    const idea: IdeaCandidate = {
      id: "idea-1",
      cycleId: "cycle-1",
      title: "Retro Pickleball Club Shirt",
      productType: "t-shirt",
      niche: "pickleball",
      rationale: "Rising hobby niche with gift potential.",
      demandSignal: 8,
      competitionSignal: 4,
      noveltySignal: 7,
      productionEffort: 3,
      riskSignal: 2,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea)).toEqual({
      ideaId: "idea-1",
      total: 76,
      demand: 24,
      competition: 12,
      novelty: 14,
      effort: 12,
      risk: 14,
      recommendation: "advance"
    });
  });

  it("blocks high-risk ideas even when demand is strong", () => {
    const idea: IdeaCandidate = {
      id: "idea-2",
      cycleId: "cycle-1",
      title: "Famous Movie Quote Mug",
      productType: "mug",
      niche: "movie fans",
      rationale: "Recognizable quote from a protected franchise.",
      demandSignal: 10,
      competitionSignal: 5,
      noveltySignal: 5,
      productionEffort: 2,
      riskSignal: 9,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea).recommendation).toBe("reject");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- tests/domain/scoring.test.ts
```

Expected: FAIL because `src/domain/scoring.ts` does not exist.

- [ ] **Step 3: Add domain types**

Create `etsy-agent-office/src/domain/types.ts`:

```ts
export type AgentStatus =
  | "idle"
  | "researching"
  | "scoring"
  | "drafting"
  | "reviewing_risk"
  | "preparing_export"
  | "waiting_for_approval"
  | "blocked";

export type AgentRole =
  | "ceo"
  | "market_scout"
  | "opportunity_analyst"
  | "creative_director"
  | "listing_writer"
  | "compliance_reviewer"
  | "export_manager";

export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
}

export interface Department {
  id: string;
  name: string;
  roomId: string;
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  departmentId: string;
  roomId: string;
  status: AgentStatus;
  currentTask: string;
  x: number;
  y: number;
}

export interface WorkCycle {
  id: string;
  startedAt: string;
  completedAt: string;
  summary: string;
}

export interface IdeaCandidate {
  id: string;
  cycleId: string;
  title: string;
  productType: string;
  niche: string;
  rationale: string;
  demandSignal: number;
  competitionSignal: number;
  noveltySignal: number;
  productionEffort: number;
  riskSignal: number;
  createdAt: string;
}

export interface OpportunityScore {
  ideaId: string;
  total: number;
  demand: number;
  competition: number;
  novelty: number;
  effort: number;
  risk: number;
  recommendation: "advance" | "hold" | "reject";
}

export interface ListingDraft {
  id: string;
  ideaId: string;
  productType: string;
  title: string;
  description: string;
  tags: string[];
  priceSuggestion: number;
  designPrompt: string;
  mockupPrompt: string;
  complianceNotes: string[];
  createdAt: string;
}

export interface ExportPackage {
  id: string;
  draftId: string;
  status: "ready_for_review" | "approved" | "rejected";
  folderName: string;
  listingData: ListingDraft;
  uploadChecklist: string[];
  createdAt: string;
}

export interface BoardReport {
  id: string;
  cycleId: string;
  headline: string;
  agentUpdates: Array<{
    agentId: string;
    agentName: string;
    update: string;
  }>;
  opportunities: string[];
  blockers: string[];
  decisionsNeeded: string[];
  nextActions: string[];
  createdAt: string;
}

export interface ReviewDecision {
  id: string;
  exportPackageId: string;
  decision: "approved" | "rejected";
  note: string;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  sourceId: string;
  kind: "preference" | "avoidance" | "risk" | "seasonal";
  text: string;
  createdAt: string;
}

export interface OfficeSnapshot {
  rooms: Room[];
  departments: Department[];
  agents: Agent[];
  latestCycle?: WorkCycle;
  latestReport?: BoardReport;
  ideas: IdeaCandidate[];
  scores: OpportunityScore[];
  drafts: ListingDraft[];
  exports: ExportPackage[];
  memory: MemoryItem[];
}
```

- [ ] **Step 4: Add seed data**

Create `etsy-agent-office/src/domain/seed.ts`:

```ts
import type { Agent, Department, OfficeSnapshot, Room } from "./types";

export const rooms: Room[] = [
  { id: "ceo-office", name: "CEO Office", x: 36, y: 36, width: 220, height: 160, color: 0xd8cbb2 },
  { id: "board-room", name: "Board Room", x: 288, y: 36, width: 320, height: 160, color: 0xcad8c1 },
  { id: "etsy-dept", name: "Etsy Department", x: 36, y: 232, width: 380, height: 260, color: 0xd7e2ea },
  { id: "export-center", name: "Export Center", x: 448, y: 232, width: 220, height: 260, color: 0xead7cf },
  { id: "systems-room", name: "Systems Room", x: 700, y: 36, width: 220, height: 456, color: 0xd8d4e8 }
];

export const departments: Department[] = [
  { id: "executive", name: "Executive", roomId: "ceo-office" },
  { id: "board", name: "Board Room", roomId: "board-room" },
  { id: "etsy", name: "Etsy Department", roomId: "etsy-dept" },
  { id: "exports", name: "Export Center", roomId: "export-center" },
  { id: "systems", name: "Systems", roomId: "systems-room" }
];

export const agents: Agent[] = [
  { id: "agent-ceo", name: "CEO Agent", role: "ceo", departmentId: "executive", roomId: "ceo-office", status: "idle", currentTask: "Waiting for the next Board Room cycle.", x: 136, y: 116 },
  { id: "agent-scout", name: "Market Scout", role: "market_scout", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Monitoring Etsy opportunity spaces.", x: 104, y: 312 },
  { id: "agent-analyst", name: "Opportunity Analyst", role: "opportunity_analyst", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to score new ideas.", x: 208, y: 312 },
  { id: "agent-creative", name: "Creative Director", role: "creative_director", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to turn research into concepts.", x: 312, y: 312 },
  { id: "agent-writer", name: "Listing Writer", role: "listing_writer", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to draft listing copy.", x: 104, y: 414 },
  { id: "agent-compliance", name: "Compliance Reviewer", role: "compliance_reviewer", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Watching for marketplace and IP risk.", x: 208, y: 414 },
  { id: "agent-export", name: "Export Manager", role: "export_manager", departmentId: "exports", roomId: "export-center", status: "idle", currentTask: "Ready to package reviewable listings.", x: 558, y: 362 }
];

export function createInitialSnapshot(): OfficeSnapshot {
  return {
    rooms,
    departments,
    agents,
    ideas: [],
    scores: [],
    drafts: [],
    exports: [],
    memory: []
  };
}
```

- [ ] **Step 5: Add scoring implementation**

Create `etsy-agent-office/src/domain/scoring.ts`:

```ts
import type { IdeaCandidate, OpportunityScore } from "./types";

function clampSignal(value: number): number {
  return Math.max(0, Math.min(10, Math.round(value)));
}

export function scoreOpportunity(idea: IdeaCandidate): OpportunityScore {
  const demand = clampSignal(idea.demandSignal) * 3;
  const competition = (10 - clampSignal(idea.competitionSignal)) * 2;
  const novelty = clampSignal(idea.noveltySignal) * 2;
  const effort = (10 - clampSignal(idea.productionEffort)) * 1.7;
  const risk = (10 - clampSignal(idea.riskSignal)) * 1.7;
  const total = Math.round(demand + competition + novelty + effort + risk);

  let recommendation: OpportunityScore["recommendation"] = "hold";
  if (idea.riskSignal >= 8) {
    recommendation = "reject";
  } else if (total >= 70) {
    recommendation = "advance";
  } else if (total < 45) {
    recommendation = "reject";
  }

  return {
    ideaId: idea.id,
    total,
    demand,
    competition,
    novelty,
    effort: Math.round(effort),
    risk: Math.round(risk),
    recommendation
  };
}
```

- [ ] **Step 6: Verify domain tests**

Run:

```powershell
npm test -- tests/domain/scoring.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit domain foundation**

Run:

```powershell
git add etsy-agent-office/src/domain etsy-agent-office/tests/domain/scoring.test.ts
git commit -m "feat: add Etsy office domain foundation"
```

Expected: commit succeeds.

## Task 3: Build Work Cycle Generation

**Files:**
- Create: `etsy-agent-office/src/domain/cycles.ts`
- Test: `etsy-agent-office/tests/domain/cycles.test.ts`

- [ ] **Step 1: Write cycle-generation test**

Create `etsy-agent-office/tests/domain/cycles.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";
import { runSyntheticEtsyCycle } from "../../src/domain/cycles";

describe("runSyntheticEtsyCycle", () => {
  it("creates a complete cycle with ideas, scores, drafts, exports, and a board report", () => {
    const snapshot = createInitialSnapshot();
    const result = runSyntheticEtsyCycle(snapshot, new Date("2026-05-21T12:00:00.000Z"));

    expect(result.latestCycle?.summary).toContain("Etsy sandbox cycle");
    expect(result.ideas).toHaveLength(3);
    expect(result.scores.length).toBeGreaterThanOrEqual(3);
    expect(result.drafts.length).toBeGreaterThanOrEqual(1);
    expect(result.exports.length).toBeGreaterThanOrEqual(1);
    expect(result.latestReport?.decisionsNeeded[0]).toContain("Review");
    expect(result.agents.find((agent) => agent.id === "agent-export")?.status).toBe("waiting_for_approval");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- tests/domain/cycles.test.ts
```

Expected: FAIL because `runSyntheticEtsyCycle` is missing.

- [ ] **Step 3: Add cycle implementation**

Create `etsy-agent-office/src/domain/cycles.ts`:

```ts
import { scoreOpportunity } from "./scoring";
import type { BoardReport, ExportPackage, IdeaCandidate, ListingDraft, OfficeSnapshot, WorkCycle } from "./types";

function iso(date: Date): string {
  return date.toISOString();
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function runSyntheticEtsyCycle(snapshot: OfficeSnapshot, now = new Date()): OfficeSnapshot {
  const cycleId = `cycle-${now.getTime()}`;
  const createdAt = iso(now);
  const cycle: WorkCycle = {
    id: cycleId,
    startedAt: createdAt,
    completedAt: createdAt,
    summary: "Etsy sandbox cycle completed with new opportunities and reviewable exports."
  };

  const ideas: IdeaCandidate[] = [
    {
      id: `${cycleId}-idea-1`,
      cycleId,
      title: "Retro Pickleball Club Shirt",
      productType: "t-shirt",
      niche: "pickleball gifts",
      rationale: "A hobby niche with active buyers, strong gift intent, and room for vintage club styling.",
      demandSignal: 8,
      competitionSignal: 4,
      noveltySignal: 7,
      productionEffort: 3,
      riskSignal: 2,
      createdAt
    },
    {
      id: `${cycleId}-idea-2`,
      cycleId,
      title: "Bookish Garden Club Tote",
      productType: "tote bag",
      niche: "reading and gardening",
      rationale: "Combines two evergreen identity niches with low production complexity.",
      demandSignal: 7,
      competitionSignal: 5,
      noveltySignal: 8,
      productionEffort: 2,
      riskSignal: 1,
      createdAt
    },
    {
      id: `${cycleId}-idea-3`,
      cycleId,
      title: "Protected Franchise Quote Mug",
      productType: "mug",
      niche: "movie fans",
      rationale: "Demand is visible, but the concept leans on protected entertainment IP.",
      demandSignal: 9,
      competitionSignal: 7,
      noveltySignal: 3,
      productionEffort: 2,
      riskSignal: 9,
      createdAt
    }
  ];

  const scores = ideas.map(scoreOpportunity);
  const advancedIdeas = ideas.filter((idea) => scores.find((score) => score.ideaId === idea.id)?.recommendation === "advance");

  const drafts: ListingDraft[] = advancedIdeas.map((idea) => ({
    id: `${idea.id}-draft`,
    ideaId: idea.id,
    productType: idea.productType,
    title: `${idea.title} | Gift Ready ${idea.productType}`,
    description: `${idea.title} concept for ${idea.niche}. This draft is prepared for manual review before any Etsy upload.`,
    tags: [idea.niche, idea.productType, "gift idea", "retro style", "print on demand"].slice(0, 5),
    priceSuggestion: idea.productType === "tote bag" ? 22 : 28,
    designPrompt: `Create a clean print design for "${idea.title}" with original lettering, no brand names, and no copyrighted characters.`,
    mockupPrompt: `Create a bright marketplace mockup showing the ${idea.productType} clearly on a neutral background.`,
    complianceNotes: ["No brand names detected in the draft concept.", "Manual trademark search required before upload."],
    createdAt
  }));

  const exportPackages: ExportPackage[] = drafts.map((draft) => ({
    id: `${draft.id}-export`,
    draftId: draft.id,
    status: "ready_for_review",
    folderName: `${createdAt.slice(0, 10)}-${slug(draft.title)}`,
    listingData: draft,
    uploadChecklist: [
      "Review title for Etsy readability.",
      "Run trademark search before upload.",
      "Generate final artwork and product mockup.",
      "Confirm production cost and shipping profile.",
      "Manually upload only after approval."
    ],
    createdAt
  }));

  const boardReport: BoardReport = {
    id: `${cycleId}-board-report`,
    cycleId,
    headline: "Etsy department found reviewable print-on-demand opportunities.",
    agentUpdates: [
      { agentId: "agent-scout", agentName: "Market Scout", update: "Found three sandbox opportunities across hobby, lifestyle, and protected-IP risk examples." },
      { agentId: "agent-analyst", agentName: "Opportunity Analyst", update: "Advanced low-risk ideas and rejected the high-risk franchise concept." },
      { agentId: "agent-creative", agentName: "Creative Director", update: "Created original design directions for advanced ideas." },
      { agentId: "agent-writer", agentName: "Listing Writer", update: "Drafted listing copy and tags for reviewable exports." },
      { agentId: "agent-compliance", agentName: "Compliance Reviewer", update: "Flagged manual trademark search as required before upload." },
      { agentId: "agent-export", agentName: "Export Manager", update: "Packaged drafts into manual-review export records." }
    ],
    opportunities: advancedIdeas.map((idea) => idea.title),
    blockers: ["Live Etsy account access is intentionally disabled for v1."],
    decisionsNeeded: [`Review ${exportPackages.length} export package${exportPackages.length === 1 ? "" : "s"} before any manual upload.`],
    nextActions: ["Approve, reject, or comment on the export queue.", "Use feedback to tune the next cycle."],
    createdAt
  };

  return {
    ...snapshot,
    latestCycle: cycle,
    latestReport: boardReport,
    ideas: [...snapshot.ideas, ...ideas],
    scores: [...snapshot.scores, ...scores],
    drafts: [...snapshot.drafts, ...drafts],
    exports: [...snapshot.exports, ...exportPackages],
    agents: snapshot.agents.map((agent) => {
      if (agent.id === "agent-export") {
        return { ...agent, status: "waiting_for_approval", currentTask: "Export packages are ready for review." };
      }
      if (agent.departmentId === "etsy") {
        return { ...agent, status: "idle", currentTask: "Cycle complete. Waiting for next scheduled run." };
      }
      if (agent.id === "agent-ceo") {
        return { ...agent, roomId: "board-room", status: "idle", currentTask: "Board Room report is ready." };
      }
      return agent;
    })
  };
}
```

- [ ] **Step 4: Verify cycle tests**

Run:

```powershell
npm test -- tests/domain/cycles.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit work-cycle generation**

Run:

```powershell
git add etsy-agent-office/src/domain/cycles.ts etsy-agent-office/tests/domain/cycles.test.ts
git commit -m "feat: generate Etsy agent work cycles"
```

Expected: commit succeeds.

## Task 4: Add Repository Boundary And Supabase Client

**Files:**
- Create: `etsy-agent-office/src/data/repository.ts`
- Create: `etsy-agent-office/src/data/supabaseClient.ts`
- Create: `etsy-agent-office/src/data/supabaseRepository.ts`
- Create: `etsy-agent-office/supabase/schema.sql`
- Test: `etsy-agent-office/tests/data/repository.test.ts`

- [ ] **Step 1: Write repository test**

Create `etsy-agent-office/tests/data/repository.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";
import { createMemoryRepository } from "../../src/data/repository";

describe("createMemoryRepository", () => {
  it("loads and saves office snapshots", async () => {
    const repository = createMemoryRepository(createInitialSnapshot());
    const first = await repository.loadSnapshot();

    const updated = {
      ...first,
      memory: [
        {
          id: "memory-1",
          sourceId: "review-1",
          kind: "preference" as const,
          text: "Prefer clean hobby niches with low IP risk.",
          createdAt: "2026-05-21T12:00:00.000Z"
        }
      ]
    };

    await repository.saveSnapshot(updated);
    const second = await repository.loadSnapshot();

    expect(second.memory[0].text).toBe("Prefer clean hobby niches with low IP risk.");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- tests/data/repository.test.ts
```

Expected: FAIL because `src/data/repository.ts` does not exist.

- [ ] **Step 3: Add repository interface and memory implementation**

Create `etsy-agent-office/src/data/repository.ts`:

```ts
import type { OfficeSnapshot } from "../domain/types";

export interface OfficeRepository {
  loadSnapshot(): Promise<OfficeSnapshot>;
  saveSnapshot(snapshot: OfficeSnapshot): Promise<void>;
}

export function cloneSnapshot(snapshot: OfficeSnapshot): OfficeSnapshot {
  return JSON.parse(JSON.stringify(snapshot)) as OfficeSnapshot;
}

export function createMemoryRepository(initialSnapshot: OfficeSnapshot): OfficeRepository {
  let snapshot = cloneSnapshot(initialSnapshot);

  return {
    async loadSnapshot() {
      return cloneSnapshot(snapshot);
    },
    async saveSnapshot(nextSnapshot) {
      snapshot = cloneSnapshot(nextSnapshot);
    }
  };
}

export function createLocalStorageRepository(key: string, initialSnapshot: OfficeSnapshot): OfficeRepository {
  return {
    async loadSnapshot() {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        return cloneSnapshot(initialSnapshot);
      }
      return JSON.parse(raw) as OfficeSnapshot;
    },
    async saveSnapshot(nextSnapshot) {
      window.localStorage.setItem(key, JSON.stringify(nextSnapshot));
    }
  };
}
```

- [ ] **Step 4: Add Supabase client and adapter skeleton**

Create `etsy-agent-office/src/data/supabaseClient.ts`:

```ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function createOptionalSupabaseClient(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey);
}
```

Create `etsy-agent-office/src/data/supabaseRepository.ts`:

```ts
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OfficeSnapshot } from "../domain/types";
import { cloneSnapshot, type OfficeRepository } from "./repository";

export function createSupabaseRepository(client: SupabaseClient, fallbackSnapshot: OfficeSnapshot): OfficeRepository {
  const snapshotId = "default-office";

  return {
    async loadSnapshot() {
      const { data, error } = await client
        .from("office_snapshots")
        .select("snapshot")
        .eq("id", snapshotId)
        .maybeSingle();

      if (error) {
        throw new Error(`Failed to load Supabase office snapshot: ${error.message}`);
      }

      return data?.snapshot ? (data.snapshot as OfficeSnapshot) : cloneSnapshot(fallbackSnapshot);
    },
    async saveSnapshot(snapshot) {
      const { error } = await client.from("office_snapshots").upsert({
        id: snapshotId,
        snapshot,
        updated_at: new Date().toISOString()
      });

      if (error) {
        throw new Error(`Failed to save Supabase office snapshot: ${error.message}`);
      }
    }
  };
}
```

- [ ] **Step 5: Add Supabase schema**

Create directory:

```powershell
New-Item -ItemType Directory -Force etsy-agent-office\supabase
```

Create `etsy-agent-office/supabase/schema.sql`:

```sql
create table if not exists public.office_snapshots (
  id text primary key,
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.departments (
  id text primary key,
  name text not null,
  room_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id text primary key,
  name text not null,
  role text not null,
  department_id text not null,
  room_id text not null,
  status text not null,
  current_task text not null,
  x integer not null,
  y integer not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.work_cycles (
  id text primary key,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  summary text not null
);

create table if not exists public.ideas (
  id text primary key,
  cycle_id text not null,
  title text not null,
  product_type text not null,
  niche text not null,
  rationale text not null,
  demand_signal integer not null,
  competition_signal integer not null,
  novelty_signal integer not null,
  production_effort integer not null,
  risk_signal integer not null,
  created_at timestamptz not null
);

create table if not exists public.opportunity_scores (
  idea_id text primary key,
  total integer not null,
  demand numeric not null,
  competition numeric not null,
  novelty numeric not null,
  effort integer not null,
  risk integer not null,
  recommendation text not null
);

create table if not exists public.listing_drafts (
  id text primary key,
  idea_id text not null,
  product_type text not null,
  title text not null,
  description text not null,
  tags text[] not null,
  price_suggestion numeric not null,
  design_prompt text not null,
  mockup_prompt text not null,
  compliance_notes text[] not null,
  created_at timestamptz not null
);

create table if not exists public.export_packages (
  id text primary key,
  draft_id text not null,
  status text not null,
  folder_name text not null,
  listing_data jsonb not null,
  upload_checklist text[] not null,
  created_at timestamptz not null
);

create table if not exists public.board_reports (
  id text primary key,
  cycle_id text not null,
  headline text not null,
  agent_updates jsonb not null,
  opportunities text[] not null,
  blockers text[] not null,
  decisions_needed text[] not null,
  next_actions text[] not null,
  created_at timestamptz not null
);

create table if not exists public.review_decisions (
  id text primary key,
  export_package_id text not null,
  decision text not null,
  note text not null,
  created_at timestamptz not null
);

create table if not exists public.memory_items (
  id text primary key,
  source_id text not null,
  kind text not null,
  text text not null,
  created_at timestamptz not null
);

create table if not exists public.settings (
  id text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
```

- [ ] **Step 6: Verify repository tests**

Run:

```powershell
npm test -- tests/data/repository.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit repository boundary**

Run:

```powershell
git add etsy-agent-office/src/data etsy-agent-office/tests/data/repository.test.ts etsy-agent-office/supabase/schema.sql
git commit -m "feat: add office repository boundary"
```

Expected: commit succeeds.

## Task 5: Add Export Package Serialization And Feedback Memory

**Files:**
- Create: `etsy-agent-office/src/domain/exports.ts`
- Create: `etsy-agent-office/src/domain/memory.ts`
- Test: `etsy-agent-office/tests/domain/exports.test.ts`
- Test: `etsy-agent-office/tests/domain/memory.test.ts`

- [ ] **Step 1: Write export serialization test**

Create `etsy-agent-office/tests/domain/exports.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildExportManifest } from "../../src/domain/exports";
import type { ExportPackage } from "../../src/domain/types";

describe("buildExportManifest", () => {
  it("creates a reviewable manifest from an export package", () => {
    const pkg: ExportPackage = {
      id: "export-1",
      draftId: "draft-1",
      status: "ready_for_review",
      folderName: "2026-05-21-retro-pickleball-club-shirt",
      createdAt: "2026-05-21T12:00:00.000Z",
      uploadChecklist: ["Run trademark search before upload."],
      listingData: {
        id: "draft-1",
        ideaId: "idea-1",
        productType: "t-shirt",
        title: "Retro Pickleball Club Shirt",
        description: "A manual-review Etsy listing draft.",
        tags: ["pickleball", "shirt"],
        priceSuggestion: 28,
        designPrompt: "Create an original retro pickleball design.",
        mockupPrompt: "Show shirt clearly on a neutral background.",
        complianceNotes: ["Manual trademark search required."],
        createdAt: "2026-05-21T12:00:00.000Z"
      }
    };

    expect(buildExportManifest(pkg)).toContain("Retro Pickleball Club Shirt");
    expect(buildExportManifest(pkg)).toContain("Manual upload only after approval.");
  });
});
```

- [ ] **Step 2: Write memory test**

Create `etsy-agent-office/tests/domain/memory.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { decisionToMemory } from "../../src/domain/memory";

describe("decisionToMemory", () => {
  it("turns approval notes into preference memory", () => {
    const memory = decisionToMemory({
      id: "decision-1",
      exportPackageId: "export-1",
      decision: "approved",
      note: "I like original hobby niches with clean text designs.",
      createdAt: "2026-05-21T12:00:00.000Z"
    });

    expect(memory.kind).toBe("preference");
    expect(memory.text).toContain("clean text designs");
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run:

```powershell
npm test -- tests/domain/exports.test.ts tests/domain/memory.test.ts
```

Expected: FAIL because the implementation files do not exist.

- [ ] **Step 4: Add export serialization**

Create `etsy-agent-office/src/domain/exports.ts`:

```ts
import type { ExportPackage } from "./types";

export function buildExportManifest(pkg: ExportPackage): string {
  const draft = pkg.listingData;
  return [
    `# ${draft.title}`,
    "",
    `Export ID: ${pkg.id}`,
    `Draft ID: ${pkg.draftId}`,
    `Status: ${pkg.status}`,
    `Created: ${pkg.createdAt}`,
    "",
    "## Listing",
    "",
    `Product type suggestion: ${draft.productType}`,
    `Price suggestion: $${draft.priceSuggestion.toFixed(2)}`,
    "",
    "## Description",
    "",
    draft.description,
    "",
    "## Tags",
    "",
    draft.tags.join(", "),
    "",
    "## Design Prompt",
    "",
    draft.designPrompt,
    "",
    "## Mockup Prompt",
    "",
    draft.mockupPrompt,
    "",
    "## Compliance Notes",
    "",
    ...draft.complianceNotes.map((note) => `- ${note}`),
    "",
    "## Upload Checklist",
    "",
    ...pkg.uploadChecklist.map((item) => `- ${item}`),
    "- Manual upload only after approval."
  ].join("\n");
}

export function buildListingJson(pkg: ExportPackage): string {
  return JSON.stringify(
    {
      id: pkg.id,
      status: pkg.status,
      folderName: pkg.folderName,
      listing: pkg.listingData,
      uploadChecklist: [...pkg.uploadChecklist, "Manual upload only after approval."]
    },
    null,
    2
  );
}
```

- [ ] **Step 5: Add memory helper**

Create `etsy-agent-office/src/domain/memory.ts`:

```ts
import type { MemoryItem, ReviewDecision } from "./types";

export function decisionToMemory(decision: ReviewDecision): MemoryItem {
  return {
    id: `memory-${decision.id}`,
    sourceId: decision.id,
    kind: decision.decision === "approved" ? "preference" : "avoidance",
    text:
      decision.decision === "approved"
        ? `User approved export ${decision.exportPackageId}: ${decision.note}`
        : `User rejected export ${decision.exportPackageId}: ${decision.note}`,
    createdAt: decision.createdAt
  };
}
```

- [ ] **Step 6: Verify tests**

Run:

```powershell
npm test -- tests/domain/exports.test.ts tests/domain/memory.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit export and memory helpers**

Run:

```powershell
git add etsy-agent-office/src/domain/exports.ts etsy-agent-office/src/domain/memory.ts etsy-agent-office/tests/domain/exports.test.ts etsy-agent-office/tests/domain/memory.test.ts
git commit -m "feat: add export manifests and feedback memory"
```

Expected: commit succeeds.

## Task 6: Build React App State And Panels

**Files:**
- Modify: `etsy-agent-office/src/App.tsx`
- Create: `etsy-agent-office/src/workers/runCycle.ts`
- Create: `etsy-agent-office/src/ui/AgentDetailPanel.tsx`
- Create: `etsy-agent-office/src/ui/BoardRoomPanel.tsx`
- Create: `etsy-agent-office/src/ui/ExportQueue.tsx`
- Create: `etsy-agent-office/src/ui/ReviewControls.tsx`
- Modify: `etsy-agent-office/src/styles.css`
- Test: `etsy-agent-office/tests/ui/App.test.tsx`

- [ ] **Step 1: Write App test**

Create `etsy-agent-office/tests/ui/App.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";

describe("App", () => {
  it("runs a cycle and shows board room and export queue output", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByText(/Etsy department found reviewable/i)).toBeInTheDocument();
    expect(screen.getByText(/Retro Pickleball Club Shirt/i)).toBeInTheDocument();
    fireEvent.change(screen.getAllByLabelText(/Review note/i)[0], {
      target: { value: "This clean hobby niche is a good direction." }
    });
    fireEvent.click(screen.getAllByRole("button", { name: /Approve/i })[0]);

    expect(await screen.findByText("approved")).toBeInTheDocument();
    expect(await screen.findByText("Memory items: 1")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm test -- tests/ui/App.test.tsx
```

Expected: FAIL because the app does not have cycle controls or panels.

- [ ] **Step 3: Add single-cycle worker**

Create `etsy-agent-office/src/workers/runCycle.ts`:

```ts
import { runSyntheticEtsyCycle } from "../domain/cycles";
import type { OfficeRepository } from "../data/repository";
import type { OfficeSnapshot } from "../domain/types";

export async function runCycle(repository: OfficeRepository): Promise<OfficeSnapshot> {
  const snapshot = await repository.loadSnapshot();
  const updated = runSyntheticEtsyCycle(snapshot);
  await repository.saveSnapshot(updated);
  return updated;
}
```

- [ ] **Step 4: Add UI panels**

Create `etsy-agent-office/src/ui/AgentDetailPanel.tsx`:

```tsx
import type { Agent } from "../domain/types";

interface AgentDetailPanelProps {
  agents: Agent[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
}

export function AgentDetailPanel({ agents, selectedAgentId, onSelectAgent }: AgentDetailPanelProps) {
  const selected = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];

  return (
    <section className="panel-section" aria-label="Agent details">
      <h2>Agents</h2>
      <div className="agent-list">
        {agents.map((agent) => (
          <button
            key={agent.id}
            className={agent.id === selected.id ? "agent-row active" : "agent-row"}
            onClick={() => onSelectAgent(agent.id)}
          >
            <span>{agent.name}</span>
            <small>{agent.status.replaceAll("_", " ")}</small>
          </button>
        ))}
      </div>
      <div className="detail-block">
        <h3>{selected.name}</h3>
        <p>{selected.currentTask}</p>
      </div>
    </section>
  );
}
```

Create `etsy-agent-office/src/ui/BoardRoomPanel.tsx`:

```tsx
import type { BoardReport } from "../domain/types";

interface BoardRoomPanelProps {
  report?: BoardReport;
}

export function BoardRoomPanel({ report }: BoardRoomPanelProps) {
  return (
    <section className="panel-section" aria-label="Board Room report">
      <h2>Board Room</h2>
      {report ? (
        <>
          <h3>{report.headline}</h3>
          <ul>
            {report.agentUpdates.map((update) => (
              <li key={update.agentId}>
                <strong>{update.agentName}:</strong> {update.update}
              </li>
            ))}
          </ul>
          <h3>Decisions Needed</h3>
          <ul>
            {report.decisionsNeeded.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>No Board Room report yet. Run a cycle to generate the first update.</p>
      )}
    </section>
  );
}
```

Create `etsy-agent-office/src/ui/ReviewControls.tsx`:

```tsx
import { useState } from "react";

interface ReviewControlsProps {
  packageId: string;
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ReviewControls({ packageId, onApprove, onReject }: ReviewControlsProps) {
  const [note, setNote] = useState("");

  return (
    <div className="review-controls">
      <label>
        Review note
        <textarea value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="review-actions">
        <button onClick={() => onApprove(packageId, note)}>Approve</button>
        <button onClick={() => onReject(packageId, note)}>Reject</button>
      </div>
    </div>
  );
}
```

Create `etsy-agent-office/src/ui/ExportQueue.tsx`:

```tsx
import type { ExportPackage } from "../domain/types";
import { ReviewControls } from "./ReviewControls";

interface ExportQueueProps {
  exports: ExportPackage[];
  onApprove: (packageId: string, note: string) => void;
  onReject: (packageId: string, note: string) => void;
}

export function ExportQueue({ exports, onApprove, onReject }: ExportQueueProps) {
  return (
    <section className="panel-section" aria-label="Export queue">
      <h2>Export Queue</h2>
      {exports.length === 0 ? (
        <p>No export packages yet.</p>
      ) : (
        <div className="export-list">
          {exports.map((pkg) => (
            <article className="export-card" key={pkg.id}>
              <h3>{pkg.listingData.title}</h3>
              <p>{pkg.listingData.description}</p>
              <p>
                <strong>Status:</strong> {pkg.status.replaceAll("_", " ")}
              </p>
              <ReviewControls packageId={pkg.id} onApprove={onApprove} onReject={onReject} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 5: Wire App state**

Replace `etsy-agent-office/src/App.tsx`:

```tsx
import { useMemo, useState } from "react";
import { createMemoryRepository } from "./data/repository";
import { decisionToMemory } from "./domain/memory";
import { createInitialSnapshot } from "./domain/seed";
import type { OfficeSnapshot, ReviewDecision } from "./domain/types";
import { AgentDetailPanel } from "./ui/AgentDetailPanel";
import { BoardRoomPanel } from "./ui/BoardRoomPanel";
import { ExportQueue } from "./ui/ExportQueue";
import { runCycle } from "./workers/runCycle";

export function App() {
  const initialSnapshot = useMemo(() => createInitialSnapshot(), []);
  const repository = useMemo(() => createMemoryRepository(initialSnapshot), [initialSnapshot]);
  const [snapshot, setSnapshot] = useState<OfficeSnapshot>(initialSnapshot);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("agent-ceo");

  async function handleRunCycle() {
    const updated = await runCycle(repository);
    setSnapshot(updated);
  }

  async function updateExportStatus(packageId: string, status: "approved" | "rejected", note: string) {
    const createdAt = new Date().toISOString();
    const decision: ReviewDecision = {
      id: `decision-${packageId}-${createdAt}`,
      exportPackageId: packageId,
      decision: status,
      note: note.trim() || "No note provided.",
      createdAt
    };
    const updated: OfficeSnapshot = {
      ...snapshot,
      exports: snapshot.exports.map((pkg) => (pkg.id === packageId ? { ...pkg, status } : pkg)),
      memory: [...snapshot.memory, decisionToMemory(decision)]
    };
    await repository.saveSnapshot(updated);
    setSnapshot(updated);
  }

  return (
    <main className="app-shell">
      <section className="office-stage" aria-label="Top-down office">
        <div className="office-fallback">Etsy Agent Office</div>
      </section>
      <aside className="ops-panel" aria-label="Operations panel">
        <header className="ops-header">
          <div>
            <h1>Etsy Agent Office</h1>
            <p>Sandbox mode. Manual export only.</p>
          </div>
          <button className="primary-action" onClick={handleRunCycle}>Run cycle</button>
        </header>
        <AgentDetailPanel agents={snapshot.agents} selectedAgentId={selectedAgentId} onSelectAgent={setSelectedAgentId} />
        <BoardRoomPanel report={snapshot.latestReport} />
        <p className="memory-count">Memory items: {snapshot.memory.length}</p>
        <ExportQueue
          exports={snapshot.exports}
          onApprove={(packageId, note) => updateExportStatus(packageId, "approved", note)}
          onReject={(packageId, note) => updateExportStatus(packageId, "rejected", note)}
        />
      </aside>
    </main>
  );
}
```

- [ ] **Step 6: Extend styling**

Append to `etsy-agent-office/src/styles.css`:

```css
.ops-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.primary-action,
.review-controls button,
.agent-row {
  border: 1px solid #a9b29f;
  background: #fffdf8;
  color: #17201a;
  cursor: pointer;
}

.primary-action {
  min-height: 40px;
  border-color: #2e6f4e;
  background: #2e6f4e;
  color: #fff;
  padding: 0 14px;
  font-weight: 700;
}

.panel-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid #ddd5c8;
  padding-top: 16px;
}

.panel-section h2,
.panel-section h3 {
  margin: 0;
}

.panel-section h2 {
  font-size: 1rem;
}

.panel-section h3 {
  font-size: 0.92rem;
}

.panel-section ul {
  margin: 0;
  padding-left: 18px;
}

.agent-list,
.export-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 40px;
  border-radius: 6px;
  padding: 8px 10px;
  text-align: left;
}

.agent-row.active {
  border-color: #2e6f4e;
  background: #e8f1e6;
}

.agent-row small {
  color: #637166;
  white-space: nowrap;
}

.detail-block,
.export-card {
  border: 1px solid #ddd5c8;
  border-radius: 6px;
  background: #fffdf8;
  padding: 12px;
}

.detail-block p,
.export-card p {
  margin: 6px 0 0;
}

.review-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.review-controls label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #4c594f;
  font-size: 0.84rem;
  font-weight: 700;
}

.review-controls textarea {
  min-height: 64px;
  resize: vertical;
  border: 1px solid #c9c1b3;
  border-radius: 6px;
  padding: 8px;
  background: #fff;
  color: #17201a;
}

.review-actions {
  display: flex;
  gap: 8px;
}

.review-actions button {
  min-height: 34px;
  border-radius: 6px;
  padding: 0 10px;
}

.memory-count {
  margin: 0;
  color: #4c594f;
  font-weight: 700;
}
```

- [ ] **Step 7: Verify UI test**

Run:

```powershell
npm test -- tests/ui/App.test.tsx
```

Expected: PASS.

- [ ] **Step 8: Commit React panels**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/src/styles.css etsy-agent-office/src/ui etsy-agent-office/src/workers/runCycle.ts etsy-agent-office/tests/ui/App.test.tsx
git commit -m "feat: add Etsy office operations panels"
```

Expected: commit succeeds.

## Task 7: Add Phaser Top-Down Office

**Files:**
- Create: `etsy-agent-office/src/office/OfficeScene.ts`
- Create: `etsy-agent-office/src/office/OfficeCanvas.tsx`
- Modify: `etsy-agent-office/src/App.tsx`
- Modify: `etsy-agent-office/src/styles.css`

- [ ] **Step 1: Add Phaser scene**

Create `etsy-agent-office/src/office/OfficeScene.ts`:

```ts
import Phaser from "phaser";
import type { Agent, OfficeSnapshot, Room } from "../domain/types";

export class OfficeScene extends Phaser.Scene {
  private snapshot: OfficeSnapshot;
  private agentSprites = new Map<string, Phaser.GameObjects.Arc>();
  private statusLabels = new Map<string, Phaser.GameObjects.Text>();

  constructor(snapshot: OfficeSnapshot) {
    super("OfficeScene");
    this.snapshot = snapshot;
  }

  updateSnapshot(snapshot: OfficeSnapshot) {
    this.snapshot = snapshot;
    this.renderAgents(snapshot.agents);
  }

  create() {
    this.cameras.main.setBackgroundColor("#dce5d3");
    this.renderRooms(this.snapshot.rooms);
    this.renderAgents(this.snapshot.agents);
  }

  private renderRooms(rooms: Room[]) {
    rooms.forEach((room) => {
      const graphics = this.add.graphics();
      graphics.fillStyle(room.color, 1);
      graphics.fillRoundedRect(room.x, room.y, room.width, room.height, 8);
      graphics.lineStyle(2, 0x6d755f, 1);
      graphics.strokeRoundedRect(room.x, room.y, room.width, room.height, 8);
      this.add.text(room.x + 12, room.y + 10, room.name, {
        color: "#1f2d23",
        fontFamily: "Arial",
        fontSize: "15px",
        fontStyle: "bold"
      });
    });
  }

  private renderAgents(agents: Agent[]) {
    agents.forEach((agent) => {
      const color = this.colorForStatus(agent.status);
      let sprite = this.agentSprites.get(agent.id);
      let label = this.statusLabels.get(agent.id);

      if (!sprite) {
        sprite = this.add.circle(agent.x, agent.y, 16, color).setStrokeStyle(2, 0x17201a);
        this.agentSprites.set(agent.id, sprite);
        this.add.text(agent.x - 34, agent.y + 22, agent.name.replace(" Agent", ""), {
          color: "#17201a",
          fontFamily: "Arial",
          fontSize: "11px"
        });
      }

      if (!label) {
        label = this.add.text(agent.x - 36, agent.y - 34, agent.status.replaceAll("_", " "), {
          backgroundColor: "#fffdf8",
          color: "#17201a",
          fontFamily: "Arial",
          fontSize: "10px",
          padding: { x: 4, y: 2 }
        });
        this.statusLabels.set(agent.id, label);
      }

      sprite.setPosition(agent.x, agent.y);
      sprite.setFillStyle(color);
      label.setPosition(agent.x - 36, agent.y - 34);
      label.setText(agent.status.replaceAll("_", " "));
    });
  }

  private colorForStatus(status: Agent["status"]): number {
    if (status === "waiting_for_approval") return 0xf2b84b;
    if (status === "blocked") return 0xc84f4f;
    if (status === "idle") return 0x6fa77a;
    return 0x4f83c8;
  }
}
```

- [ ] **Step 2: Add React Phaser wrapper**

Create `etsy-agent-office/src/office/OfficeCanvas.tsx`:

```tsx
import Phaser from "phaser";
import { useEffect, useRef } from "react";
import type { OfficeSnapshot } from "../domain/types";
import { OfficeScene } from "./OfficeScene";

interface OfficeCanvasProps {
  snapshot: OfficeSnapshot;
}

export function OfficeCanvas({ snapshot }: OfficeCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<OfficeScene | null>(null);

  useEffect(() => {
    if (!hostRef.current || sceneRef.current) {
      return;
    }

    const scene = new OfficeScene(snapshot);
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 960,
      height: 540,
      parent: hostRef.current,
      backgroundColor: "#dce5d3",
      scene,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    });

    return () => {
      game.destroy(true);
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.updateSnapshot(snapshot);
  }, [snapshot]);

  return <div className="office-canvas" ref={hostRef} data-testid="office-canvas" />;
}
```

- [ ] **Step 3: Render office canvas**

Replace the `office-stage` section in `etsy-agent-office/src/App.tsx` with:

```tsx
<section className="office-stage" aria-label="Top-down office">
  <OfficeCanvas snapshot={snapshot} />
</section>
```

Add this import at the top of `etsy-agent-office/src/App.tsx`:

```ts
import { OfficeCanvas } from "./office/OfficeCanvas";
```

- [ ] **Step 4: Add canvas styling**

Append to `etsy-agent-office/src/styles.css`:

```css
.office-canvas {
  width: 100%;
  height: 100vh;
  min-height: 540px;
}

.office-canvas canvas {
  display: block;
}

@media (max-width: 900px) {
  .office-canvas {
    height: 58vh;
    min-height: 360px;
  }
}
```

- [ ] **Step 5: Verify build**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 6: Commit Phaser office**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/src/styles.css etsy-agent-office/src/office
git commit -m "feat: render top-down agent office"
```

Expected: commit succeeds.

## Task 8: Add Scheduler And Headless Cycle Scripts

**Files:**
- Create: `etsy-agent-office/src/workers/scheduler.ts`
- Modify: `etsy-agent-office/src/App.tsx`
- Create: `etsy-agent-office/scripts/run-cycle.ts`
- Create: `etsy-agent-office/scripts/write-export.ts`

- [ ] **Step 1: Add browser scheduler**

Create `etsy-agent-office/src/workers/scheduler.ts`:

```ts
import type { OfficeRepository } from "../data/repository";
import type { OfficeSnapshot } from "../domain/types";
import { runCycle } from "./runCycle";

export interface CycleScheduler {
  start(): void;
  stop(): void;
}

export function createCycleScheduler(
  repository: OfficeRepository,
  intervalMs: number,
  onSnapshot: (snapshot: OfficeSnapshot) => void
): CycleScheduler {
  let timer: number | undefined;

  return {
    start() {
      if (timer) {
        return;
      }
      timer = window.setInterval(async () => {
        const snapshot = await runCycle(repository);
        onSnapshot(snapshot);
      }, intervalMs);
    },
    stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = undefined;
      }
    }
  };
}
```

- [ ] **Step 2: Wire auto-run controls into the app**

Update the import line in `etsy-agent-office/src/App.tsx`:

```ts
import { useEffect, useMemo, useState } from "react";
```

Add this import:

```ts
import { createCycleScheduler } from "./workers/scheduler";
```

Add this state and scheduler setup inside `App` after the `selectedAgentId` state:

```tsx
const [isAutoRunning, setIsAutoRunning] = useState(false);
const scheduler = useMemo(
  () => createCycleScheduler(repository, 15 * 60 * 1000, setSnapshot),
  [repository]
);

useEffect(() => {
  return () => scheduler.stop();
}, [scheduler]);
```

Add this handler after `handleRunCycle`:

```tsx
function handleToggleAutoRun() {
  if (isAutoRunning) {
    scheduler.stop();
    setIsAutoRunning(false);
    return;
  }

  scheduler.start();
  setIsAutoRunning(true);
}
```

Replace the single run button in the `ops-header` with:

```tsx
<div className="header-actions">
  <button className="primary-action" onClick={handleRunCycle}>Run cycle</button>
  <button className="secondary-action" onClick={handleToggleAutoRun}>
    {isAutoRunning ? "Pause auto-run" : "Start auto-run"}
  </button>
</div>
```

Append this CSS to `etsy-agent-office/src/styles.css`:

```css
.header-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.secondary-action {
  min-height: 40px;
  border: 1px solid #a9b29f;
  background: #fffdf8;
  color: #17201a;
  cursor: pointer;
  padding: 0 14px;
  font-weight: 700;
}
```

- [ ] **Step 3: Add headless cycle script**

Create `etsy-agent-office/scripts/run-cycle.ts`:

```ts
import { createMemoryRepository } from "../src/data/repository";
import { createInitialSnapshot } from "../src/domain/seed";
import { runCycle } from "../src/workers/runCycle";

const repository = createMemoryRepository(createInitialSnapshot());
const snapshot = await runCycle(repository);

console.log(JSON.stringify({
  cycle: snapshot.latestCycle,
  report: snapshot.latestReport,
  exportCount: snapshot.exports.length
}, null, 2));
```

- [ ] **Step 4: Add export writer script**

Create `etsy-agent-office/scripts/write-export.ts`:

```ts
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createInitialSnapshot } from "../src/domain/seed";
import { runSyntheticEtsyCycle } from "../src/domain/cycles";
import { buildExportManifest, buildListingJson } from "../src/domain/exports";

const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date());
const root = join(process.cwd(), "exports");

await mkdir(root, { recursive: true });

for (const pkg of snapshot.exports) {
  const folder = join(root, pkg.folderName);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "manifest.md"), buildExportManifest(pkg), "utf8");
  await writeFile(join(folder, "listing.json"), buildListingJson(pkg), "utf8");
}

console.log(`Wrote ${snapshot.exports.length} export package(s) to ${root}`);
```

- [ ] **Step 5: Verify scripts**

Run:

```powershell
npm run build
npm run run:cycle
npm run write:export
```

Expected: build passes; cycle command prints JSON containing `exportCount`; export command writes at least one folder under `etsy-agent-office/exports`.

- [ ] **Step 6: Commit scheduler and scripts**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/src/styles.css etsy-agent-office/src/workers/scheduler.ts etsy-agent-office/scripts etsy-agent-office/exports
git commit -m "feat: add cycle scheduler and export scripts"
```

Expected: commit succeeds.

## Task 9: Add Playwright Verification

**Files:**
- Create: `etsy-agent-office/tests/e2e/office.spec.ts`

- [ ] **Step 1: Add e2e test**

Create `etsy-agent-office/tests/e2e/office.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("office renders and cycle output appears", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Etsy Agent Office" })).toBeVisible();
  await expect(page.getByTestId("office-canvas")).toBeVisible();

  await page.getByRole("button", { name: "Run cycle" }).click();

  await expect(page.getByText(/Etsy department found reviewable/i)).toBeVisible();
  await expect(page.getByText(/Retro Pickleball Club Shirt/i)).toBeVisible();

  const canvasBox = await page.getByTestId("office-canvas").boundingBox();
  expect(canvasBox?.width).toBeGreaterThan(400);
  expect(canvasBox?.height).toBeGreaterThan(300);
});
```

- [ ] **Step 2: Run e2e test**

Run:

```powershell
npm run e2e
```

Expected: PASS in Chromium.

- [ ] **Step 3: Commit e2e verification**

Run:

```powershell
git add etsy-agent-office/tests/e2e/office.spec.ts etsy-agent-office/playwright.config.ts
git commit -m "test: verify Etsy office in browser"
```

Expected: commit succeeds.

## Task 10: Final Verification And Developer Notes

**Files:**
- Create: `etsy-agent-office/README.md`

- [ ] **Step 1: Add README**

Create `etsy-agent-office/README.md`:

```md
# Etsy Agent Office

Windows-first sandbox app for an autonomous Etsy agent department. The app renders a top-down office, runs simulated Etsy research/listing-prep cycles, creates Board Room reports, and writes manual-export listing packages.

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

## Safety Boundary

This version does not publish to Etsy, spend money, message customers, or change account settings. Agents prepare reviewable exports only.

## Supabase

The app includes a Supabase client boundary. Set these environment variables when a Supabase project is ready:

```powershell
$env:VITE_SUPABASE_URL="https://your-project.supabase.co"
$env:VITE_SUPABASE_ANON_KEY="your-anon-key"
```

The first implementation can run with the in-memory repository. Supabase persistence can be activated after the app foundation is verified.
```

- [ ] **Step 2: Run full verification**

Run:

```powershell
npm test
npm run build
npm run e2e
```

Expected: all commands PASS.

- [ ] **Step 3: Commit README and final verification changes**

Run:

```powershell
git add etsy-agent-office/README.md
git commit -m "docs: document Etsy agent office foundation"
```

Expected: commit succeeds.

## Self-Review Notes

Spec coverage:

- Top-down office: Task 7.
- Windows-first local app: Tasks 1 and 10.
- Supabase-ready data layer: Task 4.
- Etsy sandbox pipeline: Tasks 2, 3, 5, and 8.
- Board Room reports: Tasks 3 and 6.
- Manual exports: Tasks 5 and 8.
- Multiple cycles/check-ins: Tasks 6 and 8.
- Feedback memory: Task 5.
- OpenClaw/Mac migration boundary: file structure, repository boundary, and headless scripts in Tasks 4 and 8.
- Browser verification: Task 9.

Execution note: implement this plan one task at a time with tests before implementation in each task. Commit after each task so the foundation can be reviewed and adjusted without losing a working state.
