# Supabase Persistence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the Etsy Agent Office dashboard to durable Supabase snapshot persistence while keeping local and memory fallback modes.

**Architecture:** Add a repository selection layer that chooses Supabase, localStorage, or memory from Vite environment settings. Update the React app to load the selected repository on startup, show persistence status, and save cycle/review changes through the same repository boundary. Keep persistence as whole-snapshot storage for this phase.

**Tech Stack:** React 18, TypeScript, Vitest, Testing Library, Supabase JS, Vite environment variables.

---

## File Structure

- Create `etsy-agent-office/src/data/persistence.ts`: selects the active `OfficeRepository`, exposes persistence kind/label/setup errors, and reads Vite environment variables.
- Create `etsy-agent-office/tests/data/persistence.test.ts`: verifies persistence mode selection, Supabase setup errors, snapshot id forwarding, and local/memory fallback behavior.
- Modify `etsy-agent-office/src/App.tsx`: use the repository selection layer, load the persisted snapshot on startup, show loading/status/error UI, and accept an injectable repository selection for tests.
- Modify `etsy-agent-office/tests/ui/App.test.tsx`: verify persisted startup state, persistence status, approval save behavior, and save failure messaging.
- Modify `etsy-agent-office/README.md`: document Supabase env vars, persistence modes, local fallback, and owner-run RLS policy.
- Modify `etsy-agent-office/supabase/schema.sql`: add commented owner-run policy examples for `office_snapshots`.

---

### Task 1: Repository Selection Layer

**Files:**
- Create: `etsy-agent-office/src/data/persistence.ts`
- Test: `etsy-agent-office/tests/data/persistence.test.ts`

- [ ] **Step 1: Write failing tests for persistence selection**

Create `etsy-agent-office/tests/data/persistence.test.ts`:

```ts
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";
import { selectOfficeRepository } from "../../src/data/persistence";

function createStorage(): Storage {
  let value: string | null = null;

  return {
    get length(): number {
      return value === null ? 0 : 1;
    },
    clear: vi.fn(() => {
      value = null;
    }),
    getItem: vi.fn(() => value),
    key: vi.fn((index: number) => (index === 0 && value !== null ? "snapshot" : null)),
    removeItem: vi.fn(() => {
      value = null;
    }),
    setItem: vi.fn((_key: string, nextValue: string) => {
      value = nextValue;
    })
  };
}

function createMockSupabaseClient() {
  const upsert = vi.fn(async (_payload: unknown) => ({ error: null }));
  const maybeSingle = vi.fn(async () => ({ data: null, error: null }));
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select, upsert }));

  return {
    client: { from } as unknown as SupabaseClient,
    eq,
    upsert
  };
}

describe("selectOfficeRepository", () => {
  it("uses localStorage in auto mode when Supabase is not configured", async () => {
    const storage = createStorage();
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {},
      storage
    });

    await selection.repository.saveSnapshot({
      ...createInitialSnapshot(),
      memory: [
        {
          id: "memory-1",
          sourceId: "test",
          kind: "preference",
          text: "Persist locally.",
          createdAt: "2026-05-21T12:00:00.000Z"
        }
      ]
    });

    expect(selection.kind).toBe("local");
    expect(selection.label).toBe("Local");
    expect(storage.setItem).toHaveBeenCalled();
  });

  it("uses memory mode when explicitly requested", async () => {
    const storage = createStorage();
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: { VITE_OFFICE_PERSISTENCE: "memory" },
      storage
    });

    await selection.repository.saveSnapshot({
      ...createInitialSnapshot(),
      memory: [
        {
          id: "memory-1",
          sourceId: "test",
          kind: "preference",
          text: "Persist in memory only.",
          createdAt: "2026-05-21T12:00:00.000Z"
        }
      ]
    });

    expect(selection.kind).toBe("memory");
    expect(selection.label).toBe("Memory");
    expect(storage.setItem).not.toHaveBeenCalled();
    expect((await selection.repository.loadSnapshot()).memory[0].text).toBe("Persist in memory only.");
  });

  it("returns a setup error when Supabase mode is requested without credentials", () => {
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: { VITE_OFFICE_PERSISTENCE: "supabase" },
      storage: createStorage()
    });

    expect(selection.kind).toBe("memory");
    expect(selection.label).toBe("Memory");
    expect(selection.setupError).toBe(
      "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  });

  it("uses Supabase when configured and forwards the snapshot id", async () => {
    const { client, eq, upsert } = createMockSupabaseClient();
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {
        VITE_OFFICE_PERSISTENCE: "supabase",
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_OFFICE_SNAPSHOT_ID: "office-alpha"
      },
      supabaseClient: client
    });

    await selection.repository.loadSnapshot();
    await selection.repository.saveSnapshot(createInitialSnapshot());

    expect(selection.kind).toBe("supabase");
    expect(selection.label).toBe("Supabase");
    expect(eq).toHaveBeenCalledWith("id", "office-alpha");
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ id: "office-alpha" }));
  });
});
```

