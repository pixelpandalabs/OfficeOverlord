import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it } from 'vitest';
import HiveRun from './HiveRun';
import { marketFacts, sampleHoldings } from '../domain/sampleData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('HiveRun', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('remembers the last hive settings after remounting', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    let root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-mode="extra"]')?.click();
      container.querySelector<HTMLButtonElement>('[data-quick-amount="250"]')?.click();
      const riskSelect = container.querySelector<HTMLSelectElement>('[data-testid="risk-mode-select"]');
      riskSelect!.value = 'aggressive';
      riskSelect!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await act(async () => {
      root.unmount();
    });

    root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    expect(container.textContent).toContain('One-time cash decision');
    expect(container.querySelector<HTMLInputElement>('[data-testid="hive-amount-input"]')?.value).toBe('250');
    expect(container.querySelector<HTMLSelectElement>('[data-testid="risk-mode-select"]')?.value).toBe('aggressive');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('shows next step guidance before the manual broker checklist', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    expect(container.textContent).toContain('Next steps');
    expect(container.textContent).toContain('Check the recommendation amount');
    expect(container.textContent).toContain('Open Robinhood only after you agree');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('lets the user switch to extra money mode for one-off decisions', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    expect(container.textContent).toContain('Paycheck plan');
    expect(container.textContent).toContain('Extra money');

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-mode="extra"]')?.click();
    });

    expect(container.textContent).toContain('One-time cash decision');
    expect(container.querySelector<HTMLInputElement>('[data-testid="hive-amount-input"]')?.value).toBe('50');

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-quick-amount="250"]')?.click();
    });

    expect(container.querySelector<HTMLInputElement>('[data-testid="hive-amount-input"]')?.value).toBe('250');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('shows a calm decision summary above the recommendation cards', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    expect(container.textContent).toContain('What should I do?');
    expect(container.textContent).toContain('Main reason');
    expect(container.textContent).toContain('Main risk');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('shows the hive details tab with agent inputs after it is selected', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<HiveRun candidates={marketFacts} holdings={sampleHoldings} onSave={() => undefined} />);
    });

    expect(container.textContent).toContain('Recommendation');
    expect(container.textContent).toContain('Hive Details');

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-tab="details"]')?.click();
    });

    expect(container.textContent).toContain('Hive Decision Breakdown');
    expect(container.textContent).toContain('All');
    expect(container.textContent).toContain('Portfolio Guard');
    expect(container.textContent).toContain('Bear Case Agent');
    expect(container.querySelector('[data-testid="agent-breakdown-list"]')?.textContent).toContain('Score');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
