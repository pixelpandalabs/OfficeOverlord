# Hive Mind Decision App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web app that helps a newer investor generate hybrid ETF-plus-aggressive-stock recommendations using a 10-agent hive mind, with manual Robinhood execution now and broker adapter hooks for future automation.

**Architecture:** Use a Vite React TypeScript app with focused domain modules for portfolio math, agent scoring, recommendations, broker instructions, and educational summaries. Version 1 uses local/mock market data and localStorage persistence, but all external data and broker execution go through interfaces so live providers and official broker APIs can be added later.

**Tech Stack:** React, TypeScript, Vite, Vitest, localStorage, CSS modules or plain CSS, optional lucide-react icons.

---

## File Structure

- Create `hive-mind-decision-app/`: app root.
- Create `hive-mind-decision-app/package.json`: scripts and dependencies.
- Create `hive-mind-decision-app/vite.config.ts`: Vite and Vitest config.
- Create `hive-mind-decision-app/tsconfig.json`: TypeScript config.
- Create `hive-mind-decision-app/index.html`: app mount.
- Create `hive-mind-decision-app/src/main.tsx`: React entry.
- Create `hive-mind-decision-app/src/App.tsx`: app shell and page composition.
- Create `hive-mind-decision-app/src/styles.css`: application styling.
- Create `hive-mind-decision-app/src/domain/types.ts`: shared domain types.
- Create `hive-mind-decision-app/src/domain/sampleData.ts`: starter holdings, watchlist, and market facts.
- Create `hive-mind-decision-app/src/domain/allocation.ts`: contribution split logic.
- Create `hive-mind-decision-app/src/domain/hiveAgents.ts`: nine specialist agents and master allocator.
- Create `hive-mind-decision-app/src/domain/recommendation.ts`: recommendation orchestration.
- Create `hive-mind-decision-app/src/domain/portfolioSummary.ts`: portfolio calm summary and per-position calculations.
- Create `hive-mind-decision-app/src/domain/brokerAdapters.ts`: manual broker adapter and future adapter interface.
- Create `hive-mind-decision-app/src/domain/journal.ts`: journal persistence.
- Create `hive-mind-decision-app/src/components/Dashboard.tsx`: portfolio overview and calm mode.
- Create `hive-mind-decision-app/src/components/HiveRun.tsx`: contribution input and recommendation output.
- Create `hive-mind-decision-app/src/components/HoldingDetail.tsx`: per-stock/ETF explainers.
- Create `hive-mind-decision-app/src/components/Journal.tsx`: decision history.
- Create `hive-mind-decision-app/src/components/EducationPanel.tsx`: expandable beginner explanations.
- Create `hive-mind-decision-app/src/domain/*.test.ts`: focused unit tests.

---

### Task 1: Scaffold App and Test Harness

**Files:**
- Create: `hive-mind-decision-app/package.json`
- Create: `hive-mind-decision-app/vite.config.ts`
- Create: `hive-mind-decision-app/tsconfig.json`
- Create: `hive-mind-decision-app/index.html`
- Create: `hive-mind-decision-app/src/main.tsx`
- Create: `hive-mind-decision-app/src/App.tsx`
- Create: `hive-mind-decision-app/src/styles.css`

- [ ] **Step 1: Create the project files**

Use `npm create vite@latest hive-mind-decision-app -- --template react-ts` if network access is available. If not, create the files manually with the content below.

`package.json`:

```json
{
  "name": "hive-mind-decision-app",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest",
    "lucide-react": "latest"
  },
  "devDependencies": {
    "vitest": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest"
  }
}
```

`vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
});
```

`src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Hive Mind Decision App</p>
          <h1>Hybrid investing command center</h1>
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 3: Verify the empty app builds**

Run: `npm run build`

Expected: TypeScript and Vite complete without errors.

- [ ] **Step 4: Commit**

Run:

```bash
git add hive-mind-decision-app package-lock.json
git commit -m "chore: scaffold hive mind decision app"
```

Expected: commit succeeds if the workspace is a git repo. If not, initialize git before this task or skip commits until a repo exists.

---

### Task 2: Add Domain Types and Sample Data

**Files:**
- Create: `hive-mind-decision-app/src/domain/types.ts`
- Create: `hive-mind-decision-app/src/domain/sampleData.ts`

- [ ] **Step 1: Write shared types**

Create `src/domain/types.ts`:

```ts
export type RiskMode = 'conservative' | 'balanced' | 'aggressive';
export type AssetType = 'stock' | 'etf' | 'cash';
export type Verdict = 'buy' | 'buy-small' | 'watch' | 'avoid';

