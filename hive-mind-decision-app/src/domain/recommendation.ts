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

const averageAgentScore = (ticker: string, agentOpinions: ReturnType<typeof runSpecialistAgents>) => {
  const opinions = agentOpinions.filter((opinion) => opinion.ticker === ticker);
  return opinions.reduce((total, opinion) => total + opinion.score, 0) / opinions.length;
};

const shouldWatchAggressiveCandidate = (candidate: MarketFact, agentOpinions: ReturnType<typeof runSpecialistAgents>) => {
  const riskOpinion = agentOpinions.find(
    (opinion) => opinion.ticker === candidate.ticker && opinion.agentName === 'Risk Officer',
  );
  const bearOpinion = agentOpinions.find(
    (opinion) => opinion.ticker === candidate.ticker && opinion.agentName === 'Bear Case Agent',
  );

  return (
    candidate.volatilityScore >= 85 ||
    averageAgentScore(candidate.ticker, agentOpinions) < 55 ||
    (riskOpinion?.score ?? 100) < 10 ||
    (bearOpinion?.score ?? 100) < 20
  );
};

export const createHiveRecommendation = (input: HiveRecommendationInput): HiveRecommendation => {
  const contributionAmount = Number.isFinite(input.contributionAmount) ? Math.max(input.contributionAmount, 0) : 0;
  const agentOpinions = runSpecialistAgents(input.candidates);
  const selected = selectBestBySleeve(input.candidates);
  const createdAt = input.createdAt ?? new Date().toISOString();

  if (!selected.core || !selected.aggressive) {
    return {
      createdAt,
      contributionAmount,
      riskMode: input.riskMode,
      lines: [],
      agentOpinions,
      masterSummary: 'Low-data wait: the hive needs both a core ETF and an aggressive candidate before making a hybrid recommendation.',
      bearCase: 'The current candidate set is incomplete, so forcing an order could create accidental concentration risk.',
      calmNote: 'Wait for a fuller data set, then rerun the hive before placing any order.',
      confidence: 30,
    };
  }

  const split = getAllocationSplit(contributionAmount, input.riskMode);
  const watchAggressive = shouldWatchAggressiveCandidate(selected.aggressive, agentOpinions);
  const aggressiveVerdict = watchAggressive ? 'watch' : input.riskMode === 'conservative' ? 'buy-small' : 'buy';
  const aggressiveAmount = watchAggressive ? 0 : split.aggressive;
  const cashAmount = watchAggressive ? split.aggressive : split.cash;
  const aggressiveLine = buildLine(
    selected.aggressive,
    input.holdings,
    aggressiveAmount,
    'aggressive',
    aggressiveVerdict,
  );
  const lines = [
    buildLine(selected.core, input.holdings, split.core, 'core', 'buy'),
    watchAggressive
      ? {
          ...aggressiveLine,
          thesis: `${selected.aggressive.summary} Risk Officer and Bear Case checks moved this to watch instead of buy.`,
        }
      : aggressiveLine,
    ...(cashAmount > 0
      ? [
          {
            ticker: 'CASH',
            name: 'Cash reserve',
            dollarAmount: cashAmount,
            verdict: 'watch' as const,
            sleeve: 'cash' as const,
            thesis: 'Held back because the aggressive sleeve did not clear the risk controls.',
            risks: ['Cash can lag a rising market, but it avoids forcing a low-confidence trade.'],
          },
        ]
      : []),
  ];

  return {
    createdAt,
    contributionAmount,
    riskMode: input.riskMode,
    lines,
    agentOpinions,
    masterSummary: watchAggressive
      ? `The hive recommends a hybrid contribution with the aggressive sleeve on watch: anchor with ${selected.core.ticker} and hold the higher-risk dollars in cash.`
      : `The hive recommends a hybrid contribution: anchor with ${selected.core.ticker} and add a measured aggressive sleeve through ${selected.aggressive.ticker}.`,
    bearCase: watchAggressive
      ? 'The aggressive idea failed the current risk controls. Buying anyway would ignore the Risk Officer and Bear Case checks.'
      : 'Even a balanced hybrid order can lose money if broad markets sell off or the aggressive sleeve reprices quickly.',
    calmNote: watchAggressive
      ? 'Skipping a risky buy is still a decision. Re-run the hive when the thesis or volatility improves.'
      : 'Keep the order small, stick to the planned dollars, and skip the trade if the quote or thesis has changed.',
    confidence: watchAggressive ? 62 : 74,
  };
};
