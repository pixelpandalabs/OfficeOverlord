import { summarizeHolding } from '../domain/portfolioSummary';
import type { Holding } from '../domain/types';

interface HoldingDetailProps {
  holding: Holding;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

export default function HoldingDetail({ holding }: HoldingDetailProps) {
  const summary = summarizeHolding(holding);

  return (
    <article className="holding-card">
      <div className="holding-card-header">
        <div>
          <span>{holding.ticker}</span>
          <h3>{holding.name}</h3>
        </div>
        <strong>{formatCurrency(summary.value)}</strong>
      </div>
      <p>{summary.explanation}</p>
    </article>
  );
}