export interface Holding {
  ticker: string;
  name: string;
  type: AssetType;
  shares: number;
  averageCost: number;
  currentPrice: number;
  sector: string;
  sleeve: 'core' | 'aggressive' | 'cash';
}

export interface MarketFact {
  ticker: string;
  summary: string;
  fundamentalsScore: number;
  momentumScore: number;
  sentimentScore: number;
  macroFitScore: number;
  volatilityScore: number;
  expenseRatio?: number;
  riskNotes: string[];
}

export interface AgentOpinion {
  agentName: string;
  ticker: string;
  score: number;
  confidence: number;
  thesis: string;
  risk: string;
}

export interface RecommendationLine {
  ticker: string;
  name: string;
  dollarAmount: number;
  verdict: Verdict;
  sleeve: 'core' | 'aggressive' | 'cash';
  thesis: string;
  risks: string[];
}

export interface HiveRecommendation {
  createdAt: string;
  contributionAmount: number;
  riskMode: RiskMode;
  lines: RecommendationLine[];
  agentOpinions: AgentOpinion[];
  masterSummary: string;
  bearCase: string;
  calmNote: string;
  confidence: number;
}
```

- [ ] **Step 2: Add starter data**

Create `src/domain/sampleData.ts`:

```ts
import type { Holding, MarketFact } from './types';

export const sampleHoldings: Holding[] = [
  {
    ticker: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    type: 'etf',
    shares: 0.1,
    averageCost: 500,
    currentPrice: 510,
    sector: 'Broad Market',
    sleeve: 'core',
  },
];

export const marketFacts: MarketFact[] = [
  {
    ticker: 'VOO',
    summary: 'Broad S&P 500 exposure for a diversified long-term core.',
    fundamentalsScore: 82,
    momentumScore: 72,
    sentimentScore: 68,
    macroFitScore: 76,
    volatilityScore: 42,
    expenseRatio: 0.03,
    riskNotes: ['Still exposed to broad stock market drawdowns.'],
  },
  {
    ticker: 'SCHG',
    summary: 'Large-cap growth ETF with heavier technology exposure.',
    fundamentalsScore: 78,
    momentumScore: 76,
    sentimentScore: 70,
    macroFitScore: 72,
    volatilityScore: 55,
    expenseRatio: 0.04,
    riskNotes: ['Growth-heavy ETFs can fall sharply when rates rise.'],
  },
  {
    ticker: 'NVDA',
    summary: 'AI infrastructure leader with strong growth and high expectations.',
    fundamentalsScore: 88,
    momentumScore: 82,
    sentimentScore: 80,
    macroFitScore: 74,
    volatilityScore: 76,
    riskNotes: ['Valuation and expectations are high.', 'Single-stock risk is elevated.'],
  },
  {
    ticker: 'PLTR',
    summary: 'Data analytics and AI platform with speculative growth characteristics.',
    fundamentalsScore: 70,
    momentumScore: 79,
    sentimentScore: 75,
    macroFitScore: 68,
    volatilityScore: 82,
    riskNotes: ['Highly volatile and sentiment-sensitive.'],
  },
];
```

- [ ] **Step 3: Run TypeScript build**

Run: `npm run build`

Expected: build passes.

- [ ] **Step 4: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/types.ts hive-mind-decision-app/src/domain/sampleData.ts
git commit -m "feat: add investing domain model"
```

---

### Task 3: Implement Allocation Rules with Tests

**Files:**
- Create: `hive-mind-decision-app/src/domain/allocation.ts`
- Create: `hive-mind-decision-app/src/domain/allocation.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/domain/allocation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { getAllocationSplit } from './allocation';

describe('getAllocationSplit', () => {
  it('splits balanced contributions into 75 percent core and 25 percent aggressive', () => {
    expect(getAllocationSplit(100, 'balanced')).toEqual({ core: 75, aggressive: 25, cash: 0 });
  });

  it('keeps aggressive mode controlled at 60 percent core and 40 percent aggressive', () => {
    expect(getAllocationSplit(100, 'aggressive')).toEqual({ core: 60, aggressive: 40, cash: 0 });
  });

  it('rounds cents safely for odd contribution amounts', () => {
    expect(getAllocationSplit(125, 'conservative')).toEqual({ core: 112.5, aggressive: 12.5, cash: 0 });
  });
});
```

