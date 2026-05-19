import { describe, expect, it } from 'vitest';
import { getAllocationSplit } from './allocation';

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
});
