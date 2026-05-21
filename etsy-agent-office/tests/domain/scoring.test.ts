import { describe, expect, it } from "vitest";
import { scoreOpportunity } from "../../src/domain/scoring";
import type { IdeaCandidate } from "../../src/domain/types";

describe("scoreOpportunity", () => {
  it("prioritizes demand, novelty, low effort, and low risk", () => {
    const idea: IdeaCandidate = {
      id: "idea-1",
      cycleId: "cycle-1",
      title: "Retro Pickleball Club Shirt",
      productType: "t-shirt",
      niche: "pickleball",
      rationale: "Rising hobby niche with gift potential.",
      demandSignal: 8,
      competitionSignal: 4,
      noveltySignal: 7,
      productionEffort: 3,
      riskSignal: 2,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea)).toEqual({
      ideaId: "idea-1",
      total: 76,
      demand: 24,
      competition: 12,
      novelty: 14,
      effort: 12,
      risk: 14,
      recommendation: "advance"
    });
  });

  it("blocks high-risk ideas even when demand is strong", () => {
    const idea: IdeaCandidate = {
      id: "idea-2",
      cycleId: "cycle-1",
      title: "Famous Movie Quote Mug",
      productType: "mug",
      niche: "movie fans",
      rationale: "Recognizable quote from a protected franchise.",
      demandSignal: 10,
      competitionSignal: 5,
      noveltySignal: 5,
      productionEffort: 2,
      riskSignal: 9,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea).recommendation).toBe("reject");
  });

  it("rejects risk values that round into the high-risk threshold", () => {
    const idea: IdeaCandidate = {
      id: "idea-3",
      cycleId: "cycle-1",
      title: "Popular Fan Art Shirt",
      productType: "t-shirt",
      niche: "fan art",
      rationale: "Strong demand but risk rounds into the rejection band.",
      demandSignal: 10,
      competitionSignal: 0,
      noveltySignal: 10,
      productionEffort: 0,
      riskSignal: 7.6,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea).recommendation).toBe("reject");
  });

  it("holds mid-scoring ideas that are not high risk", () => {
    const idea: IdeaCandidate = {
      id: "idea-4",
      cycleId: "cycle-1",
      title: "Neighborhood Garden Sticker",
      productType: "sticker",
      niche: "gardeners",
      rationale: "Moderate demand and effort with no clear reject signal.",
      demandSignal: 5,
      competitionSignal: 5,
      noveltySignal: 5,
      productionEffort: 5,
      riskSignal: 5,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea).recommendation).toBe("hold");
  });

  it("rejects low-total ideas below the viability threshold", () => {
    const idea: IdeaCandidate = {
      id: "idea-5",
      cycleId: "cycle-1",
      title: "Generic Office Magnet",
      productType: "magnet",
      niche: "office decor",
      rationale: "Weak demand with high competition and effort.",
      demandSignal: 1,
      competitionSignal: 9,
      noveltySignal: 1,
      productionEffort: 9,
      riskSignal: 7,
      createdAt: "2026-05-21T09:00:00.000Z"
    };

    expect(scoreOpportunity(idea).recommendation).toBe("reject");
  });
});
