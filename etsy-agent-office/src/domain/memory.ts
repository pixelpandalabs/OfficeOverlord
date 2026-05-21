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
