import { describe, expect, it } from 'vitest';
import { createHiveRecommendation } from './recommendation';
import { createManualBrokerChecklist } from './brokerAdapters';
import { marketFacts, sampleHoldings } from './sampleData';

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
});
