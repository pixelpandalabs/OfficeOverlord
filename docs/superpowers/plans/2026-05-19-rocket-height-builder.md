# Rocket Height Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable browser game where players assemble 2D rockets from budgeted parts, launch them, and try to clear altitude challenges.

**Architecture:** Create a new Vite React TypeScript project at `rocket-height-builder`. Keep game rules in pure TypeScript modules (`data`, `rocket`, `simulation`) and keep React focused on build mode, launch mode, telemetry, and interaction state. Use deterministic arcade physics so tests can assert cause and effect.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, CSS, lucide-react icons.

---

## File Structure

- `rocket-height-builder/package.json`: project scripts and dependencies.
- `rocket-height-builder/index.html`: Vite HTML entry.
- `rocket-height-builder/tsconfig.json`: TypeScript project settings.
- `rocket-height-builder/vite.config.ts`: Vite and Vitest config.
- `rocket-height-builder/src/main.tsx`: React mount.
- `rocket-height-builder/src/App.tsx`: top-level game state, build/launch mode switch, handlers.
- `rocket-height-builder/src/styles.css`: Blueprint Sim layout, rocket parts, launch scene, responsive behavior.
- `rocket-height-builder/src/game/types.ts`: shared part, challenge, rocket, simulation, and result types.
- `rocket-height-builder/src/game/data.ts`: static part catalog and challenge definitions.
- `rocket-height-builder/src/game/rocket.ts`: pure rocket composition, totals, validity, challenge, and scoring functions.
- `rocket-height-builder/src/game/simulation.ts`: pure deterministic launch simulation.
- `rocket-height-builder/src/game/rocket.test.ts`: tests for totals, validity, and challenge pass/fail.
- `rocket-height-builder/src/game/simulation.test.ts`: tests for launch simulation behavior.
- `rocket-height-builder/src/components/PartCatalog.tsx`: part selection panel.
- `rocket-height-builder/src/components/BuildGrid.tsx`: blueprint rocket assembly grid.
- `rocket-height-builder/src/components/StatsPanel.tsx`: live stats, budget, validity, and launch controls.
- `rocket-height-builder/src/components/LaunchView.tsx`: animated launch scene and result overlay.

## Task 1: Scaffold The Project

**Files:**
- Create: `rocket-height-builder/package.json`
- Create: `rocket-height-builder/index.html`
- Create: `rocket-height-builder/tsconfig.json`
- Create: `rocket-height-builder/vite.config.ts`
- Create: `rocket-height-builder/src/main.tsx`
- Create: `rocket-height-builder/src/vite-env.d.ts`
- Create: `rocket-height-builder/src/App.tsx`
- Create: `rocket-height-builder/src/styles.css`

- [ ] **Step 1: Create the project files**

Create `rocket-height-builder/package.json`:

```json
{
  "name": "rocket-height-builder",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "lucide-react": "1.16.0",
    "react": "19.2.6",
    "react-dom": "19.2.6"
  },
  "devDependencies": {
    "@types/react": "19.2.14",
    "@types/react-dom": "19.2.3",
    "@vitejs/plugin-react": "6.0.2",
    "jsdom": "29.1.1",
    "typescript": "6.0.3",
    "vite": "8.0.13",
    "vitest": "4.1.6"
  }
}
```

Create `rocket-height-builder/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rocket Height Builder</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `rocket-height-builder/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": []
}
```

Create `rocket-height-builder/vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
```

Create `rocket-height-builder/src/main.tsx`:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create `rocket-height-builder/src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

Create `rocket-height-builder/src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section className="panel">
        <p className="eyebrow">Blueprint Sim</p>
        <h1>Rocket Height Builder</h1>
        <p>Project scaffold ready.</p>
      </section>
    </main>
  );
}
```

Create `rocket-height-builder/src/styles.css`:

```css
:root {
  color: #d9f6ff;
  background: #061826;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
select {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  padding: 24px;
  background:
    linear-gradient(rgba(137, 219, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(137, 219, 255, 0.08) 1px, transparent 1px),
    radial-gradient(circle at 20% 10%, rgba(39, 125, 161, 0.24), transparent 32%),
    #061826;
  background-size: 24px 24px, 24px 24px, auto, auto;
}

.panel {
  border: 1px solid rgba(161, 231, 255, 0.34);
  background: rgba(5, 26, 42, 0.86);
  padding: 20px;
  border-radius: 8px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #89dbff;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created in `rocket-height-builder` and dependencies install without errors.

- [ ] **Step 3: Run build**

Run: `npm run build`

Expected: TypeScript and Vite complete successfully and create `rocket-height-builder/dist`.

- [ ] **Step 4: Commit**

```bash
git add rocket-height-builder
git commit -m "feat: scaffold rocket height builder"
```

## Task 2: Add Game Data And Rocket Rules

**Files:**
- Create: `rocket-height-builder/src/game/types.ts`
- Create: `rocket-height-builder/src/game/data.ts`
- Create: `rocket-height-builder/src/game/rocket.ts`
- Create: `rocket-height-builder/src/game/rocket.test.ts`

- [ ] **Step 1: Write failing rule tests**

Create `rocket-height-builder/src/game/rocket.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { challenges, parts } from './data';
import { calculateRocketStats, evaluateChallenge, getDefaultRocket, validateRocket } from './rocket';

