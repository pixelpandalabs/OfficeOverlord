import type { AgentOpinion, MarketFact } from './types';

type SleeveSelection = {
  core?: MarketFact;
  aggressive?: MarketFact;
};

const agentNames = [
  'Portfolio Guard',
  'ETF Core Builder',
  'Aggressive Growth Scout',
  'Fundamentals Analyst',
  'Technical Momentum Analyst',
  'News and Sentiment Analyst',
  'Macro Regime Analyst',
  'Risk Officer',
  'Bear Case Agent',
] as const;

const clamp = (value: number) => Math.round(Math.max(0, Math.min(100, value)));

const isEtf = (candidate: MarketFact) => candidate.expenseRatio !== undefined;

const expenseScore = (candidate: MarketFact) => {
  if (!isEtf(candidate)) {
    return 50;
  }

  return clamp(100 - (candidate.expenseRatio ?? 0) * 500);
};

const averageScore = (opinions: AgentOpinion[]) =>
  opinions.reduce((total, opinion) => total + opinion.score, 0) / opinions.length;

const scoreByAgent = (agentName: (typeof agentNames)[number], candidate: MarketFact) => {
  const diversificationBonus = isEtf(candidate) ? 12 : -8;
  const growthBonus = isEtf(candidate) ? -4 : 10;

  switch (agentName) {
    case 'Portfolio Guard':
      return clamp(candidate.fundamentalsScore * 0.3 + candidate.macroFitScore * 0.25 + (100 - candidate.volatilityScore) * 0.35 + diversificationBonus);
    case 'ETF Core Builder':
      return clamp(candidate.fundamentalsScore * 0.25 + candidate.macroFitScore * 0.25 + (100 - candidate.volatilityScore) * 0.2 + expenseScore(candidate) * 0.3);
    case 'Aggressive Growth Scout':
      return clamp(candidate.fundamentalsScore * 0.25 + candidate.momentumScore * 0.35 + candidate.sentimentScore * 0.25 + growthBonus - candidate.volatilityScore * 0.05);
    case 'Fundamentals Analyst':
      return clamp(candidate.fundamentalsScore);
    case 'Technical Momentum Analyst':
      return clamp(candidate.momentumScore);
    case 'News and Sentiment Analyst':
      return clamp(candidate.sentimentScore);
    case 'Macro Regime Analyst':
      return clamp(candidate.macroFitScore);
    case 'Risk Officer':
      return clamp(100 - candidate.volatilityScore + (isEtf(candidate) ? 8 : -8));
    case 'Bear Case Agent':
      return clamp(100 - candidate.volatilityScore * 0.7 - candidate.riskNotes.length * 6 + (isEtf(candidate) ? 6 : -4));
  }
};

const buildOpinion = (agentName: (typeof agentNames)[number], candidate: MarketFact): AgentOpinion => {
  const score = scoreByAgent(agentName, candidate);
  const risk = candidate.riskNotes[0] ?? 'No major risk note supplied.';

  return {
    agentName,
    ticker: candidate.ticker,
    score,
    confidence: clamp((candidate.fundamentalsScore + candidate.momentumScore + candidate.sentimentScore + candidate.macroFitScore) / 4),
    thesis: `${agentName} scores ${candidate.ticker} at ${score}: ${candidate.summary}`,
    risk,
  };
};

export const runSpecialistAgents = (candidates: MarketFact[]): AgentOpinion[] =>
  candidates.flatMap((candidate) => agentNames.map((agentName) => buildOpinion(agentName, candidate)));

export const selectBestBySleeve = (candidates: MarketFact[]): SleeveSelection => {
  const opinions = runSpecialistAgents(candidates);
  const scoreByTicker = new Map<string, number>();

  candidates.forEach((candidate) => {
    scoreByTicker.set(
      candidate.ticker,
      averageScore(opinions.filter((opinion) => opinion.ticker === candidate.ticker)),
    );
  });

  const bySpecialistAverage = (left: MarketFact, right: MarketFact) =>
    (scoreByTicker.get(right.ticker) ?? 0) - (scoreByTicker.get(left.ticker) ?? 0);

  return {
    core: candidates.filter(isEtf).sort(bySpecialistAverage)[0],
    aggressive: candidates.filter((candidate) => !isEtf(candidate)).sort(bySpecialistAverage)[0],
  };
};