- [ ] **Step 2: Run test and verify failure**

Run: `npm test -- allocation.test.ts`

Expected: FAIL because `allocation.ts` does not exist.

- [ ] **Step 3: Implement allocation logic**

Create `src/domain/allocation.ts`:

```ts
import type { RiskMode } from './types';

const weights: Record<RiskMode, { core: number; aggressive: number; cash: number }> = {
  conservative: { core: 0.9, aggressive: 0.1, cash: 0 },
  balanced: { core: 0.75, aggressive: 0.25, cash: 0 },
  aggressive: { core: 0.6, aggressive: 0.4, cash: 0 },
};

function dollars(value: number) {
  return Math.round(value * 100) / 100;
}

export function getAllocationSplit(amount: number, riskMode: RiskMode) {
  const split = weights[riskMode];
  return {
    core: dollars(amount * split.core),
    aggressive: dollars(amount * split.aggressive),
    cash: dollars(amount * split.cash),
  };
}
```

- [ ] **Step 4: Run test and build**

Run:

```bash
npm test -- allocation.test.ts
npm run build
```

Expected: tests and build pass.

- [ ] **Step 5: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/allocation.ts hive-mind-decision-app/src/domain/allocation.test.ts
git commit -m "feat: add contribution allocation rules"
```

---

### Task 4: Implement Hive Agent Engine

**Files:**
- Create: `hive-mind-decision-app/src/domain/hiveAgents.ts`
- Create: `hive-mind-decision-app/src/domain/hiveAgents.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/domain/hiveAgents.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { runSpecialistAgents, selectBestBySleeve } from './hiveAgents';
import { marketFacts } from './sampleData';

describe('hiveAgents', () => {
  it('returns nine specialist opinions per candidate', () => {
    const opinions = runSpecialistAgents(marketFacts.slice(0, 1));
    expect(opinions).toHaveLength(9);
    expect(opinions.map((opinion) => opinion.agentName)).toContain('Bear Case Agent');
  });

  it('selects an ETF for core and a stock for aggressive sleeve', () => {
    const result = selectBestBySleeve(marketFacts);
    expect(result.core?.ticker).toMatch(/VOO|SCHG/);
    expect(result.aggressive?.ticker).toMatch(/NVDA|PLTR/);
  });
});
```

- [ ] **Step 2: Run test and verify failure**

Run: `npm test -- hiveAgents.test.ts`

Expected: FAIL because `hiveAgents.ts` does not exist.

- [ ] **Step 3: Implement specialist agents**

Create `src/domain/hiveAgents.ts`:

```ts
import type { AgentOpinion, MarketFact } from './types';

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function runSpecialistAgents(candidates: MarketFact[]): AgentOpinion[] {
  return candidates.flatMap((candidate) => [
    {
      agentName: 'Portfolio Guard',
      ticker: candidate.ticker,
      score: clamp(82 - candidate.volatilityScore * 0.25),
      confidence: 78,
      thesis: 'Checks whether the idea fits a small recurring portfolio.',
      risk: candidate.volatilityScore > 70 ? 'Position size should stay small.' : 'Sizing risk looks manageable.',
    },
    {
      agentName: 'ETF Core Builder',
      ticker: candidate.ticker,
      score: clamp(candidate.expenseRatio !== undefined ? 88 - candidate.expenseRatio * 100 : 45),
      confidence: candidate.expenseRatio !== undefined ? 86 : 50,
      thesis: 'Rewards diversified, low-cost ETF exposure for the core sleeve.',
      risk: candidate.expenseRatio === undefined ? 'Not suitable as an ETF core candidate.' : 'ETF still carries market risk.',
    },
    {
      agentName: 'Aggressive Growth Scout',
      ticker: candidate.ticker,
      score: clamp((candidate.fundamentalsScore + candidate.momentumScore + candidate.sentimentScore) / 3),
      confidence: 72,
      thesis: 'Looks for upside from growth, momentum, and market interest.',
      risk: candidate.volatilityScore > 70 ? 'High upside comes with high drawdown risk.' : 'Upside profile is moderate.',
    },
    {
      agentName: 'Fundamentals Analyst',
      ticker: candidate.ticker,
      score: candidate.fundamentalsScore,
      confidence: 75,
      thesis: 'Reviews business strength, profitability, and valuation quality.',
      risk: 'Fundamentals can change after earnings or guidance updates.',
    },
    {
      agentName: 'Technical Momentum Analyst',
      ticker: candidate.ticker,
      score: candidate.momentumScore,
      confidence: 70,
      thesis: 'Checks trend strength and whether timing looks stretched.',
      risk: 'Momentum can reverse quickly.',
    },
    {
      agentName: 'News and Sentiment Analyst',
      ticker: candidate.ticker,
      score: candidate.sentimentScore,
      confidence: 68,
      thesis: 'Summarizes whether recent attention is supportive or overheated.',
      risk: 'Sentiment can create hype risk.',
    },
    {
      agentName: 'Macro Regime Analyst',
      ticker: candidate.ticker,
      score: candidate.macroFitScore,
      confidence: 66,
      thesis: 'Checks whether the broader market backdrop supports the idea.',
      risk: 'Rates, inflation, or sector rotation could change the setup.',
    },
    {
      agentName: 'Risk Officer',
      ticker: candidate.ticker,
      score: clamp(100 - candidate.volatilityScore),
      confidence: 82,
      thesis: 'Penalizes volatility and concentrated single-stock risk.',
      risk: candidate.riskNotes.join(' '),
    },
    {
      agentName: 'Bear Case Agent',
      ticker: candidate.ticker,
      score: clamp(100 - candidate.volatilityScore * 0.7),
      confidence: 80,
      thesis: 'Looks for reasons to wait, reduce size, or avoid the idea.',
      risk: candidate.riskNotes.join(' '),
    },
  ]);
}

