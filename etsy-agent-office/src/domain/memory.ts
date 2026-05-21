import type { MemoryItem, ReviewDecision } from "./types";

interface DecisionMemoryContext {
  listingTitle?: string;
  productType?: string;
}

export function decisionToMemory(decision: ReviewDecision, context: DecisionMemoryContext = {}): MemoryItem {
  const listingContext = context.listingTitle
    ? `${context.listingTitle}${context.productType ? ` (${context.productType})` : ""}`
    : `export ${decision.exportPackageId}`;

  return {
    id: `memory-${decision.id}`,
    sourceId: decision.id,
    kind: decision.decision === "approved" ? "preference" : "avoidance",
    text:
      decision.decision === "approved"
        ? `User approved ${listingContext}: ${decision.note}`
        : `User rejected ${listingContext}: ${decision.note}`,
    createdAt: decision.createdAt
  };
}
