# Production Export Office UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add in-app approved package export content and improve the top-down office so agents animate, labels are readable, and the UI has clearer workflow stages.

**Architecture:** Keep marketplace actions sandboxed. Reuse existing domain export builders for browser-visible export content, keep file-system writing in the headless script only, and add Phaser visual state without changing the persistence boundary. Separate production export rendering into focused UI/domain modules so the next pass can add local file writing or sprite assets cleanly.

**Tech Stack:** React 18, TypeScript, Vite/Vitest, Phaser 3, Testing Library, Playwright.

---

## File Structure

- Create `etsy-agent-office/src/domain/productionExports.ts`: derive approved export packages into browser-ready `manifest.md` and `listing.json` strings.
- Create `etsy-agent-office/tests/domain/productionExports.test.ts`: unit coverage for approved-only export generation and empty states.
- Create `etsy-agent-office/src/ui/ProductionPanel.tsx`: render approved production packages, export action, generated content, and copy-friendly textareas.
- Create `etsy-agent-office/tests/ui/ProductionPanel.test.tsx`: component tests for empty, approved, and generated export states.
- Modify `etsy-agent-office/src/App.tsx`: wire `ProductionPanel`, split sections more clearly, and keep export generation in current snapshot state.
- Modify `etsy-agent-office/src/ui/ExportQueue.tsx`: keep active review and reviewed/rejected history readable after the production panel is added.
- Modify `etsy-agent-office/src/office/OfficeScene.ts`: remove long task labels, add compact agent badges, room highlights, and movement tween hooks.
- Modify `etsy-agent-office/src/office/OfficeCanvas.tsx`: pass cycle/activity changes into Phaser without remounting.
- Modify `etsy-agent-office/src/styles.css`: improve operations panel spacing, production content readability, fixed text wrapping, and compact controls.
- Modify `etsy-agent-office/tests/ui/App.test.tsx`: end-to-end component flow for approve -> production -> export content.
- Modify `etsy-agent-office/tests/e2e/office.spec.ts`: browser smoke for production section and canvas update marker.
- Modify `etsy-agent-office/README.md`: document in-app export flow and keep PowerShell export as optional/headless.

---

## Task 1: Browser Production Export Domain

**Files:**
- Create: `etsy-agent-office/src/domain/productionExports.ts`
- Create: `etsy-agent-office/tests/domain/productionExports.test.ts`

- [ ] **Step 1: Write failing tests for approved-only export generation**

Create `etsy-agent-office/tests/domain/productionExports.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { runSyntheticEtsyCycle } from "../../src/domain/cycles";
import { createInitialSnapshot } from "../../src/domain/seed";
import { buildApprovedProductionExports } from "../../src/domain/productionExports";

describe("buildApprovedProductionExports", () => {
  it("returns no packages when nothing is approved", () => {
    const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.000Z"));

    expect(buildApprovedProductionExports(snapshot)).toEqual([]);
  });

  it("builds browser export content for approved packages only", () => {
    const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.000Z"));
    const approvedSnapshot = {
      ...snapshot,
      exports: snapshot.exports.map((pkg, index) => ({
        ...pkg,
        status: index === 0 ? ("approved" as const) : pkg.status
      }))
    };

    const productionExports = buildApprovedProductionExports(approvedSnapshot);

    expect(productionExports).toHaveLength(1);
    expect(productionExports[0].packageId).toBe(approvedSnapshot.exports[0].id);
    expect(productionExports[0].title).toBe("Retro Pickleball Club Shirt");
    expect(productionExports[0].manifest).toContain("# Retro Pickleball Club Shirt");
    expect(productionExports[0].listingJson).toContain("\"status\": \"approved\"");
    expect(productionExports[0].fileBaseName).toBe(`${approvedSnapshot.exports[0].folderName}`);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
cd "C:\Users\chris\Documents\Claude Code\etsy-agent-office"
& "C:\Program Files\nodejs\npm.cmd" test -- tests/domain/productionExports.test.ts
```