function averageScore(ticker: string, opinions: AgentOpinion[]) {
  const relevant = opinions.filter((opinion) => opinion.ticker === ticker);
  return relevant.reduce((sum, opinion) => sum + opinion.score, 0) / relevant.length;
}

export function selectBestBySleeve(candidates: MarketFact[]) {
  const opinions = runSpecialistAgents(candidates);
  const ranked = [...candidates].sort((a, b) => averageScore(b.ticker, opinions) - averageScore(a.ticker, opinions));
  return {
    core: ranked.find((candidate) => candidate.expenseRatio !== undefined),
    aggressive: ranked.find((candidate) => candidate.expenseRatio === undefined),
  };
}
```

- [ ] **Step 4: Run test and build**

Run:

```bash
npm test -- hiveAgents.test.ts
npm run build
```

Expected: tests and build pass.

- [ ] **Step 5: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/hiveAgents.ts hive-mind-decision-app/src/domain/hiveAgents.test.ts
git commit -m "feat: add hive agent scoring engine"
```

---

### Task 5: Build Recommendation Orchestrator and Manual Broker Adapter

**Files:**
- Create: `hive-mind-decision-app/src/domain/recommendation.ts`
- Create: `hive-mind-decision-app/src/domain/brokerAdapters.ts`
- Create: `hive-mind-decision-app/src/domain/recommendation.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/domain/recommendation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createHiveRecommendation } from './recommendation';
import { createManualBrokerChecklist } from './brokerAdapters';
import { marketFacts, sampleHoldings } from './sampleData';

describe('recommendation flow', () => {
  it('creates a balanced hybrid recommendation for a 100 dollar contribution', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
    });

    expect(recommendation.lines).toHaveLength(2);
    expect(recommendation.lines[0].dollarAmount + recommendation.lines[1].dollarAmount).toBe(100);
    expect(recommendation.masterSummary).toContain('hybrid');
  });

  it('creates manual Robinhood checklist steps', () => {
    const recommendation = createHiveRecommendation({
      contributionAmount: 100,
      riskMode: 'balanced',
      holdings: sampleHoldings,
      candidates: marketFacts,
    });
    const checklist = createManualBrokerChecklist(recommendation);
    expect(checklist[0]).toContain('Open Robinhood');
    expect(checklist.join(' ')).toContain('$');
  });
});
```

- [ ] **Step 2: Run test and verify failure**

Run: `npm test -- recommendation.test.ts`

Expected: FAIL because files do not exist.

- [ ] **Step 3: Implement broker adapter interface**

Create `src/domain/brokerAdapters.ts`:

