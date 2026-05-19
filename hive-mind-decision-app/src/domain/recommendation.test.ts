import { describe, expect, it } from 'vitest';
import { createHiveRecommendation } from './recommendation';
import { createManualBrokerChecklist } from './brokerAdapters';
import { marketFacts, sampleHoldings } from './sampleData';
import type { HiveRecommendation, MarketFact } from './types';

describe('recommendation flow', () => {
  it('creates a balanced hybrid recommendation for a 100 dollar contribution', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
    });

    expect(recommendation.lines).toHaveLength(2);
    expect(recommendation.lines[0].dollarAmount + recommendation.lines[1].dollarAmount).toBe(100);
    expect(recommendation.masterSummary).toContain('hybrid');
  });

  it('creates manual Robinhood checklist steps', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
    });
    const checklist = createManualBrokerChecklist(recommendation);
    expect(checklist[0]).toContain('Open Robinhood');
    expect(checklist.join(' ')).toContain('$');
  });

  it('does not create broker order steps for watch or avoid lines', () => {
    const recommendation: HiveRecommendation = {
      createdAt: '2026-05-19T00:00:00.000Z',
      contributionAmount: 100,
      riskMode: 'balanced',
      lines: [
        {
          ticker: 'VOO',
          name: 'Vanguard S&P 500 ETF',
          dollarAmount: 50,
          verdict: 'buy',
          sleeve: 'core',
          thesis: 'Core allocation',
          risks: [],
        },
        {
          ticker: 'PLTR',
          name: 'Palantir',
          dollarAmount: 25,
          verdict: 'watch',
          sleeve: 'aggressive',
          thesis: 'Watchlist candidate',
          risks: [],
        },
        {
          ticker: 'XYZ',
          name: 'Avoid Candidate',
          dollarAmount: 25,
          verdict: 'avoid',
          sleeve: 'aggressive',
          thesis: 'Avoid this idea',
          risks: [],
        },
      ],
      agentOpinions: [],
      masterSummary: 'hybrid',
      bearCase: 'risk',
      calmNote: 'wait',
      confidence: 70,
    };

    const checklist = createManualBrokerChecklist(recommendation).join(' ');

    expect(checklist).toContain('VOO');
    expect(checklist).not.toContain('PLTR');
    expect(checklist).not.toContain('XYZ');
  });

  it('allows callers to provide a deterministic timestamp', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
      createdAt: '2026-05-19T12:00:00.000Z',
    });

    expect(recommendation.createdAt).toBe('2026-05-19T12:00:00.000Z');
  });

  it('moves aggressive dollars to watch and cash when risk controls fail', () => {
    const riskyCandidate: MarketFact = {
      ticker: 'RISK',
      summary: 'Speculative stock with extreme volatility.',
      fundamentalsScore: 25,
      momentumScore: 20,
      sentimentScore: 30,
      macroFitScore: 20,
      volatilityScore: 95,
      riskNotes: ['Extreme volatility.', 'Weak setup.'],
    };

    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'aggressive',
      holdings: sampleHoldings,
      candidates: [marketFacts[0], riskyCandidate],
      createdAt: '2026-05-19T12:00:00.000Z',
    });

    expect(recommendation.lines.find((line) => line.ticker === 'RISK')).toMatchObject({
      dollarAmount: 0,
      verdict: 'watch',
    });
    expect(recommendation.lines.find((line) => line.ticker === 'CASH')).toMatchObject({
      dollarAmount: 40,
      verdict: 'watch',
    });
    expect(createManualBrokerChecklist(recommendation).join(' ')).not.toContain('RISK');
  });

  it('clamps negative contribution amounts at the domain boundary', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: -100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
    });

    expect(recommendation.contributionAmount).toBe(0);
    expect(recommendation.lines.every((line) => line.dollarAmount >= 0)).toBe(true);
  });
});
