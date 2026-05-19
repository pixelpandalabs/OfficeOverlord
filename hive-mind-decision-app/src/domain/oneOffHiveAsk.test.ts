import { describe, expect, it } from 'vitest';
import { createOneOffHiveAsk } from './oneOffHiveAsk';
import { cryptoFacts, marketFacts } from './sampleData';

describe('createOneOffHiveAsk', () => {
  it('answers aggressive stock requests with ranked ideas and a manual action', () => {
    const answer = createOneOffHiveAsk({
      amount: 50,
      category: 'aggressive-stocks',
      request: 'Any aggressive stock ideas?',
      riskMode: 'aggressive',
      stockCandidates: marketFacts,
      cryptoCandidates: cryptoFacts,
      createdAt: '2026-05-19T12:00:00.000Z',
    });

    expect(answer.summary).toContain('aggressive stock');
    expect(answer.ideas[0].ticker).toBe('NVDA');
    expect(answer.ideas[0].suggestedAction).toMatch(/buy-small|watch|research-more/);
    expect(answer.safetyNote).toContain('not using live prices');
  });

  it('keeps crypto requests cautious and sized as speculative', () => {
    const answer = createOneOffHiveAsk({
      amount: 50,
      category: 'crypto',
      request: 'Should I consider crypto?',
      riskMode: 'balanced',
      stockCandidates: marketFacts,
      cryptoCandidates: cryptoFacts,
      createdAt: '2026-05-19T12:00:00.000Z',
    });

    expect(answer.summary).toContain('crypto');
    expect(answer.ideas.some((idea) => idea.ticker === 'BTC')).toBe(true);
    expect(answer.safetyNote).toContain('no leverage');
    expect(answer.manualNextStep).toContain('watch');
  });
});
