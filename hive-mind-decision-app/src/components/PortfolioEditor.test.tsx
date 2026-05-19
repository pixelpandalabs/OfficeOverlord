import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import PortfolioEditor from './PortfolioEditor';
import { sampleHoldings } from '../domain/sampleData';
import type { Holding } from '../domain/types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const changeInputValue = (input: HTMLInputElement, value: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

describe('PortfolioEditor', () => {
  it('updates holding values and adds a new holding draft', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    let holdings: Holding[] = sampleHoldings;

    const renderEditor = () =>
      root.render(
        <PortfolioEditor
          holdings={holdings}
          onChange={(nextHoldings) => {
            holdings = nextHoldings;
          }}
        />,
      );

    await act(async () => {
      renderEditor();
    });

    await act(async () => {
      const input = container.querySelector<HTMLInputElement>('[data-testid="holding-current-price-GOOGL"]');
      changeInputValue(input!, '12.5');
    });

    expect(holdings.find((holding) => holding.ticker === 'GOOGL')?.currentPrice).toBe(12.5);

    await act(async () => {
      renderEditor();
      container.querySelector<HTMLButtonElement>('[data-testid="add-holding-button"]')?.click();
    });

    expect(holdings[holdings.length - 1]?.ticker).toBe('NEW');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('can reset the editor to the starter portfolio', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    let holdings: Holding[] = [{ ...sampleHoldings[0], currentPrice: 100 }];

    await act(async () => {
      root.render(
        <PortfolioEditor
          holdings={holdings}
          onChange={(nextHoldings) => {
            holdings = nextHoldings;
          }}
        />,
      );
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="reset-holdings-button"]')?.click();
    });

    expect(holdings).toEqual(sampleHoldings);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
