import type { Holding, MarketFact } from './types';

export const sampleHoldings: Holding[] = [
  {
    ticker: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    type: 'etf',
    shares: 0.1,
    averageCost: 500,
    currentPrice: 510,
    sector: 'Broad Market',
    sleeve: 'core',
  },
];

export const marketFacts: MarketFact[] = [
  {
    ticker: 'VOO',
    summary: 'Broad S&P 500 exposure for a diversified long-term core.',
    fundamentalsScore: 82,
    momentumScore: 72,
    sentimentScore: 68,
    macroFitScore: 76,
    volatilityScore: 42,
    expenseRatio: 0.03,
    riskNotes: ['Still exposed to broad stock market drawdowns.'],
  },
  {
    ticker: 'SCHG',
    summary: 'Large-cap growth ETF with heavier technology exposure.',
    fundamentalsScore: 78,
    momentumScore: 76,
    sentimentScore: 70,
    macroFitScore: 72,
    volatilityScore: 55,
    expenseRatio: 0.04,
    riskNotes: ['Growth-heavy ETFs can fall sharply when rates rise.'],
  },
  {
    ticker: 'NVDA',
    summary: 'AI infrastructure leader with strong growth and high expectations.',
    fundamentalsScore: 88,
    momentumScore: 82,
    sentimentScore: 80,
    macroFitScore: 74,
    volatilityScore: 76,
    riskNotes: ['Valuation and expectations are high.', 'Single-stock risk is elevated.'],
  },
  {
    ticker: 'PLTR',
    summary: 'Data analytics and AI platform with speculative growth characteristics.',
    fundamentalsScore: 70,
    momentumScore: 79,
    sentimentScore: 75,
    macroFitScore: 68,
    volatilityScore: 82,
    riskNotes: ['Highly volatile and sentiment-sensitive.'],
  },
];

export const watchlistFacts: MarketFact[] = marketFacts.filter((candidate) => candidate.ticker !== 'VOO');
