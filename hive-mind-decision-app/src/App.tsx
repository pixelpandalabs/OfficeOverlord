import { useState } from 'react';
import Dashboard from './components/Dashboard';
import EducationPanel from './components/EducationPanel';
import GrowthChart from './components/GrowthChart';
import HiveRun from './components/HiveRun';
import HoldingDetail from './components/HoldingDetail';
import Journal from './components/Journal';
import OneOffHiveAsk from './components/OneOffHiveAsk';
import PortfolioEditor from './components/PortfolioEditor';
import { appendJournalEntry, loadJournal, saveJournal } from './domain/journal';
import { loadHoldings, resetHoldings, saveHoldings } from './domain/portfolioStorage';
import { cryptoFacts, marketFacts, watchlistFacts } from './domain/sampleData';
import type { HiveRecommendation } from './domain/types';
import './styles.css';

export default function App() {
  const [holdings, setHoldings] = useState(() => loadHoldings());
  const [journalEntries, setJournalEntries] = useState(() => loadJournal());

  const handleChangeHoldings = (nextHoldings: typeof holdings) => {
    setHoldings(saveHoldings(nextHoldings));
  };
  const handleResetHoldings = () => {
    setHoldings(resetHoldings());
  };
  const handleSaveDecision = (recommendation: HiveRecommendation) => {
    setJournalEntries(appendJournalEntry(recommendation));
  };
  const handleUpdateJournalAction = (index: number, action: 'bought' | 'skipped') => {
    setJournalEntries((entries) =>
      saveJournal(
        entries.map((entry, entryIndex) =>
          entryIndex === index
            ? {
                ...entry,
                userAction: action,
                userActionNote:
                  action === 'bought'
                    ? 'User marked this recommendation as bought manually.'
                    : 'User skipped this recommendation after review.',
              }
            : entry,
        ),
      ),
    );
  };

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Hive Mind Decision App</p>
          <h1>Investing dashboard</h1>
          <p className="topbar-copy">A calm place to review holdings, run the hive, and understand each next step.</p>
        </div>
      </section>

      <div className="app-layout">
        <div className="primary-column">
          <GrowthChart holdings={holdings} />
          <Dashboard holdings={holdings} />
          <OneOffHiveAsk stockCandidates={marketFacts} cryptoCandidates={cryptoFacts} onSave={handleSaveDecision} />
          <HiveRun holdings={holdings} candidates={marketFacts} onSave={handleSaveDecision} />
        </div>

        <aside className="secondary-column" aria-label="Holdings and education">
          <Journal entries={journalEntries} onUpdateAction={handleUpdateJournalAction} />
          <PortfolioEditor holdings={holdings} onChange={handleChangeHoldings} onReset={handleResetHoldings} />

          <section className="panel holdings-panel" aria-labelledby="holdings-heading">
            <div className="section-heading">
              <p className="eyebrow">Holdings</p>
              <h2 id="holdings-heading">Current positions</h2>
            </div>
            <div className="holding-list">
              {holdings.map((holding) => (
                <HoldingDetail holding={holding} key={holding.ticker} />
              ))}
            </div>
          </section>

          <section className="panel holdings-panel" aria-labelledby="watchlist-heading">
            <div className="section-heading">
              <p className="eyebrow">Watchlist</p>
              <h2 id="watchlist-heading">Tracked ideas</h2>
            </div>
            <div className="holding-list">
              {watchlistFacts.map((candidate) => (
                <article className="holding-card" key={candidate.ticker}>
                  <div className="holding-card-header">
                    <div>
                      <span>{candidate.ticker}</span>
                      <h3>{candidate.expenseRatio === undefined ? 'Aggressive candidate' : 'Core ETF candidate'}</h3>
                    </div>
                  </div>
                  <p>{candidate.summary}</p>
                  <p>{candidate.riskNotes.join(' ')}</p>
                </article>
              ))}
            </div>
          </section>

          <EducationPanel />
        </aside>
      </div>
    </main>
  );
}
