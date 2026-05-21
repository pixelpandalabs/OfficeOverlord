import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { selectOfficeRepository } from "../../src/data/persistence";
import { createInitialSnapshot } from "../../src/domain/seed";
import type { OfficeSnapshot } from "../../src/domain/types";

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
  it("uses localStorage in auto mode without Supabase config", async () => {
    const storage = createStorage();
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {},
      storage
    });

    await selection.repository.saveSnapshot(snapshotWithMemory("Stored locally."));

    expect(selection.kind).toBe("local");
    expect(selection.label).toBe("Local");
    expect(storage.setItem).toHaveBeenCalledWith(
      "etsy-agent-office:snapshot",
      expect.stringContaining("Stored locally.")
    );
  });

  it("uses memory when explicitly configured", async () => {
    const storage = createStorage();
    const { client } = createMockSupabaseClient();
    const createSupabaseClient = vi.fn(() => client);
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {
        VITE_OFFICE_PERSISTENCE: "memory",
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key"
      },
      storage,
      createSupabaseClient
    });

    await selection.repository.saveSnapshot(snapshotWithMemory("Stored in memory."));
    const loaded = await selection.repository.loadSnapshot();

    expect(selection.kind).toBe("memory");
    expect(selection.label).toBe("Memory");
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.getItem).not.toHaveBeenCalled();
    expect(storage.key).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
    expect(storage.clear).not.toHaveBeenCalled();
    expect(createSupabaseClient).not.toHaveBeenCalled();
    expect(loaded.memory[0].text).toBe("Stored in memory.");
  });

  it("does not create a Supabase client when local is explicitly configured", async () => {
    const storage = createStorage();
    const { client } = createMockSupabaseClient();
    const createSupabaseClient = vi.fn(() => client);
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {
        VITE_OFFICE_PERSISTENCE: "local",
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key"
      },
      storage,
      createSupabaseClient
    });

    await selection.repository.saveSnapshot(snapshotWithMemory("Stored in explicit local."));

    expect(selection.kind).toBe("local");
    expect(selection.label).toBe("Local");
    expect(createSupabaseClient).not.toHaveBeenCalled();
    expect(storage.setItem).toHaveBeenCalledWith(
      "etsy-agent-office:snapshot",
      expect.stringContaining("Stored in explicit local.")
    );
  });

  it("falls back to memory with a setup error when Supabase is explicit without credentials", async () => {
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: { VITE_OFFICE_PERSISTENCE: "supabase" }
    });

    await selection.repository.saveSnapshot(snapshotWithMemory("Supabase fallback."));
    const loaded = await selection.repository.loadSnapshot();

    expect(selection.kind).toBe("memory");
    expect(selection.label).toBe("Memory");
    expect(selection.setupError).toBe(
      "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
    expect(loaded.memory[0].text).toBe("Supabase fallback.");
  });

  it("uses configured Supabase and forwards the snapshot id", async () => {
    const { client, eq, upsert } = createMockSupabaseClient();
    const selection = selectOfficeRepository({
      initialSnapshot: createInitialSnapshot(),
      env: {
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_ANON_KEY: "anon-key",
        VITE_OFFICE_SNAPSHOT_ID: "office-alpha"
      },
      createSupabaseClient: () => client
    });

    await selection.repository.loadSnapshot();
    await selection.repository.saveSnapshot(snapshotWithMemory("Stored in Supabase."));

    expect(selection.kind).toBe("supabase");
    expect(selection.label).toBe("Supabase");
    expect(eq).toHaveBeenCalledWith("id", "office-alpha");
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "office-alpha",
        snapshot: expect.objectContaining({
          memory: [expect.objectContaining({ text: "Stored in Supabase." })]
        })
      })
    );
  });
});
