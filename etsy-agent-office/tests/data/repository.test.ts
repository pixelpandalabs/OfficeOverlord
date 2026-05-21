import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OfficeSnapshot } from "../../src/domain/types";
import { createInitialSnapshot } from "../../src/domain/seed";
import { createLocalStorageRepository, createMemoryRepository } from "../../src/data/repository";

function snapshotWithMemory(text: string): OfficeSnapshot {
  return {
    ...createInitialSnapshot(),
    memory: [
      {
        id: "memory-1",
        sourceId: "review-1",
        kind: "preference",
        text,
        createdAt: "2026-05-21T12:00:00.000Z"
      }
    ]
  };
}

function createStorage(initialValue: string | null = null): Storage {
  let value = initialValue;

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

function createThrowingStorage(): Storage {
  return {
    get length(): number {
      throw new Error("blocked length");
    },
    clear: vi.fn(() => {
      throw new Error("blocked clear");
    }),
    getItem: vi.fn(() => {
      throw new Error("blocked get");
    }),
    key: vi.fn(() => {
      throw new Error("blocked key");
    }),
    removeItem: vi.fn(() => {
      throw new Error("blocked remove");
    }),
    setItem: vi.fn(() => {
      throw new Error("quota exceeded");
    })
  };
}

function createMockSupabaseClient(options: {
  loadData?: { snapshot: OfficeSnapshot } | null;
  loadError?: { message: string };
  saveError?: { message: string };
} = {}) {
  const upsert = vi.fn(async (_payload: unknown) => ({ error: options.saveError ?? null }));
  const maybeSingle = vi.fn(async () => ({
    data: options.loadData ?? null,
    error: options.loadError ?? null
  }));
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select, upsert }));

  return {
    client: { from } as unknown as SupabaseClient,
    eq,
    from,
    maybeSingle,
    select,
    upsert
  };
}

async function importSupabaseRepository() {
  return import("../../src/data/supabaseRepository");
}

afterEach(() => {
  vi.doUnmock("../../src/data/supabaseClient");
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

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

  it("returns clones when loading and saving snapshots", async () => {
    const repository = createMemoryRepository(snapshotWithMemory("Original preference."));
    const loaded = await repository.loadSnapshot();

    loaded.memory[0].text = "Mutated loaded snapshot.";
    const afterLoadedMutation = await repository.loadSnapshot();
    expect(afterLoadedMutation.memory[0].text).toBe("Original preference.");

    const saved = snapshotWithMemory("Saved preference.");
    await repository.saveSnapshot(saved);
    saved.memory[0].text = "Mutated saved snapshot.";

    const afterSavedMutation = await repository.loadSnapshot();
    expect(afterSavedMutation.memory[0].text).toBe("Saved preference.");
  });
});

describe("createLocalStorageRepository", () => {
  it("falls back to memory when storage is unavailable", async () => {
    const repository = createLocalStorageRepository(createInitialSnapshot(), "snapshot", undefined);
    await repository.saveSnapshot(snapshotWithMemory("Memory fallback."));

    const loaded = await repository.loadSnapshot();

    expect(loaded.memory[0].text).toBe("Memory fallback.");
  });

  it("falls back to memory when global localStorage access throws", async () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

    if (originalDescriptor?.configurable === false) {
      return;
    }

    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("blocked storage");
      }
    });

    try {
      const repository = createLocalStorageRepository(createInitialSnapshot());
      await repository.saveSnapshot(snapshotWithMemory("Blocked global storage."));

      const loaded = await repository.loadSnapshot();

      expect(loaded.memory[0].text).toBe("Blocked global storage.");
    } finally {
      if (originalDescriptor === undefined) {
        delete (globalThis as { localStorage?: Storage }).localStorage;
      } else {
        Object.defineProperty(globalThis, "localStorage", originalDescriptor);
      }
    }
  });

  it("falls back to memory when storage methods throw", async () => {
    const repository = createLocalStorageRepository(createInitialSnapshot(), "snapshot", createThrowingStorage());
    await repository.saveSnapshot(snapshotWithMemory("Throwing storage fallback."));

    const loaded = await repository.loadSnapshot();

    expect(loaded.memory[0].text).toBe("Throwing storage fallback.");
  });

  it("falls back to memory for corrupt JSON and recovers on save", async () => {
    const storage = createStorage("{not-json");
    const repository = createLocalStorageRepository(createInitialSnapshot(), "snapshot", storage);

    const first = await repository.loadSnapshot();
    expect(first.memory).toEqual([]);

    await repository.saveSnapshot(snapshotWithMemory("Recovered storage."));
    const second = await repository.loadSnapshot();
    const storedSnapshot = JSON.parse(storage.getItem("snapshot") ?? "null") as OfficeSnapshot;
    const freshRepository = createLocalStorageRepository(createInitialSnapshot(), "snapshot", storage);
    const third = await freshRepository.loadSnapshot();

    expect(second.memory[0].text).toBe("Recovered storage.");
    expect(storedSnapshot.memory[0].text).toBe("Recovered storage.");
    expect(third.memory[0].text).toBe("Recovered storage.");
  });
});

