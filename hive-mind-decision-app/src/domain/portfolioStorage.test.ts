import { beforeEach, describe, expect, it } from 'vitest';
import { loadHoldings, saveHoldings } from './portfolioStorage';
import { sampleHoldings } from './sampleData';

describe('portfolioStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and restores valid holdings', () => {
    const editedHoldings = sampleHoldings.map((holding) =>
      holding.ticker === 'GOOGL' ? { ...holding, currentPrice: 22 } : holding,
    );

    saveHoldings(editedHoldings);

    expect(loadHoldings().find((holding) => holding.ticker === 'GOOGL')?.currentPrice).toBe(22);
  });

  it('falls back to starter holdings when saved data is invalid', () => {
    localStorage.setItem('hive-mind-holdings', JSON.stringify([{ ticker: 'BROKEN' }]));

    expect(loadHoldings()).toEqual(sampleHoldings);
  });
});
