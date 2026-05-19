import { useState } from 'react';
import type { AssetType, Holding } from '../domain/types';
import { sampleHoldings } from '../domain/sampleData';

interface PortfolioEditorProps {
  holdings: Holding[];
  onChange: (holdings: Holding[]) => void;
  onReset?: () => void;
}

const assetTypes: AssetType[] = ['stock', 'etf', 'cash'];
const sleeves: Holding['sleeve'][] = ['core', 'aggressive', 'cash'];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

const toNumber = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
};

const createDraftHolding = (existingHoldings: Holding[]): Holding => {
  const suffix = existingHoldings.filter((holding) => holding.ticker.startsWith('NEW')).length || '';

  return {
    ticker: `NEW${suffix}`,
    name: 'New holding',
    type: 'stock',
    shares: 0,
    averageCost: 0,
    currentPrice: 0,
    sector: 'Unassigned',
    sleeve: 'aggressive',
  };
};

export default function PortfolioEditor({ holdings, onChange, onReset }: PortfolioEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const updateHolding = (ticker: string, changes: Partial<Holding>) => {
    onChange(holdings.map((holding) => (holding.ticker === ticker ? { ...holding, ...changes } : holding)));
  };

  const removeHolding = (ticker: string) => {
    onChange(holdings.filter((holding) => holding.ticker !== ticker));
  };

  const addHolding = () => {
    onChange([...holdings, createDraftHolding(holdings)]);
  };
  const resetToStarter = () => {
    if (onReset) {
      onReset();
      return;
    }

    onChange(sampleHoldings.map((holding) => ({ ...holding })));
  };

  return (
    <section className="panel portfolio-editor" aria-labelledby="portfolio-editor-heading">
      <div className="section-heading editor-heading">
        <div>
          <p className="eyebrow">Portfolio input</p>
          <h2 id="portfolio-editor-heading">Update your holdings</h2>
        </div>
        <div className="editor-actions">
          <button className="quiet-button" onClick={() => setIsExpanded((current) => !current)} type="button">
            {isExpanded ? 'Hide editor' : 'Edit holdings'}
          </button>
          <button className="quiet-button" data-testid="reset-holdings-button" onClick={resetToStarter} type="button">
            Reset
          </button>
          <button data-testid="add-holding-button" onClick={addHolding} type="button">
            Add holding
          </button>
        </div>
      </div>

      {isExpanded ? (
        <div className="portfolio-editor-list">
        {holdings.map((holding) => {
          const marketValue = holding.shares * holding.currentPrice;

          return (
            <article className="portfolio-editor-row" key={holding.ticker}>
              <div className="holding-row-title">
                <strong>{holding.ticker}</strong>
                <span>{formatCurrency(marketValue)}</span>
              </div>

              <label>
                Ticker
                <input
                  aria-label={`${holding.ticker} ticker`}
                  value={holding.ticker}
                  onChange={(event) => updateHolding(holding.ticker, { ticker: event.target.value.toUpperCase() })}
                />
              </label>

              <label>
                Name
                <input
                  aria-label={`${holding.ticker} name`}
                  value={holding.name}
                  onChange={(event) => updateHolding(holding.ticker, { name: event.target.value })}
                />
              </label>

              <label>
                Shares
                <input
                  aria-label={`${holding.ticker} shares`}
                  min="0"
                  step="0.0001"
                  type="number"
                  value={holding.shares}
                  onChange={(event) => updateHolding(holding.ticker, { shares: toNumber(event.target.value) })}
                />
              </label>

              <label>
                Avg cost
                <input
                  aria-label={`${holding.ticker} average cost`}
                  min="0"
                  step="0.01"
                  type="number"
                  value={holding.averageCost}
                  onChange={(event) => updateHolding(holding.ticker, { averageCost: toNumber(event.target.value) })}
                />
              </label>

              <label>
                Current price
                <input
                  aria-label={`${holding.ticker} current price`}
                  data-testid={`holding-current-price-${holding.ticker}`}
                  min="0"
                  step="0.01"
                  type="number"
                  value={holding.currentPrice}
                  onChange={(event) => updateHolding(holding.ticker, { currentPrice: toNumber(event.target.value) })}
                />
              </label>

              <label>
                Type
                <select
                  aria-label={`${holding.ticker} type`}
                  value={holding.type}
                  onChange={(event) => updateHolding(holding.ticker, { type: event.target.value as AssetType })}
                >
                  {assetTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Sleeve
                <select
                  aria-label={`${holding.ticker} sleeve`}
                  value={holding.sleeve}
                  onChange={(event) => updateHolding(holding.ticker, { sleeve: event.target.value as Holding['sleeve'] })}
                >
                  {sleeves.map((sleeve) => (
                    <option key={sleeve} value={sleeve}>
                      {sleeve}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Sector
                <input
                  aria-label={`${holding.ticker} sector`}
                  value={holding.sector}
                  onChange={(event) => updateHolding(holding.ticker, { sector: event.target.value })}
                />
              </label>

              <button className="quiet-button" onClick={() => removeHolding(holding.ticker)} type="button">
                Remove
              </button>
            </article>
          );
        })}
        </div>
      ) : (
        <p className="editor-collapsed-note">
          Holdings are saved. Open the editor when you need to update prices, shares, or add a new position.
        </p>
      )}
    </section>
  );
}
