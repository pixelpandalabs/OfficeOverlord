import type { IdeaCandidate, OpportunityScore } from "./types";

function clampSignal(value: number): number {
  return Math.max(0, Math.min(10, Math.round(value)));
}

export function scoreOpportunity(idea: IdeaCandidate): OpportunityScore {
  const clampedRisk = clampSignal(idea.riskSignal);
  const demand = clampSignal(idea.demandSignal) * 3;
  const competition = (10 - clampSignal(idea.competitionSignal)) * 2;
  const novelty = clampSignal(idea.noveltySignal) * 2;
  const effort = (10 - clampSignal(idea.productionEffort)) * 1.7;
  const risk = (10 - clampedRisk) * 1.7;
  const total = Math.round(demand + competition + novelty + effort + risk);

  let recommendation: OpportunityScore["recommendation"] = "hold";
  if (clampedRisk >= 8) {
    recommendation = "reject";
  } else if (total >= 70) {
    recommendation = "advance";
  } else if (total < 45) {
    recommendation = "reject";
  }

  return {
    ideaId: idea.id,
    total,
    demand,
    competition,
    novelty,
    effort: Math.round(effort),
    risk: Math.round(risk),
    recommendation
  };
}