describe("createSupabaseRepository", () => {
  it("falls back to memory when client is explicitly null", async () => {
    vi.resetModules();
    const createOptionalSupabaseClient = vi.fn(() => {
      throw new Error("env lookup should not run");
    });
    vi.doMock("../../src/data/supabaseClient", () => ({ createOptionalSupabaseClient }));
    const { createSupabaseRepository } = await importSupabaseRepository();

    const repository = createSupabaseRepository({ client: null, fallbackSnapshot: createInitialSnapshot() });
    await repository.saveSnapshot(snapshotWithMemory("Explicit null memory fallback."));

    const loaded = await repository.loadSnapshot();

    expect(createOptionalSupabaseClient).not.toHaveBeenCalled();
    expect(loaded.memory[0].text).toBe("Explicit null memory fallback.");
  });

  it("falls back to the provided snapshot when Supabase has no row", async () => {
    vi.resetModules();
    const { createSupabaseRepository } = await importSupabaseRepository();
    const { client } = createMockSupabaseClient();
    const repository = createSupabaseRepository({
      client,
      fallbackSnapshot: snapshotWithMemory("No row fallback.")
    });

    const loaded = await repository.loadSnapshot();

    expect(loaded.memory[0].text).toBe("No row fallback.");
  });

  it("upserts saved snapshots with the configured id", async () => {
    vi.resetModules();
    const { createSupabaseRepository } = await importSupabaseRepository();
    const { client, upsert } = createMockSupabaseClient();
    const repository = createSupabaseRepository({ client, snapshotId: "team-office" });
    const snapshot = snapshotWithMemory("Persist this.");

    await repository.saveSnapshot(snapshot);
    snapshot.memory[0].text = "Mutated after save.";

    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "team-office",
        snapshot: expect.objectContaining({
          memory: [expect.objectContaining({ text: "Persist this." })]
        }),
        updated_at: expect.any(String)
      })
    );
  });

  it("wraps Supabase load errors with context and cause", async () => {
    vi.resetModules();
    const { createSupabaseRepository } = await importSupabaseRepository();
    const loadError = { message: "select failed" };
    const { client } = createMockSupabaseClient({ loadError });
    const repository = createSupabaseRepository({ client });

    await expect(repository.loadSnapshot()).rejects.toThrow("Failed to load Supabase office snapshot: select failed");
    await repository.loadSnapshot().catch((error: unknown) => {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).cause).toBe(loadError);
    });
  });

  it("wraps Supabase save errors with context and cause", async () => {
    vi.resetModules();
    const { createSupabaseRepository } = await importSupabaseRepository();
    const saveError = { message: "upsert failed" };
    const { client } = createMockSupabaseClient({ saveError });
    const repository = createSupabaseRepository({ client });

    await expect(repository.saveSnapshot(createInitialSnapshot())).rejects.toThrow(
      "Failed to save Supabase office snapshot: upsert failed"
    );
    await repository.saveSnapshot(createInitialSnapshot()).catch((error: unknown) => {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).cause).toBe(saveError);
    });
  });
});