- [ ] **Step 2: Run the persistence test and verify it fails**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/data/persistence.test.ts
```

Expected: FAIL because `../../src/data/persistence` does not exist.

- [ ] **Step 3: Implement the repository selection layer**

Create `etsy-agent-office/src/data/persistence.ts`:

```ts
import type { SupabaseClient } from "@supabase/supabase-js";
import { createInitialSnapshot } from "../domain/seed";
import type { OfficeSnapshot } from "../domain/types";
import {
  createLocalStorageRepository,
  createMemoryRepository,
  type OfficeRepository
} from "./repository";
import { createOptionalSupabaseClient } from "./supabaseClient";
import { createSupabaseRepository } from "./supabaseRepository";

export type OfficePersistenceMode = "auto" | "supabase" | "local" | "memory";
export type OfficePersistenceKind = "supabase" | "local" | "memory";

export interface OfficePersistenceEnvironment {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_OFFICE_SNAPSHOT_ID?: string;
  VITE_OFFICE_PERSISTENCE?: string;
}

export interface OfficeRepositorySelection {
  repository: OfficeRepository;
  kind: OfficePersistenceKind;
  label: "Supabase" | "Local" | "Memory";
  setupError?: string;
}

interface SelectOfficeRepositoryOptions {
  initialSnapshot?: OfficeSnapshot;
  env?: OfficePersistenceEnvironment;
  storage?: Storage;
  supabaseClient?: SupabaseClient | null;
  createSupabaseClient?: () => SupabaseClient | null;
}

const SUPABASE_SETUP_ERROR = "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.";

function readOfficePersistenceEnvironment(): OfficePersistenceEnvironment {
  return (import.meta as ImportMeta & { env?: OfficePersistenceEnvironment }).env ?? {};
}

function normalizeMode(value: string | undefined): OfficePersistenceMode {
  if (value === "supabase" || value === "local" || value === "memory") {
    return value;
  }

  return "auto";
}

function hasSupabaseConfig(env: OfficePersistenceEnvironment): boolean {
  return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
}

function createLocalSelection(initialSnapshot: OfficeSnapshot, storage?: Storage): OfficeRepositorySelection {
  return {
    repository: createLocalStorageRepository(initialSnapshot, "etsy-agent-office:snapshot", storage),
    kind: "local",
    label: "Local"
  };
}

function createMemorySelection(initialSnapshot: OfficeSnapshot, setupError?: string): OfficeRepositorySelection {
  return {
    repository: createMemoryRepository(initialSnapshot),
    kind: "memory",
    label: "Memory",
    setupError
  };
}

function createSupabaseSelection(
  initialSnapshot: OfficeSnapshot,
  snapshotId: string,
  client: SupabaseClient
): OfficeRepositorySelection {
  return {
    repository: createSupabaseRepository({
      client,
      snapshotId,
      fallbackSnapshot: initialSnapshot
    }),
    kind: "supabase",
    label: "Supabase"
  };
}

