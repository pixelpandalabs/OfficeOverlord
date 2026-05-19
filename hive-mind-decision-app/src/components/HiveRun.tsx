import { useMemo, useState } from 'react';
import { ManualBrokerAdapter } from '../domain/brokerAdapters';
import { createHiveRecommendation } from '../domain/recommendation';
import type { HiveRecommendation, Holding, MarketFact, RiskMode } from '../domain/types';

interface HiveRunProps {
  holdings: Holding[];
  candidates: MarketFact[];
  onSave: (recommendation: HiveRecommendation) => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

const riskModes: RiskMode[] = ['conservative', 'balanced', 'aggressive'];

export default function HiveRun({ holdings, candidates, onSave }: HiveRunProps) {
  const [amountInput, setAmountInput] = useState('100');
  const [riskMode, setRiskMode] = useState<RiskMode>('balanced');
  const amount = Number(amountInput);
  const contributionAmount = Number.isFinite(amount) ? Math.max(amount, 0) : 0;

  const recommendation = useMemo(
    () =>
      createHiveRecommendation({
        contributionAmount,
        riskMode,
        holdings,
        candidates,
      }),
    [candidates, contributionAmount, holdings, riskMode],
  );

  const checklist = useMemo(() => new ManualBrokerAdapter().createOrderPreview(recommendation), [recommendation]);
  const handleSave = () =>
    onSave(
      {
        ...createHiveRecommendation({
        contributionAmount,
        riskMode,
        holdings,
        candidates,
        }),
        userAction: 'planned',
        userActionNote: 'Saved from the manual Robinhood checklist for later review.',
      },
    );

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
            value={amountInput}
            onChange={(event) => setAmountInput(event.target.value)}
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
        <div
          className="confidence-meter"
          aria-label="Hive confidence"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={recommendation.confidence}
          role="meter"
        >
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

      <button type="button" onClick={handleSave}>
        Save decision
      </button>
    </section>
  );
}
