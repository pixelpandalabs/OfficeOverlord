import { useMemo, useState } from 'react';
import { ManualBrokerAdapter } from '../domain/brokerAdapters';
import { createHiveRecommendation } from '../domain/recommendation';
import type { Holding, MarketFact, RiskMode } from '../domain/types';

interface HiveRunProps {
  holdings: Holding[];
  candidates: MarketFact[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

const riskModes: RiskMode[] = ['conservative', 'balanced', 'aggressive'];

export default function HiveRun({ holdings, candidates }: HiveRunProps) {
  const [amount, setAmount] = useState(100);
  const [riskMode, setRiskMode] = useState<RiskMode>('balanced');

  const recommendation = useMemo(
    () =>
      createHiveRecommendation({
        contributionAmount: Number.isFinite(amount) ? Math.max(amount, 0) : 0,
        riskMode,
        holdings,
        candidates,
      }),
    [amount, candidates, holdings, riskMode],
  );

  const checklist = useMemo(() => new ManualBrokerAdapter().createOrderPreview(recommendation), [recommendation]);

  return (
    <section className="panel hive-panel" aria-labelledby="hive-heading">
      <div className="section-heading">
        <p className="eyebrow">Hive run</p>
        <h2 id="hive-heading">Contribution recommendation</h2>
      </div>

      <div className="hive-controls">
        <label>
          Amount
          <input
            min="0"
            step="25"
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.valueAsNumber)}
          />
        </label>

        <label>
          Risk mode
          <select value={riskMode} onChange={(event) => setRiskMode(event.target.value as RiskMode)}>
            {riskModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="recommendation-summary">
        <p>{recommendation.masterSummary}</p>
        <div className="confidence-meter" aria-label={`Hive confidence ${recommendation.confidence} percent`}>
          <span style={{ width: `${recommendation.confidence}%` }} />
        </div>
      </div>

      <div className="recommendation-grid">
        {recommendation.lines.map((line) => (
          <article className="recommendation-card" key={`${line.sleeve}-${line.ticker}`}>
            <div>
              <span className="pill">{line.sleeve}</span>
              <h3>{line.ticker}</h3>
              <p>{line.name}</p>
            </div>
            <strong>{formatCurrency(line.dollarAmount)}</strong>
            <p>{line.thesis}</p>
            <ul>
              {line.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
            <span className="verdict">{line.verdict}</span>
          </article>
        ))}
      </div>

      <div className="broker-checklist">
        <h3>Manual Robinhood checklist</h3>
        <ol>
          {checklist.map((step, index) => (
            <li key={`${index}-${step}`}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