export function selectOfficeRepository(options: SelectOfficeRepositoryOptions = {}): OfficeRepositorySelection {
  const initialSnapshot = options.initialSnapshot ?? createInitialSnapshot();
  const env = options.env ?? readOfficePersistenceEnvironment();
  const mode = normalizeMode(env.VITE_OFFICE_PERSISTENCE);
  const snapshotId = env.VITE_OFFICE_SNAPSHOT_ID || "default";
  const configuredForSupabase = hasSupabaseConfig(env);
  const createClient = options.createSupabaseClient ?? createOptionalSupabaseClient;

  if (mode === "memory") {
    return createMemorySelection(initialSnapshot);
  }

  if (mode === "local") {
    return createLocalSelection(initialSnapshot, options.storage);
  }

  if (mode === "supabase") {
    if (!configuredForSupabase && options.supabaseClient === undefined) {
      return createMemorySelection(initialSnapshot, SUPABASE_SETUP_ERROR);
    }

    const client = options.supabaseClient === undefined ? createClient() : options.supabaseClient;
    return client === null
      ? createMemorySelection(initialSnapshot, SUPABASE_SETUP_ERROR)
      : createSupabaseSelection(initialSnapshot, snapshotId, client);
  }

  if (configuredForSupabase || options.supabaseClient !== undefined) {
    const client = options.supabaseClient === undefined ? createClient() : options.supabaseClient;

    if (client !== null) {
      return createSupabaseSelection(initialSnapshot, snapshotId, client);
    }
  }

  return createLocalSelection(initialSnapshot, options.storage);
}
```

- [ ] **Step 4: Run the persistence test and verify it passes**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/data/persistence.test.ts
```

Expected: PASS with 4 tests.

- [ ] **Step 5: Commit Task 1**

Run:

```powershell
git add etsy-agent-office/src/data/persistence.ts etsy-agent-office/tests/data/persistence.test.ts
git commit -m "feat: select office persistence repository"
```

---

### Task 2: App Startup Loading and Persistence Status

**Files:**
- Modify: `etsy-agent-office/src/App.tsx`
- Test: `etsy-agent-office/tests/ui/App.test.tsx`

- [ ] **Step 1: Write failing UI tests for startup persistence**

Modify `etsy-agent-office/tests/ui/App.test.tsx` to add imports and two tests:

```ts
import type { OfficeRepository } from "../../src/data/repository";
import type { OfficeRepositorySelection } from "../../src/data/persistence";
import { createMemoryRepository } from "../../src/data/repository";
import { createInitialSnapshot } from "../../src/domain/seed";
```

Add these helper functions under the imports:

```ts
function selection(repository: OfficeRepository, label: "Supabase" | "Local" | "Memory"): OfficeRepositorySelection {
  return {
    repository,
    kind: label.toLowerCase() as "supabase" | "local" | "memory",
    label
  };
}

function snapshotWithMemory(text: string) {
  return {
    ...createInitialSnapshot(),
    memory: [
      {
        id: "memory-1",
        sourceId: "test",
        kind: "preference" as const,
        text,
        createdAt: "2026-05-21T12:00:00.000Z"
      }
    ]
  };
}
```

Add these tests inside `describe("App", () => { ... })`:

```ts
  it("loads an existing repository snapshot before running work", async () => {
    const repository = createMemoryRepository(snapshotWithMemory("Saved review preference."));

    render(<App repositorySelection={selection(repository, "Supabase")} />);

    expect(screen.getByText("Loading saved office state...")).toBeInTheDocument();
    expect(await screen.findByText("Persistence: Supabase")).toBeInTheDocument();
    expect(await screen.findByText("Memory items: 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run cycle" })).toBeEnabled();
  });

  it("shows a repository setup warning", async () => {
    const repository = createMemoryRepository(createInitialSnapshot());

    render(
      <App
        repositorySelection={{
          ...selection(repository, "Memory"),
          setupError: "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
        }}
      />
    );

    expect(
      await screen.findByText("Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.")
    ).toBeInTheDocument();
    expect(screen.getByText("Persistence: Memory")).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run UI tests and verify they fail**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/ui/App.test.tsx
```

