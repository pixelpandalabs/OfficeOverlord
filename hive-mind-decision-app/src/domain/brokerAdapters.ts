import type { HiveRecommendation } from './types';

export interface BrokerAdapter {
  name: string;
  mode: 'manual' | 'paper' | 'live';
  createOrderPreview(recommendation: HiveRecommendation): string[];
}

const formatDollars = (amount: number) => `$${amount.toFixed(2)}`;

export const createManualBrokerChecklist = (recommendation: HiveRecommendation): string[] => {
  const tradableLines = recommendation.lines.filter(
    (line) => (line.verdict === 'buy' || line.verdict === 'buy-small') && line.dollarAmount > 0,
  );

  return [
    'Open Robinhood and make sure you are in the intended account.',
    ...tradableLines.flatMap((line) => [
      `Search ${line.ticker} (${line.name}) in Robinhood.`,
      `Verify the quote and name still match ${line.ticker} before continuing.`,
      `Review a dollar order for ${formatDollars(line.dollarAmount)} with verdict ${line.verdict}.`,
      'Confirm only if you still agree with the hive recommendation and current quote.',
    ]),
    'Record the completed or skipped order in your investing journal.',
  ];
};

export class ManualBrokerAdapter implements BrokerAdapter {
  name = 'Manual Robinhood Checklist';
  mode = 'manual' as const;

  createOrderPreview(recommendation: HiveRecommendation): string[] {
    return createManualBrokerChecklist(recommendation);
  }
}
