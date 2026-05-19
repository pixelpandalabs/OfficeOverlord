import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import HiveRun from './HiveRun';
import { marketFacts, sampleHoldings } from '../domain/sampleData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('HiveRun', () => {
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