Expected: FAIL because `src/domain/productionExports.ts` does not exist.

- [ ] **Step 3: Implement approved package export builder**

Create `etsy-agent-office/src/domain/productionExports.ts`:

```ts
import { buildExportManifest, buildListingJson } from "./exports";
import type { OfficeSnapshot } from "./types";

export interface ProductionExport {
  packageId: string;
  title: string;
  fileBaseName: string;
  manifest: string;
  listingJson: string;
}

export function buildApprovedProductionExports(snapshot: OfficeSnapshot): ProductionExport[] {
  return snapshot.exports
    .filter((pkg) => pkg.status === "approved")
    .map((pkg) => ({
      packageId: pkg.id,
      title: pkg.listingData.title,
      fileBaseName: pkg.folderName,
      manifest: buildExportManifest(pkg),
      listingJson: buildListingJson(pkg)
    }));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test -- tests/domain/productionExports.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit domain export builder**

Run:

```powershell
git add etsy-agent-office/src/domain/productionExports.ts etsy-agent-office/tests/domain/productionExports.test.ts
git commit -m "feat: add browser production export builder"
```

Expected: commit succeeds.

---

## Task 2: Production Panel UI

**Files:**
- Create: `etsy-agent-office/src/ui/ProductionPanel.tsx`
- Create: `etsy-agent-office/tests/ui/ProductionPanel.test.tsx`
- Modify: `etsy-agent-office/src/styles.css`

- [ ] **Step 1: Write failing component tests**

Create `etsy-agent-office/tests/ui/ProductionPanel.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProductionExport } from "../../src/domain/productionExports";
import { ProductionPanel } from "../../src/ui/ProductionPanel";

const productionExport: ProductionExport = {
  packageId: "export-1",
  title: "Retro Pickleball Club Shirt",
  fileBaseName: "cycle-1-export-1-etsy-upload",
  manifest: "# Retro Pickleball Club Shirt\n\nManual upload only.",
  listingJson: "{\n  \"status\": \"approved\"\n}"
};

