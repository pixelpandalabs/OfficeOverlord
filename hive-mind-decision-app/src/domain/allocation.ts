import type { RiskMode } from './types';

interface AllocationWeights {
  core: number;
  aggressive: number;
  cash: number;
}

const allocationWeightsByRiskMode: Record<RiskMode, AllocationWeights> = {
  conservative: { core: 0.9, aggressive: 0.1, cash: 0 },
  balanced: { core: 0.75, aggressive: 0.25, cash: 0 },
  aggressive: { core: 0.6, aggressive: 0.4, cash: 0 },
};

const roundToCents = (value: number) => Math.round(value * 100) / 100;

export const getAllocationSplit = (amount: number, riskMode: RiskMode) => {
  const weights = allocationWeightsByRiskMode[riskMode];
  const roundedAmount = roundToCents(amount);
  const core = roundToCents(roundedAmount * weights.core);
  const aggressive = roundToCents(roundedAmount * weights.aggressive);

  return {
    core,
    aggressive,
    cash: roundToCents(roundedAmount - core - aggressive),
  };
};
