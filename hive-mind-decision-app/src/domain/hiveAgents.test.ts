import { describe, expect, it } from 'vitest';
import { runSpecialistAgents, selectBestBySleeve } from './hiveAgents';
import { marketFacts } from './sampleData';

describe('hiveAgents', () => {
  it('returns nine specialist opinions per candidate', () => {
    const opinions = runSpecialistAgents(marketFacts.slice(0, 1));
    expect(opinions).toHaveLength(9);
    expect(opinions.map((opinion) => opinion.agentName)).toContain('Bear Case Agent');
  });

  it('selects an ETF for core and a stock for aggressive sleeve', () => {
    const result = selectBestBySleeve(marketFacts);
    expect(result.core?.ticker).toMatch(/VOO|SCHG/);
    expect(result.aggressive?.ticker).toMatch(/NVDA|PLTR/);
  });
});
