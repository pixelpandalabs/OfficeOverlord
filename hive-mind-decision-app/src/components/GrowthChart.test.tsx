import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import GrowthChart from './GrowthChart';
import { sampleHoldings } from '../domain/sampleData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('GrowthChart', () => {
  it('renders current value and growth chart for the starter portfolio', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<GrowthChart holdings={sampleHoldings} />);
    });

    expect(container.textContent).toContain('Portfolio Growth');
    expect(container.textContent).toContain('$50.00');
    expect(container.querySelector('svg[aria-label="Portfolio growth chart"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
