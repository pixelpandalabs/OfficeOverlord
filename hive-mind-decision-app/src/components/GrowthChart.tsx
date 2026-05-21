import { summarizePortfolio } from '../domain/portfolioSummary';
import type { Holding } from '../domain/types';

interface GrowthChartProps {
  holdings: Holding[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

const chartWidth = 640;
const chartHeight = 190;
const chartPadding = 18;

const buildStarterHistory = (startingValue: number, currentValue: number) => [
  { label: 'Start', value: startingValue },
  { label: 'Now', value: currentValue },
];

const buildPoints = (values: number[]) => {
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = Math.max(maxValue - minValue, 1);
  const usableWidth = chartWidth - chartPadding * 2;
  const usableHeight = chartHeight - chartPadding * 2;

  return values
    .map((value, index) => {
      const x = chartPadding + (values.length === 1 ? 0 : (index / (values.length - 1)) * usableWidth);
      const y = chartPadding + (1 - (value - minValue) / range) * usableHeight;
      return `${x},${y}`;
    })
    .join(' ');
};

export default function GrowthChart({ holdings }: GrowthChartProps) {
  const summary = summarizePortfolio(holdings);
  const startingValue = summary.totalCost;
  const currentValue = summary.totalValue;
  const growth = summary.totalGainLoss;
  const growthPercent = startingValue === 0 ? 0 : (growth / startingValue) * 100;
  const history = buildStarterHistory(startingValue, currentValue);
  const points = buildPoints(history.map((entry) => entry.value));
  const areaPoints = `${chartPadding},${chartHeight - chartPadding} ${points} ${chartWidth - chartPadding},${chartHeight - chartPadding}`;

  return (
    <section className="panel growth-panel" aria-labelledby="growth-heading">
      <div className="growth-header">
        <div>
          <p className="eyebrow">Portfolio Growth</p>
          <h2 id="growth-heading">{formatCurrency(currentValue)}</h2>
        </div>
        <div className="growth-stats" aria-label="Growth summary">
          <span>Started {formatCurrency(startingValue)}</span>
          <strong className={growth >= 0 ? 'positive' : 'negative'}>
            {formatCurrency(growth)} / {growthPercent.toFixed(2)}%
          </strong>
        </div>
      </div>

      <svg aria-label="Portfolio growth chart" className="growth-chart" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img">
        <polygon className="growth-area" points={areaPoints} />
        <polyline className="growth-line" fill="none" points={points} />
        {history.map((entry, index) => {
          const [x, y] = points.split(' ')[index].split(',');
          return (
            <g key={entry.label}>
              <circle className="growth-point" cx={x} cy={y} r="5" />
              <text className="growth-label" x={x} y={chartHeight - 4} textAnchor={index === 0 ? 'start' : 'end'}>
                {entry.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
