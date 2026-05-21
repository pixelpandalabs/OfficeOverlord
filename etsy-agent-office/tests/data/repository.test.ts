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
