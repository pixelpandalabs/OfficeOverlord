import { describe, expect, it } from 'vitest';
import { summarizePortfolio, summarizeHolding } from './portfolioSummary';
import { sampleHoldings } from './sampleData';
import type { Holding } from './types';

describe('portfolioSummary', () => {
  it('calculates value and gain loss', () => {
    const summary = summarizePortfolio(sampleHoldings);
    expect(sampleHoldings.map((holding) => holding.ticker)).toEqual(['GOOGL', 'VTI', 'QQQM']);
    expect(summary.totalValue).toBe(50);
    expect(summary.totalCost).toBe(50);
    expect(summary.totalGainLoss).toBe(0);
    expect(summary.coreValue).toBe(40);
    expect(summary.aggressiveValue).toBe(10);
    expect(summary.calmSummary).toContain('plan');
  });

  it('explains a holding in beginner-friendly language', () => {
    const detail = summarizeHolding(sampleHoldings[0]);
    expect(detail.explanation).toContain('cost basis');
    expect(detail.gainLossPercent).toBe(0);
  });

  it('summarizes an empty portfolio without implying a gain', () => {
    const summary = summarizePortfolio([]);

    expect(summary.totalValue).toBe(0);
    expect(summary.totalCost).toBe(0);
    expect(summary.totalGainLoss).toBe(0);
    expect(summary.details).toEqual([]);
    expect(summary.calmSummary).toContain('No holdings');
  });

  it('uses calm thesis-check language for losing portfolios', () => {
    const losingHolding: Holding = {
      ticker: 'TEST',
      name: 'Test Holding',
      type: 'stock',
      shares: 2,
      averageCost: 10,
      currentPrice: 8,
      sector: 'Testing',
      sleeve: 'aggressive',
    };

    const summary = summarizePortfolio([losingHolding]);

    expect(summary.totalGainLoss).toBe(-4);
    expect(summary.aggressiveValue).toBe(16);
    expect(summary.calmSummary).toContain('check the thesis');
  });

  it('handles zero-cost holdings without dividing by zero', () => {
    const zeroCostHolding: Holding = {
      ticker: 'FREE',
      name: 'Free Holding',
      type: 'stock',
      shares: 1,
      averageCost: 0,
      currentPrice: 10,
      sector: 'Testing',
      sleeve: 'aggressive',
    };

    const detail = summarizeHolding(zeroCostHolding);

    expect(detail.cost).toBe(0);
    expect(detail.gainLoss).toBe(10);
    expect(detail.gainLossPercent).toBe(0);
  });
});
