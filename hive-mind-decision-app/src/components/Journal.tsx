import type { HiveRecommendation } from '../domain/types';

interface JournalProps {
  entries: HiveRecommendation[];
  onUpdateAction: (index: number, action: 'bought' | 'skipped') => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

export default function Journal({ entries, onUpdateAction }: JournalProps) {
  return (
    <section className="panel" aria-labelledby="journal-heading">
      <div className="section-heading">
        <p className="eyebrow">Decision Journal</p>
        <h2 id="journal-heading">Saved decisions</h2>
      </div>

      {entries.length === 0 ? (
        <p className="calm-summary">No saved decisions yet.</p>
      ) : (
        <div className="holding-list">
          {entries.map((entry, index) => (
            <article className="recommendation-card" key={`${entry.createdAt}-${index}`}>
              <div>
                <span className="pill">{entry.riskMode}</span>
                <h3>{formatCurrency(entry.contributionAmount)}</h3>
              </div>
              <p>{entry.masterSummary}</p>
              <p>
                Action: <strong>{entry.userAction ?? 'planned'}</strong>
              </p>
              {entry.userActionNote ? <p>{entry.userActionNote}</p> : null}
              <div className="journal-actions" aria-label={`Update action for ${formatCurrency(entry.contributionAmount)} decision`}>
                <button type="button" onClick={() => onUpdateAction(index, 'bought')}>
                  Mark bought
                </button>
                <button type="button" onClick={() => onUpdateAction(index, 'skipped')}>
                  Mark skipped
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
