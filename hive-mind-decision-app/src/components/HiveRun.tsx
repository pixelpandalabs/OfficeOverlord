import { useMemo, useState } from 'react';
import { ManualBrokerAdapter } from '../domain/brokerAdapters';
import { type ContributionMode, loadHiveSettings, saveHiveSettings } from '../domain/hiveSettings';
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
const quickAmounts = [25, 50, 100, 250];
type HiveRunTab = 'recommendation' | 'details';

export default function HiveRun({ holdings, candidates, onSave }: HiveRunProps) {
  const [hiveSettings, setHiveSettings] = useState(() => loadHiveSettings());
  const [activeTab, setActiveTab] = useState<HiveRunTab>('recommendation');
  const [activeTicker, setActiveTicker] = useState('All');
  const { amountInput, contributionMode, riskMode } = hiveSettings;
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
  const detailTickers = useMemo(
    () => ['All', ...Array.from(new Set(recommendation.agentOpinions.map((opinion) => opinion.ticker)))],
    [recommendation.agentOpinions],
  );
  const sortedOpinions = useMemo(
    () =>
      recommendation.agentOpinions
        .filter((opinion) => activeTicker === 'All' || opinion.ticker === activeTicker)
        .sort((left, right) => right.score - left.score || right.confidence - left.confidence),
    [activeTicker, recommendation.agentOpinions],
  );
  const primaryLine = recommendation.lines[0];
  const mainRisk = primaryLine?.risks[0] ?? recommendation.bearCase;
  const actionText = primaryLine
    ? `${primaryLine.verdict === 'watch' ? 'Review' : 'Consider'} ${formatCurrency(primaryLine.dollarAmount)} toward ${primaryLine.ticker}`
    : 'Hold cash until the hive has a clear choice';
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
        userActionNote:
          contributionMode === 'extra'
            ? 'Saved from extra money mode for one-time manual review.'
            : 'Saved from the manual Robinhood checklist for later review.',
      },
    );

  const updateContributionMode = (mode: ContributionMode) => {
    setHiveSettings((settings) =>
      saveHiveSettings({
        ...settings,
        contributionMode: mode,
        amountInput: mode === 'extra' ? '50' : '100',
      }),
    );
  };
  const updateAmountInput = (nextAmountInput: string) => {
    setHiveSettings((settings) =>
      saveHiveSettings({
        ...settings,
        amountInput: nextAmountInput,
      }),
    );
  };
  const updateRiskMode = (nextRiskMode: RiskMode) => {
    setHiveSettings((settings) =>
      saveHiveSettings({
        ...settings,
        riskMode: nextRiskMode,
      }),
    );
  };

  return (
    <section className="panel hive-panel" aria-labelledby="hive-heading">
      <div className="section-heading">
        <p className="eyebrow">Hive run</p>
        <h2 id="hive-heading">Contribution recommendation</h2>
      </div>

      <div className="mode-toggle" aria-label="Investment mode">
        <button
          aria-pressed={contributionMode === 'paycheck'}
          className="mode-button"
          data-mode="paycheck"
          onClick={() => updateContributionMode('paycheck')}
          type="button"
        >
          Paycheck plan
        </button>
        <button
          aria-pressed={contributionMode === 'extra'}
          className="mode-button"
          data-mode="extra"
          onClick={() => updateContributionMode('extra')}
          type="button"
        >
          Extra money
        </button>
      </div>

      {contributionMode === 'extra' ? (
        <p className="mode-note">One-time cash decision. Use this when you have extra money outside the paycheck plan.</p>
      ) : (
        <p className="mode-note">Recurring paycheck plan. This keeps the default contribution focused on habit building.</p>
      )}

      <div className="quick-amounts" aria-label="Quick contribution amounts">
        {quickAmounts.map((quickAmount) => (
          <button
            aria-pressed={contributionAmount === quickAmount}
            className="quick-amount-button"
            data-quick-amount={quickAmount}
            key={quickAmount}
            onClick={() => updateAmountInput(String(quickAmount))}
            type="button"
          >
            {formatCurrency(quickAmount)}
          </button>
        ))}
      </div>

      <div className="hive-controls">
        <label>
          {contributionMode === 'extra' ? 'Extra amount' : 'Paycheck amount'}
          <input
            data-testid="hive-amount-input"
            min="0"
            step="25"
            type="number"
            value={amountInput}
            onChange={(event) => updateAmountInput(event.target.value)}
          />
        </label>

        <label>
          Risk mode
          <select
            data-testid="risk-mode-select"
            value={riskMode}
            onChange={(event) => updateRiskMode(event.target.value as RiskMode)}
          >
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

      <div className="decision-brief" aria-label="Plain English decision summary">
        <div>
          <p className="eyebrow">What should I do?</p>
          <h3>{actionText}</h3>
        </div>
        <div className="decision-brief-grid">
          <article>
            <span>Confidence</span>
            <strong>{recommendation.confidence}/100</strong>
          </article>
          <article>
            <span>Main reason</span>
            <p>{primaryLine?.thesis ?? recommendation.masterSummary}</p>
          </article>
          <article>
            <span>Main risk</span>
            <p>{mainRisk}</p>
          </article>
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

          <div className="next-steps">
            <h3>Next steps</h3>
            <ol>
              <li>Check the recommendation amount against the cash you actually have available.</li>
              <li>Read the main risk and make sure you would still be calm if the position dropped.</li>
              <li>Open Robinhood only after you agree with the plan, then place the buys manually.</li>
            </ol>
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
            <div>
              <p className="eyebrow">Hive Decision Breakdown</p>
              <h3>What went into this decision</h3>
            </div>
            <div className="details-metrics">
              <article>
                <span>Final confidence</span>
                <strong>{recommendation.confidence}/100</strong>
              </article>
              <article>
                <span>Visible opinions</span>
                <strong>{sortedOpinions.length}</strong>
              </article>
            </div>
            <p>{recommendation.calmNote}</p>
            <p>
              <strong>Bear case:</strong> {recommendation.bearCase}
            </p>
          </div>

          <div className="ticker-filter" aria-label="Filter hive details by ticker">
            {detailTickers.map((ticker) => (
              <button
                aria-pressed={activeTicker === ticker}
                className="filter-button"
                key={ticker}
                onClick={() => setActiveTicker(ticker)}
                type="button"
              >
                {ticker}
              </button>
            ))}
          </div>

          <div className="agent-breakdown-list" data-testid="agent-breakdown-list">
            <div className="agent-list-heading">
              <div>
                <p className="eyebrow">Ranked opinions</p>
                <h4>Agent views by score</h4>
              </div>
              <span>
                Showing {sortedOpinions.length} {activeTicker === 'All' ? 'opinions' : `${activeTicker} opinions`}
              </span>
            </div>
            {sortedOpinions.map((opinion) => (
              <article className="agent-card" key={`${opinion.ticker}-${opinion.agentName}`}>
                <div className="agent-card-header">
                  <div>
                    <span className="pill">{opinion.ticker}</span>
                    <h3>{opinion.agentName}</h3>
                  </div>
                  <div className="agent-score">
                    <strong>{opinion.score}/100</strong>
                    <span>Score</span>
                  </div>
                </div>
                <div className="score-bar" aria-label={`${opinion.agentName} score ${opinion.score} out of 100`}>
                  <span style={{ width: `${opinion.score}%` }} />
                </div>
                <dl className="agent-facts">
                  <div>
                    <dt>Confidence</dt>
                    <dd>{opinion.confidence}/100</dd>
                  </div>
                  <div>
                    <dt>Thesis</dt>
                    <dd>{opinion.thesis}</dd>
                  </div>
                  <div>
                    <dt>Risk</dt>
                    <dd>{opinion.risk}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
