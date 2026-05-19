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
type HiveRunTab = 'recommendation' | 'details';

export default function HiveRun({ holdings, candidates, onSave }: HiveRunProps) {
  const [amountInput, setAmountInput] = useState('100');
  const [riskMode, setRiskMode] = useState<RiskMode>('balanced');
  const [activeTab, setActiveTab] = useState<HiveRunTab>('recommendation');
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

      <div className="tab-list" role="tablist" aria-label="Hive run views">
        <button
          aria-selected={activeTab === 'recommendation'}
          className="tab-button"
          data-tab="recommendation"
          id="recommendation-tab"
          onClick={() => setActiveTab('recommendation')}
          role="tab"
          type="button"
        >
          Recommendation
        </button>
        <button
          aria-selected={activeTab === 'details'}
          className="tab-button"
          data-tab="details"
          id="details-tab"
          onClick={() => setActiveTab('details')}
          role="tab"
          type="button"
        >
          Hive Details
        </button>
      </div>

      {activeTab === 'recommendation' ? (
        <div aria-labelledby="recommendation-tab" role="tabpanel">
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
        </div>
      ) : (
        <div aria-labelledby="details-tab" className="hive-details" role="tabpanel">
          <div className="details-summary">
            <h3>What went into this decision</h3>
            <p>{recommendation.calmNote}</p>
            <p>
              <strong>Bear case:</strong> {recommendation.bearCase}
            </p>
          </div>

          <div className="agent-grid">
            {recommendation.agentOpinions.map((opinion) => (
              <article className="agent-card" key={`${opinion.ticker}-${opinion.agentName}`}>
                <div className="agent-card-header">
                  <div>
                    <span className="pill">{opinion.ticker}</span>
                    <h3>{opinion.agentName}</h3>
                  </div>
                  <strong>{opinion.score}/100</strong>
                </div>
                <p>{opinion.thesis}</p>
                <p>
                  <strong>Risk:</strong> {opinion.risk}
                </p>
                <p>Confidence: {opinion.confidence}/100</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
