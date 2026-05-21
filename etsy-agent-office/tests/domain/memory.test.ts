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

  it("turns a rejected review decision into avoidance memory", () => {
    const decision: ReviewDecision = {
      id: "decision-2",
      exportPackageId: "export-2",
      decision: "rejected",
      note: "Avoid crowded quote-shirt niches.",
      createdAt: "2026-05-21T10:30:00.000Z"
    };

    const memory = decisionToMemory(decision);

    expect(memory.kind).toBe("avoidance");
    expect(memory.text).toContain("User rejected export export-2");
    expect(memory.text).toContain("Avoid crowded quote-shirt niches.");
  });

  it("includes listing context when review metadata is available", () => {
    const decision: ReviewDecision = {
      id: "decision-3",
      exportPackageId: "export-3",
      decision: "rejected",
      note: "Too close to a crowded angle.",
      createdAt: "2026-05-21T11:00:00.000Z"
    };

    const memory = decisionToMemory(decision, {
      listingTitle: "Retro Pickleball Club Shirt",
      productType: "t-shirt"
    });

    expect(memory.text).toContain("User rejected Retro Pickleball Club Shirt (t-shirt)");
  });
});
