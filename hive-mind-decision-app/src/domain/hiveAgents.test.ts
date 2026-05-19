import { describe, expect, it } from 'vitest';
import { runSpecialistAgents, selectBestBySleeve } from './hiveAgents';
import { marketFacts } from './sampleData';

describe('hiveAgents', () => {
  it('returns nine specialist opinions per candidate', () => {
    const opinions = runSpecialistAgents(marketFacts);
    expect(opinions).toHaveLength(marketFacts.length * 9);
    expect(opinions.map((opinion) => opinion.agentName)).toContain('Bear Case Agent');

    marketFacts.forEach((candidate) => {
      expect(opinions.filter((opinion) => opinion.ticker === candidate.ticker)).toHaveLength(9);
    });
  });

  it('selects an ETF for core and a stock for aggressive sleeve', () => {
    const result = selectBestBySleeve(marketFacts);
    expect(result.core?.ticker).toMatch(/VOO|SCHG/);
    expect(result.aggressive?.ticker).toMatch(/NVDA|PLTR/);
    expect(result.core?.expenseRatio).not.toBeUndefined();
    expect(result.aggressive?.expenseRatio).toBeUndefined();
  });

  it('selects the highest average score within each sleeve', () => {
    const opinions = runSpecialistAgents(marketFacts);
    const averageFor = (ticker: string) => {
      const tickerOpinions = opinions.filter((opinion) => opinion.ticker === ticker);
      return tickerOpinions.reduce((total, opinion) => total + opinion.score, 0) / tickerOpinions.length;
    };
    const bestEtf = marketFacts
      .filter((candidate) => candidate.expenseRatio !== undefined)
      .sort((left, right) => averageFor(right.ticker) - averageFor(left.ticker))[0];
    const bestStock = marketFacts
      .filter((candidate) => candidate.expenseRatio === undefined)
      .sort((left, right) => averageFor(right.ticker) - averageFor(left.ticker))[0];

    expect(selectBestBySleeve(marketFacts)).toEqual({ core: bestEtf, aggressive: bestStock });
  });
});
