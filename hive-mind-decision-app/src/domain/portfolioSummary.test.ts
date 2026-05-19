import { describe, expect, it } from 'vitest';
import { summarizePortfolio, summarizeHolding } from './portfolioSummary';
import { sampleHoldings } from './sampleData';

describe('portfolioSummary', () => {
  it('calculates value and gain loss', () => {
    const summary = summarizePortfolio(sampleHoldings);
    expect(summary.totalValue).toBe(51);
    expect(summary.totalGainLoss).toBe(1);
    expect(summary.calmSummary).toContain('plan');
  });

  it('explains a holding in beginner-friendly language', () => {
    const detail = summarizeHolding(sampleHoldings[0]);
    expect(detail.explanation).toContain('cost basis');
  });
});
