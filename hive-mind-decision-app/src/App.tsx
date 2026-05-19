import Dashboard from './components/Dashboard';
import EducationPanel from './components/EducationPanel';
import HiveRun from './components/HiveRun';
import HoldingDetail from './components/HoldingDetail';
import { marketFacts, sampleHoldings } from './domain/sampleData';
import './styles.css';

export default function App() {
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
          <Dashboard holdings={sampleHoldings} />
          <HiveRun holdings={sampleHoldings} candidates={marketFacts} />
        </div>

        <aside className="secondary-column" aria-label="Holdings and education">
          <section className="panel holdings-panel" aria-labelledby="holdings-heading">
            <div className="section-heading">
              <p className="eyebrow">Holdings</p>
              <h2 id="holdings-heading">Current positions</h2>
            </div>
            <div className="holding-list">
              {sampleHoldings.map((holding) => (
                <HoldingDetail holding={holding} key={holding.ticker} />
              ))}
            </div>
          </section>

          <EducationPanel />
        </aside>
      </div>
    </main>
  );
}
