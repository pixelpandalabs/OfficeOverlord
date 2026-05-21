import { runSpecialistAgents } from './hiveAgents';
import type { HiveRecommendation, MarketFact, RecommendationLine, RiskMode, Verdict } from './types';

export type OneOffAskCategory = 'aggressive-stocks' | 'crypto' | 'both';

interface OneOffHiveAskInput {
  amount: number;
  category: OneOffAskCategory;
  request: string;
  riskMode: RiskMode;
  stockCandidates: MarketFact[];
  cryptoCandidates: MarketFact[];
  createdAt?: string;
}

export interface OneOffHiveIdea {
  ticker: string;
  summary: string;
  score: number;
  suggestedAction: 'buy-small' | 'watch' | 'research-more' | 'avoid';
  risk: string;
}

export interface OneOffHiveAnswer {
  createdAt: string;
  request: string;
  category: OneOffAskCategory;
  amount: number;
  riskMode: RiskMode;
  summary: string;
  ideas: OneOffHiveIdea[];
  safetyNote: string;
  manualNextStep: string;
  recommendation: HiveRecommendation;
}

const categoryLabel = (category: OneOffAskCategory) => {
  if (category === 'aggressive-stocks') {
    return 'aggressive stock';
  }

  if (category === 'crypto') {
    return 'crypto';
  }

  return 'aggressive stock and crypto';
};

const categoryCandidates = (input: OneOffHiveAskInput) => {
  const aggressiveStocks = input.stockCandidates.filter((candidate) => candidate.expenseRatio === undefined);

  if (input.category === 'aggressive-stocks') {
    return aggressiveStocks;
  }

  if (input.category === 'crypto') {
    return input.cryptoCandidates;
  }

  return [...aggressiveStocks, ...input.cryptoCandidates];
};

const scoreCandidate = (candidate: MarketFact, isCrypto: boolean, riskMode: RiskMode) => {
  const baseScore =
    candidate.fundamentalsScore * 0.28 +
    candidate.momentumScore * 0.28 +
    candidate.sentimentScore * 0.18 +
    candidate.macroFitScore * 0.16 -
    candidate.volatilityScore * 0.18;
  const riskModeAdjustment = riskMode === 'aggressive' ? 10 : riskMode === 'balanced' ? 2 : -8;
  const cryptoPenalty = isCrypto ? 10 : 0;

  return Math.round(Math.max(0, Math.min(100, baseScore + riskModeAdjustment - cryptoPenalty)));
};

const actionFor = (score: number, isCrypto: boolean, riskMode: RiskMode): OneOffHiveIdea['suggestedAction'] => {
  if (score < 45) {
    return 'avoid';
  }

  if (isCrypto) {
    return riskMode === 'aggressive' && score >= 52 ? 'watch' : 'research-more';
  }

  if (score >= 62 && riskMode === 'aggressive') {
    return 'buy-small';
  }

  return score >= 52 ? 'watch' : 'research-more';
};

const buildIdeas = (input: OneOffHiveAskInput): OneOffHiveIdea[] =>
  categoryCandidates(input)
    .map((candidate) => {
      const isCrypto = input.cryptoCandidates.some((crypto) => crypto.ticker === candidate.ticker);
      const score = scoreCandidate(candidate, isCrypto, input.riskMode);

      return {
        ticker: candidate.ticker,
        summary: candidate.summary,
        score,
        suggestedAction: actionFor(score, isCrypto, input.riskMode),
        risk: candidate.riskNotes[0] ?? 'No risk note supplied.',
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);

const toRecommendationLines = (ideas: OneOffHiveIdea[], amount: number): RecommendationLine[] =>
  ideas.slice(0, 3).map((idea, index) => {
    const verdict: Verdict =
      idea.suggestedAction === 'buy-small'
        ? 'buy-small'
        : idea.suggestedAction === 'avoid'
          ? 'avoid'
          : 'watch';

    return {
      ticker: idea.ticker,
      name: idea.ticker,
      dollarAmount: index === 0 && verdict === 'buy-small' ? Math.round(amount * 0.25) : 0,
      verdict,
      sleeve: 'aggressive',
      thesis: idea.summary,
      risks: [idea.risk],
    };
  });

const averageConfidence = (ideas: OneOffHiveIdea[]) => {
  if (ideas.length === 0) {
    return 35;
  }

  return Math.round(ideas.reduce((total, idea) => total + idea.score, 0) / ideas.length);
};

export const createOneOffHiveAsk = (input: OneOffHiveAskInput): OneOffHiveAnswer => {
  const amount = Number.isFinite(input.amount) ? Math.max(input.amount, 0) : 0;
  const createdAt = input.createdAt ?? new Date().toISOString();
  const ideas = buildIdeas(input);
  const label = categoryLabel(input.category);
  const topIdea = ideas[0];
  const includesCrypto = input.category === 'crypto' || input.category === 'both';
  const request = input.request.trim() || `One-off ${label} scan`;
  const confidence = averageConfidence(ideas);
  const safetyNote = includesCrypto
    ? 'Static research note: this is not using live prices or live news. Crypto is highly volatile; use no leverage and keep any speculative sleeve small.'
    : 'Static research note: this is not using live prices or live news. Confirm price, thesis, and position size before buying manually.';
  const manualNextStep = includesCrypto
    ? `For ${label}, watch first unless you already understand the volatility. If you act, keep it tiny relative to the ${amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} request.`
    : `For ${label}, review the top idea and only place a manual order if the current quote still matches your risk plan.`;

  return {
    createdAt,
    request,
    category: input.category,
    amount,
    riskMode: input.riskMode,
    summary: topIdea
      ? `The hive found ${label} ideas, led by ${topIdea.ticker}, but this should be treated as a high-risk one-off research pass.`
      : `The hive did not find enough ${label} candidates to suggest an idea.`,
    ideas,
    safetyNote,
    manualNextStep,
    recommendation: {
      createdAt,
      contributionAmount: amount,
      riskMode: input.riskMode,
      lines: toRecommendationLines(ideas, amount),
      agentOpinions: runSpecialistAgents(categoryCandidates(input)),
      masterSummary: `One-off hive ask: ${request}`,
      bearCase: includesCrypto
        ? 'Crypto and aggressive stocks can drop fast, trade outside normal stock-market behavior, and punish oversized positions.'
        : 'Aggressive stocks can reprice quickly when growth expectations change.',
      calmNote: safetyNote,
      confidence,
      userAction: 'planned',
      userActionNote: `Saved one-off hive ask for ${label}. Manual review required before any Robinhood action.`,
    },
  };
};