```ts
import type { HiveRecommendation } from './types';

export interface BrokerAdapter {
  name: string;
  mode: 'manual' | 'paper' | 'live';
  createOrderPreview(recommendation: HiveRecommendation): string[];
}

export class ManualBrokerAdapter implements BrokerAdapter {
  name = 'Manual Robinhood Checklist';
  mode = 'manual' as const;

  createOrderPreview(recommendation: HiveRecommendation) {
    return createManualBrokerChecklist(recommendation);
  }
}

export function createManualBrokerChecklist(recommendation: HiveRecommendation) {
  const steps = ['Open Robinhood and go to the investing tab.'];
  recommendation.lines.forEach((line) => {
    if (line.dollarAmount > 0 && line.verdict !== 'avoid') {
      steps.push(`Search ${line.ticker} and verify the company or fund name.`);
      steps.push(`Review the current quote before placing a $${line.dollarAmount.toFixed(2)} order.`);
      steps.push(`Only confirm the order if you still agree with the ${line.sleeve} sleeve plan.`);
    }
  });
  steps.push('Record what you actually bought in the decision journal.');
  return steps;
}
```

- [ ] **Step 4: Implement recommendation orchestration**

Create `src/domain/recommendation.ts`:

```ts
import { getAllocationSplit } from './allocation';
import { runSpecialistAgents, selectBestBySleeve } from './hiveAgents';
import type { HiveRecommendation, Holding, MarketFact, RiskMode } from './types';

interface CreateRecommendationInput {
  contributionAmount: number;
  riskMode: RiskMode;
  holdings: Holding[];
  candidates: MarketFact[];
}

export function createHiveRecommendation(input: CreateRecommendationInput): HiveRecommendation {
  const split = getAllocationSplit(input.contributionAmount, input.riskMode);
  const selected = selectBestBySleeve(input.candidates);
  const opinions = runSpecialistAgents(input.candidates);

  if (!selected.core || !selected.aggressive) {
    return {
      createdAt: new Date().toISOString(),
      contributionAmount: input.contributionAmount,
      riskMode: input.riskMode,
      lines: [],
      agentOpinions: opinions,
      masterSummary: 'The hive mind does not have enough clean data to recommend a buy right now.',
      bearCase: 'Missing candidate data makes the recommendation unreliable.',
      calmNote: 'Waiting is a valid investing action when data quality is low.',
      confidence: 30,
    };
  }

  return {
    createdAt: new Date().toISOString(),
    contributionAmount: input.contributionAmount,
    riskMode: input.riskMode,
    lines: [
      {
        ticker: selected.core.ticker,
        name: selected.core.ticker,
        dollarAmount: split.core,
        verdict: 'buy',
        sleeve: 'core',
        thesis: `${selected.core.summary} This supports the long-term foundation of the hybrid plan.`,
        risks: selected.core.riskNotes,
      },
      {
        ticker: selected.aggressive.ticker,
        name: selected.aggressive.ticker,
        dollarAmount: split.aggressive,
        verdict: input.riskMode === 'conservative' ? 'buy-small' : 'buy',
        sleeve: 'aggressive',
        thesis: `${selected.aggressive.summary} Position size stays controlled because this is the aggressive sleeve.`,
        risks: selected.aggressive.riskNotes,
      },
    ],
    agentOpinions: opinions,
    masterSummary: `The hive mind recommends a hybrid allocation: core ETF first, then a smaller aggressive stock position.`,
    bearCase: 'The aggressive sleeve can fall faster than the core. Do not increase it just because a stock is exciting.',
    calmNote: 'This plan is built around recurring contributions, so one paycheck decision does not need to be perfect.',
    confidence: 74,
  };
}
```

- [ ] **Step 5: Run tests and build**

Run:

```bash
npm test -- recommendation.test.ts
npm run build
```

Expected: tests and build pass.

- [ ] **Step 6: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/recommendation.ts hive-mind-decision-app/src/domain/brokerAdapters.ts hive-mind-decision-app/src/domain/recommendation.test.ts
git commit -m "feat: generate hive recommendations and manual broker checklist"
```

---

### Task 6: Implement Portfolio Summary and Position Details

**Files:**
- Create: `hive-mind-decision-app/src/domain/portfolioSummary.ts`
- Create: `hive-mind-decision-app/src/domain/portfolioSummary.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/domain/portfolioSummary.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { summarizePortfolio, summarizeHolding } from './portfolioSummary';
import { sampleHoldings } from './sampleData';

