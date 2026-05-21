import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";
import { runSyntheticEtsyCycle } from "../../src/domain/cycles";
import type { MemoryItem } from "../../src/domain/types";

const fixedDate = new Date("2026-05-21T12:00:00.123Z");
const expectedCycleId = "cycle-1779364800123";

describe("runSyntheticEtsyCycle", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a complete cycle with ideas, scores, drafts, exports, and a board report", () => {
    const snapshot = createInitialSnapshot();
    const result = runSyntheticEtsyCycle(snapshot, fixedDate);

    expect(result.latestCycle?.summary).toContain("Etsy sandbox cycle");
    expect(result.ideas).toHaveLength(3);
    expect(result.scores).toHaveLength(3);
    expect(result.drafts).toHaveLength(2);
    expect(result.exports).toHaveLength(2);
    expect(result.latestReport?.decisionsNeeded[0]).toContain("Review");
    expect(result.agents.find((agent) => agent.id === "agent-export")?.status).toBe("waiting_for_approval");
  });

  it("rejects the protected franchise idea and does not export it", () => {
    const result = runSyntheticEtsyCycle(createInitialSnapshot(), fixedDate);
    const protectedFranchiseIdea = result.ideas.find((idea) => idea.title === "Wizard School House Crest Mug");
    const protectedFranchiseScore = result.scores.find((score) => score.ideaId === protectedFranchiseIdea?.id);

    expect(protectedFranchiseIdea).toBeDefined();
    expect(protectedFranchiseScore?.recommendation).toBe("reject");
    expect(result.drafts.some((draft) => draft.ideaId === protectedFranchiseIdea?.id)).toBe(false);
    expect(result.exports.some((exportPackage) => exportPackage.listingData.ideaId === protectedFranchiseIdea?.id)).toBe(false);
  });

  it("uses stable expected IDs and folder names for a fixed date", () => {
    const result = runSyntheticEtsyCycle(createInitialSnapshot(), fixedDate);

    expect(result.latestCycle?.id).toBe(expectedCycleId);
    expect(result.ideas.map((idea) => idea.id)).toEqual([
      `${expectedCycleId}-idea-1`,
      `${expectedCycleId}-idea-2`,
      `${expectedCycleId}-idea-3`
    ]);
    expect(result.drafts.map((draft) => draft.id)).toEqual([
      `${expectedCycleId}-draft-1`,
      `${expectedCycleId}-draft-2`
    ]);
    expect(result.exports.map((exportPackage) => exportPackage.id)).toEqual([
      `${expectedCycleId}-export-1`,
      `${expectedCycleId}-export-2`
    ]);
    expect(result.exports.map((exportPackage) => exportPackage.folderName)).toEqual([
      `${expectedCycleId}-export-1-etsy-upload`,
      `${expectedCycleId}-export-2-etsy-upload`
    ]);
  });

  it("uses distinct IDs and folder names for dates within the same second", () => {
    const first = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.123Z"));
    const second = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.456Z"));
    const firstFolderNames = first.exports.map((exportPackage) => exportPackage.folderName);
    const secondFolderNames = second.exports.map((exportPackage) => exportPackage.folderName);

    expect(first.latestCycle?.id).not.toBe(second.latestCycle?.id);
    expect(firstFolderNames).not.toEqual(secondFolderNames);
    firstFolderNames.forEach((folderName) => {
      expect(secondFolderNames).not.toContain(folderName);
    });
  });

  it("uses unique cycle IDs across rapid default calls in the same millisecond", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-21T12:00:00.789Z"));

    const results = Array.from({ length: 10 }, () => runSyntheticEtsyCycle(createInitialSnapshot()));
    const cycleIds = results.map((result) => result.latestCycle?.id);

    expect(new Set(cycleIds).size).toBe(cycleIds.length);
  });

  it("uses unique export folder names across rapid default calls in the same millisecond", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-21T12:00:00.789Z"));

    const folderNames = Array.from({ length: 10 }, () => runSyntheticEtsyCycle(createInitialSnapshot()))
      .flatMap((result) => result.exports.map((exportPackage) => exportPackage.folderName));

    expect(new Set(folderNames).size).toBe(folderNames.length);
  });

  it("does not mutate original snapshot arrays or agent objects", () => {
    const snapshot = createInitialSnapshot();
    const originalAgentRefs = [...snapshot.agents];
    const originalAgentValues = snapshot.agents.map((agent) => ({ ...agent }));
    const originalExportAgent = snapshot.agents.find((agent) => agent.id === "agent-export");

    const result = runSyntheticEtsyCycle(snapshot, fixedDate);

    expect(snapshot.latestCycle).toBeUndefined();
    expect(snapshot.latestReport).toBeUndefined();
    expect(snapshot.ideas).toHaveLength(0);
    expect(snapshot.scores).toHaveLength(0);
    expect(snapshot.drafts).toHaveLength(0);
    expect(snapshot.exports).toHaveLength(0);
    expect(snapshot.agents).toEqual(originalAgentValues);
    expect(originalExportAgent?.status).toBe("idle");
    expect(originalExportAgent?.currentTask).toBe("Ready to package reviewable listings.");
    result.agents.forEach((agent, index) => {
      expect(agent).not.toBe(originalAgentRefs[index]);
    });
  });

  it("copies export listing data arrays from the source draft", () => {
    const result = runSyntheticEtsyCycle(createInitialSnapshot(), fixedDate);

    result.exports.forEach((exportPackage) => {
      const draft = result.drafts.find((currentDraft) => currentDraft.id === exportPackage.draftId);

      expect(draft).toBeDefined();
      expect(exportPackage.listingData.tags).toEqual(draft?.tags);
      expect(exportPackage.listingData.tags).not.toBe(draft?.tags);
      expect(exportPackage.listingData.complianceNotes).toEqual(draft?.complianceNotes);
      expect(exportPackage.listingData.complianceNotes).not.toBe(draft?.complianceNotes);
    });
  });

  it("uses avoidance memory to skip a previously rejected listing title", () => {
    const rejectedMemory: MemoryItem = {
      id: "memory-rejected-pickleball",
      sourceId: "decision-rejected-pickleball",
      kind: "avoidance",
      text: "User rejected Retro Pickleball Club Shirt (t-shirt): Too crowded.",
      createdAt: "2026-05-21T11:00:00.000Z"
    };
    const snapshot = {
      ...createInitialSnapshot(),
      memory: [rejectedMemory]
    };

    const result = runSyntheticEtsyCycle(snapshot, fixedDate);

    expect(result.exports.some((pkg) => pkg.listingData.title === "Retro Pickleball Club Shirt")).toBe(false);
    expect(result.latestReport?.blockers).toContain("User feedback memory avoided repeat export: Retro Pickleball Club Shirt.");
    expect(result.latestReport?.agentUpdates.some((update) => update.update.includes("Applied 1 feedback memory item"))).toBe(true);
  });

  it("does not create duplicate review packages for titles already in the queue", () => {
    const firstCycle = runSyntheticEtsyCycle(createInitialSnapshot(), fixedDate);
    const secondCycle = runSyntheticEtsyCycle(firstCycle, new Date("2026-05-21T13:00:00.123Z"));

    expect(secondCycle.exports).toHaveLength(firstCycle.exports.length);
    expect(secondCycle.latestReport?.decisionsNeeded).toContain("No new export packages need review right now.");
    expect(secondCycle.latestReport?.blockers).toContain("Existing export queue already covers: Retro Pickleball Club Shirt.");
    expect(secondCycle.latestReport?.blockers).toContain("Existing export queue already covers: Chaos Garden Planner Printable.");
  });

  it("does not create duplicate review packages for approved listing titles", () => {
    const firstCycle = runSyntheticEtsyCycle(createInitialSnapshot(), fixedDate);
    const approvedCycle = {
      ...firstCycle,
      exports: firstCycle.exports.map((pkg) => ({ ...pkg, status: "approved" as const }))
    };
    const secondCycle = runSyntheticEtsyCycle(approvedCycle, new Date("2026-05-21T13:00:00.123Z"));

    expect(secondCycle.exports).toHaveLength(approvedCycle.exports.length);
    expect(secondCycle.latestReport?.opportunities).toEqual([]);
  });
});
