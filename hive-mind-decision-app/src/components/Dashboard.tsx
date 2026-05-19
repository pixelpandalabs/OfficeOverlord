import { summarizePortfolio } from '../domain/portfolioSummary';
import type { Holding } from '../domain/types';

interface DashboardProps {
  holdings: Holding[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

export default function Dashboard({ holdings }: DashboardProps) {
  const summary = summarizePortfolio(holdings);
  const gainLossClass = summary.totalGainLoss >= 0 ? 'positive' : 'negative';

  return (
    <section className="panel dashboard-panel" aria-labelledby="dashboard-heading">
      <div className="section-heading">
        <p className="eyebrow">Portfolio</p>
        <h2 id="dashboard-heading">Current snapshot</h2>
      </div>

      <div className="dashboard-total">
        <span>Total value</span>
        <strong>{formatCurrency(summary.totalValue)}</strong>
      </div>

      <div className="metric-grid">
        <article className="metric-card">
          <span>Gain / loss</span>
          <strong className={gainLossClass}>{formatCurrency(summary.totalGainLoss)}</strong>
        </article>
        <article className="metric-card">
          <span>Core sleeve</span>
          <strong>{formatCurrency(summary.coreValue)}</strong>
        </article>
        <article className="metric-card">
          <span>Aggressive sleeve</span>
          <strong>{formatCurrency(summary.aggressiveValue)}</strong>
        </article>
      </div>

      <p className="calm-summary">{summary.calmSummary}</p>
    </section>
  );
}