describe('rocket rules', () => {
  it('calculates totals from selected parts', () => {
    const rocket = {
      nose: parts.find((part) => part.id === 'nose-sleek')!,
      bodies: [parts.find((part) => part.id === 'body-standard')!],
      engine: parts.find((part) => part.id === 'engine-balanced')!,
      fins: parts.find((part) => part.id === 'fins-basic')!,
      payload: null,
    };

    expect(calculateRocketStats(rocket)).toMatchObject({
      cost: 620,
      mass: 49,
      drag: 5,
      thrust: 92,
      fuel: 78,
      stability: 28,
    });
  });

  it('requires a nose, body, and engine', () => {
    const rocket = getDefaultRocket();

    expect(validateRocket(rocket).valid).toBe(false);
    expect(validateRocket(rocket).messages).toContain('Add a nose cone.');
  });

  it('passes a challenge when height reaches target and cost stays under budget', () => {
    const challenge = challenges.find((item) => item.id === 'low-orbit-primer')!;

    expect(evaluateChallenge({ maxAltitude: 520, cost: 690, challenge })).toEqual({
      passed: true,
      messages: ['Target altitude reached.'],
    });
  });

  it('fails a challenge when the rocket is over budget', () => {
    const challenge = challenges.find((item) => item.id === 'low-orbit-primer')!;

    expect(evaluateChallenge({ maxAltitude: 640, cost: 760, challenge }).passed).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/game/rocket.test.ts`

Expected: FAIL because `./data` and `./rocket` do not exist.

- [ ] **Step 3: Implement types**

Create `rocket-height-builder/src/game/types.ts`:

```ts
export type PartCategory = 'nose' | 'body' | 'engine' | 'fins' | 'payload';

export type RocketPart = {
  id: string;
  name: string;
  category: PartCategory;
  description: string;
  cost: number;
  mass: number;
  drag: number;
  thrust?: number;
  fuel?: number;
  burnRate?: number;
  stability?: number;
  scoreBonus?: number;
};

export type Challenge = {
  id: string;
  name: string;
  targetAltitude: number;
  budget: number;
  requiresPayload?: boolean;
};

export type RocketBuild = {
  nose: RocketPart | null;
  bodies: RocketPart[];
  engine: RocketPart | null;
  fins: RocketPart | null;
  payload: RocketPart | null;
};

export type RocketStats = {
  cost: number;
  mass: number;
  drag: number;
  thrust: number;
  fuel: number;
  burnRate: number;
  stability: number;
  scoreBonus: number;
};

export type ValidationResult = {
  valid: boolean;
  messages: string[];
};

export type ChallengeEvaluation = {
  passed: boolean;
  messages: string[];
};

export type FlightResult = {
  maxAltitude: number;
  maxSpeed: number;
  flightTime: number;
  remainingFuel: number;
  stabilityScore: number;
  crashed: boolean;
};
```

- [ ] **Step 4: Implement data**

Create `rocket-height-builder/src/game/data.ts`:

```ts
import type { Challenge, RocketPart } from './types';

export const parts: RocketPart[] = [
  {
    id: 'nose-stubby',
    name: 'Stubby Cap',
    category: 'nose',
    description: 'Cheap and sturdy, but it pushes a lot of air.',
    cost: 70,
    mass: 6,
    drag: 5,
  },
  {
    id: 'nose-sleek',
    name: 'Sleek Cone',
    category: 'nose',
    description: 'Balanced shape for dependable height runs.',
    cost: 110,
    mass: 5,
    drag: 2,
  },
  {
    id: 'nose-needle',
    name: 'Needle Nose',
    category: 'nose',
    description: 'Low drag, higher cost, delicate on unstable builds.',
    cost: 170,
    mass: 4,
    drag: 1,
  },
  {
    id: 'body-light',
    name: 'Light Tank',
    category: 'body',
    description: 'Low mass with just enough fuel for small targets.',
    cost: 130,
    mass: 12,
    drag: 2,
    fuel: 46,
  },
  {
    id: 'body-standard',
    name: 'Standard Tank',
    category: 'body',
    description: 'A reliable middleweight fuel section.',
    cost: 190,
    mass: 18,
    drag: 2,
    fuel: 78,
  },
  {
    id: 'body-heavy',
    name: 'Long Tank',
    category: 'body',
    description: 'More fuel for ambitious climbs, with extra mass.',
    cost: 280,
    mass: 28,
    drag: 3,
    fuel: 122,
  },
  {
    id: 'engine-spark',
    name: 'Spark Engine',
    category: 'engine',
    description: 'Cheap and efficient, but not very strong.',
    cost: 170,
    mass: 16,
    drag: 1,
    thrust: 58,
    burnRate: 10,
  },
  {
    id: 'engine-balanced',
    name: 'Vector Engine',
    category: 'engine',
    description: 'Strong enough for most early budget races.',
    cost: 240,
    mass: 20,
    drag: 1,
    thrust: 92,
    burnRate: 14,
  },
  {
    id: 'engine-hammer',
    name: 'Hammer Engine',
    category: 'engine',
    description: 'Big thrust, big appetite, big bill.',
    cost: 360,
    mass: 30,
    drag: 2,
    thrust: 138,
    burnRate: 22,
  },
  {
    id: 'fins-basic',
    name: 'Basic Fins',
    category: 'fins',
    description: 'A cheap fix for wobble.',
    cost: 80,
    mass: 6,
    drag: 0,
    stability: 28,
  },
  {
    id: 'fins-wide',
    name: 'Wide Fins',
    category: 'fins',
    description: 'Excellent stability with extra mass and drag.',
    cost: 140,
    mass: 10,
    drag: 2,
    stability: 46,
  },
  {
    id: 'payload-capsule',
    name: 'Payload Capsule',
    category: 'payload',
    description: 'A paid contract payload that makes the rocket harder to lift.',
    cost: 120,
    mass: 18,
    drag: 2,
    scoreBonus: 25,
  },
];

export const challenges: Challenge[] = [
  { id: 'low-orbit-primer', name: 'Reach 500m', targetAltitude: 500, budget: 700 },
  { id: 'thin-air-run', name: 'Reach 900m', targetAltitude: 900, budget: 900 },
  { id: 'blue-line', name: 'Reach 1200m', targetAltitude: 1200, budget: 1100 },
  {
    id: 'payload-push',
    name: 'Carry payload to 1500m',
    targetAltitude: 1500,
    budget: 1400,
    requiresPayload: true,
  },
];
```

- [ ] **Step 5: Implement rocket rules**

Create `rocket-height-builder/src/game/rocket.ts`:

```ts
import type { Challenge, ChallengeEvaluation, FlightResult, RocketBuild, RocketPart, RocketStats, ValidationResult } from './types';

export function getDefaultRocket(): RocketBuild {
  return {
    nose: null,
    bodies: [],
    engine: null,
    fins: null,
    payload: null,
  };
}

export function getRocketParts(rocket: RocketBuild): RocketPart[] {
  return [rocket.nose, ...rocket.bodies, rocket.engine, rocket.fins, rocket.payload].filter(Boolean) as RocketPart[];
}

export function calculateRocketStats(rocket: RocketBuild): RocketStats {
  return getRocketParts(rocket).reduce<RocketStats>(
    (totals, part) => ({
      cost: totals.cost + part.cost,
      mass: totals.mass + part.mass,
      drag: totals.drag + part.drag,
      thrust: totals.thrust + (part.thrust ?? 0),
      fuel: totals.fuel + (part.fuel ?? 0),
      burnRate: totals.burnRate + (part.burnRate ?? 0),
      stability: totals.stability + (part.stability ?? 0),
      scoreBonus: totals.scoreBonus + (part.scoreBonus ?? 0),
    }),
    { cost: 0, mass: 0, drag: 0, thrust: 0, fuel: 0, burnRate: 0, stability: 0, scoreBonus: 0 },
  );
}

export function validateRocket(rocket: RocketBuild, challenge?: Challenge): ValidationResult {
  const messages: string[] = [];

  if (!rocket.nose) messages.push('Add a nose cone.');
  if (rocket.bodies.length === 0) messages.push('Add at least one fuel body.');
  if (!rocket.engine) messages.push('Add an engine.');
  if (challenge?.requiresPayload && !rocket.payload) messages.push('This challenge requires a payload.');

  return { valid: messages.length === 0, messages };
}

export function evaluateChallenge(input: { maxAltitude: number; cost: number; challenge: Challenge }): ChallengeEvaluation {
  const messages: string[] = [];

  if (input.maxAltitude >= input.challenge.targetAltitude) {
    messages.push('Target altitude reached.');
  } else {
    messages.push(`Need ${Math.ceil(input.challenge.targetAltitude - input.maxAltitude)}m more altitude.`);
  }

  if (input.cost > input.challenge.budget) {
    messages.push(`Over budget by $${input.cost - input.challenge.budget}.`);
  }

  return {
    passed: input.maxAltitude >= input.challenge.targetAltitude && input.cost <= input.challenge.budget,
    messages,
  };
}

export function createRunSummary(result: FlightResult, stats: RocketStats, challenge: Challenge) {
  const evaluation = evaluateChallenge({ maxAltitude: result.maxAltitude, cost: stats.cost, challenge });
  const efficiency = result.maxAltitude / Math.max(stats.cost, 1);

  return {
    ...evaluation,
    maxAltitude: Math.round(result.maxAltitude),
    maxSpeed: Math.round(result.maxSpeed),
    flightTime: Number(result.flightTime.toFixed(1)),
    cost: stats.cost,
    efficiency: Number(efficiency.toFixed(2)),
    stabilityScore: result.stabilityScore,
  };
}
```

- [ ] **Step 6: Run tests**

Run: `npm test -- src/game/rocket.test.ts`

Expected: PASS, 4 tests.

- [ ] **Step 7: Commit**

```bash
git add rocket-height-builder/src/game
git commit -m "feat: add rocket rules and data"
```

## Task 3: Add Launch Simulation

**Files:**
- Create: `rocket-height-builder/src/game/simulation.ts`
- Create: `rocket-height-builder/src/game/simulation.test.ts`

- [ ] **Step 1: Write failing simulation tests**

Create `rocket-height-builder/src/game/simulation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import type { RocketStats } from './types';
import { simulateFlight } from './simulation';

const baseStats: RocketStats = {
  cost: 600,
  mass: 50,
  drag: 5,
  thrust: 100,
  fuel: 90,
  burnRate: 15,
  stability: 30,
  scoreBonus: 0,
};

describe('simulateFlight', () => {
  it('turns thrust and fuel into altitude', () => {
    const result = simulateFlight(baseStats);

    expect(result.maxAltitude).toBeGreaterThan(300);
    expect(result.maxSpeed).toBeGreaterThan(0);
    expect(result.flightTime).toBeGreaterThan(1);
  });

  it('heavier rockets climb less with the same thrust', () => {
    const light = simulateFlight({ ...baseStats, mass: 42 });
    const heavy = simulateFlight({ ...baseStats, mass: 84 });

    expect(light.maxAltitude).toBeGreaterThan(heavy.maxAltitude);
  });

  it('drag reduces max altitude', () => {
    const sleek = simulateFlight({ ...baseStats, drag: 2 });
    const blunt = simulateFlight({ ...baseStats, drag: 14 });

    expect(sleek.maxAltitude).toBeGreaterThan(blunt.maxAltitude);
  });

  it('better stability improves vertical efficiency', () => {
    const unstable = simulateFlight({ ...baseStats, stability: 0 });
    const stable = simulateFlight({ ...baseStats, stability: 55 });

    expect(stable.maxAltitude).toBeGreaterThan(unstable.maxAltitude);
    expect(stable.stabilityScore).toBeGreaterThan(unstable.stabilityScore);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/game/simulation.test.ts`

Expected: FAIL because `./simulation` does not exist.

- [ ] **Step 3: Implement deterministic simulation**

Create `rocket-height-builder/src/game/simulation.ts`:

```ts
import type { FlightResult, RocketStats } from './types';

const GRAVITY = 9.8;
const TIME_STEP = 0.08;
const MAX_TIME = 90;

export function simulateFlight(stats: RocketStats): FlightResult {
  let altitude = 0;
  let velocity = 0;
  let maxAltitude = 0;
  let maxSpeed = 0;
  let remainingFuel = stats.fuel;
  let time = 0;

  const mass = Math.max(stats.mass, 1);
  const burnRate = Math.max(stats.burnRate, 1);
  const stabilityScore = Math.max(0, Math.min(100, 45 + stats.stability - stats.drag * 2));
  const verticalEfficiency = 0.72 + stabilityScore / 260;
  const dragFactor = 0.0017 * Math.max(stats.drag, 0);

  while (time < MAX_TIME) {
    const burning = remainingFuel > 0;
    const fuelThisStep = burning ? Math.min(remainingFuel, burnRate * TIME_STEP) : 0;
    remainingFuel -= fuelThisStep;

    const thrustAcceleration = burning ? (stats.thrust * verticalEfficiency) / mass : 0;
    const dragAcceleration = dragFactor * velocity * Math.abs(velocity);
    const acceleration = thrustAcceleration - GRAVITY - dragAcceleration;

    velocity += acceleration * TIME_STEP;
    altitude = Math.max(0, altitude + velocity * TIME_STEP);
    maxAltitude = Math.max(maxAltitude, altitude);
    maxSpeed = Math.max(maxSpeed, Math.abs(velocity));
    time += TIME_STEP;

    if (!burning && velocity <= 0 && altitude <= Math.max(2, maxAltitude * 0.08)) {
      break;
    }
  }

  return {
    maxAltitude,
    maxSpeed,
    flightTime: time,
    remainingFuel,
    stabilityScore: Math.round(stabilityScore),
    crashed: stabilityScore < 18,
  };
}
```

- [ ] **Step 4: Run tests**

Run: `npm test -- src/game/simulation.test.ts`

Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add rocket-height-builder/src/game/simulation.ts rocket-height-builder/src/game/simulation.test.ts
git commit -m "feat: add rocket launch simulation"
```

## Task 4: Build The React Game UI

**Files:**
- Modify: `rocket-height-builder/src/App.tsx`
- Create: `rocket-height-builder/src/components/PartCatalog.tsx`
- Create: `rocket-height-builder/src/components/BuildGrid.tsx`
- Create: `rocket-height-builder/src/components/StatsPanel.tsx`
- Create: `rocket-height-builder/src/components/LaunchView.tsx`

- [ ] **Step 1: Implement part catalog**

Create `rocket-height-builder/src/components/PartCatalog.tsx`:

```tsx
import { Plus } from 'lucide-react';
import type { PartCategory, RocketPart } from '../game/types';

type Props = {
  parts: RocketPart[];
  onAddPart: (part: RocketPart) => void;
};

const categoryLabels: Record<PartCategory, string> = {
  nose: 'Nose',
  body: 'Fuel Body',
  engine: 'Engine',
  fins: 'Fins',
  payload: 'Payload',
};

export function PartCatalog({ parts, onAddPart }: Props) {
  const categories: PartCategory[] = ['nose', 'body', 'engine', 'fins', 'payload'];

  return (
    <section className="panel part-catalog" aria-label="Part catalog">
      <p className="eyebrow">Parts</p>
      {categories.map((category) => (
        <div className="part-group" key={category}>
          <h2>{categoryLabels[category]}</h2>
          {parts
            .filter((part) => part.category === category)
            .map((part) => (
              <button className="part-button" key={part.id} onClick={() => onAddPart(part)} type="button">
                <span>
                  <strong>{part.name}</strong>
                  <small>{part.description}</small>
                </span>
                <span className="part-meta">${part.cost}</span>
                <Plus size={16} aria-hidden="true" />
              </button>
            ))}
        </div>
      ))}
    </section>
  );
}
```

- [ ] **Step 2: Implement build grid**

Create `rocket-height-builder/src/components/BuildGrid.tsx`:

```tsx
import { X } from 'lucide-react';
import type { RocketBuild, RocketPart } from '../game/types';

type Props = {
  rocket: RocketBuild;
  onRemovePart: (part: RocketPart) => void;
};

export function BuildGrid({ rocket, onRemovePart }: Props) {
  const stack = [rocket.nose, ...rocket.bodies, rocket.engine].filter(Boolean) as RocketPart[];

  return (
    <section className="blueprint-stage" aria-label="Rocket blueprint">
      <div className="blueprint-header">
        <p className="eyebrow">Assembly Grid</p>
        <span>{stack.length} stack parts</span>
      </div>
      <div className="rocket-grid">
        <div className="side-slot">
          {rocket.fins && (
            <button className="attached-part fin-left" onClick={() => onRemovePart(rocket.fins!)} type="button">
              {rocket.fins.name}
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="rocket-stack">
          {stack.length === 0 && <div className="empty-stack">Add parts to draft a rocket</div>}
          {stack.map((part) => (
            <button className={`rocket-part ${part.category}`} key={`${part.id}-${part.name}`} onClick={() => onRemovePart(part)} type="button">
              <span>{part.name}</span>
              <X size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="side-slot">
          {rocket.payload && (
            <button className="attached-part payload" onClick={() => onRemovePart(rocket.payload!)} type="button">
              {rocket.payload.name}
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Implement stats panel**

Create `rocket-height-builder/src/components/StatsPanel.tsx`:

```tsx
import { Rocket } from 'lucide-react';
import type { Challenge, RocketStats, ValidationResult } from '../game/types';

type Props = {
  challenges: Challenge[];
  selectedChallenge: Challenge;
  stats: RocketStats;
  validation: ValidationResult;
  onSelectChallenge: (challengeId: string) => void;
  onLaunch: () => void;
};

export function StatsPanel({ challenges, selectedChallenge, stats, validation, onSelectChallenge, onLaunch }: Props) {
  const overBudget = stats.cost > selectedChallenge.budget;
  const canLaunch = validation.valid && !overBudget;

  return (
    <section className="panel stats-panel" aria-label="Rocket stats">
      <p className="eyebrow">Race Contract</p>
      <select value={selectedChallenge.id} onChange={(event) => onSelectChallenge(event.target.value)}>
        {challenges.map((challenge) => (
          <option key={challenge.id} value={challenge.id}>
            {challenge.name} / ${challenge.budget}
          </option>
        ))}
      </select>
      <div className="target-readout">
        <strong>{selectedChallenge.targetAltitude}m</strong>
        <span>target altitude</span>
      </div>
      <dl className="stat-grid">
        <div><dt>Cost</dt><dd className={overBudget ? 'danger' : ''}>${stats.cost}</dd></div>
        <div><dt>Mass</dt><dd>{stats.mass}</dd></div>
        <div><dt>Thrust</dt><dd>{stats.thrust}</dd></div>
        <div><dt>Fuel</dt><dd>{stats.fuel}</dd></div>
        <div><dt>Drag</dt><dd>{stats.drag}</dd></div>
        <div><dt>Stability</dt><dd>{stats.stability}</dd></div>
      </dl>
      <div className="message-list">
        {overBudget && <p>Over budget by ${stats.cost - selectedChallenge.budget}.</p>}
        {validation.messages.map((message) => <p key={message}>{message}</p>)}
        {canLaunch && <p>Rocket is cleared for launch.</p>}
      </div>
      <button className="launch-button" disabled={!canLaunch} onClick={onLaunch} type="button">
        <Rocket size={18} aria-hidden="true" />
        Launch
      </button>
    </section>
  );
}
```

- [ ] **Step 4: Implement launch view**

Create `rocket-height-builder/src/components/LaunchView.tsx`:

```tsx
import { RotateCcw } from 'lucide-react';
import { createRunSummary } from '../game/rocket';
import type { Challenge, FlightResult, RocketStats } from '../game/types';

type Props = {
  result: FlightResult;
  stats: RocketStats;
  challenge: Challenge;
  onTune: () => void;
};

export function LaunchView({ result, stats, challenge, onTune }: Props) {
  const summary = createRunSummary(result, stats, challenge);
  const rocketBottom = Math.min(72, 14 + (summary.maxAltitude / challenge.targetAltitude) * 48);

  return (
    <main className="launch-scene">
      <section className="telemetry panel">
        <p className="eyebrow">Telemetry</p>
        <dl className="stat-grid">
          <div><dt>Max Altitude</dt><dd>{summary.maxAltitude}m</dd></div>
          <div><dt>Max Speed</dt><dd>{summary.maxSpeed}m/s</dd></div>
          <div><dt>Flight Time</dt><dd>{summary.flightTime}s</dd></div>
          <div><dt>Efficiency</dt><dd>{summary.efficiency}m/$</dd></div>
        </dl>
      </section>
      <div className="sky-column" aria-label="Launch visualization">
        <div className="altitude-line target" style={{ bottom: '72%' }}>Target {challenge.targetAltitude}m</div>
        <div className="flying-rocket" style={{ bottom: `${rocketBottom}%` }}>
          <span />
        </div>
      </div>
      <section className="result-card panel">
        <p className="eyebrow">{summary.passed ? 'Contract Complete' : 'Contract Failed'}</p>
        <h1>{summary.passed ? 'Target cleared' : 'Try another build'}</h1>
        {summary.messages.map((message) => <p key={message}>{message}</p>)}
        <button className="launch-button" onClick={onTune} type="button">
          <RotateCcw size={18} aria-hidden="true" />
          Tune Rocket
        </button>
      </section>
    </main>
  );
}
```

- [ ] **Step 5: Wire app state**

Replace `rocket-height-builder/src/App.tsx` with:

```tsx
import { useMemo, useState } from 'react';
import { BuildGrid } from './components/BuildGrid';
import { LaunchView } from './components/LaunchView';
import { PartCatalog } from './components/PartCatalog';
import { StatsPanel } from './components/StatsPanel';
import { challenges, parts } from './game/data';
import { calculateRocketStats, getDefaultRocket, validateRocket } from './game/rocket';
import { simulateFlight } from './game/simulation';
import type { FlightResult, RocketBuild, RocketPart } from './game/types';

function addPartToRocket(rocket: RocketBuild, part: RocketPart): RocketBuild {
  if (part.category === 'nose') return { ...rocket, nose: part };
  if (part.category === 'engine') return { ...rocket, engine: part };
  if (part.category === 'fins') return { ...rocket, fins: part };
  if (part.category === 'payload') return { ...rocket, payload: part };
  return { ...rocket, bodies: [...rocket.bodies, part].slice(-3) };
}

function removePartFromRocket(rocket: RocketBuild, part: RocketPart): RocketBuild {
  if (part.category === 'nose') return { ...rocket, nose: null };
  if (part.category === 'engine') return { ...rocket, engine: null };
  if (part.category === 'fins') return { ...rocket, fins: null };
  if (part.category === 'payload') return { ...rocket, payload: null };
  const index = rocket.bodies.findIndex((body) => body.id === part.id);
  return { ...rocket, bodies: rocket.bodies.filter((_, bodyIndex) => bodyIndex !== index) };
}

export default function App() {
  const [rocket, setRocket] = useState<RocketBuild>(getDefaultRocket);
  const [challengeId, setChallengeId] = useState(challenges[0].id);
  const [flightResult, setFlightResult] = useState<FlightResult | null>(null);

  const selectedChallenge = challenges.find((challenge) => challenge.id === challengeId) ?? challenges[0];
  const stats = useMemo(() => calculateRocketStats(rocket), [rocket]);
  const validation = useMemo(() => validateRocket(rocket, selectedChallenge), [rocket, selectedChallenge]);

  if (flightResult) {
    return (
      <LaunchView
        challenge={selectedChallenge}
        result={flightResult}
        stats={stats}
        onTune={() => setFlightResult(null)}
      />
    );
  }

  return (
    <main className="app-shell">
      <header className="game-header">
        <div>
          <p className="eyebrow">Blueprint Sim</p>
          <h1>Rocket Height Builder</h1>
        </div>
        <p>Buy parts, draft a stack, and clear the altitude gate without breaking the budget.</p>
      </header>
      <section className="builder-layout">
        <PartCatalog parts={parts} onAddPart={(part) => setRocket((current) => addPartToRocket(current, part))} />
        <BuildGrid rocket={rocket} onRemovePart={(part) => setRocket((current) => removePartFromRocket(current, part))} />
        <StatsPanel
          challenges={challenges}
          selectedChallenge={selectedChallenge}
          stats={stats}
          validation={validation}
          onSelectChallenge={setChallengeId}
          onLaunch={() => setFlightResult(simulateFlight(stats))}
        />
      </section>
    </main>
  );
}
```

- [ ] **Step 6: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add rocket-height-builder/src
git commit -m "feat: build rocket game interface"
```

## Task 5: Apply Blueprint Sim Styling

**Files:**
- Modify: `rocket-height-builder/src/styles.css`

- [ ] **Step 1: Replace stylesheet**

Replace `rocket-height-builder/src/styles.css` with:

```css
:root {
  color: #d9f6ff;
  background: #061826;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button, select { font: inherit; }
button { cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: 0.45; }

.app-shell, .launch-scene {
  min-height: 100vh;
  padding: 24px;
  background:
    linear-gradient(rgba(137, 219, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(137, 219, 255, 0.08) 1px, transparent 1px),
    #061826;
  background-size: 24px 24px, 24px 24px, auto;
}

.game-header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: end;
  margin: 0 auto 18px;
  max-width: 1420px;
}

h1, h2, p { margin-top: 0; }
h1 { margin-bottom: 6px; font-size: 2rem; }
h2 { margin-bottom: 8px; font-size: 0.95rem; }

.eyebrow {
  margin: 0 0 8px;
  color: #89dbff;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

.builder-layout {
  display: grid;
  grid-template-columns: minmax(250px, 320px) minmax(360px, 1fr) minmax(260px, 340px);
  gap: 16px;
  max-width: 1420px;
  margin: 0 auto;
  align-items: stretch;
}

.panel, .blueprint-stage {
  border: 1px solid rgba(161, 231, 255, 0.34);
  background: rgba(5, 26, 42, 0.88);
  border-radius: 8px;
  padding: 16px;
  box-shadow: inset 0 0 0 1px rgba(161, 231, 255, 0.08);
}

.part-catalog {
  max-height: calc(100vh - 130px);
  overflow: auto;
}

.part-group + .part-group { margin-top: 18px; }

.part-button {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 10px;
  align-items: center;
  text-align: left;
  color: #d9f6ff;
  border: 1px solid rgba(137, 219, 255, 0.22);
  background: rgba(8, 39, 62, 0.94);
  border-radius: 6px;
  padding: 10px;
  margin: 8px 0;
}

.part-button small {
  display: block;
  color: #8eb9c9;
  line-height: 1.3;
}

.part-meta {
  color: #ffe08a;
  font-weight: 800;
}

.blueprint-header {
  display: flex;
  justify-content: space-between;
  color: #9bcfe2;
}

.rocket-grid {
  min-height: 620px;
  display: grid;
  grid-template-columns: minmax(90px, 1fr) minmax(180px, 260px) minmax(90px, 1fr);
  gap: 16px;
  align-items: end;
  padding: 20px;
  border-radius: 8px;
  background:
    linear-gradient(rgba(137, 219, 255, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(137, 219, 255, 0.12) 1px, transparent 1px),
    rgba(2, 16, 30, 0.64);
  background-size: 20px 20px;
}

.rocket-stack {
  min-height: 500px;
  display: flex;
  flex-direction: column;
  justify-content: end;
  align-items: stretch;
  gap: 8px;
}

.empty-stack {
  color: #80aebe;
  text-align: center;
  border: 1px dashed rgba(137, 219, 255, 0.32);
  border-radius: 8px;
  padding: 24px 12px;
}

.rocket-part, .attached-part {
  min-height: 58px;
  border: 2px solid #9ceaff;
  color: #e9fbff;
  background: rgba(23, 88, 126, 0.72);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 10px;
}

.rocket-part.nose {
  border-radius: 60px 60px 10px 10px;
  min-height: 72px;
}

.rocket-part.engine {
  border-color: #ffca7a;
  background: rgba(115, 74, 28, 0.75);
}

.side-slot {
  min-height: 500px;
  display: flex;
  flex-direction: column;
  justify-content: end;
}

.attached-part {
  border-radius: 6px;
  min-height: 74px;
}

.payload {
  border-color: #d2ff9c;
  background: rgba(72, 105, 50, 0.68);
}

.stats-panel select {
  width: 100%;
  color: #d9f6ff;
  background: #08273e;
  border: 1px solid rgba(137, 219, 255, 0.34);
  border-radius: 6px;
  padding: 10px;
}

.target-readout {
  margin: 16px 0;
  padding: 14px;
  border: 1px solid rgba(137, 219, 255, 0.24);
  border-radius: 6px;
}

.target-readout strong {
  display: block;
  font-size: 2rem;
  color: #ffe08a;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}

.stat-grid div {
  padding: 10px;
  border-radius: 6px;
  background: rgba(137, 219, 255, 0.08);
}

dt {
  color: #8eb9c9;
  font-size: 0.78rem;
}

dd {
  margin: 3px 0 0;
  font-weight: 800;
}

.danger { color: #ff8c8c; }

.message-list {
  min-height: 88px;
  margin: 16px 0;
  color: #bdefff;
}

.message-list p { margin-bottom: 6px; }

.launch-button {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 6px;
  padding: 13px 16px;
  color: #061826;
  background: #89dbff;
  font-weight: 900;
}

.launch-scene {
  display: grid;
  grid-template-columns: minmax(240px, 340px) minmax(280px, 1fr) minmax(240px, 360px);
  gap: 18px;
  align-items: stretch;
}

.sky-column {
  position: relative;
  min-height: calc(100vh - 48px);
  overflow: hidden;
  border: 1px solid rgba(161, 231, 255, 0.34);
  border-radius: 8px;
  background:
    linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
    linear-gradient(#0d3859, #071624);
  background-size: 100% 70px, auto;
}

.altitude-line {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 2px dashed #ffe08a;
  padding: 6px 10px;
  color: #ffe08a;
  font-weight: 800;
}

.flying-rocket {
  position: absolute;
  left: 50%;
  width: 44px;
  height: 96px;
  transform: translateX(-50%);
  border: 2px solid #9ceaff;
  border-radius: 24px 24px 7px 7px;
  background: rgba(23, 88, 126, 0.9);
}

.flying-rocket::before {
  content: "";
  position: absolute;
  left: 10px;
  top: -28px;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-bottom: 28px solid #9ceaff;
}

.flying-rocket span {
  position: absolute;
  left: 9px;
  bottom: -40px;
  width: 22px;
  height: 48px;
  border-radius: 50%;
  background: #ffca7a;
  filter: blur(1px);
}

.result-card h1 { color: #ffe08a; }

@media (max-width: 980px) {
  .builder-layout, .launch-scene {
    grid-template-columns: 1fr;
  }

  .game-header {
    display: block;
  }

  .part-catalog {
    max-height: none;
  }

  .rocket-grid {
    min-height: 520px;
  }
}
```

- [ ] **Step 2: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add rocket-height-builder/src/styles.css
git commit -m "style: apply blueprint sim game layout"
```

## Task 6: Verify Full Game

**Files:**
- Modify only if verification reveals a concrete defect.

- [ ] **Step 1: Run all tests**

Run: `npm test`

Expected: PASS with `rocket.test.ts` and `simulation.test.ts`.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Start local dev server**

Run: `npm run dev -- --host 127.0.0.1`

Expected: Vite prints a local URL, usually `http://127.0.0.1:5173/`.

- [ ] **Step 4: Browser verification**

Open the local Vite URL and verify:

- The Blueprint Sim build screen appears.
- Part buttons add parts to the rocket stack.
- Clicking placed parts removes them.
- Cost, mass, thrust, fuel, drag, and stability update.
- Launch button stays disabled until the rocket has a nose, body, and engine and is within budget.
- Launch mode shows altitude telemetry and a pass/fail result.
- Tune Rocket returns to the build screen with the rocket still selected.

- [ ] **Step 5: Commit verification fixes if needed**

If fixes were required:

```bash
git add rocket-height-builder
git commit -m "fix: polish rocket game verification issues"
```

If no fixes were required, do not create an empty commit.