describe('portfolioSummary', () => {
  it('calculates value and gain loss', () => {
    const summary = summarizePortfolio(sampleHoldings);
    expect(summary.totalValue).toBe(51);
    expect(summary.totalGainLoss).toBe(1);
    expect(summary.calmSummary).toContain('plan');
  });

  it('explains a holding in beginner-friendly language', () => {
    const detail = summarizeHolding(sampleHoldings[0]);
    expect(detail.explanation).toContain('cost basis');
  });
});
```

- [ ] **Step 2: Run test and verify failure**

Run: `npm test -- portfolioSummary.test.ts`

Expected: FAIL because `portfolioSummary.ts` does not exist.

- [ ] **Step 3: Implement summary logic**

Create `src/domain/portfolioSummary.ts`:

```ts
import type { Holding } from './types';

function dollars(value: number) {
  return Math.round(value * 100) / 100;
}

export function summarizeHolding(holding: Holding) {
  const value = dollars(holding.shares * holding.currentPrice);
  const cost = dollars(holding.shares * holding.averageCost);
  const gainLoss = dollars(value - cost);
  const gainLossPercent = cost === 0 ? 0 : dollars((gainLoss / cost) * 100);

  return {
    ticker: holding.ticker,
    value,
    cost,
    gainLoss,
    gainLossPercent,
    explanation: `Your cost basis is about $${cost.toFixed(2)}. The current value is about $${value.toFixed(2)}, so the unrealized gain/loss is $${gainLoss.toFixed(2)}.`,
  };
}

export function summarizePortfolio(holdings: Holding[]) {
  const details = holdings.map(summarizeHolding);
  const totalValue = dollars(details.reduce((sum, detail) => sum + detail.value, 0));
  const totalCost = dollars(details.reduce((sum, detail) => sum + detail.cost, 0));
  const totalGainLoss = dollars(totalValue - totalCost);
  const coreValue = dollars(holdings.filter((holding) => holding.sleeve === 'core').reduce((sum, holding) => sum + holding.shares * holding.currentPrice, 0));
  const aggressiveValue = dollars(holdings.filter((holding) => holding.sleeve === 'aggressive').reduce((sum, holding) => sum + holding.shares * holding.currentPrice, 0));

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    coreValue,
    aggressiveValue,
    calmSummary:
      totalGainLoss >= 0
        ? 'You are still following the plan. Positive movement is nice, but keep focusing on repeatable contributions.'
        : 'A down move is not automatically a broken plan. Check whether the thesis changed before reacting.',
    details,
  };
}
```

- [ ] **Step 4: Run tests and build**

Run:

```bash
npm test -- portfolioSummary.test.ts
npm run build
```

Expected: tests and build pass.

- [ ] **Step 5: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/portfolioSummary.ts hive-mind-decision-app/src/domain/portfolioSummary.test.ts
git commit -m "feat: add calm portfolio summaries"
```

---

### Task 7: Build UI Screens

**Files:**
- Modify: `hive-mind-decision-app/src/App.tsx`
- Modify: `hive-mind-decision-app/src/styles.css`
- Create: `hive-mind-decision-app/src/components/Dashboard.tsx`
- Create: `hive-mind-decision-app/src/components/HiveRun.tsx`
- Create: `hive-mind-decision-app/src/components/HoldingDetail.tsx`
- Create: `hive-mind-decision-app/src/components/EducationPanel.tsx`

- [ ] **Step 1: Create dashboard component**

Create `src/components/Dashboard.tsx`:

```tsx
import type { Holding } from '../domain/types';
import { summarizePortfolio } from '../domain/portfolioSummary';

export function Dashboard({ holdings }: { holdings: Holding[] }) {
  const summary = summarizePortfolio(holdings);
  return (
    <section className="panel">
      <div className="section-heading">
        <p className="eyebrow">Portfolio</p>
        <h2>${summary.totalValue.toFixed(2)}</h2>
      </div>
      <p className={summary.totalGainLoss >= 0 ? 'positive' : 'negative'}>
        Unrealized gain/loss: ${summary.totalGainLoss.toFixed(2)}
      </p>
      <p className="calm-note">{summary.calmSummary}</p>
      <div className="metric-grid">
        <div><span>Core</span><strong>${summary.coreValue.toFixed(2)}</strong></div>
        <div><span>Aggressive</span><strong>${summary.aggressiveValue.toFixed(2)}</strong></div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create hive run component**

Create `src/components/HiveRun.tsx`:

```tsx
import { useMemo, useState } from 'react';
import { ManualBrokerAdapter } from '../domain/brokerAdapters';
import { createHiveRecommendation } from '../domain/recommendation';
import type { Holding, MarketFact, RiskMode } from '../domain/types';

