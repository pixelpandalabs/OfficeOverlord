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

const toDollars = (cents: number) => cents / 100;

export const getAllocationSplit = (amount: number, riskMode: RiskMode) => {
  const weights = allocationWeightsByRiskMode[riskMode];
  const safeAmount = Number.isFinite(amount) ? Math.max(amount, 0) : 0;
  const totalCents = Math.round(safeAmount * 100);
  const exactSplits = [
    { sleeve: 'core' as const, exact: totalCents * weights.core },
    { sleeve: 'aggressive' as const, exact: totalCents * weights.aggressive },
    { sleeve: 'cash' as const, exact: totalCents * weights.cash },
  ];
  const centsBySleeve = exactSplits.reduce(
    (result, split) => ({ ...result, [split.sleeve]: Math.floor(split.exact) }),
    { core: 0, aggressive: 0, cash: 0 },
  );
  const allocatedCents = centsBySleeve.core + centsBySleeve.aggressive + centsBySleeve.cash;
  let remainingCents = totalCents - allocatedCents;

  exactSplits
    .sort((left, right) => (right.exact % 1) - (left.exact % 1))
    .forEach((split) => {
      if (remainingCents > 0) {
        centsBySleeve[split.sleeve] += 1;
        remainingCents -= 1;
      }
    });

  return {
    core: toDollars(centsBySleeve.core),
    aggressive: toDollars(centsBySleeve.aggressive),
    cash: toDollars(centsBySleeve.cash),
  };
};
