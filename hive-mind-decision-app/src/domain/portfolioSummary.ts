import type { Holding } from './types';

export interface HoldingSummary {
  ticker: string;
  value: number;
  cost: number;
  gainLoss: number;
  gainLossPercent: number;
  explanation: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  coreValue: number;
  aggressiveValue: number;
  calmSummary: string;
  details: HoldingSummary[];
}

const roundCents = (amount: number) => Math.round(amount * 100) / 100;

const roundPercent = (amount: number) => Math.round(amount * 100) / 100;

export const summarizeHolding = (holding: Holding): HoldingSummary => {
  const value = roundCents(holding.shares * holding.currentPrice);
  const cost = roundCents(holding.shares * holding.averageCost);
  const gainLoss = roundCents(value - cost);
  const gainLossPercent = cost === 0 ? 0 : roundPercent((gainLoss / cost) * 100);
  const direction = gainLoss >= 0 ? 'unrealized gain' : 'unrealized loss';

  return {
    ticker: holding.ticker,
    value,
    cost,
    gainLoss,
    gainLossPercent,
    explanation: `${holding.ticker} has a cost basis of $${cost.toFixed(2)}, which is what you paid for the shares. Its current value is $${value.toFixed(2)}, leaving an ${direction} of $${Math.abs(gainLoss).toFixed(2)} before you sell.`,
  };
};

export const summarizePortfolio = (holdings: Holding[]): PortfolioSummary => {
  const details = holdings.map(summarizeHolding);
  const totalValue = roundCents(details.reduce((sum, detail) => sum + detail.value, 0));
  const totalCost = roundCents(details.reduce((sum, detail) => sum + detail.cost, 0));
  const totalGainLoss = roundCents(totalValue - totalCost);
  const coreValue = roundCents(
    holdings.reduce((sum, holding, index) => sum + (holding.sleeve === 'core' ? details[index].value : 0), 0),
  );
  const aggressiveValue = roundCents(
    holdings.reduce((sum, holding, index) => sum + (holding.sleeve === 'aggressive' ? details[index].value : 0), 0),
  );
  const calmSummary =
    holdings.length === 0
      ? 'No holdings are entered yet. Add your portfolio when you are ready so the app can compare it to the plan.'
      : totalGainLoss >= 0
        ? 'You are ahead right now, so keep following the plan and avoid making the portfolio more complicated than it needs to be.'
        : 'A paper loss is a prompt to stay calm, check the thesis, and confirm whether the original reason for owning each position still holds.';

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    coreValue,
    aggressiveValue,
    calmSummary,
    details,
  };
};
