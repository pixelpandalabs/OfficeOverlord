import { describe, expect, it } from "vitest";
import { decisionToMemory } from "../../src/domain/memory";
import type { ReviewDecision } from "../../src/domain/types";

describe("decisionToMemory", () => {
  it("turns an approved review decision into preference memory", () => {
    const decision: ReviewDecision = {
      id: "decision-1",
      exportPackageId: "export-1",
      decision: "approved",
      note: "The user likes clean text designs for pickleball shoppers.",
      createdAt: "2026-05-21T10:00:00.000Z"
    };

    const memory = decisionToMemory(decision);

    expect(memory.kind).toBe("preference");
    expect(memory.text).toContain("clean text designs");
  });
});
