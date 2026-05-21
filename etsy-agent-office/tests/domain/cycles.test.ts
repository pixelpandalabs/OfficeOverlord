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