export function HiveRun({ holdings, candidates }: { holdings: Holding[]; candidates: MarketFact[] }) {
  const [amount, setAmount] = useState(100);
  const [riskMode, setRiskMode] = useState<RiskMode>('balanced');
  const recommendation = useMemo(
    () => createHiveRecommendation({ contributionAmount: amount, riskMode, holdings, candidates }),
    [amount, riskMode, holdings, candidates],
  );
  const checklist = new ManualBrokerAdapter().createOrderPreview(recommendation);

  return (
    <section className="panel">
      <div className="section-heading">
        <p className="eyebrow">Hive Run</p>
        <h2>Paycheck plan</h2>
      </div>
      <div className="controls">
        <label>
          Amount
          <input value={amount} type="number" min="1" onChange={(event) => setAmount(Number(event.target.value))} />
        </label>
        <label>
          Risk mode
          <select value={riskMode} onChange={(event) => setRiskMode(event.target.value as RiskMode)}>
            <option value="conservative">Conservative</option>
            <option value="balanced">Balanced</option>
            <option value="aggressive">Aggressive</option>
          </select>
        </label>
      </div>
      <p>{recommendation.masterSummary}</p>
      <div className="recommendation-list">
        {recommendation.lines.map((line) => (
          <article className="recommendation" key={`${line.ticker}-${line.sleeve}`}>
            <div>
              <span className="ticker">{line.ticker}</span>
              <span className="verdict">{line.verdict}</span>
            </div>
            <strong>${line.dollarAmount.toFixed(2)}</strong>
            <p>{line.thesis}</p>
          </article>
        ))}
      </div>
      <h3>Manual Robinhood checklist</h3>
      <ol>
        {checklist.map((step) => <li key={step}>{step}</li>)}
      </ol>
    </section>
  );
}
```

- [ ] **Step 3: Create holding detail and education components**

Create `src/components/HoldingDetail.tsx`:

```tsx
import { summarizeHolding } from '../domain/portfolioSummary';
import type { Holding } from '../domain/types';

export function HoldingDetail({ holding }: { holding: Holding }) {
  const detail = summarizeHolding(holding);
  return (
    <article className="holding-card">
      <div>
        <span className="ticker">{holding.ticker}</span>
        <span>{holding.name}</span>
      </div>
      <strong>${detail.value.toFixed(2)}</strong>
      <p>{detail.explanation}</p>
    </article>
  );
}
```

Create `src/components/EducationPanel.tsx`:

```tsx
export function EducationPanel() {
  return (
    <section className="panel">
      <p className="eyebrow">Learn as you go</p>
      <details open>
        <summary>What is an ETF?</summary>
        <p>An ETF is a basket of investments you can buy with one ticker. A core ETF can help you diversify while your account is still small.</p>
      </details>
      <details>
        <summary>What is position sizing?</summary>
        <p>Position sizing means deciding how much money goes into each investment. It keeps one exciting stock from becoming too much of the portfolio.</p>
      </details>
      <details>
        <summary>What is ACATS?</summary>
        <p>ACATS is the common brokerage transfer system for moving eligible securities from one broker to another without manually selling everything first.</p>
      </details>
    </section>
  );
}
```

- [ ] **Step 4: Wire the app shell**

Modify `src/App.tsx`:

```tsx
import { Dashboard } from './components/Dashboard';
import { EducationPanel } from './components/EducationPanel';
import { HiveRun } from './components/HiveRun';
import { HoldingDetail } from './components/HoldingDetail';
import { marketFacts, sampleHoldings } from './domain/sampleData';
import './styles.css';