Expected: FAIL because `App` does not accept `repositorySelection`, does not load on startup, and does not show persistence status.

- [ ] **Step 3: Implement startup loading and status UI**

Modify `etsy-agent-office/src/App.tsx`:

```ts
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OfficeRepositorySelection } from "./data/persistence";
import { selectOfficeRepository } from "./data/persistence";
```

Replace the current repository import:

```ts
import { createMemoryRepository } from "./data/repository";
```

with no repository import from `repository.ts`.

Add this above `export function App`:

```ts
interface AppProps {
  repositorySelection?: OfficeRepositorySelection;
}
```

Change the component signature and repository setup:

```ts
export function App({ repositorySelection }: AppProps = {}) {
  const initialSnapshot = useMemo(() => createInitialSnapshot(), []);
  const selectedRepository = useMemo(
    () => repositorySelection ?? selectOfficeRepository({ initialSnapshot }),
    [initialSnapshot, repositorySelection]
  );
  const repository = selectedRepository.repository;
  const [snapshot, setSnapshot] = useState<OfficeSnapshot>(initialSnapshot);
  const [isLoadingSnapshot, setIsLoadingSnapshot] = useState(true);
```

Add this effect after `productionExports`:

```ts
  useEffect(() => {
    let isCanceled = false;

    async function loadSnapshot() {
      setIsLoadingSnapshot(true);

      try {
        const loadedSnapshot = await repository.loadSnapshot();

        if (!isCanceled) {
          setSnapshot(loadedSnapshot);
          setOperationError(selectedRepository.setupError ?? null);
        }
      } catch (error) {
        if (!isCanceled) {
          setOperationError(error instanceof Error ? error.message : "Saved office state failed to load.");
        }
      } finally {
        if (!isCanceled) {
          setIsLoadingSnapshot(false);
        }
      }
    }

    void loadSnapshot();

    return () => {
      isCanceled = true;
    };
  }, [repository, selectedRepository.setupError]);
```

Disable work buttons while loading:

```tsx
<button className="primary-action" onClick={handleRunCycle} disabled={isLoadingSnapshot}>Run cycle</button>
<button className="secondary-action" onClick={handleToggleAutoRun} disabled={isLoadingSnapshot}>
```

Add status text under the header:

```tsx
<p className="persistence-status">Persistence: {selectedRepository.label}</p>
{isLoadingSnapshot ? <p className="operation-status">Loading saved office state...</p> : null}
```

