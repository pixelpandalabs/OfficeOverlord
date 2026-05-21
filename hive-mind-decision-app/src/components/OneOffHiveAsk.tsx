import { useState } from 'react';
import { createOneOffHiveAsk, type OneOffAskCategory, type OneOffHiveAnswer } from '../domain/oneOffHiveAsk';
import type { HiveRecommendation, MarketFact, RiskMode } from '../domain/types';

interface OneOffHiveAskProps {
  stockCandidates: MarketFact[];
  cryptoCandidates: MarketFact[];
  onSave: (recommendation: HiveRecommendation) => void;
}

const riskModes: RiskMode[] = ['conservative', 'balanced', 'aggressive'];
const categories: Array<{ value: OneOffAskCategory; label: string }> = [
  { value: 'aggressive-stocks', label: 'Aggressive stocks' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'both', label: 'Both' },
];

export default function OneOffHiveAsk({ stockCandidates, cryptoCandidates, onSave }: OneOffHiveAskProps) {
  const [request, setRequest] = useState('Find aggressive ideas for a small one-off buy');
  const [category, setCategory] = useState<OneOffAskCategory>('aggressive-stocks');
  const [amountInput, setAmountInput] = useState('50');
  const [riskMode, setRiskMode] = useState<RiskMode>('balanced');
  const [answer, setAnswer] = useState<OneOffHiveAnswer | null>(null);
  const amount = Number(amountInput);

  const generateAnswer = () => {
    setAnswer(
      createOneOffHiveAsk({
        amount: Number.isFinite(amount) ? amount : 0,
        category,
        request,
        riskMode,
        stockCandidates,
        cryptoCandidates,
      }),
    );
  };

  const saveAnswer = () => {
    if (answer) {
      onSave(answer.recommendation);
    }
  };

  return (
    <section className="panel one-off-panel" aria-labelledby="one-off-heading">
      <div className="section-heading">
        <p className="eyebrow">Ask the Hive</p>
        <h2 id="one-off-heading">One-off aggressive or crypto request</h2>
      </div>

      <div className="one-off-form">
        <label className="one-off-request-label">
          Request
          <textarea
            data-testid="one-off-request"
            rows={3}
            value={request}
            onChange={(event) => setRequest(event.target.value)}
          />
        </label>

        <label>
          Category
          <select
            data-testid="one-off-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as OneOffAskCategory)}
          >
            {categories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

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
          Risk
          <select value={riskMode} onChange={(event) => setRiskMode(event.target.value as RiskMode)}>
            {riskModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button data-testid="ask-hive-button" onClick={generateAnswer} type="button">
        Ask hive
      </button>

      {answer ? (
        <div className="one-off-answer">
          <div>
            <p className="eyebrow">Hive answer</p>
            <h3>{answer.summary}</h3>
          </div>

          <div className="one-off-idea-list">
            {answer.ideas.map((idea) => (
              <article className="one-off-idea-card" key={idea.ticker}>
                <div className="holding-row-title">
                  <strong>{idea.ticker}</strong>
                  <span>{idea.score}/100</span>
                </div>
                <p>{idea.summary}</p>
                <p>
                  <strong>Action:</strong> {idea.suggestedAction}
                </p>
                <p>
                  <strong>Risk:</strong> {idea.risk}
                </p>
              </article>
            ))}
          </div>

          <p className="calm-summary">{answer.safetyNote}</p>
          <p className="one-off-next-step">{answer.manualNextStep}</p>
          <button data-testid="save-one-off-answer" onClick={saveAnswer} type="button">
            Save one-off answer
          </button>
        </div>
      ) : null}
    </section>
  );
}