export default function App() {
  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Hive Mind Decision App</p>
          <h1>Hybrid investing command center</h1>
          <p>One master allocator, nine specialist agents, and a calm plan before you open Robinhood.</p>
        </div>
      </section>
      <div className="layout">
        <Dashboard holdings={sampleHoldings} />
        <HiveRun holdings={sampleHoldings} candidates={marketFacts} />
        <section className="panel">
          <p className="eyebrow">Holdings</p>
          {sampleHoldings.map((holding) => <HoldingDetail key={holding.ticker} holding={holding} />)}
        </section>
        <EducationPanel />
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Add responsive styling**

Modify `src/styles.css` with responsive, calm dashboard styling. Use readable contrast, compact panels, and no marketing hero. Ensure text fits on mobile.

- [ ] **Step 6: Verify build**

Run: `npm run build`

Expected: build passes.

- [ ] **Step 7: Commit**

Run:

```bash
git add hive-mind-decision-app/src/App.tsx hive-mind-decision-app/src/styles.css hive-mind-decision-app/src/components
git commit -m "feat: add investing dashboard UI"
```

---

### Task 8: Add Journal Persistence

**Files:**
- Create: `hive-mind-decision-app/src/domain/journal.ts`
- Create: `hive-mind-decision-app/src/components/Journal.tsx`
- Modify: `hive-mind-decision-app/src/App.tsx`

- [ ] **Step 1: Implement localStorage journal helpers**

Create `src/domain/journal.ts`:

```ts
import type { HiveRecommendation } from './types';

const key = 'hive-mind-journal';

export function loadJournal(): HiveRecommendation[] {
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as HiveRecommendation[];
  } catch {
    return [];
  }
}

export function saveJournal(entries: HiveRecommendation[]) {
  window.localStorage.setItem(key, JSON.stringify(entries));
}

export function appendJournalEntry(entry: HiveRecommendation) {
  const next = [entry, ...loadJournal()].slice(0, 50);
  saveJournal(next);
  return next;
}
```

- [ ] **Step 2: Add journal UI**

Create `src/components/Journal.tsx`:

```tsx
import type { HiveRecommendation } from '../domain/types';

export function Journal({ entries }: { entries: HiveRecommendation[] }) {
  return (
    <section className="panel">
      <p className="eyebrow">Decision Journal</p>
      {entries.length === 0 ? <p>No saved decisions yet.</p> : null}
      {entries.map((entry) => (
        <article className="journal-entry" key={entry.createdAt}>
          <strong>${entry.contributionAmount.toFixed(2)} {entry.riskMode}</strong>
          <p>{entry.masterSummary}</p>
        </article>
      ))}
    </section>
  );
}
```

- [ ] **Step 3: Wire save action into HiveRun**

Add an `onSave` prop to `HiveRun`, render a `Save decision` button, and call it with the current recommendation.

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`

Open the local URL, save a recommendation, refresh, and verify it remains in the journal.

- [ ] **Step 5: Commit**

Run:

```bash
git add hive-mind-decision-app/src/domain/journal.ts hive-mind-decision-app/src/components/Journal.tsx hive-mind-decision-app/src/App.tsx hive-mind-decision-app/src/components/HiveRun.tsx
git commit -m "feat: persist decision journal"
```

---

### Task 9: Final Verification and Browser QA

**Files:**
- Modify as needed after QA.

- [ ] **Step 1: Run all tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: build passes.

- [ ] **Step 3: Start dev server**

Run: `npm run dev`

Expected: Vite provides a localhost URL.

- [ ] **Step 4: Browser QA**

Open the app and verify:

- Dashboard loads with portfolio value.
- Hive run updates when amount changes.
- Risk mode changes allocation.
- Manual Robinhood checklist is visible.
- Education panel explains ETF, position sizing, and ACATS.
- Holding detail explains cost basis and gain/loss.
- Journal saves and persists after refresh.
- Mobile width does not cause text overlap.

- [ ] **Step 5: Commit final polish**

Run:

```bash
git add hive-mind-decision-app
git commit -m "chore: verify hive mind decision app"
```

---

## Self-Review

Spec coverage:

- 10-agent structure: covered in Task 4.
- Hybrid ETF/aggressive allocation: covered in Task 3 and Task 5.
- Manual Robinhood execution: covered in Task 5 and Task 7.
- Future broker adapter hooks: covered in Task 5.
- Portfolio calm summary: covered in Task 6 and Task 7.
- Per-stock/ETF information: covered in Task 6 and Task 7.
- New investor explanations: covered in Task 7.
- Decision journal: covered in Task 8.
- Testing: covered across Tasks 3 through 9.

Scope note:

Version 1 intentionally uses local/sample data so the app is useful quickly and safe to test. Live market data, OpenAI-powered natural language agent calls, authentication, and real broker APIs should be separate follow-up plans after the local app is stable.