describe("ProductionPanel", () => {
  it("shows an empty state when no packages are approved", () => {
    render(<ProductionPanel productionExports={[]} />);

    expect(screen.getByRole("heading", { name: "Production" })).toBeInTheDocument();
    expect(screen.getByText("No approved packages are ready for export yet.")).toBeInTheDocument();
  });

  it("shows generated export content after clicking export approved packages", () => {
    render(<ProductionPanel productionExports={[productionExport]} />);

    fireEvent.click(screen.getByRole("button", { name: "Export Approved Packages" }));

    expect(screen.getByRole("article", { name: "Production export: Retro Pickleball Club Shirt" })).toBeInTheDocument();
    expect(screen.getByLabelText("manifest.md for Retro Pickleball Club Shirt")).toHaveValue(productionExport.manifest);
    expect(screen.getByLabelText("listing.json for Retro Pickleball Club Shirt")).toHaveValue(productionExport.listingJson);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test -- tests/ui/ProductionPanel.test.tsx
```

Expected: FAIL because `ProductionPanel` does not exist.

- [ ] **Step 3: Implement `ProductionPanel`**

Create `etsy-agent-office/src/ui/ProductionPanel.tsx`:

```tsx
import { useState } from "react";
import type { ProductionExport } from "../domain/productionExports";

interface ProductionPanelProps {
  productionExports: ProductionExport[];
}

export function ProductionPanel({ productionExports }: ProductionPanelProps) {
  const [hasGeneratedExports, setHasGeneratedExports] = useState(false);

  return (
    <section className="panel-section production-panel" aria-label="Production exports">
      <div className="section-heading-row">
        <div>
          <h2>Production</h2>
          <p>Approved packages ready for manual Etsy prep.</p>
        </div>
        <button
          className="secondary-action"
          disabled={productionExports.length === 0}
          onClick={() => setHasGeneratedExports(true)}
        >
          Export Approved Packages
        </button>
      </div>
      {productionExports.length === 0 ? (
        <p>No approved packages are ready for export yet.</p>
      ) : (
        <>
          <p>{productionExports.length} approved package{productionExports.length === 1 ? "" : "s"} ready.</p>
          {hasGeneratedExports ? (
            <div className="production-export-list">
              {productionExports.map((productionExport) => (
                <article
                  className="export-card production-export-card"
                  key={productionExport.packageId}
                  aria-label={`Production export: ${productionExport.title}`}
                >
                  <h3>{productionExport.title}</h3>
                  <p>Folder name: {productionExport.fileBaseName}</p>
                  <label>
                    manifest.md for {productionExport.title}
                    <textarea readOnly value={productionExport.manifest} />
                  </label>
                  <label>
                    listing.json for {productionExport.title}
                    <textarea readOnly value={productionExport.listingJson} />
                  </label>
                </article>
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
```

- [ ] **Step 4: Add production panel styles**

Modify `etsy-agent-office/src/styles.css`:

```css
.section-heading-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.section-heading-row p {
  margin-top: 4px;
}

.secondary-action:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.production-export-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.production-export-card label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 10px;
  color: #4c594f;
  font-size: 0.84rem;
  font-weight: 700;
}

.production-export-card textarea {
  min-height: 140px;
  resize: vertical;
  border: 1px solid #c9c1b3;
  border-radius: 6px;
  padding: 8px;
  background: #fff;
  color: #17201a;
  font-family: "Cascadia Code", Consolas, monospace;
  font-size: 0.78rem;
}
```

- [ ] **Step 5: Run component test**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test -- tests/ui/ProductionPanel.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit production panel**

Run:

```powershell
git add etsy-agent-office/src/ui/ProductionPanel.tsx etsy-agent-office/tests/ui/ProductionPanel.test.tsx etsy-agent-office/src/styles.css
git commit -m "feat: add in-app production export panel"
```

Expected: commit succeeds.

---

## Task 3: Wire Production Flow Into App

**Files:**
- Modify: `etsy-agent-office/src/App.tsx`
- Modify: `etsy-agent-office/tests/ui/App.test.tsx`

- [ ] **Step 1: Extend App test for approve-to-production flow**

Modify `etsy-agent-office/tests/ui/App.test.tsx` so the existing test includes:

```tsx
expect(await screen.findByRole("heading", { name: "Production" })).toBeInTheDocument();
expect(screen.getByText("No approved packages are ready for export yet.")).toBeInTheDocument();

// after approving Retro Pickleball Club Shirt
expect(screen.getByText("1 approved package ready.")).toBeInTheDocument();
fireEvent.click(screen.getByRole("button", { name: "Export Approved Packages" }));
expect(await screen.findByRole("article", { name: "Production export: Retro Pickleball Club Shirt" })).toBeInTheDocument();
expect(screen.getByLabelText("manifest.md for Retro Pickleball Club Shirt")).toHaveValue(expect.stringContaining("# Retro Pickleball Club Shirt"));
expect(screen.getByLabelText("listing.json for Retro Pickleball Club Shirt")).toHaveValue(expect.stringContaining("\"status\": \"approved\""));
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test -- tests/ui/App.test.tsx
```

Expected: FAIL because App does not render `ProductionPanel`.

- [ ] **Step 3: Wire production exports into App**

Modify `etsy-agent-office/src/App.tsx` imports:

```ts
import { buildApprovedProductionExports } from "./domain/productionExports";
import { ProductionPanel } from "./ui/ProductionPanel";
```

Add derived data inside `App`:

```ts
const productionExports = useMemo(() => buildApprovedProductionExports(snapshot), [snapshot]);
```

Render after `ExportQueue`:

```tsx
<ExportQueue
  exports={snapshot.exports}
  onApprove={(packageId, note) => updateExportStatus(packageId, "approved", note)}
  onReject={(packageId, note) => updateExportStatus(packageId, "rejected", note)}
/>
<ProductionPanel productionExports={productionExports} />
```

- [ ] **Step 4: Run UI tests**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test -- tests/ui/App.test.tsx tests/ui/ProductionPanel.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit app wiring**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/tests/ui/App.test.tsx
git commit -m "feat: wire approved packages into production flow"
```

Expected: commit succeeds.

---

## Task 4: Improve Office Scene Readability And Motion

**Files:**
- Modify: `etsy-agent-office/src/office/OfficeScene.ts`
- Modify: `etsy-agent-office/src/office/OfficeCanvas.tsx`
- Modify: `etsy-agent-office/src/styles.css`
- Modify: `etsy-agent-office/tests/e2e/office.spec.ts`

- [ ] **Step 1: Add e2e assertions for readable/moving scene markers**

Modify `etsy-agent-office/tests/e2e/office.spec.ts` to assert the Phaser canvas receives render metadata:

```ts
await expect(canvas).toHaveAttribute("data-office-rendered-cycle-id", "initial");
await expect(canvas).toHaveAttribute("data-office-motion-state", "idle");

await page.getByRole("button", { name: "Run cycle" }).click();

await expect(canvas).not.toHaveAttribute("data-office-rendered-cycle-id", "initial");
await expect(canvas).toHaveAttribute("data-office-motion-state", "settled");
await expect(canvas).toHaveAttribute("data-office-label-mode", "compact");
```

- [ ] **Step 2: Run e2e to verify it fails**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" run e2e
```

Expected: FAIL because `data-office-motion-state` and `data-office-label-mode` are not set.

- [ ] **Step 3: Remove long task label rendering and add compact badge rendering**

Modify `AgentRender` in `etsy-agent-office/src/office/OfficeScene.ts`:

```ts
interface AgentRender {
  avatar: Phaser.GameObjects.Arc;
  nameLabel: Phaser.GameObjects.Text;
  statusPill: Phaser.GameObjects.Rectangle;
  statusLabel: Phaser.GameObjects.Text;
}
```

Update cleanup to destroy `statusPill` and remove `taskLabel` references.

Update `createAgentRender`:

```ts
private createAgentRender(agent: Agent): AgentRender {
  const avatar = this.add.circle(agent.x, agent.y, 16, STATUS_COLORS[agent.status], 1).setDepth(3);
  const nameLabel = this.add.text(agent.x - 38, agent.y + 22, shortAgentName(agent.name), {
    color: "#17201a",
    fontFamily: "Inter, Arial, sans-serif",
    fontSize: "12px",
    fontStyle: "700",
    fixedWidth: 76,
    align: "center"
  }).setDepth(3);
  const statusPill = this.add.rectangle(agent.x, agent.y - 24, 64, 16, 0xffffff, 0.9).setDepth(2);
  const statusLabel = this.add.text(agent.x - 28, agent.y - 31, formatStatus(agent.status), {
    color: "#17201a",
    fontFamily: "Inter, Arial, sans-serif",
    fontSize: "9px",
    fontStyle: "700",
    fixedWidth: 56,
    align: "center"
  }).setDepth(3);
  const render = { avatar, nameLabel, statusPill, statusLabel };

  this.agentRenders.set(agent.id, render);
  return render;
}
```

Add helper:

```ts
function shortAgentName(name: string): string {
  return name.replace(" Agent", "").replace(" Reviewer", "").replace(" Director", "");
}
```

- [ ] **Step 4: Add room activity highlights**

In `OfficeScene`, add a `private activeRoomIds = new Set<string>();`.

Before rendering rooms:

```ts
this.activeRoomIds = new Set(
  this.snapshot.agents
    .filter((agent) => agent.status !== "idle")
    .map((agent) => agent.roomId)
);
```

In `renderRooms`, use a stronger border for active rooms:

```ts
const isActive = this.activeRoomIds.has(room.id);
this.roomLayer?.lineStyle(isActive ? 5 : 3, isActive ? 0x26f0c7 : 0x9aa991, 1);
```

- [ ] **Step 5: Add movement tween and canvas markers**

In `renderAgents`, replace direct `setPosition` calls with:

```ts
this.game.canvas.dataset.officeMotionState = "moving";
this.tweens.add({
  targets: [render.avatar, render.statusPill],
  x: agent.x,
  y: agent.y,
  duration: 450,
  ease: "Sine.easeInOut",
  onUpdate: () => {
    render.nameLabel.setPosition(render.avatar.x - 38, render.avatar.y + 22);
    render.statusLabel.setPosition(render.avatar.x - 28, render.avatar.y - 31);
  },
  onComplete: () => {
    render.nameLabel.setPosition(agent.x - 38, agent.y + 22);
    render.statusPill.setPosition(agent.x, agent.y - 24);
    render.statusLabel.setPosition(agent.x - 28, agent.y - 31);
    this.game.canvas.dataset.officeMotionState = "settled";
  }
});
```

In `markCanvasRendered` add:

```ts
this.game.canvas.dataset.officeLabelMode = "compact";
this.game.canvas.dataset.officeMotionState ??= "idle";
```

- [ ] **Step 6: Run e2e and build**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" run build
& "C:\Program Files\nodejs\npm.cmd" run e2e
```

Expected: both PASS.

- [ ] **Step 7: Commit office scene improvements**

Run:

```powershell
git add etsy-agent-office/src/office/OfficeScene.ts etsy-agent-office/src/office/OfficeCanvas.tsx etsy-agent-office/src/styles.css etsy-agent-office/tests/e2e/office.spec.ts
git commit -m "feat: improve office movement and readability"
```

Expected: commit succeeds.

---

## Task 5: Final Verification And Docs

**Files:**
- Modify: `etsy-agent-office/README.md`

- [ ] **Step 1: Update README current flow**

Modify `etsy-agent-office/README.md` Current Flow section:

```md
1. Open the office dashboard.
2. Click `Run cycle` or start 15-minute auto-run.
3. Review the Board Room report.
4. Approve or reject each export package with a note.
5. Approved packages appear in `Production`.
6. Click `Export Approved Packages` to generate browser-visible `manifest.md` and `listing.json` content.
7. Use that generated content for manual Etsy listing prep.
```

Add note:

```md
The optional `npm run write:export` command still exists for headless smoke runs, but the normal dashboard flow no longer requires PowerShell export generation.
```

- [ ] **Step 2: Run full verification**

Run:

```powershell
& "C:\Program Files\nodejs\npm.cmd" test
& "C:\Program Files\nodejs\npm.cmd" run build
& "C:\Program Files\nodejs\npm.cmd" run e2e
```

Expected: all commands PASS.

- [ ] **Step 3: Browser smoke check**

With the dev server running at `http://127.0.0.1:5173/`:

1. Reload the app.
2. Click `Run cycle`.
3. Approve both packages.
4. Confirm active queue is empty.
5. Confirm Production shows two approved packages.
6. Click `Export Approved Packages`.
7. Confirm each package shows `manifest.md` and `listing.json`.
8. Confirm the map uses compact labels and visible agent movement/room activity.

- [ ] **Step 4: Commit docs/final verification**

Run:

```powershell
git add etsy-agent-office/README.md
git commit -m "docs: update production export workflow"
```

Expected: commit succeeds.

---

## Self-Review Notes

Spec coverage:

- In-app export without PowerShell: Tasks 1-3 and Task 5.
- Workflow stages: Tasks 2-3.
- Readability: Tasks 2-4.
- Agent movement and room activity: Task 4.
- Cyberpunk/sci-fi sprite-ready architecture: Task 4 avoids hard-coding final sprites and keeps Phaser render objects isolated.
- Safety boundary: Tasks 1-3 derive approved content only; no Etsy API or account automation.
- Testing: every task includes focused tests plus final full verification.

No placeholders remain. Supabase shared persistence, real file-system writing from browser, and final sprite art are intentionally out of scope for this pass.
