import { getAllocationSplit } from './allocation';
import { runSpecialistAgents, selectBestBySleeve } from './hiveAgents';
import type { HiveRecommendation, Holding, MarketFact, RecommendationLine, RiskMode } from './types';

interface HiveRecommendationInput {
  contributionAmount: number;
  riskMode: RiskMode;
  holdings: Holding[];
  candidates: MarketFact[];
  createdAt?: string;
}

const displayNameFor = (candidate: MarketFact, holdings: Holding[]) =>
  holdings.find((holding) => holding.ticker === candidate.ticker)?.name ?? candidate.ticker;

const buildLine = (
  candidate: MarketFact,
  holdings: Holding[],
  dollarAmount: number,
  sleeve: RecommendationLine['sleeve'],
  verdict: RecommendationLine['verdict'],
): RecommendationLine => ({
  ticker: candidate.ticker,
  name: displayNameFor(candidate, holdings),
  dollarAmount,
  verdict,
  sleeve,
  thesis: candidate.summary,
  risks: candidate.riskNotes,
});

export const createHiveRecommendation = (input: HiveRecommendationInput): HiveRecommendation => {
  const agentOpinions = runSpecialistAgents(input.candidates);
  const selected = selectBestBySleeve(input.candidates);
  const createdAt = input.createdAt ?? new Date().toISOString();

  if (!selected.core || !selected.aggressive) {
    return {
      createdAt,
      contributionAmount: input.contributionAmount,
      riskMode: input.riskMode,
      lines: [],
      agentOpinions,
      masterSummary: 'Low-data wait: the hive needs both a core ETF and an aggressive candidate before making a hybrid recommendation.',
      bearCase: 'The current candidate set is incomplete, so forcing an order could create accidental concentration risk.',
      calmNote: 'Wait for a fuller data set, then rerun the hive before placing any order.',
      confidence: 30,
    };
  }

  const split = getAllocationSplit(input.contributionAmount, input.riskMode);
  const aggressiveVerdict = input.riskMode === 'conservative' ? 'buy-small' : 'buy';

  return {
    createdAt,
    contributionAmount: input.contributionAmount,
    riskMode: input.riskMode,
    lines: [
      buildLine(selected.core, input.holdings, split.core, 'core', 'buy'),
      buildLine(selected.aggressive, input.holdings, split.aggressive, 'aggressive', aggressiveVerdict),
    ],
    agentOpinions,
    masterSummary: `The hive recommends a hybrid contribution: anchor with ${selected.core.ticker} and add a measured aggressive sleeve through ${selected.aggressive.ticker}.`,
    bearCase: 'Even a balanced hybrid order can lose money if broad markets sell off or the aggressive sleeve reprices quickly.',
    calmNote: 'Keep the order small, stick to the planned dollars, and skip the trade if the quote or thesis has changed.',
    confidence: 74,
  };
};
