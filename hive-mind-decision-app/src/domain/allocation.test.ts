import { describe, expect, it } from 'vitest';
import { getAllocationSplit } from './allocation';

const centsTotal = (split: ReturnType<typeof getAllocationSplit>) =>
  Math.round((split.core + split.aggressive + split.cash) * 100) / 100;

describe('getAllocationSplit', () => {
  it('splits balanced contributions into 75 percent core and 25 percent aggressive', () => {
    expect(getAllocationSplit(100, 'balanced')).toEqual({ core: 75, aggressive: 25, cash: 0 });
  });

  it('keeps aggressive mode controlled at 60 percent core and 40 percent aggressive', () => {
    expect(getAllocationSplit(100, 'aggressive')).toEqual({ core: 60, aggressive: 40, cash: 0 });
  });

  it('rounds cents safely for odd contribution amounts', () => {
    expect(getAllocationSplit(125, 'conservative')).toEqual({ core: 112.5, aggressive: 12.5, cash: 0 });
  });

  it('preserves the contribution total when rounding tiny conservative amounts', () => {
    const split = getAllocationSplit(0.05, 'conservative');

    expect(centsTotal(split)).toBe(0.05);
    expect(split.core).toBeGreaterThanOrEqual(0);
    expect(split.aggressive).toBeGreaterThanOrEqual(0);
    expect(split.cash).toBeGreaterThanOrEqual(0);
  });

  it('preserves the contribution total when rounding tiny balanced amounts', () => {
    const split = getAllocationSplit(0.02, 'balanced');

    expect(centsTotal(split)).toBe(0.02);
    expect(split.core).toBeGreaterThanOrEqual(0);
    expect(split.aggressive).toBeGreaterThanOrEqual(0);
    expect(split.cash).toBeGreaterThanOrEqual(0);
  });

  it('never returns a negative cash amount', () => {
    expect(getAllocationSplit(0.05, 'conservative').cash).toBeGreaterThanOrEqual(0);
  });

  it('clamps negative contribution amounts to zero', () => {
    expect(getAllocationSplit(-100, 'aggressive')).toEqual({ core: 0, aggressive: 0, cash: 0 });
  });
});