- [ ] **Step 4: Run UI tests and verify they pass**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/ui/App.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit Task 2**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/tests/ui/App.test.tsx
git commit -m "feat: load persisted office snapshot"
```

---

### Task 3: Review Save Failure Behavior

**Files:**
- Modify: `etsy-agent-office/tests/ui/App.test.tsx`
- Modify: `etsy-agent-office/src/App.tsx`

- [ ] **Step 1: Write failing test for save failure messaging**

Add this test to `etsy-agent-office/tests/ui/App.test.tsx`:

```ts
  it("shows an error when repository save fails during a manual cycle", async () => {
    const repository: OfficeRepository = {
      async loadSnapshot() {
        return createInitialSnapshot();
      },
      async saveSnapshot() {
        throw new Error("Supabase save failed.");
      }
    };

    render(<App repositorySelection={selection(repository, "Supabase")} />);

    expect(await screen.findByText("Persistence: Supabase")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Supabase save failed.");
    expect(screen.queryByText(/Etsy sandbox cycle ready for Board review/i)).not.toBeInTheDocument();
  });
```

- [ ] **Step 2: Run UI tests and verify the new test fails if current behavior is wrong**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/ui/App.test.tsx
```

Expected: If Task 2 implementation already preserves the existing save-before-set behavior, this may pass. If it fails, it should fail because the UI does not show the save error or shows unsaved cycle output.

- [ ] **Step 3: Keep implementation minimal**

If the test fails, update `handleRunCycle` in `etsy-agent-office/src/App.tsx` so it only calls `setSnapshot(updated)` after `queueRunCycle()` resolves:

```ts
  const handleRunCycle = useCallback(async () => {
    try {
      const updated = await queueRunCycle();
      setOperationError(null);
      setSnapshot(updated);
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Cycle failed.");
    }
  }, [queueRunCycle]);
```

This is the desired behavior; do not update visible state before the repository save completes.

- [ ] **Step 4: Run UI tests and verify they pass**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/ui/App.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit Task 3**

Run:

```powershell
git add etsy-agent-office/src/App.tsx etsy-agent-office/tests/ui/App.test.tsx
git commit -m "test: cover persistence save failures"
```

---

### Task 4: Supabase Setup Docs and Policy Examples

**Files:**
- Modify: `etsy-agent-office/README.md`
- Modify: `etsy-agent-office/supabase/schema.sql`

- [ ] **Step 1: Update README Supabase section**

Replace the Supabase section in `etsy-agent-office/README.md` with:

```md
## Supabase

The dashboard can persist its whole office snapshot to Supabase. Without Supabase settings it uses browser localStorage; if storage is unavailable it falls back to memory for the current tab.

Set these environment variables before starting Vite:

```powershell
$env:VITE_SUPABASE_URL="https://your-project.supabase.co"
$env:VITE_SUPABASE_ANON_KEY="your-anon-key"
$env:VITE_OFFICE_PERSISTENCE="supabase"
$env:VITE_OFFICE_SNAPSHOT_ID="default"
```

`VITE_OFFICE_PERSISTENCE` supports:

- `auto`: use Supabase when configured, otherwise localStorage.
- `supabase`: require Supabase configuration and show a setup warning if missing.
- `local`: use browser localStorage.
- `memory`: keep state only in the current tab session.

Apply `supabase/schema.sql` in your Supabase SQL editor. Row-level security is enabled. For a private owner-run sandbox, the schema includes commented policies that allow anon select and upsert only on `office_snapshots`; review them before enabling because anon browser access is not a production marketplace security model.

This phase stores whole snapshots. Later phases can move to append-only events, normalized tables, auth, and multi-worker conflict handling without changing the app's repository boundary.
```

- [ ] **Step 2: Add commented policy examples**

Append this to `etsy-agent-office/supabase/schema.sql`:

```sql
-- Optional owner-run sandbox policies for this phase.
-- Review before enabling. These allow any holder of the anon key to read and
-- upsert the single office snapshot row, which is acceptable only for a private
-- sandbox project.
--
-- create policy "office_snapshots_anon_select"
--   on office_snapshots
--   for select
--   to anon
--   using (id = 'default');
--
-- create policy "office_snapshots_anon_insert"
--   on office_snapshots
--   for insert
--   to anon
--   with check (id = 'default');
--
-- create policy "office_snapshots_anon_update"
--   on office_snapshots
--   for update
--   to anon
--   using (id = 'default')
--   with check (id = 'default');
```

- [ ] **Step 3: Run markdown/schema sanity checks**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test -- tests/data/persistence.test.ts tests/ui/App.test.tsx
```

Expected: PASS.

- [ ] **Step 4: Commit Task 4**

Run:

```powershell
git add etsy-agent-office/README.md etsy-agent-office/supabase/schema.sql
git commit -m "docs: explain Supabase persistence setup"
```

---

### Task 5: Full Verification

**Files:**
- Verify all changed files.

- [ ] **Step 1: Run full unit test suite**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test
```

Expected: all Vitest files pass.

- [ ] **Step 2: Run production build**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: TypeScript and Vite build pass. Phaser chunk-size warning is acceptable.

- [ ] **Step 3: Run browser e2e smoke**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run e2e
```

Expected: Playwright office smoke passes.

- [ ] **Step 4: Inspect final diff**

Run:

```powershell
git status --short
git diff --stat origin/main...HEAD
```

Expected: only Supabase persistence files, tests, docs, and committed spec/plan are changed on the branch.

- [ ] **Step 5: Push branch**

Run:

```powershell
git push -u origin codex/supabase-persistence
```

Expected: branch is published and GitHub offers a PR URL.
